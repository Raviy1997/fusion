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
    InputAdornment
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { useEffect, useMemo, useState } from 'react';
import { useSpinner } from 'src/context/SpinnerContext';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomAutocomplete from 'src/@core/components/mui/autocomplete';
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar';
import { CustomFooter } from 'src/@core/layouts/utils';

import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useNationalAccountDashboards } from 'src/hooks/dashboards/nationalAccountDashb';
import { styled } from '@mui/material/styles'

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

    useEffect(() => {
        productCategory.fetchNationalAccountDashboard()
    }, [])


    useEffect(() => {
        setLoading(productCategory.loading);
    }, [productCategory.loading]);


    const strokeColor = '#b9c3cd'
    const primary = '#013047'
    const warning = '#FDB615'

    const dashboardData = productCategory?.nationalAccData || null
    const filteredDashboardData = productCategory?.filteredDoctorTopProducts || null
    const filteredSalesTrendGraphData = productCategory?.filteredMySalesTrendGraph || null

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
                width: [5, 5, 0, 0],
                curve: 'smooth'
            },
            grid: {
                borderColor: '#e7e7e7'
            },
            legend: {
                show: true,
                offsetY: 10
            },
            colors: ['#D3D3D3', primary, warning, '#026CA1', '#E6B800'],
            plotOptions: {
                bar: {
                    dataLabels: {
                        orientation: 'vertical',
                        position: 'center'
                    }
                }
            },
            markers: {
                size: 5,
                hover: {
                    size: 5
                }
            },
            dataLabels: {
                enabled: true,
                formatter: val => (val !== 0 ? `$${formatCash(val)}` : '')
            },
            xaxis: {
                categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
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
                    formatter: value => `$${formatCash(value)}`
                }
            },
            tooltip: {
                shared: false,
                x: { show: true },
                y: {
                    formatter: value => (value !== undefined ? d3.format('$,')(value) : '$0')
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
            productCategory?.filteredDoctorTopProducts?.product_categories ||
            dashboardData?.product_categories ||
            [];

        setTopProductsChartOptions(prev => ({
            ...prev,
            labels: categories,
        }));

    }, [productCategory, dashboardData]);


    const [topDoctorsOptions, settopDoctorsOptions] = useState({})
    const [topDoctorsSeries, setTopDoctorsSeries] = useState([])

    const filteredMyTopDoctors = productCategory?.filteredMyTopDoctors?.my_top_doctors || null

    const doctorSource = useMemo(
        () => filteredMyTopDoctors || dashboardData?.my_top_doctors || {},
        [filteredMyTopDoctors, dashboardData]
    )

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


    useEffect(() => {

        setBarChartState(prev => ({
            ...prev,
            series: [
                {
                    name: `${filteredSalesTrendGraphData?.previous_year - 1 || dashboardData?.previous_year - 1}`,
                    type: 'area',
                    data: filteredSalesTrendGraphData?.two_year_ago_monthly_sales || dashboardData?.two_year_ago_monthly_sales || []
                },
                {
                    name: `${filteredSalesTrendGraphData?.previous_year || dashboardData?.previous_year}`,
                    type: 'area',
                    data: filteredSalesTrendGraphData?.monthly_last_year_sales || dashboardData?.monthly_last_year_sales || []
                },
                {
                    name: `${filteredSalesTrendGraphData?.current_year || dashboardData?.current_year}`,
                    type: 'area',
                    data: filteredSalesTrendGraphData?.monthly_current_year_sales_till_Previous_month || dashboardData?.monthly_current_year_sales_till_Previous_month || []
                },
                {
                    name: `${filteredSalesTrendGraphData?.previous_year || dashboardData?.previous_year} MTD`,
                    type: 'bar',
                    data: filteredSalesTrendGraphData?.last_year_sales_MTD || dashboardData?.last_year_sales_MTD || []
                },
                {
                    name: `${filteredSalesTrendGraphData?.current_year || dashboardData?.current_year} MTD`,
                    type: 'bar',
                    data: filteredSalesTrendGraphData?.current_year_sales_MTD || dashboardData?.current_year_sales_MTD || []
                }
            ]
        }));
    }, [dashboardData, filteredSalesTrendGraphData]);

    const formatCash = (n) => {
        if (n < 1e3) return n;
        if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
        if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
        if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
        if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
    };


    const rawCategories = dashboardData?.product_categories || []
    const productCategories = rawCategories.length > 0 ? ['All', ...rawCategories] : []
    const allProductCategories = dashboardData?.all_product_categories || []

    const isDisabled = productCategories.length === 0

    const filteredViewSalesByData = productCategory?.viewSalesBy?.my_top_sales || null
    const topDoctorsSales = dashboardData?.my_top_doctors || null


    const baseDoctorAlertsData = (filteredDashboardData?.doctor_trending_alerts ?? dashboardData?.doctor_trending_alerts) || [];

    const baseYoySalesTrendDownData = (filteredDashboardData?.doctor_trending_down_data ?? dashboardData?.doctor_trending_down_data) || [];

    const baseYoySalesTrendUpData = (filteredDashboardData?.doctor_trending_up_data ?? dashboardData?.doctor_trending_up_data) || [];

    const baseMomSalesTrendDownData = (filteredDashboardData?.doctor_trending_down_data_MoM ?? dashboardData?.doctor_trending_down_data_MoM) || [];

    const baseMomSalesTrendUpData = (filteredDashboardData?.doctor_trending_up_data_MoM ?? dashboardData?.doctor_trending_up_data_MoM) || [];



    const baseYoyDistTrendDownData = (filteredDashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_down) || [];

    const baseYoyDistTrendUpData = (filteredDashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_yoy?.dist_sales_trend_up) || [];

    const baseMomDistTrendDownData = (filteredDashboardData?.dist_sales_trends_mom?.dist_sales_trend_down ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_down) || [];

    const baseMomDistTrendUpData = (filteredDashboardData?.dist_sales_trends_mom?.dist_sales_trend_up ?? dashboardData?.dist_sales_trends_mom?.dist_sales_trend_up) || [];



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

    const [doctorAlertsPaginationModel, setDoctorAlertsPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [yoyTrendDownPaginationModel, setYoyTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [yoyTrendUpPaginationModel, setYoyTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendDownPaginationModel, setMomTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendUpPaginationModel, setMomTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })

    const [doctorAlertsData, setDoctorAlertsData] = useState([]);
    const [yoyDownData, setYoyDownData] = useState([]);
    const [yoyUpData, setYoyUpData] = useState([]);
    const [momDownData, setMomDownData] = useState([]);
    const [momUpData, setMomUpData] = useState([]);

    const [yoyDownDistData, setYoyDownDistData] = useState([]);
    const [yoyUpDistData, setYoyUpDistData] = useState([]);
    const [momDownDistData, setMomDownDistData] = useState([]);
    const [momUpDistData, setMomUpDistData] = useState([]);

    useEffect(() => {
        setDoctorAlertsData(baseDoctorAlertsData)
        setYoyDownData(baseYoySalesTrendDownData);
        setYoyUpData(baseYoySalesTrendUpData);
        setMomDownData(baseMomSalesTrendDownData);
        setMomUpData(baseMomSalesTrendUpData);
    }, [dashboardData, filteredDashboardData]);


    useEffect(() => {
        setYoyDownDistData(baseYoyDistTrendDownData);
        setYoyUpDistData(baseYoyDistTrendUpData);
        setMomDownDistData(baseMomDistTrendDownData);
        setMomUpDistData(baseMomDistTrendUpData);
    }, [dashboardData, filteredDashboardData]);


    const defaultMyTopDoctorsOption = {
        npi: "0",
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
        formState: { errors }
    } = useForm({
        defaultValues: {
            myDoctors: defaultMyTopDoctorsOption
        }
    });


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
        return yoyDownDistData?.filter(row => {
            return (
                row?.npi?.toString().toLowerCase().includes(lowerSearch) ||
                row?.doctor_name?.toLowerCase().includes(lowerSearch) ||
                row?.specialty?.toLowerCase().includes(lowerSearch)
            )
        })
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


    const doctorAlertsColumns = [
        {
            flex: 0.175,
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.doctor_name} is trending down by $ {row.change} {row.cmp_label}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },

    ]

    const yoySalesTrendDownColumns = [
        {
            flex: 0.175,
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.doctor_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'lyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.last_date_range ||
                dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range ||
                '',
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
            field: 'cyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range ||
                '',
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
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.doctor_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'lyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.last_date_range ||
                dashboardData?.doc_last_selected_days_daterange_yoy?.ly_date_range ||
                '',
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
            field: 'cyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_yoy?.cy_date_range || '',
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
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.doctor_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'lmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range ||
                '',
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
            field: 'cmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range ||
                '',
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
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.doctor_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'lmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_mom?.lm_date_range ||
                '',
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
            field: 'cmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.doc_last_selected_days_daterange_mom?.cm_date_range ||
                '',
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


    // const yoyDistTrendDownColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.last_date_range ||
    //             dashboardData?.ly_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.last_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cy_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.current_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <>
    //                 <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                     {params.row.change > 0 && '-'}${params.row.change} <Icon icon="mdi:arrow-down"></Icon>
    //                 </Typography>
    //             </>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <>
    //                 <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer', alignItems: 'center' }} >
    //                     {params.row.percent}% <Icon icon="mdi:arrow-down"></Icon>
    //                 </Typography>
    //             </>
    //         )
    //     },

    // ]

    // const yoyDistTrendUpColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.last_date_range ||
    //             dashboardData?.ly_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.last_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cy_date_range || '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.current_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    // ]

    // const momDistTrendDownColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.lm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.lm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.cm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.change > 0 && '-'}${params.row.change}  <Icon icon="mdi:arrow-down"></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}%  <Icon icon="mdi:arrow-down"></Icon>
    //             </Typography>
    //         )
    //     },

    // ]

    // const momDistTrendUpColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.lm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.lm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.cm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    // ]




    // const yoySalesTrendDownColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.last_date_range ||
    //             dashboardData?.ly_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.last_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cy_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.current_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <>
    //                 <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                     {params.row.change > 0 && '-'}${params.row.change} <Icon icon="mdi:arrow-down"></Icon>
    //                 </Typography>
    //             </>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <>
    //                 <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer', alignItems: 'center' }} >
    //                     {params.row.percent}% <Icon icon="mdi:arrow-down"></Icon>
    //                 </Typography>
    //             </>
    //         )
    //     },

    // ]

    // const yoySalesTrendUpColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.last_date_range ||
    //             dashboardData?.ly_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.last_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cyDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cy_date_range || '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.current_year_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    // ]

    // const momSalesTrendDownColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.lm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.lm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.cm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.change > 0 && '-'}${params.row.change}  <Icon icon="mdi:arrow-down"></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'error.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}%  <Icon icon="mdi:arrow-down"></Icon>
    //             </Typography>
    //         )
    //     },

    // ]

    // const momSalesTrendUpColumns = [
    //     {
    //         flex: 0.175,
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.doctor_name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'lmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.lm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.lm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.175,
    //         field: 'cmDateRange',
    //         headerName:
    //             productCategory?.filteredDoctorTrend?.current_date_range ||
    //             dashboardData?.cm_date_range ||
    //             '',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             ${row.cm_month_sales}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         headerName: 'Change',
    //         field: 'change',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 ${params.row.change} <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.1,
    //         headerName: '',
    //         field: 'percentage',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'success.main', display: 'flex', gap: 1, cursor: 'pointer' }} >
    //                 {params.row.percent}% <Icon icon="mdi:arrow-up" ></Icon>
    //             </Typography>
    //         )
    //     },

    // ]


    // const handleApplyProductCategory = () => {
    //     let selectedCategories = getValues('productCategories');

    //     if (selectedCategories === 'All') {
    //         selectedCategories = allProductCategories;
    //     }

    //     productCategory.fetchFilteredProductCategoryDashboard(selectedCategories);
    // };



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
            field: 'lyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.last_date_range ||
                dashboardData?.dist_sales_trends_yoy?.ly_date_range ||
                '',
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
            field: 'cyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_yoy?.cy_date_range ||
                '',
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
            field: 'lyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.last_date_range ||
                dashboardData?.dist_sales_trends_yoy?.ly_date_range ||
                '',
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
            field: 'cyDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_yoy?.cy_date_range || '',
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
            field: 'lmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_mom?.lm_date_range ||
                '',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${row.last_month_sales}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'cmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_mom?.cm_date_range ||
                '',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${row.current_month_sales}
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

    const momDistTrendUpColumns = [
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
            field: 'lmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_mom?.lm_date_range ||
                '',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${row.last_month_sales}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.175,
            field: 'cmDateRange',
            headerName:
                productCategory?.filteredDoctorTrend?.current_date_range ||
                dashboardData?.dist_sales_trends_mom?.cm_date_range ||
                '',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                ${row.current_month_sales}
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

    const handleApplyViewSalesBy = () => {
        const selectedDoctor = getValues('myDoctors') || defaultMyTopDoctorsOption
        let finalDoctor

        if (selectedDoctor?.npi === '0') {
            finalDoctor = dashboardData?.all_physicians || []
        } else {
            finalDoctor = selectedDoctor?.npi
        }

        productCategory.fetchFilteredMyDoctor(finalDoctor)
    }




    // const options = useMemo(() => {
    //     const getValidData = () => {
    //         const sources = [
    //             {
    //                 sales: filteredViewSalesByData?.top_sales,
    //                 names: filteredViewSalesByData?.top_names
    //             },
    //             {
    //                 sales: filteredDashboardData?.my_top_doctors?.top_doctors_sales,
    //                 names: filteredDashboardData?.my_top_doctors?.top_doctor_names
    //             },
    //             {
    //                 sales: topDoctorsSales?.top_doctors_sales,
    //                 names: topDoctorsSales?.top_doctor_names
    //             }
    //         ]

    //         for (const source of sources) {
    //             if (
    //                 Array.isArray(source.sales) && source.sales.length > 0 &&
    //                 Array.isArray(source.names) && source.names.length > 0
    //             ) {
    //                 return {
    //                     salesData: source.sales,
    //                     doctorNames: source.names
    //                 }
    //             }
    //         }

    //         return { salesData: [], doctorNames: [] }
    //     }

    //     const { salesData, doctorNames } = getValidData()

    //     return {
    //         series: [
    //             {
    //                 name: 'Year-to-date',
    //                 data: salesData
    //             }
    //         ],
    //         chart: {
    //             height: 400,
    //             toolbar: { show: false },
    //             type: 'bar'
    //         },
    //         colors: [warning],
    //         plotOptions: {
    //             bar: {
    //                 horizontal: true,
    //                 dataLabels: {
    //                     position: 'top'
    //                 }
    //             }
    //         },
    //         dataLabels: {
    //             enabled: true,
    //             formatter: val => d3.format('$,')(val),
    //             offsetX: 40,
    //             style: {
    //                 fontSize: '12px',
    //                 colors: [primary]
    //             }
    //         },
    //         xaxis: {
    //             categories: doctorNames,
    //             labels: {
    //                 style: {
    //                     color: strokeColor
    //                 },
    //                 formatter: val => d3.format('$,')(val)
    //             },
    //             title: {
    //                 text: 'Sales ($)',
    //                 offsetX: 0,
    //                 offsetY: 0,
    //                 style: {
    //                     color: primary,
    //                     fontSize: '15px',
    //                     fontFamily: 'Helvetica, Arial, sans-serif',
    //                     fontWeight: 600
    //                 }
    //             }
    //         },
    //         grid: {
    //             xaxis: {
    //                 lines: {
    //                     show: true
    //                 }
    //             }
    //         },
    //         yaxis: {
    //             axisTicks: {
    //                 show: true
    //             },
    //             title: {
    //                 text: 'Doctors',
    //                 offsetX: 0,
    //                 offsetY: 0,
    //                 style: {
    //                     color: primary,
    //                     fontSize: '15px',
    //                     fontFamily: 'Helvetica, Arial, sans-serif',
    //                     fontWeight: 600
    //                 }
    //             }
    //         },
    //         tooltip: {
    //             shared: false,
    //             x: { show: true },
    //             y: {
    //                 formatter: val => d3.format('$,')(val)
    //             }
    //         }
    //     }
    // }, [topDoctorsSales, filteredViewSalesByData, filteredDashboardData])


    if (!topDoctorsSales && !filteredViewSalesByData && !filteredDashboardData) return null

    const docTrendingDownYoY = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendYoy(myDoctorsArray, days)

        if (res.messageCode === 200 && res.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setYoyDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.doctor_trending_down_data ?? baseYoySalesTrendDownData;
            setYoyDownData(rows);
        }
    }

    const docTrendingUpYoY = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendYoy(myDoctorsArray, days)

        if (res.messageCode === 200 && res.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setYoyUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.doctor_trending_up_data ?? baseYoySalesTrendUpData;
            setYoyUpData(rows);
        }

    }

    const docTrendingDownMoM = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendMom(myDoctorsArray, days)

        if (res.messageCode === 200 && res.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setMomDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.doctor_trending_down_data_MoM ?? baseMomSalesTrendDownData;
            setMomDownData(rows);

        }
    }

    const docTrendingUpMoM = async (event, field) => {
        const days = event.target.value
        field.onChange(event)
        const myDoctorsArray = dashboardData?.all_physicians || []

        const res = await productCategory.fetchFilteredDoctorTrendMom(myDoctorsArray, days)

        if (res.messageCode === 200 && res.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setMomUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.doctor_trending_up_data_MoM ?? baseMomSalesTrendUpData;
            setMomUpData(rows);

        }
    }


    const handleChangeMyTopDoctors = (days) => {
        const myDoctorsArray = dashboardData?.all_physicians || []
        const res = productCategory.fetchMyTopDoctors(myDoctorsArray, days)
    }


    const handleApplyFilteredDoctorTopProducts = () => {
        const selectedDoctor = getValues('myTopProductDoctors') || defaultMyTopDoctorsOption
        const selectedDays = getValues('myTopProductsDaysFilter')


        let finalDoctor

        if (selectedDoctor?.npi === '0') {
            finalDoctor = dashboardData?.all_physicians || []
        } else {
            finalDoctor = selectedDoctor?.npi
        }

        productCategory.fetchFilteredDoctorTopProducts(finalDoctor, selectedDays)
    }

    return (
        <>
            <Grid container spacing={1} className="general-header-title" sx={{ mb: 3 }}>
                <Grid item xs={12} sm={12} >
                    <Box className="general-header-title" sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 4 }}>
                        <Typography className="content-header-title" variant='h2' sx={{ mt: 2 }}>
                            Dashboard
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}><Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}> % </Typography><Switch /><Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}>$</Typography></Box>

                    </Box>
                </Grid>

                {/* <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end;' }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}><Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}> % </Typography><Switch /><Typography variant='body' sx={{ fontSize: 14, fontWeight: 700 }}>$</Typography></Box>
                </Grid> */}
                {/* <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end;' }}>
                    <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
                        <Grid item xs={12} sm={5} md={5} lg={4}>
                            <Controller
                                name="productCategories"
                                control={control}
                                render={({ field }) => {
                                    const handleChange = (_, newValue) => {
                                        field.onChange(newValue);
                                    };

                                    return (
                                        <CustomAutocomplete
                                            options={productCategories}
                                            value={field.value ?? null}
                                            onChange={handleChange}
                                            sx={{ mb: 2 }}
                                            getOptionLabel={(option) => option || ''}
                                            isOptionEqualToValue={(option, value) => option === value}
                                            // disableCloseOnSelect={false}
                                            renderInput={(params) => (
                                                <CustomTextField
                                                    {...params}
                                                    label="Product Categories"
                                                    error={!!errors.productCategories}
                                                    helperText={errors.productCategories?.message}
                                                />
                                            )}
                                        />
                                    );
                                }}
                            />

                        </Grid>
                        <Grid item xs={12} sm={4} md={3} lg={2}>
                            <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' disabled={isDisabled} onClick={handleApplyProductCategory}>Apply</Button>
                        </Grid>
                    </Grid>
                </Grid> */}
            </Grid>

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
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#12648d' }}> {filteredDashboardData ? filteredDashboardData?.total_sales_order : dashboardData?.total_sales_order} </Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Sales Order </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 4 }}>
                            <IconButton className='badge-light-yellow'>
                                <Icon icon='mdi:currency-usd' width={30} height={30} />
                            </IconButton>
                            <Box className="icon-content">
                                <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#FDB615' }}>  ${filteredDashboardData ? filteredDashboardData?.total_sales : dashboardData?.total_sales} </Typography>
                                <Typography variant='body' sx={{ fontSize: 16 }}> Sales </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Grid container spacing={7} sx={{ mb: 7 }} className="doctor-trends">
                <Grid item xs={12} sm={6} md={6} sx={{}} >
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

                                    <ReactApexChart
                                        options={chartOptions}
                                        series={[dashboardData?.completed_goal_percentage]}
                                        type="radialBar"
                                        height={230}
                                    />
                                    <Typography variant='body' sx={{ fontSize: 18, fontWeight: 700 }}>
                                        ${dashboardData?.target_humanize}
                                    </Typography>
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexDirection: 'column', mb: 4 }}>
                                        <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Total (MTD) </Typography>
                                        <Typography variant='div' sx={{ fontWeight: 700, fontSize: 18, color: '#28C76F' }}>${dashboardData?.cm_sales} </Typography>
                                        <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={dashboardData.price_sign === 'positive' ? "mdi:arrow-up" : "mdi:arrow-down"} color={dashboardData.price_sign === 'positive' ? "#28C76F" : "#EA5455"} width={20} height={20} /> ${dashboardData?.diff_current_and_lastMonth_so_price} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography></Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexDirection: 'column', mb: 4 }}>
                                        <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}>Order (MTD) </Typography>
                                        <Typography variant='div' sx={{ fontWeight: 700, fontSize: 18, color: '#FDB615' }}>{dashboardData?.cm_sales_order} </Typography>
                                        <Typography variant='div' sx={{ display: 'flex', gap: 2, fontSize: 16, fontWeight: 700 }}><Icon icon={dashboardData.sign === 'positive' ? "mdi:arrow-up" : "mdi:arrow-down"} color={dashboardData.sign === 'positive' ? "#28C76F" : "#EA5455"} width={20} height={20} /> {dashboardData?.diff_current_and_last_month_so} <Typography variant='div' sx={{ fontWeight: 500 }}>From last month </Typography></Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={6} sx={{}} >
                    <Card sx={{ padding: 0, width: 'auto' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 4 }}>
                                <Typography variant='h4' sx={{ display: 'flex', gap: 2, fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Alerts
                                </Typography>
                                <Typography variant='body' sx={{ display: 'flex', gap: 2, fontSize: 16 }}>From last 30 days
                                </Typography>
                            </Box>

                            <Box className='cus-tabel-data alerts-data'>
                                <DataGrid
                                    autoHeight
                                    columns={doctorAlertsColumns}
                                    pageSizeOptions={[5, 10, 25, 50]}
                                    paginationModel={doctorAlertsPaginationModel}
                                    slots={{
                                        toolbar: QuickSearchToolbar,
                                        noRowsOverlay: () => (
                                            <Box
                                                className='alerts-list'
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
                                        footer: () => <CustomFooter totalRecords={filteredDoctorAlertsRows?.length} />,


                                    }}
                                    onPaginationModelChange={setDoctorAlertsPaginationModel}
                                    rows={filteredDoctorAlertsRows}
                                    getRowId={(row) => row.doctor_name}

                                    slotProps={{
                                        baseButton: {
                                            variant: 'outlined'
                                        },
                                        toolbar: {
                                            value: searchTextDoctorAlerts,
                                            clearSearch: () => handleSearchDoctorAlerts(''),
                                            onChange: event => handleSearchDoctorAlerts(event.target.value)
                                        }
                                    }}

                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card sx={{ padding: 0, width: 'auto', mb: 7 }}>
                <CardContent>
                    <Grid container spacing={0}>
                        <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>My Top Doctors</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={7} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} className="dropdown-list">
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
                                {/* <Grid item xs={12} sm={3} md={3} lg={3}>
                                    <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyViewSalesBy}> Apply</Button>
                                </Grid> */}
                            </Grid>
                        </Grid>
                        <Grid item xs={12} md={12} >
                            <Box className='doctorTrendsGraph' sx={{ px: 2, py: 2 }}>
                                <ReactApexChart options={topDoctorsOptions} series={topDoctorsSeries} type="bar" height={400} />
                                {/* <Typography variant='div' sx={{ fontSize: 16 }}>Doctor Sales Trends Graph Bar</Typography> */}
                            </Box>

                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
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

            <Card sx={{ padding: 0, minHeight: 120, mb: 5 }}>
                <CardContent>
                    <Grid container spacing={0}>
                        <Grid item xs={12} sm={5} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography variant='h4' sx={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Sales Trend Graph</Typography>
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
                            <Box className="trends-graph" sx={{ mt: 8 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{dashboardData?.previous_year} YTD</small> <span className='text-org'>${filteredSalesTrendGraphData ? filteredSalesTrendGraphData?.total_sales_price_last_year_YTD : dashboardData?.total_sales_price_last_year_YTD}</span></Typography>
                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{dashboardData?.current_year} YTD</small>${filteredSalesTrendGraphData ? filteredSalesTrendGraphData?.total_sales_price_this_year : dashboardData?.total_sales_price_this_year}</Typography>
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
                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{Number(dashboardData?.previous_year) - 1} Total</small>${filteredDashboardData ? filteredDashboardData?.two_year_ago_total_sales : dashboardData?.two_year_ago_total_sales}</Typography>
                                    <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{dashboardData?.previous_year} Total</small>${filteredDashboardData ? filteredDashboardData?.total_sales_price_last_year : dashboardData?.total_sales_price_last_year}</Typography>

                                </Box>

                            </Box>

                        </Grid>
                    </Grid>

                </CardContent>
            </Card>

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
                            <Box className="trends-graph" sx={{ mt: 8 }}>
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
                                    columns={yoyDistTrendDownColumns}
                                    pageSizeOptions={[5, 10, 25, 50]}
                                    paginationModel={yoyTrendDownPaginationModel}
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
                                    columns={yoyDistTrendUpColumns}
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
                                    columns={momDistTrendDownColumns}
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
                                    columns={momDistTrendUpColumns}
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
                <DialogContent>
                    <Box className='unitPrice'>
                        <CustomTextField
                            id="unit-price"
                            fullWidth
                            label="Target"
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
                    </Box>
                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleOpenSetGoalModal} variant='contained'>Save</Button>
                </DialogActions>
            </Dialog>

        </>
    );
}

export default index