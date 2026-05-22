import React, { useState, forwardRef, useEffect, useRef, useMemo } from 'react'
import { Box, Button, Card, Checkbox, Grid, FormControlLabel, CircularProgress, FormGroup, MenuItem, Typography, Chip } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import { DateRangePicker } from 'rsuite'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { id } from 'date-fns/locale'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import { useRouter } from 'next/router'
import { useDashboardAnalytics } from 'src/hooks/dashboards/DashboardAnalytics';


const salesCommissionSummary = () => {

    const reports = useSalesReports()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const router = useRouter()
    const containerRef = useRef(null)
    const prevIdsRef = useRef([]);
    const didMountRef = useRef(false);
    const productCategory = useDashboardAnalytics()


    useEffect(() => {
        reports.fetchSalesCommissionSummaryReportsInformation()
    }, [])

    useEffect(() => {
        // setLoading(reports.loading || productCategory.loading)
        setPageLoading(reports.loading || productCategory.loading)
    }, [reports.loading, productCategory.loading])



    const locationGroupsData = reports?.reportsInfo?.location_groups || [];
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = reports?.reportsInfo?.sales_persons || [];
    const facilitiesData = reports?.reportsInfo?.my_facilities || [];
    const physiciansData = reports?.reportsInfo?.my_physicians || [];
    const allPhysiciansData = reports?.reportsInfo?.all_physicians || []
    const divisionsData = reports?.reportsInfo?.user_divisions || [];
    const myRole = reports?.reportsInfo?.my_role_id || null
    const isSalesNational = myRole === 28

    const didMountDivisionRef = useRef(false);
    const prevDivisionIdRef = useRef(null);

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

    const isSalesRep = reports?.reportsInfo?.my_role_id === 3;
    const selectedLgId = reports?.reportsInfo?.selected_lg_id
    const selectedSalesPersonId = reports?.reportsInfo?.selected_sales_person

    const selectedLocation = updatedLocationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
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
            hideLineItems: false,
            divisions: [defaultDivisionOption]
        }
    })

    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);

    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
    const [dynamicLocationGroupsData, setDynamicLocationGroupsData] = useState([])
    const isFilteredRef = useRef(false);
    const hasDynamicLocationGroupsLength = dynamicLocationGroupsData.some(item => item.lg_id !== "0");

    const memoUpdatedLocationGroupsData = useMemo(() => {
        return updatedLocationGroupsData;
    }, [JSON.stringify(updatedLocationGroupsData)]);

    useEffect(() => {
        if (!memoUpdatedLocationGroupsData) return;
        if (isFilteredRef.current) return;

        setDynamicLocationGroupsData(memoUpdatedLocationGroupsData);
    }, [memoUpdatedLocationGroupsData]);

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
        const hideLineItems = data.hideLineItems ? 'Yes' : 'No'

        const filters = {
            division,
            locationGroup,
            salesPerson,
            myFacility,
            physician,
            daterange,
            hideLineItems,
            isAllDivisions,
            isAllLocationGroups,
            isAllSalesPersons,
            isAllFacilities,
            isAllPhysicians,
        };
        localStorage.setItem('commissionSummaryReportFilters', JSON.stringify(filters));

        window.open('/report/sales/commissionSummary/', '_blank');
    }


    const watchedDistributors = useWatch({ control, name: 'distributors' }) || [];
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];
    const watchedDivision = useWatch({ control, name: 'divisions' }) || [];

    const divisionId = (() => {
        if (!watchedDivision || watchedDivision.length === 0) return null;

        const hasAllSelected = watchedDivision.some(d => d.division_id === 0);
        if (hasAllSelected) {
            return divisionsData
                ?.map(d => d.division_id)
                .join(';');
        }

        return watchedDivision
            .map(d => d.division_id)
            .join(';');
    })();


    useEffect(() => {
        if (isSalesNational) {
            if (!didMountDivisionRef.current) {
                didMountDivisionRef.current = true;
                prevDivisionIdRef.current = divisionId;
                return;
            }
            if (prevDivisionIdRef.current === divisionId) return;

            if (divisionId == null) return;

            prevDivisionIdRef.current = divisionId;

            const idsToSend =
                divisionId === 0
                    ? divisionsData?.map((item) => item.division_id).join(';')
                    : [divisionId];

            productCategory.fetchFilteredDivisions(idsToSend).then((res) => {
                setDynamicSalesPersonOptions([])
                setDynamicLocationGroupsData([])

                if (!res) return;

                const sortedDistributors = res?.data?.location_groups?.sort((a, b) =>
                    a.lg_name.localeCompare(b.lg_name)
                );

                const finalDistributors = [defaultOption, ...sortedDistributors];

                const sortedSales = res?.data?.sales_persons?.sort((a, b) =>
                    a.name.localeCompare(b.name)
                );

                const finalSalespersons = [defaultSalesPersonOption, ...sortedSales];

                isFilteredRef.current = true;
                setDynamicLocationGroupsData(finalDistributors)
                setDynamicSalesPersonOptions(finalSalespersons);

                setValue("distributors", [defaultOption], { shouldValidate: false });
                setValue("salesPerson", [defaultSalesPersonOption], { shouldValidate: false });
            });
        }
    }, [isSalesNational, divisionId]);

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        const currentIds = watchedDistributors?.map(d => d.lg_id).sort();
        const prevIds = prevIdsRef.current;

        const areSame =
            currentIds.length === prevIds.length &&
            currentIds.every((id, idx) => id === prevIds[idx]);

        if (!areSame) {
            prevIdsRef.current = currentIds;

            const isDefaultSelected = currentIds.includes("0");
            const idsToSend = isDefaultSelected ? [] : currentIds;

            reports.fetchSalesPerson(idsToSend).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributors]);


    const arraysAreEqual = (arr1 = [], arr2 = []) =>
        arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));


    useEffect(() => {
        const isDefaultSelected = watchedDistributors.some(d => d.lg_id === "0");

        const sortedSalesData =
            isDefaultSelected || !hasFetchedFilteredData
                ? [...salesPersonData]
                : [...filteredSalesPersonData];

        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        setDynamicSalesPersonOptions(prev => {
            const optionsEqual =
                prev.length === finalOptions.length &&
                prev.every((opt, i) => String(opt.id) === String(finalOptions[i].id));
            return optionsEqual ? prev : finalOptions;
        });

        const allSelectedValid = watchedSalesPerson.every(sel =>
            finalOptions.some(opt => String(opt.id) === String(sel.id))
        );

        let intended = [];

        if (allSelectedValid && watchedSalesPerson.length > 0) {
            intended = watchedSalesPerson;
        } else {
            const fallback =
                isSalesRep && selectedSalesPersonId
                    ? finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId))
                    : finalOptions.find(opt => opt.isDefault);

            if (fallback) {
                intended = [fallback];
            }
        }

        if (!arraysAreEqual(watchedSalesPerson, intended)) {
            setValue('salesPerson', intended, {
                shouldValidate: false,
                shouldDirty: false,
            });
        }
    }, [
        filteredSalesPersonData,
        salesPersonData,
        hasFetchedFilteredData,
        selectedSalesPersonId,
        isSalesRep,
        watchedDistributors?.map(d => d.lg_id).join(','),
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

    // const renderCount = useRef(0);
    // useEffect(() => {
    //     renderCount.current += 1;
    //     console.log("Render count:", renderCount.current);
    // });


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


            <Grid className="reports-block custom-wrrpr" container spacing={1} sx={{ position: 'relative' }}>
                {pageLoading && (
                    <Box className="ModuleloaderV2">
                        <CircularProgress />
                    </Box>
                )}
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>

                            <Box display="flex" flexDirection="column" >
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

                                {hasDynamicLocationGroupsLength &&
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
                                                const defaultOption = dynamicLocationGroupsData.find(opt => opt.isDefault);
                                                const others = dynamicLocationGroupsData
                                                    .filter(opt => !opt.isDefault)
                                                    .sort((a, b) => a.lg_name.localeCompare(b.lg_name));

                                                return defaultOption ? [defaultOption, ...others] : others;
                                            }, [dynamicLocationGroupsData]);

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

                                        const sortedOptions = useMemo(() => {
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
