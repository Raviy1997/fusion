import React, { useState, forwardRef, useEffect, useMemo, useRef } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography, Chip,CircularProgress } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useRouter } from 'next/router'
import { useSpinner } from 'src/context/SpinnerContext'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { Controller, useForm, useWatch } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { DateRangePicker } from 'rsuite'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import { regions } from 'src/hooks/settings/regions'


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


const salesOrderSummary = () => {


    const reports = useSalesReports()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const router = useRouter()
    const billFacility = useBillFacility()
    const didMountRef = useRef(false);
    const prevIdsRef = useRef([]);

    useEffect(() => {
        reports.fetchItemizedSales()
    }, [])

    useEffect(() => {
        setPageLoading(reports.loading || billFacility.loading)
        // setLoading(reports.loading || billFacility.loading)
    }, [reports.loading, billFacility.loading])

    const facilitiesData = reports?.filteredItemizedSales?.customers || [];
    const productNumbersData = reports?.filteredItemizedSales?.products_list || [];
    const zipData = reports?.filteredItemizedSales?.zipcode_list || []
    const stateData = (reports?.filteredItemizedSales?.state_list || []).sort((a, b) =>
        a.name.localeCompare(b.name)
    );
    const zipControllerShow = reports?.filteredItemizedSales?.is_zip_field_visible
    const divisionsData = reports?.filteredItemizedSales?.user_divisions || [];
    const allRegions = reports?.filteredItemizedSales?.na_regions || []
    const idnsData = (reports?.filteredNetworkByFacility?.idns ?? reports?.filteredItemizedSales?.idns) || []
    const gposData = (reports?.filteredNetworkByFacility?.gpos ?? reports?.filteredItemizedSales?.gpos) || []

    const defaultStateOption = {
        number: "0",
        name: "All states, select one from the list...",
        isDefault: true,
    }

    const defaultFacilityOption = {
        number: "0",
        name: "All Facilities, or select one from the list...",
        isDefault: true,
    }

    const defaultProductNumber = {
        num: "All items, select one from the list",
        description: "",
        isDefault: true,
    }

    const defaultZipOption = {
        num: "All zips, select one from the list",
        description: "",
        isDefault: true,
    }

    const defaultDivisionOption = {
        division_id: 0,
        division_name: "All Divisions, or select one from the list...",
        isDefault: true,
    }

    const defaultRegionOption = {
        id: "0",
        region_name: "All Regions",
        isDefault: true,
    };

    const defaultIDNOption = {
        network_id: "0",
        name: "All IDNs, or select one from the list...",
        isDefault: true,
    };

    const defaultGPOOption = {
        network_id: "0",
        name: "All GPOs, or select one from the list...",
        isDefault: true,
    };

    const updatedStateData = [defaultStateOption, ...stateData]
    const updatedFacilitiesData = [defaultFacilityOption, ...facilitiesData]
    // const productItemNumbersData = [defaultProductNumber, ...productNumbersData]
    const updatedZipData = [defaultZipOption, ...zipData]
    // const productItemNumbersData = [defaultProductNumber, ...productNumbersData]
    const updatedDivisionsData = [defaultDivisionOption, ...divisionsData]
    const updatedIDNSData = [defaultIDNOption, ...idnsData]
    const updatedGPOSData = [defaultGPOOption, ...gposData]

    const defaultSelectedRegion = useMemo(() => {
        if (allRegions?.length === 1) {
            return allRegions[0];
        }
        return defaultRegionOption;
    }, [allRegions]);

    const updatedRegionsData = useMemo(() => {
        if (allRegions?.length === 1) {
            return allRegions;
        }

        return [defaultRegionOption, ...(allRegions || [])];
    }, [allRegions]);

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
            state: [defaultStateOption],
            zip: [defaultZipOption],
            facilities: [defaultFacilityOption],
            productItemNumbers: [defaultProductNumber],
            divisions: [defaultDivisionOption],
            regions: [defaultRegionOption],
            idn: [defaultIDNOption],
            gpo: [defaultGPOOption]
        }
    })

    const watchedFacilities = useWatch({ control, name: 'facilities' }) || [];

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        const currentIds = watchedFacilities
            ?.map(d => String(d.fusion_facility_id || d.number))
            .sort();

        const prevIds = prevIdsRef.current;

        const areSame =
            currentIds.length === prevIds.length &&
            currentIds.every((id, idx) => id === prevIds[idx]);

        if (!areSame) {
            prevIdsRef.current = currentIds;

            const isDefaultSelected = currentIds.includes("0");

            const idsToSend = isDefaultSelected
                ? facilitiesData.map(f => String(f.fusion_facility_id)).join(';')
                : currentIds.join(';');

            reports.fetchFilteredNetworkByFacility(idsToSend);
        }
    }, [watchedFacilities]);

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])
    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));
    const [resProductNumbersData, setResProductNumbersData] = useState([]);
    const [resFilteredZipsData, setFilteredZipsData] = useState([]);

    const productItemNumbersData = useMemo(() => {
        const source =
            resProductNumbersData?.length > 0
                ? resProductNumbersData
                : productNumbersData;

        return [defaultProductNumber, ...source];
    }, [resProductNumbersData, productNumbersData, defaultProductNumber]);


    const zipsData = useMemo(() => {
        const source =
            resFilteredZipsData?.length > 0
                ? resFilteredZipsData
                : zipData;

        return [defaultZipOption, ...source];
    }, [resFilteredZipsData, zipData, defaultZipOption]);


    const handleChange = event => {
        setPersonName(event.target.value)
    }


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

    const onSubmit = async (data) => {
        let myDivision = []
        let myState = []
        let myZips = []
        let myRegions = []
        let myFacility = []
        let myProductItemNumbers = []
        let idns = []
        let gpos = []

        const isAllDivisionsSelected = data.divisions.some(d => d.division_id === "0")
        const isAllStateSelected = data.state.some(f => f.number === "0")
        const isAllZipSelected = data.zip?.some(z => z?.isDefault);
        const isAllRegionsSelected = data.regions.some(f => f.id === "0")
        const isAllFacilitiesSelected = data.facilities.some(f => f.number === "0")
        const isAllProductItemNumbersSelected = data.productItemNumbers.some(f => f.num === "All items, select one from the list")
        const isAllIDNsSelected = data.idn.some(f => f.network_id === "0")
        const isAllGPOsSelected = data.gpo.some(f => f.network_id === "0")

        if (divisionsData.length === 1) {
            myDivision = divisionsData[0].division_id;
        }
        else {
            const isAllDivisionsSelected = data.divisions?.some(
                d => String(d.division_id) === "0"
            );

            if (isAllDivisionsSelected) {
                myDivision = divisionsData.map(d => d.division_id).filter(Boolean).join(';');
            } else {
                myDivision = data.divisions
                    .map(d => d.division_id)
                    .filter(Boolean)
                    .join(';');
            }
        }

        if (isAllStateSelected) {
            myState = stateData.map(f => f.name).filter(Boolean)
        } else {
            myState = data.state.map(f => f.name).filter(Boolean)
        }

        if (isAllRegionsSelected) {
            myRegions = allRegions.map(f => f.id).filter(Boolean)
        } else {
            myRegions = data.regions.map(f => f.id).filter(Boolean)
        }

        if (isAllZipSelected) {
            myZips = zipsData
                .filter(z => !z?.isDefault)
                .map(z => typeof z === "string" ? z : z?.num)
                .filter(Boolean);
        } else {
            myZips = data.zip
                .map(f => (typeof f === "string" ? f : f.num))
                .filter(Boolean);
        }

        if (isAllFacilitiesSelected) {
            myFacility = facilitiesData.map(f => f.fusion_facility_id).filter(Boolean)
        } else {
            myFacility = data.facilities.map(f => f.fusion_facility_id).filter(Boolean)
        }

        if (isAllProductItemNumbersSelected) {
            myProductItemNumbers = productNumbersData.map(f => f.num).filter(Boolean)
        } else {
            myProductItemNumbers = data.productItemNumbers.map(f => f.num).filter(Boolean)
        }

        if (isAllIDNsSelected) {
            idns = idnsData.map(f => f.network_id).filter(Boolean)
        } else {
            idns = data.idn.map(f => f.network_id).filter(Boolean)
        }

        if (isAllGPOsSelected) {
            gpos = gposData.map(f => f.network_id).filter(Boolean)
        } else {
            gpos = data.gpo.map(f => f.network_id).filter(Boolean)
        }

        const daterange = `${format(new Date(startDateRange), 'MM-dd-yyyy')} to ${format(new Date(endDateRange), 'MM-dd-yyyy')}`

        const filters = {
            myDivision,
            myState,
            myZips,
            myRegions,
            myFacility,
            myProductItemNumbers,
            idns,
            gpos,
            daterange,
        }

        localStorage.setItem('itemizesSalesReportData', JSON.stringify(filters))
        window.open('/report/sales/itemizedReport/', '_blank');
    }


    return (
        <div>
            <Head>
                <title>{`Itemized Sales - Fusion Orthopedics`}</title>

                <meta
                    name="report"
                    content={`Itemized Sales - Fusion Orthopedics`}
                />
            </Head>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Itemized Sales Report<small>Generate report below</small>
                </Typography>
            </Box>


            <Grid className="reports-block" container spacing={1} sx={{ position: 'relative' }}>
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
                                            const handleChange = async (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                if (!newValue.length) {
                                                    field.onChange([defaultDivisionOption]);

                                                    const allDivisionIds = divisionsData
                                                        .map(d => d.division_id)
                                                        .filter(Boolean)
                                                        .join(';');

                                                    await reports.fetchFilteredZipsByRegions(allDivisionIds, true);
                                                    return;
                                                }

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultDivisionOption]);

                                                    const allDivisionIds = divisionsData
                                                        .map(d => d.division_id)
                                                        .filter(Boolean)
                                                        .join(';');

                                                    const res = await billFacility.fetchProductsByDivision(allDivisionIds, true);
                                                    if (res?.messageCode === 200 && res?.messageType === 'success') {
                                                        setResProductNumbersData(res?.data?.products || []);
                                                    }
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);

                                                const divisionIds = filtered
                                                    .map(d => d.division_id)
                                                    .filter(Boolean)
                                                    .join(';');

                                                try {
                                                    const res = await billFacility.fetchProductsByDivision(divisionIds, true);
                                                    if (res?.messageCode === 200 && res?.messageType === 'success') {
                                                        setResProductNumbersData(res?.data?.products || []);
                                                    }
                                                } catch (err) {
                                                    console.error('Failed to fetch products:', err);
                                                }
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
                                                        slotProps={{
                                                            popper: {
                                                                sx: {
                                                                    zIndex: 1
                                                                }
                                                            }
                                                        }}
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
                                    name="state"
                                    control={control}
                                    render={({ field }) => {

                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedStateData.find(opt => opt.isDefault);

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
                                                options={updatedStateData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.name || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.name === value.name}
                                                slotProps={{
                                                    popper: {
                                                        sx: {
                                                            zIndex: 1
                                                        }
                                                    }
                                                }}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Select State"
                                                        error={!!errors.state}
                                                        helperText={errors.state?.message}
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

                                {zipControllerShow && (
                                    <>

                                        <Controller
                                            name="regions"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = async (_, newValue = []) => {
                                                    const justSelected = newValue.at(-1);

                                                    if (!newValue.length) {
                                                        field.onChange([defaultSelectedRegion]);

                                                        const allRegionsIds = updatedRegionsData
                                                            .map(d => d.id)
                                                            .filter(Boolean)
                                                            .join(';');

                                                        await reports.fetchFilteredZipsByRegions(allRegionsIds);
                                                        return;
                                                    }

                                                    if (justSelected?.isDefault) {
                                                        field.onChange([defaultSelectedRegion]);

                                                        const allRegionsIds = updatedRegionsData
                                                            .filter(d => String(d.id) !== '0')
                                                            .map(d => String(d.id))
                                                            .join(';');

                                                        const res = await reports.fetchFilteredZipsByRegions(allRegionsIds);
                                                        if (res?.messageCode === 200 && res?.messageType === 'success') {
                                                            setFilteredZipsData(res?.data?.na_region_zips || []);
                                                        }
                                                        return;
                                                    }

                                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                                    field.onChange(filtered);

                                                    const allRegionsIds = filtered
                                                        .map(d => d.id)
                                                        .filter(Boolean)
                                                        .join(';');

                                                    try {
                                                        const res = await reports.fetchFilteredZipsByRegions(allRegionsIds);
                                                        if (res?.messageCode === 200 && res?.messageType === 'success') {
                                                            setFilteredZipsData(res?.data?.na_region_zips || []);
                                                        }
                                                    } catch (err) {
                                                        console.error('Failed to fetch products:', err);
                                                    }
                                                };

                                                const value =
                                                    Array.isArray(field.value) && field.value.length > 0
                                                        ? field.value
                                                        : [defaultSelectedRegion];

                                                const sortedOptions = useMemo(() => {
                                                    const defaultOption = updatedRegionsData.find(opt => opt.isDefault);

                                                    const others = updatedRegionsData
                                                        .filter(opt => !opt.isDefault)
                                                        .sort((a, b) => a.region_name.localeCompare(b.region_name));

                                                    return defaultOption ? [defaultOption, ...others] : others;
                                                }, [updatedRegionsData]);

                                                return (
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={sortedOptions}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => option?.region_name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        disableClearable
                                                        slotProps={{
                                                            popper: {
                                                                sx: {
                                                                    zIndex: 1
                                                                }
                                                            }
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Regions"
                                                                error={!!errors.regions}
                                                                helperText={errors.regions?.message}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = option?.isDefault;

                                                                return (
                                                                    <Chip
                                                                        key={option.id}
                                                                        label={option.region_name}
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
                                                );
                                            }}
                                        />

                                        <Controller
                                            name="zip"
                                            control={control}
                                            render={({ field }) => {
                                                const defaultOption = zipsData.find(
                                                    (opt) => typeof opt === "object" && opt.isDefault
                                                );

                                                const handleChange = (_, newValue = []) => {
                                                    if (newValue.length === 0) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    const justSelected = newValue.at(-1);

                                                    if (typeof justSelected === "object" && justSelected?.isDefault) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    const filtered = newValue.filter(
                                                        (opt) => !(typeof opt === "object" && opt.isDefault)
                                                    );
                                                    field.onChange(filtered);
                                                };

                                                const value = field.value || [defaultOption];

                                                const [visibleCount, setVisibleCount] = React.useState(200);
                                                const [searchTerm, setSearchTerm] = React.useState("");
                                                const [inputValue, setInputValue] = React.useState("");
                                                const listboxRef = React.useRef(null);
                                                const scrollPosRef = React.useRef(0);

                                                const debouncedSearchTerm = React.useMemo(() => searchTerm, [searchTerm]);

                                                const searchedData = React.useMemo(() => {
                                                    if (!debouncedSearchTerm) return zipsData;
                                                    const term = debouncedSearchTerm.toLowerCase();
                                                    return zipsData.filter((opt) => {
                                                        if (typeof opt === "string") {
                                                            return opt.toLowerCase().includes(term);
                                                        } else if (typeof opt === "object" && opt.num) {
                                                            return opt.num.toLowerCase().includes(term);
                                                        }
                                                        return false;
                                                    });
                                                }, [zipsData, debouncedSearchTerm]);


                                                const filteredOptions = React.useMemo(() => {
                                                    if (searchTerm) return searchedData;
                                                    return searchedData.slice(0, visibleCount);
                                                }, [searchedData, visibleCount, searchTerm]);

                                                React.useEffect(() => {
                                                    if (listboxRef.current) {
                                                        listboxRef.current.scrollTop = scrollPosRef.current;
                                                    }
                                                }, [visibleCount]);

                                                return (
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={filteredOptions}
                                                        value={value}
                                                        inputValue={inputValue}
                                                        onInputChange={(event, newInput) => {
                                                            setInputValue(newInput);
                                                            setSearchTerm(newInput);
                                                            setVisibleCount(200);
                                                        }}
                                                        onChange={handleChange}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: "100%", mb: 6 }}
                                                        getOptionLabel={(option) =>
                                                            typeof option === "string" ? option : option.num
                                                        }
                                                        isOptionEqualToValue={(option, value) =>
                                                            typeof option === "string" ? option === value : option.num === value.num
                                                        }
                                                        slotProps={{
                                                            popper: {
                                                                sx: {
                                                                    zIndex: 1
                                                                }
                                                            }
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Select Zip"
                                                                error={!!errors.zip}
                                                                helperText={errors.zip?.message}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = typeof option === "object" && option?.isDefault;
                                                                const label = typeof option === "string" ? option : option.num;
                                                                return (
                                                                    <Chip
                                                                        key={index}
                                                                        label={label}
                                                                        {...getTagProps({ index })}
                                                                        onDelete={
                                                                            isDefault ? undefined : getTagProps({ index }).onDelete
                                                                        }
                                                                        sx={{
                                                                            backgroundColor: "#fdb615",
                                                                            color: "white",
                                                                            fontWeight: "bold",
                                                                            "& .MuiChip-deleteIcon": {
                                                                                display: isDefault ? "none" : "inline",
                                                                            },
                                                                        }}
                                                                    />
                                                                );
                                                            })
                                                        }
                                                        ListboxProps={{
                                                            ref: listboxRef,
                                                            onScroll: (event) => {
                                                                const listboxNode = event.currentTarget;
                                                                scrollPosRef.current = listboxNode.scrollTop;

                                                                if (
                                                                    listboxNode.scrollTop + listboxNode.clientHeight >=
                                                                    listboxNode.scrollHeight - 50
                                                                ) {
                                                                    setVisibleCount((prev) =>
                                                                        Math.min(prev + 200, searchedData.length)
                                                                    );
                                                                }
                                                            },
                                                            style: { maxHeight: 300, overflow: "auto" },
                                                        }}
                                                    />
                                                );
                                            }}
                                        />
                                    </>
                                )}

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
                                                isOptionEqualToValue={(option, value) => option.number === value.number}
                                                slotProps={{
                                                    popper: {
                                                        sx: {
                                                            zIndex: 1
                                                        }
                                                    }
                                                }}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Select Facility"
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
                                    name="productItemNumbers"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = productItemNumbersData.find(opt => opt.isDefault);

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
                                                options={productItemNumbersData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) => option?.num || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.num === value.num}
                                                slotProps={{
                                                    popper: {
                                                        sx: {
                                                            zIndex: 1
                                                        }
                                                    }
                                                }}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Item Number"
                                                        error={!!errors.productItemNumbers}
                                                        helperText={errors.productItemNumbers?.message}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault = option?.isDefault;

                                                        return (
                                                            <Chip
                                                                label={option.num}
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

                                {zipControllerShow && (
                                    <>
                                        <Controller
                                            name="idn"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = []) => {
                                                    const defaultOption = updatedIDNSData.find(opt => opt.isDefault);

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
                                                        options={updatedIDNSData}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => String(option?.name || '')}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.name === value.name}
                                                        slotProps={{
                                                            popper: {
                                                                sx: {
                                                                    zIndex: 1
                                                                }
                                                            }
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Select IDN/MOS"
                                                                error={!!errors.idn}
                                                                helperText={errors.idn?.message}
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
                                            name="gpo"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = []) => {
                                                    const defaultOption = updatedGPOSData.find(opt => opt.isDefault);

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
                                                        options={updatedGPOSData}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => String(option?.name || '')}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.name === value.name}
                                                        slotProps={{
                                                            popper: {
                                                                sx: {
                                                                    zIndex: 1
                                                                }
                                                            }
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Select GPO/RPC"
                                                                error={!!errors.gpo}
                                                                helperText={errors.gpo?.message}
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
                                    </>
                                )
                                }
                                <Typography variant='div' sx={{ pb: 2, fontSize: 18 }}>Date Range</Typography>
                                <DateRangePicker
                                    format="MM-dd-yyyy"
                                    character=" – "
                                    value={[startDateRange, endDateRange]}
                                    onChange={(range) => {
                                        if (Array.isArray(range)) {
                                            setStartDateRange(range[0] || null);
                                            setEndDateRange(range[1] || null);
                                        }
                                    }}
                                    showHeader={false}
                                    ranges={predefinedRanges}
                                />


                                <Button variant="contained" color="primary" type="submit" sx={{ mt: 3 }}>Run Report</Button>

                            </Box>
                        </form>
                    </Card>
                </Grid>
            </Grid>
        </div >
    )
}

export default salesOrderSummary
