import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon, Switch, Grid,
    ListItemText,
    Chip,
    useTheme,
    useMediaQuery
} from '@mui/material';
import CustomTextField from 'src/@core/components/mui/text-field';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { useProductCategoryDashboards } from 'src/hooks/dashboards/productCategoryDashbords';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSpinner } from 'src/context/SpinnerContext';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import CustomAutocomplete from 'src/@core/components/mui/autocomplete';
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar';
import { CustomFooter } from 'src/@core/layouts/utils';

import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useDashboardLoading } from 'src/context/DashboardLoadingContext';
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })



const index = () => {
    const productCategory = useProductCategoryDashboards()
    const { setLoading } = useSpinner()
    const permissions = useWidgetPermissions()
    const { dashboardLoading, setDashboardLoading } = useDashboardLoading();
    const [yoyDownLoading, setYoyDownLoading] = useState(false)
    const [yoyUpLoading, setYoyUpLoading] = useState(false)
    const [momDownLoading, setMomDownLoading] = useState(false)
    const [momUpLoading, setMomUpLoading] = useState(false)
    useEffect(() => {
        productCategory.fetchProductCategoryDashboard()
    }, [])

    // useEffect(() => {
    //     const isLoading =
    //         productCategory.loading

    //     setDashboardLoading(isLoading);
    // }, [productCategory.loading]);
    useEffect(() => {
        const isLoading = productCategory.loading

        setDashboardLoading(
            !(yoyDownLoading || yoyUpLoading || momDownLoading || momUpLoading) &&
            productCategory.loading
        )

    }, [productCategory.loading, yoyDownLoading,
        yoyUpLoading,
        momDownLoading,
        momUpLoading]);

    const widgetPermissions = permissions?.widgetPermissions || []
    const isThisYearToDatePermission = widgetPermissions?.some(
        item => item.widgetID === 26 && item.isActive === 1
    );

    const isMyTop10Permission = widgetPermissions?.some(
        item => item.widgetID === 27 && item.isActive === 1
    );

    const isDoctorsTrendingChartsPermission = widgetPermissions?.some(
        item => item.widgetID === 28 && item.isActive === 1
    );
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
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            productCategories: 'All'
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
                labels: { maxWidth: 300, style: { colors: '#666', fontSize: '13px', fontWeight: 500 } }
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

    const [yoyDownHeaders, setYoyDownHeaders] = useState({ ly: '', cy: '' })
    const [yoyUpHeaders, setYoyUpHeaders] = useState({ ly: '', cy: '' })

    const [momDownHeaders, setMomDownHeaders] = useState({ lm: '', cm: '' })
    const [momUpHeaders, setMomUpHeaders] = useState({ lm: '', cm: '' })

    useEffect(() => {
        setYoyDownHeaders({
            ly: filteredDashboardData?.ly_date_range || dashboardData?.ly_date_range || '',
            cy: filteredDashboardData?.cy_date_range || dashboardData?.cy_date_range || ''
        })

        setYoyUpHeaders({
            ly: filteredDashboardData?.ly_date_range || dashboardData?.ly_date_range || '',
            cy: filteredDashboardData?.cy_date_range || dashboardData?.cy_date_range || ''
        })

        setMomDownHeaders({
            lm: filteredDashboardData?.lm_date_range || dashboardData?.lm_date_range || '',
            cm: filteredDashboardData?.cm_date_range || dashboardData?.cm_date_range || ''
        })

        setMomUpHeaders({
            lm: filteredDashboardData?.lm_date_range || dashboardData?.lm_date_range || '',
            cm: filteredDashboardData?.cm_date_range || dashboardData?.cm_date_range || ''
        })
    }, [dashboardData, filteredDashboardData])

    const yoySalesTrendDownColumns = [
        {
            flex: 0.175,
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
            field: 'last_year_sales',
            headerName: yoyDownHeaders.ly || 'Loading...',
            type: 'number',
            align: 'left',
            headerAlign: 'left',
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
            headerName: yoyDownHeaders.cy || 'Loading...',
            type: 'number',
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
            field: 'lm_month_sales',
            type: 'number',
            align: 'left',
            headerAlign: 'left',
            headerName: momDownHeaders.lm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.lm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.175,
            align: 'left',
            headerAlign: 'left',
            field: 'cm_month_sales',
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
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
            align: 'left',
            headerAlign: 'left',
            field: 'lm_month_sales',
            type: 'number',
            align: 'left',
            headerAlign: 'left',
            headerName: momUpHeaders.lm || 'Loading...',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    ${Number(params.row.lm_month_sales).toLocaleString()}
                </Typography>
            )
        },
        {
            flex: 0.175,
            align: 'left',
            headerAlign: 'left',
            field: 'cm_month_sales',
            type: 'number',
            align: 'left',
            headerAlign: 'left',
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
        try {
            setYoyDownLoading(true)
            const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'yoy_down', days)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
                // setYoyDownData(res?.data?.sales_trend_down);
                const rows = res?.data?.sales_trend_down ?? baseYoySalesTrendDownData;
                setYoyDownData(rows);
            }
        } finally {
            setYoyDownLoading(false)
        }
    }

    const docTrendingUpYoY = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }
        try {
            setYoyUpLoading(true)
            const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'yoy_up', days)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
                // setYoyUpData(res?.data?.sales_trend_up);
                const rows = res?.data?.sales_trend_up ?? baseYoySalesTrendDownData;
                setYoyUpData(rows);
            }
        } finally {
            setYoyUpLoading(false)
        }
    }

    const docTrendingDownMoM = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }
        try {
            setMomDownLoading(true)
            const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'mom_down', days)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                const newData = productCategory?.filteredDoctorTrend?.sales_trend_down ?? [];
                // setMomDownData(res?.data?.sales_trend_down);
                const rows = res?.data?.sales_trend_down ?? baseYoySalesTrendDownData;
                setMomDownData(rows);

            }
        } finally {
            setMomDownLoading(false)
        }
    }

    const docTrendingUpMoM = async (event, field) => {
        let selectedCategories = getValues('productCategories')
        const days = event.target.value
        field.onChange(event)

        if (selectedCategories === 'All') {
            selectedCategories = allProductCategories;
        }
        try {
            setMomUpLoading(true)
            const res = await productCategory.fetchFilteredDoctorTrend(selectedCategories, 'mom_up', days)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                const newData = productCategory?.filteredDoctorTrend?.sales_trend_up ?? [];
                // setMomUpData(res?.data?.sales_trend_up);
                const rows = res?.data?.sales_trend_up ?? baseYoySalesTrendDownData;
                setMomUpData(rows);

            }
        } finally {
            setMomUpLoading(false)
        }

    }

    const handleApplyTopDoc = () => {
        setAppliedFilters({
            view,
            entity: selectedEntity,
            dateRange,
        });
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
                        {(isThisYearToDatePermission || isMyTop10Permission || isDoctorsTrendingChartsPermission) &&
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
                        }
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
                    }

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
                                </Grid> */}
                                    <Grid item xs={12} md={12} >
                                        <Box className='doctorTrendsGraph show-markers' sx={{
                                            px: 2, py: 2, width: '100%', overflowX: isMobile ? 'auto' : 'hidden', overflowY: isMobile ? 'hidden' : 'hidden',
                                        }}>
                                            {/* <ReactApexChart options={options} series={options.series} type="bar" height={400} /> */}
                                            <Box
                                                sx={{
                                                    minWidth: isMobile ? 700 : '100%',
                                                }}
                                            >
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
                                                    height={isMobile ? 520 : 450}
                                                />
                                            </Box>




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
                                                name="daysFilterDown"
                                                control={control}
                                                defaultValue="30"
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        {...field}
                                                        select
                                                        label="Days"
                                                        size="small"
                                                        sx={{
                                                            '& .MuiInputBase-input': {
                                                                width: '56px'
                                                            }
                                                        }}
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
                                                loading={yoyDownLoading}
                                                autoHeight
                                                sx={{
                                                    '& .MuiTablePagination-select': {
                                                        minWidth: '0rem !important',
                                                        minHeight: '0rem !important'
                                                    }
                                                }}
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
                                                        label="Days"
                                                        sx={{
                                                            '& .MuiInputBase-input': {
                                                                width: '56px'
                                                            }
                                                        }}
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
                                                loading={yoyUpLoading}
                                                autoHeight
                                                sx={{
                                                    '& .MuiTablePagination-select': {
                                                        minWidth: '0rem !important',
                                                        minHeight: '0rem !important'
                                                    }
                                                }}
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
                                                        label="Days"
                                                        sx={{
                                                            '& .MuiInputBase-input': {
                                                                width: '56px'
                                                            }
                                                        }}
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
                                                loading={momDownLoading}
                                                autoHeight
                                                sx={{
                                                    '& .MuiTablePagination-select': {
                                                        minWidth: '0rem !important',
                                                        minHeight: '0rem !important'
                                                    }
                                                }}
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
                                                        label="Days"
                                                        size="small"
                                                        sx={{
                                                            '& .MuiInputBase-input': {
                                                                width: '56px'
                                                            }
                                                        }}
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
                                                loading={momUpLoading}
                                                autoHeight
                                                sx={{
                                                    '& .MuiTablePagination-select': {
                                                        minWidth: '0rem !important',
                                                        minHeight: '0rem !important'
                                                    }
                                                }}
                                                columns={momSalesTrendUpColumns}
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
                </>
            )
            }
        </>
    );
}
export default index
