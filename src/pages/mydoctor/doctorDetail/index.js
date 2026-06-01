import React, { useEffect, useMemo, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, FormLabel, IconButton, InputAdornment, Switch, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox,
    MenuItem,
    LinearProgress,
    FormControl,
    InputLabel,
    Select,
    TablePagination,
    CircularProgress
} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import dynamic from 'next/dynamic'
import * as d3 from "d3";
import { useRouter } from 'next/router'
import { useMyDoctors } from 'src/hooks/myTeam/myDoctors'
import { useSpinner } from 'src/context/SpinnerContext'
import { DataGrid } from '@mui/x-data-grid'
import { useDispatch, useSelector } from 'react-redux'
import Link from 'next/link'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { CustomFooter } from 'src/@core/layouts/utils'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { MaterialReactTable } from 'material-react-table'


const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })


const doctorDetails = () => {

    const myDoctors = useMyDoctors()
    const { setLoading } = useSpinner()
    const router = useRouter();
    const [pageLoading, setPageLoading] = useState(false)

    // useEffect(() => {
    //     setLoading(myDoctors.loading);
    // }, [myDoctors.loading]);
    useEffect(() => {
        setPageLoading(myDoctors.loading);
    }, [myDoctors.loading]);

    const [myDoctor, setMyDoctor] = useState(null);
    const [doctorNpi, setDoctorNpi] = useState(null)
    const [communicationType, setCommunicationType] = useState('');
    const [notes, setNotes] = useState('');
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const fusionCases = myDoctor?.fusion_procedure_cases || []
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [sorting, setSorting] = useState([]);

    const productFamilies = myDoctor?.product_families || [];
    const defaultProductOption = "All Products";
    const productCategoryOptions = [
        defaultProductOption,
        ...productFamilies,
    ];
    const filteredSales = myDoctors?.filteredSales || null;
    const filteredTopProducts = myDoctors?.filteredTopProducts || null;

    const columns = [
        {
            accessorKey: 'procedure_group',
            header: 'Procedure',
            size: 280,
            enableSorting: true,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2">
                        {row.original.procedure_group}
                    </Typography>
                </Box>
            ),
        },
        // {
        //     flex: 0.15,
        //     field: 'fusionCases',
        //     minWidth: 100,
        //     headerName: 'Fusion Cases',
        //     renderCell: ({ row }) => {
        //         return (
        //             <Box sx={{ display: 'flex', alignItems: 'center' }}>
        //                 <Typography >
        //                     {row?.fusion_case}
        //                 </Typography>
        //             </Box>
        //         )
        //     }
        // },
        // {
        //     flex: 0.15,
        //     minWidth: 100,
        //     headerName: 'Total Cases',
        //     field: 'totalCases',
        //     renderCell: ({ row }) => {
        //         return (
        //             <Typography >
        //                 {row?.total_case}
        //             </Typography>
        //         )
        //     }
        // },
        // {
        //     flex: 0.15,
        //     minWidth: 120,
        //     field: 'fusionUsage',
        //     headerName: '% Fusion Usage	',
        //     renderCell: ({ row }) => {
        //         return (
        //             <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        //                 <LinearProgress
        //                     color='primary'
        //                     value={row?.fusion_usages}
        //                     variant='determinate'
        //                     sx={{
        //                         mr: 3,
        //                         height: 8,
        //                         width: '100%',
        //                         borderRadius: 8,
        //                         backgroundColor: 'background.default',
        //                         '& .MuiLinearProgress-bar': {
        //                             borderRadius: 8
        //                         }
        //                     }}
        //                 />
        //                 <Typography sx={{ color: 'text.secondary' }}>{`${row?.fusion_usages}%`}</Typography>
        //             </Box>
        //         )
        //     }
        // },
        {
            accessorKey: 'opportunity_value',
            header: 'Opportunity Value',
            size: 300,
            enableSorting: true,
            sortingFn: 'basic',
            Cell: ({ row }) => (
                <Typography sx={{ color: '#F44336' }}>
                    {row.original.opportunity_value}
                </Typography>
            ),
        },
    ];

    const strokeColor = '#b9c3cd'
    const primary = '#013047'
    const warning = '#FDB615'
    const labelColor = '#e7e7e7'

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
                borderColor: labelColor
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

    // useEffect(() => {
    //     setLoading(myDoctors.loading);
    // }, [myDoctors.loading]);

    useEffect(() => {
        if (myDoctor?.doctor_note_menu_list?.length) {
            setCommunicationType(myDoctor?.doctor_note_menu_list[0]?.menuID);
        }
    }, [myDoctor]);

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
            productCategory: defaultProductOption
        }
    });
    useEffect(() => {
        let isMounted = true;

        const fetchDoctor = async () => {
            if (!router.isReady) return;

            const rawId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
            let npi = null;
            if (rawId) {
                try {
                    const decoded = typeof window !== 'undefined' && typeof window.atob === 'function'
                        ? window.atob(rawId)
                        : Buffer.from(rawId, 'base64').toString('ascii');
                    npi = /^\d+$/.test(decoded) ? decoded : rawId;
                } catch {
                    npi = rawId;
                }
            }
            if (!npi) {
                npi = localStorage.getItem('myDoctorNpi');
            }
            if (!npi) {
                router.replace('/my-doctors');
                return;
            }
            setDoctorNpi(npi);
            localStorage.setItem('myDoctorNpi', npi);

            const res = await myDoctors.fetchFilteredDoctorDetails(npi);
            if (isMounted) {
                if (res?.data) {
                    setMyDoctor(res.data);
                } else {
                    router.replace('/my-doctors');
                }
            }
        };

        fetchDoctor();

        return () => {
            isMounted = false;
        };
    }, [router.isReady, router.query.id]);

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
            filteredTopProducts?.product_categories ||
            myDoctor?.product_categories ||
            [];

        setTopProductsChartOptions(prev => ({
            ...prev,
            labels: categories,
        }));

    }, [filteredTopProducts, myDoctor]);


    useEffect(() => {
        const source = filteredSales ?? myDoctor;
        if (!source) return;

        const {
            two_year_ago_monthly_sales = [],
            sales_trends,
            monthly_current_year_sales_till_Previous_month = [],
            last_year_sales_MTD = [],
            current_year_sales_MTD = [],
            previous_year,
            current_year,
        } = source;

        setBarChartState(prev => ({
            ...prev,
            series: [
                {
                    name: `${Number(previous_year) - 1}`,
                    type: 'area',
                    data: Array.isArray(two_year_ago_monthly_sales) ? two_year_ago_monthly_sales : [],
                },
                {
                    name: previous_year,
                    type: 'area',
                    data: sales_trends?.monthly_last_year_sales || [],
                },
                {
                    name: current_year,
                    type: 'area',
                    data: monthly_current_year_sales_till_Previous_month || [],
                },
                {
                    name: `${previous_year} MTD`,
                    type: 'bar',
                    data: last_year_sales_MTD || [],
                },
                {
                    name: `${current_year} MTD`,
                    type: 'bar',
                    data: current_year_sales_MTD || [],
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
    }, [filteredSales, myDoctor]);


    const formatCash = (n) => {
        if (n < 1e3) return n;
        if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
        if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
        if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
        if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
    };

    const parseCurrency = (value) => {
        if (!value) return 0;
        return Number(
            String(value)
                .replace(/[^0-9.-]+/g, '')
        );
    };

    const memoizedColumns = useMemo(() => columns || [], [columns]);

    const memoizedData = useMemo(
        () => (Array.isArray(fusionCases) ? fusionCases : []),
        [fusionCases]
    );

    const [globalFilter, setGlobalFilter] = useState('');
    const filteredData = useMemo(() => {
        if (!globalFilter) return memoizedData;
        const lowercasedFilter = globalFilter.toLowerCase();

        return memoizedData.filter((row) =>
            Object.values(row).some(
                (value) =>
                    value &&
                    value.toString().toLowerCase().includes(lowercasedFilter)
            )
        );
    }, [memoizedData, globalFilter]);

    const sortedData = useMemo(() => {
        const data = [...filteredData];
        if (!data.length) return [];

        if (!sorting.length) {
            return data;
        }

        const { id, desc } = sorting[0];

        const column = memoizedColumns.find(
            col => (col.id ?? col.accessorKey) === id
        );

        if (!column) return data;

        return data.sort((a, b) => {
            let aVal = column.accessorFn
                ? column.accessorFn(a)
                : a[column.accessorKey];

            let bVal = column.accessorFn
                ? column.accessorFn(b)
                : b[column.accessorKey];

            if (id === 'opportunity_value') {
                const aNum = parseCurrency(aVal);
                const bNum = parseCurrency(bVal);
                return desc ? bNum - aNum : aNum - bNum;
            }

            aVal = String(aVal ?? '').toLowerCase().trim();
            bVal = String(bVal ?? '').toLowerCase().trim();

            return desc
                ? bVal.localeCompare(aVal)
                : aVal.localeCompare(bVal);
        });
    }, [filteredData, sorting, memoizedColumns]);



    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        const end = start + pagination.pageSize;
        return sortedData.slice(start, end);
    }, [sortedData, pagination]);

    const pageCount = Math.ceil(filteredData.length / pagination.pageSize);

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

    if (!myDoctor && pageLoading) {
        return (
            <Box className="ModuleloaderV2">
                <CircularProgress color="warning" />
            </Box>
        );
    }

    const handleSaveNotes = async (e) => {
        e.preventDefault();
        const res = await myDoctors.createNotes(doctorNpi, communicationType, notes)
        if (res.messageCode === 200 && res?.messageType === 'success') {
            const updatedRes = await myDoctors.fetchFilteredDoctorDetails(doctorNpi);
            if (updatedRes?.data) {
                setMyDoctor(updatedRes?.data);
                const firstMenuID = updatedRes.data?.doctor_note_menu_list?.[0]?.menuID ?? '';
                setCommunicationType(firstMenuID);
                setNotes('')
            }
        }
    }


    // const handleSearch = (value) => {
    //     setSearchText(value);

    //     if (!value.trim()) {
    //         setFilteredData(fusionCases);
    //         return;
    //     }

    //     const lowercasedValue = value.toLowerCase();

    //     const filtered = fusionCases.filter(order => {
    //         const {
    //             procedure_group,
    //             fusion_case,
    //             total_case,
    //             fusion_usages,
    //             remaining_opp_value
    //         } = order;

    //         return (
    //             procedure_group?.toString().toLowerCase().includes(lowercasedValue) ||
    //             fusion_case?.toString().toLowerCase().includes(lowercasedValue) ||
    //             total_case?.toString().toLowerCase().includes(lowercasedValue) ||
    //             fusion_usages?.toString().toLowerCase().includes(lowercasedValue) ||
    //             remaining_opp_value?.toString().toLowerCase().includes(lowercasedValue)
    //         );
    //     });

    //     setFilteredData(filtered);
    // };


    const handleClickSalesFilter = () => {
        const selectedProductCategoryFamily = watch('productCategory');
        const widgetName = "Sales-Trend-Graph"

        let productCategoryFamilies = "";

        if (
            !selectedProductCategoryFamily ||
            selectedProductCategoryFamily === 'All Products'
        ) {
            productCategoryFamilies = productFamilies.join(";");
        } else {
            productCategoryFamilies = selectedProductCategoryFamily;
        }

        myDoctors.fetchFilteredSales({
            npi: doctorNpi,
            widgetName,
            productCategoryFamilies,
        });
    }


    const handleApplyFilteredDoctorTopProducts = () => {
        const widgetName = "Top Product Usage"
        const selectedDays = watch('myTopProductsDaysFilter');

        myDoctors.fetchFilteredSales({
            npi: doctorNpi,
            widgetName,
            days: selectedDays,
        });

    }






    return (
        <div className="doctorDetails" style={{ position: 'relative' }}>
            {/* {pageLoading && (
                <Box className="ModuleloaderV2">
                    <CircularProgress color="warning" />
                </Box>
            )} */}
            <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
                <Grid item xs={12} sm={10} md={10} lg={8}>
                    <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                        <Box display="flex" flexDirection="column" >
                            <Grid container spacing={5} sx={{ mb: 2 }}>
                                <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                    <Box className="userInfo" sx={{ display: 'flex', gap: 4, alignItems: 'center' }} >
                                        <Box className="rounded-img">
                                            <img width={28} height={28} src='/images/pages/user-doctor-black.svg' alt='Doctor' />
                                        </Box>
                                        <Box>
                                            <Typography className="weight-600 mb_0" variant='h4' sx={{ display: 'block', lineHeight: 1 }}>{myDoctor?.full_name}</Typography>
                                            <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1 }}>{myDoctor?.npi}</Typography>
                                            {/* <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14, lineHeight: 1 }}>{myDoctor?.primary_soc_name}</Typography> */}
                                        </Box>
                                    </Box>

                                </Grid>
                                <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 2, mb: 4 }}>
                                    <Box>
                                        <Button
                                            variant="contained"
                                            component="a"
                                            sx={{ px: '7px', py: '12px', minWidth: '80px !important' }}
                                            href={myDoctor?.phone ? `tel:${myDoctor?.phone}` : undefined}
                                            disabled={!myDoctor?.phone}
                                        >
                                            <Icon icon="mdi:phone" />
                                        </Button>
                                    </Box>
                                    {myDoctor?.email &&
                                        <Box>
                                            <Button
                                                variant="contained"
                                                component="a"
                                                sx={{ px: '7px', py: '12px', minWidth: '80px !important' }}
                                                href={myDoctor?.email ? `mailto:${myDoctor?.email}` : undefined}
                                                disabled={!myDoctor?.email}
                                            >
                                                <Icon icon="mdi:email-outline" />
                                            </Button>
                                        </Box>
                                    }
                                </Grid>
                            </Grid>
                            <Divider />
                            <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0, mt: 2 }}>
                                {myDoctor?.phone && (
                                    <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:phone" fontSize={24} />
                                            </Box>
                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>PHONE</label>
                                                {myDoctor?.phone}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {myDoctor?.email && (
                                    <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:email-outline" fontSize={24} />
                                            </Box>
                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>Email</label>{myDoctor?.email}</Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {myDoctor?.location && (
                                    <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:map-marker" fontSize={24} />
                                            </Box>
                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>{myDoctor?.primary_soc_name}</label>{myDoctor?.location}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                <Grid item xs={12} sm={12} md={12} lg={12} sx={{ p: 0, mb: 2 }}>
                                    <Divider />
                                </Grid>
                                {myDoctor?.last_distributor && (
                                    <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:office-building" fontSize={24} />
                                            </Box>
                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>Distributor</label>{myDoctor?.last_distributor}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {myDoctor?.last_sales_person && (
                                    <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:account-tie" fontSize={24} />
                                            </Box>

                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>Sales Rep</label>{myDoctor?.last_sales_person}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {myDoctor?.last_surgery_date && (
                                    <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:calendar-clock" fontSize={24} />
                                            </Box>

                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>Last Case On</label> {myDoctor?.last_surgery_date}</Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {myDoctor?.last_facility && (
                                    <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6}>
                                        <Box sx={{ mb: 4, display: 'flex', fontSize: 16, alignItems: 'center', gap: 4 }}>
                                            <Box sx={{ padding: '10px', textAlign: 'center', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                <Icon icon="mdi:hospital-building" fontSize={24} />
                                            </Box>

                                            <Typography variant='div' sx={{ display: 'flex', flexDirection: 'column', fontSize: 16, gap: '4px', lineHeight: 1.1 }}>
                                                <label>Last Case at</label>{myDoctor?.last_facility}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}
                            </Grid>
                        </Box>
                    </Card>
                    <Card sx={{ padding: 5, minHeight: 120, mb: 8 }}>
                        <Box display="flex" flexDirection="column" >
                            <Grid container spacing={5} sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                                <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Fusion YTD Sales</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-org"> ${filteredSales?.total_sales_price_this_year ?? myDoctor?.total_sales_price_this_year}</strong> / year</Typography>
                                </Grid>

                                <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6}>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Total Opportunity Value</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-red">${filteredSales?.opportunity_value ?? myDoctor?.opportunity_value} </strong> / year</Typography>
                                </Grid>
                            </Grid>

                            <Grid container className="trends-block" spacing={5} sx={{ display: 'flex', justifyContent: 'space-between', mb: 8 }}>
                                <Grid className="leftSide" item xs={12} sm={6} md={6} lg={6}>
                                    <Card className="fo-box-shadow" sx={{ px: 6, py: 6 }}>
                                        <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>MoM Trends</Typography>
                                        <Typography
                                            variant="div"
                                            sx={{
                                                mb: 2,
                                                display: 'flex',
                                                fontSize: 14,
                                                alignItems: 'center',
                                                gap: 1,
                                                color: myDoctor?.mom_change > 0 ? 'success.main' : 'error.main'
                                            }}
                                        >
                                            <strong className="sales-value">
                                                <Icon
                                                    icon={myDoctor?.mom_change > 0 ? 'mdi:arrow-up' : 'mdi:arrow-down'}
                                                    style={{ color: myDoctor?.mom_change > 0 ? '#4CAF50' : '#F44336' }}
                                                />
                                                ${Number(myDoctor?.mom_change || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                ({myDoctor?.mom_percent}%)
                                            </strong>
                                        </Typography>
                                    </Card>
                                </Grid>

                                <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6}>
                                    <Card className="fo-box-shadow" sx={{ px: 6, py: 6 }}>
                                        <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>YoY Trends</Typography>
                                        <Typography
                                            variant="div"
                                            sx={{
                                                mb: 2,
                                                display: 'flex',
                                                fontSize: 14,
                                                alignItems: 'center',
                                                gap: 1,
                                                color: myDoctor?.yoy_change > 0 ? 'success.main' : 'error.main'
                                            }}
                                        >
                                            <strong className="sales-value">
                                                <Icon
                                                    icon={myDoctor?.yoy_change > 0 ? 'mdi:arrow-up' : 'mdi:arrow-down'}
                                                    style={{ color: myDoctor?.yoy_change > 0 ? '#4CAF50' : '#F44336' }}
                                                />
                                                ${Number(myDoctor?.yoy_change || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                ({myDoctor?.yoy_percent}%)
                                            </strong>
                                        </Typography>
                                    </Card>
                                </Grid>
                            </Grid>
                        </Box>

                        <Grid className="trends-graph" container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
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
                                    }} >
                                        <Box>
                                            <Typography variant='h4' sx={{ width: 'max-content', fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Sales Trend Graph</Typography>
                                        </Box>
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
                                                                getOptionLabel={(option) => option || ""}
                                                                isOptionEqualToValue={(option, value) => option === value}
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
                                                <Button sx={{ display: 'block', width: '100%', mb: 2, mt: 0 }} className="left-btn" variant='contained' onClick={handleClickSalesFilter}>Apply</Button>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    <Grid item xs={12} md={12}  >
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                            <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{filteredSales?.previous_year ?? myDoctor?.previous_year} YTD</small><span className='text-org'>${filteredSales?.total_sales_price_last_year_YTD ?? myDoctor?.total_sales_price_last_year_YTD}</span></Typography>
                                            <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{myDoctor?.current_year} YTD</small>${filteredSales?.total_sales_price_this_year ?? myDoctor?.total_sales_price_this_year}</Typography>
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
                                            <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{Number(myDoctor?.previous_year) - 1}Total</small><span className='text-org'>${filteredSales?.two_year_ago_total_sales ?? myDoctor?.two_year_ago_total_sales}</span></Typography>
                                            <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{myDoctor?.previous_year} Total</small>${filteredSales?.total_sales_price_last_year ?? myDoctor?.total_sales_price_last_year}</Typography>

                                        </Box>

                                    </Grid>
                                </Box>
                            </Grid>
                        </Grid>
                    </Card>
                </Grid>
                {/* <Grid item xs={12} sm={5} md={5} lg={4}>
                    <Card sx={{ padding: 5, minHeight: 120 }}>
                        <Box sx={{ mb: 5 }}>
                            <Typography className="weight-600" variant='h4' sx={{ display: 'block', lineHeight: 1.1, mb: 4 }}>Add a Note or Follow-up</Typography>
                            <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5 }}>Last Interaction: Lab completed by Sarah Johnson on May 15, 2025 at 2.00 PM</Typography>
                        </Box>
                        <Box>
                            <Typography className="weight-600" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>Recent Interactions</Typography>
                        </Box>

                        <Box className='interactions-list'>
                            {myDoctor?.doctor_notes?.map((menu, index) =>
                                <Box className="card-list" sx={{ pb: 6, mb: 6 }} key={index}>
                                    <Typography className="weight-600" variant='h6' sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, lineHeight: 1.1, mb: 2 }}>Sarah Johnson <small>{menu?.created_on}</small></Typography>
                                    <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5, mb: 2, textTransform: 'capitalize' }}>{menu?.notes}</Typography>
                                    <Typography className="badge text-org" variant='div' sx={{ display: 'inline-block', backgroundColor: ' #FFE0C3', color: '#FF9F43', fontWeight: 700 }}>{menu?.menu_name}</Typography>

                                </Box>
                            )}
                        </Box>
                        <Box>
                            <Typography className="weight-600" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>Interaction Type</Typography>
                        </Box>

                        <Box className='interactions-list'>
                            <form>
                                <Box sx={{ mb: 3 }}>

                                    <CustomTextField
                                        select
                                        fullWidth
                                        label="Communication Type"
                                        defaultValue={myDoctor?.doctor_note_menu_list?.[0]?.menuID || ''}
                                        sx={{ mb: 4 }}
                                        onChange={(e) => setCommunicationType(e.target.value)}
                                    >
                                        {myDoctor?.doctor_note_menu_list?.map((item) => (
                                            <MenuItem key={item.menuID} value={item.menuID}>
                                                {item.menu_name}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                    <FormLabel component="legend">Notes</FormLabel>
                                    <CustomTextField
                                        fullWidth
                                        multiline
                                        rows={4}
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}

                                        sx={{ mb: 4 }}

                                    />

                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3, mt: 2 }}>
                                        <Button variant="outlined" color="primary" >Cancel</Button>
                                        <Button variant="contained" color="primary" onClick={handleSaveNotes} >Save</Button>
                                    </Box>
                                </Box>
                            </form>
                        </Box>

                    </Card>
                </Grid> */}
            </Grid>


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
                        }} >
                            <Box>
                                <Typography variant='h4' sx={{ width: 'max-content', fontSize: 18, fontWeight: 500, letterSpacing: 0.5 }}>Top Product Usage</Typography>
                            </Box>
                            <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'flex-end' }}>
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
                                    <Button sx={{ display: 'block', width: '100%', mb: 2 }} className="left-btn" variant='contained' onClick={handleApplyFilteredDoctorTopProducts}> Apply</Button>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={12} md={12} >
                            <Box className="trends-graph" sx={{ mt: 8 }}>
                                <Box className="fus-graph" sx={{ mb: 4 }}>
                                    {(
                                        (
                                            filteredTopProducts?.used_num_of_products?.length > 0 &&
                                            filteredTopProducts?.product_categories?.length > 0
                                        ) ||
                                        (
                                            myDoctor?.used_num_of_products?.length > 0 &&
                                            myDoctor?.product_categories?.length > 0
                                        )
                                    ) && (
                                            <ReactApexChart
                                                options={topProductsChartOptions}
                                                series={
                                                    filteredTopProducts?.used_num_of_products ||
                                                    myDoctor?.used_num_of_products
                                                }
                                                type="pie"
                                                height={390}
                                            />
                                        )}

                                </Box>
                            </Box>
                        </Grid>
                    </Card>
                </Grid>
            </Grid>
            <Grid container spacing={8} sx={{ mb: 5, justifyContent: 'center' }}>
                <Grid item xs={12} sm={10} md={10} lg={8}>
                    <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                        <Typography variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>Fusion Cases by Procedure</Typography>

                        <Box className="cus-tabel-data cus-fus-table doctor_table_data" display="flex" flexDirection="column" sx={{ mt: 3 }} >
                            <MaterialReactTable
                                columns={memoizedColumns}
                                data={paginatedData}
                                initialState={memoizedInitialState}
                                positionActionsColumn="last"
                                enableSorting
                                manualSorting
                                enablePagination={false}
                                manualPagination
                                enableGlobalFilter
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                enableRowActions={true}
                                state={{ pagination, globalFilter, sorting }}
                                onGlobalFilterChange={setGlobalFilter}
                                onSortingChange={setSorting}
                                rowCount={filteredData.length}
                                onPaginationChange={setPagination}
                                displayColumnDefOptions={{
                                    'mrt-row-actions': {
                                        header: '',
                                        size: 80,
                                    },
                                }}
                                positionGlobalFilter="left"
                                globalFilterFn="includesString"
                                muiSearchTextFieldProps={{
                                    size: 'small',
                                    sx: { width: '400px', minWidth: '300px' },
                                    value: globalFilter,
                                    onChange: (e) => {
                                        setGlobalFilter(e.target.value);
                                        setPagination((p) => ({ ...p, pageIndex: 0 }));
                                    },
                                    InputProps: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                {globalFilter ? (
                                                    <IconButton
                                                        onClick={() => {
                                                            setGlobalFilter('');
                                                            setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                        }}
                                                        edge="end"
                                                    >
                                                        <Icon icon="mdi:close" fontSize={18} />
                                                    </IconButton>
                                                ) : null}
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
                                                {[10, 25, 50, 100].map((pageSize) => (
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
                                    const totalRecords = filteredData.length;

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
                                                    count={filteredData.length}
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
                    </Card>
                </Grid>
            </Grid>

        </div >
    )
}

export default doctorDetails
