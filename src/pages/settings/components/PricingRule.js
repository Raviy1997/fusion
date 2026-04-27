// ** React Imports
import { useEffect, useMemo, useRef, useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu,
    TablePagination,
    Select,
    InputLabel,
    FormControl,
    InputAdornment
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { hospitalGroup } from 'src/hooks/settings/hospitalGroup'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import Link from 'next/link'
import { MaterialReactTable } from 'material-react-table'



const groupSchema = yup.object().shape({
    groupName: yup.string().required('Group name is required'),
})

const pricingRuleSchema = yup.object().shape({
    file: yup
        .mixed()
        .required('File is required')
        .test('fileType', 'Only .xlsx files are accepted', value =>
            value && value.name?.endsWith('.xlsx')
        )
})


const CustomCloseButton = styled(IconButton)(({ theme }) => ({
    top: 0,
    right: 0,
    color: 'grey.500',
    position: 'absolute',
    boxShadow: theme.shadows[2],
    transform: 'translate(10px, -10px)',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: '#FFF',
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
        transform: 'translate(7px, -5px)',
        backgroundColor: '#FFF'
    }
}))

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

const PricingRule = () => {
    const columns = useMemo(() => [
        {
            accessorKey: 'group_name',
            header: 'Group Name',
            enableSorting: true,
            size: 290,
            accessorFn: row => (row.group_name ?? '').toString().trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.group_name}
                </Typography>
            ),
        },
    ], []);


    const groups = hospitalGroup()
    const { setLoading } = useSpinner()


    useEffect(() => {
        groups.fetchHospitalGroups()
    }, [])

    // useEffect(() => {
    //     setLoading(groups.loading)
    // }, [groups.loading, setLoading])

    const tableData =
        groups?.hospitalGroups?.pricingGroupList && Array.isArray(groups.hospitalGroups.pricingGroupList)
            ? groups.hospitalGroups.pricingGroupList
            : [];

    const data = tableData.map(row => ({ ...row, id: row.groupID })) || [];

    // const handleSearch = value => {
    //     setSearchText(value)
    //     const filtered = data.filter(row =>
    //         row.group_name.toLowerCase().includes(value.toLowerCase())
    //     )
    //     setFilteredData(filtered)
    // }

    const {
        control: groupControl,
        handleSubmit: handleGroupSubmit,
        setValue: setGroupValue,
        formState: { errors: groupErrors },
        reset,
    } = useForm({
        resolver: yupResolver(groupSchema),
        defaultValues: {
            groupName: '',
            groupID: null
        }
    })

    const {
        control: pricingControl,
        handleSubmit: handlePricingSubmit,
        formState: { errors: pricingErrors },
        reset: pricingReset
    } = useForm({
        resolver: yupResolver(pricingRuleSchema),
        defaultValues: {
            file: null
        }
    })

const [pricingLoading, setPricingLoading] = useState(false)
const [addGroupLoading, setAddGroupLoading] = useState(false)
const [editGroupLoading, setEditGroupLoading] = useState(false)
const [deleteGroupLoading, setDeleteGroupLoading] = useState(false)
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [open, setOpen] = useState(false)

    const [openAddRole, setOpenAddRole] = useState(false)
    const [editRow, setEditRow] = useState(null)
    const [selectedFile, setSelectedFile] = useState(null)
    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [openDeleteGroup, setOpenDeleteGroup] = useState(false)
    const [pricingRuleFile, setPricingRuleFile] = useState(null)


    useEffect(() => {
        setPricingRuleFile(groups?.hospitalGroups?.pricing_rule_latest_file)
    }, [groups?.hospitalGroups?.pricing_rule_latest_file])


    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }

    const handleAddRoleClickOpen = () => {
        reset()
        setOpenAddRole(true)
    }

    const handleCloseAddRole = () => {
        reset()
        setOpenAddRole(false)
    }

    const handleEdit = row => {
        setGroupValue('groupName', row.group_name)
        setGroupValue('groupID', row.groupID)
        setEditRow(row)
        setOpen(true)
    }
    const handleClose = () => {
        reset()
        setOpen(false)
    }

    // const onSubmitAdd = async (data) => {

    //     const response = await groups.createHospitalGroup(data.groupName)
    //     if (response?.messageCode === 200 && response?.messageType === 'success') {
    //         groups.fetchHospitalGroups()
    //         handleCloseAddRole()
    //     }
    // }
const onSubmitAdd = async (data) => {
    try {
        setAddGroupLoading(true)

        const response = await groups.createHospitalGroup(data.groupName)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            groups.fetchHospitalGroups()
            handleCloseAddRole()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setAddGroupLoading(false)
    }
}
    // const onSubmitEdit = async (formData) => {
    //     const payloadData = {
    //         groupID: editRow?.groupID,
    //         groupName: formData.groupName
    //     }


    //     const response = await groups.updateHospitalGroup(payloadData)
    //     if (response?.messageCode === 200 && response?.messageType === 'success') {
    //         groups.fetchHospitalGroups()
    //         handleClose()
    //     }
    // }
const onSubmitEdit = async (formData) => {
    try {
        setEditGroupLoading(true)

        const payloadData = {
            groupID: editRow?.groupID,
            groupName: formData.groupName
        }

        const response = await groups.updateHospitalGroup(payloadData)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            groups.fetchHospitalGroups()
            handleClose()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setEditGroupLoading(false)
    }
}
    const fileInputRef = useRef(null)

    // const onSubmitUploadPricingRule = async (data) => {

    //     const response = await groups.uploadPricingRule(data)
    //     if (response?.messageCode === 200 && response?.messageType === 'success') {
    //         setPricingRuleFile(response?.data?.pricing_rule_latest_file)
    //         pricingReset()
    //         if (fileInputRef.current) {
    //             fileInputRef.current.value = null
    //         }
    //         setSelectedFile(null)
    //     }
    // }
    const onSubmitUploadPricingRule = async (data) => {
    try {
        setPricingLoading(true)

        const response = await groups.uploadPricingRule(data)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            setPricingRuleFile(response?.data?.pricing_rule_latest_file)
            pricingReset()
            if (fileInputRef.current) {
                fileInputRef.current.value = null
            }
            setSelectedFile(null)
        }

    } catch (err) {
        console.error(err)
    } finally {
        setPricingLoading(false)
    }
}

    const handleClickDeleteOpen = (row) => {
        setSelectedRow(row)
        setOpenDeleteGroup(true)
    }

    const handleClickDeleteClose = () => {
        setOpenDeleteGroup(false)

    }

    // const handleConfirmDelete = async () => {
    //     const id = selectedRow?.groupID
    //     if (!id) return

    //     const res = await groups.deleteHospitalGroup(id)
    //     if (res?.messageCode === 200) {
    //         setOpenDeleteGroup(false)
    //         handleClose()
    //     }
    // }
const handleConfirmDelete = async () => {
    try {
        setDeleteGroupLoading(true)

        const id = selectedRow?.groupID
        if (!id) return

        const res = await groups.deleteHospitalGroup(id)
        if (res?.messageCode === 200) {
            setOpenDeleteGroup(false)
            handleClose()
        }

    } catch (err) {
        console.error(err)
    } finally {
        setDeleteGroupLoading(false)
    }
}

    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(() => data, [data]);

    const [globalFilter, setGlobalFilter] = useState('');

    const filteredData = useMemo(() => {
        if (!Array.isArray(memoizedData)) return [];

        if (!globalFilter) return memoizedData;

        const filter = globalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, '');

        return memoizedData.filter((row) =>
            columns.some((col) => {
                const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
                const strVal = String(rawValue ?? '').toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, '');
                return strVal.includes(filter) || (filterNumeric && numericVal.includes(filterNumeric));
            })
        );
    }, [memoizedData, globalFilter, columns]);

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

    const [sorting, setSorting] = useState([])


    const sortedData = useMemo(() => {
        if (!Array.isArray(filteredData)) return [];

        if (sorting.length === 0) {
            return [...filteredData].sort((a, b) =>
                String(a.group_name ?? '').localeCompare(String(b.group_name ?? ''), undefined, { sensitivity: 'base' })
            );
        }

        const { id, desc } = sorting[sorting.length - 1];
        const col = columns.find(c => c.accessorKey === id);

        return [...filteredData].sort((a, b) => {
            let aVal = col?.accessorFn ? col.accessorFn(a) : a[id] ?? '';
            let bVal = col?.accessorFn ? col.accessorFn(b) : b[id] ?? '';

            return desc
                ? String(bVal).localeCompare(String(aVal), undefined, { sensitivity: 'base' })
                : String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
        });
    }, [filteredData, sorting, columns]);

    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Pricing Rule
                        </Typography>

                        <form onSubmit={handlePricingSubmit(onSubmitUploadPricingRule)}>
                            <Grid container>
                                <Grid item sm={8} xs={12} md={6}>
                                    <Controller
                                        name="file"
                                        control={pricingControl}
                                        rules={{
                                            required: 'Please select a valid .xlsx file'
                                        }}
                                        render={({ field: { onChange, ref } }) => (
                                            <TextField
                                                sx={{ mb: 0 }}
                                                fullWidth
                                                className="custom-file-label"
                                                type="file"
                                                error={!!pricingErrors.file}
                                                helperText={pricingErrors.file?.message || ''}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                                inputProps={{
                                                    accept: '.xlsx'
                                                }}
                                                inputRef={fileInputRef}
                                                onChange={e => {
                                                    const file = e.target.files[0]
                                                    onChange(file)
                                                    setSelectedFile(file)
                                                }}
                                                variant="outlined"
                                                margin="normal"
                                                rules={{
                                                    required: 'Please select a valid .xlsx file'
                                                }}
                                            />
                                        )}
                                    />
                                    {pricingRuleFile &&
                                        <Box className="capCodes Download" sx={{ display: 'flex', gap: '2px', alignItem: 'center', mb: 5 }}>
                                            <Icon icon='mdi:file-excel-outline' width={20} height={20} />
                                            <Link href={pricingRuleFile} target="_blank" download=""> Download Current Spreadsheet</Link>
                                        </Box>
                                    }
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="warning"
                                        sx={{ mt: 2 }}
                                        disabled={pricingLoading}
                                    >
                                      {pricingLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}
                                    </Button>
                                </Grid>

                                <Grid item xs={12}>

                                </Grid>
                            </Grid>
                        </form>

                        <Typography sx={{ marginTop: '20px', marginBottom: '20px' }}><hr /></Typography>
                    </Box>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Hospital Groups
                        </Typography>
                        <Button variant='outlined' className="MuiButton-outlinedSecondary"
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add New Group
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data cus-fus-table">
                        {paginatedData &&
                            <MaterialReactTable
                                columns={memoizedColumns}
                                data={paginatedData}
                                enableSorting
                                enableMultiSort={false}
                                initialState={memoizedInitialState}
                                state={{
                                    pagination,
                                    globalFilter,
                                    sorting,
                                    isLoading: groups.loading
                                }}
                                onSortingChange={(updater) => {
                                    setSorting((prev) => {
                                        const next = typeof updater === "function" ? updater(prev) : updater;
                                        if (!next || next.length === 0) return [];
                                        const last = next[next.length - 1];
                                        return last ? [last] : [];
                                    });
                                }}
                                positionActionsColumn="last"
                                enableSortingRemoval
                                enablePagination={false}
                                manualPagination
                                enableGlobalFilter
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                enableRowActions={true}
                                onPaginationChange={setPagination}
                                onGlobalFilterChange={setGlobalFilter}
                                rowCount={filteredData.length}
                                renderRowActions={({ row }) => {
                                    const [anchorEl, setAnchorEl] = useState(null);
                                    const open = Boolean(anchorEl);

                                    const handleClick = (event) => setAnchorEl(event.currentTarget);
                                    const handleClose = () => setAnchorEl(null);

                                    return (
                                        <Box>
                                            <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                                                <Button
                                                    aria-controls="simple-menu"
                                                    aria-haspopup="true"
                                                    onClick={(e) => handleClick(e, row.original)}
                                                >
                                                    <Icon icon="mdi:dots-vertical" width={20} height={20} />
                                                </Button>
                                            </Box>

                                            <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                                                <MenuItem
                                                    onClick={() => {
                                                        handleEdit(row?.original)
                                                        handleClose()
                                                    }}
                                                >
                                                    View / Edit
                                                </MenuItem>
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickDeleteOpen(row?.original)
                                                        handleClose()
                                                    }}
                                                >
                                                    Delete
                                                </MenuItem>
                                            </Menu>
                                        </Box >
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
                        }
                    </Box>
                </CardContent >
            </Card >


            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h4' component='span' color="white">
                        Add New Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Controller
                        name='groupName'
                        control={groupControl}
                        render={({ field }) => (
                            <CustomTextField
                                {...field}
                                fullWidth
                                label='Group Name'
                                error={!!groupErrors.groupName}
                                helperText={groupErrors.groupName?.message}
                                sx={{ mb: 4 }}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                    <Button variant='contained' color='warning'  disabled={addGroupLoading} onClick={handleGroupSubmit(onSubmitAdd)}>  {addGroupLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                </DialogActions>
            </Dialog >


            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Controller
                        name='groupName'
                        control={groupControl}
                        render={({ field }) => (
                            <CustomTextField
                                {...field}
                                fullWidth
                                label='Group Name'
                                error={!!groupErrors.groupName}
                                helperText={groupErrors.groupName?.message}
                                sx={{ mb: 4 }}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} variant='outlined'>Close</Button>
                    <Button variant='contained' color='warning' disabled={editGroupLoading} onClick={handleGroupSubmit(onSubmitEdit)}> {editGroupLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Save'}</Button>
                </DialogActions>
            </Dialog >


            <Dialog
                open={openDeleteGroup}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography>Are you sure to delete this group ?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning'  disabled={deleteGroupLoading} onClick={handleConfirmDelete}>
                         {deleteGroupLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Yes'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default PricingRule
