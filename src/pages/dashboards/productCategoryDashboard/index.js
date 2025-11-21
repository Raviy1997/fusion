import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon, Switch, Grid,
    ListItemText,
    Chip
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { useProductCategoryDashboards } from 'src/hooks/dashboards/productCategoryDashbords';
import { useEffect, useMemo, useState } from 'react';
import { useSpinner } from 'src/context/SpinnerContext';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomAutocomplete from 'src/@core/components/mui/autocomplete';
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar';
import { CustomFooter } from 'src/@core/layouts/utils';

import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useDashboardLoading } from 'src/context/DashboardLoadingContext';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })



const index = () => {
    const productCategory = useProductCategoryDashboards()
    const { setLoading } = useSpinner()
    const { dashboardLoading, setDashboardLoading } = useDashboardLoading();

    useEffect(() => {
        productCategory.fetchProductCategoryDashboard()
    }, [])

    useEffect(() => {
        const isLoading =
            productCategory.loading

        setDashboardLoading(isLoading);
    }, [productCategory.loading]);

    // useEffect(() => {
    //     setLoading(productCategory.loading);
    // }, [productCategory.loading]);


    const dashboardData = productCategory?.productCategoryDashboards || null
    const filteredDashboardData = productCategory?.filteredProductCategoryDashboards || null
    const rawCategories = dashboardData?.product_categories || []
    const productCategories = rawCategories.length > 0 ? ['All', ...rawCategories] : []
    const allProductCategories = dashboardData?.all_product_categories || []

    const isDisabled = productCategories.length === 0

    const filteredViewSalesByData = productCategory?.viewSalesBy?.my_top_sales || null
    const topDoctorsSales = dashboardData?.my_top_doctors || null

    const accessDashboard = dashboardData?.has_product_category

    const baseYoySalesTrendDownData = (filteredDashboardData?.yoy_sales_trend_down ?? dashboardData?.yoy_sales_trend_down) || [];
    const isDoctorTrendingYoyDownAvailable = productCategory?.filteredDoctorTrend?.sales_trend_down?.length > 0;
    const finalYoySalesTrendDownRows = isDoctorTrendingYoyDownAvailable
        ? productCategory?.filteredDoctorTrend?.sales_trend_down
        : baseYoySalesTrendDownData;


    const baseYoySalesTrendUpData = (filteredDashboardData?.yoy_sales_trend_up ?? dashboardData?.yoy_sales_trend_up) || [];
    const isDoctorTrendingYoyUpAvailable = productCategory?.filteredDoctorTrend?.sales_trend_up?.length > 0;
    const finalYoySalesTrendUpRows = isDoctorTrendingYoyUpAvailable
        ? productCategory?.filteredDoctorTrend?.sales_trend_up
        : baseYoySalesTrendUpData;



    const baseMomSalesTrendDownData = (filteredDashboardData?.mom_sales_trend_down ?? dashboardData?.mom_sales_trend_down) || [];
    const isDoctorTrendingMomDownAvailable = productCategory?.filteredDoctorTrend?.sales_trend_down?.length > 0;
    const finalMomSalesTrendDownRows = isDoctorTrendingMomDownAvailable
        ? productCategory?.filteredDoctorTrend?.sales_trend_down
        : baseMomSalesTrendDownData;


    const baseMomSalesTrendUpData = (filteredDashboardData?.mom_sales_trend_up ?? dashboardData?.mom_sales_trend_up) || [];
    const isDoctorTrendingMomUpAvailable = productCategory?.filteredDoctorTrend?.sales_trend_up?.length > 0;
    const finalMomSalesTrendUpRows = isDoctorTrendingMomUpAvailable
        ? productCategory?.filteredDoctorTrend?.sales_trend_up
        : baseMomSalesTrendUpData;


    const viewSalesOptions = [
        { value: 'Doctors', label: 'Doctors' },
        { value: 'Distributors', label: 'Distributors' },
        { value: 'Facilities', label: 'Facilities' }
    ]

    const [searchTextYoyDown, setSearchTextYoyDown] = useState('')
    const [searchTextYoyUp, setSearchTextYoyUp] = useState('')
    const [searchTextMomDown, setSearchTextMomDown] = useState('')
    const [searchTextMomUp, setSearchTextMomUp] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [yoyTrendDownPaginationModel, setYoyTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [yoyTrendUpPaginationModel, setYoyTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendDownPaginationModel, setMomTrendDownPaginationModel] = useState({ page: 0, pageSize: 5 })
    const [momTrendUpPaginationModel, setMomTrendUpPaginationModel] = useState({ page: 0, pageSize: 5 })

    const [yoyDownData, setYoyDownData] = useState([]);
    const [yoyUpData, setYoyUpData] = useState([]);
    const [momDownData, setMomDownData] = useState([]);
    const [momUpData, setMomUpData] = useState([]);

    useEffect(() => {
        setYoyDownData(baseYoySalesTrendDownData);
        setYoyUpData(baseYoySalesTrendUpData);
        setMomDownData(baseMomSalesTrendDownData);
        setMomUpData(baseMomSalesTrendUpData);
    }, [dashboardData, filteredDashboardData]);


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
            productCategories: 'All'
        }
    });

    // const filteredYoyDownRows = searchText
    //     ? finalYoySalesTrendDownRows?.filter(row =>
    //         Object.values(row).some(value =>
    //             String(value).toLowerCase().includes(searchText.toLowerCase())
    //         )
    //     )
    //     : finalYoySalesTrendDownRows;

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
        if (!searchTextYoyDown) return yoyDownData;

        const lowerSearch = searchTextYoyDown.toLowerCase();
        return yoyDownData?.filter(row =>
            Object.values(row).some(value =>
                String(value).toLowerCase().includes(lowerSearch)
            )
        );
    }, [searchTextYoyDown, yoyDownData]);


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
                dashboardData?.ly_date_range ||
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
                dashboardData?.cy_date_range ||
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
                dashboardData?.ly_date_range ||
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
                dashboardData?.cy_date_range || '',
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
                dashboardData?.lm_date_range ||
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
                dashboardData?.cm_date_range ||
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
                dashboardData?.lm_date_range ||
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
                dashboardData?.cm_date_range ||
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


    const handleApplyProductCategory = () => {
        let selectedCategories = getValues('productCategories');

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        productCategory.fetchFilteredProductCategoryDashboard(selectedCategories);
    };


    const handleApplyViewSalesBy = () => {
        let selectedCategories = getValues('productCategories')
        const selectedViewSalesBy = getValues('ViewSales')

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        productCategory.fetchFilteredViewSalesBy(selectedCategories, selectedViewSalesBy)

    }


    const strokeColor = '#b9c3cd'
    const primary = '#013047'
    const warning = '#FDB615'

    const options = useMemo(() => {
        const getValidData = () => {
            const sources = [
                {
                    sales: filteredViewSalesByData?.top_sales,
                    names: filteredViewSalesByData?.top_names
                },
                {
                    sales: filteredDashboardData?.my_top_doctors?.top_doctors_sales,
                    names: filteredDashboardData?.my_top_doctors?.top_doctor_names
                },
                {
                    sales: topDoctorsSales?.top_doctors_sales,
                    names: topDoctorsSales?.top_doctor_names
                }
            ]

            for (const source of sources) {
                if (
                    Array.isArray(source.sales) && source.sales.length > 0 &&
                    Array.isArray(source.names) && source.names.length > 0
                ) {
                    return {
                        salesData: source.sales,
                        doctorNames: source.names
                    }
                }
            }

            return { salesData: [], doctorNames: [] }
        }

        const { salesData, doctorNames } = getValidData()

        return {
            series: [
                {
                    name: 'Year-to-date',
                    data: salesData
                }
            ],
            chart: {
                height: 400,
                toolbar: { show: false },
                type: 'bar'
            },
            colors: [warning],
            plotOptions: {
                bar: {
                    horizontal: true,
                    dataLabels: {
                        position: 'top'
                    }
                }
            },
            dataLabels: {
                enabled: true,
                formatter: val => d3.format('$,')(val),
                offsetX: 40,
                style: {
                    fontSize: '12px',
                    colors: [primary]
                }
            },
            xaxis: {
                categories: doctorNames,
                labels: {
                    style: {
                        color: strokeColor
                    },
                    formatter: val => d3.format('$,')(val)
                },
                title: {
                    text: 'Sales ($)',
                    offsetX: 0,
                    offsetY: 0,
                    style: {
                        color: primary,
                        fontSize: '15px',
                        fontFamily: 'Helvetica, Arial, sans-serif',
                        fontWeight: 600
                    }
                }
            },
            grid: {
                xaxis: {
                    lines: {
                        show: true
                    }
                }
            },
            yaxis: {
                axisTicks: {
                    show: true
                },
                title: {
                    text: 'Doctors',
                    offsetX: 0,
                    offsetY: 0,
                    style: {
                        color: primary,
                        fontSize: '15px',
                        fontFamily: 'Helvetica, Arial, sans-serif',
                        fontWeight: 600
                    }
                }
            },
            tooltip: {
                shared: false,
                x: { show: true },
                y: {
                    formatter: val => d3.format('$,')(val)
                }
            }
        }
    }, [topDoctorsSales, filteredViewSalesByData, filteredDashboardData])


    if (!topDoctorsSales && !filteredViewSalesByData && !filteredDashboardData) return null

    const docTrendingDownYoY = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'yoy_down', days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setYoyDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.sales_trend_down ?? baseYoySalesTrendDownData;
            setYoyDownData(rows);
        }
    }

    const docTrendingUpYoY = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'yoy_up', days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setYoyUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.sales_trend_up ?? baseYoySalesTrendDownData;
            setYoyUpData(rows);
        }

    }

    const docTrendingDownMoM = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'mom_down', days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
            // setMomDownData(res?.data?.sales_trend_down);
            const rows = res?.data?.sales_trend_down ?? baseYoySalesTrendDownData;
            setMomDownData(rows);

        }
    }

    const docTrendingUpMoM = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }

        const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'mom_up', days)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
            // setMomUpData(res?.data?.sales_trend_up);
            const rows = res?.data?.sales_trend_up ?? baseYoySalesTrendDownData;
            setMomUpData(rows);

        }
    }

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
                                    Product Category Dashboard
                                </Typography>
                                <Typography variant='div' sx={{ mb: 1.5, fontSize: '28px', fontWeight: 600, width: '100%', display: 'block' }}>
                                    No Category Assigned
                                </Typography>
                                <Typography sx={{ color: 'text.secondary', fontSize: '20px', width: '100%', display: 'block' }}>
                                    You currently don't have any category assigned. Please contact support or your administrator.
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            ) : (
                <>
                    <Grid container spacing={1} className="general-header-title" sx={{ mb: 3 }}>
                        <Grid item xs={12} sm={6} >
                            <Box className="general-header-title">
                                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                                    Product Category Dashboard
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end;' }}>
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
                        </Grid>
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
                                        <Typography variant='div' sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, display: 'block', lineHeight: 1.1, color: '#12648d' }}> ${filteredDashboardData ? filteredDashboardData?.total_sales_order : dashboardData?.total_sales_order} </Typography>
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
                                        <Grid item xs={12} sm={5} md={5} lg={4}>
                                            <Controller
                                                name="ViewSales"
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="View Sales By"
                                                        sx={{ mb: 2 }}
                                                        value={field.value ?? 'Doctors'}
                                                        onChange={(e) => field.onChange(e.target.value)}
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
                                        <Grid item xs={12} sm={4} md={3} lg={2}>
                                            <Button sx={{ display: 'block', width: '100%', minWidth: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyViewSalesBy}> Apply</Button>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                <Grid item xs={12} md={12} >
                                    <Box className='doctorTrendsGraph' sx={{ px: 2, py: 2 }}>
                                        <ReactApexChart options={options} series={options.series} type="bar" height={400} />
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
                                            name="daysFilterDown"
                                            control={control}
                                            defaultValue="30"
                                            render={({ field }) => (
                                                <CustomTextField
                                                    {...field}
                                                    select
                                                    label="Days"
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
                                                    label="Days"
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
                                                    label="Days"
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
                                                    label="Days"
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
                </>
            )}
        </>
    );
}

export default index