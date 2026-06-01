import React, { useEffect, useState } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography, Chip, CircularProgress } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import { useRouter } from 'next/router'



const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8

const MenuProps = {
    PaperProps: {
        style: {
            width: 250,
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP
        }
    }
}



const inventoryAvailableForSale = () => {
    const reports = useSalesReports()
    const { setLoading } = useSpinner()
    const router = useRouter()
    const [pageLoading, setPageLoading] = useState(false)
    useEffect(() => {
        reports.fetchInventoryAvailableForSale()
    }, [])

    // useEffect(() => {
    //     setLoading(reports.loading)
    // }, [reports.loading])
    useEffect(() => {
        setPageLoading(reports.loading)
    }, [reports.loading])

    const locationGroupsData = reports?.filteredInventoryAvailableForSale?.location_group?.sort((a, b) => a.LocationGroupName.localeCompare(b.LocationGroupName)) || [];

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

        const selectedGroupName = data.locationGroup;

        if (!selectedGroupName || selectedGroupName.trim() === "") {
            return;
        }

        const selectedGroup = locationGroupsData.find(
            group => group.LocationGroupName === selectedGroupName
        );

        const locationGroupID = selectedGroup?.LocationGroupID || null;

        const res = await reports.fetchFilteredInventoryAvailableForSale({
            locationGroupID,
            locationGroupName: selectedGroupName,
            hideZero: data.hideZero ? 'Yes' : 'No'
        });

        if (res?.messageCode === 200 && res?.messageType === "success") {
            localStorage.setItem('filteredInventoryAvailableForSaleReportData', JSON.stringify(res.data));
            window.open('/report/inventory/availableSales/', '_blank');
        }

    };


    return (
        <div>
            <Head>
                <title>{`Inventory - Available for Sales - Fusion Orthopedics`}</title>

                <meta
                    name="inventory"
                    content={`Inventory - Available for Sales - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Available For Sale <small>Generate inventory report</small>
                </Typography>
            </Box>


            <Grid className="reports-block" container spacing={1} sx={{ position: 'relative' }}>
                {pageLoading && (
                    <Box className="ModuleloaderV2">
                        <CircularProgress color="warning" />
                    </Box>
                )}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
                                <Controller
                                    name="locationGroup"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (event) => {
                                            const value = event.target.value;
                                            field.onChange(value || "");
                                        };

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label="Location Group"
                                                SelectProps={{
                                                    MenuProps,
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        return selected || "Choose...";
                                                    },
                                                }}
                                                sx={{ mb: 4 }}
                                                error={!!errors.icon}
                                                helperText={errors.icon?.message}
                                                value={field.value || ""}
                                                onChange={handleChange}
                                            >
                                                <MenuItem value="">Choose...</MenuItem>

                                                {locationGroupsData.map((item) => (
                                                    <MenuItem
                                                        key={item.LocationGroupID}
                                                        value={item.LocationGroupName}
                                                    >
                                                        {item.LocationGroupName}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        );
                                    }}
                                />


                                <FormGroup row sx={{ display: 'block', width: '100%' }}>
                                    <Controller
                                        name="hideZero"
                                        control={control}
                                        defaultValue={false}
                                        render={({ field }) => (
                                            <FormControlLabel
                                                label="Hide Zero Quantity Inventory"
                                                control={
                                                    <Checkbox
                                                        {...field}
                                                        checked={field.value}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                            />
                                        )}
                                    />
                                </FormGroup>
                                <Button variant="contained" color="primary" type='submit'>Run Report</Button>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default inventoryAvailableForSale
