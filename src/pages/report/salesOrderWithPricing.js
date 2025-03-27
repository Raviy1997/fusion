import { Box, Button, Card, InputAdornment, Typography } from '@mui/material'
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
            <Typography sx={{ mb: 5 }}>
                Sales Order With Pricing | Generate sales order report
            </Typography>

            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}
            >
                <Card sx={{ padding: 5, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>SO # </Typography>
                        <CustomTextField fullWidth name="salesOrderNumber" sx={{ mb: 3 }} />


                        <Button variant="contained" color="primary">Run Report</Button>
                    </Box>
                </Card>
            </Box>

        </div>
    )
}

export default salesOrderWithPricing
