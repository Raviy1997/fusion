import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  Divider,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import Head from 'next/head'
import dynamic from 'next/dynamic'
import { Icon } from '@iconify/react'
import { useRouter } from 'next/router'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
import { apiRequest } from 'src/store/apiHelper'
import settings from 'src/configs/settings'
import { useSpinner } from 'src/context/SpinnerContext'

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const formatCurrency = (value) => currencyFormatter.format(value || 0)

const formatCash = (n) => {
  if (n < 1e3) return n
  if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + 'k'
  if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + 'm'
  if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + 'b'
  if (n >= 1e12) return +(n / 1e12).toFixed(2) + 't'
}

const getEmptyMonthlySeries = () => Array(12).fill(0)

const getEmptyFacility = () => ({
  name: '', type: '', mainPhone: '', contactPhone: '', email: '', attention: '',
  address: '', gpoAffiliation: '', idnAffiliation: '',
  lastProcedure: '', lastProcedureDate: '', lastProcedureSurgeon: '', lastCaseOn: '', lastSalesRep: '',
  currentYear: new Date().getFullYear(), previousYear: new Date().getFullYear() - 1,
  ytdSales: 0, opportunityValue: 0, momChange: 0, momPercent: 0, yoyChange: 0, yoyPercent: 0,
  previousYtdTotal: 0, currentYtdTotal: 0, previousYearTotal: 0, twoYearsAgoTotal: 0,
  salesTrendSeries: {
    twoYearsAgo: getEmptyMonthlySeries(),
    previousYear: getEmptyMonthlySeries(),
    currentYear: getEmptyMonthlySeries(),
    previousYtd: getEmptyMonthlySeries(),
    currentYtd: getEmptyMonthlySeries(),
  },
  productFamilies: [],
  productUsage: { labels: [], values: [] },
  physicians: [],
})

const normalizeFacilityData = (facilityData = {}) => {
  const emptyFacility = getEmptyFacility()
  const salesTrendSeries = facilityData?.salesTrendSeries
  const productUsage = facilityData?.productUsage

  return {
    ...emptyFacility,
    ...facilityData,
    salesTrendSeries: {
      ...emptyFacility.salesTrendSeries,
      twoYearsAgo: Array.isArray(salesTrendSeries?.twoYearsAgo) ? salesTrendSeries.twoYearsAgo : emptyFacility.salesTrendSeries.twoYearsAgo,
      previousYear: Array.isArray(salesTrendSeries?.previousYear) ? salesTrendSeries.previousYear : emptyFacility.salesTrendSeries.previousYear,
      currentYear: Array.isArray(salesTrendSeries?.currentYear) ? salesTrendSeries.currentYear : emptyFacility.salesTrendSeries.currentYear,
      previousYtd: Array.isArray(salesTrendSeries?.previousYtd) ? salesTrendSeries.previousYtd : emptyFacility.salesTrendSeries.previousYtd,
      currentYtd: Array.isArray(salesTrendSeries?.currentYtd) ? salesTrendSeries.currentYtd : emptyFacility.salesTrendSeries.currentYtd,
    },
    productFamilies: Array.isArray(facilityData?.productFamilies) ? facilityData.productFamilies : [],
    productUsage: {
      ...emptyFacility.productUsage,
      ...(productUsage && typeof productUsage === 'object' ? productUsage : {}),
      labels: Array.isArray(productUsage?.labels) ? productUsage.labels : [],
      values: Array.isArray(productUsage?.values) ? productUsage.values : [],
    },
    physicians: Array.isArray(facilityData?.physicians)
      ? facilityData.physicians.map((physician) => ({
          ...physician,
          procedures: Array.isArray(physician?.procedures) ? physician.procedures : [],
        }))
      : [],
  }
}

const primary = '#013047'
const warning = '#FDB615'
const strokeColor = '#b9c3cd'
const labelColor = '#e7e7e7'

const decodeFacilityRouteId = value => {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  const normalizedValue = String(value)

  try {
    if (typeof window !== 'undefined' && typeof window.atob === 'function') {
      const decodedValue = window.atob(normalizedValue)
      return /^\d+$/.test(decodedValue) ? decodedValue : normalizedValue
    }
    if (typeof Buffer !== 'undefined') {
      const decodedValue = Buffer.from(normalizedValue, 'base64').toString('ascii')
      return /^\d+$/.test(decodedValue) ? decodedValue : normalizedValue
    }
  } catch (error) {
  }

  return normalizedValue
}

const FacilityDetail = () => {
  const router = useRouter()
  const { setLoading } = useSpinner()
  const facilityRouteId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id
  const facilityId = decodeFacilityRouteId(facilityRouteId)

  const [facility, setFacility] = useState(null)
  const [filteredSales, setFilteredSales] = useState(null)
  const [filteredTopProducts, setFilteredTopProducts] = useState(null)

  useEffect(() => {
    if (!facilityId) return

    setLoading(true)

    apiRequest({ url: `${settings.getFacilityDetail}${facilityId}/` })
      .then(res => {
        if (res?.data) {
          setFacility(normalizeFacilityData(res.data))
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [facilityId])

  const defaultProductOption = 'All Products'

  const {
    control,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      productCategory: defaultProductOption
    }
  })

  const fetchFilteredFacilitySales = async ({ widgetName, productCategoryFamilies = '', days = '' }) => {
    setLoading(true)
    try {
      const formData = new URLSearchParams()
      formData.append('widget_name', widgetName || '')

      if (widgetName === 'Sales-Trend-Graph') {
        formData.append('product_family', productCategoryFamilies)
      }

      if (widgetName === 'Top Product Usage') {
        formData.append('days', days)
      }

      const response = await apiRequest({
        url: `${settings.getFacilityDetail}${facilityId}/`,
        method: 'POST',
        data: formData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })

      if (response?.messageCode === 200 && response?.messageType === 'success') {
        const normalized = normalizeFacilityData(response?.data)
        if (response?.data?.widget_name === 'Sales-Trend-Graph') {
          setFilteredSales(normalized)
        } else {
          setFilteredTopProducts(normalized)
        }
      } else {
        setFilteredSales(null)
        setFilteredTopProducts(null)
      }

      return response
    } catch (error) {
      console.error('Error fetching filtered facility sales:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClickSalesFilter = () => {
    const selectedProductCategoryFamily = watch('productCategory')
    const widgetName = 'Sales-Trend-Graph'

    let productCategoryFamilies = ''

    if (
      !selectedProductCategoryFamily ||
      selectedProductCategoryFamily === 'All Products'
    ) {
      productCategoryFamilies = (facility?.productFamilies || []).join(';')
    } else {
      productCategoryFamilies = selectedProductCategoryFamily
    }

    fetchFilteredFacilitySales({
      widgetName,
      productCategoryFamilies,
    })
  }

  const [barChartState, setBarChartState] = useState({
    series: [
      { name: '', type: 'area', data: getEmptyMonthlySeries() },
      { name: '', type: 'area', data: getEmptyMonthlySeries() },
      { name: '', type: 'area', data: getEmptyMonthlySeries() },
      { name: '', type: 'bar', data: getEmptyMonthlySeries() },
      { name: '', type: 'bar', data: getEmptyMonthlySeries() },
    ],
    options: {
      chart: {
        height: 390,
        type: 'area',
        toolbar: { show: false },
        zoom: { enabled: false }
      },
      responsive: [
        {
          breakpoint: 567,
          options: {
            chart: {
              width: 300,
              height: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }
      ],
      stroke: {
        width: [5, 5, 5, 0, 0],
        curve: 'smooth'
      },
      grid: {
        borderColor: labelColor
      },
      legend: {
        show: true,
        offsetY: 10
      },
      colors: ['#D3D3D3', primary, warning, '#026CA1', '#E6B800'],
      fill: {
        type: 'solid',
        opacity: [0.3, 0.3, 0.3, 1, 1]
      },
      plotOptions: {
        bar: {
          dataLabels: {
            orientation: 'vertical',
            position: 'center'
          }
        }
      },
      markers: {
        size: 4,
        strokeWidth: 2,
        strokeColors: '#fff',
        hover: { size: 6 }
      },
      dataLabels: {
        enabled: true,
        formatter: val => (val && !isNaN(val) ? `$${formatCash(val)}` : '')
      },
      xaxis: {
        categories: [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ],
        labels: {
          style: {
            colors: primary
          }
        },
        axisTicks: { show: true },
        axisBorder: { show: false },
        tickPlacement: 'on'
      },
      yaxis: {
        tickAmount: 10,
        labels: {
          style: {
            colors: strokeColor
          },
          formatter: value =>
            !isNaN(value) ? `$${formatCash(value)}` : '$0'
        }
      },
      tooltip: {
        shared: false,
        x: { show: true },
        y: {
          formatter: value =>
            value !== undefined && !isNaN(value)
              ? formatCurrency(value)
              : '$0'
        }
      }
    }
  })

  useEffect(() => {
    const source = filteredSales ?? facility
    if (!source) return
    setBarChartState(prev => ({
      ...prev,
      series: [
        {
          name: `${source.previousYear - 1}`,
          type: 'area',
          data: source.salesTrendSeries.twoYearsAgo,
        },
        {
          name: `${source.previousYear}`,
          type: 'area',
          data: source.salesTrendSeries.previousYear,
        },
        {
          name: `${source.currentYear}`,
          type: 'area',
          data: source.salesTrendSeries.currentYear,
        },
        {
          name: `${source.previousYear} MTD`,
          type: 'bar',
          data: source.salesTrendSeries.previousYtd,
        },
        {
          name: `${source.currentYear} MTD`,
          type: 'bar',
          data: source.salesTrendSeries.currentYtd,
        },
      ],
      options: {
        ...prev.options,
        legend: {
          show: true,
          position: 'bottom',
          horizontalAlign: 'center',
          fontSize: '13px',
          fontWeight: 500,
          markers: {
            size: 0,
            customHTML: function (seriesIndex, opts) {
              return '';
            }
          },
          formatter: function (seriesName, opts) {
            const color = opts.w.config.colors[opts.seriesIndex];
            const type = opts.w.config.series[opts.seriesIndex].type;

            let marker = '';

            if (type === 'area') {
              marker = `
        <span style="
          display:inline-block;
          width:18px;
          height:3px;
          background:${color};
          border-radius:3px;
          margin-right:6px;
          vertical-align:middle;
        "></span>
      `;
            } else if (type === 'bar') {
              marker = `
        <span style="
          display:inline-block;
          width:10px;
          height:15px;
          background:${color};
          border-radius:2px;
          margin-right:6px;
          vertical-align:middle;
        "></span>
      `;
            }

            return marker + seriesName;
          },
          itemMargin: {
            horizontal: 12,
            vertical: 6
          }
        }
      }
    }));
  }, [filteredSales, facility])

  const [topProductsChartOptions, setTopProductsChartOptions] = useState({
    chart: {
      height: 390,
      toolbar: { show: false },
      type: 'pie',
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return Math.round(val) + '%';
      },
    },
    tooltip: {
      enabled: true,
      fillSeriesColor: false,
      theme: 'light',
      y: {
        formatter: function () {
          return '';
        },
      },
    },
    labels: [],
    legend: {
      position: 'right',
      formatter: function (seriesName, opts) {
        return seriesName;
      },
    },
    responsive: [
      {
        breakpoint: 567,
        options: {
          chart: {
            width: 300,
            height: 500
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ],
  })

  useEffect(() => {
    const categories =
      filteredTopProducts?.productUsage?.labels ||
      facility?.productUsage?.labels ||
      []

    setTopProductsChartOptions(prev => ({
      ...prev,
      labels: categories,
    }))
  }, [filteredTopProducts, facility])

  const handleApplyFilteredFacilityTopProducts = () => {
    const widgetName = 'Top Product Usage'
    const selectedDays = watch('myTopProductsDaysFilter')

    fetchFilteredFacilitySales({
      widgetName,
      days: selectedDays,
    })
  }

  const [expandedPhysicians, setExpandedPhysicians] = useState(new Set())

  const togglePhysician = (name) => {
    setExpandedPhysicians(prev => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)

      return next
    })
  }

  if (!facility) {
    return <div></div>
  }

  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(facility.address)}`
  const productCategoryOptions = [defaultProductOption, ...facility.productFamilies]

  return (
    <div className='facilityDetailsPage'>
      <Head>
        <title>{`${facility.name} - My Facilities`}</title>
        <meta name='description' content={`${facility.name || 'Facility'} dashboard`} />
      </Head>

      {/* Header Card */}
      <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
        <Grid item xs={12} sm={10} md={10} lg={8}>
          <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
            <Box display='flex' flexDirection='column'>
              <Grid container spacing={5} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Box sx={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        backgroundColor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <Icon icon='mdi:hospital-building' width={28} height={28} />
                    </Box>
                    <Box>
                      <Typography className='weight-600 mb_0' variant='h4' sx={{ display: 'block', lineHeight: 1 }}>
                        {facility.name}
                      </Typography>
                      <Typography variant='body2' sx={{ display: 'block', fontSize: 14, lineHeight: 1, color: 'text.secondary' }}>
                        {facility.type}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={6}
                  lg={6}
                  sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'flex-end', gap: 2, mb: 4 }}
                >
                  <Button
                    variant='contained'
                    component='a'
                    sx={{ px: '7px', py: '12px', minWidth: '80px !important' }}
                    href={`tel:${facility.mainPhone.replace(/[^\d]/g, '')}`}
                  >
                    <Icon icon='mdi:phone' />
                  </Button>
                  <Button
                    variant='contained'
                    component='a'
                    sx={{ px: '7px', py: '12px', minWidth: '80px !important' }}
                    href={`mailto:${facility.email}`}
                  >
                    <Icon icon='mdi:email-outline' />
                  </Button>

                </Grid>
              </Grid>

              <Divider />

              <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0, mt: 2 }}>

                {/* Row 1: Facility Phone | Email | Address */}
                <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:phone' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>PHONE</label>
                      {facility.mainPhone}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:email-outline' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>EMAIL</label>
                      {facility.email}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'flex-start', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Icon icon='mdi:map-marker' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.3 }}>
                      <label>ADDRESS</label>
                      {facility.address}
                    </Typography>
                  </Box>
                </Grid>

                {/* Row 2: Contact Phone |Contact email| GPO Affiliation | IDN Affiliation */}

     <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:office-building-outline' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>IDN AFFILIATION</label>
                      {facility.idnAffiliation}
                    </Typography>
                  </Box>
                </Grid>


                <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:hospital-box-outline' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>GPO AFFILIATION</label>
                      {facility.gpoAffiliation}
                    </Typography>
                  </Box>

                {/* Do not hate on this invisible grid box. It is empty on purpose. */}

                </Grid>
 <Grid item xs={12} sm={6} md={4} lg={4}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                    </Typography>
                  </Box>
                </Grid>


                <Grid item xs={12} sm={12} md={12} lg={12} sx={{ p: 0, mb: 2 }}>
                  <Divider />
                </Grid>



                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:account-tie' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>LAST SALES REP</label>
                      {facility.lastSalesRep}
                    </Typography>
                  </Box>
                </Grid>

                   {/* last case on field*/}
            {/*    <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Icon icon='mdi:calendar-clock' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                      <label>LAST CASE ON</label>
                      {facility.lastCaseOn}
                    </Typography>
                  </Box>
                </Grid>

                */}

                {/* Last Procedure — full-width structured block */}
                <Grid item xs={12} sm={12} md={12} lg={12}>
                  <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'flex-start', gap: 4 }}>
                    <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Icon icon='mdi:file-chart-outline' fontSize={24} />
                    </Box>
                    <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '6px', lineHeight: 1.4 }}>
                      <label>LAST PROCEDURE</label>
                      <span>Date: {facility.lastProcedureDate}</span>
                      <span>Surgeon: {facility.lastProcedureSurgeon}</span>
                      <span>Surgery Type: {facility.lastProcedure}</span>
                    </Typography>
                  </Box>
                </Grid>

              </Grid>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Stats + Sales Trend Card */}
      <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
        <Grid item xs={12} sm={10} md={10} lg={8}>
          <Card sx={{ padding: 5, minHeight: 120, mb: 8 }}>
            <Box display='flex' flexDirection='column'>
              <Grid container spacing={5} sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                    Facility YTD Sales
                  </Typography>
                  <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                    <strong className='sales-value text-org'>{formatCurrency(facility.ytdSales)}</strong> / year
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                     Opportunity Value
                  </Typography>
                  <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                    <strong className='sales-value text-red'>{formatCurrency(facility.opportunityValue)}</strong> / year
                  </Typography>
                </Grid>
              </Grid>

              <Grid container className='trends-block' spacing={5} sx={{ display: 'flex', justifyContent: 'space-between', mb: 8 }}>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Card className='fo-box-shadow' sx={{ px: 6, py: 6 }}>
                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                      MoM Trends
                    </Typography>
                    <Typography
                      variant='div'
                      sx={{
                        mb: 2,
                        display: 'flex',
                        fontSize: 14,
                        alignItems: 'center',
                        gap: 1,
                        color: facility.momChange >= 0 ? 'success.main' : 'error.main'
                      }}
                    >
                      <strong className='sales-value'>
                        <Icon
                          icon={facility.momChange >= 0 ? 'mdi:arrow-up' : 'mdi:arrow-down'}
                          style={{ color: facility.momChange >= 0 ? '#4CAF50' : '#F44336' }}
                        />
                        {formatCurrency(Math.abs(facility.momChange))} ({facility.momPercent}%)
                      </strong>
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={6} lg={6}>
                  <Card className='fo-box-shadow' sx={{ px: 6, py: 6 }}>
                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>
                      YoY Trends
                    </Typography>
                    <Typography
                      variant='div'
                      sx={{
                        mb: 2,
                        display: 'flex',
                        fontSize: 14,
                        alignItems: 'center',
                        gap: 1,
                        color: facility.yoyChange >= 0 ? 'success.main' : 'error.main'
                      }}
                    >
                      <strong className='sales-value'>
                        <Icon
                          icon={facility.yoyChange >= 0 ? 'mdi:arrow-up' : 'mdi:arrow-down'}
                          style={{ color: facility.yoyChange >= 0 ? '#4CAF50' : '#F44336' }}
                        />
                        {formatCurrency(Math.abs(facility.yoyChange))} ({facility.yoyPercent}%)
                      </strong>
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Box>

            <Grid className='trends-graph' container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
              <Grid item xs={12} sm={12} md={12} lg={12}>
                <Box sx={{ padding: 0, minHeight: 120, mb: 5 }}>
                  <Grid item xs={12} sm={12} md={12} sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: {
                      xs: 'wrap',
                      sm: 'nowrap',
                    },
                    mb: 5, gap: 3
                  }}>
                    <Box>
                      <Typography variant='h4' sx={{ width: 'max-content', fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Sales Trend Graph</Typography>
                    </Box>
                    <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                      <Grid item xs={12} sm={3} md={3} lg={3}>
                        <Controller
                          name='productCategory'
                          control={control}
                          defaultValue={defaultProductOption}
                          render={({ field }) => {
                            const handleChange = (_, newValue) => {
                              if (!newValue) {
                                field.onChange(defaultProductOption);

                                return;
                              }
                              field.onChange(newValue);
                            };

                            return (
                              <CustomAutocomplete
                                options={productCategoryOptions}
                                sx={{ mb: 2 }}
                                value={field.value || defaultProductOption}
                                slotProps={{
                                  popper: {
                                    sx: {
                                      zIndex: 1
                                    }
                                  }
                                }}
                                onChange={handleChange}
                                getOptionLabel={(option) => option || ''}
                                isOptionEqualToValue={(option, value) => option === value}
                                disableClearable
                                renderInput={(params) => (
                                  <CustomTextField
                                    {...params}
                                    label='Product Category'
                                    error={!!errors.productCategory}
                                    helperText={errors.productCategory?.message}
                                  />
                                )}
                              />
                            );
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={3} md={3} lg={3}>
                        <Button sx={{ display: 'block', width: '100%', mb: 2, mt: 0 }} className='left-btn' variant='contained' onClick={handleClickSalesFilter}>Apply</Button>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                      <Typography className='weight-600' variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{facility.previousYear} YTD</small><span className='text-org'>{formatCurrency(facility.previousYtdTotal)}</span></Typography>
                      <Typography className='weight-600' variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{facility.currentYear} YTD</small>{formatCurrency(facility.currentYtdTotal)}</Typography>
                    </Box>
                    <Box className='fus-graph' sx={{ mb: 4 }}>
                      {barChartState?.series?.length > 0 && barChartState.series.every(s => Array.isArray(s.data)) && (
                        <ReactApexChart
                          options={barChartState.options}
                          series={barChartState.series}
                          type='line'
                          height={430}
                        />
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                      <Typography className='weight-600' variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{facility.previousYear - 1} Total</small><span className='text-org'>{formatCurrency(facility.twoYearsAgoTotal)}</span></Typography>
                      <Typography className='weight-600' variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{facility.previousYear} Total</small>{formatCurrency(facility.previousYearTotal)}</Typography>
                    </Box>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </Card>
        </Grid>
      </Grid>

      {/* Top Product Usage Card */}
      <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
        <Grid item xs={12} sm={10} md={10} lg={8}>
          <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
            <Grid item xs={12} sm={12} md={12} sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: {
                xs: 'wrap',
                sm: 'nowrap',
              },
              mb: 3, gap: 3
            }}>
              <Box>
                <Typography variant='h4' sx={{ width: 'max-content', fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Top Product Usage</Typography>
              </Box>
              <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                <Grid item xs={12} sm={3} md={3} lg={3}>
                  <Controller
                    name='myTopProductsDaysFilter'
                    control={control}
                    defaultValue='0'
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label='Days'
                        size='small'
                        className='natdaysfilter'
                        sx={{ width: '100%', mb: 2 }}
                      >
                        <MenuItem value='0'>All Days</MenuItem>
                        <MenuItem value='7'>7 Days</MenuItem>
                        <MenuItem value='15'>15 Days</MenuItem>
                        <MenuItem value='30'>30 Days</MenuItem>
                        <MenuItem value='90'>90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={3} md={3} lg={3}>
                  <Button sx={{ display: 'block', width: '100%', mb: 2 }} className='left-btn' variant='contained' onClick={handleApplyFilteredFacilityTopProducts}> Apply</Button>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} md={12}>
              <Box className='trends-graph' sx={{ mt: 8 }}>
                <Box className='fus-graph' sx={{ mb: 4 }}>
                  {(
                    (
                      filteredTopProducts?.productUsage?.values?.length > 0 &&
                      filteredTopProducts?.productUsage?.labels?.length > 0
                    ) ||
                    (
                      facility?.productUsage?.values?.length > 0 &&
                      facility?.productUsage?.labels?.length > 0
                    )
                  ) ? (
                    <ReactApexChart
                      options={topProductsChartOptions}
                      series={
                        filteredTopProducts?.productUsage?.values ||
                        facility?.productUsage?.values
                      }
                      type='pie'
                      height={390}
                    />
                  ) : (
                    <Typography variant='body2' sx={{ textAlign: 'center', color: 'text.secondary', py: 8 }}>
                      No product usage data found for the selected time period.
                    </Typography>
                  )}
                </Box>
              </Box>
            </Grid>
          </Card>
        </Grid>
      </Grid>

      {/* Doctors Card */}
      <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
        <Grid item xs={12} sm={10} md={10} lg={8}>
          <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
            <Typography variant='h4' sx={{ display: 'block', lineHeight: 1.1, mb: 3 }}>
              Doctors at {facility.name}
            </Typography>
             <Typography variant='h6' sx={{ display: 'block', lineHeight: 1.1, mb: 3 }}>
            Four-quarter view of sales versus opportunity value
            </Typography>
            <Box className='cus-tabel-data' display='flex' flexDirection='column'>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Doctors</TableCell>
                      <TableCell align='right'>Fusion Sales</TableCell>
                      <TableCell align='right'> Opportunity Value</TableCell>
                      <TableCell align='right'>Cases by Volume</TableCell>
                      <TableCell sx={{ width: 56 }} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {facility.physicians?.map((physician) => (
                      <React.Fragment key={physician.name}>
                        <TableRow>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Box
                                sx={{
                                  padding: '8px',
                                  border: 'solid 2px #eee',
                                  borderRadius: '50%',
                                  width: 44,
                                  height: 44,
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  flexShrink: 0
                                }}
                              >
                                <img width={22} height={22} src='/images/pages/user-doctor-black.svg' alt='Doctor' />
                              </Box>
                              <Typography variant='body2' sx={{ fontWeight: 700, color: 'primary.main' }}>
                                {physician.name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align='right' sx={{ fontWeight: 700, color: 'warning.main' }}>
                            {formatCurrency(physician.totalSales)}
                          </TableCell>
                          <TableCell align='right' sx={{ fontWeight: 700, color: 'error.main' }}>
                            {formatCurrency(physician.opportunityValue)}
                          </TableCell>
                          <TableCell align='right'>{physician.caseVolume} cases</TableCell>
                          <TableCell align='right'>
                            <Box
                              onClick={() => togglePhysician(physician.name)}
                              sx={{
                                cursor: 'pointer',
                                width: 32,
                                height: 32,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: expandedPhysicians.has(physician.name) ? '2px solid' : 'none',
                                borderColor: 'primary.main',
                                borderRadius: 1,
                                ml: 'auto'
                              }}
                            >
                              <Icon
                                icon={expandedPhysicians.has(physician.name) ? 'mdi:menu-up' : 'mdi:menu-down'}
                                fontSize={20}
                              />
                            </Box>
                          </TableCell>
                        </TableRow>
                        {expandedPhysicians.has(physician.name) && physician.procedures?.map((proc) => (
                          <TableRow key={`${physician.name}-${proc.name}`} sx={{ backgroundColor: '#FAFAFA' }}>
                            <TableCell sx={{ pl: 12 }}>
                              <Typography variant='body2'>{proc.name}</Typography>
                            </TableCell>
                            <TableCell align='right' sx={{ fontWeight: 600, color: 'warning.main' }}>
                              {formatCurrency(proc.totalSales)}
                            </TableCell>
                            <TableCell align='right' sx={{ fontWeight: 600, color: 'warning.main' }}>
                              {formatCurrency(proc.opportunityValue)}
                            </TableCell>
                            <TableCell align='right' sx={{ color: 'text.secondary' }}>
                              {proc.caseVolume} cases
                            </TableCell>
                            <TableCell />
                          </TableRow>
                        ))}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </div>
  )
}

export default FacilityDetail
