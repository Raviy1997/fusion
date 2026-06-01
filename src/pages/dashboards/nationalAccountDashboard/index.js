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
    FormControl,
    Select,
    TablePagination,
    InputLabel,
    ListSubheader,
    TextField,
    useTheme,
    useMediaQuery
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSpinner } from 'src/context/SpinnerContext';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomAutocomplete from 'src/@core/components/mui/autocomplete';
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar';
import { CustomFooter } from 'src/@core/layouts/utils';
import { FaAngleDown, FaAngleUp } from "react-icons/fa";

import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useNationalAccountDashboards } from 'src/hooks/dashboards/nationalAccountDashb';
import { styled } from '@mui/material/styles'
import { useRouter } from 'next/router';
import { useDashboardAnalytics } from 'src/hooks/dashboards/DashboardAnalytics';
import { useDashboardLoading } from 'src/context/DashboardLoadingContext';
import { MaterialReactTable } from 'material-react-table';
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions';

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
    const productCategory = useNationalAccountDashboards()
    const { setLoading } = useSpinner()
    const route = useRouter()
    const productDashboardAnalytics = useDashboardAnalytics()
    const { dashboardLoading, setDashboardLoading } = useDashboardLoading();
    const permissions = useWidgetPermissions()

    useEffect(() => {
        productCategory.fetchNationalAccountDashboard()
    }, [])



    useEffect(() => {
        const isLoading =
            productCategory.loading

        setDashboardLoading(isLoading);
    }, [productCategory.loading]);

    const strokeColor = '#b9c3cd'
    const primary = '#013047'
    const warning = '#FDB615'
    const labelColor = '#e7e7e7'

    const widgetPermissions = permissions?.widgetPermissions || []
    const isThisYearToDatePermission = widgetPermissions?.some(
        item => item.widgetID === 17 && item.isActive === 1
    );

    const isMonthlySalesGoalPermission = widgetPermissions?.some(
        item => item.widgetID === 18 && item.isActive === 1
    );

    const isAlertsPermission = widgetPermissions?.some(
        item => item.widgetID === 19 && item.isActive === 1
    );

    const isMyTop10Permission = widgetPermissions?.some(
        item => item.widgetID === 20 && item.isActive === 1
    );

    const isDoctorsTrendingChartsPermission = widgetPermissions?.some(
        item => item.widgetID === 21 && item.isActive === 1
    );

    const isSalesTrendGraphWidgetPermission = widgetPermissions?.some(
        item => item.widgetID === 22 && item.isActive === 1
    );

    const isDistributorTrendingPermission = widgetPermissions?.some(
        item => item.widgetID === 23 && item.isActive === 1
    );

    const isTopProductUsagePermission = widgetPermissions?.some(
        item => item.widgetID === 24 && item.isActive === 1
    );

    const dashboardData = productCategory?.nationalAccData || null
    const filteredSalesTrendGraphData = productCategory?.filteredMySalesTrendGraph || null
    const filteredDistributorData = productCategory?.filteredSalesDistributor || null
    const filteredDoctorTrend = productCategory?.filteredDoctorTrend || null
    const accessDashboard = dashboardData?.has_na_region
    const allRegions = dashboardData?.my_na_regions || []
    const allUserDivisions = dashboardData?.user_divisions || []
    const filteredDashboardData = productCategory?.filteredSalesDashboard || null

    const [checked, setChecked] = useState(true)
    const [active, setActive] = useState(false)
    const [regionSearchTerm, setRegionSearchTerm] = useState('');
    const [isFilteredGraph, setIsFilteredGraph] = useState(false);
    const [isFilteredSales, setIsFilteredSales] = useState(false);

    const defaultDivisionOption = {
        division_id: 0,
        division_name: "All Divisions, or select one from the list...",
        isDefault: true,
    }

    const defaultRegionOption = {
        id: "0",
        region_name: "All Regions",
        isDefault: true,
    };

    const defaultSelectedDivision = useMemo(() => {
        if (allUserDivisions?.length === 1) {
            return allUserDivisions[0];
        }
        return defaultDivisionOption;
    }, [allUserDivisions]);

    const updatedDivisionsData = useMemo(() => {
        if (allUserDivisions?.length === 1) {
            return allUserDivisions;
        }

        return [defaultDivisionOption, ...(allUserDivisions || [])];
    }, [allUserDivisions]);

    const defaultSelectedRegion = useMemo(() => {
        if (allRegions?.length === 1) {
            return allRegions[0];
        }
        return defaultRegionOption;
    }, [allRegions]);

    const updatedRegionsData = useMemo(() => {
        if (allRegions?.length === 1) {
            return allRegions;
        }

        return [defaultRegionOption, ...(allRegions || [])];
    }, [allRegions]);


    const [barChartState, setBarChartState] = useState({
        series: [],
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
                borderColor: '#e7e7e7'
            },
            legend: {
                show: true,
                offsetY: 10
            },
            colors: ['#D3D3D3', primary, warning, "#026CA1", "#E6B800"],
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
                            ? d3.format('$,')(value)
                            : '$0'
                }
            }
        }
    });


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
            filteredDashboardData?.product_categories ||
            productCategory?.filteredDoctorTopProducts?.product_categories ||
            dashboardData?.product_categories ||
            [];

        setTopProductsChartOptions(prev => ({
            ...prev,
            labels: categories,
        }));

    }, [productCategory, dashboardData, filteredDashboardData]);


    const [topDoctorsOptions, settopDoctorsOptions] = useState({})
    const [topDoctorsSeries, setTopDoctorsSeries] = useState([])


    const filteredMyTopDoctors =
        productCategory?.filteredMyTopDoctors?.my_top_doctors || null

    const doctorSource = useMemo(() => {
        return (
            filteredDashboardData?.my_top_doctors ||
            filteredMyTopDoctors ||
            dashboardData?.my_top_doctors ||
            {}
        )
    }, [filteredDashboardData, filteredMyTopDoctors, dashboardData])

    useEffect(() => {
        try {
            const array_physician_sales = Array.isArray(doctorSource?.doctor_sales) ? doctorSource.doctor_sales : []
            const array_physician_name = Array.isArray(doctorSource?.doctor_names) ? doctorSource.doctor_names : []

            setTopDoctorsSeries([
                { name: 'Year-to-date', data: array_physician_sales }
            ])

            settopDoctorsOptions({
                chart: {
                    height: 400,
                    toolbar: { show: false },
                    type: 'bar'
                },
                colors: ['#FFB020'],
                plotOptions: {
                    bar: {
                        horizontal: true,
                        dataLabels: { position: 'top' }
                    }
                },
                dataLabels: {
                    enabled: true,
                    formatter: (val) => d3.format('$,')(val),
                    offsetX: 40,
                    style: {
                        fontSize: '12px',
                        colors: [primary]
                    }
                },
                xaxis: {
                    categories: array_physician_name,
                    labels: {
                        style: { colors: strokeColor },
                        formatter: (value) => d3.format('$,')(value)
                    },
                    title: {
                        text: 'Sales ($)',
                        style: {
                            color: primary,
                            fontSize: '15px',
                            fontWeight: 600
                        }
                    }
                },
                grid: {
                    xaxis: { lines: { show: true } }
                },
                yaxis: {
                    axisTicks: { show: true },
                    title: {
                        text: 'Doctor Name',
                        style: {
                            color: '#1976d2',
                            fontSize: '15px',
                            fontWeight: 600
                        }
                    }
                },
                tooltip: {
                    shared: false,
                    x: { show: true },
                    y: {
                        formatter: (value) => d3.format('$,')(value)
                    }
                }
            })
        } catch (error) {
            console.error('Error loading doctor data:', error)
        }
    }, [doctorSource])


    const source = isFilteredGraph
        ? filteredSalesTrendGraphData
        : (filteredDashboardData || dashboardData);

    useEffect(() => {
        setBarChartState(prev => ({
            ...prev,
            series: [
                {
                    name: `${source?.previous_year - 1}`,
                    type: 'area',
                    data: source?.two_year_ago_monthly_sales || []
                },
                {
                    name: `${source?.previous_year}`,
                    type: 'area',
                    data: source?.sales_trends?.monthly_last_year_sales || []
                },
                {
                    name: `${source?.current_year}`,
                    type: 'area',
                    data: source?.monthly_current_year_sales_till_Previous_month || []
                },
                {
                    name: `${source?.previous_year} MTD`,
                    type: 'bar',
                    data: source?.last_year_sales_MTD || []
                },
                {
                    name: `${source?.current_year} MTD`,
                    type: 'bar',
                    data: source?.current_year_sales_MTD || []
                }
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
    }, [source, route]);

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
                name: `${filteredSalesTrendGraphData?.current_year || dashboardData?.current_year} YTD`,
                type: "area",
                data: Array.isArray(filteredSalesTrendGraphData?.monthly_sales_diff_in_percent || dashboardData?.monthly_sales_diff_in_percent)
                    ? filteredSalesTrendGraphData?.monthly_sales_diff_in_percent || dashboardData.monthly_sales_diff_in_percent
                    : []
            }
        ])
    }, [dashboardData, filteredSalesTrendGraphData])

    const rawCategories = dashboardData?.product_categories || []
    const productCategories = rawCategories.length > 0 ? ['All', ...rawCategories] : []
    const allProductCategories = dashboardData?.all_product_categories || []

    const isDisabled = productCategories.length === 0

    const filteredViewSalesByData = productCategory?.viewSalesBy?.my_top_sales || null
    const topDoctorsSales = dashboardData?.my_top_doctors || null

    const baseDoctorAlertsData = useMemo(
        () =>
            (filteredDoctorTrend?.doctor_trending_alerts ??
                filteredDashboardData?.doctor_trending_alerts ??
                dashboardData?.doctor_trending_alerts) || [],
        [filteredDoctorTrend, filteredDashboardData, dashboardData]
    )

    const baseYoySalesTrendDownData = useMemo(
        () =>
            (filteredDashboardData?.doctor_trending_down_data ??
                dashboardData?.doctor_trending_down_data) || [],
        [filteredDashboardData, dashboardData]
    )

    const baseYoySalesTrendUpData = useMemo(
        () =>
            (filteredDashboardData?.doctor_trending_up_data ??
                dashboardData?.doctor_trending_up_data) || [],
        [filteredDashboardData, dashboardData]
    )

    const baseMomSalesTrendDownData = useMemo(
        () =>
            (filteredDashboardData?.doctor_trending_down_data_MoM ??
                dashboardData?.doctor_trending_down_data_MoM) || [],
        [filteredDashboardData, dashboardData]
    )

    const baseMomSalesTrendUpData = useMemo(
        () =>
            (filteredDashboardData?.doctor_trending_up_data_MoM ??
                dashboardData?.doctor_trending_up_data_MoM) || [],
        [filteredDashboardData, dashboardData]
    )

    const baseYoyDistTrendDownData = (filteredDistributorData?.dist_sales_trends_yoy?.dist_sales_trend_down ?? filteredDashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down) || [];

    const baseYoyDistTrendUpData = (filteredDistributorData?.dist_sales_trends_yoy?.dist_sales_trend_up ?? filteredDashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up) || [];

    const baseMomDistTrendDownData = (filteredDistributorData?.dist_sales_trends_mom?.dist_sales_trend_down ?? filteredDashboardData?.dist_sales_trends_mom?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_down) || [];

    const baseMomDistTrendUpData = (filteredDistributorData?.dist_sales_trends_mom?.dist_sales_trend_up ?? filteredDashboardData?.dist_sales_trends_mom?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_up) || [];

    const viewSalesOptions = [
        { value: 'All-Time', label: 'All-Time' },
        { value: 'Year-to-date', label: 'Year-to-date' },
    ]

    const [searchTextDoctorAlerts, setSearchTextDoctorAlerts] = useState('')
    const [searchTextYoyDown, setSearchTextYoyDown] = useState('')
    const [searchTextYoyUp, setSearchTextYoyUp] = useState('')
    const [searchTextMomDown, setSearchTextMomDown] = useState('')
    const [searchTextMomUp, setSearchTextMomUp] = useState('')
    const [filteredData, setFilteredData] = useState([])

    const [openSetGoalModal, setOpenSetGoalModal] = useState(false)

    const [doctorAlertsPaginationModel, setDoctorAlertsPaginationModel] = useState({ pageIndex: 0, pageSize: 5 })
    const [yoyTrendDownPaginationModel, setYoyTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [yoyTrendUpPaginationModel, setYoyTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendDownPaginationModel, setMomTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendUpPaginationModel, setMomTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })

    const [doctorAlertsData, setDoctorAlertsData] = useState([]);
    const [yoyDownData, setYoyDownData] = useState([]);
    const [yoyUpData, setYoyUpData] = useState([]);
    const [momDownData, setMomDownData] = useState([]);
    const [momUpData, setMomUpData] = useState([]);

    const [yoyDownDistData, setYoyDownDistData] = useState(
        dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down || []
    );

    const [yoyUpDistData, setYoyUpDistData] = useState(
        dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up || []
    );

    const [momDownDistData, setMomDownDistData] = useState(
        dashboardData?.dist_sales_trends_mom?.dist_sales_trend_down || []
    );

    const [momUpDistData, setMomUpDistData] = useState(
        dashboardData?.dist_sales_trends_mom?.dist_sales_trend_up || []
    );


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
        if (!dashboardData) return;

        const activeData = isFilteredSales
            ? filteredDashboardData
            : dashboardData;

        if (!activeData) return;

        setYoyDownDistData(
            activeData?.dist_sales_trends_yoy?.dist_sales_trend_down || []
        );

        setYoyUpDistData(
            activeData?.dist_sales_trends_yoy?.dist_sales_trend_up || []
        );

        setMomDownDistData(
            activeData?.dist_sales_trends_mom?.dist_sales_trend_down || []
        );

        setMomUpDistData(
            activeData?.dist_sales_trends_mom?.dist_sales_trend_up || []
        );

    }, [dashboardData, filteredDashboardData, isFilteredSales]);

    const defaultMyTopDoctorsOption = {
        npi: "-1",
        full_name: "All doctors",
        isDefault: true,
    };

    const allPhysicians = dashboardData?.physicians || [];
    const updatedMyTopDoctorsOptions = [defaultMyTopDoctorsOption, ...allPhysicians]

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
            myDoctors: defaultMyTopDoctorsOption
        }
    });

    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))
    const view = watch("productUsageType", "doctor");
    const selectedEntity = watch("productUsageEntity");
    const dateRange = watch("dateRange", "Year-to-date");
    const topPerformers = (filteredDashboardData?.top_10_performers ?? dashboardData?.top_10_performers) || []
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
                labels: { style: { colors: '#666', fontSize: '13px', fontWeight: 500 } }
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
            row?.distributor?.toLowerCase().includes(lowerSearch)
        )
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


    const filteredDoctorAlertsRows = useMemo(() => {
        if (!searchTextDoctorAlerts) return doctorAlertsData;

        const lowerSearch = searchTextDoctorAlerts.toLowerCase();
        return doctorAlertsData?.filter(row =>
            Object.values(row).some(value =>
                String(value).toLowerCase().includes(lowerSearch)
            )
        );
    }, [searchTextDoctorAlerts, doctorAlertsData]);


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

    const [globalFilter, setGlobalFilter] = useState('');
    const [doctorAlertsSorting, setDoctorAlertsSorting] = useState([]);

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

    const [yoyDownHeaders, setYoyDownHeaders] = useState({ ly: '', cy: '' })
    const [yoyUpHeaders, setYoyUpHeaders] = useState({ ly: '', cy: '' })

    const [momDownHeaders, setMomDownHeaders] = useState({ lm: '', cm: '' })
    const [momUpHeaders, setMomUpHeaders] = useState({ lm: '', cm: '' })

    const [distriYoyDownHeaders, setDistriYoyDownHeaders] = useState({ ly: '', cy: '' })
    const [distriYoyUpHeaders, setDistriYoyUpHeaders] = useState({ ly: '', cy: '' })

    const [distriMomDownHeaders, setDistriMomDownHeaders] = useState({ lm: '', cm: '' })
    const [distriMomUpHeaders, setDistriMomUpHeaders] = useState({ lm: '', cm: '' })


    useEffect(() => {

        setYoyDownHeaders({
            ly: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
            cy: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
        })

        setYoyUpHeaders({
            ly: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
            cy: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
        })

        setMomDownHeaders({
            lm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
            cm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
        })

        setMomUpHeaders({
            lm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
            cm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
        })

        setDistriYoyDownHeaders({
            ly: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
            cy: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
        })

        setDistriYoyUpHeaders({
            ly: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range || '',
            cy: filteredDashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || ''
        })

        setDistriMomDownHeaders({
            lm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
            cm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
        })

        setDistriMomUpHeaders({
            lm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range || '',
            cm: filteredDashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range || ''
        })

    }, [dashboardData, filteredDashboardData])



    const yoySalesTrendDownColumns = [
        {
            flex: 0.175,
            field: 'doctor_name',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params;
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                            noWrap
                            variant='body2'
                            sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer' }}
                            onClick={() => doctorRedirect(row.encrypted_npi, row.npi)}
                        >
                            {row.doctor_name}
                        </Typography>
                    </Box>
                );
            }
        },
        {
            flex: 0.175,
            field: 'last_year_sales',
            headerName: yoyDownHeaders.ly || 'Loading...',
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
            field: 'current_year_sales',
            headerName: yoyDownHeaders.cy || 'Loading...',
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
                        sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}
                    >
                        {changeValue > 0 && '-'}${changeValue.toFixed(0)}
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

    const yoySalesTrendUpColumns = [
        {
            flex: 0.175,
            field: 'doctor_name',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                noWrap
                                variant='body2'
                                sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer' }}
                                onClick={() => doctorRedirect(row.encrypted_npi, row.npi)}
                            >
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
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.last_year_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.175,
            field: 'current_year_sales',
            headerName: yoyUpHeaders.cy || 'Loading...',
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
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1 }}>
                    ${Number(params.row.change).toFixed(0)} <Icon icon="mdi:arrow-up" />
                </Typography>
            )
        },
        {
            flex: 0.1,
            headerName: '',
            field: 'percent',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1 }}>
                    {Number(params.row.percent).toFixed(1)}% <Icon icon="mdi:arrow-up" />
                </Typography>
            )
        }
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
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                noWrap
                                variant='body2'
                                sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer' }}
                                onClick={() => doctorRedirect(row.encrypted_npi, row.npi)}
                            >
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
            type: 'number',
            headerName: momDownHeaders.lm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.lm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.175,
            field: 'cm_month_sales',
            type: 'number',
            headerName: momDownHeaders.cm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.cm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.1,
            headerName: 'Change',
            field: 'change',
            type: 'number',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1 }}>
                    ${Math.abs(Number(params.row.change)).toFixed(0)}
                    <Icon icon="mdi:arrow-down" />
                </Typography>
            )
        },
        {
            flex: 0.1,
            headerName: '',
            field: 'percent',
            type: 'number',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1 }}>
                    {Number(params.row.percent).toFixed(1)}%
                    <Icon icon="mdi:arrow-down" />
                </Typography>
            )
        }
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
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                noWrap
                                variant='body2'
                                sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer' }}
                                onClick={() => doctorRedirect(row.encrypted_npi, row.npi)}
                            >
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
            type: 'number',
            headerName: momUpHeaders.lm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.lm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.175,
            field: 'cm_month_sales',
            type: 'number',
            headerName: momUpHeaders.cm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.cm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.1,
            headerName: 'Change',
            field: 'change',
            type: 'number',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1 }}>
                    ${Number(params.row.change).toFixed(0)}
                    <Icon icon="mdi:arrow-up" />
                </Typography>
            )
        },
        {
            flex: 0.1,
            headerName: '',
            field: 'percent',
            type: 'number',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1 }}>
                    {Number(params.row.percent).toFixed(1)}%
                    <Icon icon="mdi:arrow-up" />
                </Typography>
            )
        }
    ]


    const yoyDistTrendDownColumns = [
        {
            flex: 0.175,
            field: 'distributor',
            headerName: 'Distributor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.distributor}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'last_year_sales',
            type: 'number',
            headerName: distriYoyDownHeaders.ly,
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.last_year_sales).toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriYoyDownHeaders.cy,
            field: 'current_year_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.current_year_sales).toLocaleString()}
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
            renderCell: params => {
                const changeValue = Number(params.row.change) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        {changeValue > 0 && '-'}${changeValue.toFixed(0)} <Icon icon="mdi:arrow-down" />
                    </Typography>
                )
            }
        },

        {
            flex: 0.1,
            headerName: '',
            field: 'percentage',
            renderCell: params => {
                const percentValue = Number(params.row.percent) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer', alignItems: 'center' }}>
                        {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-down" />
                    </Typography>
                )
            }
        },

    ]

    const yoyDistTrendUpColumns = [
        {
            flex: 0.175,
            field: 'distributor',
            headerName: 'Distributor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.distributor}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriYoyUpHeaders.ly,
            field: 'last_year_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(params.row.last_year_sales).toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriYoyUpHeaders.cy,
            field: 'current_year_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(params.row.current_year_sales).toLocaleString()}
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
            renderCell: params => {
                const changeValue = Number(params.row.change) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        ${changeValue.toFixed(0)} <Icon icon="mdi:arrow-up" />
                    </Typography>
                )
            }
        },

        {
            flex: 0.1,
            headerName: '',
            field: 'percentage',
            renderCell: params => {
                const percentValue = Number(params.row.percent) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-up" />
                    </Typography>
                )
            }
        },

    ]

    const momDistTrendDownColumns = [
        {
            flex: 0.175,
            field: 'distributor',
            headerName: 'Distributor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.distributor}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriMomDownHeaders.lm,
            field: 'last_month_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.last_month_sales).toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriMomDownHeaders.cm,
            field: 'current_month_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.current_month_sales).toLocaleString()}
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
            renderCell: params => {
                const changeValue = Number(params.row.change) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        {changeValue > 0 && '-'}${changeValue.toFixed(0)} <Icon icon="mdi:arrow-down" />
                    </Typography>
                )
            }
        },

        {
            flex: 0.1,
            headerName: '',
            field: 'percentage',
            renderCell: params => {
                const percentValue = Number(params.row.percent) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-down" />
                    </Typography>
                )
            }
        },

    ]

    const momDistTrendUpColumns = [
        {
            flex: 0.175,
            field: 'distributor',
            headerName: 'Distributor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.distributor}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriMomUpHeaders.lm,
            field: 'last_month_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.last_month_sales).toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            headerName: distriMomUpHeaders.cm,
            field: 'current_month_sales',
            type: 'number',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${Number(row.current_month_sales).toFixed(0)}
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
            renderCell: params => {
                const changeValue = Number(params.row.change) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        ${changeValue.toFixed(0)} <Icon icon="mdi:arrow-up" />
                    </Typography>
                )
            }
        },

        {
            flex: 0.1,
            headerName: '',
            field: 'percentage',
            renderCell: params => {
                const percentValue = Number(params.row.percent) || 0
                return (
                    <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }}>
                        {percentValue.toFixed(1)}% <Icon icon="mdi:arrow-up" />
                    </Typography>
                )
            }
        },

    ]


    const handleApplyViewSalesBy = async () => {
        const selectedDoctor = getValues('myDoctors') || defaultMyTopDoctorsOption
        let finalDoctor

        if (selectedDoctor?.full_name === 'All doctors') {
            finalDoctor = dashboardData?.all_physicians || []
        } else {
            finalDoctor = selectedDoctor?.npi
        }

        await productCategory.fetchFilteredMyDoctor(finalDoctor)

        setIsFilteredGraph(true);

    }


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


    if (!topDoctorsSales && !filteredViewSalesByData && !filteredDashboardData) return null

    const docTrendingDownYoY = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendYoy(myDoctorsArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setYoyDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.doctor_trending_down_data ?? baseYoySalesTrendDownData;
            setYoyDownData(rows);

            const headerData = res?.data?.doc_last_selected_days_daterange_yoy || {}
            setYoyDownHeaders({
                ly: headerData.ly_date_range ?? '--',
                cy: headerData.cy_date_range ?? '--'
            })
        }
    }

    const docTrendingUpYoY = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendYoy(myDoctorsArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setYoyUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.doctor_trending_up_data ?? baseYoySalesTrendUpData;
            setYoyUpData(rows);

            const headerData = res?.data?.doc_last_selected_days_daterange_yoy || {}
            setYoyUpHeaders({
                ly: headerData.ly_date_range ?? '--',
                cy: headerData.cy_date_range ?? '--'
            })
        }

    }

    const docTrendingDownMoM = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendMom(myDoctorsArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setMomDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.doctor_trending_down_data_MoM ?? baseMomSalesTrendDownData;
            setMomDownData(rows);

            const headerData = res?.data?.doc_last_selected_days_daterange_mom || {}
            setMomDownHeaders({
                lm: headerData.lm_date_range ?? '--',
                cm: headerData.cm_date_range ?? '--'
            })
        }
    }

    const docTrendingUpMoM = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendMom(myDoctorsArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setMomUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.doctor_trending_up_data_MoM ?? baseMomSalesTrendUpData;
            setMomUpData(rows);

            const headerData = res?.data?.doc_last_selected_days_daterange_mom || {}
            setMomUpHeaders({
                lm: headerData.lm_date_range,
                cm: headerData.cm_date_range
            })
        }
    }


    const distributorTrendingDownYoY = async (event, field) => {
        setIsFilteredSales(false)
        const days = event.target.value
        field.onChange(event)
        const myDistriArray = dashboardData?.all_location_group_ids || []

        const res = await productCategory.fetchFilteredSalesDistrTrendYoy(myDistriArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            // const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setYoyDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.dist_sales_trends_yoy?.dist_sales_trend_down ?? baseYoyDistTrendDownData;
            setYoyDownDistData(rows);

            const headerData = res?.data?.dist_sales_trends_yoy || {}
            setDistriYoyDownHeaders({
                ly: headerData.ly_date_range ?? '--',
                cy: headerData.cy_date_range ?? '--'
            })
        }
    }

    const distributorTrendingUpYoY = async (event, field) => {
        setIsFilteredSales(false)
        const days = event.target.value
        field.onChange(event)
        const myDistriArray = dashboardData?.all_location_group_ids || []


        const res = await productCategory.fetchFilteredSalesDistrTrendYoy(myDistriArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setYoyUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.dist_sales_trends_yoy?.dist_sales_trend_up ?? baseYoyDistTrendUpData;
            setYoyUpDistData(rows);

            const headerData = res?.data?.dist_sales_trends_yoy || {}
            setDistriYoyUpHeaders({
                ly: headerData.ly_date_range ?? '--',
                cy: headerData.cy_date_range ?? '--'
            })
        }

    }

    const distributorTrendingDownMoM = async (event, field) => {
        setIsFilteredSales(false)
        const days = event.target.value
        field.onChange(event)
        const myDistriArray = dashboardData?.all_location_group_ids || []

        const res = await productCategory.fetchFilteredSalesDistrTrendMom(myDistriArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setMomDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.dist_sales_trends_mom?.dist_sales_trend_down ?? baseMomDistTrendDownData;
            setMomDownDistData(rows);

            const headerData = res?.data?.dist_sales_trends_mom || {}
            setDistriMomDownHeaders({
                lm: headerData.lm_date_range,
                cm: headerData.cm_date_range
            })

        }
    }

    const distributorTrendingUpMoM = async (event, field) => {
        setIsFilteredSales(false)
        const days = event.target.value
        field.onChange(event)
        const myDistriArray = dashboardData?.all_location_group_ids || []

        const res = await productCategory.fetchFilteredSalesDistrTrendMom(myDistriArray, days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setMomUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.dist_sales_trends_mom?.dist_sales_trend_up ?? baseMomDistTrendUpData;
            setMomUpDistData(rows);

            const headerData = res?.data?.dist_sales_trends_mom || {}
            setDistriMomUpHeaders({
                lm: headerData.lm_date_range,
                cm: headerData.cm_date_range
            })
        }
    }

    const handleChangeMyTopDoctors = (days) => {
        const myDoctorsArray = dashboardData?.all_physicians || []
        const res = productCategory.fetchMyTopDoctors(myDoctorsArray, days)
        if (res?.messageCode === 200 && res?.messageType === 'success') { }
    }


    const handleApplyFilteredDoctorTopProducts = () => {
        const selectedDoctor = getValues('myTopProductDoctors') || defaultMyTopDoctorsOption
        const selectedDays = getValues('myTopProductsDaysFilter')


        let finalDoctor

        if (selectedDoctor?.full_name === 'All doctors') {
            finalDoctor = dashboardData?.all_physicians || []
        } else {
            finalDoctor = selectedDoctor?.npi
        }

        productCategory.fetchFilteredDoctorTopProducts(finalDoctor, selectedDays)
    }


    const handleChangeSwitch = (event) => {
        const newValue = event.target.checked
        setChecked(newValue)
        setActive(!active)
    }



    const onSubmitSetGoal = async (data) => {
        const res = await productDashboardAnalytics.saveDashboardSetGoal(parseInt(data.target))
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            productCategory.fetchNationalAccountDashboard()
            handleCloseSetGoalModal()
            resetSetGoal()
        }
    }

    const handleApplyFunction = async () => {
        setIsFilteredGraph(false);

        const selectedDivision = getValues('divisions') || defaultSelectedDivision
        const selectedRegion = getValues('regions') || [defaultSelectedRegion]

        let divisionIds
        if (selectedDivision?.division_id === 0) {
            divisionIds = updatedDivisionsData
                .filter(item => item.division_id !== 0)
                .map(item => item.division_id)
        } else {
            divisionIds = [selectedDivision.division_id]
        }

        let regionIds;

        const hasAllSelected = Array.isArray(selectedRegion) &&
            selectedRegion.some(item => String(item?.id) === '0');

        if (hasAllSelected) {
            regionIds = updatedRegionsData
                .filter(item => String(item.id) !== '0')
                .map(item => String(item.id));
        } else {
            regionIds = Array.isArray(selectedRegion)
                ? selectedRegion.map(item => String(item.id))
                : [];
        }


        const divisionString = divisionIds.join(';')
        const regionString = regionIds.join(';')

        await productCategory.fetchFilteredSalesDashboard(divisionString, regionString)
        setIsFilteredSales(true)
    }

    const priceSign = filteredDashboardData?.price_sign ?? dashboardData?.price_sign;
    const priceDiff = filteredDashboardData?.diff_current_and_lastMonth_so_price ?? dashboardData?.diff_current_and_lastMonth_so_price;

    const priceIcon = priceSign === 'positive' ? 'mdi:arrow-down' : 'mdi:arrow-up';
    const priceColor = priceSign === 'positive' ? '#EA5455' : '#28C76F';


    const handleApplyTopDoc = () => {
        setAppliedFilters({
            view,
            entity: selectedEntity,
            dateRange,
        });
    }
    if (productCategory.loading || !dashboardData) return null;

    const visibleCardsCount = [
        isMonthlySalesGoalPermission,
        isAlertsPermission,
    ].filter(Boolean).length;

    const gridSize = visibleCardsCount === 1 ? 12 : 6;

    return (
        <>
            {!accessDashboard ? (
                <Box sx={{ background: '#fdb615', py: '80px', px: '20px', mb: 7, borderRadius: '6px' }}>
                    <Grid container spacing={1} className="customDashboard-feedback" sx={{
                        mb: 3, display: 'flex', alignItems: 'center',
                        background: '#fff', borderRadius: '10px', width: '90%', margin: 'auto', maxWidth: '840px', overflow: 'hidden'
                    }}>
                        <Grid item xs={12} sm={12} >
                            <Box sx={{ mb: 6, px: '30px', py: '30px' }}>
                                <Typography variant='div' sx={{ mb: 1.5, color: '#FDB615', fontWeight: 700, fontSize: '32px', width: '100%', display: 'block', lineHeight: '1.1' }}>
                                    National Account Dashboard
                                </Typography>
                                <Typography variant='div' sx={{ mb: 1.5, fontSize: '28px', fontWeight: 600, width: '100%', display: 'block' }}>
                                    No Region Assigned
                                </Typography>
                                <Typography sx={{ color: 'text.secondary', fontSize: '20px', width: '100%', display: 'block' }}>
                                    You currently don't have any region assigned. Please contact support or your administrator.
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            ) : (
                <>
                    <Grid container spacing={1} className="general-header-title" sx={{ mb: 3, alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                        <Grid item xs={12} sm={12} md={5} lg={5} >
                            <Box className="general-header-title" sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 4 }}>
                                <Typography className="content-header-title" variant='h2' sx={{ mt: 2 }}>
                                    Dashboard
                                </Typography>
                            </Box>
                        </Grid>
                        {(isThisYearToDatePermission || isMonthlySalesGoalPermission || isAlertsPermission || isMyTop10Permission || isDoctorsTrendingChartsPermission || isSalesTrendGraphWidgetPermission || isTopProductUsagePermission) &&
                            <Grid item xs={12} sm={12} md={7} lg={7}>
                                <Grid
                                    container
                                    spacing={2}
                                    alignItems="center"
                                    justifyContent="flex-end"
                                >
                                    <Grid item xs={12} sm={12} md={4} lg={4}>
                                        <Controller
                                            name="divisions"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue) => {
                                                    if (!newValue) {
                                                        field.onChange(defaultSelectedDivision);
                                                        return;
                                                    }

                                                    if (newValue.isDefault) {
                                                        field.onChange(defaultSelectedDivision);
                                                        return;
                                                    }

                                                    field.onChange(newValue);
                                                };

                                                const value = field.value || defaultSelectedDivision;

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
                                                        sx={{ width: '100%', mb: 6 }}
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
                                    <Grid item xs={12} sm={12} md={4} lg={4}>
                                        {/* <Controller
                                        name="regions"
                                        control={control}
                                        render={({ field }) => {
                                            const value = field.value || defaultSelectedRegion;

                                            const filteredRegions = useMemo(
                                                () =>
                                                    updatedRegionsData.filter((r) =>
                                                        r.region_name.toLowerCase().includes(regionSearchTerm.toLowerCase())
                                                    ),
                                                [updatedRegionsData, regionSearchTerm]
                                            );

                                            const [menuOpen, setMenuOpen] = useState(false);
                                            const [highlightIndex, setHighlightIndex] = useState(-1);
                                            const menuItemRefs = useRef([]);

                                            const chooseItem = (region) => {
                                                if (!region) return;
                                                field.onChange(region);
                                                setRegionSearchTerm('');
                                                setMenuOpen(false);
                                                setHighlightIndex(-1);
                                            };

                                            const handleInputChange = (e) => {
                                                setRegionSearchTerm(e.target.value);
                                                setMenuOpen(true);
                                            };

                                            const handleSearchKeyDown = (e) => {
                                                e.stopPropagation();
                                                const max = filteredRegions.length - 1;
                                                if (e.key === 'ArrowDown') {
                                                    e.preventDefault();
                                                    setMenuOpen(true);
                                                    setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                } else if (e.key === 'ArrowUp') {
                                                    e.preventDefault();
                                                    setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                } else if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    if (highlightIndex >= 0 && filteredRegions[highlightIndex]) {
                                                        chooseItem(filteredRegions[highlightIndex]);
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
                                                setRegionSearchTerm('')
                                            };

                                            return (
                                                <CustomTextField
                                                    select
                                                    fullWidth
                                                    label="Regions"
                                                    value={value.id}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const selectedRegion =
                                                            updatedRegionsData.find((r) => String(r.id) === String(val)) ||
                                                            defaultSelectedRegion;
                                                        field.onChange(selectedRegion);
                                                        setRegionSearchTerm('');
                                                        setMenuOpen(false);
                                                    }}
                                                    SelectProps={{
                                                        displayEmpty: true,
                                                        renderValue: (selected) =>
                                                            selected
                                                                ? updatedRegionsData.find((r) => r.id === selected)?.region_name ||
                                                                defaultSelectedRegion.region_name
                                                                : defaultSelectedRegion.region_name,
                                                        MenuProps: {
                                                            PaperProps: { sx: { maxHeight: 300 } },
                                                            MenuListProps: {
                                                                onKeyDown: (e) => e.stopPropagation(),
                                                                subheader: (
                                                                    <ListSubheader disableSticky>
                                                                        <TextField
                                                                            placeholder="Search region..."
                                                                            size="small"
                                                                            fullWidth
                                                                            value={regionSearchTerm}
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
                                                    sx={{ mb: 6 }}
                                                >
                                                    {filteredRegions.map((region, index) => (
                                                        <MenuItem
                                                            key={region.id}
                                                            value={region.id}
                                                            ref={(el) => (menuItemRefs.current[index] = el)}
                                                            selected={index === highlightIndex}
                                                            onMouseEnter={() => setHighlightIndex(index)}
                                                            onClick={() => chooseItem(region)}
                                                            sx={index === highlightIndex ? {} : {}}
                                                        >
                                                            {region.region_name}
                                                        </MenuItem>
                                                    ))}
                                                </CustomTextField>
                                            );
                                        }}
                                    /> */}
                                        <Controller
                                            name="regions"
                                            control={control}
                                            render={({ field }) => {

                                                const handleChange = (_, newValue = []) => {
                                                    if (!Array.isArray(newValue)) newValue = [];

                                                    const justSelected = newValue.at(-1);

                                                    if (newValue.length === 0) {
                                                        field.onChange([defaultSelectedRegion]);
                                                        return;
                                                    }

                                                    if (justSelected?.isDefault) {
                                                        field.onChange([defaultSelectedRegion]);
                                                        return;
                                                    }

                                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                                    field.onChange(filtered);
                                                };

                                                const value =
                                                    Array.isArray(field.value) && field.value.length > 0
                                                        ? field.value
                                                        : [defaultSelectedRegion];

                                                const sortedOptions = useMemo(() => {
                                                    const defaultOption = updatedRegionsData.find(opt => opt.isDefault);

                                                    const others = updatedRegionsData
                                                        .filter(opt => !opt.isDefault)
                                                        .sort((a, b) => a.region_name.localeCompare(b.region_name));

                                                    return defaultOption ? [defaultOption, ...others] : others;
                                                }, [updatedRegionsData]);

                                                return (
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={sortedOptions}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => option?.region_name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        disableClearable
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Regions"
                                                                error={!!errors.regions}
                                                                helperText={errors.regions?.message}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = option?.isDefault;

                                                                return (
                                                                    <Chip
                                                                        key={option.id}
                                                                        label={option.region_name}
                                                                        {...getTagProps({ index })}
                                                                        onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                        sx={{
                                                                            backgroundColor: '#fdb615',
                                                                            color: 'white',
                                                                            fontWeight: 'bold',
                                                                            '& .MuiChip-deleteIcon': {
                                                                                display: isDefault ? 'none' : 'inline'
                                                                            }
                                                                        }}
                                                                    />
                                                                );
                                                            })
                                                        }
                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={12} md={4} lg={4}>
                                        <Button sx={{ width: '100%', minWidth: '100%' }} className="left-btn" variant='contained' onClick={handleApplyFunction}>
                                            Apply
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                        }
                        <Grid item xs={12} sm={12} md={7} lg={7}>
                            <Box className="dashboard" sx={{ display: 'flex', justifyContent: 'flex-end', gap: 4, flexWrap: 'wrap' }}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}> % </Typography>
                                    <Switch checked={checked} onChange={handleChangeSwitch} />
                                    <Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}>$</Typography>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>

                    {isThisYearToDatePermission &&
                        <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                            <CardContent>
                                <Box sx={{ mb: 4 }}>
                                    <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> This Year to Date</Typography>
                                </Box>
                                <Grid container spacing={1}>
                                    <Grid item xs={12} sm={6} md={6} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                                        <IconButton className='badge-light-primary'>
                                            <Icon icon='mdi:trending-up' width={30} height={30} />
                                        </IconButton>
                                        <Box className="icon-content">
                                            <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#12648d' }}> {filteredDashboardData?.total_sales_order ?? dashboardData?.total_sales_order} </Typography>
                                            <Typography variant='body' sx={{ fontSize: 16 }}> Sales Order </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={6} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                                        <IconButton className='badge-light-yellow'>
                                            <Icon icon='mdi:currency-usd' width={30} height={30} />
                                        </IconButton>
                                        <Box className="icon-content">
                                            <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#FDB615' }}>  ${filteredDashboardData?.total_sales ?? dashboardData?.total_sales} </Typography>
                                            <Typography variant='body' sx={{ fontSize: 16 }}> Sales </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    }
                    <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">
                        {isMonthlySalesGoalPermission &&
                            <Grid item xs={12} sm={6} md={gridSize} sx={{}} >
                                <Card sx={{ padding: 0, width: 'auto' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                            <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}> Monthly Sales Goal
                                            </Typography>

                                            <Typography variant='div' onClick={handleOpenSetGoalModal} sx={{ display: 'flex', gap: 2, color: '#FDB615', fontSize: 14, fontWeight: 500, lineHeight: 'normal', letterSpacing: 0.5, cursor: 'pointer' }}> <Icon icon='mdi:bullseye' color={'#FDB615'} width={20} height={20} />Set Goal
                                            </Typography>

                                        </Box>
                                        <Box className='monthly-sales-data '>

                                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 4, mb: 4 }}>
                                                {(filteredDashboardData?.completed_goal_percentage ?? dashboardData?.completed_goal_percentage) >= 0 &&
                                                    <ReactApexChart
                                                        options={chartOptions}
                                                        series={[filteredDashboardData?.completed_goal_percentage ?? dashboardData?.completed_goal_percentage]}
                                                        type="radialBar"
                                                        height={230}
                                                    />
                                                }
                                                <Typography variant='body' sx={{ fontSize: 18, fontWeight: 700 }}>
                                                    ${filteredDashboardData?.target_humanize ?? dashboardData?.target_humanize}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexDirection: 'column', mb: 4 }}>
                                                    <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Total (MTD) </Typography>
                                                    <Typography variant='div' sx={{ fontWeight: 700, fontSize: 18, color: '#28C76F' }}>${filteredDashboardData?.cm_sales ?? dashboardData?.cm_sales} </Typography>
                                                    <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={priceIcon} color={priceColor} width={20} height={20} /> ${priceDiff} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography></Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexDirection: 'column', mb: 4 }}>
                                                    <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Order (MTD) </Typography>
                                                    <Typography variant='div' sx={{ fontWeight: 700, fontSize: 18, color: '#FDB615' }}>{filteredDashboardData?.cm_sales_order ?? dashboardData?.cm_sales_order} </Typography>
                                                    <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={
                                                        (filteredDashboardData?.sign ?? dashboardData?.sign) === 'positive'
                                                            ? 'mdi:arrow-down'
                                                            : 'mdi:arrow-up'
                                                    } color={
                                                        (filteredDashboardData?.sign ?? dashboardData?.sign) === 'positive'
                                                            ? '#EA5455'
                                                            : '#28C76F'
                                                    } width={20} height={20} /> {filteredDashboardData?.diff_current_and_last_month_so ?? dashboardData?.diff_current_and_last_month_so} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography>
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        }
                        {isAlertsPermission &&
                            <Grid item xs={12} sm={6} md={gridSize} sx={{}} >
                                <Card sx={{ padding: 0, width: 'auto' }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                            <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Alerts
                                            </Typography>
                                            <Typography variant='body' sx={{ display: 'flex', gap: 2, fontSize: 16 }}>From last 30 days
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
                                                    value: searchTextDoctorAlerts,
                                                    onChange: (e) => {
                                                        setSearchTextDoctorAlerts(e.target.value);
                                                        setDoctorAlertsPaginationModel((p) => ({ ...p, pageIndex: 0 }));
                                                    },
                                                    InputProps: {
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                {searchTextDoctorAlerts && (
                                                                    <IconButton
                                                                        onClick={() => {
                                                                            setSearchTextDoctorAlerts('');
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
                                                                ))}filteredDashboardData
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
                                    <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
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
                                                <Button variant="contained" className="apply-button" fullWidth onClick={handleApplyTopDoc}>
                                                    Apply
                                                </Button>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    {/* <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
                                    <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                                        <Grid item xs={12} sm={3} md={3} lg={3}>
                                            <Controller
                                                name="myTopDoctors"
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label=""
                                                        sx={{ mb: 2 }}
                                                        value={field.value ?? 'Year-to-date'}
                                                        // onChange={(e) => field.onChange(e.target.value)}
                                                        onChange={(e) => {
                                                            const newValue = e.target.value
                                                            field.onChange(newValue)
                                                            handleChangeMyTopDoctors(newValue)
                                                        }}
                                                        onBlur={field.onBlur}
                                                        name={field.name}
                                                        inputRef={field.ref}
                                                        error={!!errors.ViewSales}
                                                        helperText={errors.ViewSales?.message}
                                                    >
                                                        {viewSalesOptions.map((opt) => (
                                                            <MenuItem key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                )}
                                            />

                                        </Grid>
                                    </Grid>
                                </Grid> */}
                                    <Grid item xs={12} md={12} >
                                        <Box className='doctorTrendsGraph show-markers' sx={{ px: 2, py: 2 }}>
                                            {/* <ReactApexChart options={topDoctorsOptions} series={topDoctorsSeries} type="bar" height={400} /> */}
                                            <ReactApexChart
                                                options={topPerformersChartOptions}
                                                series={topPerformersSeries}
                                                type="bar"
                                                height={isMobile ? 520 : 450}
                                            />
                                            {/* <Typography variant='div' sx={{ fontSize: 16 }}>Doctor Sales Trends Graph Bar</Typography> */}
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
                                                columns={yoySalesTrendDownColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                paginationModel={yoyTrendDownPaginationModel}
                                                disableColumnMenu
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
                                                columns={yoySalesTrendUpColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                disableColumnMenu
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
                                                getRowId={(row) => row.npi}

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
                                                columns={momSalesTrendDownColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                disableColumnMenu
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
                                                columns={momSalesTrendUpColumns}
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
                        <Card sx={{ padding: 0, minHeight: 120, mb: 5 }}>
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
                                                    name="myDoctors"
                                                    control={control}
                                                    defaultValue={defaultMyTopDoctorsOption}
                                                    render={({ field }) => {
                                                        const handleChange = (_, newValue) => {
                                                            if (!newValue) {
                                                                field.onChange(defaultMyTopDoctorsOption);
                                                                return;
                                                            }

                                                            if (newValue?.isDefault) {
                                                                field.onChange(defaultMyTopDoctorsOption);
                                                                return;
                                                            }

                                                            field.onChange(newValue);
                                                        };

                                                        const matchedValue =
                                                            updatedMyTopDoctorsOptions.find(
                                                                opt => String(opt.npi) === String(field.value?.npi)
                                                            ) || defaultMyTopDoctorsOption

                                                        return (
                                                            <CustomAutocomplete
                                                                options={updatedMyTopDoctorsOptions}
                                                                filterSelectedOptions={false}
                                                                sx={{ width: '100%', mb: 2 }}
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
                                                <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyViewSalesBy}> Apply</Button>
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    <Grid item xs={12} md={12} >
                                        {!active ?
                                            <Box className="trends-graph" sx={{ mt: 8 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{filteredDashboardData?.previous_year ?? dashboardData?.previous_year} YTD</small>  ${isFilteredGraph
                                                        ? filteredSalesTrendGraphData?.total_sales_price_last_year_YTD
                                                        : filteredDashboardData?.total_sales_price_last_year_YTD ??
                                                        dashboardData?.total_sales_price_last_year_YTD}</Typography>
                                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{dashboardData?.current_year} YTD</small><span className='text-org'>  ${' '}
                                                        {isFilteredGraph
                                                            ? filteredSalesTrendGraphData?.total_sales_price_this_year
                                                            : filteredDashboardData?.total_sales_price_this_year ??
                                                            dashboardData?.total_sales_price_this_year}
                                                    </span></Typography>
                                                </Box>
                                                <Box className="fus-graph" sx={{ mb: 4 }}>

                                                    {barChartState?.series?.length > 0 && barChartState.series.every(s => Array.isArray(s.data)) && (
                                                        <ReactApexChart
                                                            options={barChartState.options}
                                                            series={barChartState.series}
                                                            type="line"
                                                            height={430}
                                                        />
                                                    )}

                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{Number(filteredDashboardData?.previous_year ?? dashboardData?.previous_year) - 1} Total</small>${isFilteredGraph
                                                        ? filteredSalesTrendGraphData?.two_year_ago_total_sales
                                                        : filteredDashboardData?.two_year_ago_total_sales ?? dashboardData?.two_year_ago_total_sales}</Typography>
                                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{dashboardData?.previous_year} Total</small>$ {isFilteredGraph
                                                        ? filteredSalesTrendGraphData?.total_sales_price_last_year
                                                        : filteredDashboardData?.total_sales_price_last_year ?? dashboardData?.total_sales_price_last_year}</Typography>
                                                </Box>
                                            </Box>
                                            :
                                            <Box className="trends-graph" sx={{ mt: 8 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                                    {(
                                                        filteredSalesTrendGraphData?.quaterly_sales_diff_in_percent?.length
                                                            ? filteredSalesTrendGraphData?.quaterly_sales_diff_in_percent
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
                                                        {filteredSalesTrendGraphData ? filteredSalesTrendGraphData?.YTD_sales_diff_in_percent : dashboardData?.YTD_sales_diff_in_percent}
                                                        {(
                                                            (filteredSalesTrendGraphData
                                                                ? filteredSalesTrendGraphData?.YTD_sales_diff_in_percent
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
                        <Card sx={{ padding: 0, minHeight: 120, mb: 5 }}>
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
                                                    defaultValue={defaultMyTopDoctorsOption}
                                                    render={({ field }) => {
                                                        const handleChange = (_, newValue) => {
                                                            if (!newValue) {
                                                                field.onChange(defaultMyTopDoctorsOption);
                                                                return;
                                                            }

                                                            if (newValue?.isDefault) {
                                                                field.onChange(defaultMyTopDoctorsOption);
                                                                return;
                                                            }

                                                            field.onChange(newValue);
                                                        };

                                                        const matchedValue =
                                                            updatedMyTopDoctorsOptions.find(
                                                                opt => String(opt.npi) === String(field.value?.npi)
                                                            ) || defaultMyTopDoctorsOption

                                                        return (
                                                            <CustomAutocomplete
                                                                options={updatedMyTopDoctorsOptions}
                                                                filterSelectedOptions={false}
                                                                sx={{ width: '100%', mb: 2 }}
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
                                                            className='natdaysfilter'
                                                            sx={{ width: '100%', mb: 2 }}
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
                                        <Box className="trends-graph show-markers" sx={{ mt: 8 }}>
                                            <Box className="fus-graph" sx={{ mb: 4 }}>
                                                {/* {dashboardData?.used_num_of_products?.length > 0 &&
                                        dashboardData?.product_categories?.length > 0 && (
                                            <ReactApexChart
                                                options={topProductsChartOptions}
                                                series={productCategory?.filteredDoctorTopProducts?.used_num_of_products || dashboardData?.used_num_of_products}
                                                type="pie"
                                                height={390}
                                            />
                                        )} */}

                                                {(
                                                    (filteredDashboardData?.used_num_of_products?.length > 0 &&
                                                        filteredDashboardData?.product_categories?.length > 0
                                                    )
                                                    ||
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
                                                                filteredDashboardData?.used_num_of_products ||
                                                                productCategory?.filteredDoctorTopProducts?.used_num_of_products ||
                                                                dashboardData?.used_num_of_products
                                                            }
                                                            type="pie"
                                                            height={390}
                                                        />
                                                    )}

                                            </Box>
                                        </Box>

                                    </Grid>
                                </Grid>

                            </CardContent>
                        </Card>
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
                                                columns={yoyDistTrendUpColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                disableColumnMenu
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
                                                    footer: () => <CustomFooter totalRecords={filteredYoyDistUpRows?.length} />,


                                                }}
                                                onPaginationModelChange={setYoyTrendUpPaginationModel}
                                                rows={filteredYoyDistUpRows}
                                                getRowId={(row) => row.distributor}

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
                                                columns={momDistTrendDownColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                disableColumnMenu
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
                                                columns={momDistTrendUpColumns}
                                                pageSizeOptions={[5, 10, 25, 50]}
                                                disableColumnMenu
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
                                    <Controller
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
                                    />
                                </Box>
                            </DialogContent>
                            <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                                <Button type='submit' variant='contained'>Save</Button>
                            </DialogActions>
                        </form>
                    </Dialog>
                </>
            )
            }

        </>
    );
}

export default index
