import React, { useEffect, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, IconButton, InputAdornment, Switch, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox
} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import dynamic from 'next/dynamic'
import * as d3 from "d3";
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



const doctorTrends = () => {

    const [state, setState] = useState({
        series: [44, 55, 13, 43, 22],
        options: {
            chart: {
                width: 380,
                type: 'pie'
            },
            labels: ['Team A', 'Team B', 'Team C', 'Team D', 'Team E'],
            responsive: [
                {
                    breakpoint: 480,
                    options: {
                        chart: {
                            width: 200
                        },
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            ]
        }
    })
    var $label_color = '#e7e7e7';
    var $warning = '#FDB615';
    var $primary = '#013047';
    var $strok_color = '#b9c3cd';

    const [barChartstate, setBarChartstate] = useState({

        series: [{
            name: 'Last Year', data: [44, 55, 41, 64, 22, 43, 21, 22, 31, 45, 50]
        }, {
            name: 'This Year', data: [53, 32, 33, 52, 13, 44, 32, 20, 34, 66, 78]
        }],
        options: {
            chart: {
                height: 390,
                toolbar: { show: false },
                zoom: { enabled: false },
                type: 'bar',
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['#fff']
            },
            grid: {
                borderColor: $label_color,
            },
            legend: {
                show: true,
                offsetY: 20
            },
            colors: [$primary, $warning],

            markers: {
                size: 5,
                hover: {
                    size: 5
                }
            },
            plotOptions: {
                bar: {
                    dataLabels: {
                        position: 'top', // top, center, bottom
                    },
                }
            },
            dataLabels: {
                enabled: true,
                formatter: function (val, opts) {
                    return d3.format("$,")(val);
                },
                offsetY: -20,
                style: {
                    fontSize: '12px',
                    colors: [$primary, $warning]
                }
            },
            xaxis: {
                labels: {
                    style: {
                        colors: $primary,
                    }
                },
                axisTicks: {
                    show: true,
                },
                categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                axisBorder: {
                    show: false,
                },
                tickPlacement: 'on',
            },
            yaxis: {
                tickAmount: 10,
                // min: 0,
                // max: 5,
                labels: {
                    style: {
                        color: $strok_color,
                    },
                    formatter: (value) => { return d3.format("$,")(value); },
                }
            },
            tooltip: {
                x: { show: true }
            },

        },


    });


    return (
        <div>

            <Box className="general-header-title" >
                <Typography className="content-header-title" variant='h2' sx={{ pt: 2 }}>
                    Doctor Trends <small>Monthly Sales Trends - Last updated 05/07/2025 at 11:26AM  </small>
                </Typography>
            </Box>
            <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container spacing={5}>
                        <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}>
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>My Top Physicians</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8}>

                        </Grid>
                    </Grid>

                </Box>
            </Card>

            <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container spacing={5}>
                        <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}>
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>Sales Trend Graph</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 4 }}>
                            <Box>
                                <CustomTextField
                                    label="Doctors"
                                    fullWidth
                                />
                            </Box>
                            <Box>
                                <CustomTextField
                                    label="Date Range"
                                    fullWidth
                                />
                            </Box>
                            <Box sx={{ mt: 5 }}>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '120px !important' }}>Apply</Button>
                            </Box>
                        </Grid>

                        <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}>
                            <Typography variant='h6'>Last Year</Typography>
                        </Grid>

                        <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}>
                            <Typography variant='h6'>This Year</Typography>
                        </Grid>

                        <Grid className="rightSide" item xs={12} sm={12} md={12} lg={12}>
                            <ReactApexChart options={barChartstate.options} series={barChartstate.series} type="bar" height={430} />
                        </Grid>
                    </Grid>

                </Box>
            </Card>

            <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container spacing={5}>
                        <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}>
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>Products Used By Physician</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 4 }}>
                            <Box>
                                <CustomTextField
                                    label="Doctors"
                                    fullWidth
                                />
                            </Box>
                            <Box>
                                <CustomTextField
                                    label="Date Range"
                                    fullWidth
                                />
                            </Box>
                            <Box sx={{ mt: 5 }}>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '120px !important' }}>Apply</Button>
                            </Box>
                        </Grid>


                        <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8}>
                            <ReactApexChart
                                options={state.options}
                                series={state.series}
                                type="pie"
                                width={380}
                            />
                        </Grid>
                    </Grid>

                </Box>
            </Card>
        </div>
    )
}

export default doctorTrends
