import React, { useState, forwardRef, useEffect, useRef } from 'react'
import { Box, Button, Card, Checkbox, Grid, FormControlLabel, FormGroup, MenuItem, Typography, Chip } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import { DateRangePicker } from 'rsuite'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Controller, useForm } from 'react-hook-form'
import { id } from 'date-fns/locale'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import { useRouter } from 'next/router'


const salesCommissionSummary = () => {

    const reports = useSalesReports()
    const { setLoading } = useSpinner()
    const router = useRouter()
    const containerRef = useRef(null)
    const prevIdsRef = useRef([]);


    useEffect(() => {
        reports.fetchSalesCommissionSummaryReportsInformation()
    }, [])

    useEffect(() => {
        setLoading(reports.loading)
    }, [reports.loading])



    const locationGroupsData = reports?.reportsInfo?.location_groups || [];
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = reports?.reportsInfo?.sales_persons || [];
    const facilitiesData = reports?.reportsInfo?.my_facilities || [];
    const physiciansData = reports?.reportsInfo?.all_physicians?.my_doctors || [];





    const defaultOption = {
        LocationGroupID: "0",
        LocationGroupName: "All distributors, select one from the list",
        isDefault: true,
    };

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const defaultFacilityOption = {
        id: "0",
        name: "All Facilities, or select one from the list...",
        isDefault: true,
    }

    const defaultPhysicianOption = {
        npi: "0",
        full_name: "All Physicians, or select one from the list...",
        isDefault: true,
    }

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];
    // const updatedSalesPersonData = [defaultSalesPersonOption, ...finalSalesPersonData];
    const updatedFacilitiesData = [defaultFacilityOption, ...facilitiesData]
    const updatedPhysiciansData = [defaultPhysicianOption, ...physiciansData]

    const isSalesRep = reports?.reportsInfo?.my_role === 'Sales Rep';
    const selectedLgId = reports?.reportsInfo?.selected_lg_id
    const selectedSalesPersonId = reports?.reportsInfo?.selected_sales_person

    const selectedLocation = updatedLocationGroupsData.find(
        loc => loc.LocationGroupID === selectedLgId
    );




    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        // resolver: yupResolver(schema),
        defaultValues: {
            distributors:
                isSalesRep && selectedLocation
                    ? [selectedLocation]
                    : [defaultOption],
            salesPerson: [],
            facilities: [defaultFacilityOption],
            physicians: [defaultPhysicianOption],
            hideLineItems: false
        }
    })

    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);

    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);

    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));

    const handleOnChange = dates => {
        const [start, end] = dates
        setStartDate(start)
        setEndDate(end)
    }

    const handleOnChangeRange = dates => {
        const [start, end] = dates
        setStartDateRange(start)
        setEndDateRange(end)
    }

    const CustomInput = forwardRef((props, ref) => {
        const startDate = format(props.start, 'MM/dd/yyyy');
        const endDate = props.end !== null ? format(props.end, 'MM/dd/yyyy') : '';

        const value = `${startDate} ${endDate}`.trim();

        return (
            <CustomTextField
                inputRef={ref}
                label={props.label || ''}
                {...props}
                value={value}
            />
        );
    });



    const onSubmit = async (data) => {
        let locationGroup = []
        let salesPerson = []
        let myFacility = []
        let physician = []

        const isAllDistributorsSelected = data.distributors.some(d => d.LocationGroupID === "0")
        const isAllSalesPersonSelected = data.salesPerson.some(sp => sp.id === "0")
        const isAllFacilitiesSelected = data.facilities.some(f => f.id === "0")
        const isAllPhysiciansSelected = data.physicians.some(p => p.npi === "0")

        if (isAllDistributorsSelected) {
            locationGroup = locationGroupsData.map(d => d.LocationGroupID).filter(Boolean)
        } else {
            locationGroup = data.distributors.map(d => d.LocationGroupID).filter(Boolean)
        }

        if (isAllSalesPersonSelected) {
            salesPerson = dynamicSalesPersonOptions.map(sp => sp.id).filter(id => id && id !== "0")
        } else {
            salesPerson = data.salesPerson.map(sp => sp.id).filter(id => id && id !== "0")
        }

        if (isAllFacilitiesSelected) {
            myFacility = facilitiesData.map(f => f.name).filter(Boolean)
        } else {
            myFacility = data.facilities.map(f => f.name).filter(Boolean)
        }

        if (isAllPhysiciansSelected) {
            physician = physiciansData.map(p => p.full_name).filter(Boolean)
        } else {
            physician = data.physicians.map(p => p.full_name).filter(npi => npi !== "0")
        }


        const daterange = `${format(new Date(startDateRange), 'MM-dd-yyyy')} to ${format(new Date(endDateRange), 'MM-dd-yyyy')}`
        const hideLineItems = data.hideLineItems ? 'Yes' : 'No'

        const res = await reports.fetchFilteredSalesCommissionSummaryReportInfo({
            locationGroup,
            salesPerson,
            myFacility,
            physician,
            daterange,
            hideLineItems
        })

        if (res.messageCode === 200 && res.messageType === "success") {
            localStorage.setItem('commissionSummaryReportData', JSON.stringify(res.data));
            window.open('/report/sales/commissionSummary/', '_blank');
        }

    }


    const selectedDistributors = watch('distributors')


    useEffect(() => {
        // if (selectedDistributors && selectedDistributors.length > 0) {
        //     const isDefaultSelected = selectedDistributors.some(d => d.LocationGroupID === "0");

        //     const ids = isDefaultSelected ? [] : selectedDistributors.map(d => d.LocationGroupID);

        //     reports.fetchSalesPerson(ids).then(() => {
        //         setHasFetchedFilteredData(true);
        //     });
        // }
        if (selectedDistributors && selectedDistributors.length > 0) {
            const isDefaultSelected = selectedDistributors.some(d => d.LocationGroupID === "0");
            const ids = isDefaultSelected ? [] : selectedDistributors.map(d => d.LocationGroupID);

            const areSame =
                ids.length === prevIdsRef.current.length &&
                ids.every((id, i) => id === prevIdsRef.current[i]);

            if (!areSame) {
                prevIdsRef.current = ids;
                reports.fetchSalesPerson(ids).then(() => {
                    setHasFetchedFilteredData(true);
                });
            }
        }
    }, [selectedDistributors]);


    // useEffect(() => {
    //     const isDefaultSelected = selectedDistributors?.some(d => d.LocationGroupID === "0");

    //     if (isDefaultSelected || !hasFetchedFilteredData) {
    //         setDynamicSalesPersonOptions([defaultSalesPersonOption, ...salesPersonData]);
    //         setValue('salesPerson', [defaultSalesPersonOption]);
    //     } else {
    //         if (filteredSalesPersonData && filteredSalesPersonData.length > 0) {
    //             setDynamicSalesPersonOptions([defaultSalesPersonOption, ...filteredSalesPersonData]);
    //             setValue('salesPerson', [defaultSalesPersonOption]);
    //         } else {
    //             setDynamicSalesPersonOptions([]);
    //             setValue('salesPerson', []);
    //         }
    //     }
    // }, [filteredSalesPersonData, salesPersonData, hasFetchedFilteredData, selectedDistributors, setValue]);

    // useEffect(() => {
    //     const isDefaultSelected = selectedDistributors?.some(d => d.LocationGroupID === "0");

    //     const sortedSalesData = (isDefaultSelected || !hasFetchedFilteredData)
    //         ? [...salesPersonData]
    //         : [...filteredSalesPersonData];

    //     const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

    //     const finalOptions = sorted.length > 1 ? [defaultSalesPersonOption, ...sorted] : [...sorted]
    //     console.log(finalOptions, "finalOptions")
    //     setDynamicSalesPersonOptions(finalOptions);

    //     if (isSalesRep && selectedSalesPersonId) {
    //         console.log(selectedSalesPersonId, "selectedSalesPersonId")
    //         const match = finalOptions.find(opt => opt.id === selectedSalesPersonId);
    //         if (match) {
    //             setValue('salesPerson', [match]);
    //         } else {
    //             setValue('salesPerson', finalOptions.length > 1 ? [defaultSalesPersonOption] : []);
    //         }
    //     } else {
    //         setValue('salesPerson', finalOptions.length > 1 ? [defaultSalesPersonOption] : []);
    //     }
    // }, [filteredSalesPersonData, salesPersonData, hasFetchedFilteredData, selectedDistributors, selectedSalesPersonId, setValue]);

    useEffect(() => {
        const isDefaultSelected = selectedDistributors?.some(d => d.LocationGroupID === "0");

        const sortedSalesData = (isDefaultSelected || !hasFetchedFilteredData)
            ? [...salesPersonData]
            : [...filteredSalesPersonData];

        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        setDynamicSalesPersonOptions(finalOptions);

        const match = finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId));

        if (isSalesRep && selectedSalesPersonId && match) {
            setValue('salesPerson', [match]);
        } else {
            const defaultMatch = finalOptions.find(opt => opt.isDefault);
            setValue('salesPerson', defaultMatch ? [defaultMatch] : []);
        }
    }, [
        filteredSalesPersonData,
        salesPersonData,
        hasFetchedFilteredData,
        selectedDistributors,
        selectedSalesPersonId,
        setValue
    ]);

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
                <title>{`Sales Commission Summary - Fusion Orthopedics`}</title>

                <meta
                    name="report"
                    content={`Sales Commission Summary - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Sales Commission Summary <small>Generate summary below</small>
                </Typography>
            </Box>


            <Grid className="reports-block custom-wrrpr" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>

                            <Box display="flex" flexDirection="column" >
                                {/* <Controller
                                    name="distributors"
                                    control={control}
                                    render={({ field }) => {

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const justSelected = newValue.at(-1);
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };


                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedLocationGroupsData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Distributors"
                                                        error={!!errors.distributors}
                                                        helperText={errors.distributors?.message}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault = option?.isDefault;

                                                        return (
                                                            <Chip
                                                                label={option.LocationGroupName}
                                                                {...getTagProps({ index })}
                                                                onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                sx={{
                                                                    backgroundColor: '#fdb615',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    '& .MuiChip-deleteIcon': {
                                                                        display: isDefault ? 'none' : 'inline',
                                                                    },
                                                                }}
                                                            />
                                                        );
                                                    })
                                                }
                                            />

                                        );
                                    }}
                                /> */}

                                <Controller
                                    name="distributors"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            // If user clears all → set default
                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            // If default option selected → reset to default only
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            // Remove default if others are selected
                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        // Decide initial value
                                        const value =
                                            field.value?.length > 0
                                                ? field.value
                                                : isSalesRep && selectedLocation
                                                    ? [selectedLocation]
                                                    : [defaultOption];

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    options={updatedLocationGroupsData}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    disabled={isSalesRep}
                                                    getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                                    disableClearable
                                                    openOnFocus={!isSalesRep}
                                                    readOnly={isSalesRep}
                                                    onOpen={(event) => {
                                                        // Prevent dropdown from opening if disabled
                                                        if (isSalesRep) event.preventDefault();
                                                    }}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Distributors"
                                                            error={!!errors.distributors}
                                                            helperText={errors.distributors?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                readOnly: isSalesRep,
                                                                style: {
                                                                    backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                    pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;

                                                            return (
                                                                <Chip
                                                                    label={option.LocationGroupName}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                        }
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />


                                {/* <Controller
                                    name="salesPerson"
                                    control={control}
                                    render={({ field }) => {

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const justSelected = newValue.at(-1);
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={dynamicSalesPersonOptions}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.name || option.label || ''}
                                                value={value}
                                                noOptionsText={
                                                    dynamicSalesPersonOptions.length === 0 ? "No results found" : "Loading..."
                                                }
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => parseInt(option.id) === parseInt(value.id)}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Salesperson"
                                                        error={!!errors.salesPerson}
                                                        helperText={errors.salesPerson?.message}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault = option?.isDefault;

                                                        return (
                                                            <Chip
                                                                label={option.name}
                                                                {...getTagProps({ index })}
                                                                onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                sx={{
                                                                    backgroundColor: '#fdb615',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    '& .MuiChip-deleteIcon': {
                                                                        display: isDefault ? 'none' : 'inline',
                                                                    },
                                                                }}
                                                            />
                                                        );
                                                    })
                                                }
                                            />
                                        );
                                    }}
                                /> */}

                                <Controller
                                    name="salesPerson"
                                    control={control}
                                    render={({ field }) => {
                                        const value = field.value || [];

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const justSelected = newValue.at(-1);
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    disabled={isSalesRep}
                                                    options={dynamicSalesPersonOptions}
                                                    filterSelectedOptions={false}
                                                    value={value}
                                                    onChange={handleChange}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) => option?.name || option.label || ''}
                                                    isOptionEqualToValue={(option, value) =>
                                                        parseInt(option.id) === parseInt(value.id)
                                                    }
                                                    noOptionsText={
                                                        dynamicSalesPersonOptions.length === 0 ? "No results found" : "Loading..."
                                                    }
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Salesperson"
                                                            error={!!errors.salesPerson}
                                                            helperText={errors.salesPerson?.message}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                readOnly: isSalesRep,
                                                                style: {
                                                                    backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                    pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                    renderTags={(value, getTagProps) =>
                                                        value.map((option, index) => {
                                                            const isDefault = option?.isDefault;

                                                            return (
                                                                <Chip
                                                                    label={option.name.charAt(0).toUpperCase() + option.name.slice(1)}
                                                                    {...getTagProps({ index })}
                                                                    onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                    sx={{
                                                                        backgroundColor: '#fdb615',
                                                                        color: 'white',
                                                                        fontWeight: 'bold',
                                                                        '& .MuiChip-deleteIcon': {
                                                                            display: isDefault || isSalesRep ? 'none' : 'inline',
                                                                        },
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                />
                                            </>
                                        );
                                    }}
                                />

                                <Controller
                                    name="facilities"
                                    control={control}
                                    render={({ field }) => {

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedFacilitiesData.find(opt => opt.isDefault);

                                            if (newValue.length === 0) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const justSelected = newValue.at(-1);
                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedFacilitiesData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.name || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Facility"
                                                        error={!!errors.facilities}
                                                        helperText={errors.facilities?.message}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault = option?.isDefault;

                                                        return (
                                                            <Chip
                                                                label={option.name}
                                                                {...getTagProps({ index })}
                                                                onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                sx={{
                                                                    backgroundColor: '#fdb615',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    '& .MuiChip-deleteIcon': {
                                                                        display: isDefault ? 'none' : 'inline',
                                                                    },
                                                                }}
                                                            />
                                                        );
                                                    })
                                                }
                                            />

                                        );
                                    }}
                                />



                                <Controller
                                    name="physicians"
                                    control={control}
                                    render={({ field }) => {
                                        const defaultOption = updatedPhysiciansData.find(opt => opt.isDefault);

                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedPhysiciansData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.full_name || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.npi === value.npi}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Physician"
                                                        error={!!errors.physicians}
                                                        helperText={errors.physicians?.message}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault = option?.isDefault;

                                                        return (
                                                            <Chip
                                                                label={option.full_name}
                                                                {...getTagProps({ index })}
                                                                onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                sx={{
                                                                    backgroundColor: '#fdb615',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    '& .MuiChip-deleteIcon': {
                                                                        display: isDefault ? 'none' : 'inline',
                                                                    },
                                                                }}
                                                            />
                                                        );
                                                    })
                                                }
                                            />

                                        );
                                    }}
                                />

                                <Box className="dateRange custom-date-wrrpr" ref={containerRef} sx={{ position: 'relative', overflow: 'visible', display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant='div' sx={{ pb: 2, fontSize: 18 }}>Date Range</Typography>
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
                                <FormGroup sx={{ mt: 3 }}>
                                    {/* <FormControlLabel
                                        label='Hide line items'
                                        control={
                                            <Checkbox
                                                {...register('hideLineItems')}
                                                name='Hide line items'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                            />
                                        }
                                    /> */}
                                    <Controller
                                        name="hideLineItems"
                                        control={control}
                                        defaultValue={false}
                                        render={({ field }) => (
                                            <FormControlLabel
                                                label="Hide line items"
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
                                <Button variant="contained" color="primary" type="submit" sx={{ mt: 3 }}>Run Report</Button>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>

        </div >
    )
}

export default salesCommissionSummary
