import React, { useEffect, useMemo, useState } from 'react'

import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography,
    MenuItem,
    ListSubheader,
    TextField,
    InputAdornment,
    IconButton,
    FormControl,
    InputLabel,
    Select,
    TablePagination
} from '@mui/material'

import { Icon } from '@iconify/react'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import { MaterialReactTable } from 'material-react-table'

const Trayminder = () => {
    const columns = useMemo(
        () => [
            {
                accessorKey: 'serial_number',
                accessorFn: (row) => row.serial_number ?? '',
                header: 'Serial Number',
                size: 290,
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                noWrap
                                variant="body2"
                                sx={{ color: 'text.primary', fontWeight: 600 }}
                            >
                                {row.original?.serial_number ?? ''}
                            </Typography>
                        </Box>
                    </Box>
                ),
            },
            {
                accessorKey: 'description',
                accessorFn: (row) => row.description ?? '',
                header: 'Description',
                size: 110,
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original?.description ?? ''}
                    </Typography>
                ),
            },
        ],
        []
    );



    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 })
    const [selectedLocation, setSelectedLocation] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const groupData = locationGroup()
    const { setLoading } = useSpinner()

    useEffect(() => {
        groupData.fetchTrayMinders()
    }, [])

    // useEffect(() => {
    //     setLoading(groupData.loading);
    // }, [groupData.loading, setLoading]);

    const trayMinderData = groupData?.trayMinders?.myTrays || []
    const filterTrayMinderData = groupData?.filterdTrayMinders?.data?.myTrays || []

    const locationGroups = groupData?.trayMinders?.location_groups || []

    const handleSelectChange = async (event) => {
        const selectedId = event.target.value
        setSelectedLocation(selectedId)

        const selectedLocationObj = locationGroups.find(location => location.lg_id === selectedId)

        if (selectedLocationObj) {
            await groupData.fetchTrayMindersWithLocation(
                selectedLocationObj.lg_id,
                selectedLocationObj.lg_name
            )
        } else {
            groupData.clearFilteredTrayMinders([])
        }

    }

    const filteredLocations = locationGroups?.filter(location => {
        const nameWithoutBracket = location.lg_name.replace(/\(.*?\)\s*/g, '')
        return nameWithoutBracket.toLowerCase().includes(searchTerm.toLowerCase())
    })


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(filterTrayMinderData) ? filterTrayMinderData : []),
        [filterTrayMinderData]
    )

    const [globalFilter, setGlobalFilter] = useState('');

    const filteredData = useMemo(() => {
        if (!Array.isArray(memoizedData)) return [];
        if (!globalFilter) return memoizedData;

        const filter = globalFilter.trim().toLowerCase();

        return memoizedData.filter((row) =>
            columns.some((col) => {
                const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
                const strVal = String(rawValue ?? '').toLowerCase().trim();
                return strVal.includes(filter);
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
                const aVal = columns[0]?.accessorFn ? columns[0].accessorFn(a) : a.serial_number ?? '';
                const bVal = columns[0]?.accessorFn ? columns[0].accessorFn(b) : b.serial_number ?? '';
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


    return (
        <Card sx={{ padding: 0, width: '100%' }}>
            <CardContent>
                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                    TrayMinder
                </Typography>

                <Grid container spacing={2} sx={{ mb: 5 }}>
                    <Grid item xs={12} sm={6} md={8}>
                        <Typography variant="h6" gutterBottom>
                            My Trays | All Trays across my distributorship.
                        </Typography>

                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                        <CustomTextField
                            select
                            fullWidth
                            value={selectedLocation}
                            onChange={handleSelectChange}
                            displayEmpty
                            SelectProps={{
                                displayEmpty: true,
                                renderValue: selected => {
                                    if (selected === '') {
                                        return '-Select Location-'
                                    }
                                    const selectedLocationObj = locationGroups.find(
                                        location => location.lg_id === selected
                                    )
                                    return selectedLocationObj?.lg_name || ''
                                },
                                MenuProps: {
                                    PaperProps: {
                                        sx: { maxHeight: 300 }
                                    },
                                    MenuListProps: {
                                        subheader: (
                                            <ListSubheader disableSticky>
                                                <TextField
                                                    placeholder='Search location...'
                                                    size='small'
                                                    fullWidth
                                                    value={searchTerm}
                                                    onChange={e => setSearchTerm(e.target.value)}
                                                    onInput={e => setSearchTerm(e.target.value)}
                                                    autoFocus
                                                />
                                            </ListSubheader>
                                        )
                                    }
                                }
                            }}
                        >
                            <MenuItem value=''>
                                -Select Location-
                            </MenuItem>
                            {filteredLocations?.map((location, index) => (
                                <MenuItem key={index} value={location.lg_id}>
                                    {location.lg_name}
                                </MenuItem>
                            ))}
                        </CustomTextField>

                    </Grid>
                </Grid>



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
                                isLoading: groupData.loading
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
                            onPaginationChange={setPagination}
                            onGlobalFilterChange={setGlobalFilter}
                            rowCount={filteredData.length}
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
            </CardContent>
        </Card>
    )
}

export default Trayminder
