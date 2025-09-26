import React, { useState, forwardRef, useEffect } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography, Chip } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useRouter } from 'next/router'
import { useSpinner } from 'src/context/SpinnerContext'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { DateRangePicker } from 'rsuite'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'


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


const names = [
    'Oliver Hansen',
    'Van Henry',
    'April Tucker',
    'Ralph Hubbard',
    'Omar Alexander',
    'Carlos Abbott',
    'Miriam Wagner',
    'Bradley Wilkerson',
    'Virginia Andrews',
    'Kelly Snyder'
]




const salesOrderSummary = () => {


    const reports = useSalesReports()
    const { setLoading } = useSpinner()
    const router = useRouter()

    useEffect(() => {
        reports.fetchItemizedSales()
    }, [])

    useEffect(() => {
        setLoading(reports.loading)
    }, [reports.loading])

    const facilitiesData = reports?.filteredItemizedSales?.customers || [];
    const productNumbersData = reports?.filteredItemizedSales?.products_list || [];
    const zipData = reports?.filteredItemizedSales?.zipcode_list || []
    const stateData = (reports?.filteredItemizedSales?.state_list || []).sort((a, b) =>
        a.name.localeCompare(b.name)
    );
    const zipControllerShow = reports?.filteredItemizedSales?.is_zip_field_visible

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

    const updatedStateData = [defaultStateOption, ...stateData]
    const updatedFacilitiesData = [defaultFacilityOption, ...facilitiesData]
    const productItemNumbersData = [defaultProductNumber, ...productNumbersData]
    const updatedZipData = [defaultZipOption, ...zipData]
    // const productItemNumbersData = [defaultProductNumber, ...productNumbersData]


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
        }
    })



    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])
    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));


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
        let myState = []
        let myZips = []
        let myFacility = []
        let myProductItemNumbers = []
        const isAllStateSelected = data.state.some(f => f.number === "0")
        const isAllZipSelected = data.zip.some(f => typeof f === "object" && f.num === "All zips, select one from the list");
        const isAllFacilitiesSelected = data.facilities.some(f => f.number === "0")
        const isAllProductItemNumbersSelected = data.productItemNumbers.some(f => f.num === "All items, select one from the list")

        if (isAllStateSelected) {
            myState = stateData.map(f => f.name).filter(Boolean)
        } else {
            myState = data.state.map(f => f.name).filter(Boolean)
        }

        if (isAllZipSelected) {
            myZips = zipData.filter(Boolean);
        } else {
            myZips = data.zip
                .map(f => (typeof f === "string" ? f : f.num))
                .filter(Boolean);
        }

        console.log(myZips, data.zip, "myZips myZips")

        if (isAllFacilitiesSelected) {
            myFacility = facilitiesData.map(f => f.name).filter(Boolean)
        } else {
            myFacility = data.facilities.map(f => f.name).filter(Boolean)
        }

        if (isAllProductItemNumbersSelected) {
            myProductItemNumbers = productNumbersData.map(f => f.num).filter(Boolean)
        } else {
            myProductItemNumbers = data.productItemNumbers.map(f => f.num).filter(Boolean)
        }

        const daterange = `${format(new Date(startDateRange), 'MM-dd-yyyy')} to ${format(new Date(endDateRange), 'MM-dd-yyyy')}`
        const res = await reports.fetchFilteredItemizedSales({
            myState,
            myZips,
            myFacility,
            myProductItemNumbers,
            daterange,
        })

        if (res?.messageCode === 200 && res?.messageType === "success") {
            localStorage.setItem('itemizesSalesReportData', JSON.stringify(res.data));

            window.open('/report/sales/itemizedReport/', '_blank');
        }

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


            <Grid className="reports-block" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>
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

                                {/* <Controller
                                    name="zip"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedZipData.find(
                                                (opt) => typeof opt === "object" && opt.isDefault
                                            );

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

                                        const value = field.value || [defaultZipOption];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedZipData}
                                                filterSelectedOptions={false}
                                                // ✅ only filter what matches input, limit to 200 max results
                                                filterOptions={(options, state) => {
                                                    const input = state.inputValue.toLowerCase();
                                                    const filtered = options.filter((opt) => {
                                                        const label =
                                                            typeof opt === "string" ? opt : opt?.num || "";
                                                        return label.toLowerCase().includes(input);
                                                    });
                                                    return filtered.slice(0, 200); // show only first 200 matches
                                                }}
                                                sx={{ width: "100%", mb: 6 }}
                                                getOptionLabel={(option) =>
                                                    typeof option === "string" ? option : option?.num || ""
                                                }
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    typeof option === "string"
                                                        ? option === value
                                                        : option.num === value.num
                                                }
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
                                                        const isDefault =
                                                            typeof option === "object" && option?.isDefault;
                                                        const label =
                                                            typeof option === "string" ? option : option.num;

                                                        return (
                                                            <Chip
                                                                label={label}
                                                                {...getTagProps({ index })}
                                                                onDelete={
                                                                    isDefault
                                                                        ? undefined
                                                                        : getTagProps({ index }).onDelete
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
                                            />
                                        );
                                    }}
                                /> */}


                                {/* <Controller
                                    name="zip"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedZipData.find(
                                                (opt) => typeof opt === "object" && opt.isDefault
                                            );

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

                                        const value = field.value || [defaultZipOption];

                                        const [visibleCount, setVisibleCount] = React.useState(200);
                                        const listboxRef = React.useRef(null);
                                        const scrollPosRef = React.useRef(0);

                                        // Slice visible options
                                        const filteredOptions = React.useMemo(() => {
                                            return updatedZipData.slice(0, visibleCount);
                                        }, [updatedZipData, visibleCount]);

                                        // Restore scroll after re-render
                                        React.useEffect(() => {
                                            if (listboxRef.current) {
                                                listboxRef.current.scrollTop = scrollPosRef.current;
                                            }
                                        }, [visibleCount]);

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={filteredOptions}
                                                filterSelectedOptions={false}
                                                sx={{ width: "100%", mb: 6 }}
                                                getOptionLabel={(option) =>
                                                    typeof option === "string" ? option : option?.num || ""
                                                }
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    typeof option === "string"
                                                        ? option === value
                                                        : option.num === value.num
                                                }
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
                                                        const isDefault =
                                                            typeof option === "object" && option?.isDefault;
                                                        const label =
                                                            typeof option === "string" ? option : option.num;

                                                        return (
                                                            <Chip
                                                                label={label}
                                                                {...getTagProps({ index })}
                                                                onDelete={
                                                                    isDefault
                                                                        ? undefined
                                                                        : getTagProps({ index }).onDelete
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
                                                        // Save scroll before state update
                                                        scrollPosRef.current = listboxNode.scrollTop;

                                                        if (
                                                            listboxNode.scrollTop + listboxNode.clientHeight >=
                                                            listboxNode.scrollHeight - 50
                                                        ) {
                                                            setVisibleCount((prev) =>
                                                                Math.min(prev + 200, updatedZipData.length)
                                                            );
                                                        }
                                                    },
                                                    style: { maxHeight: 300, overflow: "auto" },
                                                }}
                                            />
                                        );
                                    }}
                                /> */}


                                {/* <Controller
                                    name="zip"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const defaultOption = updatedZipData.find(
                                                (opt) => typeof opt === "object" && opt.isDefault
                                            );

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

                                        const value = field.value || [defaultZipOption];

                                        const [visibleCount, setVisibleCount] = React.useState(200);
                                        const [searchTerm, setSearchTerm] = React.useState("");
                                        const [inputValue, setInputValue] = React.useState("");
                                        const listboxRef = React.useRef(null);
                                        const scrollPosRef = React.useRef(0);

                                        // Filter by search term (on full dataset)
                                        const searchedData = React.useMemo(() => {
                                            if (!searchTerm) return updatedZipData;
                                            return updatedZipData.filter((opt) =>
                                                String(opt?.num || "")
                                                    .toLowerCase()
                                                    .includes(searchTerm.toLowerCase())
                                            );
                                        }, [updatedZipData, searchTerm]);

                                        // Slice for infinite scroll
                                        const filteredOptions = React.useMemo(() => {
                                            if (searchTerm) {
                                                // Show all matching results when searching
                                                return searchedData;
                                            }
                                            // Otherwise, infinite scroll slice
                                            return searchedData.slice(0, visibleCount);
                                        }, [searchedData, visibleCount, searchTerm]);

                                        // Restore scroll after re-render
                                        React.useEffect(() => {
                                            if (listboxRef.current) {
                                                listboxRef.current.scrollTop = scrollPosRef.current;
                                            }
                                        }, [visibleCount]);

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                inputValue={inputValue}
                                                options={filteredOptions}
                                                onInputChange={(event, newInput) => {
                                                    setInputValue(newInput);      // update state
                                                    setSearchTerm(newInput);      // for your filteredOptions logic
                                                    setVisibleCount(200);         // reset pagination
                                                }}
                                                filterSelectedOptions={false}
                                                sx={{ width: "100%", mb: 6 }}
                                                getOptionLabel={(option) =>
                                                    typeof option === "string" ? option : option?.num || ""
                                                }
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    typeof option === "string"
                                                        ? option === value
                                                        : option.num === value.num
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Select Zip"
                                                        error={!!errors.zip}
                                                        helperText={errors.zip?.message}
                                                        onChange={(e) => {
                                                            setSearchTerm(e.target.value); // track search term
                                                            setVisibleCount(200); // reset pagination on new search
                                                        }}
                                                    />
                                                )}
                                                renderTags={(value, getTagProps) =>
                                                    value.map((option, index) => {
                                                        const isDefault =
                                                            typeof option === "object" && option?.isDefault;
                                                        const label =
                                                            typeof option === "string" ? option : option.num;

                                                        return (
                                                            <Chip
                                                                label={label}
                                                                {...getTagProps({ index })}
                                                                onDelete={
                                                                    isDefault
                                                                        ? undefined
                                                                        : getTagProps({ index }).onDelete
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
                                /> */}

                                {zipControllerShow && (
                                    <Controller
                                        name="zip"
                                        control={control}
                                        render={({ field }) => {
                                            const defaultOption = updatedZipData.find(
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

                                            // Debounce search input to avoid filtering on every keystroke
                                            const debouncedSearchTerm = React.useMemo(() => searchTerm, [searchTerm]);

                                            const searchedData = React.useMemo(() => {
                                                if (!debouncedSearchTerm) return updatedZipData;
                                                const term = debouncedSearchTerm.toLowerCase();
                                                return updatedZipData.filter((opt) => {
                                                    if (typeof opt === "string") {
                                                        return opt.toLowerCase().includes(term); // string zip
                                                    } else if (typeof opt === "object" && opt.num) {
                                                        return opt.num.toLowerCase().includes(term); // default object
                                                    }
                                                    return false;
                                                });
                                            }, [updatedZipData, debouncedSearchTerm]);


                                            const filteredOptions = React.useMemo(() => {
                                                if (searchTerm) return searchedData; // show all matching results when searching
                                                return searchedData.slice(0, visibleCount); // infinite scroll otherwise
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


                                {/* <Controller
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
                                            getOptionLabel={(option) => option?.num || option.label || ''}
                                            value={value}
                                            onChange={handleChange}
                                            isOptionEqualToValue={(option, value) => option.num === value.num}
                                            renderInput={(params) => (
                                                <CustomTextField
                                                    {...params}
                                                    label="Item Number"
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
                            /> */}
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
        </div>
    )
}

export default salesOrderSummary
