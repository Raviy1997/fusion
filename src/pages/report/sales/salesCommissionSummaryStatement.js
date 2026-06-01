import React, { useState, forwardRef, useEffect, useRef, useMemo } from 'react'
import { Box, Button, Card, Grid, MenuItem, Typography, Chip, CircularProgress } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { format, startOfMonth, endOfMonth, addMonths, isBefore } from 'date-fns'
import { useRouter } from 'next/router'


// rolling 12 months starting from Dec 2025 forward
const generateMonthOptions = () => {
    const options = []
    const start = new Date(2025, 11, 1) // Dec 2025
    const now = new Date()
    const currentMonth = startOfMonth(now)

    // go up to 12 months from start, but not past current month
    for (let i = 0; i < 12; i++) {
        const monthDate = addMonths(start, i)
        if (isBefore(currentMonth, monthDate)) break
        options.push({
            value: format(monthDate, 'yyyy-MM'),
            label: format(monthDate, 'MMMM yyyy'),
            start: startOfMonth(monthDate),
            end: endOfMonth(monthDate)
        })
    }

    return options.reverse()
}


const salesCommissionSummary = () => {

    const reports = useSalesReports()
    const [pageLoading, setPageLoading] = useState(false)
    const { setLoading } = useSpinner()
    const router = useRouter()
    const containerRef = useRef(null)
    const prevIdsRef = useRef(null);
    const didMountRef = useRef(false);

    const monthOptions = useMemo(() => generateMonthOptions(), [])

    const [selectedMonth, setSelectedMonth] = useState(monthOptions[0]?.value || '')


    useEffect(() => {
        reports.fetchSalesCommissionSummaryReportsInformation()
    }, [])

    // useEffect(() => {
    //     setLoading(reports.loading)
    // }, [reports.loading])
    useEffect(() => {
        setPageLoading(reports.loading)
    }, [reports.loading])



    const locationGroupsData = reports?.reportsInfo?.location_groups || [];
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = reports?.reportsInfo?.sales_persons || [];
    const divisionsData = reports?.reportsInfo?.user_divisions || [];

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const defaultDivisionOption = {
        division_id: 0,
        division_name: "All Divisions, or select one from the list...",
        isDefault: true,
    }

    const updatedDivisionsData = [defaultDivisionOption, ...divisionsData]

    const isSalesRep = reports?.reportsInfo?.my_role_id === 3;
    const selectedLgId = reports?.reportsInfo?.selected_lg_id
    const selectedSalesPersonId = reports?.reportsInfo?.selected_sales_person
    const isSingleSelectMode = locationGroupsData.length > 12;

    const selectedLocation = locationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
    );

    const multiSelectDefaultOption = {
        lg_id: "0",
        lg_name: "All distributors, select one from the list",
        isDefault: true,
    };

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            distributors: isSalesRep && selectedLocation
                ? (isSingleSelectMode ? selectedLocation : [selectedLocation])
                : (isSingleSelectMode ? null : [multiSelectDefaultOption]),
            salesPerson: [],
            divisions: [defaultDivisionOption]
        }
    })

    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', isSingleSelectMode ? selectedLocation : [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);

    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);


    const onSubmit = async (data) => {
        let division = []
        let locationGroup = []
        let salesPerson = []
        let isAllDivisions = true
        let isAllLocationGroups = false
        let isAllSalesPersons = true

        const isAllSalesPersonSelected = data.salesPerson.some(sp => sp.id === "0")

        if (divisionsData.length === 1) {
            division = divisionsData[0].division_id;
            isAllDivisions = true;
        } else {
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

        if (isSingleSelectMode) {
            locationGroup = data.distributors?.lg_id ? [data.distributors.lg_id] : []
            isAllLocationGroups = false
        } else {
            const isAllDistributorsSelected = data.distributors.some(d => d.lg_id === "0")
            if (isAllDistributorsSelected) {
                locationGroup = locationGroupsData.map(d => d.lg_id).filter(Boolean)
                isAllLocationGroups = true
            } else {
                locationGroup = data.distributors.map(d => d.lg_id).filter(Boolean).join('|')
                isAllLocationGroups = false
            }
        }

        if (isAllSalesPersonSelected) {
            salesPerson = dynamicSalesPersonOptions.map(sp => sp.id).filter(id => id && id !== "0")
            isAllSalesPersons = true
        } else {
            salesPerson = data.salesPerson.map(sp => sp.id).filter(id => id && id !== "0").join('|')
            isAllSalesPersons = false
        }

        // build date range from single month
        const monthObj = monthOptions.find(m => m.value === selectedMonth)
        const daterange = `${format(monthObj.start, 'MM-dd-yyyy')} to ${format(monthObj.end, 'MM-dd-yyyy')}`

        const filters = {
            division,
            locationGroup,
            salesPerson,
            myFacility: [],
            physician: [],
            daterange,
            hideLineItems: 'No',
            isAllDivisions,
            isAllLocationGroups,
            isAllSalesPersons,
            isAllFacilities: true,
            isAllPhysicians: true,
        };
        localStorage.setItem('commissionSummaryReportFilters', JSON.stringify(filters));

        window.open('/report/sales/commissionSummarystatement/', '_blank');
    }


    const watchedDistributor = useWatch({ control, name: 'distributors' });
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        // normalize to a comparable key regardless of single vs multi mode
        const currentKey = isSingleSelectMode
            ? (watchedDistributor?.lg_id || null)
            : (Array.isArray(watchedDistributor) ? watchedDistributor.map(d => d.lg_id).sort().join(',') : '');

        const prevKey = prevIdsRef.current;

        if (currentKey !== prevKey) {
            prevIdsRef.current = currentKey;
            const idsToSend = isSingleSelectMode
                ? (watchedDistributor?.lg_id ? [watchedDistributor.lg_id] : [])
                : (Array.isArray(watchedDistributor)
                    ? watchedDistributor.filter(d => d.lg_id !== '0').map(d => d.lg_id)
                    : []);
            reports.fetchSalesPerson(idsToSend).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributor]);


    const arraysAreEqual = (arr1 = [], arr2 = []) =>
        arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));


    useEffect(() => {
        const noDistributorSelected = isSingleSelectMode
            ? !watchedDistributor?.lg_id
            : !watchedDistributor || watchedDistributor.some(d => d.lg_id === '0');

        const sortedSalesData =
            noDistributorSelected || !hasFetchedFilteredData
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
        isSingleSelectMode ? watchedDistributor?.lg_id : (Array.isArray(watchedDistributor) ? watchedDistributor.map(d => d.lg_id).join(',') : ''),
    ]);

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
                    Sales Commission Statements <small>View monthly Commission statements</small>
                </Typography>
            </Box>


            <Grid className="reports-block custom-wrrpr" container spacing={1} sx={{ position: 'relative' }}>
                {pageLoading && (
                    <Box className="ModuleloaderV2">
                        <CircularProgress color="warning" />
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
                                <Controller
                                    name="distributors"
                                    control={control}
                                    rules={isSingleSelectMode ? { required: 'Please select a distributor' } : {}}
                                    render={({ field }) => {
                                        const sortedOptionsSingle = useMemo(() => {
                                            return [...locationGroupsData].sort((a, b) =>
                                                a.lg_name.localeCompare(b.lg_name)
                                            );
                                        }, [locationGroupsData]);


                                        const sortedOptionsMulti = useMemo(() => {
                                            const others = [...locationGroupsData].sort((a, b) =>
                                                a.lg_name.localeCompare(b.lg_name)
                                            );
                                            return [multiSelectDefaultOption, ...others];
                                        }, [locationGroupsData]);

                                        if (isSingleSelectMode) {
                                            return (
                                                <CustomAutocomplete
                                                    options={sortedOptionsSingle}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    disabled={isSalesRep}
                                                    getOptionLabel={(option) => option?.lg_name || ''}
                                                    value={field.value || null}
                                                    onChange={(_, newValue) => field.onChange(newValue)}
                                                    isOptionEqualToValue={(option, value) => option.lg_id === value.lg_id}
                                                    disableClearable
                                                    openOnFocus={!isSalesRep}
                                                    readOnly={isSalesRep}
                                                    onOpen={(event) => {
                                                        if (isSalesRep) event.preventDefault();
                                                    }}
                                                    renderInput={(params) => {
                                                        const hasValue = !!field.value?.lg_name;
                                                        return (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Distributor"
                                                                placeholder={hasValue ? '' : 'Select a Distributor...'}
                                                                error={!!errors.distributors}
                                                                helperText={errors.distributors?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                    readOnly: isSalesRep,
                                                                    startAdornment: hasValue && !params.inputProps['aria-expanded'] ? (
                                                                        <Chip
                                                                            label={field.value.lg_name}
                                                                            sx={{ backgroundColor: '#fdb615', color: 'white', fontWeight: 'bold', mr: 0.5, maxWidth: '90%' }}
                                                                        />
                                                                    ) : null,
                                                                    style: {
                                                                        backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                        pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                    }
                                                                }}
                                                                inputProps={{
                                                                    ...params.inputProps,
                                                                    style: {
                                                                        ...(params.inputProps?.style || {}),
                                                                        opacity: hasValue && !params.inputProps['aria-expanded'] ? 0 : 1,
                                                                        width: hasValue && !params.inputProps['aria-expanded'] ? 0 : undefined,
                                                                    }
                                                                }}
                                                            />
                                                        );
                                                    }}

                                                />
                                            );
                                        }

                                        // multi-select mode (<=12 distributors)
                                        const handleChangeMulti = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);
                                            if (newValue.length === 0) { field.onChange([multiSelectDefaultOption]); return; }
                                            if (justSelected?.isDefault) { field.onChange([multiSelectDefaultOption]); return; }
                                            field.onChange(newValue.filter(opt => !opt?.isDefault));
                                        };

                                        const multiValue = Array.isArray(field.value) && field.value.length > 0
                                            ? field.value
                                            : isSalesRep && selectedLocation ? [selectedLocation] : [multiSelectDefaultOption];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={sortedOptionsMulti}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                disabled={isSalesRep}
                                                getOptionLabel={(option) => option?.lg_name || option.label || ''}
                                                value={multiValue}
                                                onChange={handleChangeMulti}
                                                isOptionEqualToValue={(option, value) => option.lg_id === value.lg_id}
                                                disableClearable
                                                openOnFocus={!isSalesRep}
                                                readOnly={isSalesRep}
                                                onOpen={(event) => { if (isSalesRep) event.preventDefault(); }}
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
                                        );
                                    }}
                                />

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

                                {/* single month date range with only up until dec and rolling. Max months of 12 */}
                                <Typography variant='div' sx={{ pb: 1, fontSize: 18 }}>Statement Month</Typography>
                                <Box sx={{ display: 'flex', gap: 2, mb: 0, padding: '0 !important' }}>
                                    <CustomTextField
                                        select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        sx={{ flex: 1, padding: 0 }}
                                    >
                                        {monthOptions.map((opt) => (
                                            <MenuItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                </Box>

                                <Button variant="contained" color="primary" type="submit" sx={{ mt: 3 }}>Run Report</Button>


                                <Typography variant="body2" sx={{ color: '#717273', fontStyle: 'italic', mt: 5, textAlign: 'center' }}>
                                    This report is in beta testing and may contain errors or incomplete information
                                </Typography>
                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>

        </div >
    )
}

export default salesCommissionSummary