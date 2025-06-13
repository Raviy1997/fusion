import React, { useEffect, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, FormLabel, IconButton, InputAdornment, Switch, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox,
    MenuItem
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

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })


const doctorDetails = () => {

    const myDoctors = useMyDoctors()
    const { setLoading } = useSpinner()
    const router = useRouter();

    useEffect(() => {
        setLoading(myDoctors.loading);
    }, [myDoctors.loading]);

    const [myDoctor, setMyDoctor] = useState(null);
    const [doctorNpi, setDoctorNpi] = useState(null)
    const [communicationType, setCommunicationType] = useState('');
    const [notes, setNotes] = useState('');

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
                    breakpoint: 767,
                    options: {
                        chart: {
                            width: 200,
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
            colors: ['#D3D3D3', '#013047', '#FDB615', '#026CA1', '#E6B800'],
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
                        colors: '#013047'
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
                        colors: '#b9c3cd'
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

    useEffect(() => {
        setLoading(myDoctors.loading);
    }, [myDoctors.loading]);

    useEffect(() => {
        if (myDoctor?.doctor_note_menu_list?.length) {
            setCommunicationType(myDoctor.doctor_note_menu_list[0].menuID);
        }
    }, [myDoctor]);


    useEffect(() => {
        let isMounted = true;

        const fetchDoctor = async () => {
            const storedNpi = localStorage.getItem('myDoctorNpi');
            setDoctorNpi(storedNpi)
            if (!storedNpi) {
                router.replace('/my-doctors');
                return;
            }

            const res = await myDoctors.fetchFilteredDoctorDetails(storedNpi);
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
    }, []);

    useEffect(() => {
        if (!myDoctor) return;

        setBarChartState(prev => ({
            ...prev,
            series: [
                {
                    name: `${Number(myDoctor.previous_year) - 1}`,
                    type: 'area',
                    data: myDoctor.two_year_ago_monthly_sales || [],
                },
                {
                    name: myDoctor.previous_year,
                    type: 'area',
                    data: myDoctor.sales_trends?.monthly_last_year_sales || [],
                },
                {
                    name: myDoctor.current_year,
                    type: 'area',
                    data: myDoctor.monthly_current_year_sales_till_Previous_month || [],
                },
                {
                    name: `${myDoctor.previous_year} MTD`,
                    type: 'bar',
                    data: myDoctor.last_year_sales_MTD || [],
                },
                {
                    name: `${myDoctor.current_year} MTD`,
                    type: 'bar',
                    data: myDoctor.current_year_sales_MTD || [],
                },
            ],
        }));
    }, [myDoctor]);

    const formatCash = (n) => {
        if (n < 1e3) return n;
        if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
        if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
        if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
        if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
    };

    if (!myDoctor) {
        return <div></div>;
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

    return (
        <div className="doctorDetails">
            <Grid container spacing={8} sx={{ mb: 5 }}>
                <Grid item xs={12} sm={7} md={7} lg={8}>
                    <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                        <Box display="flex" flexDirection="column" >
                            <Grid container spacing={5} sx={{ mb: 2 }}>
                                <Grid className="leftSide" item xs={12} sm={12} md={12} lg={4}>
                                    <Box className="userInfo" sx={{ display: 'flex', gap: 4, alignItems: 'center' }} >
                                        <Box className="rounded-img"><img width={60} height={60} src='/images/pages/user.jpg' />
                                        </Box>
                                        <Box>
                                            <Typography className="weight-600 mb_0" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>{myDoctor?.full_name}</Typography>
                                            <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>{myDoctor?.primary_soc_name}</Typography>
                                        </Box>
                                    </Box>

                                </Grid>
                                <Grid className="rightSide" item xs={12} sm={12} md={12} lg={8} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 2, mb: 4 }}>
                                    <Box>
                                        <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}><Icon icon="mdi:phone" /></Button>
                                    </Box>
                                    <Box>
                                        <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}> <Icon icon="mdi:email-outline" /></Button>
                                    </Box>
                                </Grid>
                            </Grid>
                            <Divider />
                            <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, mb: 7, mt: 4 }}>
                                <Box>
                                    {myDoctor?.phone && (<Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', gap: 2 }}><Icon icon="mdi:phone" fontSize={18} />  {myDoctor?.phone}</Typography>)}
                                    <Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', gap: 2 }}><Icon icon="mdi:map-marker" fontSize={18} /> {myDoctor?.location}</Typography>
                                </Box>

                                <Box>
                                    {myDoctor?.email && (<Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}><Icon icon="mdi:email-outline" fontSize={18} /> {myDoctor?.email}</Typography>)}
                                    <Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}><Icon icon="mdi:card-account-details" fontSize={18} /> {myDoctor?.npi}</Typography>
                                </Box>
                            </Box>


                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 10, mb: 7 }}>
                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Fusion YTD Sales</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-org"> ${Number(myDoctor?.fusion_ytd_sales || 0).toFixed(2)}</strong> / year</Typography>
                                </Box>

                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Total Opportunity Value</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-red">${myDoctor?.opportunity_value} </strong> / year</Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 10, mb: 7 }}>
                                <Box>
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
                                </Box>

                                <Box>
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
                                </Box>
                            </Box>

                        </Box>
                        <Divider />
                        <Box className="trends-graph" sx={{ mt: 8 }}>
                            <Typography className="weight-600" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>Sales Trend Graph</Typography>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{myDoctor?.previous_year} YTD</small><span className='text-org'>${myDoctor?.total_sales_price_last_year_YTD}</span></Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{myDoctor?.current_year} YTD</small>${myDoctor?.total_sales_price_this_year}</Typography>
                            </Box>
                            <Box className="fus-graph" sx={{ mb: 4 }}>
                                <Typography variant='h5' sx={{ display: 'block', lineHeight: 1.1 }}> Graph</Typography>
                                {barChartState && (
                                    <ReactApexChart options={barChartState.options} series={barChartState.series} type="line" height={430} />
                                )}
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{Number(myDoctor?.previous_year) - 1}Total</small><span className='text-org'>${myDoctor?.two_year_ago_total_sales}</span></Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>{myDoctor?.previous_year} Total</small>${myDoctor?.total_sales_price_last_year}</Typography>

                            </Box>

                        </Box>

                    </Card>
                </Grid>
                <Grid item xs={12} sm={5} md={5} lg={4}>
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
                            {/* <Box className="card-list" sx={{ pb: 6, mb: 6 }}>
                                <Typography className="weight-600" variant='h6' sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, lineHeight: 1.1, mb: 2 }}>Sarah Johnson <small>May 15, 2025 at 2:00 AM</small></Typography>
                                <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5, mb: 2 }}>Completed Lab for XRZ-2000 Natural Timeflex. Dr. Spencer shows high interest in the functionality and requested pricing.</Typography>
                                <Typography className="badge text-org" variant='div' sx={{ display: 'inline-block', backgroundColor: ' #B5F7FF', color: '#00CFE8', fontWeight: 700 }}>Follow-up</Typography>

                            </Box>
                            <Box className="card-list" sx={{ pb: 6, mb: 6 }}>
                                <Typography className="weight-600" variant='h6' sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, lineHeight: 1.1, mb: 2 }}>David Wilson <small>May 15, 2025 at 2:00 AM</small></Typography>
                                <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5, mb: 2 }}>Will call for Lab</Typography>
                                <Typography className="badge text-org" variant='div' sx={{ display: 'inline-block', backgroundColor: ' #FFE0C3', color: '#FF9F43', fontWeight: 700 }}>Scheduled for: May 15, 2025 at 2:00 AM</Typography>

                            </Box>
                            <Box className="card-list" sx={{ pb: 6, mb: 6 }}>
                                <Typography className="weight-600" variant='h6' sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, lineHeight: 1.1, mb: 2 }}>David Wilson <small>May 15, 2025 at 2:00 AM</small></Typography>
                                <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5, mb: 2 }}>Completed Lab for XRZ-2000 Natural Timeflex. Dr. Spencer shows high interest in the functionality and requested pricing.</Typography>
                                <Typography className="badge text-org" variant='div' sx={{ display: 'inline-block', backgroundColor: ' #FBDCDC', color: '#EA5455', fontWeight: 700 }}>Initial Contact</Typography>

                            </Box> */}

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
                </Grid>
            </Grid>

        </div>
    )
}

export default doctorDetails
