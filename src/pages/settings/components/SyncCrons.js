// ** React Imports
import { useEffect, useMemo, useState } from 'react'

// ** MUI Imports
import {
    Box,
    Button,
    Card,
    CardContent,
    Typography,
    IconButton,
    MenuItem,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    TablePagination,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    styled,
} from '@mui/material'

import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { regions } from 'src/hooks/settings/regions'
import { CustomFooter } from 'src/@core/layouts/utils'
import { MaterialReactTable } from 'material-react-table'
import { useSyncCrons } from 'src/hooks/settings/syncCrons'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'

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

const SyncCrons = () => {
    const crons = useSyncCrons()
    const products = featuredProducts()
    const { setLoading } = useSpinner()

    useEffect(() => {
        crons.fetchSyncCrons()
    }, [])

    useEffect(() => {
        setLoading(crons.loading || products.loading);
    }, [crons.loading, products.loading, setLoading]);

    const cronsData = crons?.syncCrons || []

    const [hasButtonStatus, setHasButtonStatus] = useState(false);
    const [openWarningModal, setOpenWarningModal] = useState(false)

    useEffect(() => {
        const value = cronsData?.some(item => item.buttonStatus === 1);
        setHasButtonStatus(value);
    }, [cronsData]);

    const convertToTimezone = (dateString, timezone) => {
        if (!dateString) return '-';

        const date = new Date(dateString);

        const options = {
            timeZone: timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        };

        return new Intl.DateTimeFormat('en-US', options)
            .format(date)
            .replace(',', '');
    };

    const columns = useMemo(() => [
        {
            accessorKey: 'groupName',
            header: 'Group Name',
            enableSorting: true,
            size: 100,
            accessorFn: (row) => row.groupName,

            Cell: ({ row }) => {
                const isChild = row.depth > 0;

                const hasChildren =
                    row.original.sub_cron_information?.length > 0;

                const showParentArrow =
                    !isChild &&
                    row.original.buttonStatus === 0 &&
                    hasChildren;

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

                        {showParentArrow && (
                            <Icon
                                icon={
                                    row.getIsExpanded()
                                        ? 'mdi:chevron-down'
                                        : 'mdi:chevron-right'
                                }
                                width={18}
                                style={{ cursor: 'pointer' }}
                                onClick={row.getToggleExpandedHandler()}
                            />
                        )}

                        {isChild && (
                            <Icon
                                icon="mdi:subdirectory-arrow-right"
                                width={18}
                                color="#6B7280"
                            />
                        )}

                        <Typography
                            noWrap
                            variant="body2"
                            sx={{
                                color: 'text.primary',
                                fontWeight: 600,
                                pl: isChild ? 1 : 0
                            }}
                        >
                            {isChild
                                ? row.original.url
                                : row.original.groupName}
                        </Typography>

                    </Box>
                );
            },
        },
        {
            accessorKey: 'status',
            header: 'Status',
            enableSorting: false,
            size: 150,

            Cell: ({ row }) => {
                const isChild = row.depth > 0;
                const status = isChild
                    ? row.original.status
                    : row.original.buttonStatus === 0
                        ? row.original.status
                        : '';
                const color =
                    status === 'success'
                        ? '#22C55E'
                        : status === 'failed'
                            ? '#EF4444'
                            : '#6B7280';
                const backgroundColor = status === 'success'
                    ? 'rgba(34,197,94,0.12)'
                    : status === 'failed'
                        ? 'rgba(239,68,68,0.12)'
                        : 'transparent';
                return (
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 600,
                            color: color,
                            width: "100px",
                            justifyContent: "center",
                            borderRadius: "100px",
                            display: "flex",
                            width: "80px",
                            backgroundColor: backgroundColor,
                            textTransform: 'capitalize'
                        }
                        }
                    >
                        {status}
                    </Typography >
                );
            },
        },
        {
            accessorKey: 'syncedBy',
            header: 'Synced By',
            enableSorting: true,
            size: 290,
            accessorFn: (row) => row.syncedBy,

            Cell: ({ row }) => {
                const isChild = row.depth > 0;
                const value = isChild
                    ? row.parent?.original?.syncedBy
                    : row.original.syncedBy;

                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography
                            noWrap
                            variant="body2"
                            sx={{
                                color: 'text.primary',
                                fontWeight: 600,
                            }}
                        >
                            {row.original.syncedBy}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            accessorKey: 'lastTimeSynced',
            header: 'Last Activity',
            enableSorting: false,
            size: 250,

            accessorFn: (row) =>
                convertToTimezone(
                    row.updatedOn || row.lastTimeSynced
                ),

            Cell: ({ row }) => {
                const value =
                    row.original.updatedOn || row.original.lastTimeSynced;

                return (
                    <Typography
                        noWrap
                        variant="body2"
                        sx={{ color: 'text.primary', fontWeight: 600 }}
                    >
                        {convertToTimezone(value)}
                    </Typography>
                );
            },
        },
        {
            accessorKey: 'duration',
            header: 'Duration',
            enableSorting: false,
            size: 120,

            Cell: ({ row }) => {
                const isChild = row.depth > 0;

                if (!isChild) return null;

                const value = row.original.time_difference;

                return (
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 600,
                        }}
                    >
                        {value ? `${value}s` : '-'}
                    </Typography>
                );
            },
        }

        //     Cell: ({ row }) => (
        //         <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>

    ], []);
    // const columns = useMemo(() => [
    //     {
    //         accessorKey: 'groupName',
    //         header: 'Group Name',
    //         enableSorting: true,
    //         size: 100,
    //         accessorFn: (row) => row.groupName,
    //         Cell: ({ row }) => (
    //             <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                 <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                     {row.original.groupName}
    //                 </Typography>
    //             </Box>
    //         ),
    //     },
    //     {
    //         accessorKey: 'syncedBy',
    //         header: 'Synced By',
    //         enableSorting: true,
    //         size: 290,
    //         accessorFn: (row) => row.syncedBy,
    //         Cell: ({ row }) => (
    //             <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                 <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                     {row.original.syncedBy}
    //                 </Typography>
    //             </Box>
    //         ),
    //     },
    //     {
    //         accessorKey: 'lastTimeSynced',
    //         header: 'Last Activity',
    //         enableSorting: false,
    //         size: 250,
    //         accessorFn: (row) =>
    //             convertToTimezone(row.lastTimeSynced),

    //         Cell: ({ row }) => (
    //             <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                 {convertToTimezone(row.original.lastTimeSynced)}
    //             </Typography>
    //         ),
    //     },
    // ], []);


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(cronsData) ? cronsData : []),
        [cronsData]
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
                const aVal = columns[0]?.accessorFn ? columns[0].accessorFn(a) : a.region_name ?? '';
                const bVal = columns[0]?.accessorFn ? columns[0].accessorFn(b) : b.region_name ?? '';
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


    // const paginatedData = useMemo(() => {
    //     const start = pagination.pageIndex * pagination.pageSize;
    //     return sortedData.slice(start, start + pagination.pageSize);
    // }, [sortedData, pagination]);
    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;

        const pageData = sortedData.slice(start, start + pagination.pageSize);

        return pageData.map((item) => ({
            ...item,

            // 👇 child data me parent fields inject
            sub_cron_information: item.sub_cron_information?.map((child) => ({
                ...child,
                syncedBy: item.syncedBy,
                buttonStatus: item.buttonStatus,
                groupID: item.groupID,
            })),
        }));
    }, [sortedData, pagination]);

    const handleTriggerSyncCrons = async (groupID) => {
        const userData = JSON.parse(localStorage.getItem('userData'))

        const useremail = userData?.useremail;
        const userFullName = userData?.userFullName;

        crons.triggerSyncCrons(groupID, useremail, userFullName)
    }

    const handleOpenModal = () => setOpenWarningModal(true)
    const handleCloseModal = () => setOpenWarningModal(false)

    const handleResetSync = async () => {
        const res = await crons.resetSyncCrons()
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleCloseModal()
        }
    }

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
                            Cron Sync Settings
                        </Typography>
                        <Button
                            variant="outlined"
                            sx={{
                                color: 'orange',
                                borderColor: 'orange',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 165, 0, 0.1)',
                                    borderColor: 'orange'
                                },
                                '&.Mui-disabled': {
                                    cursor: 'not-allowed'
                                }
                            }}
                            onClick={handleOpenModal}
                            disabled={!hasButtonStatus}
                        >
                            Reset Crons
                        </Button>
                    </Box>

                    <Box className="cus-tabel-data cus-fus-table">
                        {paginatedData &&
                            <MaterialReactTable
                                columns={memoizedColumns}
                                data={paginatedData}
                                displayColumnDefOptions={{
                                    'mrt-row-expand': {
                                        size: 0,
                                        header: '',
                                        muiTableHeadCellProps: { sx: { display: 'none' } },
                                        muiTableBodyCellProps: { sx: { display: 'none' } },
                                    },
                                }}
                                enableSorting
                                enableExpanding
                                getSubRows={(row) => row.sub_cron_information || []}
                                enableMultiSort={false}
                                initialState={memoizedInitialState}
                                state={{
                                    pagination,
                                    globalFilter,
                                    sorting,
                                    // isLoading: crons.loading
                                    isLoading: crons.loading || !crons.syncCrons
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
                                    const isSynced = row.original.buttonStatus === 1;
                                    const isChild = row.depth > 0;
                                    if (isChild) return null;
                                    return (
                                        <Box className="actions-btn" sx={{ display: 'flex', gap: 2 }}>
                                            {isSynced ? (
                                                <Button
                                                    variant="outlined"
                                                    disabled
                                                    sx={{ cursor: 'default', padding: '6px 16px !important' }}
                                                >
                                                    In Progress
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="contained"
                                                    sx={{ padding: '6px 16px !important' }}
                                                    onClick={() => {
                                                        handleTriggerSyncCrons(row.original.groupID)
                                                    }}
                                                >
                                                    Sync
                                                </Button>
                                            )
                                            }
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

                                // renderEmptyRowsFallback={() => (
                                //     <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                //         <Typography className="no-data-table">No data available</Typography>
                                //     </Box>
                                // )}
                                renderEmptyRowsFallback={() =>
                                    (crons.loading || !crons.syncCrons) ? null : (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <Typography>No data available</Typography>
                                        </Box>
                                    )
                                }
                            />
                        }
                    </Box>
                </CardContent>
            </Card>

            <Dialog
                open={openWarningModal}
                onClose={handleCloseModal}
                aria-labelledby='customized-dialog-title'
                hideBackdrop
                sx={{ '& .MuiDialog-paper': { overflow: 'visible', zIndex: (theme) => theme.zIndex.modal + 1 } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">Reset Sync Crons</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        Please note that resetting cron jobs is recommended only if you have been waiting for more than 15 minutes
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleResetSync}>Proceed</Button>
                </DialogActions>

            </Dialog>
        </>
    )
}
export default SyncCrons
