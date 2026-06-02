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
    TablePagination,
    Divider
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
    portalLink: yup
        .string()
        .url('Enter a valid URL')
        .required('Training portal link is required'),
    distributors: yup
        .array()
        .of(
            yup.object({
                LocationGroupID: yup.string().required(),
                LocationGroupName: yup.string().required()
            })
        )
        .test('valid-distributors', 'Please select at least one distributor', function (value) {
            if (!Array.isArray(value) || value.length === 0) return false;

            if (value.length === 1 && value[0].LocationGroupID === "0") {
                return true;
            }

            const filtered = value.filter(opt => opt.LocationGroupID !== "0");
            return filtered.length > 0;
        }),
    branchPreview: yup.string().required('Branch Preview is required'),

})



const Regions = () => {
    const columns = useMemo(() => [
        {
            accessorKey: 'region_name',
            header: 'Region Name',
            enableSorting: true,
            size: 290,
            accessorFn: (row) => row.region_name?.trim().toLowerCase(),
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.region_name}
                    </Typography>
                </Box>
            ),
        },
        {
            accessorKey: 'training_portal_url',
            header: 'Training Portal URL',
            enableSorting: false,
            size: 250,
            accessorFn: (row) => row.training_portal_url?.trim(),
            Cell: ({ row }) => (
                <Typography
                    variant="body2"
                    component="a"
                    href={row.original.training_portal_url}
                    target="_blank"
                    sx={{ color: 'primary.main', textDecoration: 'underline' }}
                >
                    {row.original.training_portal_url}
                </Typography>
            ),
        },
    ], []);

    const [addRegionLoading, setAddRegionLoading] = useState(false)
    const [editRegionLoading, setEditRegionLoading] = useState(false)
    const [deleteRegionLoading, setDeleteRegionLoading] = useState(false)
    const [warningLoading, setWarningLoading] = useState(false)
    // const groupData = locationGroup()
    const regionList = regions()
    const { setLoading } = useSpinner()


    useEffect(() => {
        // groupData.fetchTrayMinders()
        regionList.fetchRegions()
    }, [])

    // useEffect(() => {
    //     setLoading(regionList.loading);
    // }, [regionList.loading, setLoading]);



    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openEdit, setOpenEdit] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openDeleteRegion, setOpenDeleteRegion] = useState(false)
    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [locationGroup, setLocationGroup] = useState(null)
    const [oldRegionsResponse, setOldRegionsResponse] = useState([])

    const [pendingDistributor, setPendingDistributor] = useState(null);
    const [pendingNewValue, setPendingNewValue] = useState([]);
    const [isAddMode, setIsAddMode] = useState(true);

    const handleEditClose = () => {
        reset()
        setOpenEdit(false)
        setIsAddMode(false);
    }

    const handleClickDeleteOpen = (row) => {
        setSelectedRow(row)
        setOpenDeleteRegion(true)
    }

    const handleClickDeleteClose = () => setOpenDeleteRegion(false)

    const [openRegionWarning, setOpenRegionWarning] = useState(false)
    const handleClickOpenRegionWarning = (modalType) => {
        setOpenRegionWarning(true)
        if (modalType === 'edit') {
            setOpenEdit(false);
        } else {
            setOpenAddRole(false);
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

    const locationGroupsData = regionList?.trayMinders?.data?.location_groups || [];
    const regionsData = regionList?.trayMinders?.data?.user_region_list || [];

    const defaultOption = {
        LocationGroupID: "0",
        LocationGroupName: "Select Distributor",
        isDefault: true,
    };

    const sortedRoles = [...locationGroupsData].sort((a, b) =>
        a.LocationGroupName.localeCompare(b.LocationGroupName)
    );

    const updatedLocationGroupsData = [defaultOption, ...sortedRoles];


    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        reset,
        watch
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
            portalLink: '',
            distributors: [defaultOption],
            branchPreview: ''
        }
    })

    useEffect(() => {
        if (openAddRole) {
            reset({
                name: '',
                portalLink: '',
                distributors: [defaultOption],
                branchPreview: ''
            })
        }
    }, [openAddRole])

    const nameValue = watch('name')

    useEffect(() => {
        if (nameValue === undefined) return

        setSelectedRow(prev => ({
            ...(prev || {}),
            region_name: nameValue
        }))
    }, [nameValue])

    useEffect(() => {
        const rawName = nameValue?.trim()

        if (!rawName) {
            setValue('portalLink', '', {
                shouldDirty: true,
                shouldValidate: true
            })

            if (isAddMode) {
                setValue('branchPreview', '', {
                    shouldDirty: true,
                    shouldValidate: true
                });
            }

            return
        }

        const normalizedName = rawName
            .toLowerCase()
            .replace(/\s+/g, '')
            .replace(/[^a-z0-9]/g, '')

        const portalLink = `https://${normalizedName}-fusionorthopedics.talentlms.com/`

        setValue('portalLink', portalLink, {
            shouldValidate: true,
            shouldDirty: true
        })

        if (isAddMode) {
            setValue('branchPreview', normalizedName, {
                shouldValidate: true,
                shouldDirty: true
            });
        }
    }, [nameValue, setValue])


    // const onSubmit = async (data) => {
    //     let selectedDistributors = data.distributors;

    //     const isOnlyDefaultSelected =
    //         selectedDistributors.length === 1 &&
    //         selectedDistributors[0]?.LocationGroupID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedDistributors = [defaultOption];
    //     }

    //     const formattedData = {
    //         region_name: data.name,
    //         tp_link: data.portalLink,
    //         distributor_lg_name_lg_id: selectedDistributors,
    //         branch_name: data.branchPreview
    //     }
    //     const res = await regionList.addRegion(formattedData)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         reset()
    //         handleCloseAddRole()
    //         setSelectedRow(null)
    //     }
    // }
    const onSubmit = async (data) => {
        try {
            setAddRegionLoading(true)

            let selectedDistributors = data.distributors;

            const isOnlyDefaultSelected =
                selectedDistributors.length === 1 &&
                selectedDistributors[0]?.LocationGroupID === "0";

            if (isOnlyDefaultSelected) {
                selectedDistributors = [defaultOption];
            }

            const formattedData = {
                region_name: data.name,
                tp_link: data.portalLink,
                distributor_lg_name_lg_id: selectedDistributors,
                branch_name: data.branchPreview
            }

            const res = await regionList.addRegion(formattedData)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                reset()
                handleCloseAddRole()
                setSelectedRow(null)
            }

        } catch (err) {
            console.error(err)
        } finally {
            setAddRegionLoading(false)
        }
    }

    const handleEdit = (row) => {
        setSelectedRow(row)
        const distributorIDs = row.distributors.map(id => id.toString())

        const matchedDistributors = updatedLocationGroupsData.filter(opt =>
            distributorIDs.includes(opt.LocationGroupID.toString())
        )
        // setValue('name', row.region_name)
        // setValue('portalLink', row.training_portal_url)
        // setValue('distributors', matchedDistributors.length > 0 ? matchedDistributors : [defaultOption])

        setOpenEdit(true)
        setIsAddMode(false);

        reset({
            ...row,
            name: row.region_name || '',
            portalLink: row.training_portal_url || '',
            branchPreview: row.branch_name || '',
            distributors: matchedDistributors.length > 0 ? matchedDistributors : [defaultOption]
        });


    }

    // const handleEditRegionSubmit = async (data) => {
    //     let selectedDistributors = data.distributors;

    //     const isOnlyDefaultSelected =
    //         selectedDistributors.length === 1 &&
    //         selectedDistributors[0]?.LocationGroupID === "0";

    //     if (isOnlyDefaultSelected) {
    //         selectedDistributors = [defaultOption];
    //     }

    //     const formattedData = {
    //         region_id: selectedRow?.regionID,
    //         region_name: data.name,
    //         tp_link: data.portalLink,
    //         distributor_lg_name_lg_id: selectedDistributors,
    //         branch_name: data.branchPreview
    //     }

    //     const res = await regionList.updateRegion(formattedData)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         reset()
    //         handleEditClose()
    //         setSelectedRow(null)
    //     }
    // }
    const handleEditRegionSubmit = async (data) => {
        try {
            setEditRegionLoading(true)

            let selectedDistributors = data.distributors;

            const isOnlyDefaultSelected =
                selectedDistributors.length === 1 &&
                selectedDistributors[0]?.LocationGroupID === "0";

            if (isOnlyDefaultSelected) {
                selectedDistributors = [defaultOption];
            }

            const formattedData = {
                region_id: selectedRow?.regionID,
                region_name: data.name,
                tp_link: data.portalLink,
                distributor_lg_name_lg_id: selectedDistributors,
                branch_name: data.branchPreview
            }

            const res = await regionList.updateRegion(formattedData)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                reset()
                handleEditClose()
                setSelectedRow(null)
            }

        } catch (err) {
            console.error(err)
        } finally {
            setEditRegionLoading(false)
        }
    }

    // const handleDeleteRegionSubmit = async (e) => {
    //     e.preventDefault()

    //     if (selectedRow?.regionID) {
    //         const res = await regionList.deleteRegion(selectedRow.regionID)
    //         if (res?.messageCode === 200 && res?.messageType === 'success') {
    //             handleClickDeleteClose()
    //             setSelectedRow(null)
    //         }
    //     }
    // }
    const handleDeleteRegionSubmit = async (e) => {
        e.preventDefault()

        try {
            setDeleteRegionLoading(true)

            if (selectedRow?.regionID) {
                const res = await regionList.deleteRegion(selectedRow.regionID)
                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    handleClickDeleteClose()
                    setSelectedRow(null)
                }
            }

        } catch (err) {
            console.error(err)
        } finally {
            setDeleteRegionLoading(false)
        }
    }

    const handleAddRoleClickOpen = () => {
        setIsAddMode(true);
        setOpenAddRole(true)
    }


    const handleCloseAddRole = () => {
        reset()
        setOpenAddRole(false)
        setIsAddMode(false);
    }


    // const handleRegionWarningProceed = () => {

    //     setOpenRegionWarning(false);

    //     if (pendingDistributor && pendingNewValue.length) {
    //         const updated = pendingNewValue.filter(opt => !opt?.isDefault);
    //         setValue('distributors', updated);
    //     }

    //     setPendingDistributor(null);
    //     setPendingNewValue([]);
    //     setOpenEdit(true);
    // };
    const handleRegionWarningProceed = async () => {
        try {
            setWarningLoading(true)

            setOpenRegionWarning(false);

            if (pendingDistributor && pendingNewValue.length) {
                const updated = pendingNewValue.filter(opt => !opt?.isDefault);
                setValue('distributors', updated);
            }

            setPendingDistributor(null);
            setPendingNewValue([]);
            setOpenEdit(true);

        } catch (err) {
            console.error(err)
        } finally {
            setWarningLoading(false)
        }
    };
    const handleClickCloseRegionWarning = () => {
        setOpenRegionWarning(false);
        setPendingDistributor(null);
        setPendingNewValue([]);
        setOpenEdit(true);
    };


    const handleDistributorChange = ({ field, defaultOption, modalType }) => {
        return async (_, newValue = []) => {
            const previousValue = field.value || [];
            const justSelected = newValue.find(
                item => !previousValue.some(prev => prev.LocationGroupID === item.LocationGroupID)
            );

            if (justSelected?.isDefault) {
                field.onChange([defaultOption]);
                return;
            }

            if (justSelected) {
                const regionId = modalType === 'add' ? 0 : selectedRow?.regionID || 0;
                const response = await regionList.validateRegionLocationGroup(justSelected?.LocationGroupID, regionId);

                if (
                    response.messageCode === 200 &&
                    response.messageType === 'success' &&
                    response?.data?.old_regions.length > 0
                ) {
                    setPendingDistributor(justSelected);
                    setPendingNewValue(newValue);
                    setLocationGroup(justSelected);
                    setOldRegionsResponse(response?.data?.old_regions || []);
                    handleClickOpenRegionWarning(modalType);
                    return;
                }
            }

            const filtered = newValue.filter(opt => !opt?.isDefault);
            field.onChange(filtered);
        };
    };




    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(regionsData) ? regionsData : []),
        [regionsData]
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


    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);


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
                            Region Lists
                        </Typography>

                        <Typography className="group-btn" variant='div' color='orange' sx={{ textAlign: 'end', alignItems: 'flex-end', display: 'flex', flexDirection: 'column', gap: 2, }}>
                            <Button variant='outlined' className="MuiButton-outlinedSecondary"
                                onClick={handleAddRoleClickOpen}
                            >
                                <Icon icon='mdi:plus'></Icon>
                                Add New Region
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
                                isLoading: !(addRegionLoading || editRegionLoading || deleteRegionLoading || warningLoading) &&
                                    (regionList.loading || !regionList?.trayMinders?.data)
                                // isLoading: regionList.loading || !regionList?.trayMinders?.data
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
                                (regionList.loading || !regionList?.trayMinders?.data) ? null : (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                        <Typography>No data available</Typography>
                                    </Box>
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
                        Add New Region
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

                        <CustomTextField
                            fullWidth
                            label='Training Portal Link'
                            {...register('portalLink')}
                            error={!!errors.portalLink}
                            helperText={errors.portalLink?.message}
                            sx={{ mb: 4 }}
                        />

                        <Controller
                            name="distributors"
                            control={control}
                            render={({ field }) => {
                                const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);
                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedLocationGroupsData}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                        value={value}
                                        onChange={handleDistributorChange({ field, defaultOption, modalType: 'add' })}
                                        isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributors"
                                                error={!!errors.distributors}
                                                helperText={errors.distributors?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />

                        <Divider sx={{ mb: 4 }} />

                        <CustomTextField
                            fullWidth
                            label='Branch Preview (Auto-generated)'
                            {...register('branchPreview')}
                            error={!!errors.branchPreview}
                            helperText={errors.branchPreview?.message}
                            inputProps={{ readOnly: true }}
                        />
                    </DialogContent>

                    <DialogActions>
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit' disabled={addRegionLoading}>
                            {addRegionLoading ? <> <CircularProgress size={20} sx={{ color: '#fff' }} /> Save Region & Create Branch </> : 'Save Region & Create Branch'}</Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Dialog
                open={openEdit}
                onClose={handleEditClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleEditClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <Box sx={{ pointerEvents: openRegionWarning ? 'none' : 'auto', opacity: openRegionWarning ? 0.4 : 1, overflow: 'auto' }}>
                    <form onSubmit={handleSubmit(handleEditRegionSubmit)} noValidate>
                        <DialogContent >
                            <CustomTextField
                                fullWidth
                                label='Name'
                                {...register('name')}
                                error={!!errors.name}
                                helperText={errors.name?.message}
                                sx={{ mb: 4 }}
                            />

                            <CustomTextField
                                fullWidth
                                label='Training Portal Link'
                                {...register('portalLink')}
                                error={!!errors.portalLink}
                                helperText={errors.portalLink?.message}
                                sx={{ mb: 4 }}
                            />

                            <Box className="reg_wrrpr">
                                <Controller
                                    name="distributors"
                                    control={control}
                                    render={({ field }) => {
                                        const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedLocationGroupsData}
                                                filterSelectedOptions={false}
                                                sx={{
                                                    width: '100%', mb: 4
                                                }}
                                                getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                                value={value}
                                                // onChange={handleChange}
                                                onChange={handleDistributorChange({ field, defaultOption, modalType: 'edit' })}
                                                isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Distributors"
                                                        error={!!errors.distributors}
                                                        helperText={errors.distributors?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                                <Divider sx={{ mb: 4 }} />

                                <CustomTextField
                                    fullWidth
                                    label='Branch Preview (Auto-generated)'
                                    {...register('branchPreview')}
                                    error={!!errors.branchPreview}
                                    helperText={errors.branchPreview?.message}
                                    inputProps={{ readOnly: isAddMode }}
                                    sx={{
                                        '& .MuiInputBase-input': {
                                            opacity: isAddMode ? 1 : 0.5,
                                            cursor: isAddMode ? 'default' : 'not-allowed',
                                        },
                                    }}
                                />
                            </Box>
                        </DialogContent>

                        <DialogActions>
                            <Button onClick={handleEditClose} variant='outlined'>Close</Button>
                            <Button variant='contained' color='warning' type='submit' disabled={editRegionLoading}>
                                {editRegionLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Save'}</Button>
                        </DialogActions>
                    </form>
                </Box>
            </Dialog>

            <Dialog
                open={openDeleteRegion}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleDeleteRegionSubmit} noValidate>
                    <DialogContent >
                        <Typography>Are you sure to delete this region ?</Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit' disabled={deleteRegionLoading}>
                            {deleteRegionLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Yes'}</Button>
                    </DialogActions >
                </form>
            </Dialog >

            <Dialog
                className="lg-modal-popup"
                open={openRegionWarning}
                onClose={handleClickCloseRegionWarning}
                aria-labelledby='customized-dialog-title'
                hideBackdrop
                sx={{ '& .MuiDialog-paper': { overflow: 'visible', zIndex: (theme) => theme.zIndex.modal + 1 } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">Warning: {locationGroup?.LocationGroupName} Is Already Assigned to a Region</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseRegionWarning}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography>
                        {`${locationGroup?.LocationGroupName} is currently assigned to ${oldRegionsResponse.join(', ')}. 
                            Do you want to proceed with moving ${locationGroup?.LocationGroupName} to ${selectedRow?.region_name}?`}
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{ color: '#717273', fontStyle: 'italic', mt: 1 }}
                    >
                        This will transfer all of the distributor's historical sales to the new region.
                    </Typography>

                </DialogContent>
                <DialogActions >
                    <Button onClick={handleClickCloseRegionWarning} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={() => {
                        handleRegionWarningProceed();
                    }} disabled={warningLoading}>
                        {warningLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Proceed'}</Button>
                </DialogActions >

            </Dialog >

        </>
    )
}
export default Regions