import React, { useState, forwardRef, useEffect, useMemo, useRef } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography, TextField, InputAdornment,CircularProgress } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import addDays from 'date-fns/addDays'
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";
import { Controller, useForm } from 'react-hook-form'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import { useRouter } from 'next/router'
import { DateRangePicker } from 'rsuite'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfYear, subDays, addMonths } from 'date-fns'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'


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


const schema = yup.object().shape({
    physician: yup.string().required('Doctor is required'),
});

const royaltyReport = () => {

const [pageLoading, setPageLoading] = useState(false)
    const reports = useSalesReports()
    // const { setLoading } = useSpinner()
    const router = useRouter()
    const containerRef = useRef(null)

    useEffect(() => {
        reports.fetchMiscRoyaltyReport()
    }, [])

    useEffect(() => {
        setPageLoading(reports.loading)
        // setLoading(reports.loading)
    }, [reports.loading])

    const physicianData = reports?.filteredMiscRoyaltyReport?.physicians || [];


    const [invoiceStartDate, setInvoiceStartDate] = useState(startOfMonth(new Date()));
    const [invoiceEndDate, setInvoiceEndDate] = useState(endOfMonth(new Date()));
    const [paidStartDate, setPaidStartDate] = useState(startOfMonth(new Date()));
    const [paidEndDate, setPaidEndDate] = useState(endOfMonth(new Date()));

    const allTimeRange = [new Date('2023-01-01'), endOfYear(new Date())]

    const [startDateRange, setStartDateRange] = useState(allTimeRange[0])
    const [endDateRange, setEndDateRange] = useState(allTimeRange[1])

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        resolver: yupResolver(schema)
    })

    const onSubmit = async (data) => {


        const invoiceRange = `${format(startDateRange, "MM-dd-yyyy")} to ${format(endDateRange, "MM-dd-yyyy")}`;
        const paidRange = `${format(paidStartDate, "MM-dd-yyyy")} to ${format(paidEndDate, "MM-dd-yyyy")}`;


        if (!data.physician || data.physician.trim() === "") {
            return;
        }

        const res = await reports.fetchFilteredMiscRoyaltyReport({
            physician: data.physician,
            invoiceDaterange: invoiceRange,
            paidDaterange: paidRange
        });

        if (res?.messageCode === 200 && res?.messageType === "success") {
            localStorage.setItem('filteredMiscRoyaltyReport', JSON.stringify(res.data));
            window.open('/report/miscellaneous/miscRoyaltyReport/', '_blank');
        }

    };

    const predefinedRanges = [
        {
            label: 'Today',
            value: [new Date(), new Date()],
            placement: 'left'
        },
        {
            label: 'Yesterday',
            value: [subDays(new Date(), 1), subDays(new Date(), 1)],
            placement: 'left'
        },
        {
            label: 'This month',
            value: [startOfMonth(new Date()), endOfMonth(new Date())],
            placement: 'left'
        },
        {
            label: 'Last month',
            value: [startOfMonth(addMonths(new Date(), -1)), endOfMonth(addMonths(new Date(), -1))],
            placement: 'left'
        },
        {
            label: 'This year',
            value: [new Date(new Date().getFullYear(), 0, 1), new Date()],
            placement: 'left'
        },
        {
            label: 'Last year',
            value: [new Date(new Date().getFullYear() - 1, 0, 1), new Date(new Date().getFullYear(), 0, 0)],
            placement: 'left'
        },
        {
            label: 'All Time',
            value: [new Date('2023-01-01'), endOfYear(new Date())],
            placement: 'left'
        },
        {
            label: 'Cancel',
            closeOverlay: false,
            value: null,
            appearance: 'default'
        }
    ];



    const getContainer = () => containerRef.current

    return (
        <div>
            <Head>
                <title>{`Royalty Report - Fusion Orthopedics`}</title>

                <meta
                    name="royaltyReport"
                    content={`Royalty Report - Fusion Orthopedics`}
                />
            </Head>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Royalty Report  <small>Generate royalty summary by doctor</small>
                </Typography>
            </Box>


            <Grid className="reports-block custom-wrrpr" container spacing={1}  sx={{ position: 'relative' }}>
                {pageLoading && (
  <Box className="ModuleloaderV2">
    <CircularProgress />
  </Box>
)}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>

                                <Controller
                                    name="physician"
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
                                                label="Doctor"
                                                SelectProps={{
                                                    MenuProps,
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        return selected || "-- Select Doctor--";
                                                    },
                                                }}
                                                sx={{ mb: 4 }}
                                                error={!!errors.physician}
                                                helperText={errors.physician?.message}
                                                value={field.value || ""}
                                                onChange={handleChange}
                                            >
                                                <MenuItem value="">-- Select Doctor --</MenuItem>

                                                {physicianData.map((item, index) => (
                                                    <MenuItem
                                                        key={index}
                                                        value={item}
                                                    >
                                                        {item}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        );
                                    }}
                                />

                                {/* <Controller
                                    name="physician"
                                    control={control}
                                    render={({ field }) => {
                                        const [searchTerm, setSearchTerm] = useState('');

                                        const handleSearchChange = (event) => {
                                            setSearchTerm(event.target.value);
                                        };

                                        const handleChange = (event) => {
                                            const value = event.target.value;
                                            field.onChange(value || '');
                                        };

                                        const filteredPhysicians = useMemo(() => {
                                            return physicianData.filter((doctor) =>
                                                doctor.toLowerCase().includes(searchTerm.toLowerCase())
                                            );
                                        }, [searchTerm, physicianData]);

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label="Doctor"
                                                SelectProps={{
                                                    MenuProps,
                                                    displayEmpty: true,
                                                    renderValue: (selected) => selected || '-- Select Doctor --',
                                                }}
                                                sx={{ mb: 4 }}
                                                error={!!errors.physician}
                                                helperText={errors.physician?.message}
                                                value={field.value || ''}
                                                onChange={handleChange}
                                            >
                                                {/* 🔍 Search Input - disabled to prevent closing dropdown */}
                                {/* <Box
                                    disableRipple
                                    disableTouchRipple
                                    style={{ pointerEvents: 'auto' }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={searchTerm}
                                        onChange={handleSearchChange}

                                        sx={{ margin: 5 }}
                                    />
                                </Box>

                                <MenuItem value="">-- Select Doctor --</MenuItem>

                                {filteredPhysicians.map((item, index) => (
                                    <MenuItem key={index} value={item}>
                                        {item}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                            );
                                    }}
                                /> */}

                                {/* <Typography variant='div' sx={{ pb: 2, fontSize: 18 }}></Typography>
                                <DateRangePicker
                                    format="MM-dd-yyyy"
                                    character=" – "
                                    value={[invoiceStartDate, invoiceEndDate]}
                                    onChange={(range) => {
                                        if (Array.isArray(range)) {
                                            setInvoiceStartDate(range[0] || null);
                                            setInvoiceEndDate(range[1] || null);
                                        }
                                    }}
                                /> */}
                                <Box className="dateRange custom-date-wrrpr" ref={containerRef} sx={{ position: 'relative', overflow: 'visible', display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant='div' sx={{ pb: 2, fontSize: 18 }}>Invoice(s) Dated Between</Typography>
                                    <DateRangePicker
                                        format="MM/dd/yyyy"
                                        ranges={predefinedRanges}
                                        // placeholder="Placement left"
                                        character=" – "
                                        value={[startDateRange, endDateRange]}
                                        onChange={(range) => {
                                            if (range && range.length === 2) {
                                                setStartDateRange(range[0]);
                                                setEndDateRange(range[1]);
                                            } else {
                                                setStartDateRange(null);
                                                setEndDateRange(null);
                                            }
                                        }}
                                        container={getContainer}
                                    />
                                </Box>

                                {/* Paid Date Range */}
                                {/* <Typography variant="div" sx={{ pb: 2, fontSize: 18, mt: 4 }}>Invoice(s) Paid Between</Typography>
                                <DateRangePicker
                                    format="MM-dd-yyyy"
                                    character=" – "
                                    value={[paidStartDate, paidEndDate]}
                                    onChange={(range) => {
                                        if (Array.isArray(range)) {
                                            setPaidStartDate(range[0] || null);
                                            setPaidEndDate(range[1] || null);
                                        }
                                    }}
                                /> */}

                                <Box className="dateRange custom-date-wrrpr" ref={containerRef} sx={{ position: 'relative', overflow: 'visible', display: 'flex', flexDirection: 'column', mt: 3 }}>
                                    <Typography variant='div' sx={{ pt: 2, fontSize: 18 }}>Invoice(s) Paid Between</Typography>
                                    <DateRangePicker
                                        format="MM/dd/yyyy"
                                        ranges={predefinedRanges}
                                        // placeholder="Placement left"
                                        character=" – "
                                        value={[paidStartDate, paidEndDate]}
                                        onChange={(range) => {
                                            if (range && range.length === 2) {
                                                setPaidStartDate(range[0]);
                                                setPaidEndDate(range[1]);
                                            } else {
                                                setPaidStartDate(null);
                                                setPaidEndDate(null);
                                            }
                                        }}
                                        container={getContainer}
                                    />
                                </Box>

                                <Button variant="contained" color="primary" type='submit'>Run Report</Button>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>
        </div >
    )
}

export default royaltyReport
