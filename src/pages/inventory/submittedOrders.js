import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Grid,
    ListItemIcon,
    ListItemText, Typography,
    Chip,
    TextField,
    FormControl,
    InputLabel,
    Select,
    InputAdornment,
    TablePagination,
    ListSubheader
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import DeleteOrderModal from './components/savedOrdersModal/DeleteOrderModal'
import EditItemsModal from './components/savedOrdersModal/EditItemsModal'
import EditOrderModal from './components/savedOrdersModal/EditOrderModal'

import DatePicker from 'react-datepicker'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import ViewDetailsModal from './components/submittedOrdersModal/ViewDetailsModal'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'
import { DateRangePicker } from 'rsuite'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { Controller, useForm, useWatch } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { MaterialReactTable, MRT_TablePagination } from 'material-react-table'



// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }



const submittedOrders = () => {
    const inventory = useinventory()
    const containerRef = useRef(null)
    const reports = useSalesReports()
    const prevIdsRef = useRef([]);
    const didMountRef = useRef(false);

    const { setLoading } = useSpinner()

    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)

    const handleClick = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    useEffect(() => {
        inventory.fetchSubmittedOrders()
    }, [])

    useEffect(() => {
        setLoading(inventory.loading || reports.loading)
    }, [inventory.loading, reports.loading]);



    // const submittedOrders = inventory?.submittedOrders?.data?.orders || []
    // const submittedOrders = [...(inventory?.submittedOrders?.data?.orders || [])].sort(
    //     (a, b) => Number(b.toNum) - Number(a.toNum)
    // )
    const defaultOrders = [...(inventory?.submittedOrders?.data?.orders || [])].sort(
        (a, b) => Number(b.toNum) - Number(a.toNum)
    )
    const shipTrackingData = inventory?.trackingData?.data || null

    const locationGroupsData = inventory?.submittedOrders?.data?.location_groups || [];
    const allLocationGroupIds = inventory?.submittedOrders?.data?.all_location_group_ids

    const isSalesRep = inventory?.submittedOrders?.data?.my_role === 'Sales Rep'
    const myRole = inventory?.submittedOrders?.data?.my_role
    const selectedLgId = inventory?.submittedOrders?.data?.selected_lg_id
    const selectedSalesPersonRaw = inventory?.submittedOrders?.data?.selected_sales_person;
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = inventory?.submittedOrders?.data?.sales_persons || [];
    const filteredOrders = inventory?.filteredSubmittedOrders?.orders || [];

    const selectedLocation = locationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
    );

    const selectedSalesPersonIds = selectedSalesPersonRaw
        ? selectedSalesPersonRaw.split(';').map(id => id.trim()).filter(Boolean)
        : [];

    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));


    const [distributorSearchTerm, setDistributorSearchTerm] = useState('');
    const [salesPersonSearchTerm, setSalesPersonSearchTerm] = useState('');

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

    const statusLabels = {
        '10': 'Entered',
        '15': 'Request',
        '20': 'Issued',
        '30': 'Picking',
        '40': 'Partial',
        '50': 'Picked',
        '60': 'Shipped',
        '70': 'Fulfilled',
        '80': 'Closed Short',
        '90': 'Void',
    };



    // const columns = [
    //     {
    //         flex: 0.1,
    //         minWidth: 290,
    //         field: 'toNum',
    //         headerName: 'TONum',
    //         renderCell: params => {
    //             const { row } = params

    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.custom_toNum}
    //                         </Typography>

    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.3,
    //         minWidth: 120,
    //         headerName: 'Shipping Address',
    //         field: 'shippingAddress',
    //         valueGetter: params => new Date(params.value),
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.toAddress}, {params.row.toCity} {params.row.toState} {params.row.toZip}, {params.row.toCountry}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.15,
    //         minWidth: 110,
    //         field: 'status',
    //         headerName: 'Status',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {statusLabels[params.row.status] || params.row.status}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.1,
    //         minWidth: 110,
    //         field: 'createdDate',
    //         headerName: 'Created Date',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {format(new Date(params.row.createdDate), 'MM/dd/yyyy')}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.125,
    //         field: 'actions',
    //         minWidth: 200,
    //         headerName: '',
    //         sortable: false,
    //         renderCell: params => (
    //             <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //                 <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={(e) => handleClick(e, params.row)}>
    //                     Actions
    //                     <Icon icon='mdi:chevron-down' width={20} height={20} />
    //                 </Button>
    //                 <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
    //                     <MenuItem onClick={() => handleOpenViewDetailsModal()}>
    //                         <ListItemIcon>
    //                             <Icon icon='mdi:truck-outline' fontSize={20} />
    //                         </ListItemIcon>
    //                         <ListItemText primary=' View Details' />
    //                     </MenuItem>

    //                 </Menu>



    //             </Box>
    //         )
    //     },

    // ]


    const columns = useMemo(() => [
        {
            accessorFn: row => row.custom_toNum,
            id: 'toNum',
            header: 'TONum',
            size: 290,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {row.original.custom_toNum}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            accessorFn: row => `${row.toAddress}, ${row.toCity} ${row.toState} ${row.toZip}, ${row.toCountry}`,
            id: 'shippingAddress',
            header: 'Shipping Address',
            size: 300,
            Cell: ({ row }) => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {row.original.toAddress}, {row.original.toCity} {row.original.toState} {row.original.toZip}, {row.original.toCountry}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.status,
            id: 'status',
            header: 'Status',
            size: 110,
            Cell: ({ row }) => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {statusLabels[row.original.status] || row.original.status}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.createdDate,
            id: 'createdDate',
            header: 'Created Date',
            size: 110,
            Cell: ({ row }) => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {row.original.createdDate ? format(new Date(row.original.createdDate), 'MM/dd/yyyy') : ''}
                </Typography>
            ),
        },
        // {
        //     id: 'actions',
        //     header: '',
        //     size: 200,
        //     enableSorting: false,
        //     Cell: ({ row }) => (
        //         <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        //             <Button
        //                 variant='contained'
        //                 onClick={e => {
        //                     handleClick(e, row.original);
        //                     setSelectedRow(row.original);
        //                 }}
        //                 endIcon={<Icon icon='mdi:chevron-down' width={20} height={20} />}
        //             >
        //                 Actions
        //             </Button>
        //             <Menu
        //                 id='simple-menu'
        //                 anchorEl={anchorEl}
        //                 onClose={handleClose}
        //                 open={Boolean(anchorEl)}
        //             >
        //                 <MenuItem onClick={handleOpenViewDetailsModal}>
        //                     <ListItemIcon>
        //                         <Icon icon='mdi:truck-outline' fontSize={20} />
        //                     </ListItemIcon>
        //                     <ListItemText primary='View Details' />
        //                 </MenuItem>
        //             </Menu>
        //         </Box>
        //     ),
        // },
    ], [anchorEl]);

    const [roleReady, setRoleReady] = useState(false);


    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [selectedToNumStatus, setSelectedToNumStatus] = useState(null)
    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
    const [isFilteringApplied, setIsFilteringApplied] = useState(false);

    const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false)

    const handleOpenViewDetailsModal = async (detialsObj) => {
        setAnchorEl(null)
        setSelectedToNumStatus(detialsObj?.status)
        const res = await inventory.fetchOrderShipTracking(detialsObj?.toNum)
        if (res?.messageCode === 200) {
            setOpenViewDetailsModal(true)
            setAnchorEl(null)
        }
    }
    const handleCloseViewDetailsModal = () => {
        setSelectedToNumStatus(null)
        setOpenViewDetailsModal(false)
    }


    useEffect(() => {
        if (myRole && myRole !== 'Admin') {
            setRoleReady(true);
        }
    }, [myRole]);


    // const finalOrders = isFilteringApplied
    //     ? [...filteredOrders].sort((a, b) => Number(b.so_num) - Number(a.so_num))
    //     : submittedOrders;

    const finalOrders = isFilteringApplied
        ? [...filteredOrders].sort((a, b) => Number(b.toNum) - Number(a.toNum))
        : defaultOrders;

    const displayOrders = searchText ? filteredData : finalOrders;

    // const handleSearch = (value) => {
    //     setSearchText(value);

    //     if (value === '') {
    //         setFilteredData(submittedOrders)
    //         return;
    //     }

    //     const lowercasedValue = value.toLowerCase();

    //     const filtered = submittedOrders.filter(order => {
    //         return Object.values(order).some(val =>
    //             val?.toString().toLowerCase().includes(lowercasedValue)
    //         );
    //     });

    //     setFilteredData(filtered);
    // };

    const predefinedRanges = [

        {
            label: 'This month',
            value: [startOfMonth(new Date()), new Date()],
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

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];

    useEffect(() => {
        if (isSalesRep && selectedLocation && selectedLocation?.lg_id) {
            setValue('distributors', selectedLocation);
        }
    }, [locationGroupsData, selectedLgId]);

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            distributors: isSalesRep && selectedLocation ? selectedLocation : defaultOption,
            salesPerson: []
        },
    })

    const watchedDistributors = useWatch({ control, name: 'distributors' }) || [];
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        const currentId = watchedDistributors?.lg_id;
        if (!currentId) return;
        if (locationGroupsData.length === 0) return;

        if (prevIdsRef.current !== currentId) {
            prevIdsRef.current = currentId;

            const idsToSend = String(currentId) === '0'
                ? locationGroupsData?.map((item) => item.lg_id) || []
                : [currentId];

            reports.fetchSalesPerson(idsToSend).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributors, locationGroupsData]);

    const arraysAreEqual = (arr1 = [], arr2 = []) =>
        arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));

    useEffect(() => {
        const isDefaultSelected = watchedDistributors.lg_id;
        const hasDistributorSelected = Boolean(watchedDistributors?.lg_id);

        // Determine data source: full or filtered
        // const sortedSalesData =
        //     isDefaultSelected || !hasFetchedFilteredData
        //         ? [...salesPersonData]
        //         : [...filteredSalesPersonData];
        const sortedSalesData =
            hasDistributorSelected && hasFetchedFilteredData
                ? [...filteredSalesPersonData]
                : [...salesPersonData];

        // Alphabetically sort
        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        // Add default option to the beginning
        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        // Set updated options to state only if changed
        setDynamicSalesPersonOptions(prev => {
            const optionsEqual =
                prev.length === finalOptions.length &&
                prev.every((opt, i) => String(opt.id) === String(finalOptions[i].id));
            return optionsEqual ? prev : finalOptions;
        });

        // Check if all currently selected salesPersons still exist in finalOptions
        const allSelectedValid = watchedSalesPerson.every(sel =>
            finalOptions.some(opt => String(opt.id) === String(sel.id))
        );

        let intended = [];

        if (allSelectedValid && watchedSalesPerson.length > 0) {
            // Keep current selection
            intended = watchedSalesPerson;
        } else {
            // Fallback to assigned sales rep or default
            const fallback =
                isSalesRep && selectedSalesPersonIds.length > 0
                    ? finalOptions.filter(opt => selectedSalesPersonIds.includes(String(opt.id)))
                    : finalOptions.find(opt => opt.isDefault);

            // if (fallback) {
            //     intended = [fallback];
            // }
            if (Array.isArray(fallback) && fallback.length > 0) {
                intended = fallback;
            } else if (fallback) {
                intended = [fallback];
            }
        }

        // Only update if changed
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
        selectedSalesPersonIds.join(','),
        isSalesRep,
        watchedDistributors?.lg_id
    ]);




    const handleApplyFunction = () => {
        setIsFilteringApplied(true)


        const selectedDistributor = watch('distributors');
        const selectedSalesPerson = watch('salesPerson');

        const isDistributorArray = Array.isArray(selectedDistributor);
        const isSalesPersonArray = Array.isArray(selectedSalesPerson);

        const isDefaultDistributorSelected = isDistributorArray
            ? selectedDistributor.some(d => d.lg_id === '0')
            : selectedDistributor?.lg_id === '0';

        const isDefaultSalespersonSelected = isSalesPersonArray
            ? selectedSalesPerson.some(s => s.id === '0')
            : selectedSalesPerson?.id === '0';

        const distributorIds = isDefaultDistributorSelected
            ? locationGroupsData.map(d => d.lg_id).join(';')
            : isDistributorArray
                ? selectedDistributor.map(d => d.lg_id).join(';')
                : selectedDistributor?.lg_id || '';

        const salesPersonIds = isDefaultSalespersonSelected
            ? salesPersonData.map(s => s.id).join(';')
            : isSalesPersonArray
                ? selectedSalesPerson.map(s => s.id).join(';')
                : selectedSalesPerson?.id || '';


        const formattedRange = `${format(startDateRange, 'MM-dd-yyyy')} to ${format(endDateRange, 'MM-dd-yyyy')}`

        inventory.fetchFilteredSubmittedOrders(formattedRange, salesPersonIds, distributorIds);
    };



    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(finalOrders) ? finalOrders : []),
        [finalOrders]
    )

    const [globalFilter, setGlobalFilter] = useState('');

    const filteredData = useMemo(() => {
        if (!globalFilter) return memoizedData;
        const lowercasedFilter = globalFilter.toLowerCase();

        return memoizedData.filter((row) =>
            Object.values(row).some(
                (value) =>
                    value &&
                    value.toString().toLowerCase().includes(lowercasedFilter)
            )
        );
    }, [memoizedData, globalFilter]);

    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        const end = start + pagination.pageSize;
        return filteredData.slice(start, end);
    }, [filteredData, pagination]);



    const memoizedInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
        }),
        []
    )

    useEffect(() => {
        const maxPageIndex = Math.max(0, Math.ceil(memoizedData.length / pagination.pageSize) - 1);
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageSize]);



    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedData.length / pagination.pageSize) - 1
        );
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);


    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto', overflow: 'visible' }}>
                <CardContent>
                    <Grid container spacing={0} className="general-title">
                        <Grid item xs={12} sm={12} md={3} sx={{ display: 'flex', alignItems: 'center' }}>
                            <Box mb={2}  >
                                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                                    Submitted Orders
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item className="submitted-dateRange" xs={12} sm={12} md={9} sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }} >
                            <Box className="dateRange" ref={containerRef} sx={{
                                position: 'relative', overflow: 'visible',
                                mb: 5, width: 'fit-content'
                            }}>
                                <label>Date Range</label>
                                <DateRangePicker
                                    format="MM/dd/yyyy"
                                    ranges={predefinedRanges}
                                    placeholder="Placement left"
                                    character=" – "
                                    value={[startDateRange, endDateRange]}
                                    // onChange={(range) => {
                                    //     setStartDateRange(range[0])
                                    //     setEndDateRange(range[1])
                                    // }}
                                    onChange={(range) => {
                                        const [start, end] = range

                                        setStartDateRange(start)
                                        setEndDateRange(end)

                                        if (roleReady && myRole !== 'Admin') return;
                                        if (start && end) {
                                            setIsFilteringApplied(true)
                                            const formattedRange = `${format(start, 'MM-dd-yyyy')} to ${format(end, 'MM-dd-yyyy')}`
                                            // inventory.fetchFilteredSubmittedOrders(formattedRange, salesPersonIds, distributorIds);
                                            inventory.fetchFilteredSubmittedOrders(formattedRange, '', '');
                                        }
                                    }}

                                    container={getContainer}
                                />
                            </Box>
                            {roleReady && myRole !== 'Admin' && (
                                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'anchor-center' }}>
                                    <Grid item xs={12} sm={4} md={4} lg={4}>
                                        {/* <Controller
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

                                                return (
                                                    <>
                                                        <CustomAutocomplete
                                                            multiple
                                                            options={updatedLocationGroupsData}
                                                            filterSelectedOptions={false}
                                                            sx={{ width: '100%', mb: 5 }}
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
                                        /> */}
                                        {/* <Controller
                                            name="distributors"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue) => {
                                                    if (!newValue) {
                                                        field.onChange(defaultOption);
                                                        return;
                                                    }

                                                    if (newValue?.isDefault) {
                                                        field.onChange(defaultOption);
                                                        return;
                                                    }

                                                    field.onChange(newValue);
                                                };

                                                const matchedValue =
                                                    updatedLocationGroupsData.find(
                                                        opt => String(opt.lg_id) === String(field.value?.lg_id)
                                                    ) || defaultOption

                                                return (
                                                    <CustomAutocomplete
                                                        options={updatedLocationGroupsData}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 5 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => {
                                                            if (typeof option === 'string') return option;
                                                            if (!option || typeof option !== 'object') return '';
                                                            return option.lg_name || option.label || '';
                                                        }}
                                                        value={matchedValue}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option?.lg_id === value?.lg_id}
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
                                                    />
                                                );
                                            }}
                                        /> */}
                                        <Controller
                                            name="distributors"
                                            control={control}
                                            render={({ field }) => {
                                                const sortedDistributors = useMemo(() => {
                                                    const others = updatedLocationGroupsData
                                                        .filter(d => !d.isDefault)
                                                        .sort((a, b) => a.lg_name.localeCompare(b.lg_name));
                                                    return [defaultOption, ...others];
                                                }, [updatedLocationGroupsData]);

                                                const filteredDistributors = useMemo(
                                                    () =>
                                                        sortedDistributors.filter((d) =>
                                                            d.lg_name.toLowerCase().includes(distributorSearchTerm.toLowerCase())
                                                        ),
                                                    [sortedDistributors, distributorSearchTerm]
                                                );

                                                const [menuOpen, setMenuOpen] = useState(false);
                                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                                const menuItemRefs = useRef([]);

                                                const chooseItem = (dist) => {
                                                    if (!dist) return;
                                                    field.onChange(dist); // update form
                                                    setDistributorSearchTerm('');
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                };

                                                const handleInputChange = (e) => {
                                                    setDistributorSearchTerm(e.target.value);
                                                    setMenuOpen(true);
                                                };

                                                const handleSearchKeyDown = (e) => {
                                                    e.stopPropagation();
                                                    const max = filteredDistributors.length - 1;
                                                    if (e.key === 'ArrowDown') {
                                                        e.preventDefault();
                                                        setMenuOpen(true);
                                                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                    } else if (e.key === 'ArrowUp') {
                                                        e.preventDefault();
                                                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                    } else if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        if (highlightIndex >= 0 && filteredDistributors[highlightIndex]) {
                                                            chooseItem(filteredDistributors[highlightIndex]);
                                                        }
                                                    } else if (e.key === 'Escape') {
                                                        e.preventDefault();
                                                        setMenuOpen(false);
                                                    }
                                                };

                                                const handleSelectOpen = () => setMenuOpen(true);
                                                const handleSelectClose = () => {
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                    setDistributorSearchTerm('');
                                                };

                                                return (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="Distributors"
                                                        value={field.value?.lg_id || ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            const selectedDist = updatedLocationGroupsData.find((d) => String(d.lg_id) === String(val));
                                                            field.onChange(selectedDist);
                                                            setDistributorSearchTerm('');
                                                            setMenuOpen(false);
                                                        }}
                                                        disabled={isSalesRep}
                                                        InputProps={{
                                                            ...field.InputProps,
                                                            readOnly: isSalesRep,
                                                            style: {
                                                                backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                pointerEvents: isSalesRep ? 'none' : 'auto'
                                                            }
                                                        }}
                                                        SelectProps={{
                                                            displayEmpty: true,
                                                            renderValue: (selected) =>
                                                                selected
                                                                    ? updatedLocationGroupsData.find((d) => d.lg_id === selected)?.lg_name || ''
                                                                    : '',
                                                            MenuProps: {
                                                                PaperProps: { sx: { maxHeight: 300 } },
                                                                MenuListProps: {
                                                                    onKeyDown: (e) => e.stopPropagation(),
                                                                    subheader: (
                                                                        <ListSubheader disableSticky>
                                                                            <TextField
                                                                                placeholder="Search distributor..."
                                                                                size="small"
                                                                                fullWidth
                                                                                value={distributorSearchTerm}
                                                                                onChange={handleInputChange}
                                                                                onKeyDown={handleSearchKeyDown}
                                                                                inputProps={{ autoComplete: 'off' }}
                                                                                inputRef={(input) => {
                                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                                }}
                                                                                disabled={isSalesRep}
                                                                            />
                                                                        </ListSubheader>
                                                                    ),
                                                                },
                                                                disableAutoFocusItem: true,
                                                                onClose: handleSelectClose,
                                                            },
                                                            open: menuOpen,
                                                            onOpen: handleSelectOpen,
                                                            onClose: handleSelectClose,
                                                        }}
                                                        sx={{ mb: 6 }}
                                                    >
                                                        {filteredDistributors.map((dist, index) => (
                                                            <MenuItem
                                                                key={dist.lg_id}
                                                                value={dist.lg_id}
                                                                ref={(el) => (menuItemRefs.current[index] = el)}
                                                                selected={index === highlightIndex}
                                                                onMouseEnter={() => setHighlightIndex(index)}
                                                                onClick={() => chooseItem(dist)}
                                                                sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                                            >
                                                                {dist.lg_name}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4} md={4} lg={4} >
                                        {/* <Controller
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
                                                            sx={{ width: '100%', mb: 5 }}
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

                                                                    const label = isDefault
                                                                        ? option.name
                                                                        : `${option.name.charAt(0).toUpperCase() + option.name.slice(1)}${option.initials ? ` (${option.initials})` : ''}`;

                                                                    return (
                                                                        <Chip
                                                                            label={label}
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
                                        /> */}
                                        {/* <Controller
                                            name="salesPerson"
                                            control={control}
                                            render={({ field }) => {
                                                const value = field.value?.[0] || null;

                                                const handleChange = (_, newValue) => {
                                                    if (!newValue) return;

                                                    const selectedOption = newValue?.isDefault
                                                        ? dynamicSalesPersonOptions.find(opt => opt.isDefault)
                                                        : newValue;

                                                    field.onChange(selectedOption ? [selectedOption] : []);
                                                };

                                                return (
                                                    <CustomAutocomplete
                                                        options={dynamicSalesPersonOptions}
                                                        filterSelectedOptions={false}
                                                        value={value}
                                                        onChange={handleChange}
                                                        sx={{ width: '100%', mb: 5 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => option?.name || option?.label || ''}
                                                        isOptionEqualToValue={(option, val) => String(option?.id) === String(val?.id)}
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
                                                    />
                                                );
                                            }}
                                        /> */}
                                        <Controller
                                            name="salesPerson"
                                            control={control}
                                            render={({ field }) => {
                                                const value = field.value?.[0] || null;

                                                const filteredSalesPersons = useMemo(
                                                    () =>
                                                        dynamicSalesPersonOptions.filter((sp) =>
                                                            sp.name.toLowerCase().includes(salesPersonSearchTerm.toLowerCase())
                                                        ),
                                                    [dynamicSalesPersonOptions, salesPersonSearchTerm]
                                                );
                                                const [menuOpen, setMenuOpen] = useState(false);
                                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                                const menuItemRefs = useRef([]);
                                                const chooseItem = (sp) => {
                                                    if (!sp) return;
                                                    field.onChange([sp]); // store as array
                                                    setSalesPersonSearchTerm('');
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                };

                                                const handleInputChange = (e) => {
                                                    setSalesPersonSearchTerm(e.target.value);
                                                    setMenuOpen(true);
                                                };

                                                const handleSearchKeyDown = (e) => {
                                                    e.stopPropagation();
                                                    const max = filteredSalesPersons.length - 1;
                                                    if (e.key === 'ArrowDown') {
                                                        e.preventDefault();
                                                        setMenuOpen(true);
                                                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                    } else if (e.key === 'ArrowUp') {
                                                        e.preventDefault();
                                                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                    } else if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        if (highlightIndex >= 0 && filteredSalesPersons[highlightIndex]) {
                                                            chooseItem(filteredSalesPersons[highlightIndex]);
                                                        }
                                                    } else if (e.key === 'Escape') {
                                                        e.preventDefault();
                                                        setMenuOpen(false);
                                                    }
                                                };

                                                const handleSelectOpen = () => setMenuOpen(true);
                                                const handleSelectClose = () => {
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                    setSalesPersonSearchTerm('');
                                                };

                                                // Always show default option on top
                                                const displayOptions = dynamicSalesPersonOptions;

                                                return (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="Salesperson"
                                                        value={value?.id || ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            const selectedSP = dynamicSalesPersonOptions.find((sp) => String(sp.id) === String(val));
                                                            field.onChange([selectedSP]);
                                                            setSalesPersonSearchTerm('');
                                                            setMenuOpen(false);
                                                        }}
                                                        disabled={isSalesRep}
                                                        InputProps={{
                                                            ...field.InputProps,
                                                            readOnly: isSalesRep,
                                                            style: {
                                                                backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                pointerEvents: isSalesRep ? 'none' : 'auto'
                                                            }
                                                        }}
                                                        SelectProps={{
                                                            displayEmpty: true,
                                                            renderValue: (selected) =>
                                                                selected
                                                                    ? dynamicSalesPersonOptions.find((sp) => sp.id === selected)?.name || ''
                                                                    : '-- Select Salesperson --',
                                                            MenuProps: {
                                                                PaperProps: { sx: { maxHeight: 300 } },
                                                                MenuListProps: {
                                                                    onKeyDown: (e) => e.stopPropagation(),
                                                                    subheader: (
                                                                        <ListSubheader disableSticky>
                                                                            <TextField
                                                                                placeholder="Search salesperson..."
                                                                                size="small"
                                                                                fullWidth
                                                                                value={salesPersonSearchTerm}
                                                                                onChange={handleInputChange}
                                                                                onKeyDown={handleSearchKeyDown}
                                                                                inputProps={{ autoComplete: 'off' }}
                                                                                inputRef={(input) => {
                                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                                }}
                                                                                disabled={isSalesRep}
                                                                            />
                                                                        </ListSubheader>
                                                                    ),
                                                                },
                                                                disableAutoFocusItem: true,
                                                                onClose: handleSelectClose,
                                                            },
                                                            open: menuOpen,
                                                            onOpen: handleSelectOpen,
                                                            onClose: handleSelectClose,
                                                        }}
                                                        sx={{ mb: 6 }}
                                                    >
                                                        {filteredSalesPersons.map((sp, index) => (
                                                            <MenuItem
                                                                key={sp.id}
                                                                value={sp.id}
                                                                ref={(el) => (menuItemRefs.current[index] = el)}
                                                                selected={index === highlightIndex}
                                                                onMouseEnter={() => setHighlightIndex(index)}
                                                                onClick={() => chooseItem(sp)}
                                                                sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                                            >
                                                                {sp.name}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                );
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4} md={4} lg={4} >
                                        <Button sx={{ width: '100%', minWidth: '100%' }} className="left-btn" variant='contained' disabled={isSalesRep} onClick={handleApplyFunction}>
                                            Apply
                                        </Button>
                                    </Grid>
                                </Grid>

                            )
                            }
                        </Grid>
                    </Grid>

                    <Box className="cus-tabel-data cus-fus-table">
                        {/* <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={displayOrders.length} />,
                                toolbar: QuickSearchToolbar,
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {searchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={displayOrders}
                            getRowId={row => row?.toNum}
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleSearch(''),
                                    onChange: event => handleSearch(event.target.value)
                                }
                            }}

                        /> */}
                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting // client-side sorting
                            enablePagination
                            enableGlobalFilter={true}
                            enableToolbarInternalActions={true}  // ✅ enable built-in global search
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true
                            }}
                            positionGlobalFilter='left'
                            globalFilterFn="includesString"
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                className: 'custom-transparent-table-container',
                            }}
                            renderBottomToolbarCustom={() => (
                                <Box sx={{ p: 1, textAlign: 'center' }}>
                                    <Typography variant="body2">
                                        Total Records: {finalOrders?.length}
                                    </Typography>
                                </Box>
                            )}
                            muiTablePaperProps={{
                                sx: {
                                    backgroundColor: 'transparent !important', // table container
                                    boxShadow: 'none !important', // remove shadow if needed
                                },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': {
                                        textAlign: 'center',
                                        backgroundColor: 'transparent', // make cells transparent
                                    },
                                },
                            }}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}

                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiTablePaperProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    boxShadow: 'none',
                                },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': {
                                        textAlign: 'center',
                                        backgroundColor: 'transparent',
                                    },
                                },
                            }}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Box>
                                        <Typography variant="body2">
                                            Total Records: {finalOrders?.length}
                                        </Typography>
                                    </Box>

                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}


                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiTablePaperProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    boxShadow: 'none',
                                },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': {
                                        textAlign: 'center',
                                        backgroundColor: 'transparent',
                                    },
                                },
                            }}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            muiSearchTextFieldProps={{
                                sx: {
                                    width: '300px', // increase or decrease as needed
                                },
                                size: 'small', // optional: keeps it compact
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Box>
                                        <Typography variant="body2">
                                            Total Records: {finalOrders?.length}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}
                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiTablePaperProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    boxShadow: 'none',
                                },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': {
                                        textAlign: 'center',
                                        backgroundColor: 'transparent',
                                    },
                                },
                            }}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderToolbarInternalActions={({ table }) => (
                                <Box sx={{ display: 'flex', flexGrow: 1 }}>
                                    <TextField
                                        value={table.getState().globalFilter ?? ''}
                                        onChange={(e) => table.setGlobalFilter(e.target.value)}
                                        placeholder="Search..."
                                        size="small"
                                        sx={{ flexGrow: 1 }} // Makes it expand to full available width
                                    />
                                </Box>
                            )}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Box>
                                        <Typography variant="body2">
                                            Total Records: {finalOrders?.length}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}
                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}       // disables show/hide columns
                            enableDensityToggle={false}       // disables density toggle
                            enableFullScreenToggle={false}    // disables full screen toggle
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                                enableColumnActions: false,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: {
                                    width: '400px !important',       // increase the width
                                    minWidth: '300px !important',    // fallback minimum width
                                },
                            }}
                            muiTablePaperProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    boxShadow: 'none',
                                },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': {
                                        textAlign: 'center',
                                        backgroundColor: 'transparent',
                                    },
                                },
                            }}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Box>
                                        <Typography variant="body2">
                                            Total Records: {finalOrders?.length}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}

                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                            }}
                            renderToolbarInternalActions={() => (
                                <Box sx={{ flexGrow: 1 }}>
                                </Box>
                            )}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    '& td': { textAlign: 'center', backgroundColor: 'transparent' },
                                },
                            }}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Typography variant="body2">Total Records: {finalOrders?.length}</Typography>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}
                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: { '& td': { textAlign: 'center', backgroundColor: 'transparent' } },
                            }}
                            // Remove bottom pagination
                            muiTablePaginationProps={false}
                            // Add pagination at top
                            renderTopToolbarCustomActions={({ table }) => (
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                                    <MRT_TablePagination table={table} rowsPerPageOptions={[10, 25, 50]} />
                                </Box>
                            )}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Typography variant="body2">Total Records: {finalOrders?.length}</Typography>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}



                        {/* 
                        <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: { '& td': { textAlign: 'center', backgroundColor: 'transparent' } },
                            }}
                            renderTopToolbarCustomActions={({ table }) => (
                                <Box  sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Rows per page</InputLabel>
                                        <Select
                                            value={table.getState().pagination.pageSize}
                                            label="Rows per page"
                                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                                        >
                                            {[10, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [10, 25, 50], // pagination remains at bottom
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Typography variant="body2">Total Records: {finalOrders?.length}</Typography>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}





                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}

                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}



                            muiPaperProps={{ elevation: 0, sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 } }}

                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}

                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{ sx: { backgroundColor: 'transparent', borderBottom: 'none' } }}

                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': { textAlign: 'left', backgroundColor: 'transparent', borderBottom: 'none' },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}


                            renderTopToolbarCustomActions={({ table }) => (
                                <Box className="custom_row_page_wrrpr" sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={table.getState().pagination.pageSize}
                                            label=""
                                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                                        >
                                            {[10, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Typography variant="body2">Total Records: {finalOrders?.length}</Typography>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}



                        <MaterialReactTable
                            columns={memoizedColumns}
                            data={paginatedData}
                            initialState={memoizedInitialState}
                            positionActionsColumn="last"
                            enableSorting
                            enablePagination={false}
                            manualPagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            enableRowActions={true}
                            state={{ pagination, globalFilter }}
                            rowCount={filteredData.length}
                            onPaginationChange={setPagination}
                            onGlobalFilterChange={setGlobalFilter}
                            displayColumnDefOptions={{
                                'mrt-row-actions': {
                                    header: '',
                                    size: 80,
                                },
                            }}
                            renderRowActions={({ row }) => {
                                const [anchorEl, setAnchorEl] = React.useState(null);
                                const open = Boolean(anchorEl);

                                const handleClick = (event) => setAnchorEl(event.currentTarget);
                                const handleClose = () => setAnchorEl(null);

                                return (
                                    <Box>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            endIcon={<Icon icon="mdi:chevron-down" width={18} height={18} />}
                                            onClick={handleClick}
                                        >
                                            Actions
                                        </Button>

                                        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                                            <MenuItem
                                                onClick={() => {
                                                    handleOpenViewDetailsModal(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon='mdi:truck-outline' fontSize={20} />
                                                </ListItemIcon>
                                                <ListItemText primary='View Details' />
                                            </MenuItem>
                                        </Menu>
                                    </Box>
                                );
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                                value: globalFilter,
                                onChange: (e) => {
                                    setGlobalFilter(e.target.value);
                                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                                },
                                InputProps: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {globalFilter && (
                                                <IconButton
                                                    onClick={() => {
                                                        setGlobalFilter('');
                                                        setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                    }}
                                                    edge="end"
                                                >
                                                    <Icon icon="mdi:close" fontSize={18} />
                                                </IconButton>
                                            )}
                                        </InputAdornment>
                                    ),
                                },

                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiPaperProps={{
                                elevation: 0,
                                sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                            }}
                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{
                                sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': {
                                        textAlign: 'left',
                                        backgroundColor: 'transparent',
                                        borderBottom: 'none',
                                    },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            renderTopToolbarCustomActions={() => (
                                <Box
                                    className="custom_row_page_wrrpr"
                                    sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                                >
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={pagination.pageSize}
                                            label=""
                                            onChange={(e) =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    pageSize: Number(e.target.value),
                                                    pageIndex: 0,
                                                }))
                                            }
                                        >
                                            {[10, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}

                            renderBottomToolbarCustomActions={() => {
                                const totalRecords = filteredData.length;

                                return (
                                    <Box
                                        className="custom_row_pagination_wrrpr"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            p: 1,
                                            width: '100%'
                                        }}
                                    >
                                        <Typography variant="body2">
                                            Total Records: {totalRecords}
                                        </Typography>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                            <TablePagination
                                                component="div"
                                                count={filteredData.length}
                                                page={pagination.pageIndex}
                                                onPageChange={(_, newPage) =>
                                                    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                                }
                                                rowsPerPage={pagination.pageSize}
                                                rowsPerPageOptions={[]}
                                                onRowsPerPageChange={undefined}
                                                showFirstButton
                                                showLastButton
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}

                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        />

                    </Box>
                </CardContent>
            </Card>


            <ViewDetailsModal open={openViewDetailsModal} handleClose={handleCloseViewDetailsModal} shipTrackingData={shipTrackingData} selectedToNum={selectedToNumStatus} statusLabels={statusLabels} />


        </div >
    )
}

export default submittedOrders
