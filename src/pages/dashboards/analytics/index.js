import { Icon } from '@iconify/react'
import {
  Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
  ListItemIcon, Switch, Grid,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  InputAdornment,
  Tooltip,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  ListSubheader,
  TextField,
  Skeleton,
  useMediaQuery,
  useTheme,
  CircularProgress
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { act, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSpinner } from 'src/context/SpinnerContext';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomAutocomplete from 'src/@core/components/mui/autocomplete';
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar';
import { CustomFooter } from 'src/@core/layouts/utils';

import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useNationalAccountDashboards } from 'src/hooks/dashboards/nationalAccountDashb';
import { styled } from '@mui/material/styles'
import { useDashboardAnalytics } from 'src/hooks/dashboards/DashboardAnalytics';
import { FaAngleDown, FaAngleUp } from "react-icons/fa";
import { useRouter } from 'next/router';
import { useSalesReports } from 'src/hooks/reports/sales/useSales';
import { MaterialReactTable } from 'material-react-table';
import Link from 'next/link';
import Head from 'next/head';
import { useDashboardLoading } from 'src/context/DashboardLoadingContext';
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions';

// import Script from 'next/script';
// import ManualApexChart from '../ApexChart';
// import MixedGroupedStackChart from '../ApexChart';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })


const CustomCloseButton = styled(IconButton)(({ theme }) => ({
  top: 0,
  right: 0,
  color: 'grey.500',
  position: 'absolute',
  boxShadow: theme.shadows[2],
  transform: 'translate(10px, -10px)',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: '#FFF',
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(7px, -5px)',
    backgroundColor: '#FFF'
  }
}))


const index = () => {
  const productCategory = useDashboardAnalytics()
  const nationalaccDash = useNationalAccountDashboards()
  const { dashboardLoading, setDashboardLoading } = useDashboardLoading();
  const [tableLoadingDownMom, setTableLoadingDownMom] = useState(false);
  const permissions = useWidgetPermissions()

  const { setLoading } = useSpinner()
  const didMountRef = useRef(false);
  const didMountRegionalRef = useRef(false);
  const prevIdsRef = useRef([]);
  const prevRegionalIdRef = useRef(null);

  const didMountDivisionRef = useRef(false);
  const prevDivisionIdRef = useRef(null);

  const route = useRouter()
  const reports = useSalesReports()


  useEffect(() => {
    productCategory.fetchDashboardAnalytics()
      .then(res => {
        productCategory.setFilteredDashboard(null)
      })
  }, [])


  const [graphLoading, setGraphLoading] = useState(false);
  const [tableLoadingUpMom, setTableLoadingUpMom] = useState(false);
  const [topProductsLoading, setTopProductsLoading] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [expenseLoading, setExpenseLoading] = useState(false);

  const widgetPermissions = permissions?.widgetPermissions || []

  const isDivisionDropdownPermission = widgetPermissions?.some(
    item => item.widgetID === 2 && item.isActive === 1
  );

  const isRegionDropdownPermission = widgetPermissions?.some(
    item => item.widgetID === 3 && item.isActive === 1
  );

  const isDistributorDropdownPermission = widgetPermissions?.some(
    item => item.widgetID === 4 && item.isActive === 1
  );

  const isSalespersonDropdownPermission = widgetPermissions?.some(
    item => item.widgetID === 5 && item.isActive === 1
  );

  const isThisYearToDatePermission = widgetPermissions?.some(
    item => item.widgetID === 6 && item.isActive === 1
  );

  const isMonthlySalesGoalPermission = widgetPermissions?.some(
    item => item.widgetID === 7 && item.isActive === 1
  );

  const isAlertsPermission = widgetPermissions?.some(
    item => item.widgetID === 8 && item.isActive === 1
  );

  const isMyTop10Permission = widgetPermissions?.some(
    item => item.widgetID === 9 && item.isActive === 1
  );

  const isDoctorsTrendingChartsPermission = widgetPermissions?.some(
    item => item.widgetID === 10 && item.isActive === 1
  );

  const isSalesTrendGraphWidgetPermission = widgetPermissions?.some(
    item => item.widgetID === 11 && item.isActive === 1
  );

  const isTopProductUsagePermission = widgetPermissions?.some(
    item => item.widgetID === 12 && item.isActive === 1
  );

  const isDistributorTrendingPermission = widgetPermissions?.some(
    item => item.widgetID === 13 && item.isActive === 1
  );

  const isShippingEvaluationPermission = widgetPermissions?.some(
    item => item.widgetID === 14 && item.isActive === 1
  );

  const isExpenseReportPermission = widgetPermissions?.some(
    item => item.widgetID === 15 && item.isActive === 1
  );

  useEffect(() => {
    const isTableLoading =
      tableLoadingDownMom ||
      tableLoadingUpMom;

    // const isLoading =
    //   (productCategory.loading && !graphLoading && !topProductsLoading && !isTableLoading) ||
    //   (reports.loading && !isTableLoading && !topProductsLoading) ||
    //   (nationalaccDash.loading && !isTableLoading && !topProductsLoading);
    const isLoading =
      (productCategory.loading &&
        !graphLoading &&
        !topProductsLoading &&
        !shippingLoading &&
        !expenseLoading &&
        !tableLoadingDownMom &&
        !tableLoadingUpMom) ||
      reports.loading ||
      nationalaccDash.loading;

    setDashboardLoading(isLoading);
  }, [
    productCategory.loading,
    reports.loading,
    nationalaccDash.loading,
    graphLoading,
    tableLoadingDownMom,
    tableLoadingUpMom,
    topProductsLoading
  ]);

  // useEffect(() => {
  //   const isLoading =
  //     (productCategory.loading && !graphLoading) ||
  //     reports.loading ||
  //     nationalaccDash.loading;

  //   setDashboardLoading(isLoading);
  // }, [productCategory.loading, reports.loading, nationalaccDash.loading, graphLoading]);

  const loadingProductCategory = productCategory?.loading;
  const loadingReports = reports?.loading;
  const loadingNationalDash = nationalaccDash?.loading;

  const loading =
    productCategory?.loading ||
    reports?.loading ||
    nationalaccDash?.loading;

  const [skeletonLoader, setSkeletonLoader] = useState(false);

  // useEffect(() => {
  //   setTimeout(() => {
  //     setSkeletonLoader(loading);
  //   }, 0);
  // }, [loading]);



  const strokeColor = '#b9c3cd'
  const primary = '#013047'
  const warning = '#FDB615'
  const labelColor = '#e7e7e7'

  const dashboardData = productCategory?.nationalAccData || null
  const filteredDashboardData = productCategory?.filteredDoctorTopProducts || null
  const filteredSalesTrendGraphData = productCategory?.filteredMySalesTrendGraph || null
  const filteredDoctorTrend = productCategory?.filteredDoctorTrend || null
  const filteredDashboard = productCategory?.filteredDashboard || null
  const myRole = (filteredDashboard?.my_role_id ?? dashboardData?.my_role_id) || null
  const isSalesRep = myRole === 3
  const isDistributor = myRole === 2
  const isNational = myRole === 13
  const isSalesNational = myRole === 28
  const filteredShippingEvaluationData = productCategory?.filteredShippingEvaluation || null
  const filteredExpenseReportData = productCategory?.filteredExpenseReport || null
  const filteredDistributorData = nationalaccDash?.filteredSalesDistributor || null
  const disabledRoles = (filteredDashboard?.disabled_roles ?? dashboardData?.disabled_roles) || []
  const allPhysicians = (filteredDashboard?.physicians ?? dashboardData?.physicians) || [];
  const divisionsData = (filteredDashboard?.user_divisions ?? dashboardData?.user_divisions) || [];
  const productFamilies = (filteredDashboard?.product_families ?? dashboardData?.product_families) || [];

  const defaultProductOption = {
    product_family: "All Products",
    npi: "0",
    isDefault: true,
  };

  const productCategoryOptions = useMemo(() => {
    const sortedFamilies = [...(productFamilies || [])].sort((a, b) =>
      a.product_family.toLowerCase().localeCompare(
        b.product_family.toLowerCase()
      )
    );

    return [defaultProductOption, ...sortedFamilies];
  }, [productFamilies]);


  const updatedDistriSalesPersonOptions = useMemo(() => {
    if (productCategory?.filteredRegionalUser) {
      return productCategory.filteredRegionalUser
    }

    return {
      location_groups: dashboardData?.location_groups || [],
      sales_persons: dashboardData?.sales_persons || [],
    }
  }, [productCategory?.filteredRegionalUser, dashboardData,])

  useEffect(() => {
    productCategory.setFilteredRegionalUsers(null)
  }, [route])

  const [filteredSalesTrendGraph, setFilteredSalesTrendGraph] = useState(null)
  const [isFilteredGraph, setIsFilteredGraph] = useState(false);

  useEffect(() => {
    if (filteredSalesTrendGraphData && Object.keys(filteredSalesTrendGraphData).length > 0) {
      setFilteredSalesTrendGraph(filteredSalesTrendGraphData)
    }
  }, [filteredSalesTrendGraphData])

  const [checked, setChecked] = useState(true)
  const [active, setActive] = useState(false)

  const source = isFilteredGraph
    ? filteredSalesTrendGraphData
    : (filteredDashboard || dashboardData);

  const safeArray = arr => Array.isArray(arr) ? arr : Array(12).fill(0);

  const saved2025 = safeArray(source?.sales_trends?.cm_saved_order_sales);
  const mtd2025 = safeArray(source?.current_year_sales_MTD);

  const bubbleY = saved2025.map((val, i) => (val ? mtd2025[i] + val : null));

  const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const bubbleData = categories?.map((month, i) =>
    bubbleY[i] !== null
      ? { x: month, y: bubbleY[i], total: parseInt(mtd2025[i]) + parseInt(saved2025[i]), }
      : { x: month, y: null }
  );


  const [barChartState, setBarChartState] = useState({
    series: [],
    options: {
      chart: {
        height: 390,
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
      },
      stroke: {
        width: [5, 5, 5, 0, 0, 0],
        curve: 'smooth',
      },
      colors: ['#D3D3D3', primary, warning, "#026CA1", "#E6B800", "#ff0000"],
      fill: {
        type: 'solid',
        opacity: [0.3, 0.3, 0.3, 1, 1, 1],
      },
      markers: {
        size: [0, 0, 0, 0, 0, 10],
        colors: ['transparent'],
        strokeWidth: 0,
        hover: { size: 12 },
        shape: "square",
        offsetX: 21,
      },
      plotOptions: {
        bar: {
          dataLabels: {
            orientation: 'vertical',
            position: 'center',
          },
        },
      },
      xaxis: {
        categories: categories,
      },
      yaxis: {
        labels: {
          formatter: (value) => "$" + formatCash(value),
        },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: function (value, { seriesIndex, dataPointIndex, w }) {
            const series = w.config.series?.[seriesIndex];
            const dataArr = Array.isArray(series?.data) ? series.data : [];
            const point = dataArr?.[dataPointIndex] || {};
            const name = w.globals.seriesNames?.[seriesIndex] || '';
            const total = Number(point?.total ?? value ?? 0);

            if (name === '2025' || name === '2025 Saved') {
              return `$${(total || 0).toLocaleString()}`;
            }
            
return `$${(Number(value) || 0).toLocaleString()}`;
          },
        },
      },

      dataLabels: {
        enabled: true,
        background: {
          enabled: true,
          borderRadius: 4,
          padding: 10,
          opacity: 1,
        },
        style: {
          fontSize: '12px',
          fontWeight: 600,
        },
        offsetY: 0,
        textAnchor: "middle",
        formatter: function (val, { seriesIndex, dataPointIndex, w }) {
          const name = w.globals.seriesNames[seriesIndex];
          const value = Number(val || 0);
          if (!value) return '';

          const formatted =
            value >= 1_000_000
              ? `$${(value / 1_000_000).toFixed(2)}m`
              : value >= 1_000
                ? `$${(value / 1_000).toFixed(2)}k`
                : `$${value}`;

          return formatted;
        },
      },
    },
  });

  const [expenseReportOptions, setExpenseReportOptions] = useState({})
  const [series, setSeries] = useState([])

  const expenseCategories = (filteredDashboard?.expense_categories ?? filteredExpenseReportData?.expense_categories ?? dashboardData?.expense_categories) || []
  const categoryIcons = (filteredDashboard?.category_icons ?? filteredExpenseReportData?.category_icons ?? dashboardData?.category_icons) || []
  const expenses = (filteredDashboard?.expenses ?? filteredExpenseReportData?.expenses ?? dashboardData?.expenses) || []

  useEffect(() => {
    let markerNumber = 0
    const fillStrokeColors = expenseCategories.map(() => '#fff')

    setSeries(expenses)

    setExpenseReportOptions({
      chart: {
        height: 390,
        toolbar: { show: false },
        type: 'pie'
      },
      dataLabels: {
        enabled: true,
        formatter: function (val) {
          return Math.round(val) + '%'
        }
      },
      labels: expenseCategories,
      responsive: [
        {
          breakpoint: 767,
          options: {
            chart: { height: 500 },
            legend: { position: 'bottom' }
          }
        },
        {
          breakpoint: 1080,
          options: {
            chart: { height: 500 },
            legend: { position: 'bottom' }
          }
        }
      ],
      tooltip: {
        enabled: true,
        fillSeriesColor: false,
        theme: 'light',
        y: {
          formatter: () => ''
        },
        marker: { show: false }
      },
      legend: {
        markers: {
          strokeWidth: 1,
          fillColors: fillStrokeColors,
          customHTML: function () {
            const expenseType = expenseCategories[markerNumber].split(':')[0]
            const categoryIcon = categoryIcons[expenseType]
            markerNumber++

            if (markerNumber === expenseCategories.length) {
              markerNumber = 0
            }

            if (categoryIcon) {
              return `<span class="custom-marker"><i class="${categoryIcon}"></i></span>`
            } else {
              return `<span class="custom-marker"><i class="fas fa-info-circle"></i></span>`
            }
          },
          offsetX: -10
        }
      }
    })
  }, [dashboardData, filteredExpenseReportData, filteredDashboard])



  const [shippingEvaluationOptions, setShippingEvaluationOptions] = useState({
    series: [],
    options: {
      chart: {
        height: 390,
        toolbar: { show: false },
        type: "bar",
      },
      colors: [warning],
      plotOptions: {
        bar: {
          horizontal: true,
        },
      },
      dataLabels: {
        enabled: false,
      },
      xaxis: {
        categories: [],
        labels: {
          style: {
            colors: strokeColor,
          },
        },
        title: {
          text: "Number of Shipments",
          offsetX: 0,
          offsetY: 0,
          style: {
            fontSize: "15px",

            // fontFamily: "Times New Roman, Times, serif",
            fontWeight: 100,
          },
        },
      },
      grid: {
        xaxis: {
          lines: {
            show: true,
          },
        },
      },
      yaxis: {
        axisTicks: {
          show: true,
        },
      },
    },
  })

  useEffect(() => {
    setShippingEvaluationOptions({
      series: [
        {
          name: "Number of Shipments",
          data: filteredDashboard?.number_of_shipments || filteredShippingEvaluationData?.number_of_shipments || dashboardData?.number_of_shipments,
        },
      ],
      options: {
        ...shippingEvaluationOptions.options,
        xaxis: {
          ...shippingEvaluationOptions.options.xaxis,
          categories: filteredDashboard?.carrier_services || filteredShippingEvaluationData?.carrier_services || dashboardData?.carrier_services,
        },
      },
    })
  }, [dashboardData, filteredShippingEvaluationData, filteredDashboard])

  const [chartOptions] = useState({
    chart: {
      height: 230,
      type: 'radialBar',
      sparkline: {
        enabled: true
      },
      dropShadow: {
        enabled: true,
        blur: 3,
        left: 1,
        top: 1,
        opacity: 0.1
      }
    },
    colors: ['#28C76F'],
    plotOptions: {
      radialBar: {
        size: 100,
        startAngle: -150,
        endAngle: 150,
        hollow: {
          size: '70%'
        },
        track: {
          background: strokeColor,
          strokeWidth: '50%'
        },
        dataLabels: {
          name: {
            show: false
          },
          value: {
            offsetX: 16,
            offsetY: 16,
            color: '#99a2ac',
            fontSize: '2rem'
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: ['#00b5b5'],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100]
      }
    },
    stroke: {
      lineCap: 'round'
    }
  })


  const [topProductsChartOptions, setTopProductsChartOptions] = useState({
    chart: {
      height: 390,
      toolbar: { show: false },
      type: "pie",
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return Math.round(val) + "%";
      },
    },
    tooltip: {
      enabled: true,
      fillSeriesColor: false,
      theme: "light",
      y: {
        formatter: function () {
          return "";
        },
      },
    },
    labels: [],
    legend: {
      position: "right",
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
  });

  useEffect(() => {
    const categories =
      filteredDashboard?.product_categories ||
      productCategory?.filteredDoctorTopProducts?.product_categories ||
      dashboardData?.product_categories ||
      [];

    setTopProductsChartOptions(prev => ({
      ...prev,
      labels: categories,
    }));

  }, [productCategory?.filteredDoctorTopProducts, dashboardData, filteredDashboard]);


  const [topDoctorsOptions, settopDoctorsOptions] = useState({})
  const [topDoctorsSeries, setTopDoctorsSeries] = useState([])

  const filteredMyTopDoctors = productCategory?.filteredMyTopDoctors?.my_top_doctors || null
  const filteredDoctors = filteredDashboard?.my_top_doctors || null

  const doctorSource = useMemo(
    () => filteredDoctors || filteredMyTopDoctors || dashboardData?.my_top_doctors || {},
    [filteredDoctors, filteredMyTopDoctors, dashboardData]
  )
  const physicianNamesRef = useRef([]);
  const doctorMapRef = useRef({});

  const handleDoctorClick = (index) => {
    const names = physicianNamesRef.current;
    const doctorMap = doctorMapRef.current;

    const clickedName = (names[index] || "").trim();
    const key = clickedName.toLowerCase();

    let doctor = doctorMap[key];

    if (!doctor && allPhysicians?.length) {
      doctor = allPhysicians.find((p) => {
        const pname = (p?.name || p?.full_name || "").toLowerCase();
        
return (
          pname === key ||
          pname.includes(key) ||
          key.includes(pname)
        );
      });
    }

    if (doctor) {
      doctorRedirect(doctor.encrypted_npi, doctor.npi);
    }
  };



  const physicianSales = useMemo(() => {
    return Array.isArray(doctorSource?.doctor_sales)
      ? doctorSource.doctor_sales
      : [];
  }, [doctorSource?.doctor_sales]);

  const physicianNames = useMemo(() => {
    return Array.isArray(doctorSource?.doctor_names)
      ? doctorSource.doctor_names
      : [];
  }, [doctorSource?.doctor_names]);

  const doctorMap = useMemo(() => {
    const map = {};
    (allPhysicians || []).forEach((p) => {
      const key = (p?.name || p?.full_name || "")
        .trim()
        .toLowerCase();
      if (key) map[key] = p;
    });
    
return map;
  }, [allPhysicians]);


  useEffect(() => {
    if (!physicianNames.length || !physicianSales.length) return;

    physicianNamesRef.current = physicianNames;
    doctorMapRef.current = doctorMap;

    setTopDoctorsSeries([
      {
        name: "Year-to-date",
        data: physicianSales,
      },
    ]);

    settopDoctorsOptions({
      chart: {
        height: 400,
        toolbar: { show: false },
        type: "bar",
        events: {
          dataPointSelection: (e, ctx, config) => {
            if (config?.dataPointIndex >= 0) {
              handleDoctorClick(config.dataPointIndex);
            }
          },
          click: (e, ctx, config) => {
            if (config?.dataPointIndex >= 0) {
              handleDoctorClick(config.dataPointIndex);
            }
          },
        },
      },
      colors: ["#FFB020"],
      plotOptions: {
        bar: {
          horizontal: true,
          dataLabels: { position: "top" },
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (val) => d3.format("$,")(val),
        offsetX: 40,
        style: {
          fontSize: "12px",
          colors: [primary],
        },
      },
      xaxis: {
        categories: physicianNames,
        labels: {
          style: { colors: strokeColor },
          formatter: (value) => d3.format("$,")(value),
        },
        title: {
          text: "Sales ($)",
          style: {
            color: primary,
            fontSize: "15px",
            fontWeight: 600,
          },
        },
      },
      grid: {
        xaxis: { lines: { show: true } },
      },
      yaxis: {
        axisTicks: { show: true },
        title: {
          text: "Doctor Name",
          style: {
            color: "#1976d2",
            fontSize: "15px",
            fontWeight: 600,
          },
        },
      },
      tooltip: {
        shared: false,
        x: { show: true },
        y: {
          formatter: (value) => d3.format("$,")(value),
        },
      },
    });
  }, [
    physicianSales,
    physicianNames,
    doctorMap,
    primary,
    strokeColor,
  ]);


  useEffect(() => {
    const source = isFilteredGraph
      ? filteredSalesTrendGraphData
      : (filteredDashboard || dashboardData);

    const mtd = safeArray(source?.current_year_sales_MTD);
    const saved = safeArray(source?.sales_trends?.cm_saved_order_sales);


    const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const bubbleY = saved.map((val, i) => (val ? (mtd[i] || 0) + val : null));

    const bubbleData = categories.map((month, i) => ({
      x: month,
      y: saved[i] ? (mtd[i] || 0) + saved[i] : 0,
      total: (mtd[i] || 0) + (saved[i] || 0),
    }));

    const normalizeData = (arr) =>
      categories.map((month, i) => ({
        x: month,
        y: Number(arr?.[i]),
      }));

    setBarChartState(prev => ({
      ...prev,
      series: [
        { name: `${source?.previous_year - 1}`, type: 'area', data: normalizeData(source?.two_year_ago_monthly_sales) },
        { name: `${source?.previous_year}`, type: 'area', data: normalizeData(source?.sales_trends?.monthly_last_year_sales) },
        { name: `${source?.current_year}`, type: 'area', data: normalizeData(source?.monthly_current_year_sales_till_Previous_month) },
        { name: `${source?.previous_year} MTD`, type: 'bar', data: normalizeData(source?.last_year_sales_MTD) },
        { name: `${source?.current_year} MTD`, type: 'bar', data: normalizeData(mtd) },
        { name: `${source?.current_year} Saved`, type: 'scatter', data: bubbleData },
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

            if (type === 'area' || type === 'scatter') {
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
  }, [
    isFilteredGraph,
    JSON.stringify(filteredSalesTrendGraphData),
    JSON.stringify(filteredDashboard),
    JSON.stringify(dashboardData),
    route
  ]);

  const chartRef = useRef(null);
  const apexChartInstance = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    import('apexcharts').then(({ default: ApexCharts }) => {
      if (apexChartInstance.current) {
        apexChartInstance.current.destroy();
        apexChartInstance.current = null;
      }

      if (
        chartRef.current &&
        barChartState?.series?.length > 0 &&
        barChartState.series.every(s => Array.isArray(s.data))
      ) {
        const options = {
          ...barChartState.options,
          series: barChartState.series
        };
        apexChartInstance.current = new ApexCharts(chartRef.current, options);
        apexChartInstance.current.render();
      }
    });

    return () => {
      if (apexChartInstance.current) {
        apexChartInstance.current.destroy();
        apexChartInstance.current = null;
      }
    };
  }, [barChartState]);


  const formatCash = (n) => {
    if (n < 1e3) return n;
    if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
    if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
    if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
    if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
  };

  const [percentageChartOptions, setPercentageChartOptions] = useState({
    chart: {
      height: 390,
      toolbar: { show: false },
      type: "area",
      zoom: { enabled: false }
    },
    responsive: [
      {
        breakpoint: 767,
        options: {
          chart: {
            width: 200,
            height: 200
          },
          legend: {
            position: "bottom"
          }
        }
      }
    ],
    stroke: { width: [5], curve: "smooth" },
    grid: { borderColor: labelColor },
    legend: { show: true, offsetY: 20 },
    colors: [warning],
    markers: { size: 5, hover: { size: 5 } },
    dataLabels: {
      enabled: true,
      formatter: (val) => {
        if (val > 0) return `${val}% ^`
        if (val < 0) return `${val}% v`
        
return "0% ^"
      }
    },
    xaxis: {
      categories: [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
      ],
      labels: { style: { colors: primary } },
      axisTicks: { show: true },
      axisBorder: { show: false },
      tickPlacement: "on"
    },
    yaxis: {
      tickAmount: 10,
      labels: {
        style: { colors: strokeColor },
        formatter: (value) => `${value}%`
      }
    },
    tooltip: {
      shared: false,
      x: { show: true },
      y: {
        formatter: (value) => {
          if (value > 0) return `${value}% ^`
          if (value < 0) return `${value}% v`
          
return "0% ^"
        }
      }
    }
  })

  const [percentageSeries, setPercentageSeries] = useState([])

  useEffect(() => {
    setPercentageSeries([
      {
        name: `${filteredSalesTrendGraph?.current_year || dashboardData?.current_year} YTD`,
        type: "area",
        data: Array.isArray(filteredSalesTrendGraph?.monthly_sales_diff_in_percent || dashboardData?.monthly_sales_diff_in_percent)
          ? filteredSalesTrendGraph?.monthly_sales_diff_in_percent || dashboardData.monthly_sales_diff_in_percent
          : []
      }
    ])
  }, [dashboardData, filteredSalesTrendGraph])


  const rawCategories = dashboardData?.product_categories || []
  const productCategories = rawCategories.length > 0 ? ['All', ...rawCategories] : []
  const allProductCategories = dashboardData?.all_product_categories || []

  // const isDisabled = productCategories.length === 0

  const filteredViewSalesByData = productCategory?.viewSalesBy?.my_top_sales || null
  const topDoctorsSales = dashboardData?.my_top_doctors || null


  const baseDoctorAlertsData = useMemo(() =>
    (filteredDashboard?.doctor_trending_alerts ??
      filteredDoctorTrend?.doctor_trending_alerts ??
      filteredDashboardData?.doctor_trending_alerts ??
      dashboardData?.doctor_trending_alerts) || [],
    [filteredDashboard, filteredDoctorTrend, filteredDashboardData, dashboardData]
  );

  const baseYoySalesTrendDownData = useMemo(() =>
    (filteredDashboard?.doctor_trending_down_data ??
      filteredDashboardData?.doctor_trending_down_data ??
      dashboardData?.doctor_trending_down_data) || [],
    [filteredDashboard, filteredDashboardData, dashboardData]
  );

  const baseYoySalesTrendUpData = useMemo(() =>
    (filteredDashboard?.doctor_trending_up_data ??
      filteredDashboardData?.doctor_trending_up_data ??
      dashboardData?.doctor_trending_up_data) || [],
    [filteredDashboard, filteredDashboardData, dashboardData]
  );

  const baseMomSalesTrendDownData = useMemo(() =>
    (filteredDashboard?.doctor_trending_down_data_MoM ??
      filteredDashboardData?.doctor_trending_down_data_MoM ??
      dashboardData?.doctor_trending_down_data_MoM) || [],
    [filteredDashboard, filteredDashboardData, dashboardData]
  );

  const baseMomSalesTrendUpData = useMemo(() =>
    (filteredDashboard?.doctor_trending_up_data_MoM ??
      filteredDashboardData?.doctor_trending_up_data_MoM ??
      dashboardData?.doctor_trending_up_data_MoM) || [],
    [filteredDashboard, filteredDashboardData, dashboardData]
  );

  const baseExpenseReportData = useMemo(() =>
    (filteredDashboard?.expense_reports ??
      filteredExpenseReportData?.expense_reports ??
      dashboardData?.expense_reports) || [],
    [filteredDashboard, filteredExpenseReportData, dashboardData]
  );


  const baseYoyDistTrendDownData = (filteredDashboard?.dist_sales_trends_yoy?.dist_sales_trend_down ?? filteredDistributorData?.dist_sales_trends_yoy?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down) || [];

  const baseYoyDistTrendUpData = (filteredDashboard?.dist_sales_trends_yoy?.dist_sales_trend_up ?? filteredDistributorData?.dist_sales_trends_yoy?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up) || [];

  const baseMomDistTrendDownData = (filteredDashboard?.dist_sales_trends_mom?.dist_sales_trend_down ?? filteredDistributorData?.dist_sales_trends_mom?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_down) || [];

  const baseMomDistTrendUpData = (filteredDashboard?.dist_sales_trends_mom?.dist_sales_trend_up ?? filteredDistributorData?.dist_sales_trends_mom?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_up) || [];


  // const baseExpenseReportData = (filteredDashboard?.doctor_trending_down_data ?? filteredExpenseReportData?.expense_reports ?? dashboardData?.expense_reports) || []

  // const dist
  const viewSalesOptions = [
    { value: 'All-Time', label: 'All-Time' },
    { value: 'Year-to-date', label: 'Year-to-date' },
  ]

  const [roleReady, setRoleReady] = useState(false);
  const [searchTextDoctorAlerts, setSearchTextDoctorAlerts] = useState('')
  const [searchTextYoyDown, setSearchTextYoyDown] = useState('')
  const [searchTextYoyUp, setSearchTextYoyUp] = useState('')
  const [searchTextMomDown, setSearchTextMomDown] = useState('')
  const [searchTextMomUp, setSearchTextMomUp] = useState('')
  const [searchTextExpenseReport, setsearchTextExpenseReport] = useState('')
  const [filteredData, setFilteredData] = useState([])
  const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
  const [hasFetchedRegionalFilteredData, setHasFetchedRegionalFilteredData] = useState(false);
  const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
  const [dynamicRegionalOptions, setDynamicRegionalOptions] = useState([]);
  const [hasFetchedDivisionFilteredData, setHasFetchedDivisionFilteredData] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);

  const [openSetGoalModal, setOpenSetGoalModal] = useState(false)

  const [doctorAlertsPaginationModel, setDoctorAlertsPaginationModel] = useState({ pageIndex: 0, pageSize: 5 })
  const [yoyTrendDownPaginationModel, setYoyTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
  const [yoyTrendUpPaginationModel, setYoyTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })
  const [momTrendDownPaginationModel, setMomTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
  const [momTrendUpPaginationModel, setMomTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })
  const [expenseReportPaginationModel, setExpenseReportPaginationModel] = useState({ page: 0, pageSize: 5 })
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });

  const [doctorAlertsData, setDoctorAlertsData] = useState([]);
  const [doctorAlertsSorting, setDoctorAlertsSorting] = useState([]);
  const [sorting, setSorting] = useState([])

  const [yoyDownData, setYoyDownData] = useState([]);
  const [yoyUpData, setYoyUpData] = useState([]);
  const [momDownData, setMomDownData] = useState([]);
  const [momUpData, setMomUpData] = useState([]);

  const [yoyDownDistData, setYoyDownDistData] = useState([]);
  const [yoyUpDistData, setYoyUpDistData] = useState([]);
  const [momDownDistData, setMomDownDistData] = useState([]);
  const [momUpDistData, setMomUpDistData] = useState([]);

  const [expenseReportsData, setExpenseReportsData] = useState([]);

  useEffect(() => {
    if (myRole && myRole !== 1) {
      setRoleReady(true);
    }
  }, [myRole]);

  // / Maximum update depth exceeded/

  useEffect(() => {
    setYoyDownData(baseYoySalesTrendDownData);
    setYoyUpData(baseYoySalesTrendUpData);
    setMomDownData(baseMomSalesTrendDownData);
    setMomUpData(baseMomSalesTrendUpData);

  }, [baseYoySalesTrendDownData, baseYoySalesTrendUpData, baseMomSalesTrendDownData, baseMomSalesTrendUpData]);

  useEffect(() => {
    setDoctorAlertsData(baseDoctorAlertsData)
  }, [baseDoctorAlertsData])

  useEffect(() => {
    setExpenseReportsData(baseExpenseReportData)
  }, [baseExpenseReportData])


  useEffect(() => {
    setYoyDownDistData(baseYoyDistTrendDownData);
    setYoyUpDistData(baseYoyDistTrendUpData);
    setMomDownDistData(baseMomDistTrendDownData);
    setMomUpDistData(baseMomDistTrendUpData);
  }, [dashboardData, filteredDashboardData, filteredDistributorData, filteredDashboard]);



  const defaultMyTopDoctorsOption = {
    npi: "-1",
    full_name: "All doctors",
    isDefault: true,
  };


  const defaultRegionalsOption = {
    userid: "0",
    name: "All Regionals",
    isDefault: true,
  };


  const allRegionalUsers = (filteredDashboard?.regional_users ?? dashboardData?.regional_users) || [];

  const updatedMyTopDoctorsOptions =
    allPhysicians?.length > 1
      ? [{ npi: "-1", full_name: "All doctors", isDefault: true }, ...allPhysicians]
      : [...allPhysicians];

  const defaultMyDoctorsValue =
    allPhysicians?.length === 1 ? allPhysicians[0] : updatedMyTopDoctorsOptions[0];

  const updatedRegionlUsersOptions =
    allRegionalUsers?.length > 1
      ? [{ userid: "0", name: "All Regionals", isDefault: true }, ...allRegionalUsers]
      : [...allRegionalUsers];

  const defaultRegionalValue =
    allRegionalUsers?.length === 1 ? allRegionalUsers[0] : updatedRegionlUsersOptions[0];


  const memoUpdatedRegionalOptions = useMemo(() => {
    return updatedRegionlUsersOptions;
  }, [JSON.stringify(updatedRegionlUsersOptions)]);

  useEffect(() => {
    if (!dynamicRegionalOptions.length) {
      setDynamicRegionalOptions(memoUpdatedRegionalOptions);
    }
  }, [memoUpdatedRegionalOptions]);

  const locationGroupsData = updatedDistriSalesPersonOptions?.location_groups || []
  const selectedLgId = dashboardData?.selected_lg_id
  const selectedSalesPersonRaw = dashboardData?.selected_sales_person
  const salesPersonData = updatedDistriSalesPersonOptions?.sales_persons || []
  const filteredSalesPersonData = reports?.salesPerson?.sales_persons || []

  const selectedLocation = locationGroupsData.find(
    loc => String(loc?.lg_id) === String(selectedLgId)
  );

  const selectedSalesPersonId = selectedSalesPersonRaw?.replace(/[\[\]']+/g, '') || '';
  const [updatedLocationGroupsData, setUpdatedLocationGroupsData] = useState([])

  const [distributorSearchTerm, setDistributorSearchTerm] = useState('');
  const [salesPersonSearchTerm, setSalesPersonSearchTerm] = useState('');
  const [regionalSearchTerm, setRegionalSearchTerm] = useState('');


  const defaultOption = {
    lg_id: "0",
    lg_name: "All distributors, select one from the list",
    isDefault: true,
  };

  const defaultSalesPersonOption = {
    id: "0",
    name: "All Salespersons, or select one from the list...",
    isDefault: true,
  };

  const defaultDivisionOption = {
    division_id: 0,
    division_name: "All Divisions, or select one from the list...",
    isDefault: true,
  }

  useEffect(() => {
    if (!locationGroupsData) return;

    setUpdatedLocationGroupsData(() => {
      if (locationGroupsData.length === 1) {
        return locationGroupsData;
      }

      return [defaultOption, ...locationGroupsData];
    });

  }, [locationGroupsData]);

  const updatedDivisionsData = [defaultDivisionOption, ...divisionsData]

  const hasDivisionFilter = divisionsData?.length > 1;
  const hasRegionalFilter = dynamicRegionalOptions?.length > 1;
  const hasDistributorFilter = updatedLocationGroupsData?.length > 1 ? updatedLocationGroupsData?.length > 1 : locationGroupsData?.length === 1;

  const gridConfig = useMemo(() => {
    const filters = {
      division: hasDivisionFilter,
      regional: hasRegionalFilter,
      distributor: hasDistributorFilter,
      salesperson: true,
    };

    const visibleFilters = Object.values(filters).filter(Boolean).length + 1;

    const mdSize = Math.floor(12 / visibleFilters);

    return {
      division: hasDivisionFilter ? { xs: 12, sm: 4, md: mdSize, lg: mdSize } : null,
      regional: hasRegionalFilter ? { xs: 12, sm: 4, md: mdSize, lg: mdSize } : null,
      distributor: hasDistributorFilter ? { xs: 12, sm: 4, md: mdSize, lg: mdSize } : null,
      salesperson: { xs: 12, sm: 4, md: mdSize, lg: mdSize },
      apply: { xs: 12, sm: 4, md: mdSize, lg: mdSize },
    };
  }, [hasDivisionFilter, hasRegionalFilter, hasDistributorFilter]);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    getValues,
    register,
    formState: { errors },
    watch
  } = useForm({
    defaultValues: {
      myDoctors: defaultMyTopDoctorsOption,
      expenseReportRegionals: defaultRegionalsOption,
      distributors: [],
      salesPerson: [],
      regional: defaultRegionalsOption,
      divisions: defaultDivisionOption
    }
  });

  const {
    control: controlSetGoal,
    handleSubmit: handleSubmitSetGoal,
    setValue: setValueSetGoal,
    reset: resetSetGoal,
    getValues: getValuesSetGoal,
    register: registerSetGoal,
    formState: { errors: errorsSetGoal },
  } = useForm({
    defaultValues: {
      target: ''
    }
  });

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const view = watch("productUsageType", "doctor");
  const selectedEntity = watch("productUsageEntity");
  const dateRange = watch("dateRange", "Year-to-date");
  const topPerformers = (filteredDashboard?.top_10_performers ?? dashboardData?.top_10_performers) || []
  const usageOptions = topPerformers[`product_usage_by_${view}`] || [];
  const products = topPerformers.product_family_colors || []
  const productUsageViewByOptions = topPerformers?.view_by || 'doctor'

  const VIEWS = {
    doctor: { title: 'Top 10 Product Usage by Doctor', allLabel: 'All Doctors' },
    distributor: { title: 'Top 10 Product Usage by Distributor', allLabel: 'All Distributors' },
    rep: { title: 'Top 10 Product Usage by Rep', allLabel: 'All Reps' },
    facility: { title: 'Top 10 Product Usage by Facility', allLabel: 'All Facilities' },
    region: { title: 'Regions by Top Product Usage', allLabel: 'All Regions' }
  }

  const DATE_KEY_MAP = {
    "All-Time": "all_time",
    "Year-to-date": "ytd",
    "90 Days": "90d",
    "30 Days": "30d",
    "15 Days": "15d",
  };

  const DATE_OPTIONS = ['All-Time', 'Year-to-date', '90 Days', '30 Days', '15 Days'];

  const ALL_OPTIONS = {
    doctor: { label: "All Doctors", value: "all_doctor" },
    distributor: { label: "All Distributors", value: "all_distributor" },
    rep: { label: "All Reps", value: "all_rep" },
    facility: { label: "All Facilities", value: "all_facility" },
    region: { label: "All Regions", value: "all_region" },
  };

  const [appliedFilters, setAppliedFilters] = useState({
    view: "doctor",
    entity: "all_doctor",
    dateRange: "Year-to-date",
  });

  const currentViewConfig = VIEWS[appliedFilters.view] || {};
  const dynamicTitle = currentViewConfig.title || "Top 10 Product Usage by Doctor";

  useEffect(() => {
    setValue("productUsageEntity", ALL_OPTIONS[view].value);
  }, [view, setValue]);

  const { topPerformersCategories, topPerformersSeries, topPerformersTotals } = useMemo(() => {
    const { view, entity, dateRange } = appliedFilters;

    const dateKey = DATE_KEY_MAP[dateRange];
    const rawData = topPerformers[`product_usage_by_${view}`] || [];

    const getProductValue = (products, productName) => {
      const value = products?.[productName]?.[dateKey];
      
return value || 0;
    };

    const dataWithTotals = rawData.map(item => {
      const total_sales = products.reduce((sum, product) => {
        return sum + getProductValue(item.products, product.name);
      }, 0);

      return { ...item, total_sales };
    });

    const isAll = entity === ALL_OPTIONS[view].value;

    const filtered = isAll
      ? [...dataWithTotals]
        .sort((a, b) => b.total_sales - a.total_sales)
        .slice(0, 10)
      : dataWithTotals.filter(item => item.id === entity);

    const categories = filtered.map(item => item.name);

    const series = products.map(product => ({
      name: product.name,
      data: filtered.map(item =>
        getProductValue(item.products, product.name)
      ),
    }));

    // totals for top 10 product usage chart
    const totals = filtered.map(item => item.total_sales);

    return {
      topPerformersCategories: categories,
      topPerformersSeries: series,
      topPerformersTotals: totals,
    };
  }, [appliedFilters, topPerformers, products]);

  const topPerformersTotalsRef = useRef(topPerformersTotals);
  useEffect(() => { topPerformersTotalsRef.current = topPerformersTotals; }, [topPerformersTotals]);

  const topPerformersChartOptions = useMemo(() => {
    const addTotalLabels = (chartCtx) => {
      const el = chartCtx.el;
      if (!el) return;

      el.querySelectorAll('.apex-bar-total').forEach(n => n.remove());

      const totals = topPerformersTotalsRef.current;
      if (!totals?.length) return;

      const svg = el.querySelector('svg');
      if (!svg) return;

      const g = chartCtx.w.globals;

      const translateX =
        g.translateX ??
        g.offsetX ??
        g.translateXAxisLabelWidth ??
        0;

      const translateY =
        g.translateY ??
        g.offsetY ??
        0;

      const gridWidth =
        g.gridWidth ??
        g.plotWidth ??
        0;

      const gridHeight =
        g.gridHeight ??
        g.plotHeight ??
        0;

      const nBars = totals.length;
      if (!gridWidth || !gridHeight || !nBars) return;

      const maxVal =
        g.maxY ??
        g.maxValsInArrayIndex ??
        g.stackedSeriesTotals?.[0] ??
        Math.max(...totals) * 1.15;

      if (!maxVal) return;

      const rowH = gridHeight / nBars;
      const svgNS = 'http://www.w3.org/2000/svg';

      totals.forEach((total, i) => {
        const x = translateX + (total / maxVal) * gridWidth + 8;
        const y = translateY + rowH * i + rowH / 2 + 4.5;

        const text = document.createElementNS(svgNS, 'text');
        text.setAttribute('class', 'apex-bar-total');
        text.setAttribute('x', String(x));
        text.setAttribute('y', String(y));
        text.setAttribute('fill', '#000000');
        text.setAttribute('font-size', '13');
        text.setAttribute('font-weight', '700');
        text.setAttribute('font-family', 'Helvetica, Arial, sans-serif');
        text.textContent = `$${Math.round(total / 1000)}K`;
        svg.appendChild(text);
      });
    };

    return {
      chart: {
        type: 'bar',
        stacked: true,
        parentHeightOffset: 0,
        toolbar: { show: false },
        zoom: { enabled: false },
        events: { mounted: addTotalLabels, updated: addTotalLabels },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 4,
          barHeight: '70%',
        }
      },
      colors: products.map(p => p.color),
      dataLabels: {
        enabled: true,
        formatter: val => val >= 1000 ? `$${Math.round(val / 1000)}K` : '',
        style: { fontSize: '11px', fontWeight: 600, colors: ['#fff'] },
        dropShadow: { enabled: true, top: 1, left: 1, blur: 2, opacity: 0.5 }
      },
      xaxis: {
        categories: topPerformersCategories,
        labels: {
          formatter: val => `$${Math.round(val / 1000)}K`,
          style: { colors: '#9e9e9e', fontSize: '12px' }
        },
        title: { text: 'Sales ($)', style: { color: '#666', fontSize: '12px' } },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          maxWidth: 300,
          style: {
            fontSize: '12px'
          }
        }
      },
      legend: {
        position: isMobile ? 'bottom' : 'right',
        width: isMobile ? undefined : 140,
        fontSize: '13px',
        fontWeight: 500,
        markers: { width: 12, height: 12, radius: 2 },
        itemMargin: { horizontal: 12, vertical: 8 }
      },
      grid: {
        borderColor: '#e0e0e0',
        padding: { right: 70 },
        xaxis: { lines: { show: true } },
        yaxis: { lines: { show: false } }
      },
      tooltip: {
        y: { formatter: val => `$${val.toLocaleString()}` }
      },
      states: {
        hover: { filter: { type: 'none' } },
        active: { filter: { type: 'none' } }
      }
    };
  }, [topPerformersCategories, isMobile, products]);

  const selectedProductCategory = watch("productCategory");

  const filteredDoctorsOptions = useMemo(() => {
    if (!selectedProductCategory || selectedProductCategory.isDefault) {
      return updatedMyTopDoctorsOptions;
    }

    const productNpis = selectedProductCategory.npi || [];

    return [
      defaultMyDoctorsValue,
      ...updatedMyTopDoctorsOptions.filter(doc =>
        productNpis.includes(Number(doc.npi))
      )
    ];
  }, [selectedProductCategory, updatedMyTopDoctorsOptions]);

  const watchedDivision = useWatch({ control, name: 'divisions' }) || [];
  const watchedRegional = useWatch({ control, name: 'regional' }) || [];
  const watchedDistributors = useWatch({ control, name: 'distributors' }) || [];
  const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

  useEffect(() => {
    if (isSalesRep && selectedLocation && selectedLocation?.lg_id) {
      setValue('distributors', selectedLocation);
    } else if (isDistributor && selectedLocation && selectedLocation?.lg_id) {
      setValue('distributors', selectedLocation);
    } else {
      setValue('distributors', defaultOption);
    }
  }, [selectedLocation]);


  const [distributorChanged, setDistributorChanged] = useState(false);


  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      
return;
    }
    const currentId = watchedDistributors?.lg_id;
    if (!currentId || locationGroupsData.length === 0) return;
    if (distributorChanged && prevIdsRef.current !== currentId) {
      prevIdsRef.current = currentId;

      const idsToSend = String(currentId) === '0'
        ? locationGroupsData?.map((item) => item.lg_id)
        : [currentId];

      const divisionIdsToSend =
        divisionId === 0
          ? divisionsData?.map((item) => item.division_id).join(';')
          : [divisionId];

      reports.fetchSalesPerson(idsToSend, divisionIdsToSend).then(() => {
        setHasFetchedFilteredData(true);
        setHasFetchedDivisionFilteredData(false)
      });
    }
  }, [watchedDistributors, locationGroupsData]);


  const arraysAreEqual = (arr1 = [], arr2 = []) =>
    arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));

  useEffect(() => {
    // setHasFetchedDivisionFilteredData(false)
    const isDefaultSelected = watchedDistributors?.lg_id;
    const hasDistributorSelected = Boolean(watchedDistributors?.lg_id);
    if (hasFetchedDivisionFilteredData) return;

    const sortedSalesData =
      hasDistributorSelected && hasFetchedFilteredData
        ? [...filteredSalesPersonData]
        : [...salesPersonData];

    const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

    const shouldAddDefault = sorted.length > 0 || isSalesRep;

    const finalOptions = shouldAddDefault
      ? [defaultSalesPersonOption, ...sorted]
      : [];

    setDynamicSalesPersonOptions(prev => {
      const optionsEqual =
        prev.length === finalOptions.length &&
        prev.every((opt, i) => String(opt.id) === String(finalOptions[i].id));
      
return optionsEqual ? prev : finalOptions;
    });

    const allSelectedValid = watchedSalesPerson.every(sel =>
      finalOptions.some(opt => String(opt.id) === String(sel.id))
    );

    let intended = [];

    if (allSelectedValid && watchedSalesPerson.length > 0) {
      intended = watchedSalesPerson;
    } else {
      const fallback =
        isSalesRep && selectedSalesPersonId
          ? finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId))
          : finalOptions.find(opt => opt.isDefault);

      if (fallback) {
        intended = [fallback];
      }
    }

    if (!arraysAreEqual(watchedSalesPerson, intended)) {
      setValue('salesPerson', intended, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [
    filteredSalesPersonData,
    salesPersonData,
    hasFetchedFilteredData,
    selectedSalesPersonId,
    isSalesRep,
    watchedDistributors?.lg_id
  ]);


  const divisionId = watchedDivision?.division_id;

  useEffect(() => {
    if (isSalesNational) {
      if (!didMountDivisionRef.current) {
        didMountDivisionRef.current = true;
        prevDivisionIdRef.current = divisionId;
        
return;
      }
      if (prevDivisionIdRef.current === divisionId) return;

      if (divisionId == null) return;

      prevDivisionIdRef.current = divisionId;

      const idsToSend =
        divisionId === 0
          ? divisionsData?.map((item) => item.division_id).join(';')
          : [divisionId];

      setValue("regional", defaultRegionalsOption, { shouldValidate: false });
      setValue("distributors", defaultOption, { shouldValidate: false });
      setValue("salesPerson", [defaultSalesPersonOption], { shouldValidate: false });

      productCategory.fetchFilteredDivisions(idsToSend).then((res) => {
        setDynamicSalesPersonOptions([])
        setUpdatedLocationGroupsData([])
        setDynamicRegionalOptions([])

        if (!res) return;

        const sortedDistributors = res?.data?.location_groups?.sort((a, b) =>
          a.lg_name.localeCompare(b.lg_name)
        );

        const finalDistributors = [defaultOption, ...sortedDistributors];

        const sortedSales = res?.data?.sales_persons?.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        const sortedRegionalUsers = res?.data?.regional_users?.sort((a, b) =>
          a.name.localeCompare(b.username)
        );

        const finalSalespersons = [defaultSalesPersonOption, ...sortedSales];
        const finalRegionalUsers = [defaultRegionalsOption, ...sortedRegionalUsers]

        if (sortedRegionalUsers.length === 1) {
          setDynamicRegionalOptions(sortedRegionalUsers)
        } else {
          setDynamicRegionalOptions(finalRegionalUsers)
        }

        if (sortedDistributors.length === 1) {
          setUpdatedLocationGroupsData(sortedDistributors)
        } else {
          setUpdatedLocationGroupsData(finalDistributors)
        }
        setDynamicSalesPersonOptions(finalSalespersons);

        if (sortedDistributors.length === 0 && sortedRegionalUsers.length === 0 && sortedSales.length === 0) {
          setIsDisabled(true);
        } else {
          setIsDisabled(false);
        }

        setValue("regional", defaultRegionalsOption, { shouldValidate: false });
        setValue("distributors", defaultOption, { shouldValidate: false });
        setValue("salesPerson", [defaultSalesPersonOption], { shouldValidate: false });
        setHasFetchedDivisionFilteredData(true);
      });
    }
  }, [isSalesNational, divisionId]);

  const regionalUserId = watchedRegional?.userid;
  useEffect(() => {
    setHasFetchedDivisionFilteredData(false)
    if (!didMountRegionalRef.current) {
      didMountRegionalRef.current = true;
      prevRegionalIdRef.current = regionalUserId;
      
return;
    }

    if (prevRegionalIdRef.current === regionalUserId) return;

    if (!regionalUserId) return;

    prevRegionalIdRef.current = regionalUserId;

    const idsToSend =
      String(regionalUserId) === '0'
        ? allRegionalUsers?.map((item) => item.userid).join(';')
        : [regionalUserId];

    const divisionIdsToSend =
      divisionId === 0
        ? divisionsData?.map((item) => item.division_id).join(';')
        : [divisionId];

    productCategory.filteredRegionalUsers(idsToSend, divisionIdsToSend).then((res) => {
      setDynamicSalesPersonOptions([])
      if (!res) return;

      const sortedDistributors = [...res?.data?.location_groups].sort((a, b) =>
        a.lg_name.localeCompare(b.lg_name)
      );
      const finalDistributors = [defaultOption, ...sortedDistributors];

      const sortedSales = [...res?.data?.sales_persons].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      const finalSalespersons = [defaultSalesPersonOption, ...sortedSales];

      if (sortedDistributors.length === 1) {
        setUpdatedLocationGroupsData(sortedDistributors)
      } else {
        setUpdatedLocationGroupsData(finalDistributors)
      }
      setDynamicSalesPersonOptions(finalSalespersons);

      setValue("distributors", defaultOption, { shouldValidate: false });
      setValue("salesPerson", [defaultSalesPersonOption], { shouldValidate: false });
    });
  }, [regionalUserId]);

  const handleSearchDoctorAlerts = (value) => {
    setSearchTextDoctorAlerts(value);
  };

  const handleOpenSetGoalModal = () => {
    setOpenSetGoalModal(true)
  }

  const handleCloseSetGoalModal = () => {
    setOpenSetGoalModal(false)
  }

  const handleSearchYoyDown = (value) => {
    setSearchTextYoyDown(value);
  };


  const handleSearchYoyUp = (value) => {
    setSearchTextYoyUp(value);
  };

  const handleSearchMomDown = (value) => {
    setSearchTextMomDown(value);
  };

  const handleSearchMomUp = (value) => {
    setSearchTextMomUp(value);
  };

  const handleSearchExpenseReport = (value) => {
    setsearchTextExpenseReport(value);
  };


  const [globalFilterExpenseReport, setGlobalFilterExpenseReport] = useState('');
  const [globalFilter, setGlobalFilter] = useState('');

  const filteredDoctorAlertsRows = useMemo(() => {
    if (!globalFilter) return doctorAlertsData;
    const lowerSearch = globalFilter.toLowerCase();

    return doctorAlertsData?.filter(row =>
      [
        row.doctor_name,
        row.change,
        row.cmp_label,
      ]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(lowerSearch))
    );
  }, [globalFilter, doctorAlertsData]);

  const sortedDoctorAlertsRows = useMemo(() => {
    return [...filteredDoctorAlertsRows].sort((a, b) =>
      a.doctor_name.localeCompare(b.doctor_name)
    );
  }, [filteredDoctorAlertsRows]);

  const paginatedDoctorAlertsRows = useMemo(() => {
    const start = doctorAlertsPaginationModel.pageIndex * doctorAlertsPaginationModel.pageSize;
    const end = start + doctorAlertsPaginationModel.pageSize;
    
return sortedDoctorAlertsRows.slice(start, end);
  }, [sortedDoctorAlertsRows, doctorAlertsPaginationModel]);

  const filteredYoyDownRows = useMemo(() => {
    if (!searchTextYoyDown) return yoyDownData

    const lowerSearch = searchTextYoyDown.toLowerCase()
    
return yoyDownData?.filter(row => {
      return (
        row?.npi?.toString().toLowerCase().includes(lowerSearch) ||
        row?.doctor_name?.toLowerCase().includes(lowerSearch) ||
        row?.specialty?.toLowerCase().includes(lowerSearch)
      )
    })
  }, [searchTextYoyDown, yoyDownData])

  const filteredYoyUpRows = useMemo(() => {
    if (!searchTextYoyUp) return yoyUpData;

    const lowerSearch = searchTextYoyUp.toLowerCase();
    
return yoyUpData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextYoyUp, yoyUpData]);


  const filteredMomDownRows = useMemo(() => {
    if (!searchTextMomDown) return momDownData;

    const lowerSearch = searchTextMomDown.toLowerCase();
    
return momDownData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextMomDown, momDownData]);


  const filteredMomUpRows = useMemo(() => {
    if (!searchTextMomUp) return momUpData;

    const lowerSearch = searchTextMomUp.toLowerCase();
    
return momUpData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextMomUp, momUpData]);


  const filteredYoyDistDownRows = useMemo(() => {
    if (!searchTextYoyDown) return yoyDownDistData

    const lowerSearch = searchTextYoyDown.toLowerCase()
    
return yoyDownDistData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextYoyDown, yoyDownDistData])

  const filteredYoyDistUpRows = useMemo(() => {
    if (!searchTextYoyUp) return yoyUpDistData;

    const lowerSearch = searchTextYoyUp.toLowerCase();
    
return yoyUpDistData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextYoyUp, yoyUpDistData]);


  const filteredMomDistDownRows = useMemo(() => {
    if (!searchTextMomDown) return momDownDistData;

    const lowerSearch = searchTextMomDown.toLowerCase();
    
return momDownDistData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextMomDown, momDownDistData]);


  const filteredMomDistUpRows = useMemo(() => {
    if (!searchTextMomUp) return momUpDistData;

    const lowerSearch = searchTextMomUp.toLowerCase();
    
return momUpDistData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextMomUp, momUpDistData]);


  const filteredExpenseReportsRows = useMemo(() => {
    if (!searchTextExpenseReport) return expenseReportsData;

    const lowerSearch = searchTextExpenseReport.toLowerCase();
    
return expenseReportsData?.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(lowerSearch)
      )
    );
  }, [searchTextExpenseReport, expenseReportsData]);


  const doctorRedirect = async (encrypted_npi, npi) => {
    localStorage.setItem('myDoctorNpi', npi)
    window.open(`/my-doctor/${encrypted_npi}/`, "_blank");
  };

  const doctorAlertsColumns = useMemo(
    () => [
      {
        accessorKey: 'doctor_name',
        header: 'Doctor',
        Cell: ({ row }) => {
          const { doctor_name, change, cmp_label, encrypted_npi, npi } = row.original;

          return (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography
                  noWrap
                  variant='body2'
                  sx={{ color: 'text.primary', fontWeight: 600 }}
                >
                  <Box
                    component="span"
                    sx={{ cursor: 'pointer' }}
                    onClick={() => doctorRedirect(encrypted_npi, npi)}
                  >
                    {doctor_name}
                  </Box>
                  {` is trending down by $${change} ${cmp_label}`}
                </Typography>
              </Box>
            </Box>
          );
        },
      },
    ],
    []
  );



  const [yoyDownHeaders, setYoyDownHeaders] = useState({ ly: '', cy: '' })
  const [yoyUpHeaders, setYoyUpHeaders] = useState({ ly: '', cy: '' })

  const [momDownHeaders, setMomDownHeaders] = useState({ lm: '', cm: '' })
  const [momUpHeaders, setMomUpHeaders] = useState({ lm: '', cm: '' })

  const [distriYoyDownHeaders, setDistriYoyDownHeaders] = useState({ ly: '', cy: '' })
  const [distriYoyUpHeaders, setDistriYoyUpHeaders] = useState({ ly: '', cy: '' })

  const [distriMomDownHeaders, setDistriMomDownHeaders] = useState({ lm: '', cm: '' })
  const [distriMomUpHeaders, setDistriMomUpHeaders] = useState({ lm: '', cm: '' })

  useEffect(() => {
    if (!dashboardData) return;

    if (dashboardData?.doc_last_selected_days_daterange_mom) {

      setYoyDownHeaders({
        ly: dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
        cy: dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
      })

      setYoyUpHeaders({
        ly: dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
        cy: dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
      })

      setMomDownHeaders({
        lm: dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
        cm: dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
      })

      setMomUpHeaders({
        lm: dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
        cm: dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
      })




      setDistriYoyDownHeaders({
        ly: dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
        cy: dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
      })

      setDistriYoyUpHeaders({
        ly: dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
        cy: dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
      })

      setDistriMomDownHeaders({
        lm: dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
        cm: dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
      })

      setDistriMomUpHeaders({
        lm: dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
        cm: dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
      })
    }
  }, [dashboardData])



  const yoySalesTrendDownColumns = [
    {
      flex: 0.175,
      field: 'doctor_name',
      headerName: 'Doctor',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }} onClick={() => doctorRedirect(row.encrypted_npi, row.npi)} style={{ cursor: 'pointer' }}>
                {row.doctor_name}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'last_year_sales',
      headerName: yoyDownHeaders.ly || 'Loading...',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.last_year_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'current_year_sales',
      headerName: yoyDownHeaders.cy || 'Loading...',

      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.current_year_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      renderCell: params => (
        <>
          <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
            {params.row.change > 0 && '-'}${params.row.change} <Icon icon="mdi:arrow-down"></Icon>
          </Typography>
        </>
      )
    },

    {
      flex: 0.1,
      headerName: '',
      field: 'percentage',
      renderCell: params => (
        <>
          <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer', alignItems: 'center' }} >
            {params.row.percent}% <Icon icon="mdi:arrow-down"></Icon>
          </Typography>
        </>
      )
    },

  ]

  const yoySalesTrendUpColumns = [
    {
      flex: 0.175,
      field: 'doctor_name',
      headerName: 'Doctor',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }} onClick={() => doctorRedirect(row.encrypted_npi, row.npi)} style={{ cursor: 'pointer' }}>
                {row.doctor_name}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'last_year_sales',
      headerName: yoyUpHeaders.ly || 'Loading...',

      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.last_year_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'current_year_sales',
      headerName: yoyUpHeaders.cy || 'Loading...',

      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.current_year_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
        </Typography>
      )
    },

    {
      flex: 0.1,
      headerName: '',
      field: 'percentage',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
        </Typography>
      )
    },

  ]

  const momSalesTrendDownColumns = [
    {
      flex: 0.175,
      field: 'doctor_name',
      headerName: 'Doctor',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }} onClick={() => doctorRedirect(row.encrypted_npi, row.npi)} style={{ cursor: 'pointer' }}>
                {row.doctor_name}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'lm_month_sales',
      headerName: momDownHeaders.lm || 'Loading...',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.lm_month_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'cm_month_sales',
      headerName: momDownHeaders.lm || 'Loading...',

      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.cm_month_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          {params.row.change > 0 && '-'}${params.row.change}  <Icon icon="mdi:arrow-down"></Icon>
        </Typography>
      )
    },

    {
      flex: 0.1,
      headerName: '',
      field: 'percentage',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          {params.row.percent}%  <Icon icon="mdi:arrow-down"></Icon>
        </Typography>
      )
    },

  ]

  const momSalesTrendUpColumns = [
    {
      flex: 0.175,
      field: 'doctor_name',
      headerName: 'Doctor',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }} onClick={() => doctorRedirect(row.encrypted_npi, row.npi)} style={{ cursor: 'pointer' }}>
                {row.doctor_name}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'lm_month_sales',
      headerName: momUpHeaders.lm || 'Loading...',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.lm_month_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.175,
      field: 'cm_month_sales',
      headerName: momUpHeaders.cm || 'Loading...',
      renderCell: params => {
        const { row } = params
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* {renderClient(params)} */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                ${row.cm_month_sales}
              </Typography>
            </Box>
          </Box>
        )
      }
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
        </Typography>
      )
    },

    {
      flex: 0.1,
      headerName: '',
      field: 'percentage',
      renderCell: params => (
        <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
          {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
        </Typography>
      )
    },

  ]

  const yoyDistTrendDownColumns = [
    {
      flex: 0.175,
      field: 'distributor',
      headerName: 'Distributor',
      renderCell: params => {
        const { row } = params;
        
return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
              {row.distributor}
            </Typography>
          </Box>
        );
      }
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'last_year_sales',
      headerName: distriYoyDownHeaders.ly,
      type: 'number',
      valueGetter: params => Number(params.row.last_year_sales) || 0,
      renderCell: params => {
        const { row } = params;
        
return (
          <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
            ${Number(row.last_year_sales).toLocaleString()}
          </Typography>
        );
      }
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'current_year_sales',
      headerName: distriYoyDownHeaders.cy,
      type: 'number',
      valueGetter: params => Number(params.row.current_year_sales) || 0,
      renderCell: params => {
        const { row } = params;
        
return (
          <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
            ${Number(row.current_year_sales).toLocaleString()}
          </Typography>
        );
      }
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      type: 'number',
      valueGetter: params => Number(params.row.change) || 0,
      renderCell: params => {
        const changeValue = Number(params.row.change) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            {changeValue < 0
              ? `-$${Math.abs(changeValue).toFixed(0)}`
              : `$${changeValue.toFixed(0)}`
            }
            <Icon icon="mdi:arrow-down" />
          </Typography>
        );
      }
    },
    {
      flex: 0.1,
      headerName: '',
      field: 'percent',
      type: 'number',
      valueGetter: params => Number(params.row.percent) || 0,
      renderCell: params => {
        const percentValue = Number(params.row.percent) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{
              color: 'error.main',
              display: 'flex',
              gap: 1,
              cursor: 'pointer',
              alignItems: 'center'
            }}
          >
            {percentValue.toFixed(1)}%
            <Icon icon="mdi:arrow-down" />
          </Typography>
        );
      }
    }
  ];


  const yoyDistTrendUpColumns = [
    {
      flex: 0.175,
      field: 'distributor',
      headerName: 'Distributor',
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
            {params.row.distributor}
          </Typography>
        </Box>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'last_year_sales',
      headerName: distriYoyUpHeaders.ly,
      type: 'number',
      valueGetter: params => Number(params.row.last_year_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.last_year_sales).toLocaleString()}
        </Typography>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'current_year_sales',
      headerName: distriYoyUpHeaders.cy,
      type: 'number',
      valueGetter: params => Number(params.row.current_year_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.current_year_sales).toLocaleString()}
        </Typography>
      )
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      type: 'number',
      valueGetter: params => Number(params.row.change) || 0,
      renderCell: params => {
        const changeValue = Number(params.row.change) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            ${changeValue.toFixed(0)} <Icon icon="mdi:arrow-up" />
          </Typography>
        );
      }
    },
    {
      flex: 0.1,
      headerName: '',
      field: 'percent',
      type: 'number',
      valueGetter: params => Number(params.row.percent) || 0,
      renderCell: params => {
        const percentValue = Number(params.row.percent) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-up" />
          </Typography>
        );
      }
    }
  ];


  const momDistTrendDownColumns = [
    {
      flex: 0.175,
      field: 'distributor',
      headerName: 'Distributor',
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          {params.row.distributor}
        </Typography>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'last_month_sales',
      headerName: distriMomDownHeaders.lm,
      type: 'number',
      valueGetter: params => Number(params.row.last_month_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.last_month_sales).toLocaleString()}
        </Typography>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'current_month_sales',
      headerName: distriMomDownHeaders.cm,
      type: 'number',
      valueGetter: params => Number(params.row.current_month_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.current_month_sales).toLocaleString()}
        </Typography>
      )
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      type: 'number',
      valueGetter: params => Number(params.row.change) || 0,
      renderCell: params => {
        const changeValue = Number(params.row.change) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            {changeValue < 0
              ? `-$${Math.abs(changeValue).toFixed(0)}`
              : `$${changeValue.toFixed(0)}`
            }
            <Icon icon="mdi:arrow-down" />
          </Typography>
        );
      }
    },
    {
      flex: 0.1,
      headerName: '',
      field: 'percent',
      type: 'number',
      valueGetter: params => Number(params.row.percent) || 0,
      renderCell: params => {
        const percentValue = Number(params.row.percent) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            {percentValue.toFixed(1)}%
            <Icon icon="mdi:arrow-down" />
          </Typography>
        );
      }
    }
  ];


  const momDistTrendUpColumns = [
    {
      flex: 0.175,
      field: 'distributor',
      headerName: 'Distributor',
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          {params.row.distributor}
        </Typography>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'last_month_sales',
      headerName: distriMomUpHeaders.lm,
      type: 'number',
      valueGetter: params => Number(params.row.last_month_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.last_month_sales).toLocaleString()}
        </Typography>
      )
    },
    {
      flex: 0.175,
      align: 'left',
      headerAlign: 'left',
      field: 'current_month_sales',
      headerName: distriMomUpHeaders.cm,
      type: 'number',
      valueGetter: params => Number(params.row.current_month_sales) || 0,
      renderCell: params => (
        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${Number(params.row.current_month_sales).toFixed(0)}
        </Typography>
      )
    },
    {
      flex: 0.1,
      headerName: 'Change',
      field: 'change',
      type: 'number',
      valueGetter: params => Number(params.row.change) || 0,
      renderCell: params => {
        const changeValue = Number(params.row.change) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            ${changeValue.toFixed(0)} <Icon icon="mdi:arrow-up" />
          </Typography>
        );
      }
    },
    {
      flex: 0.1,
      headerName: '',
      field: 'percent',
      type: 'number',
      valueGetter: params => Number(params.row.percent) || 0,
      renderCell: params => {
        const percentValue = Number(params.row.percent) || 0;
        
return (
          <Typography
            variant='body2'
            sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}
          >
            {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-up" />
          </Typography>
        );
      }
    }
  ];




  const expenseReportColumns = useMemo(
    () => [
      {
        accessorKey: 'date',
        header: 'Date',
        size: 120,
        Cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                {row.original.date}
              </Typography>
            </Box>
          </Box>
        ),
      },
      {
        accessorKey: 'expense_name',
        header: 'Expense Name',
        size: 180,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.expense_name}
          </Typography>
        ),
      },
      {
        accessorKey: 'location',
        header: 'Location',
        size: 150,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.location}
          </Typography>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        size: 120,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'error.main' }}>
            ${Number(row.original.amount ?? 0).toLocaleString()}
          </Typography>
        ),
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        size: 80,
        Cell: ({ row }) => (
          <Tooltip title={row.original.reason} placement="top">
            <span>
              <Icon icon={row.original.categoty_icon} />
            </span>
          </Tooltip>
        ),
      },
    ],
    []
  )



  // const handleApplyViewSalesBy = () => {
  //   const selectedDivision = watch('divisions');
  //   const selectedDoctor = getValues('myDoctors') || defaultMyTopDoctorsOption
  //   const selectedRegional = watch('regional');
  //   const selectedDistributor = watch('distributors');
  //   const selectedSalesPerson = watch('salesPerson');
  //   const selectedProductCategoryFamily = watch('productCategory');

  //   let productCategoryFamilies = "";
  //   let finalDoctorNpis = [];

  //   if (!selectedDoctor || selectedDoctor?.isDefault) {
  //     finalDoctorNpis = filteredDoctorsOptions
  //       .filter(d => !d.isDefault)
  //       .map(d => d.npi);
  //   } else {
  //     finalDoctorNpis = [selectedDoctor.npi];
  //   }

  //   let regionalIds = '';
  //   let distributorIds = '';
  //   let salesPersonIds = '';

  //   const isDivisionArray = Array.isArray(selectedDivision);
  //   const isRegionalArray = Array.isArray(selectedRegional);

  //   const isDefaultDivisionSelected = isDivisionArray
  //     ? selectedDivision.some(d => d.division_id === 0)
  //     : selectedDivision?.division_id === 0;

  //   const isDefaultRegionalSelected = isRegionalArray
  //     ? selectedRegional.some(d => d.userid === '0')
  //     : selectedRegional?.userid === '0';

  //   regionalIds = isDefaultRegionalSelected
  //     ? dynamicRegionalOptions
  //       .filter(s => s.userid !== '0' && !s.isDefault)
  //       .map(s => s.userid)
  //       .join(';')
  //     : isRegionalArray
  //       ? selectedRegional.map(s => s.userid).join(';')
  //       : selectedRegional?.userid || '';

  //   const isDistributorArray = Array.isArray(selectedDistributor);
  //   const isSalesPersonArray = Array.isArray(selectedSalesPerson);

  //   const availableSalesPersonData = hasFetchedDivisionFilteredData
  //     ? dynamicSalesPersonOptions
  //     : (filteredSalesPersonData?.length > 0
  //       ? filteredSalesPersonData
  //       : salesPersonData);

  //   const divisionIds = isDefaultDivisionSelected
  //     ? divisionsData.map(d => d.division_id).join(';')
  //     : isDivisionArray
  //       ? selectedDivision.map(d => d.division_id).join(';')
  //       : selectedDivision?.division_id || '';

  //   const isDefaultDistributorSelected = isDistributorArray
  //     ? selectedDistributor.some(d => d.lg_id === '0')
  //     : selectedDistributor?.lg_id === '0';

  //   const isDefaultSalespersonSelected = isSalesPersonArray
  //     ? selectedSalesPerson.some(s => s.id === '0')
  //     : selectedSalesPerson?.id === '0';

  //   distributorIds = isDefaultDistributorSelected
  //     ? updatedLocationGroupsData
  //       .filter(d => d.lg_id !== '0' && !d.isDefault)
  //       .map(d => d.lg_id)
  //       .join(';')
  //     : isDistributorArray
  //       ? selectedDistributor.map(d => d.lg_id).join(';')
  //       : selectedDistributor?.lg_id || '';

  //   salesPersonIds = isDefaultSalespersonSelected
  //     ? availableSalesPersonData
  //       .filter(s => s.id !== '0' && !s.isDefault)
  //       .map(s => s.id)
  //       .join(';')
  //     : isSalesPersonArray
  //       ? selectedSalesPerson.map(s => s.id).join(';')
  //       : selectedSalesPerson?.id || '';

  //   if (!selectedProductCategoryFamily || selectedProductCategoryFamily?.isDefault) {
  //     productCategoryFamilies = productFamilies.map(p => p.product_family).join(";");
  //   } else {
  //     productCategoryFamilies = selectedProductCategoryFamily.product_family;
  //   }

  //   if ((isNational || isSalesNational)) {
  //     productCategory.fetchFilteredMyDoctor(finalDoctorNpis.join(";"), productCategoryFamilies, {
  //       regionalIds,
  //       distributorIds,
  //       salesPersonIds,
  //       divisionIds,
  //     });
  //   } else if (disabledRoles.includes(myRole)) {
  //     productCategory.fetchFilteredMyDoctor(finalDoctorNpis.join(";"), productCategoryFamilies, {
  //       distributorIds: updatedLocationGroupsData[0]?.lg_id || '',
  //       salesPersonIds,
  //       divisionIds
  //     });
  //   } else {
  //     productCategory.fetchFilteredMyDoctor(finalDoctorNpis.join(";"), productCategoryFamilies, { distributorIds, salesPersonIds, divisionIds });
  //   }
  //   setIsFilteredGraph(true);
  // }
  const handleApplyViewSalesBy = async () => {
    setGraphLoading(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedDoctor = getValues('myDoctors') || defaultMyTopDoctorsOption
      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');
      const selectedProductCategoryFamily = watch('productCategory');

      let productCategoryFamilies = "";
      let finalDoctorNpis = [];

      if (!selectedDoctor || selectedDoctor?.isDefault) {
        finalDoctorNpis = filteredDoctorsOptions
          .filter(d => !d.isDefault)
          .map(d => d.npi);
      } else {
        finalDoctorNpis = [selectedDoctor.npi];
      }

      let regionalIds = '';
      let distributorIds = '';
      let salesPersonIds = '';

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      regionalIds = isDefaultRegionalSelected
        ? dynamicRegionalOptions
          .filter(s => s.userid !== '0' && !s.isDefault)
          .map(s => s.userid)
          .join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      if (!selectedProductCategoryFamily || selectedProductCategoryFamily?.isDefault) {
        productCategoryFamilies = productFamilies.map(p => p.product_family).join(";");
      } else {
        productCategoryFamilies = selectedProductCategoryFamily.product_family;
      }

      let res;

      if ((isNational || isSalesNational)) {
        res = await productCategory.fetchFilteredMyDoctor(
          finalDoctorNpis.join(";"),
          productCategoryFamilies,
          { regionalIds, distributorIds, salesPersonIds, divisionIds }
        );
      } else if (disabledRoles.includes(myRole)) {
        res = await productCategory.fetchFilteredMyDoctor(
          finalDoctorNpis.join(";"),
          productCategoryFamilies,
          {
            distributorIds: updatedLocationGroupsData[0]?.lg_id || '',
            salesPersonIds,
            divisionIds
          }
        );
      } else {
        res = await productCategory.fetchFilteredMyDoctor(
          finalDoctorNpis.join(";"),
          productCategoryFamilies,
          { distributorIds, salesPersonIds, divisionIds }
        );
      }

      if (res?.messageCode === 200) {
        setFilteredSalesTrendGraph(res.data);
      }

      setIsFilteredGraph(true);

    } catch (error) {
      console.error('Apply filter error:', error);
    } finally {
      setGraphLoading(false); // ✅ ALWAYS STOP LOADER
    }
  };


  const handleApplyShippingEvaluation = async () => {
    setShippingLoading(true);

    try {
      const selectedDoctor = getValues('myDoctors') || defaultMyTopDoctorsOption;
      const selectedDays = getValues('shippingEvaluationDaysFilter');

      let finalDoctor;

      if (selectedDoctor?.npi === '0') {
        finalDoctor = dashboardData?.all_physicians || [];
      } else {
        finalDoctor = selectedDoctor?.npi;
      }

      await productCategory.fetchFilteredDashboardShippingEvaluation(selectedDays);

    } catch (err) {
      console.error(err);
    } finally {
      setShippingLoading(false);
    }
  };

  const memoizedColumns = useMemo(() => expenseReportColumns || [], [expenseReportColumns])
  expenseReportColumns
  const [tableLoadingDistDown, setTableLoadingDistDown] = useState(false);


  const memoizedData = useMemo(
    () => (Array.isArray(expenseReportsData) ? expenseReportsData : []),
    [expenseReportsData]
  )



  const expenseReportFilteredData = useMemo(() => {
    if (!Array.isArray(memoizedData)) return [];

    if (!globalFilterExpenseReport) return memoizedData;

    const filter = globalFilterExpenseReport.toLowerCase();
    const filterNumeric = filter.replace(/[^0-9.-]+/g, '');

    return memoizedData.filter((row) =>
      expenseReportColumns.some((col) => {
        // Skip certain columns from filtering
        if (!col || ['category', 'reason'].includes(col.accessorKey)) {
          return false;
        }

        const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
        const strVal = String(rawValue ?? '').toLowerCase();
        const numericVal = strVal.replace(/[^0-9.-]+/g, '');

        return strVal.includes(filter) || (filterNumeric && numericVal.includes(filterNumeric));
      })
    );
  }, [memoizedData, globalFilterExpenseReport, expenseReportColumns]);


  const memoizedInitialState = useMemo(
    () => ({
      showGlobalFilter: true,
    }),
    []
  )

  useEffect(() => {
    const maxPageIndex = Math.max(0, Math.ceil(memoizedData.length / pagination.pageSize) - 1);
    if (pagination.pageIndex > maxPageIndex) {
      setPagination((p) => ({ ...p, pageIndex: maxPageIndex }));
    }
  }, [memoizedData.length, pagination.pageSize]);

  useEffect(() => {
    const maxPageIndex = Math.max(
      0,
      Math.ceil(memoizedData.length / pagination.pageSize) - 1
    );
    if (pagination.pageIndex > maxPageIndex) {
      setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
    }
  }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);



  const sortedData = useMemo(() => {
    if (!Array.isArray(expenseReportFilteredData)) return [];

    if (sorting.length === 0) {
      return [...expenseReportFilteredData].sort((a, b) => {
        const aVal = (a.expense_name ?? '').toString().trim().toLowerCase();
        const bVal = (b.expense_name ?? '').toString().trim().toLowerCase();
        
return aVal.localeCompare(bVal, undefined, { sensitivity: 'base' });
      });
    }

    const { id, desc } = sorting[sorting.length - 1];
    const col = expenseReportColumns.find(c => c.accessorKey === id);

    return [...expenseReportFilteredData].sort((a, b) => {
      let aVal = col?.accessorFn ? col.accessorFn(a) : a[id];
      let bVal = col?.accessorFn ? col.accessorFn(b) : b[id];

      if (!aVal && !bVal) return 0;

      if (id === 'date') {
        const aDate = new Date(aVal);
        const bDate = new Date(bVal);
        
return desc ? bDate - aDate : aDate - bDate;
      }

      if (!isNaN(aVal) && !isNaN(bVal)) {
        return desc ? bVal - aVal : aVal - bVal;
      }

      return desc
        ? String(bVal ?? '').localeCompare(String(aVal ?? ''))
        : String(aVal ?? '').localeCompare(String(bVal ?? ''));
    });
  }, [expenseReportFilteredData, sorting, expenseReportColumns]);


  const paginatedData = useMemo(() => {
    const start = pagination.pageIndex * pagination.pageSize;
    
return sortedData.slice(start, start + pagination.pageSize);
  }, [sortedData, pagination]);
  const [tableLoadingDistUp, setTableLoadingDistUp] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableLoadingUp, setTableLoadingUp] = useState(false);
  const [tableLoadingDistDownMom, setTableLoadingDistDownMom] = useState(false);
  const [tableLoadingDistUpMom, setTableLoadingDistUpMom] = useState(false);
  if (!topDoctorsSales && !filteredViewSalesByData && !filteredDashboardData) return null

  // const docTrendingDownYoY = async (event, field) => {
  //   const selectedDivision = watch('divisions');
  //   const selectedRegional = watch('regional');
  //   const selectedDistributor = watch('distributors');
  //   const selectedSalesPerson = watch('salesPerson');

  //   const isDivisionArray = Array.isArray(selectedDivision);
  //   const isRegionalArray = Array.isArray(selectedRegional);
  //   const isDistributorArray = Array.isArray(selectedDistributor);
  //   const isSalesPersonArray = Array.isArray(selectedSalesPerson);

  //   const days = event.target.value
  //   field.onChange(event)
  //   const myDoctorsArray = dashboardData?.all_physicians || []

  //   const isDefaultDivisionSelected = isDivisionArray
  //     ? selectedDivision.some(d => d.division_id === 0)
  //     : selectedDivision?.division_id === 0;

  //   const isDefaultRegionalSelected = isRegionalArray
  //     ? selectedRegional.some(d => d.userid === '0')
  //     : selectedRegional?.userid === '0';

  //   const availableSalesPersonData = hasFetchedDivisionFilteredData
  //     ? dynamicSalesPersonOptions
  //     : (filteredSalesPersonData?.length > 0
  //       ? filteredSalesPersonData
  //       : salesPersonData);

  //   const isDefaultDistributorSelected = isDistributorArray
  //     ? selectedDistributor.some(d => d.lg_id === '0')
  //     : selectedDistributor?.lg_id === '0';

  //   const isDefaultSalespersonSelected = isSalesPersonArray
  //     ? selectedSalesPerson.some(s => s.id === '0')
  //     : selectedSalesPerson?.id === '0';

  //   const divisionIds = isDefaultDivisionSelected
  //     ? divisionsData.map(d => d.division_id).join(';')
  //     : isDivisionArray
  //       ? selectedDivision.map(d => d.division_id).join(';')
  //       : selectedDivision?.division_id || '';

  //   const distributorIds = isDefaultDistributorSelected
  //     ? updatedLocationGroupsData
  //       .filter(d => d.lg_id !== '0' && !d.isDefault)
  //       .map(d => d.lg_id)
  //       .join(';')
  //     : isDistributorArray
  //       ? selectedDistributor.map(d => d.lg_id).join(';')
  //       : selectedDistributor?.lg_id || '';

  //   const salesPersonIds = isDefaultSalespersonSelected
  //     ? availableSalesPersonData.filter(s => s.id !== '0' && !s.isDefault).map(s => s.id).join(';')
  //     : isSalesPersonArray
  //       ? selectedSalesPerson.map(s => s.id).join(';')
  //       : selectedSalesPerson?.id || '';

  //   const regionalUsersIds = isDefaultRegionalSelected
  //     ? allRegionalUsers.map(s => s.userid).join(';')
  //     : isRegionalArray
  //       ? selectedRegional.map(s => s.userid).join(';')
  //       : selectedRegional?.userid || '';

  //   const res = await productCategory.fetchFilteredDoctorTrendYoy(myDoctorsArray, days, divisionIds, regionalUsersIds, distributorIds, salesPersonIds)

  //   if (res?.messageCode === 200 && res?.messageType === 'success') {
  //     const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
  //     // setYoyDownData(res?.data?.sales_trend_down);
  //     const rows = res?.data?.doctor_trending_down_data ?? baseYoySalesTrendDownData;
  //     setYoyDownData(rows);

  //     const headerData = res?.data?.doc_last_selected_days_daterange_yoy || {}
  //     setYoyDownHeaders({
  //       ly: headerData.ly_date_range ?? '--',
  //       cy: headerData.cy_date_range ?? '--'
  //     })
  //   }
  // }
  const docTrendingDownYoY = async (event, field) => {
    setTableLoading(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);
      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const days = event.target.value;
      field.onChange(event);

      const myDoctorsArray = dashboardData?.all_physicians || [];

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      const salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      const regionalUsersIds = isDefaultRegionalSelected
        ? allRegionalUsers.map(s => s.userid).join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const res = await productCategory.fetchFilteredDoctorTrendYoy(
        myDoctorsArray,
        days,
        divisionIds,
        regionalUsersIds,
        distributorIds,
        salesPersonIds
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.doctor_trending_down_data ??
          baseYoySalesTrendDownData;

        setYoyDownData(rows);

        const headerData =
          res?.data?.doc_last_selected_days_daterange_yoy || {};

        setYoyDownHeaders({
          ly: headerData.ly_date_range ?? '--',
          cy: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in docTrendingDownYoY:', error);
    } finally {
      setTableLoading(false);
    }
  };

  const docTrendingUpYoY = async (event, field) => {
    setTableLoadingUp(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);
      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const days = event.target.value;
      field.onChange(event);

      const myDoctorsArray = dashboardData?.all_physicians || [];

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      const salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      const regionalUsersIds = isDefaultRegionalSelected
        ? allRegionalUsers.map(s => s.userid).join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const res = await productCategory.fetchFilteredDoctorTrendYoy(
        myDoctorsArray,
        days,
        divisionIds,
        regionalUsersIds,
        distributorIds,
        salesPersonIds
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.doctor_trending_up_data ??
          baseYoySalesTrendUpData;

        setYoyUpData(rows);

        const headerData =
          res?.data?.doc_last_selected_days_daterange_yoy || {};

        setYoyUpHeaders({
          ly: headerData.ly_date_range ?? '--',
          cy: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in docTrendingUpYoY:', error);
    } finally {
      setTableLoadingUp(false);
    }
  };

  const docTrendingDownMoM = async (event, field) => {
    setTableLoadingDownMom(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);
      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const days = event.target.value;
      field.onChange(event);

      const myDoctorsArray = dashboardData?.all_physicians || [];

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      const salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      const regionalUsersIds = isDefaultRegionalSelected
        ? allRegionalUsers.map(s => s.userid).join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const res = await productCategory.fetchFilteredDoctorTrendMom(
        myDoctorsArray,
        days,
        divisionIds,
        regionalUsersIds,
        distributorIds,
        salesPersonIds
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.doctor_trending_down_data_MoM ??
          baseMomSalesTrendDownData;

        setMomDownData(rows);

        const headerData =
          res?.data?.doc_last_selected_days_daterange_mom || {};

        setMomDownHeaders({
          lm: headerData.lm_date_range ?? '--',
          cm: headerData.cm_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in docTrendingDownMoM:', error);
    } finally {
      setTableLoadingDownMom(false);
    }
  };

  const docTrendingUpMoM = async (event, field) => {
    setTableLoadingUpMom(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);
      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const days = event.target.value;
      field.onChange(event);

      const myDoctorsArray = dashboardData?.all_physicians || [];

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      const salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      const regionalUsersIds = isDefaultRegionalSelected
        ? allRegionalUsers.map(s => s.userid).join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const res = await productCategory.fetchFilteredDoctorTrendMom(
        myDoctorsArray,
        days,
        divisionIds,
        regionalUsersIds,
        distributorIds,
        salesPersonIds
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.doctor_trending_up_data_MoM ??
          baseMomSalesTrendUpData;

        setMomUpData(rows);

        const headerData =
          res?.data?.doc_last_selected_days_daterange_mom || {};

        setMomUpHeaders({
          lm: headerData.lm_date_range ?? '--',
          cm: headerData.cm_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in docTrendingUpMoM:', error);
    } finally {
      setTableLoadingUpMom(false);
    }
  };

  const distributorTrendingDownYoY = async (event, field) => {
    setTableLoadingDistDown(true);

    try {
      const days = event.target.value;
      field.onChange(event);

      const myDistriArray = dashboardData?.all_location_group_ids || [];

      const res = await nationalaccDash.fetchFilteredSalesDistrTrendYoy(
        myDistriArray,
        days
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.dist_sales_trends_yoy ??
          baseYoyDistTrendDownData;

        setYoyDownDistData(rows);

        const headerData =
          res?.data?.dist_sales_trends_yoy || {};

        setDistriYoyDownHeaders({
          ly: headerData.ly_date_range ?? '--',
          cy: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in distributorTrendingDownYoY:', error);
    } finally {
      setTableLoadingDistDown(false);
    }
  };

  const distributorTrendingUpYoY = async (event, field) => {
    setTableLoadingDistUp(true);

    try {
      const days = event.target.value;
      field.onChange(event);

      const myDistriArray = dashboardData?.all_location_group_ids || [];

      const res = await nationalaccDash.fetchFilteredSalesDistrTrendYoy(
        myDistriArray,
        days
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.dist_sales_trends_yoy ??
          baseYoyDistTrendUpData;

        setYoyUpDistData(rows);

        const headerData =
          res?.data?.dist_sales_trends_yoy || {};

        setDistriYoyUpHeaders({
          ly: headerData.ly_date_range ?? '--',
          cy: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in distributorTrendingUpYoY:', error);
    } finally {
      setTableLoadingDistUp(false);
    }
  };

  const distributorTrendingDownMoM = async (event, field) => {
    setTableLoadingDistDownMom(true);

    try {
      const days = event.target.value;
      field.onChange(event);

      const myDistriArray = dashboardData?.all_location_group_ids || [];

      const res = await nationalaccDash.fetchFilteredSalesDistrTrendMom(
        myDistriArray,
        days
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.dist_sales_trends_yoy ??
          baseMomDistTrendDownData;

        setMomDownDistData(rows);

        const headerData =
          res?.data?.dist_sales_trends_yoy || {};

        setDistriMomDownHeaders({
          lm: headerData.ly_date_range ?? '--',
          cm: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in distributorTrendingDownMoM:', error);
    } finally {
      setTableLoadingDistDownMom(false);
    }
  };

  const distributorTrendingUpMoM = async (event, field) => {
    setTableLoadingDistUpMom(true);

    try {
      const days = event.target.value;
      field.onChange(event);

      const myDistriArray = dashboardData?.all_location_group_ids || [];

      const res = await nationalaccDash.fetchFilteredSalesDistrTrendMom(
        myDistriArray,
        days
      );

      if (res?.messageCode === 200 && res?.messageType === 'success') {
        const rows =
          res?.data?.dist_sales_trends_yoy ??
          baseMomDistTrendUpData;

        setMomUpDistData(rows);

        const headerData =
          res?.data?.dist_sales_trends_yoy || {};

        setDistriMomUpHeaders({
          lm: headerData.ly_date_range ?? '--',
          cm: headerData.cy_date_range ?? '--'
        });
      }

    } catch (error) {
      console.error('Error in distributorTrendingUpMoM:', error);
    } finally {
      setTableLoadingDistUpMom(false);
    }
  };

  const handleChangeMyTopDoctors = (days) => {
    const myDistriArray = dashboardData?.all_physicians || []

    const selectedDivision = watch('divisions');
    const selectedRegional = watch('regional');
    const selectedDistributor = watch('distributors');
    const selectedSalesPerson = watch('salesPerson');

    let regionalIds = '';
    let distributorIds = '';
    let salesPersonIds = '';

    const isDivisionArray = Array.isArray(selectedDivision);
    const isRegionalArray = Array.isArray(selectedRegional);

    const isDefaultDivisionSelected = isDivisionArray
      ? selectedDivision.some(d => d.division_id === 0)
      : selectedDivision?.division_id === 0;

    const isDefaultRegionalSelected = isRegionalArray
      ? selectedRegional.some(d => d.userid === '0')
      : selectedRegional?.userid === '0';

    regionalIds = isDefaultRegionalSelected
      ? allRegionalUsers.map(s => s.userid).join(';')
      : isRegionalArray
        ? selectedRegional.map(s => s.userid).join(';')
        : selectedRegional?.userid || '';

    const isDistributorArray = Array.isArray(selectedDistributor);
    const isSalesPersonArray = Array.isArray(selectedSalesPerson);

    const availableSalesPersonData = hasFetchedDivisionFilteredData
      ? dynamicSalesPersonOptions
      : (filteredSalesPersonData?.length > 0
        ? filteredSalesPersonData
        : salesPersonData);

    const isDefaultDistributorSelected = isDistributorArray
      ? selectedDistributor.some(d => d.lg_id === '0')
      : selectedDistributor?.lg_id === '0';

    const isDefaultSalespersonSelected = isSalesPersonArray
      ? selectedSalesPerson.some(s => s.id === '0')
      : selectedSalesPerson?.id === '0';

    const divisionIds = isDefaultDivisionSelected
      ? divisionsData.map(d => d.division_id).join(';')
      : isDivisionArray
        ? selectedDivision.map(d => d.division_id).join(';')
        : selectedDivision?.division_id || '';

    distributorIds = isDefaultDistributorSelected
      ? updatedLocationGroupsData
        .filter(d => d.lg_id !== '0' && !d.isDefault)
        .map(d => d.lg_id)
        .join(';')
      : isDistributorArray
        ? selectedDistributor.map(d => d.lg_id).join(';')
        : selectedDistributor?.lg_id || '';

    salesPersonIds = isDefaultSalespersonSelected
      ? availableSalesPersonData.filter(s => s.id !== '0' && !s.isDefault).map(s => s.id).join(';')
      : isSalesPersonArray
        ? selectedSalesPerson.map(s => s.id).join(';')
        : selectedSalesPerson?.id || '';

    if ((isNational || isSalesNational)) {
      productCategory.fetchMyTopDoctors(myDistriArray, days, {
        regionalIds,
        distributorIds,
        salesPersonIds,
        divisionIds
      });
    } else if (disabledRoles.includes(myRole)) {
      productCategory.fetchMyTopDoctors(myDistriArray, days, {
        distributorIds: updatedLocationGroupsData[0]?.lg_id || '',
        salesPersonIds,
        divisionIds
      });
    } else {
      productCategory.fetchMyTopDoctors(myDistriArray, days, {
        divisionIds
      });
    }
  };

  const handleApplyFilteredDoctorTopProducts = async () => {
    setTopProductsLoading(true);

    try {
      const selectedDivision = watch('divisions');
      const selectedDoctor = getValues('myTopProductDoctors') || defaultMyTopDoctorsOption;
      const selectedDays = getValues('myTopProductsDaysFilter');

      let finalDoctor;

      if (selectedDoctor?.full_name === 'All doctors') {
        finalDoctor = dashboardData?.all_physicians || [];
      } else {
        finalDoctor = selectedDoctor?.npi;
      }

      const selectedRegional = watch('regional');
      const selectedDistributor = watch('distributors');
      const selectedSalesPerson = watch('salesPerson');

      let regionalIds = '';
      let distributorIds = '';
      let salesPersonIds = '';

      const isDivisionArray = Array.isArray(selectedDivision);
      const isRegionalArray = Array.isArray(selectedRegional);

      const isDefaultDivisionSelected = isDivisionArray
        ? selectedDivision.some(d => d.division_id === 0)
        : selectedDivision?.division_id === 0;

      const isDefaultRegionalSelected = isRegionalArray
        ? selectedRegional.some(d => d.userid === '0')
        : selectedRegional?.userid === '0';

      regionalIds = isDefaultRegionalSelected
        ? allRegionalUsers.map(s => s.userid).join(';')
        : isRegionalArray
          ? selectedRegional.map(s => s.userid).join(';')
          : selectedRegional?.userid || '';

      const isDistributorArray = Array.isArray(selectedDistributor);
      const isSalesPersonArray = Array.isArray(selectedSalesPerson);

      const availableSalesPersonData = hasFetchedDivisionFilteredData
        ? dynamicSalesPersonOptions
        : (filteredSalesPersonData?.length > 0
          ? filteredSalesPersonData
          : salesPersonData);

      const divisionIds = isDefaultDivisionSelected
        ? divisionsData.map(d => d.division_id).join(';')
        : isDivisionArray
          ? selectedDivision.map(d => d.division_id).join(';')
          : selectedDivision?.division_id || '';

      const isDefaultDistributorSelected = isDistributorArray
        ? selectedDistributor.some(d => d.lg_id === '0')
        : selectedDistributor?.lg_id === '0';

      const isDefaultSalespersonSelected = isSalesPersonArray
        ? selectedSalesPerson.some(s => s.id === '0')
        : selectedSalesPerson?.id === '0';

      distributorIds = isDefaultDistributorSelected
        ? updatedLocationGroupsData
          .filter(d => d.lg_id !== '0' && !d.isDefault)
          .map(d => d.lg_id)
          .join(';')
        : isDistributorArray
          ? selectedDistributor.map(d => d.lg_id).join(';')
          : selectedDistributor?.lg_id || '';

      salesPersonIds = isDefaultSalespersonSelected
        ? availableSalesPersonData
          .filter(s => s.id !== '0' && !s.isDefault)
          .map(s => s.id)
          .join(';')
        : isSalesPersonArray
          ? selectedSalesPerson.map(s => s.id).join(';')
          : selectedSalesPerson?.id || '';

      if ((isNational || isSalesNational)) {
        await productCategory.fetchFilteredDoctorTopProducts(finalDoctor, selectedDays, {
          regionalIds,
          distributorIds,
          salesPersonIds,
          divisionIds
        });
      } else if (disabledRoles.includes(myRole)) {
        await productCategory.fetchFilteredDoctorTopProducts(finalDoctor, selectedDays, {
          distributorIds: updatedLocationGroupsData[0]?.lg_id || '',
          salesPersonIds,
          divisionIds
        });
      } else {
        await productCategory.fetchFilteredDoctorTopProducts(finalDoctor, selectedDays, { divisionIds });
      }

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setTopProductsLoading(false);
    }
  };

  const handleApplyFilteredExpenseReport = async () => {
    setExpenseLoading(true);

    try {
      const selectedRegionalUser = getValues('expenseReportRegionals') || defaultRegionalsOption;
      const selectedDays = getValues('expensReportDaysFilter');

      let finalRegionalUser;

      if (selectedRegionalUser?.userid === '0') {
        finalRegionalUser = (allRegionalUsers || [])
          .map(user => user.userid)
          .join(';');
      } else {
        finalRegionalUser = selectedRegionalUser?.userid;
      }

      await productCategory.fetchFilteredDashboardExpenseReport(finalRegionalUser, selectedDays);

    } catch (err) {
      console.error(err);
    } finally {
      setExpenseLoading(false);
    }
  };

  const handleChangeSwitch = (event) => {
    const newValue = event.target.checked
    setChecked(newValue)
    setActive(!active)
  }


  const handleApplyFunction = () => {
    setIsFilteredGraph(false);

    const selectedDivision = watch('divisions');
    const selectedRegional = watch('regional');
    const selectedDistributor = watch('distributors');
    const selectedSalesPerson = watch('salesPerson');

    const isDivisionArray = Array.isArray(selectedDivision);
    const isRegionalArray = Array.isArray(selectedRegional);
    const isDistributorArray = Array.isArray(selectedDistributor);
    const isSalesPersonArray = Array.isArray(selectedSalesPerson);

    const isDefaultDivisionSelected = isDivisionArray
      ? selectedDivision.some(d => d.division_id === 0)
      : selectedDivision?.division_id === 0;

    const isDefaultRegionalSelected = isRegionalArray
      ? selectedRegional.some(d => d.userid === '0')
      : selectedRegional?.userid === '0';

    const availableSalesPersonData = hasFetchedDivisionFilteredData
      ? dynamicSalesPersonOptions
      : (filteredSalesPersonData?.length > 0
        ? filteredSalesPersonData
        : salesPersonData);

    const isDefaultDistributorSelected = isDistributorArray
      ? selectedDistributor.some(d => d.lg_id === '0')
      : selectedDistributor?.lg_id === '0';

    const isDefaultSalespersonSelected = isSalesPersonArray
      ? selectedSalesPerson.some(s => s.id === '0')
      : selectedSalesPerson?.id === '0';

    const divisionIds = isDefaultDivisionSelected
      ? divisionsData.map(d => d.division_id).join(';')
      : isDivisionArray
        ? selectedDivision.map(d => d.division_id).join(';')
        : selectedDivision?.division_id || '';

    const distributorIds = isDefaultDistributorSelected
      ? updatedLocationGroupsData
        .filter(d => d.lg_id !== '0' && !d.isDefault)
        .map(d => d.lg_id)
        .join(';')
      : isDistributorArray
        ? selectedDistributor.map(d => d.lg_id).join(';')
        : selectedDistributor?.lg_id || '';

    const salesPersonIds = isDefaultSalespersonSelected
      ? availableSalesPersonData
        .filter(s => s.id !== '0' && !s.isDefault)
        .map(s => s.id)
        .join(';')
      : isSalesPersonArray
        ? selectedSalesPerson.map(s => s.id).join(';')
        : selectedSalesPerson?.id || '';

    const regionalUsersIds = isDefaultRegionalSelected
      ? dynamicRegionalOptions
        .filter(s => s.userid !== '0' && !s.isDefault)
        .map(s => s.userid)
        .join(';')
      : isRegionalArray
        ? selectedRegional.map(s => s.userid).join(';')
        : selectedRegional?.userid || '';

    const realDistributorData = updatedLocationGroupsData.filter(
      d => d.lg_id !== '0' && !d.isDefault
    );

    const realSalesPersonData = availableSalesPersonData.filter(
      s => s.id !== '0' && !s.isDefault
    );

    if (disabledRoles.includes(myRole)) {
      productCategory.fetchedUpdatedFilteredDashboard(
        null,
        distributorIds,
        salesPersonIds,
        realDistributorData.length,
        realSalesPersonData.length,
        divisionIds
      );
    } else {
      productCategory.fetchedUpdatedFilteredDashboard(
        regionalUsersIds,
        distributorIds,
        salesPersonIds,
        realDistributorData.length,
        realSalesPersonData.length,
        divisionIds
      );
    }
  };



  const onSubmitSetGoal = async (data) => {
    const res = await productCategory.saveDashboardSetGoal(parseInt(data.target))
    if (res?.messageCode === 200 && res?.messageType === 'success') {
      productCategory.fetchDashboardAnalytics()
      handleCloseSetGoalModal()
      resetSetGoal()
    }
  }



  const priceSign = filteredDashboard?.price_sign ?? dashboardData?.price_sign;
  const priceDiff = filteredDashboard?.diff_current_and_lastMonth_so_price ?? dashboardData?.diff_current_and_lastMonth_so_price;

  const priceIcon = priceSign === 'positive' ? 'mdi:arrow-down' : 'mdi:arrow-up';
  const priceColor = priceSign === 'positive' ? '#EA5455' : '#28C76F';

  const handleApply = () => {
    setAppliedFilters({
      view,
      entity: selectedEntity,
      dateRange,
    });
  };


  const visibleCardsCount = [
    isMonthlySalesGoalPermission,
    isAlertsPermission,
  ].filter(Boolean).length;

  const gridSize = visibleCardsCount === 1 ? 12 : 6;

  return (
    <>
      <Head>
        <title>{`MyAccount - Fusion Orthopedics`}</title>

        <meta
          name="dashboard"
          content={`MyAccount - Fusion Orthopedics`}
        />
      </Head>

      <Grid container spacing={1} sx={{ mb: 0, alignItems: 'flex-start', justifyContent: 'flex-end' }} className='general-header-title '>
        <Grid item xs={6} sm={6} md={5} lg={5}>
          <Box className="dashboard" sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap' }}>
            <Typography className="content-header-title" variant='h2' sx={{ mt: 0, mb: 0 }}>
              Dashboard
            </Typography>
          </Box>

        </Grid>
        <Grid item xs={6} sm={6} md={7} lg={7}>

          <Box className="dashboard" sx={{ display: 'flex', justifyContent: 'flex-end', gap: 4, flexWrap: 'wrap', my: '-10px' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}> % </Typography>
              <Switch checked={checked} onChange={handleChangeSwitch} />
              <Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}>$</Typography>
            </Box>

          </Box>

        </Grid>

        <Grid item xs={12} sm={12} md={7} lg={7}>
          {/* {roleReady && myRole !== 1 && ( */}
          <Grid
            container
            alignItems="flex-end"
            justifyContent="flex-end"
            spacing={2} sx={{ mb: '10px' }}
          >
            {isDivisionDropdownPermission && hasDivisionFilter && (
              <Grid item {...gridConfig.division}>
                <Controller
                  name="divisions"
                  control={control}
                  render={({ field }) => {
                    const handleChange = (_, newValue) => {
                      if (!newValue) {
                        field.onChange(defaultDivisionOption);
                        
return;
                      }
                      if (newValue.isDefault) {
                        field.onChange(defaultDivisionOption);
                        
return;
                      }
                      field.onChange(newValue);
                    };

                    const value = field.value || defaultDivisionOption;

                    const sortedOptions = useMemo(() => {
                      const defaultOption = updatedDivisionsData.find(opt => opt.isDefault);

                      const others = updatedDivisionsData
                        .filter(opt => !opt.isDefault)
                        .sort((a, b) => a.division_name.localeCompare(b.division_name));
                      
return defaultOption ? [defaultOption, ...others] : others;
                    }, [updatedDivisionsData]);
                    
return (
                      <CustomAutocomplete
                        options={sortedOptions}
                        sx={{ width: '100%' }}
                        getOptionLabel={(option) =>
                          option?.division_name || option.label || ''
                        }
                        value={value}
                        onChange={handleChange}
                        isOptionEqualToValue={(option, value) =>
                          option.division_id === value.division_id
                        }
                        disableClearable
                        renderInput={(params) => (
                          <CustomTextField
                            {...params}
                            label="Divisions"
                            error={!!errors.divisions}
                            helperText={errors.divisions?.message}
                            InputProps={{
                              ...params.InputProps,
                            }}
                          />
                        )}
                      />
                    );
                  }}
                />
              </Grid>
            )}

            {(isRegionDropdownPermission || (isRegionDropdownPermission && hasRegionalFilter)) && (
              <>
                <Grid item {...gridConfig.regional}>
                  <Controller
                    name="regional"
                    control={control}
                    render={({ field }) => {
                      const value = field.value || defaultRegionalsOption;

                      const filteredRegionals = useMemo(
                        () =>
                          dynamicRegionalOptions.filter((r) =>
                            r.name.toLowerCase().includes(regionalSearchTerm.toLowerCase())
                          ),
                        [dynamicRegionalOptions, regionalSearchTerm]
                      );
                      const [menuOpen, setMenuOpen] = useState(false);
                      const [highlightIndex, setHighlightIndex] = useState(-1);
                      const menuItemRefs = useRef([]);

                      const chooseItem = (regional) => {
                        if (!regional) return;
                        field.onChange(regional);
                        setRegionalSearchTerm('');
                        setMenuOpen(false);
                        setHighlightIndex(-1);
                      };

                      const handleInputChange = (e) => {
                        setRegionalSearchTerm(e.target.value);
                        setMenuOpen(true);
                      };

                      const handleSearchKeyDown = (e) => {
                        e.stopPropagation();
                        const max = filteredRegionals.length - 1;
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setMenuOpen(true);
                          setHighlightIndex((prev) => (prev < max ? prev + 1 : max));

                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          if (highlightIndex >= 0 && filteredRegionals[highlightIndex]) {
                            chooseItem(filteredRegionals[highlightIndex]);
                          }
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          setMenuOpen(false);
                        }
                      };
                      const handleSelectOpen = () => setMenuOpen(true);

                      const handleSelectClose = () => {
                        setMenuOpen(false);
                        setHighlightIndex(-1);
                        setRegionalSearchTerm('')
                      };
                      
return (
                        <CustomTextField
                          select
                          fullWidth
                          label="Regional"
                          value={value.userid}
                          onChange={(e) => {
                            const val = e.target.value;

                            const selectedRegional =
                              dynamicRegionalOptions.find((r) => String(r.userid) === String(val)) ||
                              defaultRegionalsOption;
                            field.onChange(selectedRegional);
                            setRegionalSearchTerm('');
                            setMenuOpen(false);
                          }}
                          SelectProps={{
                            displayEmpty: true,
                            renderValue: (selected) =>
                              selected
                                ? dynamicRegionalOptions.find((r) => r.userid === selected)?.name ||
                                defaultRegionalsOption.name
                                : defaultRegionalsOption.name,
                            MenuProps: {
                              PaperProps: { sx: { maxHeight: 300 } },
                              MenuListProps: {
                                onKeyDown: (e) => e.stopPropagation(),
                                subheader: (
                                  <ListSubheader disableSticky>
                                    <TextField
                                      placeholder="Search regional..."
                                      size="small"
                                      fullWidth
                                      value={regionalSearchTerm}
                                      onChange={handleInputChange}
                                      onKeyDown={handleSearchKeyDown}
                                      inputProps={{ autoComplete: 'off' }}
                                      inputRef={(input) => {
                                        if (input) setTimeout(() => input.focus(), 0);
                                      }}
                                    />
                                  </ListSubheader>
                                ),
                              },
                              disableAutoFocusItem: true,
                              onClose: handleSelectClose,
                            },
                            open: menuOpen,
                            onOpen: handleSelectOpen,
                            onClose: handleSelectClose,
                          }}
                        >
                          {filteredRegionals.map((regional, index) => (
                            <MenuItem
                              key={regional.userid}
                              value={regional.userid}
                              ref={(el) => (menuItemRefs.current[index] = el)}
                              selected={index === highlightIndex}
                              onMouseEnter={() => setHighlightIndex(index)}
                              onClick={() => chooseItem(regional)}
                              sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                            >
                              {regional.name}
                            </MenuItem>
                          ))}
                        </CustomTextField>
                      );
                    }}
                  />
                </Grid>
              </>
            )}
            {
              (isDistributorDropdownPermission && hasDistributorFilter) &&
              <Grid item {...gridConfig.distributor}>
                <Controller
                  name="distributors"
                  control={control}
                  render={({ field }) => {
                    const sortedDistributors = useMemo(() => {
                      if (!updatedLocationGroupsData?.length) return [];
                      if (updatedLocationGroupsData.length === 1) {
                        return updatedLocationGroupsData;
                      }

                      const others = updatedLocationGroupsData
                        .filter(d => !d.isDefault)
                        .sort((a, b) => a.lg_name.localeCompare(b.lg_name));
                      
return [defaultOption, ...others];
                    }, [updatedLocationGroupsData]);

                    const filteredDistributors = useMemo(
                      () =>
                        sortedDistributors.filter((d) =>
                          d.lg_name.toLowerCase().includes(distributorSearchTerm.toLowerCase())
                        ),
                      [sortedDistributors, distributorSearchTerm]
                    );

                    const sortedFilteredDistributors = useMemo(() => {
                      if (!Array.isArray(filteredDistributors)) return [];
                      const defaultItem = filteredDistributors.find(d => d.isDefault);
                      const rest = filteredDistributors.filter(d => !d.isDefault);
                      const active = [];
                      const inactive = [];
                      rest.forEach(d => {
                        if (d.lg_name?.includes('- Inactive')) {
                          inactive.push(d);
                        } else {
                          active.push(d);
                        }
                      });

                      const sortByName = (a, b) =>
                        a.lg_name
                          .replace(' - Inactive', '')
                          .localeCompare(b.lg_name.replace(' - Inactive', ''), undefined, {
                            sensitivity: 'base',
                          });
                      active.sort(sortByName);
                      inactive.sort(sortByName);
                      
return defaultItem
                        ? [defaultItem, ...active, ...inactive]
                        : [...active, ...inactive];
                    }, [filteredDistributors]);
                    const [menuOpen, setMenuOpen] = useState(false);
                    const [highlightIndex, setHighlightIndex] = useState(-1);
                    const menuItemRefs = useRef([]);

                    const chooseItem = (dist) => {
                      if (!dist) return;
                      field.onChange(dist);
                      setDistributorSearchTerm('');
                      setMenuOpen(false);
                      setHighlightIndex(-1);
                    };

                    const handleInputChange = (e) => {
                      setDistributorSearchTerm(e.target.value);
                      setMenuOpen(true);
                    };

                    const handleSearchKeyDown = (e) => {
                      e.stopPropagation();
                      const max = sortedFilteredDistributors.length - 1;
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setMenuOpen(true);
                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        if (highlightIndex >= 0 && sortedFilteredDistributors[highlightIndex]) {
                          chooseItem(sortedFilteredDistributors[highlightIndex]);
                        }
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setMenuOpen(false);
                      }
                    };
                    const handleSelectOpen = () => setMenuOpen(true);

                    const handleSelectClose = () => {
                      setMenuOpen(false);
                      setHighlightIndex(-1);
                      setDistributorSearchTerm('');
                    };
                    useEffect(() => {
                      if (updatedLocationGroupsData?.length === 1) {
                        setValue("distributors", updatedLocationGroupsData[0], {
                          shouldValidate: true,
                        });
                      }
                    }, [updatedLocationGroupsData, setValue]);
                    
return (
                      <CustomTextField
                        select
                        fullWidth
                        label="Distributors"
                        value={field.value?.lg_id || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const selectedDist = updatedLocationGroupsData.find((d) => String(d.lg_id) === String(val));
                          field.onChange(selectedDist);
                          setDistributorSearchTerm('');
                          setMenuOpen(false);
                          setDistributorChanged(true)
                        }}
                        disabled={isSalesRep || isDistributor}
                        InputProps={{
                          ...field.InputProps,
                          readOnly: isSalesRep || isDistributor,
                          style: {
                            backgroundColor: isSalesRep || isDistributor ? '#f5f5f5' : 'inherit',
                            pointerEvents: isSalesRep || isDistributor ? 'none' : 'auto'
                          }
                        }}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: (selected) =>
                            selected
                              ? updatedLocationGroupsData.find((d) => d.lg_id === selected)?.lg_name || ''
                              : '-- Select Distributor --',
                          MenuProps: {
                            PaperProps: { sx: { maxHeight: 300 } },
                            MenuListProps: {
                              onKeyDown: (e) => e.stopPropagation(),
                              subheader: (
                                <ListSubheader disableSticky>
                                  <TextField
                                    placeholder="Search distributor..."
                                    size="small"
                                    fullWidth
                                    value={distributorSearchTerm}
                                    onChange={handleInputChange}
                                    onKeyDown={handleSearchKeyDown}
                                    inputProps={{ autoComplete: 'off' }}
                                    inputRef={(input) => {
                                      if (input) setTimeout(() => input.focus(), 0);
                                    }}
                                    disabled={isSalesRep || isDistributor}
                                  />
                                </ListSubheader>
                              ),
                            },
                            disableAutoFocusItem: true,
                            onClose: handleSelectClose,
                          },
                          open: menuOpen,
                          onOpen: handleSelectOpen,
                          onClose: handleSelectClose,
                        }}
                      >
                        {sortedFilteredDistributors.map((dist, index) => {
                          const isInactive = dist.lg_name?.includes('- Inactive');
                          const isHighlighted = index === highlightIndex;

                          const displayName = isInactive
                            ? dist.lg_name.replace(' - Inactive', '')
                            : dist.lg_name;
                          
return (
                            <MenuItem
                              key={dist.lg_id}
                              value={dist.lg_id}
                              ref={(el) => (menuItemRefs.current[index] = el)}
                              selected={isHighlighted}
                              onMouseEnter={() => setHighlightIndex(index)}
                              onClick={() => !isInactive && chooseItem(dist)}
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                ...(isInactive && {
                                  opacity: 0.85,
                                }),
                              }}
                            >
                              <span>{displayName}</span>
                              {isInactive && (
                                <Chip
                                  label="Inactive"
                                  size="small"
                                  color="error"
                                  sx={{
                                    height: 20,
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                  }}
                                />
                              )}
                            </MenuItem>
                          );
                        })}
                      </CustomTextField>

                    );

                  }}
                />
              </Grid>
            }

            {isSalespersonDropdownPermission &&
              <Grid item {...gridConfig.salesperson}>
                <Controller
                  name="salesPerson"
                  control={control}
                  render={({ field }) => {
                    const value = field.value?.[0] || null;

                    const allSalesPersonOptions = useMemo(
                      () => [defaultSalesPersonOption, ...dynamicSalesPersonOptions],
                      [dynamicSalesPersonOptions]
                    );

                    const filteredSalesPersons = useMemo(() => {
                      return allSalesPersonOptions.filter((sp) => {
                        if (sp.isDefault) return true;
                        
return sp.name
                          .toLowerCase()
                          .includes(salesPersonSearchTerm.toLowerCase());
                      });
                    }, [allSalesPersonOptions, salesPersonSearchTerm]);

                    const sortedFilteredSalesPersons = useMemo(() => {
                      if (!Array.isArray(filteredSalesPersons)) return [];
                      const defaultOption = filteredSalesPersons.find(sp => sp.isDefault);
                      const active = [];
                      const inactive = [];
                      filteredSalesPersons.forEach(sp => {
                        if (sp.isDefault) return;
                        if (sp.name?.includes('- Inactive')) {
                          inactive.push(sp);
                        } else {
                          active.push(sp);
                        }
                      });

                      const sortByName = (a, b) =>
                        a.name
                          .replace(' - Inactive', '')
                          .localeCompare(
                            b.name.replace(' - Inactive', ''),
                            undefined,
                            { sensitivity: 'base' }
                          );
                      active.sort(sortByName);
                      inactive.sort(sortByName);
                      
return defaultOption
                        ? [defaultOption, ...active, ...inactive]
                        : [...active, ...inactive];
                    }, [filteredSalesPersons]);
                    const [menuOpen, setMenuOpen] = useState(false);
                    const [highlightIndex, setHighlightIndex] = useState(-1);
                    const menuItemRefs = useRef([]);

                    const chooseItem = (sp) => {
                      if (!sp) return;
                      field.onChange([sp]);
                      setSalesPersonSearchTerm('');
                      setMenuOpen(false);
                      setHighlightIndex(-1);
                    };

                    const handleInputChange = (e) => {
                      setSalesPersonSearchTerm(e.target.value);
                      setMenuOpen(true);
                    };

                    const handleSearchKeyDown = (e) => {
                      e.stopPropagation();
                      const max = sortedFilteredSalesPersons.length - 1;
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setMenuOpen(true);
                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        if (highlightIndex >= 0 && sortedFilteredSalesPersons[highlightIndex]) {
                          chooseItem(sortedFilteredSalesPersons[highlightIndex]);
                        }
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setMenuOpen(false);
                      }
                    };

                    const handleSelectOpen = () => setMenuOpen(true);

                    const handleSelectClose = () => {
                      setMenuOpen(false);
                      setHighlightIndex(-1);
                      setSalesPersonSearchTerm('');
                    };
                    const displayOptions = dynamicSalesPersonOptions;

                    return (
                      <CustomTextField
                        select
                        fullWidth
                        label="Salesperson"
                        value={value?.id || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const selectedSP = dynamicSalesPersonOptions.find((sp) => String(sp.id) === String(val));
                          field.onChange([selectedSP]);
                          setSalesPersonSearchTerm('');
                          setMenuOpen(false);
                        }}
                        disabled={isSalesRep}
                        InputProps={{
                          ...field.InputProps,
                          readOnly: isSalesRep,
                          style: {
                            backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                            pointerEvents: isSalesRep ? 'none' : 'auto'
                          }
                        }}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: (selected) =>
                            selected
                              ? dynamicSalesPersonOptions.find((sp) => sp.id === selected)?.name || ''
                              : '-- Select Salesperson --',
                          MenuProps: {
                            PaperProps: { sx: { maxHeight: 300 } },
                            MenuListProps: {
                              onKeyDown: (e) => e.stopPropagation(),
                              subheader: (
                                <ListSubheader disableSticky>
                                  <TextField
                                    placeholder="Search salesperson..."
                                    size="small"
                                    fullWidth
                                    value={salesPersonSearchTerm}
                                    onChange={handleInputChange}
                                    onKeyDown={handleSearchKeyDown}
                                    inputProps={{ autoComplete: 'off' }}
                                    inputRef={(input) => {
                                      if (input) setTimeout(() => input.focus(), 0);
                                    }}
                                    disabled={isSalesRep}
                                  />
                                </ListSubheader>
                              ),
                            },
                            disableAutoFocusItem: true,
                            onClose: handleSelectClose,
                          },
                          open: menuOpen,
                          onOpen: handleSelectOpen,
                          onClose: handleSelectClose,
                        }}
                      >
                        {sortedFilteredSalesPersons.map((sp, index) => {
                          const isInactive = sp.name?.includes('- Inactive');
                          const isHighlighted = index === highlightIndex;

                          const displayName = isInactive
                            ? sp.name.replace(' - Inactive', '')
                            : sp.name;
                          
return (
                            <MenuItem
                              key={sp.id}
                              value={sp.id}
                              ref={(el) => (menuItemRefs.current[index] = el)}
                              selected={isHighlighted}
                              onMouseEnter={() => setHighlightIndex(index)}
                              onClick={() => !isInactive && chooseItem(sp)}
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                ...(isInactive && {
                                  opacity: 0.85,
                                }),
                              }}
                            >
                              <span>{displayName}</span>
                              {isInactive && (
                                <Chip
                                  label="Inactive"
                                  size="small"
                                  color="error"
                                  sx={{
                                    height: 20,
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                  }}
                                />
                              )}
                            </MenuItem>
                          );
                        })}
                      </CustomTextField>
                    );
                  }}
                />
              </Grid>
            }
            {isDivisionDropdownPermission || isRegionDropdownPermission || isDistributorDropdownPermission || isSalespersonDropdownPermission &&
              <Grid item {...gridConfig.apply}>
                <Button sx={{ width: '100%', minWidth: '100%' }} className="left-btn" variant='contained' disabled={isSalesRep && divisionsData?.length <= 1 || isDisabled} onClick={handleApplyFunction}>
                  Apply
                </Button>
              </Grid>
            }
          </Grid>
          {/* // )} */}
        </Grid>
      </Grid >

      {isThisYearToDatePermission &&
        <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
          <CardContent>
            <Box sx={{ mb: 4 }}>
              <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> This Year to Date</Typography>
            </Box>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                <IconButton className='badge-light-primary'>
                  <Icon icon='mdi:trending-up' width={30} height={30} />
                </IconButton>
                <Box className="icon-content">
                  <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#12648d' }}>  {filteredDashboard?.total_sales_order
                    ?? filteredDashboardData?.total_sales_order
                    ?? dashboardData?.total_sales_order} </Typography>
                  <Typography variant='body' sx={{ fontSize: 16 }}> Sales Order </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                <IconButton className='badge-light-yellow'>
                  <Icon icon='mdi:currency-usd' width={30} height={30} />
                </IconButton>
                <Box className="icon-content">
                  <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#FDB615' }}>  ${filteredDashboard?.total_sales
                    ?? filteredDashboardData?.total_sales
                    ?? dashboardData?.total_sales}  </Typography>
                  <Typography variant='body' sx={{ fontSize: 16 }}> Sales </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                <IconButton className='badge-light-danger'>
                  <Icon icon='mdi:cube-outline' width={30} height={30} />
                </IconButton>
                <Box className="icon-content">
                  <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#EA5455' }}>
                    {filteredDashboard?.total_inventory_order
                      ?? filteredDashboardData?.total_inventory_order
                      ?? dashboardData?.total_inventory_order}
                  </Typography>
                  <Typography variant='body' sx={{ fontSize: 16 }}> Inventory Orders</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                <IconButton className=' badge-light-success'>
                  <Icon icon='mdi:cube-outline' width={30} height={30} />
                </IconButton>
                <Box className="icon-content">
                  <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#28c76f' }}>
                    {filteredDashboard?.tray_turns
                      ?? filteredDashboardData?.tray_turns
                      ?? dashboardData?.tray_turns}
                  </Typography>
                  <Typography variant='body' sx={{ fontSize: 16 }}> Tray Turns</Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      }

      <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">

        {isMonthlySalesGoalPermission &&
          <Grid item xs={12} sm={12} md={gridSize} sx={{}} >
            <Card className='monthlySales' sx={{ padding: 0, width: 'auto' }}>
              <CardContent sx={{ height: '100%', pb: 0, pt: 0 }}>
                <Grid container spacing={0} sx={{ display: 'flex', alignItems: 'flex-end' }} >
                  <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', }}>
                      <Box sx={{ mb: 4, mt: 5, width: '100%' }}>
                        <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Monthly Sales Goal
                        </Typography>
                      </Box>

                      {(filteredDashboard?.completed_goal_percentage >= 0 || dashboardData?.completed_goal_percentage >= 0) && (
                        <ReactApexChart
                          options={chartOptions}
                          series={[filteredDashboard?.completed_goal_percentage ?? dashboardData?.completed_goal_percentage]}
                          type="radialBar"
                          height={230}
                        />
                      )}
                      <Typography className="dashboardwraper" variant='body' sx={{ fontSize: 18, fontWeight: 700, mt: 3 }}>
                        ${filteredDashboard?.target_humanize ?? dashboardData?.target_humanize}  <span><IconButton sx={{
                          borderRadius: '100px', '&:hover': {
                            background: '#f5f6f4'
                          },
                        }}><Icon icon='mdi:pencil' onClick={handleOpenSetGoalModal} color={'#FDB615'} width={15} height={15} sx={{ fontSize: 14, fontWeight: 500, lineHeight: 'normal', letterSpacing: 0.5, }} /></IconButton></span>
                      </Typography>
                    </Box>
                    <Box className="borderbottom" sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: 'column', px: 3, py: 9, mt: 9 }}>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Total Sales (MTD) </Typography>
                      <Typography variant='div' sx={{
                        fontWeight: 700,
                        fontSize: 18,
                        color: '#28C76F',
                        width: '100%',
                        maxWidth: 'fit-content',
                        textAlign: 'center',
                        padding: '1px 30px',
                        borderRadius: '6px',
                        minHeight: '35px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1.5,
                        transition: 'background 0.3s ease',
                        '&:hover': {
                          background: '#f5f6f4',
                        },
                      }}>
                        <Link href="/sales/orders-with-po" style={{ color: 'inherit', textDecoration: 'none' }} >${filteredDashboard?.total_sales_order_price_this_month ?? dashboardData?.total_sales_order_price_this_month}</Link> </Typography>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={priceIcon} color={priceColor} width={20} height={20} /> ${priceDiff} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography></Typography>
                    </Box>
                  </Grid>
                  <Grid className='borderLeft' item xs={12} sm={6} md={6} sx={{ borderLeft: '1px solid #e7eae5' }} >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: 'column', borderBottom: '1px solid #e7eae5', px: 3, py: 9 }}>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Cases Submitted (MTD) </Typography>
                      <Typography variant='div' sx={{
                        fontWeight: 700, fontSize: 18, color: '#FDB615',
                        width: '100%',
                        maxWidth: 'fit-content',
                        textAlign: 'center',
                        padding: '1px 30px',
                        borderRadius: '6px',
                        minHeight: '35px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1.5,
                        transition: 'background 0.3s ease',
                        '&:hover': {
                          background: '#f5f6f4',
                        },
                      }}>
                        <Link href="/sales/orders-with-po" style={{ color: 'inherit', textDecoration: 'none' }} >{filteredDashboard?.total_sales_order_this_month ?? dashboardData?.total_sales_order_this_month} </Link></Typography>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={
                        (filteredDashboard?.sign ?? dashboardData?.sign) === 'positive'
                          ? 'mdi:arrow-down'
                          : 'mdi:arrow-up'
                      } color={
                        (filteredDashboard?.sign ?? dashboardData?.sign) === 'positive'
                          ? '#EA5455'
                          : '#28C76F'
                      } width={20} height={20} /> {filteredDashboard?.diff_current_and_last_month_so ?? dashboardData?.diff_current_and_last_month_so} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography>
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: 'column', borderBottom: '1px solid #e7eae5', px: 3, py: 9 }}>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Cases Saved (MTD) </Typography>
                      <Typography variant='div' sx={{
                        fontWeight: 700, fontSize: 18, color: '#FDB615',
                        width: '100%',
                        maxWidth: 'fit-content',
                        textAlign: 'center',
                        padding: '1px 30px',
                        borderRadius: '6px',
                        minHeight: '35px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1.5,
                        transition: 'background 0.3s ease',
                        '&:hover': {
                          background: '#f5f6f4',
                        },
                      }}><Link href="/sales/orders-without-po" style={{ color: 'inherit', textDecoration: 'none' }} >{filteredDashboard?.total_saved_sales_order_mtd ?? dashboardData?.total_saved_sales_order_mtd}</Link> </Typography>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Typography variant='div' sx={{ fontWeight: 500 }}>Totaling: </Typography>${filteredDashboard?.total_saved_so_sales_mtd ?? dashboardData?.total_saved_so_sales_mtd} </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: 'column', px: 3, py: 9 }}>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Cases Saved (All) </Typography>
                      <Typography variant='div' sx={{
                        fontWeight: 700, fontSize: 18, color: '#FDB615',
                        width: '100%',
                        maxWidth: 'fit-content',
                        textAlign: 'center',
                        padding: '1px 30px',
                        borderRadius: '6px',
                        minHeight: '35px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1.5,
                        transition: 'background 0.3s ease',
                        '&:hover': {
                          background: '#f5f6f4',
                        },
                      }}><Link href="/sales/orders-without-po" style={{ color: 'inherit', textDecoration: 'none' }} >{filteredDashboard?.total_saved_so_sales ?? dashboardData?.total_saved_sales_order} </Link></Typography>
                      <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Typography variant='div' sx={{ fontWeight: 500 }}>Totaling: </Typography>${filteredDashboard?.total_saved_so_sales ?? dashboardData?.total_saved_so_sales} </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        }

        {isAlertsPermission &&
          <Grid item xs={12} sm={12} md={gridSize} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Alerts
                  </Typography>
                  <Typography variant='body' sx={{ display: 'flex', gap: 2, fontSize: 16 }}>From last fiveYear 30 days
                  </Typography>
                </Box>

                <Box className='cus-tabel-data alerts-data cus-fus-table'>
                  <MaterialReactTable
                    columns={doctorAlertsColumns}
                    data={paginatedDoctorAlertsRows}
                    enableSorting
                    enableMultiSort={false}
                    initialState={{
                      showGlobalFilter: true,
                    }}
                    state={{
                      doctorAlertsPaginationModel,
                      globalFilter,
                      doctorAlertsSorting
                    }}
                    onSortingChange={(updater) => {
                      setDoctorAlertsSorting((prev) => {
                        const next = typeof updater === "function" ? updater(prev) : updater;
                        if (!next || next.length === 0) return [];
                        const last = next[next.length - 1];
                        
return last ? [last] : [];
                      });
                    }}
                    positionActionsColumn="last"
                    enableSortingRemoval={false}
                    sortDescFirst={false}
                    enablePagination={false}
                    manualPagination
                    enableGlobalFilter
                    enableColumnActions={false}
                    enableDensityToggle={false}
                    enableFullScreenToggle={false}
                    enableColumnFilters={false}
                    onPaginationChange={setDoctorAlertsPaginationModel}
                    onGlobalFilterChange={setGlobalFilter}
                    rowCount={filteredDoctorAlertsRows.length}
                    positionGlobalFilter="left"
                    globalFilterFn="includesString"
                    muiSearchTextFieldProps={{
                      size: 'small',
                      sx: { width: '400px', minWidth: '300px' },
                      value: globalFilter,
                      onChange: (e) => {
                        setGlobalFilter(e.target.value);
                        setDoctorAlertsPaginationModel((p) => ({ ...p, pageIndex: 0 }));
                      },
                      InputProps: {
                        endAdornment: (
                          <InputAdornment position="end">
                            {globalFilter && (
                              <IconButton
                                onClick={() => {
                                  setGlobalFilter('');
                                  setDoctorAlertsPaginationModel((p) => ({ ...p, pageIndex: 0 }));
                                }}
                                edge="end"
                              >
                                <Icon icon="mdi:close" fontSize={18} />
                              </IconButton>
                            )}
                          </InputAdornment>
                        ),
                      },

                    }}
                    renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                    muiTablePaperProps={{
                      sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                    }}
                    muiTableContainerProps={{
                      sx: { backgroundColor: 'transparent' },
                    }}
                    muiPaperProps={{
                      elevation: 0,
                      sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                    }}
                    muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                    muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                    muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                    muiTableHeadCellProps={{
                      sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                    }}
                    muiTableBodyProps={{
                      sx: {
                        backgroundColor: 'transparent',
                        '& tr': { backgroundColor: 'transparent' },
                        '& tr:hover': { backgroundColor: 'transparent' },
                        '& td': {
                          textAlign: 'left',
                          backgroundColor: 'transparent',
                          borderBottom: 'none',
                        },
                      },
                    }}
                    muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                    muiTableRowProps={{
                      sx: { backgroundColor: 'transparent' },
                    }}
                    muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                    muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                    renderTopToolbarCustomActions={() => (
                      <Box
                        className="custom_row_page_wrrpr"
                        sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                      >
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <InputLabel>Show</InputLabel>
                          <Select
                            value={doctorAlertsPaginationModel.pageSize}
                            label=""
                            onChange={(e) =>
                              setDoctorAlertsPaginationModel((prev) => ({
                                ...prev,
                                pageSize: Number(e.target.value),
                                pageIndex: 0,
                              }))
                            }
                          >
                            {[5, 25, 50, 100].map((pageSize) => (
                              <MenuItem key={pageSize} value={pageSize}>
                                {pageSize}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Box>
                    )}
                    muiTablePaginationProps={{
                      rowsPerPageOptions: [],
                      showFirstButton: true,
                      showLastButton: true,
                    }}

                    renderBottomToolbarCustomActions={() => {
                      const totalRecords = filteredDoctorAlertsRows.length;

                      return (
                        <Box
                          className="custom_row_pagination_wrrpr"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            p: 1,
                            width: '100%'
                          }}
                        >
                          <Typography variant="body2">
                            Total Records: {totalRecords}
                          </Typography>

                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                            <TablePagination
                              component="div"
                              count={filteredDoctorAlertsRows.length}
                              page={doctorAlertsPaginationModel.pageIndex}
                              onPageChange={(_, newPage) =>
                                setDoctorAlertsPaginationModel((prev) => ({ ...prev, pageIndex: newPage }))
                              }
                              rowsPerPage={doctorAlertsPaginationModel.pageSize}
                              rowsPerPageOptions={[]}
                              onRowsPerPageChange={undefined}
                              showFirstButton
                              showLastButton
                            />
                          </Box>
                        </Box>
                      );
                    }}

                    renderEmptyRowsFallback={() => (
                      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                        <Typography className="no-data-table">No data available</Typography>
                      </Box>
                    )}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        }
      </Grid>

      {isMyTop10Permission &&
        <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
          <CardContent>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                <Box mb={2} >
                  <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>{dynamicTitle}</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={12} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="productUsageType"
                      control={control}
                      defaultValue="doctor"
                      render={({ field }) => (
                        <CustomTextField {...field} select size="small" fullWidth>
                          {productUsageViewByOptions.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.name}
                            </MenuItem>
                          ))}
                        </CustomTextField>
                      )}
                    />
                  </Grid>
                  {/* doctor field for top 10 product usage */}
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="productUsageEntity"
                      control={control}
                      defaultValue={ALL_OPTIONS[view].value}
                      render={({ field }) => {
                        const entityOptions = [
                          { id: ALL_OPTIONS[view].value, name: ALL_OPTIONS[view].label },
                          ...usageOptions,
                        ];

                        const matchedValue =
                          entityOptions.find(opt => String(opt.id) === String(field.value)) ||
                          entityOptions[0];

                        const handleChange = (_, newValue) => {
                          field.onChange(newValue?.id ?? ALL_OPTIONS[view].value);
                        };

                        return (
                          <CustomAutocomplete
                            options={entityOptions}
                            sx={{ width: '100%' }}
                            value={matchedValue}
                            onChange={handleChange}
                            getOptionLabel={(option) => option?.name || ''}
                            isOptionEqualToValue={(option, value) => String(option?.id) === String(value?.id)}
                            slotProps={{ popper: { sx: { zIndex: 1 } } }}
                            disableClearable
                            renderInput={(params) => (
                              <CustomTextField {...params} size="small" />
                            )}
                          />
                        );
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="dateRange"
                      control={control}
                      defaultValue="Year-to-date"
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          select
                          size="small"
                          fullWidth
                          value={field.value}
                          onChange={(event) => field.onChange(event.target.value)}
                        >
                          {DATE_OPTIONS.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </CustomTextField>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Button variant="contained" className="apply-button" fullWidth onClick={handleApply}>
                      Apply
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={12} >
                <Box
                  className="doctorTrendsGraph show-markers"
                  sx={{
                    px: 2,
                    py: 2,
                    width: '100%',
                    overflowX: isMobile ? 'auto' : 'hidden',
                    overflowY: isMobile ? 'auto' : 'hidden'
                  }}
                >
                  <Box
                    sx={{
                      minWidth: isMobile ? 650 : '100%',
                      height: '100%'
                    }}
                  >
                    {/* {topDoctorsSeries.length > 0 &&
                  <ReactApexChart options={topDoctorsOptions} series={topDoctorsSeries} type="bar" height={400} />} */}
                    {topPerformersSeries?.some(item =>
                      item?.data?.some(val => val > 0)
                    ) ? (
                      <ReactApexChart

                        // options={topPerformersChartOptions}
                        options={{
                          ...topPerformersChartOptions,
                          yaxis: {
                            ...topPerformersChartOptions.yaxis,
                            labels: {
                              ...topPerformersChartOptions.yaxis?.labels,
                              align: 'left',
                              style: {
                                ...topPerformersChartOptions.yaxis?.labels?.style,
                                cssClass: 'left-yaxis-label'
                              }
                            }
                          }
                        }}
                        series={topPerformersSeries}
                        type="bar"
                        height={isMobile ? 620 : 450}
                      />
                    ) : (
                      <Box
                        sx={{
                          height: isMobile ? 620 : 450,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'column',
                          border: '1px dashed #E0E0E0',
                          borderRadius: 2,
                          backgroundColor: '#fafafa'
                        }}
                      >
                        <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>
                          No Data Found
                        </Typography>

                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          No product usage available for selected filters
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      }

      {isDoctorsTrendingChartsPermission &&
        <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down YoY
                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterDownYoy"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label=""
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        size="small"
                        onChange={(event) => docTrendingDownYoY(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>
                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoading}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={yoySalesTrendDownColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={yoyTrendDownPaginationModel}
                    slots={{
                      toolbar: QuickSearchToolbar,
                      footer: () => (
                        <CustomFooter totalRecords={filteredYoyDownRows?.length} />
                      ),
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '100%',
                            color: 'text.secondary',
                            p: 2
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      )
                    }}
                    onPaginationModelChange={setYoyTrendDownPaginationModel}
                    rows={filteredYoyDownRows}

                    getRowId={row => row?.npi}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextYoyDown,
                        clearSearch: () => handleSearchYoyDown(''),
                        onChange: event => handleSearchYoyDown(event.target.value)
                      }
                    }}
                  />

                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Up YoY
                    <Icon icon='mdi:trending-up' color={'#28C76F'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterUp"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        label=""
                        size="small"
                        onChange={(event) => docTrendingUpYoY(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>

                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingUp}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem'
                      }
                    }}
                    columns={yoySalesTrendUpColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={yoyTrendUpPaginationModel}
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredYoyUpRows?.length} />,


                    }}
                    onPaginationModelChange={setYoyTrendUpPaginationModel}
                    rows={filteredYoyUpRows}
                    getRowId={(row) => row?.npi}

                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextYoyUp,
                        clearSearch: () => handleSearchYoyUp(''),
                        onChange: event => handleSearchYoyUp(event.target.value)
                      }
                    }}

                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Down MoM
                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterDownMom"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        label=""
                        size="small"
                        onChange={(event) => docTrendingDownMoM(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>
                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingDownMom}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={momSalesTrendDownColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={momTrendDownPaginationModel}
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredMomDownRows?.length} />,

                    }}
                    onPaginationModelChange={setMomTrendDownPaginationModel}
                    rows={filteredMomDownRows}
                    getRowId={row => row?.npi}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextMomDown,
                        clearSearch: () => handleSearchMomDown(''),
                        onChange: event => handleSearchMomDown(event.target.value)
                      }
                    }}

                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Doctors Trending Up MoM
                    <Icon icon='mdi:trending-up' color={'#28C76F'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterUpMom"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label=""
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        size="small"
                        onChange={(event) => docTrendingUpMoM(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>
                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingUpMom}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={momSalesTrendUpColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={momTrendUpPaginationModel}
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredMomUpRows?.length} />,

                    }}
                    onPaginationModelChange={setMomTrendUpPaginationModel}
                    rows={filteredMomUpRows}
                    getRowId={row => row?.npi}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextMomUp,
                        clearSearch: () => handleSearchMomUp(''),
                        onChange: event => handleSearchMomUp(event.target.value)
                      }
                    }}

                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      }

      {isSalesTrendGraphWidgetPermission &&
        <Card sx={{ padding: 0, minHeight: 120, mb: 7 }}>
          <CardContent>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                <Box mb={2} >
                  {!active ?
                    <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Sales Trend Graph</Typography>
                    :
                    <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Percent Trend Graph</Typography>
                  }
                </Box>
              </Grid>
              <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>

                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="productCategory"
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
                            sx={{ width: "100%", mb: 2 }}
                            value={field.value || defaultProductOption}
                            onChange={handleChange}
                            getOptionLabel={(option) => option?.product_family || ""}
                            isOptionEqualToValue={(option, value) =>
                              option?.product_family === value?.product_family
                            }
                            slotProps={{
                              popper: {
                                sx: {
                                  zIndex: 1
                                }
                              }
                            }}
                            disableClearable
                            renderInput={(params) => (
                              <CustomTextField
                                {...params}
                                label="Product Category"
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
                    <Controller
                      name="myDoctors"
                      control={control}
                      defaultValue={defaultMyDoctorsValue}
                      render={({ field }) => {
                        const handleChange = (_, newValue) => {
                          if (!newValue) {
                            field.onChange(defaultMyDoctorsValue);
                            
return;
                          }

                          if (newValue?.isDefault) {
                            field.onChange(defaultMyDoctorsValue);
                            
return;
                          }

                          field.onChange(newValue);
                        };

                        const matchedValue =
                          filteredDoctorsOptions.find(
                            opt => String(opt.npi) === String(field.value?.npi)
                          ) || defaultMyDoctorsValue

                        return (
                          <CustomAutocomplete
                            options={filteredDoctorsOptions}
                            filterSelectedOptions={false}
                            sx={{ width: '100%', mb: 2 }}
                            getOptionLabel={(option) => {
                              if (typeof option === 'string') return option;
                              if (!option || typeof option !== 'object') return '';
                              
return option.full_name || option.label || '';
                            }}
                            slotProps={{
                              popper: {
                                sx: {
                                  zIndex: 1
                                }
                              }
                            }}
                            value={matchedValue}
                            onChange={handleChange}
                            isOptionEqualToValue={(option, value) => option?.npi === value?.npi}
                            disableClearable
                            renderInput={(params) => (
                              <CustomTextField
                                {...params}
                                label="Doctors"
                                error={!!errors.myDoctors}
                                helperText={errors.myDoctors?.message}
                              />
                            )}
                          />
                        );
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyViewSalesBy}> Apply</Button>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={12} >
                {!active ?
                  <Box className="trends-graph" sx={{ mt: 8, position: 'relative' }}>

                    {graphLoading && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          zIndex: 10,
                          background: 'rgba(255,255,255,0.6)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <CircularProgress />
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                      <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{filteredDashboard?.previous_year ?? dashboardData?.previous_year} YTD</small>  ${isFilteredGraph
                        ? filteredSalesTrendGraph?.total_sales_price_last_year_YTD
                        : filteredDashboard?.total_sales_price_last_year_YTD ??
                        dashboardData?.total_sales_price_last_year_YTD}
                      </Typography>

                      <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{filteredDashboard?.current_year ?? dashboardData?.current_year} YTD</small>
                        <span className='text-org'>  ${' '}
                          {isFilteredGraph
                            ? filteredSalesTrendGraph?.total_sales_price_this_year
                            : filteredDashboard?.total_sales_price_this_year ??
                            dashboardData?.total_sales_price_this_year}
                        </span>
                      </Typography>
                    </Box>
                    <Box className="fus-graph custom_wrrpr_mark"
                      sx={{
                        px: 2,
                        py: 2, mb: 4,
                        width: '100%',
                        overflowX: isMobile ? 'auto' : 'hidden',
                        overflowY: isMobile ? 'auto' : 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          minWidth: isMobile ? 800 : '100%',
                          height: '100%'
                        }}
                      >
                        {/* {barChartState?.series?.length > 0 && barChartState.series.every(s => Array.isArray(s.data)) && (
                      <ReactApexChart
                        options={barChartState.options}
                        series={barChartState.series}
                        type="line"
                        height={430}
                      />
                    )} */}
                        <Box
                          id="fo-sales-trend-graph"
                          className="fus-graph"
                          sx={{ mb: 4 }}
                          ref={chartRef}
                          style={{ minHeight: 430 }}
                        />
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                      <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{Number(filteredDashboard?.previous_year ?? dashboardData?.previous_year) - 1} Total</small>${isFilteredGraph
                        ? filteredSalesTrendGraph?.two_year_ago_total_sales
                        : filteredDashboard?.two_year_ago_total_sales ?? dashboardData?.two_year_ago_total_sales}</Typography>
                      <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{filteredDashboard?.previous_year ?? dashboardData?.previous_year} Total</small>$ {isFilteredGraph
                        ? filteredSalesTrendGraph?.total_sales_price_last_year
                        : filteredDashboard?.total_sales_price_last_year ?? dashboardData?.total_sales_price_last_year}</Typography>

                    </Box>

                  </Box>

                  :
                  <Box className="trends-graph" sx={{ mt: 8, position: 'relative' }}>

                    {graphLoading && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          zIndex: 10,
                          background: 'rgba(255,255,255,0.6)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <CircularProgress />
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                      {(
                        filteredSalesTrendGraph?.quaterly_sales_diff_in_percent?.length
                          ? filteredSalesTrendGraph?.quaterly_sales_diff_in_percent
                          : dashboardData?.quaterly_sales_diff_in_percent
                      )
                        ?.slice()
                        .map((item, index, arr) => (
                          <Typography
                            key={index}
                            component="div"
                            className="fo-stg-ytd"
                            sx={{ mb: 2 }}
                          >
                            <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>
                              Q{index + 1}
                            </small>

                              <span style={{ marginRight: 6 }}>{item}%</span>
                              {item >= 0 ? (
                                <FaAngleUp color="green" />
                              ) : (
                                <FaAngleDown color="red" />
                              )}
                            </Typography>
                          </Typography>
                        ))}

                    </Box>

                    <Box className="fus-graph" sx={{ mb: 4 }}>
                      {percentageSeries?.length > 0 && percentageSeries.every(s => Array.isArray(s.data)) && (
                        <ReactApexChart
                          options={percentageChartOptions}
                          series={percentageSeries}
                          type="area"
                          height={390}
                        />
                      )}

                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                      <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>YTD</small>
                        {filteredSalesTrendGraph ? filteredSalesTrendGraph?.YTD_sales_diff_in_percent : dashboardData?.YTD_sales_diff_in_percent}
                        {(
                          (filteredSalesTrendGraph
                            ? filteredSalesTrendGraph?.YTD_sales_diff_in_percent
                            : dashboardData?.YTD_sales_diff_in_percent) > 0
                        ) ? (
                          <FaAngleUp style={{ color: "green", marginLeft: 6 }} />
                        ) : (
                          <FaAngleDown style={{ color: "red", marginLeft: 6 }} />
                        )} </Typography>
                    </Box>

                  </Box>
                }
              </Grid>
            </Grid>

          </CardContent>
        </Card>
      }

      {isTopProductUsagePermission &&
        <Card sx={{ padding: 0, minHeight: 120, mb: 7 }}>
          <CardContent>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                <Box mb={2} >
                  <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Top Product Usage</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="myTopProductDoctors"
                      control={control}
                      defaultValue={defaultMyDoctorsValue}
                      render={({ field }) => {
                        const handleChange = (_, newValue) => {
                          if (!newValue) {
                            field.onChange(defaultMyDoctorsValue);
                            
return;
                          }

                          if (newValue?.isDefault) {
                            field.onChange(defaultMyDoctorsValue);
                            
return;
                          }

                          field.onChange(newValue);
                        };

                        const matchedValue =
                          updatedMyTopDoctorsOptions.find(
                            opt => String(opt.npi) === String(field.value?.npi)
                          ) || defaultMyDoctorsValue

                        return (
                          <CustomAutocomplete
                            options={updatedMyTopDoctorsOptions}
                            filterSelectedOptions={false}
                            sx={{ width: '100%', mb: 2 }}
                            slotProps={{
                              popper: {
                                sx: {
                                  zIndex: 1
                                }
                              }
                            }}
                            getOptionLabel={(option) => {
                              if (typeof option === 'string') return option;
                              if (!option || typeof option !== 'object') return '';
                              
return option.full_name || option.label || '';
                            }}
                            value={matchedValue}
                            onChange={handleChange}
                            isOptionEqualToValue={(option, value) => option?.npi === value?.npi}
                            disableClearable
                            renderInput={(params) => (
                              <CustomTextField
                                {...params}
                                label="Doctors"
                                error={!!errors.myDoctors}
                                helperText={errors.myDoctors?.message}
                              />
                            )}
                          />
                        );
                      }}
                    />

                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>

                    <Controller
                      name="myTopProductsDaysFilter"
                      control={control}
                      defaultValue="0"
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          select
                          label="Days"
                          size="small"
                          sx={{
                            width: '100%', mb: 2,
                            '& .MuiInputBase-input': {
                              width: '56px'
                            }
                          }}
                          className='natdaysfilter'
                        >
                          <MenuItem value="0">All Days</MenuItem>
                          <MenuItem value="7">7 Days</MenuItem>
                          <MenuItem value="15">15 Days</MenuItem>
                          <MenuItem value="30">30 Days</MenuItem>
                          <MenuItem value="90">90 Days</MenuItem>
                        </CustomTextField>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyFilteredDoctorTopProducts}> Apply</Button>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={12} >
                <Box className="trends-graph show-markers" sx={{ mt: 8, position: 'relative' }}>
                  {topProductsLoading && (
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(255,255,255,0.6)',
                        zIndex: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                  {(() => {
                    const seriesData =
                      filteredDashboard?.used_num_of_products ||
                      productCategory?.filteredDoctorTopProducts?.used_num_of_products ||
                      dashboardData?.used_num_of_products || [];

                    const categoriesData =
                      filteredDashboard?.product_categories ||
                      productCategory?.filteredDoctorTopProducts?.product_categories ||
                      dashboardData?.product_categories || [];

                    const hasData =
                      Array.isArray(seriesData) &&
                      seriesData.length > 0 &&
                      Array.isArray(categoriesData) &&
                      categoriesData.length > 0;

                    return hasData ? (
                      <ReactApexChart
                        options={topProductsChartOptions}
                        series={seriesData}
                        type="pie"
                        height={390}
                      />
                    ) : (
                      <Box
                        sx={{
                          height: 390,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'column',
                          border: '1px dashed #E0E0E0',
                          borderRadius: 2,
                          backgroundColor: '#fafafa'
                        }}
                      >
                        <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>
                          No Data Found
                        </Typography>

                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          No product usage available for selected doctor or days
                        </Typography>
                      </Box>
                    );
                  })()}
                  {/* <Box className="fus-graph" sx={{ mb: 4 }}>
                  {(
                    (
                      filteredDashboard?.used_num_of_products?.length > 0 &&
                      filteredDashboard?.product_categories?.length > 0
                    ) ||
                    (
                      productCategory?.filteredDoctorTopProducts?.used_num_of_products?.length > 0 &&
                      productCategory?.filteredDoctorTopProducts?.product_categories?.length > 0
                    ) ||
                    (
                      dashboardData?.used_num_of_products?.length > 0 &&
                      dashboardData?.product_categories?.length > 0
                    )
                  ) && (
                      <ReactApexChart
                        options={topProductsChartOptions}
                        series={
                          filteredDashboard?.used_num_of_products ||
                          productCategory?.filteredDoctorTopProducts?.used_num_of_products ||
                          dashboardData?.used_num_of_products
                        }
                        type="pie"
                        height={390}
                      />
                    )}

                </Box> */}
                </Box>

              </Grid>
            </Grid>

          </CardContent>
        </Card >
      }

      {isDistributorTrendingPermission &&
        <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Distributor Trending Down YoY
                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterDown"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        label=""
                        onChange={(event) => distributorTrendingDownYoY(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>

                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingDistDown}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={yoyDistTrendDownColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={yoyTrendDownPaginationModel}
                    disableColumnMenu
                    slots={{
                      toolbar: QuickSearchToolbar,
                      footer: () => (
                        <CustomFooter totalRecords={filteredYoyDistDownRows?.length} />
                      ),
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '100%',
                            color: 'text.secondary',
                            p: 2
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      )
                    }}
                    onPaginationModelChange={setYoyTrendDownPaginationModel}
                    rows={filteredYoyDistDownRows}
                    getRowId={row => row?.distributor}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextYoyDown,
                        clearSearch: () => handleSearchYoyDown(''),
                        onChange: event => handleSearchYoyDown(event.target.value)
                      }
                    }}
                  />

                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Distributor Trending Up YoY
                    <Icon icon='mdi:trending-up' color={'#28C76F'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterUp"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label=""
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        size="small"
                        onChange={(event) => distributorTrendingUpYoY(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>

                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingDistUp}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={yoyDistTrendUpColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={yoyTrendUpPaginationModel}
                    disableColumnMenu
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredYoyDistUpRows?.length} />,


                    }}
                    onPaginationModelChange={setYoyTrendUpPaginationModel}
                    rows={filteredYoyDistUpRows}
                    getRowId={(row) => row?.distributor}

                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextYoyUp,
                        clearSearch: () => handleSearchYoyUp(''),
                        onChange: event => handleSearchYoyUp(event.target.value)
                      }
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Distributor Trending Down MoM
                    <Icon icon='mdi:trending-down' color={'#EA5455'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterDownMom"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label=""
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        size="small"
                        onChange={(event) => distributorTrendingDownMoM(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>
                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingDistDownMom}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={momDistTrendDownColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={momTrendDownPaginationModel}
                    disableColumnMenu
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredMomDistDownRows?.length} />,

                    }}
                    onPaginationModelChange={setMomTrendDownPaginationModel}
                    rows={filteredMomDistDownRows}
                    getRowId={row => row?.distributor}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextMomDown,
                        clearSearch: () => handleSearchMomDown(''),
                        onChange: event => handleSearchMomDown(event.target.value)
                      }
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={6} sx={{}} >
            <Card sx={{ padding: 0, width: 'auto' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                  <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Distributor Trending Up MoM
                    <Icon icon='mdi:trending-up' color={'#28C76F'} width={20} height={20} />
                  </Typography>
                  <Controller
                    name="daysFilterUpMom"
                    control={control}
                    defaultValue="30"
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        select
                        label=""
                        sx={{
                          '& .MuiInputBase-input': {
                            width: '56px'
                          }
                        }}
                        size="small"
                        onChange={(event) => distributorTrendingUpMoM(event, field)}
                      >
                        <MenuItem value="7">7 Days</MenuItem>
                        <MenuItem value="15">15 Days</MenuItem>
                        <MenuItem value="30">30 Days</MenuItem>
                        <MenuItem value="90">90 Days</MenuItem>
                      </CustomTextField>
                    )}
                  />

                </Box>
                <Box className='cus-tabel-data '>
                  <DataGrid
                    autoHeight
                    loading={tableLoadingDistUpMom}
                    sx={{
                      '& .MuiTablePagination-select': {
                        minWidth: '0rem !important',
                        minHeight: '0rem !important'
                      }
                    }}
                    columns={momDistTrendUpColumns}
                    pageSizeOptions={[5, 10, 25, 50]}
                    paginationModel={momTrendUpPaginationModel}
                    disableColumnMenu
                    slots={{
                      toolbar: QuickSearchToolbar,
                      noRowsOverlay: () => (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            color: 'text.secondary',
                            padding: '5px'
                          }}
                        >
                          <Typography className='no-data-table'>
                            {'No data available'}
                          </Typography>
                        </Box>
                      ),
                      footer: () => <CustomFooter totalRecords={filteredMomDistUpRows?.length} />,

                    }}
                    onPaginationModelChange={setMomTrendUpPaginationModel}
                    rows={filteredMomDistUpRows}
                    getRowId={row => row?.distributor}
                    slotProps={{
                      baseButton: {
                        variant: 'outlined'
                      },
                      toolbar: {
                        value: searchTextMomUp,
                        clearSearch: () => handleSearchMomUp(''),
                        onChange: event => handleSearchMomUp(event.target.value)
                      }
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      }

      {isShippingEvaluationPermission &&
        <Card sx={{ padding: 0, minHeight: 120, mb: 7 }}>
          <CardContent>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                <Box mb={2} >
                  <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Shipping Evaluation</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="shippingEvaluationDaysFilter"
                      control={control}
                      defaultValue="90"
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          select
                          label="Days"
                          size="small"
                          className='natdaysfilter'
                          sx={{ width: '100%', mb: 2 }}
                        >
                          <MenuItem value="30">30 Days</MenuItem>
                          <MenuItem value="90">90 Days</MenuItem>
                          <MenuItem value="180">180 Days</MenuItem>
                          <MenuItem value="365">365 Days</MenuItem>
                        </CustomTextField>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyShippingEvaluation}> Apply</Button>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={12} >
                <Box className="trends-graph" sx={{ mt: 8, position: 'relative' }}>

                  {shippingLoading && (
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(255,255,255,0.6)',
                        zIndex: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                  <Box className="fus-graph" sx={{ mb: 4 }}>
                    <Box className="fus-graph custom_wrrpr_mark"
                      sx={{
                        px: 2,
                        py: 2, mb: 4,
                        width: '100%',
                        overflowX: isMobile ? 'auto' : 'hidden',
                        overflowY: isMobile ? 'auto' : 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          minWidth: isMobile ? 650 : '100%',   // 👈 IMPORTANT (forces scroll)
                          height: '100%'
                        }}
                      >
                        {/* <ReactApexChart options={shippingEvaluationOptions} series={shippingEvaluationOptions.series} type="bar" height={390} /> */}
                        {shippingEvaluationOptions.series.length > 0 &&
                          <ReactApexChart
                            options={shippingEvaluationOptions.options}
                            series={shippingEvaluationOptions.series}
                            type="bar"
                            height={390}
                          />
                        }
                      </Box>
                    </Box>

                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      }

      {isExpenseReportPermission &&
        <Card sx={{ padding: 0, minHeight: 120, mb: 5 }}>
          <CardContent>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                <Box mb={2} >
                  <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Expense Report</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Controller
                      name="expenseReportRegionals"
                      control={control}
                      defaultValue={defaultRegionalValue}
                      render={({ field }) => {
                        const handleChange = (_, newValue) => {
                          if (!newValue) {
                            field.onChange(defaultRegionalValue);
                            
return;
                          }

                          if (newValue?.isDefault) {
                            field.onChange(defaultRegionalValue);
                            
return;
                          }

                          field.onChange(newValue);
                        };

                        const matchedValue =
                          updatedRegionlUsersOptions.find(
                            opt => String(opt.userid) === String(field.value?.userid)
                          ) || defaultRegionalValue

                        return (
                          <CustomAutocomplete
                            options={updatedRegionlUsersOptions}
                            filterSelectedOptions={false}
                            sx={{ width: '100%', mb: 2 }}
                            getOptionLabel={(option) => {
                              if (typeof option === 'string') return option;
                              if (!option || typeof option !== 'object') return '';
                              
return option.name || option.label || '';
                            }}
                            value={matchedValue}
                            onChange={handleChange}
                            isOptionEqualToValue={(option, value) => option?.userid === value?.userid}
                            disableClearable
                            renderInput={(params) => (
                              <CustomTextField
                                {...params}
                                label="Regionals"
                                error={!!errors.expenseReportRegionals}
                                helperText={errors.expenseReportRegionals?.message}
                              />
                            )}
                          />
                        );
                      }}
                    />

                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>

                    <Controller
                      name="expensReportDaysFilter"
                      control={control}
                      defaultValue="360"
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          select
                          label="Days"
                          size="small"
                          className='natdaysfilter'
                          sx={{ width: '100%', mb: 2 }}
                        >
                          <MenuItem value="7">7 Days</MenuItem>
                          <MenuItem value="15">15 Days</MenuItem>
                          <MenuItem value="30">30 Days</MenuItem>
                          <MenuItem value="90">90 Days</MenuItem>
                          <MenuItem value="360">360 Days</MenuItem>
                        </CustomTextField>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3} lg={3}>
                    <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyFilteredExpenseReport}> Apply</Button>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={12} >
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={12} md={6}>
                    <Box className='cus-tabel-data cus-fus-table'>
                      <MaterialReactTable
                        columns={memoizedColumns}
                        data={paginatedData}
                        enableSorting
                        enableMultiSort={false}
                        initialState={memoizedInitialState}
                        state={{
                          pagination,
                          globalFilter: globalFilterExpenseReport,
                          sorting,
                          isLoading: expenseLoading
                        }}
                        onSortingChange={(updater) => {
                          setSorting((prev) => {
                            const next = typeof updater === "function" ? updater(prev) : updater;
                            if (!next || next.length === 0) return [];
                            const last = next[next.length - 1];
                            
return last ? [last] : [];
                          });
                        }}
                        positionActionsColumn="last"
                        enableSortingRemoval
                        enablePagination={false}
                        manualPagination
                        enableGlobalFilter
                        enableToolbarInternalActions
                        enableColumnActions={false}
                        enableDensityToggle={false}
                        enableFullScreenToggle={false}
                        enableColumnFilters={false}
                        onPaginationChange={setPagination}
                        onGlobalFilterChange={setGlobalFilterExpenseReport}
                        rowCount={expenseReportFilteredData.length}
                        positionGlobalFilter="left"
                        globalFilterFn="includesString"
                        muiSearchTextFieldProps={{
                          size: 'small',
                          sx: { width: '400px', minWidth: '300px' },
                          value: globalFilterExpenseReport,
                          onChange: (e) => {
                            setGlobalFilterExpenseReport(e.target.value);
                            setPagination((p) => ({ ...p, pageIndex: 0 }));
                          },
                          InputProps: {
                            endAdornment: (
                              <InputAdornment position="end">
                                {globalFilterExpenseReport && (
                                  <IconButton
                                    onClick={() => {
                                      setGlobalFilterExpenseReport('');
                                      setPagination((p) => ({ ...p, pageIndex: 0 }));
                                    }}
                                    edge="end"
                                  >
                                    <Icon icon="mdi:close" fontSize={18} />
                                  </IconButton>
                                )}
                              </InputAdornment>
                            ),
                          },

                        }}
                        renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                        muiTablePaperProps={{
                          sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                        }}
                        muiTableContainerProps={{
                          sx: { backgroundColor: 'transparent' },
                        }}
                        muiPaperProps={{
                          elevation: 0,
                          sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                        }}
                        muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                        muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                        muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                        muiTableHeadCellProps={{
                          sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                        }}
                        muiTableBodyProps={{
                          sx: {
                            backgroundColor: 'transparent',
                            '& tr': { backgroundColor: 'transparent' },
                            '& tr:hover': { backgroundColor: 'transparent' },
                            '& td': {
                              textAlign: 'left',
                              backgroundColor: 'transparent',
                              borderBottom: 'none',
                            },
                          },
                        }}
                        muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                        muiTableRowProps={{
                          sx: { backgroundColor: 'transparent' },
                        }}
                        muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                        muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                        renderTopToolbarCustomActions={() => (
                          <Box
                            className="custom_row_page_wrrpr"
                            sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                          >
                            <FormControl size="small" sx={{ minWidth: 120 }}>
                              <InputLabel>Show</InputLabel>
                              <Select
                                value={pagination.pageSize}
                                label=""
                                onChange={(e) =>
                                  setPagination((prev) => ({
                                    ...prev,
                                    pageSize: Number(e.target.value),
                                    pageIndex: 0,
                                  }))
                                }
                              >
                                {[5, 25, 50, 100].map((pageSize) => (
                                  <MenuItem key={pageSize} value={pageSize}>
                                    {pageSize}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Box>
                        )}
                        muiTablePaginationProps={{
                          rowsPerPageOptions: [],
                          showFirstButton: true,
                          showLastButton: true,
                        }}

                        renderBottomToolbarCustomActions={() => {
                          const totalRecords = expenseReportFilteredData.length;

                          return (
                            <Box
                              className="custom_row_pagination_wrrpr"
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                p: 1,
                                width: '100%'
                              }}
                            >
                              <Typography variant="body2">
                                Total Records: {totalRecords}
                              </Typography>

                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                <TablePagination
                                  component="div"
                                  count={expenseReportFilteredData.length}
                                  page={pagination.pageIndex}
                                  onPageChange={(_, newPage) =>
                                    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                  }
                                  rowsPerPage={pagination.pageSize}
                                  rowsPerPageOptions={[]}
                                  onRowsPerPageChange={undefined}
                                  showFirstButton
                                  showLastButton
                                />
                              </Box>
                            </Box>
                          );
                        }}

                        renderEmptyRowsFallback={() => (
                          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                            <Typography className="no-data-table">No data available</Typography>
                          </Box>
                        )}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} >
                    <Box className="trends-graph" sx={{ mt: 8, position: 'relative' }}>
                      <Box className="fus-graph" sx={{ mb: 4 }}>
                        {series.length > 0 &&
                          <ReactApexChart
                            options={expenseReportOptions}
                            series={series}
                            type="pie"
                            height={390}
                          />
                        }
                        <Typography variant='h2' sx={{ textAlign: 'end', paddingRight: '30px' }}>
                          Total:
                          <Typography variant='span' sx={{ fontWeight: 600 }}> ${Number(
                            filteredDashboard?.total_expense ??
                            filteredExpenseReportData?.total_expense ??
                            dashboardData?.total_expense ??
                            0
                          ).toLocaleString()}
                          </Typography>
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      }

      <Dialog
        open={openSetGoalModal}
        onClose={handleCloseSetGoalModal}
        aria-labelledby='customized-dialog-title'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange" }}>
          <Typography variant='h6' component='span' color="white">
            Set Goal
          </Typography>
          <CustomCloseButton className="cus-secondary" aria-label='close' onClick={handleCloseSetGoalModal}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
        </DialogTitle>
        <form onSubmit={handleSubmitSetGoal(onSubmitSetGoal)}>
          <DialogContent>
            <Box className='unitPrice'>
              {/* <Controller
                name="target"
                control={controlSetGoal}
                rules={{ required: "Target is required" }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    id="unit-price"
                    fullWidth
                    label="Target"
                    error={!!errorsSetGoal.target}
                    helperText={errorsSetGoal.target?.message}
                    className='national-dash'
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                          <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                        </InputAdornment>
                      ),
                      inputMode: 'decimal',
                      step: '0.01',
                      min: '0',
                    }}
                  />
                )}
              /> */}
              <Controller
                name="target"
                control={controlSetGoal}
                rules={{
                  required: "Target is required",
                  min: {
                    value: 0,
                    message: "Value cannot be less than 0"
                  }
                }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    type="number"
                    fullWidth
                    label="Target"
                    error={!!errorsSetGoal.target}
                    helperText={errorsSetGoal.target?.message}
                    className='national-dash'

                    sx={{
                      '& input[type=number]': {
                        MozAppearance: 'textfield',
                      },
                      '& input[type=number]::-webkit-outer-spin-button': {
                        WebkitAppearance: 'none',
                        margin: 0,
                      },
                      '& input[type=number]::-webkit-inner-spin-button': {
                        WebkitAppearance: 'none',
                        margin: 0,
                      }
                    }}

                    onKeyDown={(e) => {
                      if (e.key === '-' || e.key === 'Minus') {
                        e.preventDefault()
                      }
                    }}

                    onChange={(e) => {
                      const value = e.target.value
                      if (Number(value) < 0) return
                      field.onChange(value)
                    }}

                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                        </InputAdornment>
                      ),
                      inputMode: 'decimal',
                      step: '0.01',
                      min: '0',
                    }}
                  />
                )}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
            <Button type='submit' variant='contained'>Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

export default index
