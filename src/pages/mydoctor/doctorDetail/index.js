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

const doctorDetails = () => {
    return (
        <div className="doctorDetails">
            <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                <Box display="flex" flexDirection="column" >
                    <Grid container spacing={5}>
                        <Grid className="leftSide" item xs={12} sm={4} md={4} lg={4}>
                            <Box className="userInfo" sx={{ display: 'flex', gap: 4, alignItems: 'center' }} >
                                <Box className="rounded-img"><img width={60} height={60} src='/images/pages/user.jpg' />
                                </Box>
                                <Box>
                                    <Typography variant='div' sx={{ display: 'block', fontWeight: 600, fontSize: 18, lineHeight: 1.1 }}>AARON BEAN</Typography>
                                    <Typography variant='body' sx={{ pb: 1, display: 'block', fontSize: 14 }}>Aaron S Bean Dpm</Typography>
                                </Box>
                            </Box>

                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={8} md={8} lg={8} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 2 }}>
                            <Box>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}><Icon icon="mdi:phone" />Call </Button>

                            </Box>
                            <Box>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}> <Icon icon="mdi:message-outline" /> Text</Button>

                            </Box>
                            <Box>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}> <Icon icon="mdi:email-outline" /> Email</Button>

                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={12}>
                            <Divider />
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6}>
                            <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14 }}><strong>Office:</strong> 41990 COOK ST STE F1003, PALM DESERT, CA 92211</Typography>
                            <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14 }}><strong>Phone:</strong> 7605655545</Typography>
                            <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 14 }}><strong>NPI:</strong>1245568476</Typography>
                        </Grid>

                        <Grid className="rightSide" item xs={12} sm={6} md={6} lg={6} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'end' }}>
                            <Typography variant='div' sx={{ display: 'block', fontSize: 14, textAlign: 'end' }}><strong>Total Opportunity Value</strong></Typography>
                            <Typography variant='div' sx={{ display: 'block', fontSize: 14, textAlign: 'end' }}>$75,000 / year</Typography>
                        </Grid>
                        <Grid item xs={12} sm={12} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', gap: 2 }}>
                            <Box>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}> <Icon icon="mdi:note-text-outline" />Notes</Button>

                            </Box>
                            <Box>
                                <Button variant="contained" sx={{ px: '7px', py: '22px', minWidth: '80px !important' }}> <Icon icon="mdi:calendar-blank-outline" />Schedule</Button>

                            </Box>
                        </Grid>

                    </Grid>

                </Box>
            </Card>

            <Grid container spacing={5} sx={{ mb: 5 }}>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                    <Card sx={{ padding: 5, minHeight: 120, display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}>
                            <Typography variant='body' sx={{ mb: 3, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>MoM Trend</Typography>
                            <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 16, color: '#28C76F' }}>$12,410.00 (552%)</Typography>
                        </Box>

                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={6} lg={6}>
                    <Card sx={{ padding: 5, minHeight: 120, display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ mx: 'auto', textAlign: 'center', mb: 2 }}>
                            <Typography variant='body' sx={{ mb: 3, pb: 1, display: 'block', fontWeight: '700', fontSize: 14 }}>YoY Trend</Typography>
                            <Typography variant='div' sx={{ pb: 1, display: 'block', fontSize: 16, color: '#28C76F' }}>$14,660.00 (100%)</Typography>
                        </Box>

                    </Card>
                </Grid>
            </Grid>


            <Card sx={{ padding: 5, minHeight: 120, mb: 5 }}>
                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container spacing={5}>
                        <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4}>
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>Sales Trend Graph</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end' }}>
                            <Box>
                            </Box>
                            <Box>
                                <CustomTextField
                                    label="Date Range"
                                    fullWidth
                                />
                            </Box>
                        </Grid>
                        <Grid className="leftSide" item xs={12} sm={12} md={12} lg={12}>
                            <Typography variant='h2'>BarGraph</Typography>
                        </Grid>
                    </Grid>

                </Box>
            </Card>
        </div>
    )
}

export default doctorDetails
