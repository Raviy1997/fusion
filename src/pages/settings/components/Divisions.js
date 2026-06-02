// ** React Imports
import { useEffect, useMemo, useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    TablePagination
} from '@mui/material'

import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { MaterialReactTable } from 'material-react-table'
import { useDivisions } from 'src/hooks/settings/divisions'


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

const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
})



const Divisions = () => {
    const columns = useMemo(() => [
        {
            accessorKey: 'id',
            header: 'Division ID',
            enableSorting: true,
            size: 290,
            accessorFn: (row) => row.id,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.id}
                    </Typography>
                </Box>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Division Name',
            enableSorting: false,
            size: 250,
            accessorFn: (row) => row.name?.trim(),
            Cell: ({ row }) => (
                <Typography
                    noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}
                >
                    {row.original.name}
                </Typography>
            ),
        },
    ], []);
    const [addDivisionLoading, setAddDivisionLoading] = useState(false)
    const [editDivisionLoading, setEditDivisionLoading] = useState(false)
    const [deleteDivisionLoading, setDeleteDivisionLoading] = useState(false)

    // const groupData = locationGroup()
    const divisions = useDivisions()
    const { setLoading } = useSpinner()


    useEffect(() => {
        // groupData.fetchTrayMinders()
        divisions.fetchDivisions()
    }, [])

    // useEffect(() => {
    //     setLoading(divisions.loading);
    // }, [divisions.loading, setLoading]);



    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openEdit, setOpenEdit] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openDeleteDivision, setOpenDeleteDivision] = useState(false)
    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [locationGroup, setLocationGroup] = useState(null)

    const [pendingDistributor, setPendingDistributor] = useState(null);
    const [pendingNewValue, setPendingNewValue] = useState([]);

    const handleEditClose = () => {
        reset()
        setOpenEdit(false)
    }

    const handleClickDeleteOpen = (row) => {
        setSelectedRow(row)
        setOpenDeleteDivision(true)
    }
    const handleClickDeleteClose = () => setOpenDeleteDivision(false)


    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }

    const divisionsList = divisions?.divisions?.data?.divisions || [];

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        reset
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
        }
    })

    // const onSubmit = async (data) => {
    //     const res = await divisions.addDivision(data)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         reset()
    //         handleCloseAddRole()
    //         setSelectedRow(null)
    //     }
    // }

    const onSubmit = async (data) => {
        try {
            setAddDivisionLoading(true)

            const res = await divisions.addDivision(data)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                reset()
                handleCloseAddRole()
                setSelectedRow(null)
            }

        } catch (err) {
            console.error(err)
        } finally {
            setAddDivisionLoading(false)
        }
    }

    const handleEdit = (row) => {
        setSelectedRow(row)
        setValue('name', row.name)
        setOpenEdit(true)
    }

    // const handleEditDivisionSubmit = async (data) => {

    //     const formattedData = {
    //         divisionID: selectedRow?.id,
    //         divisionName: data.name,
    //     }

    //     const res = await divisions.updateDivision(formattedData)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         reset()
    //         handleEditClose()
    //         setSelectedRow(null)
    //     }
    // }
    const handleEditDivisionSubmit = async (data) => {
        try {
            setEditDivisionLoading(true)

            const formattedData = {
                divisionID: selectedRow?.id,
                divisionName: data.name,
            }

            const res = await divisions.updateDivision(formattedData)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                reset()
                handleEditClose()
                setSelectedRow(null)
            }

        } catch (err) {
            console.error(err)
        } finally {
            setEditDivisionLoading(false)
        }
    }

    // const handleDeleteDivisionSubmit = async (e) => {
    //     e.preventDefault()

    //     if (selectedRow?.id) {
    //         const res = await divisions.deleteDivision(selectedRow.id)
    //         if (res?.messageCode === 200 && res?.messageType === 'success') {
    //             handleClickDeleteClose()
    //             setSelectedRow(null)
    //         }
    //     }
    // }
    const handleDeleteDivisionSubmit = async (e) => {
        e.preventDefault()

        try {
            setDeleteDivisionLoading(true)

            if (selectedRow?.id) {
                const res = await divisions.deleteDivision(selectedRow.id)
                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    handleClickDeleteClose()
                    setSelectedRow(null)
                }
            }

        } catch (err) {
            console.error(err)
        } finally {
            setDeleteDivisionLoading(false)
        }
    }


    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(divisionsList) ? divisionsList : []),
        [divisionsList]
    )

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
            return [...filteredData].sort((a, b) => {
                const aVal = columns[0]?.accessorFn ? columns[0].accessorFn(a) : a.name ?? '';
                const bVal = columns[0]?.accessorFn ? columns[0].accessorFn(b) : b.name ?? '';
                return String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
            });
        }

        const { id, desc } = sorting[sorting.length - 1];
        const col = columns.find(c => c.accessorKey === id);

        return [...filteredData].sort((a, b) => {
            const aVal = col?.accessorFn ? col.accessorFn(a) : a[id] ?? '';
            const bVal = col?.accessorFn ? col.accessorFn(b) : b[id] ?? '';
            return desc
                ? String(bVal).localeCompare(String(aVal), undefined, { sensitivity: 'base' })
                : String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
        });
    }, [filteredData, sorting, columns]);


    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);
    const [firstLoad, setFirstLoad] = useState(true)

    useEffect(() => {
        if (!divisions.loading) setFirstLoad(false)
    }, [divisions.loading])

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Division Lists
                        </Typography>

                        <Typography className="group-btn" variant='div' color='orange' sx={{ textAlign: 'end', alignItems: 'flex-end', display: 'flex', flexDirection: 'column', gap: 2, }}>
                            <Button variant='outlined' className="MuiButton-outlinedSecondary"
                                onClick={handleAddRoleClickOpen}
                            >
                                <Icon icon='mdi:plus'></Icon>
                                Add New Division
                            </Button>

                        </Typography>
                    </Box>
                    <Box className="cus-tabel-data cus-fus-table">
                        {/* {paginatedData && */}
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
                                isLoading: divisions.loading || firstLoad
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
                                            <MenuItem onClick={() => {
                                                handleEdit(row?.original)
                                                handleClose()
                                            }}>
                                                View / Edit
                                            </MenuItem>
                                            <MenuItem onClick={() => {
                                                handleClickDeleteOpen(row?.original)
                                                handleClose()
                                            }}>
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

                            // renderEmptyRowsFallback={() => (
                            //     <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                            //         <Typography className="no-data-table">No data available</Typography>
                            //     </Box>
                            // )}
                            renderEmptyRowsFallback={() =>
                                !(divisions.loading || firstLoad) && (
                                    <Typography>No data available</Typography>
                                )
                            }
                        />
                        {/* } */}
                    </Box>
                </CardContent>
            </Card>

            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Division
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent>

                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...register('name')}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                            sx={{ mb: 4 }}
                        />

                    </DialogContent>

                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit' disabled={addDivisionLoading}
                        >
                            {addDivisionLoading ? (
                                <CircularProgress size={20} sx={{ color: '#fff' }} />
                            ) : 'Save'}</Button>
                    </DialogActions >
                </form>
            </Dialog >

            <Dialog
                open={openEdit}
                onClose={handleEditClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Division
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleEditClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <Box sx={{ pointerEvents: 'auto', opacity: 1, overflow: 'auto' }}>
                    <form onSubmit={handleSubmit(handleEditDivisionSubmit)} noValidate>
                        <DialogContent >
                            <CustomTextField
                                fullWidth
                                label='Name'
                                {...register('name')}
                                error={!!errors.name}
                                helperText={errors.name?.message}
                                sx={{ mb: 4 }}
                            />

                        </DialogContent>

                        <DialogActions >
                            <Button onClick={handleEditClose} variant='outlined'>Close</Button>
                            <Button variant='contained' color='warning' type='submit' disabled={editDivisionLoading}
                            >
                                {editDivisionLoading ? (
                                    <CircularProgress size={20} sx={{ color: '#fff' }} />
                                ) : 'Save'}</Button>
                        </DialogActions >
                    </form>

                </Box>
            </Dialog >

            <Dialog
                open={openDeleteDivision}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Division
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleDeleteDivisionSubmit} noValidate>
                    <DialogContent >
                        <Typography>Are you sure to delete this division ?</Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit' disabled={deleteDivisionLoading}
                        >
                            {deleteDivisionLoading ? (
                                <CircularProgress size={20} sx={{ color: '#fff' }} />
                            ) : 'Yes'}</Button>
                    </DialogActions >
                </form>
            </Dialog >


        </>
    )
}
export default Divisions
