import React from 'react'
import { Box, Button, Card, Typography } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'


const salesOrderWithoutPricing = () => {
    return (
        <div>
            <Head>
                <title>{`Reports - Sales Order Without Pricing - Fusion Orthopedics`}</title>

                <meta
                    name="myFacilities"
                    content={`Reports - Sales Order Without Pricing - Fusion Orthopedics`}
                />
            </Head>
            <Typography sx={{ mb: 5 }}>
                Sales Order Without Pricing | Generate sales order report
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
                        <Typography variant="h6" sx={{ mb: 2 }}>SO #</Typography>
                        <CustomTextField fullWidth name="salesOrderNumber" sx={{ mb: 3 }} />
                        <Button variant="contained" color="primary">Run Report</Button>

                    </Box>
                </Card>
            </Box>
        </div>
    )
}

export default salesOrderWithoutPricing
