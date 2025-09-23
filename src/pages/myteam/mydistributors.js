import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, Chip, ListSubheader, TextField } from '@mui/material'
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
    const { setLoading } = useSpinner()
    const usersData = useUsers()
    const roles = userRoles()
    const route = useRouter()

    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = (event, row) => {
        setSelectedRow(row)
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [selectedRow, setSelectedRow] = useState(null)
    const [selectedUser, setSelectedUser] = useState(null)
    const [selectedGroup, setSelectedGroup] = useState('')
    const [isFiltered, setIsFiltered] = useState(false)

    const [openInviteNewMemberModal, setOpenInviteNewMemberModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [openLogInModal, setOpenLogInModal] = useState(false)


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
        roles.fetchRoles()
    }, [])

    console.log(selectedGroup, "selectedGroup")
    useEffect(() => {
        setLoading(distributors.loading || usersData.loading || smsData.loading)
    }, [distributors.loading, usersData.loading, smsData.loading])

    const distributorData = distributors?.myDistributors?.distributors || []
    const locationGroupData = distributors?.myDistributors?.location_groups || []
    const defaultLgId = distributors?.myDistributors?.default_lg_id || ''
    const filteredDistributorsData = distributors?.filteredMyDistributors?.distributors || []
    const visibilityRoleData = roles?.roleMenu?.data || []

    const finalDistributorsData = isFiltered ? filteredDistributorsData : distributorData

    const myRole = distributors?.myDistributors?.my_role || ''

    const baseColumns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'name',
            headerName: 'Name',
            renderCell: params => {
                const { row } = params
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.first_name} {row.last_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Role',
            field: 'role',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.iam}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'email',
            headerName: 'Email',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.email}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'phone',
            headerName: 'Phone #',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.phone}
                </Typography>
            )
        }
    ]

    const distributorColumn = {
        flex: 0.2,
        minWidth: 150,
        field: 'distributor',
        headerName: 'Distributor',
        renderCell: params => (
            <Typography variant='body2' sx={{ color: 'text.primary' }}>
                {params.row.lg_name || '—'}
            </Typography>
        )
    }

    const actionsColumn = {
        flex: 0.125,
        field: 'actions',
        minWidth: 200,
        headerName: '',
        sortable: false,
        renderCell: params => (
            <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Button variant='outlined' aria-haspopup='true' onClick={(event) => handleClick(event, params.row)}
                        aria-controls='customized-menu'>
                        Actions
                        <ListItemIcon>
                            <Icon icon='mdi:chevron-down' fontSize={20} />
                        </ListItemIcon>
                    </Button>
                </Box>
                <Menu
                    keepMounted
                    elevation={0}
                    anchorEl={anchorEl}
                    onClose={handleClose}
                    id='customized-menu'
                    open={Boolean(anchorEl)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <MenuItem onClick={() => handleOpenLogInModal(params.row)}>
                        <ListItemIcon><Icon icon='mdi:login' fontSize={20} /></ListItemIcon>
                        <ListItemText primary='Log-in as' />
                    </MenuItem>
                    <MenuItem onClick={() => handleOpenDeleteModal(params.row)}>
                        <ListItemIcon><Icon icon='mdi:trash-can-outline' fontSize={20} /></ListItemIcon>
                        <ListItemText primary='Delete' />
                    </MenuItem>
                </Menu>
            </>
        )
    }

    const columns = [
        ...baseColumns,
        ...(myRole === 'Regional' || myRole === 'Admin' ? [distributorColumn] : []),
        actionsColumn
    ]



    const handleSearch = (searchValue) => {
        setSearchText(searchValue)

        if (!searchValue.trim()) {
            setFilteredData(finalDistributorsData)
            return
        }

        const lowercasedValue = searchValue.toLowerCase()

        const filtered = finalDistributorsData.filter(row =>
            Object.values(row).some(val =>
                val?.toString().toLowerCase().includes(lowercasedValue)
            )
        )

        setFilteredData(filtered)
    }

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

    // useEffect(() => {
    //     if (selectedGroup?.length === 1) {
    //         const selectedOption = updatedLocationGroupsData.find(
    //             (opt) => opt.LocationGroupID === selectedGroup[0]
    //         );
    //         if (selectedOption) {
    //             setValue('locationGroup', selectedOption);
    //             setInputValue(selectedOption.LocationGroupName);
    //         } else {
    //             setValue('locationGroup', defaultOption);
    //             setInputValue(defaultOption?.LocationGroupName || '');
    //         }
    //     } else {
    //         setValue('locationGroup', defaultOption);
    //         setInputValue(defaultOption?.LocationGroupName || '');
    //     }
    // }, [selectedGroup, defaultOption, updatedLocationGroupsData, setValue]);


    const sendUserInvite = async (data) => {
        const payload = {
            to_email: data.email,
            roleID: data.roles?.roleID
        }

        const res = await usersData.inviteUser(payload)
        if (res.messageCode === 200) {
            handleCloseInviteNewMemberModal()
        }
    }

    const handleConfirmLoginAs = async () => {
        if (!selectedRow?.email) return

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




    // const handleChange = (event) => {
    //     const selected = event.target.value;
    //     setSelectedGroup(selected);

    //     if (selected && selected.length > 0) {
    //         setIsFiltered(true);

    //         const formatted = selected.includes(',') ? selected.split(',').join('|') : selected;

    //         distributors.fetchFilteredMyDistributors(formatted);
    //     } else {
    //         setIsFiltered(false);
    //         distributors.fetchMyDistributors();
    //     }
    // };


    // useEffect(() => {
    //     if (myRole === 'Regional' || myRole === 'Admin' && locationGroupData.length > 0 && !selectedGroup) {
    //         const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
    //         handleChange({ target: { value: allValue } });
    //     }
    // }, [myRole, locationGroupData]);



    const handleDeleteDistributor = async () => {
        if (!selectedUser) return

        const response = await distributors.deleteDistributor(selectedUser)
        if (response?.messageCode === 200 && response.messageType === 'success') {
            distributors.fetchMyDistributors()
            handleCloseDeleteModal()
        } else {
            handleCloseDeleteModal()
        }
    }


    useEffect(() => {
        if (visibilityRoleData.length > 0) {
            const defaultRole = visibilityRoleData.find(role => role.roleID === 6);
            if (defaultRole) {
                reset({ email: '', roles: defaultRole });
            }
        }
    }, [visibilityRoleData, reset]);


    // const locationGroup = watch('locationGroup');
    // const prevLocationGroupRef = useRef(null);

    // const prevSelectedGroup = useRef(null);

    // useEffect(() => {
    //     if (
    //         JSON.stringify(prevSelectedGroup.current) ===
    //         JSON.stringify(selectedGroup)
    //     ) return;

    //     prevSelectedGroup.current = selectedGroup;
    //     const allValue = locationGroupData.map((lg) => lg.LocationGroupID).join(',');

    //     let selectedId = allValue; // fallback to "All Distributorships"

    //     if (selectedGroup?.length === 1) {
    //         const found = updatedLocationGroupsData.find(
    //             opt => opt.LocationGroupID === selectedGroup[0]
    //         );
    //         if (found) {
    //             selectedId = found.LocationGroupID;
    //         }
    //     }

    //     console.log(selectedId, "selectedId");
    //     setValue('locationGroup', selectedId);
    // }, [selectedGroup, updatedLocationGroupsData, setValue]);




    // useEffect(() => {
    //     if (!locationGroup) return;

    //     const curr = Array.isArray(locationGroup)
    //         ? locationGroup.map(lg => lg.LocationGroupID).join(',')
    //         : locationGroup.LocationGroupID;

    //     if (!curr) return;
    //     if (prevLocationGroupRef.current === curr) return;
    //     prevLocationGroupRef.current = curr;

    //     const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
    //     let idsToSend = (curr === '0' || curr === 0) ? allValue : curr;
    //     const formatted = idsToSend.includes(',') ? idsToSend.split(',').join('|') : idsToSend;

    //     setIsFiltered(!!formatted);

    //     if (formatted) distributors.fetchFilteredMyDistributors(formatted);
    //     else distributors.fetchMyDistributors();
    // }, [locationGroup, locationGroupData, distributors]);

    const locationGroup = watch('locationGroup');
    const prevLocationGroupRef = useRef(null);
    const prevSelectedGroup = useRef(null);

    // 1️⃣ Update form value when selectedGroup changes
    useEffect(() => {
        if (JSON.stringify(prevSelectedGroup.current) === JSON.stringify(selectedGroup)) return;

        prevSelectedGroup.current = selectedGroup;

        // All values fallback
        const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
        let selectedId = allValue;

        if (selectedGroup?.length === 1) {
            const found = updatedLocationGroupsData.find(
                opt => opt.LocationGroupID === selectedGroup[0]
            );
            if (found) selectedId = found.LocationGroupID;
        }

        // Update react-hook-form value and trigger validation
        setValue('locationGroup', selectedId, { shouldDirty: true, shouldValidate: true });

        console.log(selectedId, "selectedId set in form");
    }, [selectedGroup, updatedLocationGroupsData, locationGroupData, setValue]);

    // 2️⃣ Trigger API when locationGroup changes
    useEffect(() => {
        if (!locationGroup) return;

        const curr = Array.isArray(locationGroup)
            ? locationGroup.map(lg => lg.LocationGroupID).join(',')
            : locationGroup;

        // Skip if same as previous
        if (prevLocationGroupRef.current === curr) return;
        prevLocationGroupRef.current = curr;

        // All values fallback
        const allValue = locationGroupData.map(lg => lg.LocationGroupID).join(',');
        const idsToSend = curr === '0' || curr === 0 ? allValue : curr;
        const formatted = idsToSend.includes(',') ? idsToSend.split(',').join('|') : idsToSend;

        setIsFiltered(!!formatted);

        if (formatted) distributors.fetchFilteredMyDistributors(formatted);
        else distributors.fetchMyDistributors();

        console.log(curr, "locationGroup -> API formatted:", formatted);
    }, [locationGroup, locationGroupData, distributors]);





    return (
        <div>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    My Distributor <small>Add & Edit Members From Here</small>
                </Typography>

                <Card sx={{ padding: 5 }}>
                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 7 }}>
                        {/* <CustomTextField
                            select
                            fullWidth
                            id="select-multiple-default"
                            SelectProps={{
                                MenuProps,
                                value: personName.length > 0 ? personName : ["All Distributors, or select one from the list..."],
                                onChange: handleChange,
                            }}
                            sx={{ maxWidth: 300 }}
                        >
                            <MenuItem value="All Distributors, or select one from the list...">All Distributors, or select one from the list...</MenuItem>
                            {names.map((name) => (
                                <MenuItem key={name} value={name}>
                                    {name}
                                </MenuItem>
                            ))}
                        </CustomTextField> */}

                        {/* <CustomTextField
                            select
                            fullWidth
                            SelectProps={{
                                MenuProps,
                                value: selectedGroup,
                                onChange: handleChange,
                            }}
                            disabled={myRole === 'Sales Rep'}
                            sx={{ maxWidth: 300 }}
                        >
                            {myRole === 'Regional' && locationGroupData.length > 0 && (
                                <MenuItem value={locationGroupData.map(lg => lg.LocationGroupID).join(',')}>
                                    All Distributorships, or select one from the list...
                                </MenuItem>
                            )}

                            {locationGroupData
                                .sort((a, b) => a.lg_name_without_parenthesis.localeCompare(b.lg_name_without_parenthesis))
                                .map(lg => (
                                    <MenuItem
                                        key={lg.LocationGroupID}
                                        value={lg.LocationGroupID}
                                    >
                                        {lg.LocationGroupName}
                                    </MenuItem>
                                ))}
                        </CustomTextField> */}

                        {/* <CustomTextField
                            select
                            fullWidth
                            SelectProps={{
                                MenuProps,
                                value: selectedGroup,
                                onChange: handleChange,
                            }}
                            disabled={myRole === 'Sales Rep'}
                            sx={{ maxWidth: 320 }}
                        >
                            {locationGroupData.length > 0 && (
                                <MenuItem value={locationGroupData.map(lg => lg.LocationGroupID).join(',')}>
                                    All Distributorships, or select one from the list...
                                </MenuItem>
                            )}

                            {locationGroupData
                                .sort((a, b) =>
                                    a.lg_name_without_parenthesis.localeCompare(b.lg_name_without_parenthesis)
                                )
                                .map((lg) => (
                                    <MenuItem key={lg.LocationGroupID} value={lg.LocationGroupID}>
                                        {lg.LocationGroupName}
                                    </MenuItem>
                                ))}
                        </CustomTextField> */}

                        {/* <Controller
                            name="locationGroup"
                            control={control}
                            render={({ field }) => {
                                const handleChange = (_, newValue) => {
                                    if (!newValue || newValue.isDefault) {
                                        field.onChange(defaultOption);
                                    } else {
                                        field.onChange(newValue);
                                    }
                                };

                                const sortedOptions = useMemo(() => {
                                    const defaultOpt = updatedLocationGroupsData.find(opt => opt.isDefault);
                                    const others = updatedLocationGroupsData
                                        .filter(opt => !opt.isDefault)
                                        .sort((a, b) =>
                                            (a.lg_name_without_parenthesis || a.LocationGroupName)
                                                .localeCompare(b.lg_name_without_parenthesis || b.LocationGroupName)
                                        );
                                    return defaultOpt ? [defaultOpt, ...others] : others;
                                }, [updatedLocationGroupsData]);

                                return (
                                    <CustomAutocomplete
                                        options={sortedOptions}
                                        getOptionLabel={(option) => option?.LocationGroupName || option?.lg_name || ''}
                                        value={field.value || defaultOption}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, val) => option?.LocationGroupID === val?.LocationGroupID}
                                        disableClearable
                                        sx={{ width: '100%', mb: 4, maxWidth: 320 }}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributorship"
                                                error={!!errors.locationGroup}
                                                helperText={errors.locationGroup?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        /> */}

                        {/* <Controller
                            name="locationGroup"
                            control={control}
                            render={({ field }) => {
                                const handleChange = (_, newValue) => {
                                    if (!newValue) {
                                        field.onChange(defaultOption);
                                        setInputValue(defaultOption?.LocationGroupName || '');
                                    } else {
                                        field.onChange(newValue);
                                        setInputValue(newValue?.LocationGroupName || '');
                                    }
                                };

                                const sortedOptions = useMemo(() => {
                                    const defaultOpt = updatedLocationGroupsData.find(opt => opt.isDefault);
                                    const others = updatedLocationGroupsData
                                        .filter(opt => !opt.isDefault)
                                        .sort((a, b) =>
                                            (a.LocationGroupName).localeCompare(b.LocationGroupName)
                                        );
                                    return defaultOpt ? [defaultOpt, ...others] : others;
                                }, [updatedLocationGroupsData]);

                                useEffect(() => {
                                    setInputValue(field.value?.LocationGroupName || defaultOption?.LocationGroupName || '');
                                }, [field.value]);

                                return (
                                    <CustomAutocomplete
                                        options={sortedOptions}
                                        getOptionLabel={(option) => option?.LocationGroupName || ''}
                                        value={field.value}
                                        inputValue={inputValue}
                                        onInputChange={(_, newInputValue, reason) => {
                                            if (reason === 'input') {
                                                setInputValue(newInputValue);  // user typing
                                            }
                                        }}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, val) => option?.LocationGroupID === val?.LocationGroupID}
                                        disableClearable
                                        autoHighlight
                                        onOpen={() => setInputValue('')}  // clear when dropdown opens
                                        onClose={() => {
                                            // reset inputValue to the selected option when dropdown closes
                                            setInputValue(field.value?.LocationGroupName || '');
                                        }}
                                        sx={{ width: '100%', mb: 4, maxWidth: 320 }}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label=""
                                                error={!!errors.locationGroup}
                                                helperText={errors.locationGroup?.message}
                                                disabled={myRole === 'Sales Rep'}
                                                InputProps={{
                                                    ...params.InputProps,
                                                    readOnly: myRole === 'Sales Rep',
                                                    style: {
                                                        backgroundColor: myRole === 'Sales Rep' ? '#f5f5f5' : 'inherit',
                                                        pointerEvents: myRole === 'Sales Rep' ? 'none' : 'auto'
                                                    }
                                                }}
                                            />
                                        )}
                                    />
                                );
                            }}
                        /> */}

                        <Controller
                            name="locationGroup"
                            control={control}
                            render={({ field }) => {
                                const allValue = locationGroupData.map((lg) => lg.LocationGroupID).join(',');

                                const sortedLocationGroups = useMemo(() => {
                                    const others = locationGroupData
                                        .filter((lg) => lg.LocationGroupID !== allValue)
                                        .sort((a, b) =>
                                            a.LocationGroupName.localeCompare(b.LocationGroupName)
                                        );
                                    return [{ LocationGroupID: allValue, LocationGroupName: 'All Distributorships, or select one from the list...' }, ...others];
                                }, [locationGroupData, allValue]);

                                const [searchTerm, setSearchTerm] = useState('');
                                const filteredLocationGroups = useMemo(
                                    () =>
                                        sortedLocationGroups.filter((lg) =>
                                            lg.LocationGroupName.toLowerCase().includes(searchTerm.toLowerCase())
                                        ),
                                    [sortedLocationGroups, searchTerm]
                                );

                                const [menuOpen, setMenuOpen] = useState(false);
                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                const menuItemRefs = useRef([]);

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
                                        value={field.value || allValue}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            const selectedLg =
                                                locationGroupData.find((lg) => String(lg.LocationGroupID) === String(val)) ||
                                                { LocationGroupID: allValue };
                                            field.onChange(selectedLg.LocationGroupID);
                                            setSearchTerm('');
                                            setMenuOpen(false);
                                        }}
                                        disabled={myRole === 'Sales Rep'}
                                        InputProps={{
                                            ...field.InputProps,
                                            readOnly: myRole === 'Sales Rep',
                                            style: {
                                                backgroundColor: myRole === 'Sales Rep' ? '#f5f5f5' : 'inherit',
                                                pointerEvents: myRole === 'Sales Rep' ? 'none' : 'auto'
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
                                                                inputRef={(input) => {
                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                }}
                                                                disabled={myRole === 'Sales Rep'}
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
                                                selected={index === highlightIndex}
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

                        <Button variant="outlined" sx={{ height: 40, ml: 2 }} onClick={handleOpenInviteNewMemberModal}>
                            <Icon icon='mdi:plus'></Icon> Invite New Member
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            getRowId={row => row?.fouserID}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData.length : finalDistributorsData.length
                                        }
                                    />
                                ),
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
                            rows={searchText ? filteredData : finalDistributorsData}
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
                        />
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
                                            options={visibilityRoleData}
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
                            <Controller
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
                            <Button type='submit' variant='contained' color='warning'>
                                Save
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
