import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, Chip, ListSubheader, TextField, TablePagination, InputLabel, Select, FormControl, InputAdornment } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useMyDistributors } from 'src/hooks/myTeam/myDistributors'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useUsers } from 'src/hooks/settings/users'
import { useSms } from 'src/hooks/settings/sms'
import { useRouter } from 'next/router'
import { userRoles } from 'src/hooks/settings/userRole'
import { MaterialReactTable } from 'material-react-table'
import toast from 'react-hot-toast'
import CircularProgress from '@mui/material/CircularProgress'
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions'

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


const userInviteSchema = yup.object().shape({
    email: yup.string().email('Enter a valid email').required('Email is required'),
    roles: yup
        .object({
            roleName: yup.string().required('Role is required'),
            roleID: yup.number().required('Role ID is required'),
        })
        .nullable()
        .typeError('Select a role')
        .required('Select a role'),
});


const Mydistributors = () => {
    const distributors = useMyDistributors()
    const smsData = useSms()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const usersData = useUsers()
    const roles = userRoles()
    const route = useRouter()
    const permissions = useWidgetPermissions()


    const [hasFocused, setHasFocused] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null)
    const [inviteLoading, setInviteLoading] = useState(false)
    const handleClick = (event, row) => {
        setSelectedRow(row)
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [selectedRow, setSelectedRow] = useState(null)
    const [selectedUser, setSelectedUser] = useState(null)
    const [selectedGroup, setSelectedGroup] = useState('')
    const [isFiltered, setIsFiltered] = useState(false)

    const [openInviteNewMemberModal, setOpenInviteNewMemberModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [openLogInModal, setOpenLogInModal] = useState(false)
    const [searchTerm, setSearchTerm] = useState('');
    const widgetPermissions = permissions?.widgetPermissions || []
    const isInviteNewMemberPermission = widgetPermissions?.some(
        item => item.widgetID === 62 && item.isActive === 1
    );

    const handleOpenInviteNewMemberModal = () => setOpenInviteNewMemberModal(true)
    const handleCloseInviteNewMemberModal = () => setOpenInviteNewMemberModal(false)

    const handleOpenDeleteModal = (user) => {
        setSelectedUser(user)
        setOpenDeleteModal(true)
        setAnchorEl(null)
    }
    const handleCloseDeleteModal = () => {
        setSelectedUser(null)
        setOpenDeleteModal(false)
    }

    const handleOpenLogInModal = (user) => {
        setSelectedUser(user)
        setOpenLogInModal(true)
        setAnchorEl(null)

    }
    const handleCloseLogInModal = () => {
        setSelectedUser()
        setOpenLogInModal(false)
    }

    useEffect(() => {
        distributors.fetchMyDistributors()
        // smsData.fetchSMSData()
        // roles.fetchRoles()
    }, [])

    // useEffect(() => {
    //     setLoading(distributors.loading || usersData.loading || smsData.loading)
    // }, [distributors.loading, usersData.loading, smsData.loading])
    useEffect(() => {
        // setLoading(
        setPageLoading(
            distributors.loading ||
            smsData.loading ||
            (!inviteLoading && usersData.loading)
        )
    }, [distributors.loading, usersData.loading, smsData.loading, inviteLoading])

    const distributorData = distributors?.myDistributors?.distributors || []
    const locationGroupData = distributors?.myDistributors?.location_groups || []
    const defaultLgId = distributors?.myDistributors?.default_lg_id || ''
    const filteredDistributorsData = distributors?.filteredMyDistributors?.distributors || []
    const visibilityRoleData = distributors?.myDistributors?.user_roles || []

    const sortedRoleData = useMemo(
        () =>
            [...visibilityRoleData].sort((a, b) =>
                (a?.roleName || '').localeCompare(b?.roleName || '', undefined, {
                    sensitivity: 'base',
                })
            ),
        [visibilityRoleData]
    );


    const finalDistributorsData = isFiltered ? filteredDistributorsData : distributorData

    const myRole = distributors?.myDistributors?.my_role_id || ''

    const [columns, setColumns] = useState([])

    useEffect(() => {
        if (!myRole) return;

        const dataColumns = [
            {
                accessorKey: 'full_name',
                header: 'Name',
                size: 290,
                accessorFn: (row) => `${row.first_name || ''} ${row.last_name || ''}`.trim(),
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {row.original.first_name} {row.original.last_name}
                        </Typography>
                    </Box>
                ),
            },
            {
                accessorKey: 'iam',
                header: 'Role',
                size: 120,
                accessorFn: (row) => row.iam || '',
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original.iam}
                    </Typography>
                ),
            },
            {
                accessorKey: 'email',
                header: 'Email',
                size: 150,
                accessorFn: (row) => row.email || '',
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original.email}
                    </Typography>
                ),
            },
            {
                accessorKey: 'phone',
                header: 'Phone #',
                size: 150,
                accessorFn: (row) => row.phone || '',
                Cell: ({ row }) => (
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {row.original.phone}
                    </Typography>
                ),
            },
        ];

        const distributorColumn = {
            accessorKey: 'distributor',
            header: 'Distributor',
            size: 150,
            accessorFn: (row) => row.lg_name || '—',
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.lg_name || '—'}
                </Typography>
            ),
        };

        const actionsColumn = {
            accessorKey: 'actions',
            header: 'Actions',
            size: 200,
            enableSorting: false,
            enableColumnOrdering: false,
            Cell: ({ row }) => {
                const isMenuOpen =
                    Boolean(anchorEl) && selectedRow?.userID === row.original.userID;

                const handleClick = (event, row) => {
                    setAnchorEl(event.currentTarget);
                    setSelectedRow(row);
                };

                const handleCloseMenu = () => {
                    setAnchorEl(null);
                    setSelectedRow(null);
                };

                return (
                    <>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1 }}>
                            <Button
                                variant="outlined"
                                onClick={(event) => handleClick(event, row.original)}
                            >
                                Actions
                                <ListItemIcon>
                                    <Icon icon="mdi:chevron-down" fontSize={20} />
                                </ListItemIcon>
                            </Button>
                        </Box>
                        <Menu
                            keepMounted
                            elevation={0}
                            anchorEl={anchorEl}
                            onClose={handleCloseMenu}
                            open={isMenuOpen}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                        >
                            <MenuItem onClick={() => handleOpenLogInModal(row.original)}>
                                <ListItemIcon>
                                    <Icon icon="mdi:login" fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary="Log-in as" />
                            </MenuItem>
                            <MenuItem onClick={() => handleOpenDeleteModal(row.original)}>
                                <ListItemIcon>
                                    <Icon icon="mdi:trash-can-outline" fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary="Delete" />
                            </MenuItem>
                        </Menu>
                    </>
                );
            },
        };

        let finalColumns = [...dataColumns];

        // Add distributor if role allows
        if (myRole === 12 || myRole === 1) {
            finalColumns.push(distributorColumn);
        }

        finalColumns = [
            ...finalColumns.filter((col) => col.accessorKey !== 'actions'),
            actionsColumn,
        ];

        setColumns(finalColumns);
    }, [anchorEl, selectedRow, myRole]);





    const defaultOption = {
        LocationGroupID: "0",
        LocationGroupName: "All Distributorships, or select one from the list..",
        isDefault: true,
    };

    const updatedLocationGroupsData = [defaultOption, ...locationGroupData];


    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
        watch
    } = useForm({
        resolver: yupResolver(userInviteSchema),
        defaultValues: {
            email: '',
            roles: null,
        }
    });

    const sendUserInvite = async (data) => {
        try {
            setInviteLoading(true)

            const payload = {
                to_email: data.email,
                roleID: data.roles?.roleID
            }

            const res = await usersData.inviteUser(payload)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                handleCloseInviteNewMemberModal()
            }

        } catch (err) {
            console.error(err)
        } finally {
            setInviteLoading(false)
        }
    }

    const handleConfirmLoginAs = async () => {
        if (!selectedRow?.email) return

        const isAlreadyImpersonating = localStorage.getItem('isImpersonating') === 'true'

        if (isAlreadyImpersonating) {
            toast.error(
                'You are currently logged in as another user. Please revert to your original account before attempting to log in as a different user.'
            )
            return
        }

        localStorage.setItem('previousUserRoute', route.route)

        const res = await usersData.loginAsUser(selectedRow?.email)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            setOpenLogInModal(false)
            route.push('/')
        }

    }

    useEffect(() => {
        if (defaultLgId) {
            setSelectedGroup(defaultLgId)
        }
    }, [defaultLgId])


    const handleDeleteDistributor = async () => {
        if (!selectedRow) return

        const response = await distributors.deleteDistributor(selectedRow)
        if (response?.messageCode === 200 && response.messageType === 'success') {
            distributors.fetchMyDistributors()
            handleCloseDeleteModal()
        } else {
            handleCloseDeleteModal()
        }
    }


    useEffect(() => {
        if (visibilityRoleData.length > 0) {
            if (visibilityRoleData.length === 1) {
                reset({ email: '', roles: visibilityRoleData[0] });
                return;
            }
            const defaultRole = visibilityRoleData.find(role => role.roleID === 3);
            if (defaultRole) {
                reset({ email: '', roles: defaultRole });
            }
        }
    }, [visibilityRoleData, reset]);

    const locationGroup = watch('locationGroup');
    const prevLocationGroupRef = useRef(null);
    const didMountRef = useRef(false);

    const allValue = locationGroupData.map((lg) => lg.LocationGroupID).join(',');

    useEffect(() => {
        if (!locationGroupData || locationGroupData.length === 0) return;

        if (locationGroupData.length === 1) {
            setValue('locationGroup', locationGroupData[0].LocationGroupID, {
                shouldValidate: true,
            });
        } else {
            setValue('locationGroup', allValue, { shouldValidate: true });
        }
    }, [locationGroupData, setValue]);


    // useEffect(() => {
    //     if (!locationGroup) return;

    //     if (!didMountRef.current) {
    //         didMountRef.current = true;
    //         return;
    //     }

    //     const curr = Array.isArray(locationGroup)
    //         ? locationGroup.map(lg => lg.LocationGroupID).join(',')
    //         : locationGroup;

    //     if (prevLocationGroupRef.current === curr) return;
    //     prevLocationGroupRef.current = curr;

    //     const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
    //     const idsToSend = curr === '0' || curr === 0 ? allValue : curr;
    //     const idsToSendStr = String(idsToSend);
    //     const formatted = idsToSendStr.includes(',') ? idsToSendStr.split(',').join('|') : idsToSendStr;
    //     // const formatted = idsToSend.includes(',') ? idsToSend.split(',').join('|') : idsToSend;

    //     setIsFiltered(!!formatted);

    //     if (formatted) distributors.fetchFilteredMyDistributors(formatted);
    //     else distributors.fetchMyDistributors();

    // }, [locationGroup, locationGroupData, distributors]);


    useEffect(() => {
        if (!locationGroup) return;

        const curr = Array.isArray(locationGroup)
            ? locationGroup.map(lg => lg.LocationGroupID).join(',')
            : locationGroup;

        if (!didMountRef.current) {
            didMountRef.current = true;
            prevLocationGroupRef.current = curr;
            return;
        }

        if (prevLocationGroupRef.current === curr) return;
        prevLocationGroupRef.current = curr;

        const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
        const idsToSend = curr === '0' || curr === 0 ? allValue : curr;
        const formatted = String(idsToSend).includes(',') ? String(idsToSend).split(',').join('|') : String(idsToSend);

        setIsFiltered(!!formatted);

        if (formatted) distributors.fetchFilteredMyDistributors(formatted);
        else distributors.fetchMyDistributors();
    }, [locationGroup, locationGroupData, distributors]);




    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(finalDistributorsData) ? finalDistributorsData : []),
        [finalDistributorsData]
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
        const data = [...filteredData];

        if (sorting.length === 0) {
            return data.sort((a, b) => {
                const aVal = `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase();
                const bVal = `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase();
                return aVal.localeCompare(bVal);
            });
        }

        const { id, desc } = sorting[sorting.length - 1];
        const col = columns.find(c => c.accessorKey === id);
        if (!col) return data;

        return data.sort((a, b) => {
            let aVal = (col.accessorFn ? col.accessorFn(a) : a[id]) ?? '';
            let bVal = (col.accessorFn ? col.accessorFn(b) : b[id]) ?? '';

            aVal = aVal.toString().trim().toLowerCase();
            bVal = bVal.toString().trim().toLowerCase();

            return desc
                ? bVal.localeCompare(aVal, undefined, { sensitivity: 'base' })
                : aVal.localeCompare(bVal, undefined, { sensitivity: 'base' });


        });
    }, [filteredData, sorting, columns]);



    const paginatedData = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        return sortedData.slice(start, start + pagination.pageSize);
    }, [sortedData, pagination]);



    return (
        <div>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    My Distributor <small>Add & Edit Members From Here</small>
                </Typography>

                <Card sx={{ padding: 5, position: 'relative' }}>
                    {pageLoading && !(
                        openInviteNewMemberModal ||
                        openDeleteModal ||
                        openLogInModal
                    ) && (
                            <Box className="ModuleloaderV2">
                                <CircularProgress />
                            </Box>
                        )}
                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 7 }}>
                        <Controller
                            name="locationGroup"
                            control={control}
                            render={({ field }) => {
                                const allValue = locationGroupData.map((lg) => lg.LocationGroupID).join(',');

                                const sortedLocationGroups = useMemo(() => {
                                    const sorted = [...locationGroupData]?.sort((a, b) =>
                                        a?.LocationGroupName?.localeCompare(b?.LocationGroupName)
                                    );

                                    if (sorted.length > 1) {
                                        return [
                                            {
                                                LocationGroupID: allValue,
                                                LocationGroupName: 'All Distributorships, or select one from the list...',
                                            },
                                            ...sorted,
                                        ];
                                    }

                                    return sorted;
                                }, [locationGroupData, allValue]);
                                const filteredLocationGroups = useMemo(
                                    () =>
                                        sortedLocationGroups.filter((lg) =>
                                            lg?.LocationGroupName?.toLowerCase().includes(searchTerm?.toLowerCase())
                                        ),
                                    [sortedLocationGroups, searchTerm]
                                );
                                const selectedIndex = filteredLocationGroups.findIndex(
                                    (lg) => String(lg.LocationGroupID) === String(field.value)
                                );
                                const [menuOpen, setMenuOpen] = useState(false);
                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                const menuItemRefs = useRef([]);
                                const searchInputRef = useRef(null);
                                const chooseItem = (lg) => {
                                    if (!lg) return;
                                    field.onChange(lg.LocationGroupID);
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
                                    const max = filteredLocationGroups.length - 1;
                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        setMenuOpen(true);
                                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                    } else if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                    } else if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (highlightIndex >= 0 && filteredLocationGroups[highlightIndex]) {
                                            chooseItem(filteredLocationGroups[highlightIndex]);
                                        }
                                    } else if (e.key === 'Escape') {
                                        e.preventDefault();
                                        setMenuOpen(false);
                                    }
                                };

                                // const handleSelectOpen = () => setMenuOpen(true);
                                // const handleSelectOpen = () => {
                                //     setMenuOpen(true);
                                //     setHasFocused(false);
                                //     setTimeout(() => {
                                //         if (menuItemRefs.current[selectedIndex]) {
                                //             menuItemRefs.current[selectedIndex].scrollIntoView({
                                //                 block: 'nearest'
                                //             });
                                //         }
                                //     }, 100);
                                // };
                                const handleSelectOpen = () => {
                                    setMenuOpen(true);

                                    setTimeout(() => {
                                        if (searchInputRef.current) {
                                            searchInputRef.current.focus();
                                        }

                                        if (menuItemRefs.current[selectedIndex]) {
                                            menuItemRefs.current[selectedIndex].scrollIntoView({
                                                block: 'nearest'
                                            });
                                        }
                                    }, 100);
                                };
                                const handleSelectClose = () => {
                                    setMenuOpen(false);
                                    setHighlightIndex(-1);
                                    setSearchTerm('');
                                };

                                return (
                                    <CustomTextField
                                        select
                                        fullWidth
                                        value={field.value ?? allValue}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            const selectedLg =
                                                locationGroupData.find((lg) => String(lg.LocationGroupID) === String(val)) ||
                                                { LocationGroupID: allValue };
                                            field.onChange(selectedLg.LocationGroupID);
                                            setSearchTerm('');
                                            setMenuOpen(false);
                                        }}
                                        disabled={myRole === 3}
                                        InputProps={{
                                            ...field.InputProps,
                                            readOnly: myRole === 3,
                                            style: {
                                                backgroundColor: myRole === 3 ? '#f5f5f5' : 'inherit',
                                                pointerEvents: myRole === 3 ? 'none' : 'auto'
                                            }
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
                                                    disablePadding: true,
                                                    autoFocusItem: false,
                                                    subheader: (
                                                        <ListSubheader disableSticky>
                                                            <TextField
                                                                placeholder="Search location group..."
                                                                size="small"
                                                                fullWidth
                                                                value={searchTerm}
                                                                onChange={handleInputChange}
                                                                onKeyDown={handleSearchKeyDown}
                                                                inputProps={{ autoComplete: 'off' }}
                                                                // inputRef={(input) => {
                                                                //     if (input) setTimeout(() => input.focus(), 0);
                                                                // }}
                                                                // inputRef={(input) => {
                                                                //     if (input && !hasFocused) {
                                                                //         input.focus();
                                                                //         setHasFocused(true);
                                                                //     }
                                                                // }}
                                                                inputRef={searchInputRef}
                                                                disabled={myRole === 3}
                                                            />
                                                        </ListSubheader>
                                                    ),
                                                },
                                                disableAutoFocusItem: true,
                                                onClose: handleSelectClose,
                                            },
                                        }}
                                        sx={{ maxWidth: 320 }}
                                    >
                                        {filteredLocationGroups.map((lg, index) => (
                                            <MenuItem
                                                key={lg.LocationGroupID}
                                                value={lg.LocationGroupID}
                                                ref={(el) => (menuItemRefs.current[index] = el)}
                                                // selected={index === highlightIndex}
                                                onMouseEnter={() => setHighlightIndex(index)}
                                                onClick={() => chooseItem(lg)}
                                                sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                            >
                                                {lg.LocationGroupName}
                                            </MenuItem>
                                        ))}
                                    </CustomTextField>
                                );
                            }}
                        />
                        {isInviteNewMemberPermission && (
                            <Button variant="outlined" sx={{ height: 40, ml: 2 }} onClick={handleOpenInviteNewMemberModal}>
                                <Icon icon='mdi:plus'></Icon> Invite New Member
                            </Button>
                        )}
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
                                renderEmptyRowsFallback={() => (
                                    (distributors.loading || !distributorData.length) ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <Typography></Typography>
                                        </Box>
                                    ) : (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <Typography className="no-data-table">No data available</Typography>
                                        </Box>
                                    )
                                )}
                            />
                        }
                    </Box>
                </Card>


                {/* INVITE NEW MEMBER MODAL */}
                <Dialog
                    open={openInviteNewMemberModal}
                    onClose={handleCloseInviteNewMemberModal}
                    aria-labelledby='customized-dialog-title'
                    sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                >
                    <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                        <Typography variant='h6' component='span' color="white">
                            Invite New Member
                        </Typography>
                        <CustomCloseButton aria-label='close' onClick={handleCloseInviteNewMemberModal}>
                            <Icon icon='tabler:x' fontSize='1.25rem' />
                        </CustomCloseButton>
                    </DialogTitle>
                    <form onSubmit={handleSubmit(sendUserInvite)}>
                        <DialogContent>

                            {/* Role Autocomplete */}
                            <Controller
                                name='roles'
                                control={control}
                                render={({ field }) => {
                                    const handleChange = (_, newValue) => {
                                        field.onChange(newValue);
                                    };
                                    const value = field.value || null;

                                    return (
                                        <CustomAutocomplete
                                            options={sortedRoleData}
                                            filterSelectedOptions={false}
                                            sx={{ width: '100%', mb: 4 }}
                                            getOptionLabel={(option) => option?.roleName || option.label || ''}
                                            value={value}
                                            onChange={handleChange}
                                            isOptionEqualToValue={(option, value) => option?.roleID === value?.roleID}
                                            renderInput={(params) => (
                                                <CustomTextField
                                                    {...params}
                                                    label='Roles'
                                                    error={!!errors.roles}
                                                    helperText={errors.roles?.message}
                                                />
                                            )}
                                        />
                                    );
                                }}
                            />

                            {/* Email Field */}
                            {/* <Controller
                                name='email'
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        fullWidth
                                        label='Email'
                                        {...field}
                                        error={!!errors.email}
                                        helperText={errors.email?.message}
                                    />
                                )}
                            /> */}
                            <Controller
                                name="email"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        fullWidth
                                        label="Email"
                                        {...field}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\s/g, '')
                                            field.onChange(value)
                                        }}
                                        error={!!errors.email}
                                        helperText={errors.email?.message}
                                    />
                                )}
                            />

                            <Grid item xs={12} sm={10}>
                                <Typography variant='body2'>
                                    {/* Enter comma(,) separated emails if you want to invite multiple users. */}
                                </Typography>
                            </Grid>
                        </DialogContent>

                        <DialogActions>
                            <Button onClick={handleCloseInviteNewMemberModal} variant='outlined'>
                                Cancel
                            </Button>
                            <Button type='submit' variant='contained' color='warning' disabled={inviteLoading}
                            >
                                {inviteLoading ? (
                                    <CircularProgress size={20} sx={{ color: '#fff' }} />
                                ) : 'Save'}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>


                {/* LOGIN AS MODAL */}
                <Dialog
                    open={openLogInModal}
                    onClose={handleCloseLogInModal}
                    aria-labelledby='customized-dialog-title'
                    sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                >
                    <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                        <Typography variant='h6' component='span' color="white">
                            Login as {selectedRow?.email}?
                        </Typography>
                        <CustomCloseButton aria-label='close' onClick={handleCloseLogInModal}>
                            <Icon icon='tabler:x' fontSize='1.25rem' />
                        </CustomCloseButton>
                    </DialogTitle>
                    <DialogContent >
                        <Typography variant='body2' >
                            Are you sure to login as {selectedRow?.email}?
                        </Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseLogInModal} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit' onClick={handleConfirmLoginAs} >
                            Yes
                        </Button>
                    </DialogActions >
                </Dialog>


                {/* DELETE MODAL */}
                <Dialog
                    open={openDeleteModal}
                    onClose={handleCloseDeleteModal}
                    aria-labelledby='customized-dialog-title'
                    sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                >
                    <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                        <Typography variant='h6' component='span' color="white">
                            Delete Distributor
                        </Typography>
                        <CustomCloseButton aria-label='close' onClick={handleCloseDeleteModal}>
                            <Icon icon='tabler:x' fontSize='1.25rem' />
                        </CustomCloseButton>
                    </DialogTitle>
                    <DialogContent >
                        <Typography variant='body2' >
                            Are you sure to delete this distributor?
                        </Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseDeleteModal} variant='outlined'
                        // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                        >No</Button>
                        <Button variant='contained' color='warning' onClick={handleDeleteDistributor} >
                            Yes
                        </Button>
                    </DialogActions >
                </Dialog>
            </Box>
        </div >
    )
}

export default Mydistributors
