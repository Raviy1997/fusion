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

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })


const doctorDetails = () => {

    var $stroke_color = '#b9c3cd';
    var $label_color = '#e7e7e7';
    var $primary = '#013047';
    var $warning = '#FDB615';

    const formatCash = n => {
        if (n < 1e3) return n;
        if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(0) + "k";
        if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "m";
        if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "b";
        if (n >= 1e12) return +(n / 1e12).toFixed(2) + "t";
    };


    const [barChartstate, setBarChartstate] = useState({
        series: [
            {
                name: 'Last Year',
                type: 'area',
                data: [44, 55, 41, 64, 22, 43, 21, 22, 31, 45, 50, 40]
            },
            {
                name: 'This Year',
                type: 'area',
                data: [53, 32, 33, 52, 13, 44, 32, 20, 34, 66, 78, 60]
            },
            {
                name: 'Last Year MTD',
                type: 'area',
                data: [14, 25, 21, 24, 12, 23, 11, 12, 21, 25, 20, 30]
            },
            {
                name: 'This Year MTD',
                type: 'bar',
                data: [23, 22, 13, 22, 13, 24, 12, 20, 24, 26, 28, 40]
            },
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
                borderColor: $label_color
            },
            legend: {
                show: true,
                offsetY: 20
            },
            colors: ['#D3D3D3', $primary, $warning, '#026CA1', '#E6B800'],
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
                        colors: $primary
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
                        colors: $stroke_color,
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
    })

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
                                            <Typography className="weight-600 mb_0" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>AARON BEAN</Typography>
                                            <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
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
                                    <Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', gap: 2 }}><Icon icon="mdi:phone" fontSize={18} />  7137857881</Typography>
                                    <Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', gap: 2 }}><Icon icon="mdi:map-marker" fontSize={18} /> 1011 AUGUSTA DR STE 202, HOUSTON, TX 770572060</Typography>
                                </Box>

                                <Box>
                                    <Typography variant='div' sx={{ mb: 4, display: 'flex', fontSize: 14, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}><Icon icon="mdi:card-account-details" fontSize={18} /> 1982600177</Typography>
                                </Box>
                            </Box>


                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 10, mb: 7 }}>
                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Fusion YTD Sales</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-org">$0.00 </strong> / year</Typography>
                                </Box>

                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>Total Opportunity Value</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-red">$2,500,458.96 </strong> / year</Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 10, mb: 7 }}>
                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>MoM Trends</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-green"> <Icon icon="mdi:arrow-up" /> $21,692.00 (67%) </strong></Typography>
                                </Box>

                                <Box>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}>YoY Trends</Typography>
                                    <Typography variant='div' sx={{ mb: 2, display: 'flex', fontSize: 14, alignItems: 'center', gap: 1 }}><strong class="sales-value text-green"><Icon icon="mdi:arrow-up" /> $33,973.00 (168%) </strong></Typography>
                                </Box>
                            </Box>

                        </Box>
                        <Divider />
                        <Box className="trends-graph" sx={{ mt: 8 }}>
                            <Typography className="weight-600" variant='h4' sx={{ display: 'block', lineHeight: 1.1 }}>Sales Trend Graph</Typography>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5, mb: 4 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2024 YTD</small>$107809</Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2025 YTD</small><span className='text-org'>$121526</span></Typography>
                            </Box>
                            <Box className="fus-graph" sx={{ mb: 4 }}>
                                <Typography variant='h5' sx={{ display: 'block', lineHeight: 1.1 }}> Graph</Typography>
                                <ReactApexChart options={barChartstate.options} series={barChartstate.series} type="line" height={430} />

                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2023 Total</small>$314386</Typography>
                                <Typography className="weight-600" variant='h2' sx={{ display: 'block', lineHeight: 1.1 }}><small>2024 Total</small><span className='text-org'>$234398</span></Typography>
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
                            <Box className="card-list" sx={{ pb: 6, mb: 6 }}>
                                <Typography className="weight-600" variant='h6' sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, lineHeight: 1.1, mb: 2 }}>Sarah Johnson <small>May 15, 2025 at 2:00 AM</small></Typography>
                                <Typography variant='body' sx={{ display: 'block', lineHeight: 1.5, mb: 2 }}>Completed Lab for XRZ-2000 Natural Timeflex. Dr. Spencer shows high interest in the functionality and requested pricing.</Typography>
                                <Typography className="badge text-org" variant='div' sx={{ display: 'inline-block', backgroundColor: ' #FFE0C3', color: '#FF9F43', fontWeight: 700 }}>Lab</Typography>

                            </Box>
                            <Box className="card-list" sx={{ pb: 6, mb: 6 }}>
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

                            </Box>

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
                                        defaultValue="call"
                                        sx={{ mb: 4 }}
                                    >
                                        <MenuItem value="call">Phone Call</MenuItem>
                                        <MenuItem value="email">Email</MenuItem>
                                        <MenuItem value="meeting">Meeting</MenuItem>
                                        <MenuItem value="lab">Lab</MenuItem>
                                        <MenuItem value="follow-up">Follow-up</MenuItem>
                                    </CustomTextField>
                                    <FormLabel component="legend">Notes</FormLabel>
                                    <CustomTextField
                                        fullWidth
                                        multiline
                                        rows={4}
                                        sx={{ mb: 4 }}

                                    />

                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3, mt: 2 }}>
                                        <Button variant="outlined" color="primary" type='submit'>cancel</Button>
                                        <Button variant="contained" color="primary" type='submit'>Save</Button>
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
