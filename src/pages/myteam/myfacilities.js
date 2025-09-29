import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, TextField, FormControl, InputLabel, Select, TablePagination, InputAdornment, ListSubheader } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import ReportLocation from './components/myFacilities/ReportLocation'
import EditFacility from './components/myFacilities/EditFacility'
import AddFacility from './components/myFacilities/AddFacility'
import Head from 'next/head'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'
import { MaterialReactTable } from 'material-react-table'
import { Controller, useForm } from 'react-hook-form'


const Myfacilities = () => {
    const facilities = useMyFacilities()
    const { setLoading } = useSpinner()



    const facilitiesData = facilities?.myFacilities?.facilities || []
    const qbClassListData = facilities?.myFacilities?.qbclass_list || []
    const facilitiesFilteredData = facilities?.filteredMyFacilities?.facilities || []
    // const finalFacilitiesData = facilitiesFilteredData.length > 0 ? facilitiesFilteredData : facilitiesData
    const finalFacilitiesData =
        facilitiesFilteredData.length > 0
            ? [...facilitiesFilteredData].sort((a, b) => a.name.localeCompare(b.name))
            : [...facilitiesData].sort((a, b) => a.name.localeCompare(b.name));


    const [anchorEl, setAnchorEl] = useState(null)
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

    const [selectedQbClassId, setSelectedQbClassId] = useState('')
    const [selectedFacility, setSelectedFacility] = useState(null)
    const [editSelectedFacility, setEditSelectedFacility] = useState(null)

    const [openReportModal, setOpenReportModal] = useState(false)
    const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
    const [openAddFacilityModal, setOpenAddFacilityModal] = useState(false)

    const [facilityRefreshState, setFacilityRefreshState] = useState(false)

    const handleOpenReportModal = (row) => {
        setAnchorEl(null)
        setSelectedFacility(row)
        setOpenReportModal(true)
    }

    const handleCloseReportModal = () => {
        setSelectedFacility(null)
        setOpenReportModal(false)
    }


    const handleOpenEditFacilityModal = async (facility) => {
        setAnchorEl(null)
        const res = await facilities.getEditFacility(facility.number)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            setEditSelectedFacility(res?.data)
            setOpenEditFacilityModal(true)
        }
    }
    const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


    const handleOpenAddFacilityModal = () => setOpenAddFacilityModal(true)
    const handleCloseAddFacilityModal = () => setOpenAddFacilityModal(false)

    useEffect(() => {
        setLoading(facilities.loading)
    }, [facilities.loading])

    const handleClick = (event, row) => {
        setSelectedFacility(row)
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }


    useEffect(() => {
        if (qbClassListData.length > 1) {
            const allIds = qbClassListData.map((qb) => qb.id).join(';')
            setSelectedQbClassId(allIds)
        } else if (qbClassListData.length === 1) {
            setSelectedQbClassId(qbClassListData[0].id)
        }
    }, [qbClassListData])

    // const columns = [
    //     {
    //         flex: 0.18,
    //         minWidth: 290,
    //         field: 'name',
    //         headerName: 'Name',
    //         renderCell: params => {
    //             const { row } = params

    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.name}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.4,
    //         minWidth: 120,
    //         headerName: 'Address',
    //         field: 'address',
    //         valueGetter: params => new Date(params.value),
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.street} {params.row.city} {params.row.state} {params.row.zipcode} {params.row.country}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'phone',
    //         headerName: 'Phone #',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.phone}
    //             </Typography>
    //         )
    //     },

    //     // {
    //     //     flex: 0.125,
    //     //     field: 'actions',
    //     //     minWidth: 200,
    //     //     headerName: '',
    //     //     sortable: false,
    //     //     renderCell: params => (
    //     //         <>
    //     //             <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //     //                 <Button variant='outlined'
    //     //                     aria-haspopup='true' onClick={e => handleClick(e, params.row)} aria-controls='customized-menu'
    //     //                 >Actions
    //     //                     <ListItemIcon>
    //     //                         <Icon icon='mdi:chevron-down' fontSize={20} />
    //     //                     </ListItemIcon>
    //     //                 </Button>
    //     //             </Box>
    //     //             <Menu
    //     //                 keepMounted
    //     //                 elevation={0}
    //     //                 anchorEl={anchorEl}
    //     //                 onClose={handleClose}
    //     //                 id='customized-menu'
    //     //                 open={Boolean(anchorEl)}
    //     //                 anchorOrigin={{
    //     //                     vertical: 'bottom',
    //     //                     horizontal: 'center'
    //     //                 }}
    //     //                 transformOrigin={{
    //     //                     vertical: 'top',
    //     //                     horizontal: 'center'
    //     //                 }}
    //     //             >
    //     //                 <MenuItem onClick={handleOpenEditFacilityModal}>
    //     //                     <ListItemIcon>
    //     //                         <Icon icon='mdi:pencil-outline' fontSize={20} />
    //     //                     </ListItemIcon>
    //     //                     <ListItemText primary='View / Edit' />
    //     //                 </MenuItem>
    //     //                 <MenuItem onClick={handleOpenReportModal}>
    //     //                     <ListItemIcon>
    //     //                         <Icon icon='mdi:trash-can-outline' fontSize={20} />
    //     //                     </ListItemIcon>
    //     //                     <ListItemText primary='Report Location Closed' />
    //     //                 </MenuItem>

    //     //             </Menu>
    //     //         </>
    //     //     )
    //     // },
    //     {
    //         flex: 0.125,
    //         field: 'actions',
    //         minWidth: 200,
    //         headerName: '',
    //         sortable: false,
    //         renderCell: params => (
    //             <Box
    //                 sx={{
    //                     width: '100%',
    //                     display: 'flex',
    //                     alignItems: 'center',
    //                     justifyContent: 'center',
    //                     height: '100%',
    //                     py: 1
    //                 }}
    //             >
    //                 <Button
    //                     variant='outlined'
    //                     aria-haspopup='true'
    //                     onClick={e => handleClick(e, params.row)}
    //                     aria-controls='customized-menu'
    //                     endIcon={<Icon icon='mdi:chevron-down' fontSize={20} />}
    //                 >
    //                     Actions
    //                 </Button>

    //                 <Menu
    //                     keepMounted
    //                     elevation={0}
    //                     anchorEl={anchorEl}
    //                     onClose={handleClose}
    //                     id='customized-menu'
    //                     open={Boolean(anchorEl)}
    //                     anchorOrigin={{
    //                         vertical: 'bottom',
    //                         horizontal: 'center'
    //                     }}
    //                     transformOrigin={{
    //                         vertical: 'top',
    //                         horizontal: 'center'
    //                     }}
    //                 >
    //                     <MenuItem onClick={handleOpenEditFacilityModal}>
    //                         <ListItemIcon>
    //                             <Icon icon='mdi:pencil-outline' fontSize={20} />
    //                         </ListItemIcon>
    //                         <ListItemText primary='View / Edit' />
    //                     </MenuItem>
    //                     <MenuItem onClick={handleOpenReportModal}>
    //                         <ListItemIcon>
    //                             <Icon icon='mdi:trash-can-outline' fontSize={20} />
    //                         </ListItemIcon>
    //                         <ListItemText primary='Report Location Closed' />
    //                     </MenuItem>
    //                 </Menu>
    //             </Box>
    //         )
    //     }


    // ]


    // const handleSearch = (searchValue) => {
    //     setSearchText(searchValue)

    //     if (!searchValue.trim()) {
    //         setFilteredData(finalFacilitiesData)
    //         return
    //     }

    //     const lowercasedValue = searchValue.toLowerCase()

    //     const filtered = finalFacilitiesData.filter(row =>
    //         Object.values(row).some(val =>
    //             val?.toString().toLowerCase().includes(lowercasedValue)
    //         )
    //     )

    //     setFilteredData(filtered)
    // }

    const columns = useMemo(
        () => [
            {
                accessorKey: 'name', // instead of field
                header: 'Name', // instead of headerName
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.original.name}
                            </Typography>
                        </Box>
                    </Box>
                ),
                size: 290, // instead of minWidth
            },
            {
                accessorFn: (row) => `${row.street} ${row.city} ${row.state} ${row.zipcode} ${row.country}`,
                id: 'address',
                header: 'Address',
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original.street} {row.original.city} {row.original.state} {row.original.zipcode} {row.original.country}
                    </Typography>
                ),
                size: 120,
            },
            {
                accessorKey: 'phone',
                header: 'Phone #',
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original.phone}
                    </Typography>
                ),
                size: 110,
            },
            // {
            //     id: 'actions',
            //     header: '',
            //     enableSorting: false,
            //     Cell: ({ row }) => (
            //         <Box
            //             sx={{
            //                 width: '100%',
            //                 display: 'flex',
            //                 alignItems: 'center',
            //                 justifyContent: 'center',
            //                 py: 1,
            //             }}
            //         >
            //             <Button
            //                 variant="outlined"
            //                 aria-haspopup="true"
            //                 onClick={(e) => handleClick(e, row.original)}
            //                 aria-controls="customized-menu"
            //                 endIcon={<Icon icon="mdi:chevron-down" fontSize={20} />}
            //             >
            //                 Actions
            //             </Button>

            //             <Menu
            //                 keepMounted
            //                 elevation={0}
            //                 anchorEl={anchorEl}
            //                 onClose={handleClose}
            //                 id="customized-menu"
            //                 open={Boolean(anchorEl)}
            //                 anchorOrigin={{
            //                     vertical: 'bottom',
            //                     horizontal: 'center',
            //                 }}
            //                 transformOrigin={{
            //                     vertical: 'top',
            //                     horizontal: 'center',
            //                 }}
            //             >
            //                 <MenuItem onClick={handleOpenEditFacilityModal}>
            //                     <ListItemIcon>
            //                         <Icon icon="mdi:pencil-outline" fontSize={20} />
            //                     </ListItemIcon>
            //                     <ListItemText primary="View / Edit" />
            //                 </MenuItem>
            //                 <MenuItem onClick={handleOpenReportModal}>
            //                     <ListItemIcon>
            //                         <Icon icon="mdi:trash-can-outline" fontSize={20} />
            //                     </ListItemIcon>
            //                     <ListItemText primary="Report Location Closed" />
            //                 </MenuItem>
            //             </Menu>
            //         </Box>
            //     ),
            //     size: 200,
            // },
        ],
        [anchorEl, handleClick, handleClose, handleOpenEditFacilityModal, handleOpenReportModal],
    );





    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {},
    })
    // const filteredData = useMemo(() => {
    //     const trimmedValue = searchText.trim().toLowerCase();

    //     let data = facilitiesFilteredData.length > 0
    //         ? facilitiesFilteredData
    //         : facilitiesData;

    //     if (trimmedValue) {
    //         data = data.filter(row =>
    //             Object.values(row)
    //                 .join(' ')
    //                 .toLowerCase()
    //                 .includes(trimmedValue)
    //         );
    //     }

    //     return [...data].sort((a, b) => a.name.localeCompare(b.name));
    // }, [facilitiesData, facilitiesFilteredData, searchText]);


    // const handleChange = event => {
    //     const selected = event.target.value
    //     setSelectedQbClassId(selected)

    //     if (selected) {
    //         facilities.fetchFilteredMyFacilities(selected)
    //     }
    // }

    const selectedQbClassOption = watch("qbclassID");

    useEffect(() => {
        if (selectedQbClassOption) {
            facilities.fetchFilteredMyFacilities(selectedQbClassOption);
        }
    }, [selectedQbClassOption]);
    // getEditFacility


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(finalFacilitiesData) ? finalFacilitiesData : []),
        [finalFacilitiesData]
    )

    const [globalFilter, setGlobalFilter] = useState('');

    // Apply global filter on full data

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

    // Calculate page count based on filtered data
    const pageCount = Math.ceil(filteredData.length / pagination.pageSize);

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

            <Head>
                <title>{`My Facilities - Fusion Orthopedics`}</title>

                <meta
                    name="myFacilities"
                    content={`My Facilities - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    My Facilities <small>Add & Edit Facilities From Here</small>
                </Typography>
            </Box>


            <Card sx={{ padding: 5 }}>
                <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 7 }}>
                    {/* <CustomTextField
                        select
                        fullWidth
                        name="qbclassID"
                        value={selectedQbClassId}
                        // onChange={(e) => setSelectedQbClassId(e.target.value)}
                        onChange={handleChange}
                        // handleChange,
                        sx={{ maxWidth: 300 }}
                    >
                        {qbClassListData.length > 1 && (
                            <MenuItem value={qbClassListData.map((qb) => qb.id).join(';')}>
                                View All
                            </MenuItem>
                        )}

                        {[...qbClassListData]
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((qb) => (
                                <MenuItem key={qb.id} value={qb.id}>
                                    {qb.name}
                                </MenuItem>
                            ))}
                    </CustomTextField> */}


                    <Controller
                        name="qbclassID"
                        control={control}
                        render={({ field }) => {
                            const viewAllValue = qbClassListData.map((qb) => qb.id).join(';');

                            const sortedQbClasses = useMemo(() => {
                                const others = qbClassListData
                                    .filter((qb) => qb.id !== viewAllValue)
                                    .sort((a, b) => a.name.localeCompare(b.name));
                                return [{ id: viewAllValue, name: 'View All' }, ...others];
                            }, [qbClassListData, viewAllValue]);

                            const [searchTerm, setSearchTerm] = useState('');
                            const filteredQbClasses = useMemo(
                                () =>
                                    sortedQbClasses.filter((qb) =>
                                        qb.name.toLowerCase().includes(searchTerm.toLowerCase())
                                    ),
                                [sortedQbClasses, searchTerm]
                            );

                            const [menuOpen, setMenuOpen] = useState(false);
                            const [highlightIndex, setHighlightIndex] = useState(-1);
                            const menuItemRefs = useRef([]);

                            const chooseItem = (qb) => {
                                if (!qb) return;
                                field.onChange(qb.id);
                                setSearchTerm('');
                                setMenuOpen(false);
                                setHighlightIndex(-1);
                            };

                            const handleInputChange = (e) => {
                                setSearchTerm(e.target.value);
                                setMenuOpen(true);
                            };

                            const handleSearchKeyDown = (e) => {
                                e.stopPropagation();
                                const max = filteredQbClasses.length - 1;

                                if (e.key === 'ArrowDown') {
                                    e.preventDefault();
                                    setMenuOpen(true);
                                    setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                } else if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                } else if (e.key === 'Enter') {
                                    e.preventDefault();
                                    if (highlightIndex >= 0 && filteredQbClasses[highlightIndex]) {
                                        chooseItem(filteredQbClasses[highlightIndex]);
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
                                setSearchTerm('');
                            };

                            return (
                                <CustomTextField
                                    select
                                    fullWidth
                                    label=""
                                    value={field.value || viewAllValue}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        const selectedQb = qbClassListData.find((qb) => String(qb.id) === String(val)) || { id: viewAllValue };
                                        field.onChange(selectedQb.id);
                                        setSearchTerm('');
                                        setMenuOpen(false);
                                    }}
                                    SelectProps={{
                                        displayEmpty: true,
                                        open: menuOpen,
                                        onOpen: handleSelectOpen,
                                        onClose: handleSelectClose,
                                        MenuProps: {
                                            PaperProps: { sx: { maxHeight: 300 } },
                                            MenuListProps: {
                                                onKeyDown: (e) => e.stopPropagation(),
                                                subheader: (
                                                    <ListSubheader disableSticky>
                                                        <TextField
                                                            placeholder="Search QB Class..."
                                                            size="small"
                                                            fullWidth
                                                            value={searchTerm}
                                                            onChange={handleInputChange}
                                                            onKeyDown={handleSearchKeyDown}
                                                            inputProps={{ autoComplete: 'off' }}
                                                            inputRef={(input) => input && setTimeout(() => input.focus(), 0)}
                                                        />
                                                    </ListSubheader>
                                                ),
                                            },
                                            disableAutoFocusItem: true,
                                        },
                                    }}
                                    sx={{ maxWidth: 300 }}
                                >
                                    {filteredQbClasses.map((qb, index) => (
                                        <MenuItem
                                            key={qb.id}
                                            value={qb.id}
                                            ref={(el) => (menuItemRefs.current[index] = el)}
                                            selected={index === highlightIndex || field.value === qb.id}
                                            onMouseEnter={() => setHighlightIndex(index)}
                                            onClick={() => chooseItem(qb)}
                                            sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                        >
                                            {qb.name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            );
                        }}
                    />



                    <Button variant="outlined" sx={{ height: 40, ml: 2 }} onClick={handleOpenAddFacilityModal}>
                        <Icon icon='mdi:plus'></Icon> Add New Facility
                    </Button>
                </Box>

                <Box className="cus-tabel-data cus-fus-table">
                    {/* <DataGrid
                        autoHeight
                        columns={columns}
                        rows={filteredData}
                        getRowId={row => row?.number}
                        sortingMode="client"
                        filterMode="client"
                        pageSizeOptions={[10, 25, 50]}
                        paginationModel={paginationModel}
                        onPaginationModelChange={setPaginationModel}
                        slots={{
                            toolbar: QuickSearchToolbar,
                            footer: () => (
                                <CustomFooter totalRecords={filteredData.length} />
                            ),
                            noRowsOverlay: () => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', color: 'text.secondary', p: 2 }}>
                                    <Typography className='no-data-table'>No data available</Typography>
                                </Box>
                            )
                        }}
                        slotProps={{
                            toolbar: {
                                value: searchText,
                                clearSearch: () => setSearchText(''),
                                onChange: event => setSearchText(event.target.value)
                            }
                        }}
                    /> */}
                    {/* <MaterialReactTable
                        columns={columns || []}
                        data={Array.isArray(filteredData) ? filteredData : []}
                        enableSorting // sortingMode="client"
                        enableColumnFilters={false} // filterMode="client" (optional: disable MRT’s built-in filter UI)
                        enablePagination
                        enableGlobalFilter={false}
                        initialState={{
                            pagination: { pageSize: 10 }, // default page size
                        }}
                        globalFilterFn="includesString"
                        muiTablePaginationProps={{
                            rowsPerPageOptions: [10, 25, 50], // pageSizeOptions
                        }}
                        // Custom Toolbar
                        renderTopToolbarCustomActions={() => (
                            <Box sx={{ display: 'flex', gap: 2, p: 1 }}>
                                <TextField
                                    size="small"
                                    placeholder="Search…"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                />
                                {searchText && (
                                    <Typography
                                        onClick={() => setSearchText('')}
                                        sx={{ cursor: 'pointer', color: 'primary.main' }}
                                    >
                                        Clear
                                    </Typography>
                                )}
                            </Box>
                        )}
                        // Custom Footer
                        renderBottomToolbarCustom={() => (
                            <Box sx={{ p: 1, textAlign: 'center' }}>
                                <Typography variant="body2">
                                    Total Records: {filteredData.length}
                                </Typography>
                            </Box>
                        )}
                        // No Data Message
                        muiTableBodyProps={{
                            sx: {
                                '& td': { textAlign: 'center' },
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
                        data={Array.isArray(finalFacilitiesData) ? finalFacilitiesData : []}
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
                                <Typography variant="body2">Total Records: {finalFacilitiesData?.length}</Typography>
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
                        onGlobalFilterChange={setGlobalFilter}

                        rowCount={filteredData.length}
                        onPaginationChange={setPagination}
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
                                                handleOpenEditFacilityModal(row.original);
                                                handleClose();
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:pencil-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="View / Edit" />
                                        </MenuItem>
                                        <MenuItem
                                            onClick={() => {
                                                handleOpenReportModal(row.original);
                                                handleClose();
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:trash-can-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Report Location Closed" />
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
                                        {globalFilter ? (
                                            <IconButton
                                                onClick={() => {
                                                    setGlobalFilter('');
                                                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                }}
                                                edge="end"
                                            >
                                                <Icon icon="mdi:close" fontSize={18} />
                                            </IconButton>
                                        ) : null}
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
            </Card>


            <ReportLocation open={openReportModal} handleOpen={handleOpenReportModal} handleClose={handleCloseReportModal} facility={selectedFacility} />

            <EditFacility open={openEditFacilityModal} handleOpen={handleOpenEditFacilityModal} handleClose={handleCloseEditFacilityModal} facility={editSelectedFacility} />

            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} />
        </div >
    )
}

export default Myfacilities
