import React, { useState, forwardRef, useEffect, useRef, useMemo } from 'react'
import { Box, Button, Card, Checkbox, Grid, FormControlLabel, FormGroup, MenuItem, Typography, Chip, CircularProgress } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import { DateRangePicker } from 'rsuite'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Controller, useForm } from 'react-hook-form'
import { useRouter } from 'next/router'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'


const names = [
    { label: 'Completion', value: 'dateCompleted' },
    { label: 'Creation', value: 'dateCreated' },
    { label: 'Surgery', value: 'dateFirstShip' }
]


const salesOrderSummary = () => {


    const reports = useSalesReports()
    const [pageLoading, setPageLoading] = useState(false)
    // const { setLoading } = useSpinner()
    const router = useRouter()
    const containerRef = useRef(null)

    useEffect(() => {
        reports.fetchSalesOrderSummaryReportsInformation()
    }, [])

    useEffect(() => {
        setPageLoading(reports.loading)
        // setLoading(reports.loading)
    }, [reports.loading])



    const locationGroupsData = reports?.orderSummaryInfo?.location_groups || [];
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = reports?.orderSummaryInfo?.sales_persons || [];
    const facilitiesData = reports?.orderSummaryInfo?.my_facilities || [];
    const physiciansData = reports?.orderSummaryInfo?.my_physicians || [];
    const allPhysiciansData = reports?.orderSummaryInfo?.all_physicians || []
    const divisionsData = reports?.orderSummaryInfo?.user_divisions || [];

    const defaultOption = {
        lg_id: "0",
        lg_name: "All distributors, select one from the list",
        isDefault: true,
    };

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const defaultFacilityOption = {
        number: "0",
        name: "All Facilities, or select one from the list...",
        isDefault: true,
    }

    const defaultPhysicianOption = {
        npi: "-1",
        full_name: "All Physicians, or select one from the list...",
        isDefault: true,
    }

    const defaultDivisionOption = {
        division_id: 0,
        division_name: "All Divisions, or select one from the list...",
        isDefault: true,
    }

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];
    // const updatedSalesPersonData = [defaultSalesPersonOption, ...finalSalesPersonData];
    const updatedFacilitiesData = [defaultFacilityOption, ...facilitiesData]
    const updatedPhysiciansData = [defaultPhysicianOption, ...physiciansData]
    const updatedDivisionsData = [defaultDivisionOption, ...divisionsData]

    const isSalesRep = reports?.orderSummaryInfo?.my_role_id === 3;
    const selectedLgId = reports?.orderSummaryInfo?.selected_lg_id
    const selectedSalesPersonId = reports?.orderSummaryInfo?.selected_sales_person

    const selectedLocation = updatedLocationGroupsData.find(
        loc => String(loc.lg_id) === String(selectedLgId)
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
            includeCustomPo: false,
            reportByDate: 'dateCompleted',
            divisions: [defaultDivisionOption]
        }
    })


    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);


    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }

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

    const handleCheckboxChange = () => {
    };

    const onSubmit = async (data) => {
        let division = []
        let locationGroup = []
        let salesPerson = []
        let myFacility = []
        let physician = []
        let isAllDivisions = true
        let isAllLocationGroups = true
        let isAllSalesPersons = true
        let isAllFacilities = true
        let isAllPhysicians = true

        const isAllDivisionsSelected = data.divisions.some(d => d.division_id === "0")
        const isAllDistributorsSelected = data.distributors.some(d => d.lg_id === "0")
        const isAllSalesPersonSelected = data.salesPerson.some(sp => sp.id === "0")
        const isAllFacilitiesSelected = data.facilities.some(f => f.number === "0")
        const isAllPhysiciansSelected = data.physicians.some(p => p.full_name === 'All Physicians, or select one from the list...')

        if (divisionsData.length === 1) {
            division = divisionsData[0].division_id;
            isAllDivisions = true;
        }
        else {
            const isAllDivisionsSelected = data.divisions?.some(
                d => String(d.division_id) === "0"
            );

            if (isAllDivisionsSelected) {
                division = divisionsData.map(d => d.division_id).filter(Boolean).join(';');
                isAllDivisions = true;
            } else {
                division = data.divisions
                    .map(d => d.division_id)
                    .filter(Boolean)
                    .join(';');
                isAllDivisions = false;
            }
        }

        if (isAllDistributorsSelected) {
            locationGroup = locationGroupsData.map(d => d.lg_id).filter(Boolean)
            isAllLocationGroups = true
        } else {
            locationGroup = data.distributors.map(d => d.lg_id).filter(Boolean).join('|')
            isAllLocationGroups = false
        }

        if (isAllSalesPersonSelected) {
            salesPerson = dynamicSalesPersonOptions.map(sp => sp.id).filter(id => id && id !== "0")
            isAllSalesPersons = true
        } else {
            salesPerson = data.salesPerson.map(sp => sp.id).filter(id => id && id !== "0").join('|')
            isAllSalesPersons = false
        }

        if (isAllFacilitiesSelected) {
            myFacility = facilitiesData.map(f => f.fusion_facility_id).filter(Boolean)
            isAllFacilities = true
        } else {
            myFacility = data.facilities.map(f => f.fusion_facility_id).filter(Boolean).join('|')
            isAllFacilities = false
        }

        if (isAllPhysiciansSelected) {
            physician = allPhysiciansData
            isAllPhysicians = true
        } else {
            physician = data.physicians.map(p => p.npi).filter(npi => npi !== "0").join('|')
            isAllPhysicians = false
        }


        const daterange = `${format(new Date(startDateRange), 'MM-dd-yyyy')} to ${format(new Date(endDateRange), 'MM-dd-yyyy')}`
        const includeCustomPo = data.includeCustomPo ? 'Yes' : 'No'
        const reportByDate = data.reportByDate

        const filters = {
            division,
            locationGroup,
            salesPerson,
            myFacility,
            physician,
            daterange,
            reportByDate,
            includeCustomPo,
            isAllDivisions,
            isAllLocationGroups,
            isAllSalesPersons,
            isAllFacilities,
            isAllPhysicians,
        }

        localStorage.setItem('orderSummaryReportFilters', JSON.stringify(filters))
        window.open('/report/sales/orderSummary/', '_blank')

    }


    const selectedDistributors = watch('distributors')


    useEffect(() => {
        if (selectedDistributors && selectedDistributors.length > 0) {
            const isDefaultSelected = selectedDistributors.some(d => d.lg_id === "0");

            const ids = isDefaultSelected ? [] : selectedDistributors.map(d => d.lg_id);

            reports.fetchSalesPerson(ids).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [selectedDistributors]);

    useEffect(() => {
        const isDefaultSelected = selectedDistributors?.some(d => d.lg_id === "0");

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
    }, [filteredSalesPersonData,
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
                <title>{`Sales Order Summary - Fusion Orthopedics`}</title>

                <meta
                    name="report"
                    content={`Sales Order Summary - Fusion Orthopedics`}
                />
            </Head>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Sales Order Summary<small>Generate summary below</small>
                </Typography>
            </Box>


            <Grid className="reports-block custom-wrrpr" container spacing={1} sx={{ position: 'relative' }}>
                {pageLoading && (
                    <Box className="ModuleloaderV2">
                        <CircularProgress />
                    </Box>
                )}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>
                                {divisionsData?.length > 1 &&
                                    <Controller
                                        name="divisions"
                                        control={control}
                                        render={({ field }) => {
                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                if (newValue.length === 0) {
                                                    field.onChange([defaultDivisionOption]);
                                                    return;
                                                }

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultDivisionOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            const value =
                                                field.value?.length > 0
                                                    ? field.value
                                                    : [defaultDivisionOption];

                                            const sortedOptions = useMemo(() => {
                                                const defaultOption = updatedDivisionsData.find(opt => opt.isDefault);
                                                const others = updatedDivisionsData
                                                    .filter(opt => !opt.isDefault)
                                                    .sort((a, b) => a.division_name.localeCompare(b.division_name));

                                                return defaultOption ? [defaultOption, ...others] : others;
                                            }, [updatedDivisionsData]);

                                            return (
                                                <>
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={sortedOptions}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => option?.division_name || option.label || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.division_id === value.division_id}
                                                        disableClearable
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Divisions"
                                                                error={!!errors.divisions}
                                                                helperText={errors.divisions?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                }}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = option?.isDefault;

                                                                return (
                                                                    <Chip
                                                                        label={option.division_name}
                                                                        {...getTagProps({ index })}
                                                                        onDelete={isDefault ? undefined : getTagProps({ index }).onDelete}
                                                                        sx={{
                                                                            backgroundColor: '#fdb615',
                                                                            color: 'white',
                                                                            fontWeight: 'bold',
                                                                            '& .MuiChip-deleteIcon': {
                                                                                display: isDefault ? 'none' : 'inline'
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
                                }

                                {locationGroupsData?.length > 1 &&
                                    <Controller
                                        name="distributors"
                                        control={control}
                                        render={({ field }) => {
                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                if (newValue.length === 0) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            const value =
                                                field.value?.length > 0
                                                    ? field.value
                                                    : isSalesRep && selectedLocation
                                                        ? [selectedLocation]
                                                        : [defaultOption];


                                            const sortedOptions = useMemo(() => {
                                                const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);
                                                const others = updatedLocationGroupsData
                                                    .filter(opt => !opt.isDefault)
                                                    .sort((a, b) => a.lg_name.localeCompare(b.lg_name));

                                                return defaultOption ? [defaultOption, ...others] : others;
                                            }, [updatedLocationGroupsData]);

                                            return (
                                                <>
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={sortedOptions}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => option?.lg_name || option.label || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.lg_id === value.lg_id}
                                                        disableClearable
                                                        openOnFocus={!isSalesRep}
                                                        readOnly={isSalesRep}
                                                        onOpen={(event) => {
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
                                                                        label={option.lg_name}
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
                                }

                                <Controller
                                    name="salesPerson"
                                    control={control}
                                    render={({ field }) => {
                                        const value = field.value || [];

                                        const [inputValue, setInputValue] = React.useState('');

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

                                        const sortedOptions = useMemo(() => {
                                            const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);
                                            const others = dynamicSalesPersonOptions
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.name.localeCompare(b.name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [dynamicSalesPersonOptions]);

                                        return (
                                            <>
                                                <CustomAutocomplete
                                                    multiple
                                                    disabled={isSalesRep}
                                                    options={sortedOptions}
                                                    filterSelectedOptions={false}
                                                    value={value}
                                                    onChange={handleChange}
                                                    inputValue={inputValue}
                                                    onInputChange={(event, newInput, reason) => {
                                                        setInputValue(newInput);
                                                    }}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) => option?.name || option.label || ''}
                                                    filterOptions={(options, state) => {
                                                        const search = (state.inputValue || '').trim().toLowerCase();
                                                        if (!search) return options;
                                                        return options.filter(opt =>
                                                            (opt?.name || '').toLowerCase().includes(search) ||
                                                            (opt?.type || '').toLowerCase().includes(search)
                                                        );
                                                    }}
                                                    isOptionEqualToValue={(option, value) =>
                                                        parseInt(option?.id || -1) === parseInt(value?.id || -2)
                                                    }
                                                    noOptionsText={
                                                        sortedOptions.length === 0 ? "No results found" : "Loading..."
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

                                        const sortedOptions = React.useMemo(() => {
                                            const defaultOption = updatedFacilitiesData.find(opt => opt.isDefault);
                                            const others = updatedFacilitiesData
                                                .filter(opt => !opt.isDefault)
                                                .sort((a, b) => a.name.localeCompare(b.name));

                                            return defaultOption ? [defaultOption, ...others] : others;
                                        }, [updatedFacilitiesData]);

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={sortedOptions}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.name || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.number === value.number}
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

                                <Controller
                                    name="reportByDate"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = event => {
                                            field.onChange(event.target.value)
                                        }

                                        const value = field.value || ''

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label="Report By Date Of"
                                                id="select-report-by-date"
                                                value={value}
                                                onChange={handleChange}
                                                error={!!errors.reportByDate}
                                                helperText={errors.reportByDate?.message}
                                                sx={{ mb: 6 }}
                                            >
                                                {names.map(option => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        )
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
                                    <Controller
                                        name="includeCustomPo"
                                        control={control}
                                        defaultValue={false}
                                        render={({ field }) => (
                                            <FormControlLabel
                                                label="Include Customer PO"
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
        </div>
    )
}

export default salesOrderSummary
