import { Box, Button, Card, Grid, InputAdornment, Typography } from '@mui/material'
import Head from 'next/head'
import React from 'react'
import CustomTextField from 'src/@core/components/mui/text-field'
import Icon from 'src/@core/components/icon'



const salesOrderWithPricing = () => {
    return (
        <div>
            <Head>
                <title>{`Reports - Sales Order With Pricing - Fusion Orthopedics`}</title>

                <meta
                    name="myFacilities"
                    content={`Reports - Sales Order With Pricing - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Sales Order Without Pricing <small>Generate sales order report</small>
                </Typography>
            </Box>


            <Grid className="reports-block salesOrderNumber" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>
                            <Typography sx={{ fontSize: '18px', mb: 1 }}>SO #</Typography>
                            <CustomTextField
                                fullWidth
                                label="P-"
                                name="salesOrderNumber" sx={{ mb: 3 }} />
                            <Button variant="contained" color="primary">Run Report</Button>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default salesOrderWithPricing
