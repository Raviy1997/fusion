import { Box, Button, Card, Grid, InputAdornment, Typography ,CircularProgress} from '@mui/material'
import Head from 'next/head'
import React, { useEffect,useState } from 'react'
import CustomTextField from 'src/@core/components/mui/text-field'
import Icon from 'src/@core/components/icon'
import { useForm } from 'react-hook-form'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import { useRouter } from 'next/router'

const salesOrderWithoutPricing = () => {
    const reports = useSalesReports()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const router = useRouter()



    useEffect(() => {
        setPageLoading(reports.loading)
        // setLoading(reports.loading)
    }, [reports.loading])


    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        // resolver: yupResolver(schema),

    })




    const onSubmit = async (data) => {
        const res = await reports.fetchFilteredSalesOrderWithoutPricing({
            so: data.salesOrderNumber
        })
        // localStorage.setItem('orderWithoutPriceData', JSON.stringify(res));

        // router.push({
        //     pathname: '/report/miscellaneous/miscOrderWithPricing/',
        // })
        if (res.messageCode === 200 && res.messageType === "success") {
            localStorage.setItem('orderWithoutPriceData', JSON.stringify(res.data));
            window.open('/report/miscellaneous/miscOrderWithoutPricing/', '_blank');
        }

    }
    return (
        <div>
            <Head>
                <title>{`Reports - Sales Order Without Pricing - Fusion Orthopedics`}</title>

                <meta
                    name="myFacilities"
                    content={`Reports - Sales Order Without Pricing - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Sales Order Without Pricing  <small>Generate sales order report</small>
                </Typography>
            </Box>


            <Grid className="reports-block salesOrderNumber" container spacing={1}   sx={{ position: 'relative' }}>
                {pageLoading && (
  <Box className="ModuleloaderV2">
    <CircularProgress />
  </Box>
)}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>
                                <Typography sx={{ fontSize: '18px', mb: 1 }}>SO #</Typography>
                                <CustomTextField
                                    fullWidth
                                    type="text"
                                    inputMode="numeric"
                                    label="P-"
                                    {...register("salesOrderNumber", {
                                        required: "Sales Order Number is required",
                                    })}
                                    name="salesOrderNumber"
                                    sx={{ mb: 3 }}
                                    error={!!errors.salesOrderNumber}
                                    helperText={errors.salesOrderNumber?.message}
                                    onInput={(e) => {
                                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                                    }}
                                />
                                <Button variant="contained" color="primary" type='submit'>Run Report</Button>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default salesOrderWithoutPricing
