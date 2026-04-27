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
    InputLabel,
    Select,
    FormControl,
    InputAdornment,
    ListItemIcon,
    ListItemText
} from '@mui/material'

// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { useSpinner } from 'src/context/SpinnerContext'
import { feedback } from 'src/hooks/settings/lmrFeedback'
import { CustomFooter } from 'src/@core/layouts/utils'
import { MaterialReactTable } from 'material-react-table'
import toast from 'react-hot-toast'
import settingsConfig from 'src/configs/settings'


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


const LMRFeedback = () => {
    const columns = useMemo(() => [
        {
            accessorKey: 'rep_name',
            header: 'Rep Name',
            size: 120,
            enableSorting: true,
            accessorFn: (row) => row.rep_name?.trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {row.original.rep_name}
                </Typography>
            ),
        },
        {
            accessorKey: 'rep_phone',
            header: 'Rep Phone',
            size: 100,
            enableSorting: true,
            accessorFn: (row) => row.rep_phone?.trim(),
            Cell: ({ row }) => <Typography variant="body2">{row.original.rep_phone}</Typography>,
        },
        {
            accessorKey: 'doctor',
            header: 'Doctor',
            size: 100,
            enableSorting: true,
            accessorFn: (row) => row.doctor?.trim().toLowerCase(),
            Cell: ({ row }) => <Typography variant="body2">{row.original.doctor}</Typography>,
        },
        {
            accessorKey: 'received_date',
            header: 'Date Received',
            size: 170,
            enableSorting: true,
            Cell: ({ row }) => <Typography variant="body2">{row.original.received_date}</Typography>,
        },
        {
            accessorKey: 'products_used',
            header: 'Products Used',
            size: 100,
            enableSorting: true,
            accessorFn: (row) => row.products_used?.trim().toLowerCase(),
            Cell: ({ row }) => <Typography variant="body2">{row.original.products_used}</Typography>,
        },
        {
            accessorKey: 'doctor_satisfaction',
            header: 'Doctor Satisfaction',
            size: 200,
            enableSorting: true,
            accessorFn: (row) => row.doctor_satisfaction?.trim().toLowerCase(),
            Cell: ({ row }) => <Typography variant="body2">{row.original.doctor_satisfaction}</Typography>,
        },
        {
            accessorKey: 'comments',
            header: 'Comments',
            size: 80,
            enableSorting: true,
            accessorFn: (row) => row.comments?.trim().toLowerCase(),
            Cell: ({ row }) => <Typography variant="body2">{row.original.comments}</Typography>,
        },
    ], []);




    const lmrFeedback = feedback()

    useEffect(() => {
        lmrFeedback.fetchFeedback()
    }, [])

    const { setLoading } = useSpinner()


const [deleteLoading, setDeleteLoading] = useState(false)
    // useEffect(() => {
    //     setLoading(lmrFeedback.loading);
    // }, [lmrFeedback.loading, setLoading]);


    const feedbackArray = lmrFeedback?.feedback?.lmr_feedbacks || []

    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationFormModel, setPaginationFormModel] = useState({ page: 0, pageSize: 10 })


    const [openFeedbackPreview, setOpenFeedbackPreview] = useState(null)

    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)

    const handleClickOpenEditFormCategory = (row) => {
        setSelectedRow(row)
        setOpenFeedbackPreview(true);
    };

    const handleClickFeedbackClose = () => {
        setOpenFeedbackPreview(false);
        setSelectedRow(null);
    };
    const [openDeleteRegion, setOpenDeleteRegion] = useState(false)
    const handleClickDeleteOpen = (row) => {
        setSelectedRow(row)
        setOpenDeleteRegion(true)
    }

    const handleClickDeleteClose = () => setOpenDeleteRegion(false)

    // const handleDeleteFeedbackSubmit = async (e) => {
    //     e.preventDefault()

    //     if (selectedRow?.id) {
    //         const res = await lmrFeedback.deleteLMRFeedback(selectedRow.id)
    //         if (res?.messageCode === 200 && res?.messageType === 'success') {
    //             setSelectedRow(null)
    //             handleClickDeleteClose()
    //         }
    //     }
    // }

const handleDeleteFeedbackSubmit = async (e) => {
    e.preventDefault()

    try {
        setDeleteLoading(true) 

        if (selectedRow?.id) {
            const res = await lmrFeedback.deleteLMRFeedback(selectedRow.id)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                setSelectedRow(null)
                handleClickDeleteClose()
            }
        }

    } catch (err) {
        console.error(err)
    } finally {
        setDeleteLoading(false) 
    }
}


    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }


    const satisfactionOptions = [
        "Strongly Unsatisfied",
        "Unsatisfied",
        "Somewhat Unsatisfied",
        "Unsure",
        "Somewhat Satisfied",
        "Satisfied",
        "Strongly Satisfied"
    ]

    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(feedbackArray) ? feedbackArray : []),
        [feedbackArray]
    )

    const [globalFilter, setGlobalFilter] = useState('');
    const [sorting, setSorting] = useState([])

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



    const sortedData = useMemo(() => {
        if (!Array.isArray(filteredData)) return [];

        if (sorting.length === 0) {
            return [...filteredData].sort((a, b) => {
                const aVal = (a.rep_name ?? '').toString().trim().toLowerCase();
                const bVal = (b.rep_name ?? '').toString().trim().toLowerCase();
                return aVal.localeCompare(bVal, undefined, { sensitivity: 'base' });
            });
        }

        const { id, desc } = sorting[sorting.length - 1];
        const col = columns.find(c => c.accessorKey === id);

        return [...filteredData].sort((a, b) => {
            let aVal = col?.accessorFn ? col.accessorFn(a) : a[id];
            let bVal = col?.accessorFn ? col.accessorFn(b) : b[id];

            if (!aVal && !bVal) return 0;

            if (id === 'received_date') {
                const aDate = new Date(aVal);
                const bDate = new Date(bVal);
                return desc ? bDate - aDate : aDate - bDate;
            }

            if (!isNaN(aVal) && !isNaN(bVal)) {
                return desc ? bVal - aVal : aVal - bVal;
            }

            return desc
                ? String(bVal ?? '').localeCompare(String(aVal ?? ''))
                : String(aVal ?? '').localeCompare(String(bVal ?? ''));
        });
    }, [filteredData, sorting, columns]);

    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);
    const [firstLoad, setFirstLoad] = useState(true)
    useEffect(() => {
        if (!lmrFeedback.loading && feedbackArray.length) {
            setFirstLoad(false)
        }
    }, [lmrFeedback.loading, feedbackArray])
    const handleExportLMRFeedbackCsv = async (e) => {
        e.preventDefault();

        const res = await lmrFeedback.exportLMRFeedbackCsv();

        // if (res?.messageCode === 200 && res?.messageType === 'success') {
        //     const fileUrl = res?.data?.csv_url;
        //     console.log(res, "res?.data")

        //     if (!fileUrl) return;

        //     window.open(fileUrl, '_blank');
        // }
    };

    return (
        <>
            <Card sx={{ pEditing: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            LMR Feedback
                        </Typography>
                        <Button variant='contained'
                            onClick={handleExportLMRFeedbackCsv}
                        >
                            Export CSV
                        </Button>
                    </Box>

                    <Box className="cus-tabel-data cus-fus-table">
                        <MaterialReactTable
                            columns={memoizedColumns}
                            // data={paginatedData}
                            data={(lmrFeedback.loading || firstLoad) ? [] : paginatedData}
                            enableSorting
                            enableMultiSort={false}
                            initialState={memoizedInitialState}
                            state={{
                                pagination,
                                globalFilter,
                                sorting,
                                // isLoading: lmrFeedback.loading
                                isLoading: lmrFeedback.loading || firstLoad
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
                                                handleClickOpenEditFormCategory(row?.original)
                                                handleClose()
                                            }}>
                                                Preview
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
                                !(lmrFeedback.loading || firstLoad) && (
                                    <Typography>No data available</Typography>
                                )
                            }
                        />
                    </Box>

                </CardContent>
            </Card >


            <Dialog
                className="lg-modal-popup"
                open={openFeedbackPreview}
                onClose={handleClickFeedbackClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        LMR Feedback Preview
                    </Typography>
                    <CustomCloseButton className='cus-secondary-greenclose' aria-label='close' onClick={handleClickFeedbackClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>



                <DialogContent>
                    <Typography variant='h4'>Please provide feedback for the following LMR product(s)</Typography>
                    <Typography>{selectedRow?.products_used}</Typography>

                    <Typography variant='h4' sx={{ mt: 4 }}>Rate the doctor's satisfaction with the LMR product(s)</Typography>

                    <Box className='lmr-satisfaction' sx={{ display: 'flex', justifyContent: 'space-between', mt: 7, mb: 7 }}>
                        {satisfactionOptions.map(option => (
                            <Box key={option} sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Icon
                                    icon="mdi:circle"
                                    color={selectedRow?.doctor_satisfaction === option ? "orange" : "lightgray"}
                                    width={24}
                                    height={24}
                                />
                                <Typography variant="caption" sx={{ color: '#000 !important' }}>{option}</Typography>
                            </Box>
                        ))}
                    </Box>

                    <Typography >Comments</Typography>
                    <TextField
                        className="lmr-feedback"
                        fullWidth
                        multiline
                        value={selectedRow?.comments || ''}
                        InputProps={{ readOnly: true }}
                        sx={{ mt: 1 }}
                    />
                </DialogContent>

            </Dialog >


            <Dialog
                open={openDeleteRegion}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete LMR Feedback
                    </Typography>
                    <CustomCloseButton className='cus-secondary-redclose' aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleDeleteFeedbackSubmit} noValidate>
                    <DialogContent >
                        <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to delete this feedback ?</Typography>
                    </DialogContent>
                    <DialogActions className='cus-secondary-redbtn'>
                        <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit' disabled={deleteLoading}> {deleteLoading ? (
    <CircularProgress size={20} sx={{ color: '#fff' }} />
  ) : 'Yes'}</Button>
                    </DialogActions >
                </form>
            </Dialog >
        </>
    )
}

export default LMRFeedback