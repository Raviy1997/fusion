// ** React Imports
import { useContext, useEffect, useMemo, useRef, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import CircularProgress from '@mui/material/CircularProgress'
import {
    Box, Button, Card, CardContent, Grid, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Menu, ListItemIcon, ListItemText, Divider, Paper, FormGroup, Checkbox, FormControlLabel, TextField, Chip, FormLabel, RadioGroup, Radio, TablePagination, InputLabel, Select, Collapse,
} from '@mui/material'
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import FormControl, { useFormControl } from '@mui/material/FormControl';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormHelperText from '@mui/material/FormHelperText';
import InputAdornment from '@mui/material/InputAdornment'
import MuiFormControlLabel from '@mui/material/FormControlLabel'
import { format } from 'date-fns'


// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useUsers } from 'src/hooks/settings/users'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import Link from 'next/link'
import { useSms } from 'src/hooks/settings/sms'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { userRoles } from 'src/hooks/settings/userRole'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import toast from 'react-hot-toast'
import { useRouter } from 'next/router'
import { regions } from 'src/hooks/settings/regions'
import { MaterialReactTable } from 'material-react-table'
import { Autocomplete } from "@mui/material"
import { UsersContext } from 'src/context/settings/UsersContext';
import { useAuth } from 'src/hooks/authentication/useAuth';
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'

// import Icon from "src/@core/components/icon"

const schema = yup.object().shape({
    email: yup.string().email('Invalid email').required('Email is required'),
    first_name: yup.string().required('First Name is required'),
    last_name: yup.string().required('Last Name is required'),
    phone: yup
        .string()
        .required('Phone Number is required')
        .matches(
            /^[+]?[\d\s()-]{10,}$/,
            'Enter a valid phone number'
        ),
    talentLMS_password: yup.string().required('TalentLMS Password is required'),
    primary_address: yup.string().required('Primary Address is required'),
    primary_city: yup.string().required('Primary City is required'),
    primary_state: yup.string().required('Primary State is required'),
    primary_zip: yup.string().required('Primary Zip is required'),
    roles: yup
        .object({
            roleName: yup.string().required('Role is required'),
            roleID: yup.number().required('Role ID is required'),
        })
        .nullable()
        .typeError('Select a role')
        .required('Select a role'),
    inRegions: yup
        .object({
            region_name: yup.string().required('Region is required'),
            regionID: yup.number().required('Region ID is required'),
        })
        .nullable()
        .typeError('Select a region')
        .required('Select a region'),

})

const userSchema = yup.object().shape({
    email: yup.string().email('Enter a valid email').required('Email is required'),
    first_name: yup.string().required('First Name is required'),
    last_name: yup.string().required('Last Name is required'),
    phone: yup
        .string()
        // .matches(/^\d{10}$/, 'Phone number must be 10 digits')
        .required('Phone is required'),
    talentLMS_password: yup.string().required('TalentLMS Password is required'),
    // ssn: yup.string().required('SSN is required'),
    primary_address: yup.string().required('Primary Address is required'),
    primary_city: yup.string().required('Primary City is required'),
    primary_state: yup.string().required('Primary State is required'),
    primary_zip: yup.string().required('Primary Zip is required'),
    roles: yup
        .object({
            roleName: yup.string().required('Role is required'),
            roleID: yup.number().required('Role ID is required'),
        })
        .nullable()
        .typeError('Select a role')
        .required('Select a role'),
    inRegions: yup
        .object({
            region_name: yup.string().required('Region is required'),
            regionID: yup.number().required('Region ID is required'),
        })
        .nullable()
        .typeError('Select a region')
        .required('Select a region'),


    productCategories: yup.array().when('productCategoryDashboardActive', {
        is: true,
        then: schema =>
            schema
                .min(1, 'Product Category is required')
                .of(yup.string().required()),
        otherwise: schema => schema.optional().nullable(true)
    }),

    productCategoryDashboardActive: yup.boolean().default(false),

    nationalAccountRegions: yup.array().when('nationalAccountDashboardActive', {
        is: true,
        then: schema =>
            schema
                .min(1, 'National Account Region is required')
                .of(
                    yup.object({
                        id: yup.number().required(),
                        region_name: yup.string().required(),
                    })
                ),
        otherwise: schema => schema.optional().nullable(true)
    }),

    nationalAccountDashboardActive: yup.boolean().default(false),
    divisions: yup
        .array()
        .of(
            yup.object({
                id: yup.number().required('Division is required'),
                name: yup.string().required('Division name is required')
            })
        )
        .min(1, 'Select at least one division')
        .required('Select at least one division'),


});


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

const resetPasswordSchema = yup.object().shape({
    newPassword: yup.string().required('New password is required').min(6, 'At least 6 characters'),
    confirmPassword: yup
        .string()
        .required('Please confirm your password')
        .oneOf([yup.ref('newPassword'), null], 'Passwords does not match')
})

const shippingSchema = yup.object().shape({
    shipping_address: yup.string().required('Shipping Address is required'),
    shipping_city: yup.string().required('Shipping City is required'),
    shipping_state: yup.string().required('Shipping State is required'),
    shipping_zip: yup
        .string()
        .matches(/^[0-9]+$/, 'Zip must contain numbers only')
        .required('Zip is required'),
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

const Users = () => {
    const router = useRouter()
    const auth = useAuth();
    const [selectedRow, setSelectedRow] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null)
    const storedUser = localStorage.getItem('userData');

    const [lastSavedShipping, setLastSavedShipping] = useState(null)
    const [inviteLoading, setInviteLoading] = useState(false);
    const [accessType, setAccessType] = useState('default');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const currentUserEmail = parsedUser?.useremail || parsedUser?.email;
    const {
        permissionsOptions,
        saveRolePermissions,
        loadingPermissions,
        fetchRolePermissions,
        setPermissionsOptions,
        deleteUserCustomAccessibility
    } = useContext(UsersContext)
    const [selectedPermissions, setSelectedPermissions] = useState({})
    const getKey = (mainId, itemId = 0) => `${mainId}_${itemId}`
    const columns = useMemo(() => [
        {
            accessorKey: 'first_name',
            header: 'First Name',
            size: 120,
            accessorFn: (row) => String(row.first_name ?? '').trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.first_name}
                </Typography>
            ),
        },
        {
            accessorKey: 'last_name',
            header: 'Last Name',
            size: 120,
            accessorFn: (row) => String(row.last_name ?? '').trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.last_name}
                </Typography>
            ),
        },
        {
            accessorKey: 'email',
            header: 'Email',
            size: 240,
            accessorFn: (row) => String(row.email ?? '').trim().toLowerCase(),
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.email}
                    </Typography>
                </Box>
            ),
        },

        {
            accessorKey: 'iam',
            header: 'Role',
            size: 120,
            accessorFn: (row) => String(row.iam ?? '').trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.iam}
                </Typography>
            ),
        },
        {
            accessorKey: 'registered_date',
            header: 'Date Registered',
            size: 120,
            accessorFn: (row) => (row.registered_date ? Number(new Date(row.registered_date)) : null),
            Cell: ({ row }) => (
                <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.registered_date ? format(new Date(row.original.registered_date), 'MM/dd/yyyy') : ''}
                </Typography>
            ),
        },
        {
            id: 'actions',
            header: 'Actions',
            size: 120,
            enableSorting: false,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <IconButton
                        onClick={() => handleClickOpenAccountApproval(row.original)}
                        sx={{ color: 'orange', '&:hover': { backgroundColor: 'rgba(255,165,0,0.2)' } }}
                    >
                        <Icon icon="mdi:account-check" color="green" width={20} height={20} />
                    </IconButton>
                </Box>
            ),
        },
    ], []);

    const formColumns = useMemo(
        () => [
            {
                accessorKey: 'first_name',
                header: 'First Name',
                size: 120,
                accessorFn: (row) => row.first_name || '',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.first_name}
                    </Typography>
                ),
            },
            {
                accessorKey: 'last_name',
                header: 'Last Name',
                size: 120,
                accessorFn: (row) => row.last_name || '',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.last_name}
                    </Typography>
                ),
            },
            {
                accessorKey: 'email',
                header: 'Email',
                size: 240,
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {row.original.email}
                        </Typography>
                    </Box>
                ),
            },
            {
                accessorKey: 'full_name',
                header: 'Full Name',
                accessorFn: (row) => `${row.first_name || ''} ${row.last_name || ''}`.trim(),
                enableSorting: false,
                enableColumnFilter: false,
                enableGlobalFilter: true,
                enableHiding: true,
            },
            {
                accessorKey: 'default_location_group',
                header: 'Location Group',
                size: 120,
                accessorFn: (row) => row.default_location_group || '',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.default_location_group}
                    </Typography>
                ),
            },
            {
                accessorKey: 'my_role_name',
                header: 'Role',
                size: 120,
                accessorFn: (row) => row.my_role_name || '',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.my_role_name}
                    </Typography>
                ),
            },
            {
                accessorKey: 'is_active',
                header: 'Status',
                size: 120,
                accessorFn: (row) => (row.is_active === 1 ? 'Active' : 'Inactive'),
                Cell: ({ row }) =>
                    row.original.is_active === 1 ? (
                        <Chip label="Active" color="success" />
                    ) : (
                        <Chip label="In-active" color="error" />
                    ),
            },
            {
                accessorKey: 'last_activity',
                header: 'Last Activity',
                size: 120,
                accessorFn: (row) => row.last_activity || '',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.last_activity}
                    </Typography>
                ),
            },
            {
                id: 'actions',
                header: 'Actions',
                size: 120,
                enableSorting: false,
                Cell: ({ row }) => {
                    const isMenuOpen = Boolean(anchorEl) && selectedRow?.userID === row.original.userID
                    const isSameUser = currentUserEmail === selectedRow?.email;
                    return (
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <IconButton onClick={(event) => handleClick(event, row.original)}>
                                <Icon icon="mdi:dots-vertical" width={20} height={20} />
                            </IconButton>

                            <Menu
                                keepMounted
                                elevation={4}
                                anchorEl={anchorEl}
                                id="customized-menu"
                                onClose={handleCloseMenu}
                                open={isMenuOpen}
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                                transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                            >
                                {selectedRow?.is_active === 1 ? (
                                    <>
                                        <MenuItem
                                            onClick={() => {
                                                handleClickOpenEditUser(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:square-edit-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="View/Edit" />
                                        </MenuItem>
                                        <MenuItem
                                            onClick={() => {
                                                handleClickOpenDeactivate(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:account-remove-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Deactivate" />
                                        </MenuItem>
                                        <MenuItem
                                            onClick={() => {
                                                handleClickOpenResetPassword(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:lock-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Reset Password" />
                                        </MenuItem>
                                        <MenuItem
                                            disabled={isSameUser}
                                            onClick={() => {
                                                if (isSameUser) {
                                                    toast.error("You are already logged in as this user");
                                                    return;
                                                }
                                                handleClickOpenLogin(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:login" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Log-in as" />
                                        </MenuItem>
                                        <Divider />
                                        <MenuItem
                                            onClick={() => {
                                                handleClickSyncLocationGroup(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:sync" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Sync Location Groups" />
                                        </MenuItem>
                                    </>
                                ) : (
                                    <>
                                        <MenuItem
                                            onClick={() => {
                                                handleClickOpenEditUser(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:square-edit-outline" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="View/Edit" />
                                        </MenuItem>

                                        <MenuItem
                                            onClick={() => {
                                                handleClickOpenDeactivate(selectedRow)
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:restore" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Activate" />
                                        </MenuItem>
                                        <MenuItem
                                            onClick={() => {
                                                handleCloseMenu()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <Icon icon="mdi:trash" fontSize={20} />
                                            </ListItemIcon>
                                            <ListItemText primary="Delete" />
                                        </MenuItem>
                                    </>
                                )}
                            </Menu>
                        </Box>
                    )
                },
            },

        ],
        [anchorEl, selectedRow]
    )


    const activityLogColumns = useMemo(
        () => [
            {
                accessorKey: 'user',
                header: 'Account',
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.original.user}
                            </Typography>
                        </Box>
                    </Box>
                ),
            },
            {
                accessorKey: 'role',
                header: 'Role',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.role}
                    </Typography>
                ),
            },
            {
                accessorKey: 'url_name',
                header: 'URL Name',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.url_name}
                    </Typography>
                ),
            },

            {
                accessorKey: 'username',
                header: 'Username',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.username}
                    </Typography>
                ),
            },
            {
                accessorKey: 'ip_address',
                header: 'User ip address',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.ip_address}
                    </Typography>
                ),
            },
            {
                accessorKey: 'accessed_on',
                header: 'Date and Time',
                Cell: ({ row }) => (
                    <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {row.original.accessed_on}
                    </Typography>
                ),
            },
        ],
        []
    );
    const [loginLoading, setLoginLoading] = useState(false)
    const [editLoading, setEditLoading] = useState(false)
    const [resetLoading, setResetLoading] = useState(false)
    const [deactivateLoading, setDeactivateLoading] = useState(false)
    const usersData = useUsers()
    const smsData = useSms()
    const roles = userRoles()
    const myFacilities = useMyFacilities()
    const regionList = regions()
    const userDetails = usersData?.userDetails || null

    const { setLoading } = useSpinner()

    useEffect(() => {
        usersData.fetchUsersForApproval()
        roles.fetchRoles()
        usersData.fetchApprovedUsers()
        myFacilities.fetchMyFacilities()
        regionList.fetchRegions()
    }, [])

    // useEffect(() => {
    //     const isLoading = smsData.loading || roles.loading || usersData.loading;
    //     setLoading(isLoading);
    // }, [smsData.loading, roles.loading, usersData.loading]);


    const userApproval = usersData?.usersForApproval?.data || []
    const visibilityRoleData = roles?.roleMenu?.data || []
    const regionData = regionList?.trayMinders?.data?.user_region_list || []
    const approvedUsers = usersData?.approvedUsers?.users || []
    const facilities = myFacilities?.myFacilities?.fullqbclass_list || []

    const doctors = [
        {
            "id": 1,
            "name": "JAKE SMITH"
        },
        {
            "id": 2,
            "name": "HARRY POTTER"
        },
        {
            "id": 19,
            "name": "MARK JONES"
        },
        {
            "id": 38,
            "name": "NEW PHYSICIAN"
        },
        {
            "id": 42,
            "name": "JAMES  "
        },
        {
            "id": 44,
            "name": "TEST REGIONAL2"
        },
        {
            "id": 46,
            "name": "DISTRIBUTOR USER"
        },
        {
            "id": 55,
            "name": "NEXT LOCATION"
        },
        {
            "id": 57,
            "name": "BEN WEHRLI"
        },
        {
            "id": 58,
            "name": "SPENCER NIEMANN"
        },
        {
            "id": 60,
            "name": "RANDALL BECKMAN"
        },
        {
            "id": 66,
            "name": "KEVIN VARNER"
        },
        {
            "id": 67,
            "name": "DISTRIBUTOR USER"
        },
        {
            "id": 68,
            "name": "MARK HENRY"
        },
        {
            "id": 69,
            "name": "MIKE LACEY"
        }
    ]

    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [approvedUsersPaginationModel, setApprovedUsersPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [open, setOpen] = useState(false)
    const [openAddCategory, setOpenAddCategory] = useState(false)
    const [openAddForm, setOpenAddForm] = useState(false)
    const [radioValue, setRadioValue] = useState('url')
    const [approvalStatus, setApprovalStatus] = useState(null);
    const [updatedUserRolesData, setUpdatedUserRolesData] = useState([])
    const [initialUserRolesData, setInitialUserRolesData] = useState([])
    const [defaultMenuData, setDefaultMenuData] = useState([]);
    const [customMenuData, setCustomMenuData] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [productCategories, setProductCategories] = useState([]);
    const [nationalAccounts, setNationalAccounts] = useState([]);
    const [distributors, setDistributors] = useState([]);
    const [divisions, setDivisions] = useState([]);
    const [userActivity, setUserActivity] = useState([]);
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    });

    const [generalSettingsModule, setgeneralSettingsModule] = useState([]);
    const [sidebarModules, setSidebarModules] = useState([]);
    const [isDefaultMenuAccessibility, setIsDefaultMenuAccessibility] = useState(false);
    const [isDefaultGeneralMenuAccessibility, setIsDefaultGeneralMenuAccessibility] = useState(false);

    const [showSSN, setShowSSN] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)
    const [openDeactivate, setOpenDeactivate] = useState(false)
    const [hideFacilityFields, setHideFacilityFields] = useState(false)
    const [hideSalesRepFields, setHideSalesRepFields] = useState(false)
    const [hideDistributorFields, setHideDistributorFields] = useState(false)
    const [hideFusionEmpFields, setHideFusionEmpFields] = useState(false)
    const [hideOfficeAdmFields, setHideOfficeAdmFields] = useState(false)
    const [hideAdditionalDistributorFields, setHideAdditionalDistributorFields] = useState(false)

    const originalUserRolesData = useRef([]);
    const [userApprovalData, setUserApprovalData] = useState(null)

    const [openExportUser, setOpenExportUser] = useState(false)
    const handleClickOpenExportUser = () => setOpenExportUser(true)
    const handleClickCloseExportUser = () => setOpenExportUser(false)

    const [globalFilter, setGlobalFilter] = useState('');

    const handleClickOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)

    const handleOpenAddCategory = () => setOpenAddCategory(true)

    const handleCloseAddRole = () => {
        resetUserInvite(null)
        setOpenAddCategory(false)
    }

    const handleOpenAddForm = () => setOpenAddForm(true)
    const handleCloseAddForm = () => setOpenAddForm(false)

    const handleChangeRadioButton = (event) => {
        setRadioValue(event.target.value);
    };

    const handleClick = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row);
    }

    const handleCloseMenu = () => {
        setSelectedRow(null);
        setAnchorEl(null)
    }

    const [personName, setPersonName] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }



    const handleClickOpenDeactivate = (user) => {
        setAnchorEl(null)
        setSelectedUser(user)
        setOpenDeactivate(true)
    }

    const handleClickCloseDeactivate = () => {
        setSelectedUser(null)
        setOpenDeactivate(false)
    }
    const handlePermissionChange = (key, option) => {
        setPermissionsOptions(prev => {
            const updated = prev[key].map(item =>
                item.widgetID === option.widgetID
                    ? { ...item, isActive: item.isActive === 1 ? 0 : 1 }
                    : item
            )

            return {
                ...prev,
                [key]: updated
            }
        })
    }

    const [openLogin, setOpenLogin] = useState(false)
    const handleClickOpenLogin = (user) => {
        setAnchorEl(null)
        setSelectedUser(user)
        setOpenLogin(true)
    }
    const handleClickCloseLogin = () => {
        setSelectedUser(null)
        setOpenLogin(false)
    }

    const handleClickSyncLocationGroup = async (user) => {
        setAnchorEl(null)
        const response = await usersData.syncLocationGroups(user.fo_sys_user_id)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            usersData.fetchApprovedUsers()
        } else { }

    }

    const [openResetPassword, setOpenResetPassword] = useState(false)
    const handleClickOpenResetPassword = (user) => {
        setAnchorEl(null)
        setSelectedUser(user)
        setOpenResetPassword(true)

    }
    const handleClickCloseResetPassword = () => {
        resetPasswordForm()
        setSelectedUser(null)
        setOpenResetPassword(false)
    }

    const [openAccountApproval, setOpenAccountApproval] = useState(false)


    const handleClickOpenAccountApproval = (rowData) => {
        if (!visibilityRoleData.length) return;

        const defaultRole = visibilityRoleData.find(role => role.roleID === rowData.my_role_id);
        const facilityData = rowData.user_facility_locations || {};

        const mappedFacilityData = {
            facilityName: facilityData.facility_name || '',
            facilityPhone: facilityData.facility_phone || '',
            facilityStreet: facilityData.facility_street || '',
            facilityCity: facilityData.facility_city || '',
            facilityState: facilityData.facility_state || '',
            facilityZip: facilityData.facility_zip || '',
            facilityCountry: facilityData.facility_country || '',
        };


        const formData = {
            ...rowData,
            ...mappedFacilityData,
            roles: defaultRole || null,
        };

        setHideFacilityFields(false);
        setHideSalesRepFields(false);
        setHideDistributorFields(false);
        setHideFusionEmpFields(false);
        setHideOfficeAdmFields(false)
        setHideAdditionalDistributorFields(false)

        if (defaultRole?.roleID === 11) {
            setHideFacilityFields(true)
        } else if (defaultRole?.roleID === 3) {
            setHideSalesRepFields(true)
        } else if (defaultRole?.roleID === 2) {
            setHideDistributorFields(true)
        } else if (defaultRole?.roleID === 6) {
            setHideFusionEmpFields(true)
        } else if (defaultRole?.roleID === 10) {
            setHideOfficeAdmFields(true)
        } else if (defaultRole?.roleID === 30) {
            setHideAdditionalDistributorFields(true)
            setHideDistributorFields(true)  // role 30 needs commission rate ui too
        }

        reset(formData);

        setUserApprovalData(formData);
        setOpenAccountApproval(true);
    };


    const handleClickCloseAccountApproval = () => {
        setUserApprovalData(null)
        setApprovalStatus(null);
        reset()
        setOpenAccountApproval(false)
    }


    const [openEditUser, setOpenEditUser] = useState(false)
    const [registeredDate, setRegisteredDate] = useState(null)
    const [lastLoginActivity, setLastLoginActivity] = useState(null)
    const [userId, setUserId] = useState(null)
    const [uncheckedPermissions, setUncheckedPermissions] = useState([]);
    const [openShippingAddress, setOpenShippingAddress] = useState(false)
    const handleClickOpenShippingAddress = () => setOpenShippingAddress(true)

    const handleClickCloseShippingAddress = () => {
        const hasAddress =
            shippingAddress.address &&
            shippingAddress.city &&
            shippingAddress.state &&
            shippingAddress.zip;

        // if (!hasAddress) {
        //     resetShippingAddressForm({
        //         shipping_address: '',
        //         shipping_city: '',
        //         shipping_state: '',
        //         shipping_zip: ''
        //     });
        //     setValueEdit('ship_radio', 'Yes');
        // }
        setOpenShippingAddress(false);
    };

    const handleSwitchToYes = () => {
        // resetShippingAddressForm({
        //     shipping_address: '',
        //     shipping_city: '',
        //     shipping_state: '',
        //     shipping_zip: ''
        // });
        // setShippingAddress({ address: '', city: '', state: '', zip: '' });
        // setShowEditButton(false);
        // setValueEdit('ship_radio', 'Yes');
        setValueEdit('ship_radio', 'Yes')
        setOpenShippingAddress(false)
        setOpenShippingAddress(false);
    };


    const [showEditButton, setShowEditButton] = useState(false)
    const [shippingAddress, setShippingAddress] = useState({
        address: '',
        city: '',
        state: '',
        zip: ''
    });

    const handleClickOpenEditUser = async (rowData) => {
        const response = await usersData.fetchUserDetails(selectedRow.userid_id)
        const userDetails = response?.data?.users[0] || null
        setSelectedUser(userDetails)
        setProductCategories(userDetails?.product_categories)
        setNationalAccounts(userDetails?.national_accounts_regions)
        setDistributors(response?.data?.all_distributors || [])
        setDivisions(response?.data?.divisions)
        setgeneralSettingsModule(response?.data?.general_settings_modules || [])
        setSidebarModules(userDetails?.sidebar_modules || [])
        setIsDefaultMenuAccessibility(userDetails?.is_default_menu_accessibility || false)
        setIsDefaultGeneralMenuAccessibility(userDetails?.is_default_general_menu_accessibility || false)

        setUserActivity(response?.data?.user_activity_logs)
        if (!rowData) return;
        setAnchorEl(null);
        setSelectedRow(null);
        setRegisteredDate(userDetails?.registeredDate)
        setLastLoginActivity(userDetails?.last_activity)
        setUserId(userDetails?.userID)

        // const roleData = visibilityRoleData.find(role => role.roleID === userDetails?.my_role_id);
        // const res = await roles.getRoleMenuDetails(roleData?.roleID);

        // if (res?.messageCode === 200 && res?.messageType === 'success') {
        const defaultRole = visibilityRoleData.find(role => role.roleID === userDetails?.my_role_id);
        const regionDataObj = regionData.find(region => region.region_name === userDetails?.regionName);
        const userDivisionIds = userDetails?.user_divisions?.map(d => d.division_id) || [];

        const divisionObjs = response?.data?.divisions
            ?.map((division) =>
                userDivisionIds.includes(division.id)
                    ? { id: division.id, name: division.name }
                    : null
            )
            .filter(Boolean);

        const storedCustomMenu = typeof userDetails?.custom_menu_accessibility === 'string'
            ? JSON.parse(userDetails?.custom_menu_accessibility)
            : userDetails?.custom_menu_accessibility || [];

        if (storedCustomMenu && storedCustomMenu.length > 0) {
            setAccessType('custom');
        } else {
            setAccessType('default');
        }

        const updatedDataToUse = userDetails?.sidebar_menu_accessibility || []
        setUpdatedUserRolesData(updatedDataToUse);
        setCustomMenuData(storedCustomMenu)
        setInitialUserRolesData(updatedDataToUse);
        // if (!storedCustomMenu?.length) {
        //     setDefaultMenuData(JSON.parse(JSON.stringify(res?.data?.role_menu)));
        // } else {
        //     setDefaultMenuData([]);
        // }

        setHideFacilityFields(false);
        setHideSalesRepFields(false);
        setHideDistributorFields(false);
        setHideFusionEmpFields(false);
        setHideOfficeAdmFields(false)
        setHideAdditionalDistributorFields(false)

        if (defaultRole?.roleID === 11) {
            setHideFacilityFields(true)
        } else if (defaultRole?.roleID === 3) {
            setHideSalesRepFields(true)
        } else if (defaultRole?.roleID === 2) {
            setHideDistributorFields(true)
        } else if (defaultRole?.roleID === 6) {
            setHideFusionEmpFields(true)
        } else if (defaultRole?.roleID === 10) {
            setHideOfficeAdmFields(true)
        } else if (defaultRole?.roleID === 30) {
            setHideAdditionalDistributorFields(true)
            setHideDistributorFields(true)
        }

        const selectedNationalAccounts = (userDetails?.user_national_accounts_regions || [])
            .map(id => (userDetails?.national_accounts_regions || []).find(acc => acc.id === id))
            .filter(Boolean);

        const formData = {
            ...userDetails,
            roles: defaultRole || null,
            inRegions: regionDataObj || null,
            general_menu_accessibility: userDetails?.general_settings_accessibility || [],
            // ship_radio: userDetails?.ship_radio || 'Yes',
            ship_radio: userDetails?.ship_inventory || 'Yes',
            shipping_address: userDetails?.shipping_address || '',
            shipping_city: userDetails?.shipping_city || '',
            shipping_state: userDetails?.shipping_state || '',
            shipping_zip: userDetails?.shipping_zip || '',
            primary_area: userDetails?.primary_distribution_service_area || '',
            secondary_area: userDetails?.secondary_distribution_service_area || '',
            legal_name: userDetails?.distributor || '',
            job_title: userDetails?.jobTitle || '',
            // facilityVisibility: facilities?.filter(facility => parseInt(facility.id) === parseInt(userDetails?.facility_class_id)) || [],
            facilityVisibility: facilities?.filter(facility => {
                const selectedIds = Array.isArray(userDetails?.facility_class_id)
                    ? userDetails?.facility_class_id.map(id => parseInt(id))
                    : [parseInt(userDetails?.facility_class_id)];

                return selectedIds.includes(parseInt(facility.id));
            }) || [],
            additionalDoctorVisibility: doctors?.filter(doctor => doctor.id === parseInt(userDetails?.custom_doctor)) || [],
            facilityName: userDetails?.facility_locations?.facility_name || '',
            facilityPhone: userDetails?.facility_locations?.facility_phone || '',
            facilityState: userDetails?.facility_locations?.facility_state || '',
            facilityCity: userDetails?.facility_locations?.facility_city || '',
            facilityStreet: userDetails?.facility_locations?.facility_street || '',
            facilityZip: userDetails?.facility_locations?.facility_zip || '',
            facilityCountry: userDetails?.facility_locations?.facility_country || '',
            productCategories: userDetails?.user_product_categories || [],
            nationalAccountRegions: selectedNationalAccounts || [],
            divisions: divisionObjs || [],
            additionalDistributorVisibility: userDetails?.additional_distributors || [],
            commission_rate_type: userDetails?.commission_rate_type || 'fixed',
            commission_rate: userDetails?.commission_rate ?? '',
        };
        // setShippingAddress({
        //     address: userDetails?.shipping_address || '',
        //     city: userDetails?.shipping_city || '',
        //     state: userDetails?.shipping_state || '',
        //     zip: userDetails?.shipping_zip || '',
        // });
        const apiShipping = {
            address: userDetails?.shipping_address || '',
            city: userDetails?.shipping_city || '',
            state: userDetails?.shipping_state || '',
            zip: userDetails?.shipping_zip || '',
        };

        setShippingAddress(apiShipping);
        const hasAddress =
            apiShipping.address &&
            apiShipping.city &&
            apiShipping.state &&
            apiShipping.zip;

        setLastSavedShipping(hasAddress ? apiShipping : null);
        // setLastSavedShipping({
        //     address: userDetails?.shipping_address || '',
        //     city: userDetails?.shipping_city || '',
        //     state: userDetails?.shipping_state || '',
        //     zip: userDetails?.shipping_zip || '',
        // });
        resetEdit(formData)
        setShowEditButton(userDetails?.ship_inventory === 'No' && hasAddress);
        setOpenEditUser(true)
        // }
    };



    const handleClickCloseEditUser = () => {
        resetEdit(null)
        setOpenEditUser(false)
        setActiveDropdown(null)
        resetShippingAddressForm()
        setShowEditButton(false);
    }

    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            email: '',
            first_name: '',
            last_name: '',
            phone: '',
            talentLMS_password: '',
            primary_address: '',
            primary_city: '',
            primary_state: '',
            primary_zip: '',
            roles: null,
            my_region: null,
        }
    });

    const {
        control: controlEdit,
        handleSubmit: handleSubmitEdit,
        setValue: setValueEdit,
        reset: resetEdit,
        getValues: getValuesEdit,
        register: registerEdit,
        trigger,
        formState: { errors: errorsEdit }
    } = useForm({
        mode: 'onChange',
        resolver: yupResolver(userSchema),
        defaultValues: {
            email: '',
            first_name: '',
            last_name: '',
            phone: '',
            talentLMS_password: '',
            ssn: '',
            primary_address: '',
            primary_city: '',
            primary_state: '',
            primary_zip: '',
            jobTitle: '',
            roles: null,
            my_region: null,
            ship_radio: 'Yes',
            productCategories: [],
            productCategoryDashboardActive: false,
            nationalAccountRegions: [],
            nationalAccountDashboardActive: false,
            divisions: [],
            general_menu_accessibility: [],
        }
    });

    // watch commission rate type at top level
    const commissionRateType = useWatch({ control: controlEdit, name: 'commission_rate_type' });

    useEffect(() => {
        registerEdit("nationalAccountRegions");
    }, [registerEdit]);

    const {
        control: controlUserInvite,
        handleSubmit: handleSubmitUserInvite,
        setValue: setValueUserInvite,
        reset: resetUserInvite,
        formState: { errors: errorsUserInvite }
    } = useForm({
        resolver: yupResolver(userInviteSchema),
        defaultValues: {
            email: '',
            roles: null
        }
    });


    const {
        handleSubmit: handleSubmitResetPassword,
        control: resetPasswordControl,
        formState: { errors: errorsResetPassword },
        reset: resetPasswordForm
    } = useForm({
        defaultValues: {
            newPassword: '',
            confirmPassword: ''
        },
        resolver: yupResolver(resetPasswordSchema)
    })

    const {
        handleSubmit: handleSubmitShippingAddress,
        control: shippingAddressControl,
        formState: { errors: errorsShippingAddress },
        reset: resetShippingAddressForm
    } = useForm({
        defaultValues: {
            shipping_address: '',
            shipping_city: '',
            shipping_state: '',
            shipping_zip: ''
        },
        resolver: yupResolver(shippingSchema)
    })

    useEffect(() => {
        const user = userDetails?.users?.[0]
        if (user) {
            resetShippingAddressForm({
                shipping_address: user?.shipping_address || '',
                shipping_city: user?.shipping_city || '',
                shipping_state: user?.shipping_state || '',
                shipping_zip: user?.shipping_zip || ''
            });
        }
    }, [userDetails, resetShippingAddressForm]);

    useEffect(() => {
        if (!updatedUserRolesData?.length) return

        const productActive = updatedUserRolesData.some(
            s =>
                s.sectionID === 10 &&
                s.menu?.some(m => m.main_menu_id === 16 && m.isActive === 1)
        )

        const nationalActive = updatedUserRolesData.some(
            s =>
                s.sectionID === 11 &&
                s.menu?.some(m => m.main_menu_id === 17 && m.isActive === 1)
        )

        setValueEdit("productCategoryDashboardActive", productActive, { shouldValidate: true })
        setValueEdit("nationalAccountDashboardActive", nationalActive, { shouldValidate: true })

        if (productActive && !(getValuesEdit("productCategories")?.length)) {
            trigger("productCategories")
        }
        if (nationalActive && !(getValuesEdit("nationalAccountRegions")?.length)) {
            trigger("nationalAccountRegions")
        }

    }, [updatedUserRolesData, setValueEdit, trigger, getValuesEdit])




    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: '#fff',
        ...theme.typography.body2,
        padding: theme.spacing(1),
        textAlign: 'center',
        color: (theme.vars ?? theme).palette.text.secondary
    }));


    const onSubmitShippingAdress = async (data) => {
        const newAddress = {
            address: data.shipping_address || '',
            city: data.shipping_city || '',
            state: data.shipping_state || '',
            zip: data.shipping_zip || '',
        };
        setShippingAddress(newAddress);

        const hasAddress =
            newAddress.address &&
            newAddress.city &&
            newAddress.state &&
            newAddress.zip;

        setShowEditButton(hasAddress);
        setLastSavedShipping(newAddress)
        setValueEdit('ship_radio', hasAddress ? 'No' : 'Yes');
        setOpenShippingAddress(false);
    };

    const onSubmit = async (data) => {
        const payload = {
            ...data,
            is_approved: approvalStatus,
            roleID: data.roles?.roleID,
            my_region: data.inRegions?.regionID,
            my_role: data.roles?.roleName,
            facility_name: data.facilityName || "",
            facility_phone: data.facilityPhone || "",
            facility_street: data.facilityStreet || "",
            facility_city: data.facilityCity || "",
            facility_state: data.facilityState || "",
            facility_zip: data.facilityZip || "",
            facility_country: data.facilityCountry || "",
        }

        const res = await usersData.submitUserApproval(payload)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickCloseAccountApproval()
            await usersData.fetchUsersForApproval();
            await usersData.fetchApprovedUsers();
        }
    };


    const handleSearch = (searchTerm) => {
        setSearchText(searchTerm);

        if (searchTerm.trim() === '') {
            setFilteredData([]);
            return;
        }

        const lowercasedTerm = searchTerm.toLowerCase();

        const filtered = approvedUsers.filter(user => {
            const firstName = user?.first_name || '';
            const lastName = user?.last_name || '';
            const fullName = `${firstName} ${lastName}`.toLowerCase();
            const email = user?.email || '';
            const iam = user?.iam || '';
            const location = user?.default_location_group || '';

            return (
                firstName.toLowerCase().includes(lowercasedTerm) ||
                lastName.toLowerCase().includes(lowercasedTerm) ||
                fullName.includes(lowercasedTerm) ||
                email.toLowerCase().includes(lowercasedTerm) ||
                iam.toLowerCase().includes(lowercasedTerm) ||
                location.toLowerCase().includes(lowercasedTerm)
            );
        });

        setFilteredData(filtered);
    };

    // const handleChangeUserRoles = (sectionIndex, menuIndex, itemIndex, type) => {
    //     setUpdatedUserRolesData(prev => {
    //         const updated = [...prev]

    //         if (type === "mainMenu") {
    //             const menu = updated[sectionIndex].menu[menuIndex]

    //             const newValue = menu.isActive === 1 ? 0 : 1

    //             updated[sectionIndex].menu[menuIndex] = {
    //                 ...menu,
    //                 isActive: newValue,

    //                 menu_items: menu.menu_items?.map(item => ({
    //                     ...item,
    //                     isActive: newValue === 0 ? 0 : item.isActive
    //                 }))
    //             }
    //         }

    //         if (type === "menuItem") {
    //             const menu = updated[sectionIndex].menu[menuIndex]

    //             const updatedItems = menu.menu_items.map((item, idx) => {
    //                 if (idx === itemIndex) {
    //                     return {
    //                         ...item,
    //                         isActive: item.isActive === 1 ? 0 : 1
    //                     }
    //                 }
    //                 return item
    //             })

    //             updated[sectionIndex].menu[menuIndex] = {
    //                 ...menu,
    //                 menu_items: updatedItems
    //             }
    //         }

    //         return updated
    //     })
    // }
    const handleChangeUserRoles = (sectionIndex, menuIndex, itemIndex, type) => {
        setUpdatedUserRolesData(prev => {
            const updated = [...prev]

            if (type === "mainMenu") {
                const menu = updated[sectionIndex].menu[menuIndex]
                const newValue = menu.isActive === 1 ? 0 : 1

                updated[sectionIndex].menu[menuIndex] = {
                    ...menu,
                    isActive: newValue,
                    menu_items: menu.menu_items?.map(item => ({
                        ...item,
                        isActive: newValue === 0 ? 0 : item.isActive
                    }))
                }

                if (newValue === 0 && menu.menu_items?.length > 0) {
                    setUncheckedPermissions(prev => [
                        ...prev,
                        ...menu.menu_items.map(item => ({
                            foMainMenuID: menu.main_menu_id,
                            foMainMenuItemsID: item.menu_item_id
                        }))
                    ])
                }
            }

            if (type === "menuItem") {
                const menu = updated[sectionIndex].menu[menuIndex]
                const item = menu.menu_items[itemIndex]

                const newValue = item.isActive === 1 ? 0 : 1

                const updatedItems = menu.menu_items.map((itm, idx) => {
                    if (idx === itemIndex) {
                        return { ...itm, isActive: newValue }
                    }
                    return itm
                })

                updated[sectionIndex].menu[menuIndex] = {
                    ...menu,
                    isActive: newValue === 1 ? 1 : menu.isActive,
                    menu_items: updatedItems
                }

                if (newValue === 0) {
                    setUncheckedPermissions(prev => [
                        ...prev,
                        {
                            foMainMenuID: menu.main_menu_id,
                            foMainMenuItemsID: item.menu_item_id
                        }
                    ])
                }
            }

            return updated
        })
    }

    const isRolesChanged = JSON.stringify(updatedUserRolesData) !== JSON.stringify(initialUserRolesData);

    const checkboxOptions = [
        'Announcement',
        'Cycle Count',
        'Sterile Kits',
        'CAP Codes',
        'Divisions',
        'Distributors',
        'Featured Products',
        'Forms',
        'Regions - Contracts',
        'Fusion Address',
        'LMR Feedback',
        'Notifications',
        'Pricing Rule',
        'Regions - Sales',
        'Resource Center',
        'Royalty Report',
        'SMS',
        'Sync Crons',
        'TrayMinder',
        'User Roles',
        'Users'
    ];

    // const onsubmitEditUser = async (data) => {

    //     const updatedRegion = data.inRegions || {};

    //     const updatedRole = data.roles?.roleName || "";
    //     const { address, city, state, zip } = shippingAddress;
    //    let items = null;

    //     const isUserChangedRoles =
    //         JSON.stringify(updatedUserRolesData) !== JSON.stringify(initialUserRolesData);


    //     const hadCustomMenu =
    //         defaultMenuData.length === 0;


    //     if (isUserChangedRoles) {
    //         items = updatedUserRolesData;
    //     } else if (hadCustomMenu) {
    //         items = updatedUserRolesData;
    //     }


    //     const myRoleId = data.roles?.roleID || null;

    //     const updatedData = {
    //         ...data,
    //         phone_number: data.phone,
    //         city: data.primary_city,
    //         state: data.primary_state,
    //         zip: data.primary_zip,
    //         legal_name: data.legal_name,
    //         primary_area: data.primary_area,
    //         secondary_area: data.secondary_area,
    //         job_title: data.job_title,
    //         myRegion: updatedRegion.regionID ?? data.regionID,
    //         general_settings: data.general_menu_accessibility,
    //         ship_primary_address: address,

    //         ship_city: city,
    //         ship_state: state,
    //         ship_zip: zip,
    //         // items: isRolesChanged ? updatedUserRolesData : null,
    //         items,
    //         regionID: updatedRegion.regionID ?? data.regionID,
    //         regionName: updatedRegion.region_name ?? data.region_name,
    //         dist_or_salesrep: updatedRole,
    //         my_role_id: myRoleId,
    //         iam: updatedRole,
    //         facility_class_id: data.facilityVisibility,
    //         custom_doctor: data.additionalDoctorVisibility[0]?.id,
    //         facility_name: data.facilityName || "",
    //         facility_phone: data.facilityPhone || "",
    //         facility_street: data.facilityStreet || "",
    //         facility_city: data.facilityCity || "",
    //         facility_state: data.facilityState || "",
    //         facility_zip: data.facilityZip || "",
    //         facility_country: data.facilityCountry || "",
    //         userID: userId,
    //         productCategories: data.productCategories || [],
    //         nationalAccountsRegions: (data.nationalAccountRegions || []).map(acc => acc.id),
    //         file: data.w9_file || null,
    //         additional_distributors: (data.additionalDistributorVisibility || []).filter(
    //             d => !d?.default_flag
    //         ),
    //     };

    //     const res = await usersData.updateUser(updatedData)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         if (uncheckedPermissions.length > 0) {
    //             await usersData.deleteUncheckedPermissions({
    //                 userID: userId,
    //                 roleID: data.roles?.roleID,
    //                 uncheckedPermissions
    //             })
    //         }
    //         setUserId(null)

    //         setActiveDropdown(null)
    //         handleClickCloseEditUser()
    //     }
    // };
    const onsubmitEditUser = async (data) => {

        try {
            setEditLoading(true)

            const updatedRegion = data.inRegions || {};

            const updatedRole = data.roles?.roleName || "";
            const { address, city, state, zip } = shippingAddress;

            let items = null;

            const isUserChangedRoles =
                JSON.stringify(updatedUserRolesData) !== JSON.stringify(initialUserRolesData);

            const hadCustomMenu =
                defaultMenuData.length === 0;

            if (isUserChangedRoles) {
                items = updatedUserRolesData;
            } else if (hadCustomMenu) {
                items = updatedUserRolesData;
            } else {
                items = defaultMenuData
            }

            const myRoleId = data.roles?.roleID || null;

            const updatedData = {
                ...data,
                phone_number: data.phone,
                city: data.primary_city,
                state: data.primary_state,
                zip: data.primary_zip,
                legal_name: data.legal_name,
                primary_area: data.primary_area,
                secondary_area: data.secondary_area,
                job_title: data.job_title,
                myRegion: updatedRegion.regionID ?? data.regionID,
                general_settings: isDefaultGeneralMenuAccessibility ? [] : data.general_menu_accessibility,
                shipping_address: address,
                shipping_city: city,
                shipping_state: state,
                shipping_zip: zip,
                ship_inventory: data.ship_radio,
                items: isDefaultMenuAccessibility ? [] : updatedUserRolesData,
                regionID: updatedRegion.regionID ?? data.regionID,
                regionName: updatedRegion.region_name ?? data.region_name,
                dist_or_salesrep: updatedRole,
                my_role_id: myRoleId,
                iam: updatedRole,
                facility_class_id: data.facilityVisibility,
                custom_doctor: data.additionalDoctorVisibility[0]?.id,
                facility_name: data.facilityName || "",
                facility_phone: data.facilityPhone || "",
                facility_street: data.facilityStreet || "",
                facility_city: data.facilityCity || "",
                facility_state: data.facilityState || "",
                facility_zip: data.facilityZip || "",
                facility_country: data.facilityCountry || "",
                userID: userId,
                productCategories: data.productCategories || [],
                nationalAccountsRegions: (data.nationalAccountRegions || []).map(acc => acc.id),
                file: data.w9_file || null,
                additional_distributors: (data.additionalDistributorVisibility || []).filter(
                    d => !d?.default_flag
                ),
                commission_rate_type: data.commission_rate_type || 'fixed',
                commission_rate: data.commission_rate ?? '',
                is_default_general_menu_accessibility: isDefaultGeneralMenuAccessibility,
                is_default_menu_accessibility: isDefaultMenuAccessibility

            };
            const res = await usersData.updateUser(updatedData)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                if (uncheckedPermissions.length > 0) {
                    await usersData.deleteUncheckedPermissions({
                        userID: userId,
                        roleID: data.roles?.roleID,
                        uncheckedPermissions
                    })
                }
                setUserId(null)
                setActiveDropdown(null)
                setShippingAddress({ address: '', city: '', state: '', zip: '' })
                setLastSavedShipping(null)
                handleClickCloseEditUser()
            }

        } catch (err) {
            console.error(err)
        } finally {
            setEditLoading(false)
        }
    };

    // const sendUserInvite = async (data) => {
    //     const payload = {
    //         to_email: data.email,
    //         roleID: data.roles?.roleID
    //     }

    //     const res = await usersData.inviteUser(payload)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         handleCloseAddRole()
    //     }
    // }
    const sendUserInvite = async (data) => {
        setInviteLoading(true);
        try {
            const payload = {
                to_email: data.email,
                roleID: data.roles?.roleID
            };
            const res = await usersData.inviteUser(payload);
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                handleCloseAddRole();
            }
        } finally {
            setInviteLoading(false);
        }
    };
    // const onSubmitResetPassword = async (data) => {
    //     const res = await usersData.resetPassword(selectedUser?.username, data.newPassword)
    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         handleClickCloseResetPassword()
    //     }
    // }
    const onSubmitResetPassword = async (data) => {
        try {
            setResetLoading(true)
            const res = await usersData.resetPassword(selectedUser?.username, data.newPassword)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                handleClickCloseResetPassword()
            }
        } catch (err) {
            console.error(err)
        } finally {
            setResetLoading(false)
        }
    }
    // const handleUserStatusChange = async () => {
    //     if (!selectedUser) return

    //     const action = selectedUser.is_active ? 0 : 1
    //     const res = await usersData.userAction(selectedUser.username, action)

    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         handleClickCloseDeactivate()
    //     }
    // }
    const handleUserStatusChange = async () => {
        if (!selectedUser) return

        try {
            setDeactivateLoading(true)

            const action = selectedUser.is_active ? 0 : 1
            const res = await usersData.userAction(selectedUser.username, action)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                handleClickCloseDeactivate()
            }

        } catch (err) {
            console.error(err)
        } finally {
            setDeactivateLoading(false)
        }
    }
    const [activeDropdown, setActiveDropdown] = useState(null)
    // const handleConfirmLoginAs = async () => {
    //     if (!selectedUser?.email) return

    //     const isAlreadyImpersonating = localStorage.getItem('isImpersonating') === 'true'

    //     const storedUser = localStorage.getItem('userData');
    //     const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    //     const isUserAlreadyLoggedIn = parsedUser?.useremail || parsedUser?.email || null;

    //     if (isUserAlreadyLoggedIn === selectedUser?.email) {
    //         toast.error('User Already Logged In')
    //         return
    //     }

    //     if (isAlreadyImpersonating) {
    //         toast.error(
    //             'You are currently logged in as another user. Please revert to your original account before attempting to log in as a different user.'
    //         )
    //         return
    //     }
    //     localStorage.setItem('previousUserRoute', router.route)
    //     const res = await usersData.loginAsUser(selectedUser.email)
    //     setOpenLogin(false)

    //     if (res?.messageCode === 200 && res?.messageType === 'success') {
    //         router.replace('/')
    //         // window.location.reload();
    //         // setOpenLogin(false)
    //     }
    // }
    const handleConfirmLoginAs = async () => {
        if (!selectedUser?.email) return

        const isAlreadyImpersonating = localStorage.getItem('isImpersonating') === 'true'

        const storedUser = localStorage.getItem('userData');
        const parsedUser = storedUser ? JSON.parse(storedUser) : null;
        const isUserAlreadyLoggedIn = parsedUser?.useremail || parsedUser?.email || null;

        if (isUserAlreadyLoggedIn === selectedUser?.email) {
            toast.error('User Already Logged In')
            return
        }

        if (isAlreadyImpersonating) {
            toast.error(
                'You are currently logged in as another user. Please revert to your original account before attempting to log in as a different user.'
            )
            return
        }

        try {
            setLoginLoading(true)
            localStorage.setItem(
                'previousUserRoute',
                `${router.route}?impersonateUserTab=users`
            )
            // localStorage.setItem('previousUserRoute', router.route)
            const res = await usersData.loginAsUser(selectedUser.email)
            setOpenLogin(false)

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                router.replace('/')
            }

        } catch (err) {
            console.error(err)
        } finally {
            setLoginLoading(false)
        }
    }
    const handleExportUsersToCSV = async () => {
        const response = await usersData.exportAllUsers()
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            const downloadUrl = response?.data?.csv_url
            if (downloadUrl) {
                const link = document.createElement('a');
                link.href = downloadUrl;
                const user = userDetails?.users?.[0];
                const fileName = user
                    ? `${user.first_name || ''}${user.last_name || ''}.csv`
                    : 'export.csv';

                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }
    }

    useEffect(() => {
        if (visibilityRoleData.length > 0) {
            const defaultRole = visibilityRoleData.find(role => role.roleID === 3);
            if (defaultRole) {
                resetUserInvite({ email: '', roles: defaultRole });
            }
        }
    }, [visibilityRoleData, resetUserInvite]);


    const memoizedData = useMemo(
        () => (Array.isArray(userActivity) ? userActivity : []),
        [userActivity]
    )


    const filteredActivityData = useMemo(() => {
        if (!globalFilter) return memoizedData;

        const filter = globalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, "");

        return memoizedData.filter((row) =>
            Object.entries(row).some(([key, value]) => {
                if (["encrypted_so_num", "encrypted_order_id", "customer_email"].includes(key) || !value) {
                    return false;
                }

                const strVal = String(value).toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, "");

                return (
                    strVal.includes(filter) ||
                    (filterNumeric && numericVal.includes(filterNumeric))
                );
            })
        );
    }, [memoizedData, globalFilter]);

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

    const [sorting, setSorting] = useState([]);



    const extractSortableValue = (row, columnId) => {
        const raw = row[columnId] ?? row[columnId];
        if (columnId === "total") {
            const n = Number(String(row.total ?? "").replace(/[^0-9.-]+/g, ""));
            return Number.isNaN(n) ? 0 : n;
        }

        if (typeof raw === "number") return raw;
        const numTry = Number(String(raw ?? "").replace(/[^0-9.-]+/g, ""));
        if (!Number.isNaN(numTry)) return numTry;

        return String(raw ?? "").toLowerCase();
    };


    const paginatedData = useMemo(() => {
        let data = Array.isArray(filteredActivityData) ? [...filteredActivityData] : [];

        if (sorting && sorting.length > 0) {
            const { id, desc } = sorting[sorting.length - 1];

            data.sort((a, b) => {
                const aVal = extractSortableValue(a, id);
                const bVal = extractSortableValue(b, id);

                const order =
                    typeof aVal === "number" && typeof bVal === "number"
                        ? (aVal === bVal ? 0 : aVal > bVal ? 1 : -1)
                        : (aVal === bVal ? 0 : aVal > bVal ? 1 : -1);

                return desc ? -order : order;
            });
        }

        const start = pagination.pageIndex * pagination.pageSize;
        return data.slice(start, start + pagination.pageSize);
    }, [filteredActivityData, pagination, sorting]);


    const handleDownloadUserActivity = async () => {
        const response = await usersData.downloadUserActivityDetails(userId)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            const downloadUrl = response?.data?.csv_url
            if (downloadUrl) {
                const link = document.createElement('a');
                link.href = downloadUrl;
                const user = userDetails?.users?.[0];
                const fileName = user
                    ? `${user.first_name || ''}${user.last_name || ''}.csv`
                    : 'export.csv';

                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }
    }


    // APPROVAL USERS
    const [paginationUserApproval, setPaginationUserApproval] = useState({ pageIndex: 0, pageSize: 10 });
    const memoizedColumns = useMemo(() => columns || [], [columns])
    const memoizedUserApprovalData = useMemo(
        () => (Array.isArray(userApproval) ? userApproval : []),
        [userApproval]
    )

    const [userApprovalGlobalFilter, setuserApprovalGlobalFilter] = useState('');

    const filteredUserApprovalData = useMemo(() => {
        if (!Array.isArray(memoizedUserApprovalData)) return [];
        if (!userApprovalGlobalFilter) return memoizedUserApprovalData;
        const filter = userApprovalGlobalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, '');

        return memoizedUserApprovalData.filter((row) =>
            columns.some((col) => {
                const rawValue = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey];
                const strVal = String(rawValue ?? '').toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, '');
                return strVal.includes(filter) || (filterNumeric && numericVal.includes(filterNumeric));
            })
        );
    }, [memoizedUserApprovalData, userApprovalGlobalFilter, columns]);

    const memoizedInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
        }),
        []
    )

    useEffect(() => {
        const maxPageIndex = Math.max(0, Math.ceil(memoizedUserApprovalData.length / paginationUserApproval.pageSize) - 1);
        if (paginationUserApproval.pageIndex > maxPageIndex) {
            setPaginationUserApproval((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedUserApprovalData.length, paginationUserApproval.pageSize]);

    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedUserApprovalData.length / paginationUserApproval.pageSize) - 1
        );
        if (paginationUserApproval.pageIndex > maxPageIndex) {
            setPaginationUserApproval((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedUserApprovalData.length, paginationUserApproval.pageIndex, paginationUserApproval.pageSize]);

    const [userApprovalSorting, setUserApprovalSorting] = useState([])

    const sortedData = useMemo(() => {
        if (!Array.isArray(filteredUserApprovalData)) return [];

        if (userApprovalSorting.length === 0) {
            return [...filteredUserApprovalData];
        }

        const { id, desc } = userApprovalSorting[userApprovalSorting.length - 1];
        const col = memoizedColumns.find((c) => (c.accessorKey === id) || (c.id === id));
        if (!col) return [...filteredUserApprovalData];

        const getVal = (row) => {
            if (col.accessorFn) return col.accessorFn(row);
            if (col.accessorKey) return row[col.accessorKey];
            return '';
        };

        return [...filteredUserApprovalData].sort((a, b) => {
            const aVal = getVal(a);
            const bVal = getVal(b);

            if (typeof aVal === 'number' && typeof bVal === 'number') {
                return desc ? bVal - aVal : aVal - bVal;
            }

            const aStr = aVal == null ? '' : String(aVal);
            const bStr = bVal == null ? '' : String(bVal);
            const cmp = aStr.localeCompare(bStr, undefined, { sensitivity: 'base', numeric: true });
            return desc ? -cmp : cmp;
        });
    }, [filteredUserApprovalData, userApprovalSorting, memoizedColumns]);


    const userApprovalPaginatedData = useMemo(() => {
        const start = paginationUserApproval.pageIndex * paginationUserApproval.pageSize;
        return sortedData.slice(start, start + paginationUserApproval.pageSize);
    }, [sortedData, paginationUserApproval]);


    const dummyOptions = [
        { id: 1, label: "Dashboard" },
        { id: 2, label: "Reports" },
        { id: 3, label: "Users" },
        { id: 4, label: "Settings" },
    ]
    //APPROVED USERS
    const [paginationUserApproved, setPaginationUserApproved] = useState({ pageIndex: 0, pageSize: 10 });
    const memoizedColumnsUserApproved = useMemo(() => formColumns || [], [formColumns])
    const [userApprovedGlobalFilter, setuserApprovedGlobalFilter] = useState('');
    const [userApprovedSorting, setUserApprovedSorting] = useState([])


    const memoizedUserApprovedData = useMemo(
        () => (Array.isArray(approvedUsers) ? approvedUsers : []),
        [approvedUsers]
    )

    const filteredUserApprovedData = useMemo(() => {
        if (!Array.isArray(memoizedUserApprovedData)) return [];

        const raw = (userApprovedGlobalFilter || "")
            .replace(/\s+/g, " ")
            .trim();

        if (!raw) return memoizedUserApprovedData;

        const normalize = v =>
            String(v ?? "")
                .toLowerCase()
                .replace(/[^\p{L}\p{N}\s]+/gu, "")
                .replace(/\s+/g, " ")
                .trim();

        const tokens = normalize(raw).split(" ");

        const unique = new Map();

        for (const row of memoizedUserApprovedData) {
            const text = normalize(
                formColumns
                    .map(col =>
                        col.accessorFn ? col.accessorFn(row) : row[col.accessorKey]
                    )
                    .filter(Boolean)
                    .join(" ")
            );

            const words = text.split(" ");

            const matches = tokens.every(t =>
                words.some(w => w.startsWith(t))
            );

            if (matches) {
                unique.set(row.userid_id, row);
            }
        }

        return [...unique.values()];
    }, [memoizedUserApprovedData, userApprovedGlobalFilter, formColumns]);



    const memoizedApprovedUsersInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
            columnVisibility: {
                full_name: false,
            },
        }),
        []
    )
    const [firstLoad, setFirstLoad] = useState(true)
    useEffect(() => {
        if (approvedUsers && approvedUsers.length > 0) {
            setFirstLoad(false)
        }
    }, [approvedUsers])
    useEffect(() => {
        const maxPageIndex = Math.max(0, Math.ceil(memoizedUserApprovedData.length / paginationUserApproved.pageSize) - 1);
        if (paginationUserApproved.pageIndex > maxPageIndex) {
            setPaginationUserApproved((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedUserApprovedData.length, paginationUserApproved.pageSize]);

    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedUserApprovedData.length / paginationUserApproved.pageSize) - 1
        );
        if (paginationUserApproved.pageIndex > maxPageIndex) {
            setPaginationUserApproved((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedUserApprovedData.length, paginationUserApproved.pageIndex, paginationUserApproved.pageSize]);

    const sortedApprovedUsersData = useMemo(() => {
        if (!Array.isArray(filteredUserApprovedData)) return [];

        let col = memoizedColumnsUserApproved[0];
        let desc = false;

        if (userApprovedSorting.length > 0) {
            const lastSort = userApprovedSorting[userApprovedSorting.length - 1];
            desc = lastSort.desc;
            col = memoizedColumnsUserApproved.find(
                (c) => c.accessorKey === lastSort.id || c.id === lastSort.id
            ) || col;
        }

        const getVal = (row) => col.accessorFn ? col.accessorFn(row) : row[col.accessorKey] ?? '';

        return [...filteredUserApprovedData].sort((a, b) => {
            const aVal = getVal(a);
            const bVal = getVal(b);

            if (typeof aVal === 'number' && typeof bVal === 'number') return desc ? bVal - aVal : aVal - bVal;

            const cmp = String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base', numeric: true });
            return desc ? -cmp : cmp;
        });
    }, [filteredUserApprovedData, userApprovedSorting, memoizedColumnsUserApproved]);

    const [phone, setPhone] = useState('')
    const [error, setError] = useState(false)
    const [country, setCountry] = useState('us')
    const handlePhoneChange = (value, data) => {
        if (data.countryCode !== country) {
            setCountry(data.countryCode)

            setPhone(data.dialCode)
            return
        }
        setPhone(value)
    }

    const userApprovedPaginatedData = useMemo(() => {
        const start = paginationUserApproved.pageIndex * paginationUserApproved.pageSize;
        return sortedApprovedUsersData.slice(start, start + paginationUserApproved.pageSize);
    }, [sortedApprovedUsersData, paginationUserApproved]);

    const isPermissionChangedRef = useRef(false)

    const [deleteLoading, setDeleteLoading] = useState(false);

    const handleDeleteAccessibility = async () => {
        if (userId) {
            setDeleteLoading(true);

            try {
                await deleteUserCustomAccessibility(userId);
            } finally {
                setDeleteLoading(false);
            }
        }
    };

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        mb={2}
                        alignItems="center"
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Users
                        </Typography>

                        <Button variant='outlined'
                            onClick={handleOpenAddCategory}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Invite New Member
                        </Button>

                    </Box>

                    <Typography variant='h5' sx={{ pb: 2 }}>
                        Approval Requests
                    </Typography>

                    <Box className="cus-tabel-data no-searchbar cus-fus-table hide-search-bar">
                        {paginationUserApproval &&
                            <MaterialReactTable
                                columns={memoizedColumns}
                                // data={userApprovalPaginatedData}
                                // data={(usersData.loading || firstLoad) ? [] : userApprovalPaginatedData}
                                data={userApprovalPaginatedData || []}
                                enableSorting
                                enableMultiSort={false}
                                initialState={memoizedInitialState}
                                state={{
                                    pagination: paginationUserApproval,
                                    sorting: userApprovalSorting,
                                    globalFilter: userApprovalGlobalFilter,
                                    isLoading: usersData.loading || firstLoad,
                                }}
                                onSortingChange={(updater) => {
                                    setUserApprovalSorting((prev) => {
                                        const next = typeof updater === 'function' ? updater(prev) : updater
                                        if (!next || next.length === 0) return []
                                        return [next[next.length - 1]]
                                    })
                                }}


                                onPaginationChange={setPaginationUserApproval}
                                onGlobalFilterChange={setuserApprovalGlobalFilter}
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
                                rowCount={filteredUserApprovalData.length}
                                positionGlobalFilter="left"
                                globalFilterFn="includesString"
                                muiSearchTextFieldProps={{
                                    size: 'small',
                                    sx: { width: '400px', minWidth: '300px' },
                                    value: userApprovalGlobalFilter,
                                    onChange: (e) => {
                                        setuserApprovalGlobalFilter(e.target.value)
                                        setPaginationUserApproval((p) => ({ ...p, pageIndex: 0 }))
                                    },
                                    InputProps: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                {userApprovalGlobalFilter && (
                                                    <IconButton
                                                        onClick={() => {
                                                            setuserApprovalGlobalFilter('')
                                                            setPaginationUserApproval((p) => ({ ...p, pageIndex: 0 }))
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
                                                value={paginationUserApproval.pageSize}
                                                onChange={(e) =>
                                                    setPaginationUserApproval((prev) => ({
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
                                    const totalRecords = filteredUserApprovalData.length
                                    return (
                                        <Box
                                            className="custom_row_pagination_wrrpr"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                p: 1,
                                                width: '100%',
                                            }}
                                        >
                                            <Typography variant="body2">
                                                Total Records: {totalRecords}
                                            </Typography>
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                                <TablePagination
                                                    component="div"
                                                    count={filteredUserApprovalData.length}
                                                    page={paginationUserApproval.pageIndex}
                                                    onPageChange={(_, newPage) =>
                                                        setPaginationUserApproval((prev) => ({ ...prev, pageIndex: newPage }))
                                                    }
                                                    rowsPerPage={paginationUserApproval.pageSize}
                                                    rowsPerPageOptions={[]}
                                                    onRowsPerPageChange={undefined}
                                                    showFirstButton
                                                    showLastButton
                                                />
                                            </Box>
                                        </Box>
                                    )
                                }}
                                // renderEmptyRowsFallback={() => (
                                //     <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                //         <Typography className="no-data-table">No data available</Typography>
                                //     </Box>
                                // )}
                                renderEmptyRowsFallback={() =>
                                    (usersData.loading || firstLoad) ? null : (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                                            <Typography textAlign="center">No data available</Typography>
                                        </Box>
                                    )
                                }
                            />

                        }
                        <Typography sx={{ marginTop: '40px', marginBottom: '40px' }}><hr /></Typography>
                    </Box>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Users List
                        </Typography>
                        <Button variant='outlined'
                            onClick={handleClickOpenExportUser}
                        >

                            <Icon icon='mdi:tray-arrow-down' width={20} height={20} />
                            Export All Users
                        </Button>
                    </Box>

                    <Box className="cus-tabel-data cus-fus-table">
                        {paginationUserApproved &&
                            <MaterialReactTable
                                columns={memoizedColumnsUserApproved}
                                data={userApprovedPaginatedData || []}
                                enableSorting
                                enableMultiSort={false}
                                initialState={memoizedApprovedUsersInitialState}
                                state={{
                                    pagination: paginationUserApproved,
                                    sorting: userApprovedSorting,
                                    isLoading: usersData.loading || firstLoad,
                                }}
                                onSortingChange={(updater) => {
                                    setUserApprovedSorting((prev) => {
                                        const next = typeof updater === 'function' ? updater(prev) : updater
                                        if (!next || next.length === 0) return []
                                        return [next[next.length - 1]]
                                    })
                                }}


                                onPaginationChange={setPaginationUserApproved}
                                onGlobalFilterChange={setuserApprovedGlobalFilter}
                                positionActionsColumn="last"
                                enableSortingRemoval
                                enablePagination={false}
                                manualPagination
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                rowCount={filteredUserApprovedData.length}
                                positionGlobalFilter="left"
                                globalFilterFn="includesString"
                                muiSearchTextFieldProps={{
                                    size: 'small',
                                    sx: { width: '400px', minWidth: '300px' },
                                    value: userApprovedGlobalFilter,
                                    onChange: (e) => {
                                        const value = e.target.value
                                            .replace(/\s+/g, " ")
                                            .trimStart();

                                        setuserApprovedGlobalFilter(value);

                                        setPaginationUserApproved((p) => ({ ...p, pageIndex: 0 }))
                                    },
                                    InputProps: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                {userApprovedGlobalFilter && (
                                                    <IconButton
                                                        onClick={() => {
                                                            setuserApprovedGlobalFilter('')
                                                            setPaginationUserApproved((p) => ({ ...p, pageIndex: 0 }))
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
                                                value={paginationUserApproved.pageSize}
                                                onChange={(e) =>
                                                    setPaginationUserApproved((prev) => ({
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
                                    const totalRecords = filteredUserApprovedData.length
                                    return (
                                        <Box
                                            className="custom_row_pagination_wrrpr"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                p: 1,
                                                width: '100%',
                                            }}
                                        >
                                            <Typography variant="body2">
                                                Total Records: {totalRecords}
                                            </Typography>
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                                <TablePagination
                                                    component="div"
                                                    count={filteredUserApprovedData.length}
                                                    page={paginationUserApproved.pageIndex}
                                                    onPageChange={(_, newPage) =>
                                                        setPaginationUserApproved((prev) => ({ ...prev, pageIndex: newPage }))
                                                    }
                                                    rowsPerPage={paginationUserApproved.pageSize}
                                                    rowsPerPageOptions={[]}
                                                    onRowsPerPageChange={undefined}
                                                    showFirstButton
                                                    showLastButton
                                                />
                                            </Box>
                                        </Box>
                                    )
                                }}
                                renderEmptyRowsFallback={() => {
                                    !(usersData.loading || firstLoad)

                                    return (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <Typography className="no-data-table">No data available</Typography>
                                        </Box>
                                    )
                                }}
                            />
                        }
                    </Box>
                </CardContent>
            </Card >


            {/* INVITE NEW MEMBER */}
            <Dialog
                open={openAddCategory}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleCloseAddRole()
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Invite New Member
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitUserInvite(sendUserInvite)}>
                    <DialogContent>

                        {/* Role Autocomplete */}
                        <Controller
                            name='roles'
                            control={controlUserInvite}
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
                                                error={!!errorsUserInvite.roles}
                                                helperText={errorsUserInvite.roles?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />

                        {/* Email Field */}
                        {/* <Controller
                            name='email'
                            control={controlUserInvite}
                            render={({ field }) => (
                                <CustomTextField
                                    fullWidth
                                    label='Email'
                                    {...field}
                                    error={!!errorsUserInvite.email}
                                    helperText={errorsUserInvite.email?.message}
                                />
                            )}
                        /> */}
                        <Controller
                            name='email'
                            control={controlUserInvite}
                            render={({ field: { value, onChange, onBlur } }) => (
                                <CustomTextField
                                    fullWidth
                                    label='Email'
                                    value={value || ''}
                                    onBlur={onBlur}

                                    onChange={(e) => {
                                        onChange(e.target.value.replace(/\s/g, ''))
                                    }}

                                    onKeyDown={(e) => {
                                        if (e.key === ' ') e.preventDefault()
                                    }}

                                    error={!!errorsUserInvite.email}
                                    helperText={errorsUserInvite.email?.message}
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
                        <Button onClick={handleCloseAddRole} variant='outlined'>
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            variant='contained'
                            color='warning'
                            disabled={inviteLoading}
                        >
                            {inviteLoading ? <CircularProgress size={18} color="inherit" /> : 'Save'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>


            {/* ACTIVATE/DEACTIVATE USER */}
            <Dialog
                open={openDeactivate}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseDeactivate()
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        {selectedUser?.is_active ? 'Deactivate Sales Person' : 'Activate Sales Person'}
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeactivate}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>
                        Are you sure you want to {selectedUser?.is_active ? 'deactivate' : 'activate'} this Sales Person?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-redbtn">
                    <Button onClick={handleClickCloseDeactivate} variant='outlined'>No</Button>
                    <Button disabled={deactivateLoading} variant='contained' color='warning' onClick={handleUserStatusChange}> {deactivateLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Yes'}</Button>
                </DialogActions>
            </Dialog>



            {/* LOGIN AS */}
            <Dialog
                open={openLogin}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseLogin()
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57 " }}>
                    <Typography variant='h6' component='span' color="white">
                        Login as {selectedUser?.email}?
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseLogin}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>
                        Are you sure to login as {selectedUser?.email}?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn">
                    <Button onClick={handleClickCloseLogin} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='button' disabled={loginLoading} onClick={handleConfirmLoginAs}>
                        {loginLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Yes'}
                    </Button>
                </DialogActions>
            </Dialog>



            {/* RESET PASSWORD */}
            <Dialog
                open={openResetPassword}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseResetPassword()
                    reset()
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">Reset Password</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseResetPassword}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className="reset-password">
                    <form onSubmit={handleSubmitResetPassword(onSubmitResetPassword)} noValidate autoComplete='off'>
                        <Box sx={{ mb: 7 }}>
                            <Controller
                                name='newPassword'
                                control={resetPasswordControl}
                                render={({ field }) => (
                                    <CustomTextField
                                        fullWidth
                                        label='New Password'
                                        type='password'
                                        {...field}
                                        error={!!errorsResetPassword.newPassword}
                                        helperText={errorsResetPassword.newPassword?.message}
                                    />
                                )}
                            />
                        </Box>
                        <Box sx={{ mb: 5 }}>
                            <Controller
                                name='confirmPassword'
                                control={resetPasswordControl}
                                render={({ field }) => (
                                    <CustomTextField
                                        fullWidth
                                        label='Verify Password'
                                        type='password'
                                        {...field}
                                        error={!!errorsResetPassword.confirmPassword}
                                        helperText={errorsResetPassword.confirmPassword?.message}
                                    />
                                )}
                            />
                        </Box>
                        <DialogActions>
                            <Button onClick={handleClickCloseResetPassword} variant='outlined'>No</Button>
                            <Button variant='contained' disabled={resetLoading} color='warning' type='submit'>{resetLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Yes'}</Button>
                        </DialogActions>
                    </form>
                </DialogContent>
            </Dialog>


            {/* EDIT USER */}
            <Dialog
                className="lg-modal-popup"
                open={openEditUser}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseEditUser();
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615 ", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit User
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseEditUser}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitEdit(onsubmitEditUser)} noValidate>
                    <DialogContent >
                        <Grid container spacing={5}>
                            <Grid item xs={12} sm={6} md={6}>
                                {/* <Controller
                                    name="email"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Email"
                                            {...field}
                                            error={Boolean(errorsEdit.email)}
                                            helperText={errorsEdit.email?.message}
                                        />
                                    )}
                                /> */}
                                <Controller
                                    name="email"
                                    control={controlEdit}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Email"
                                            value={value || ''}
                                            onBlur={onBlur}

                                            onChange={(e) => {
                                                onChange(e.target.value.replace(/\s/g, ''))
                                            }}

                                            onKeyDown={(e) => {
                                                if (e.key === ' ') e.preventDefault()
                                            }}

                                            error={Boolean(errorsEdit.email)}
                                            helperText={errorsEdit.email?.message}
                                        />
                                    )}
                                />

                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name="first_name"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="First Name"
                                            {...field}
                                            error={Boolean(errorsEdit.first_name)}
                                            helperText={errorsEdit.first_name?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name="last_name"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Last Name"
                                            {...field}
                                            error={Boolean(errorsEdit.last_name)}
                                            helperText={errorsEdit.last_name?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                {/* <Controller
                                    name="phone"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Phone Number"
                                            {...field}
                                            error={Boolean(errorsEdit.phone)}
                                            helperText={errorsEdit.phone?.message}
                                        />
                                    )}
                                /> */}
                                {/* <PhoneInput
                                    country={'us'}
                                    enableSearch
                                    value={''}
                                    placeholder="Enter phone number"
                                    onChange={(phone) => console.log(phone)}
                                    inputStyle={{
                                        width: '100%',
                                        height: '42px', fontSize: '12px',
                                        borderRadius: '6px',
                                        borderColor: errorsEdit.phone ? 'red' : '#d9d9d9'
                                    }}
                                    specialLabel="Phone Number"
                                /> */}
                                {/* <Controller
                                    name="phone"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <PhoneInput
                                            country={'us'}
                                            enableSearch
                                            value={field.value || ''}
                                            countryCodeEditable={false}
                                            placeholder="Enter phone number"
                                            onChange={(phone, data, event, formattedValue) => {
                                                if (phone.length < data.dialCode.length) return
                                                field.onChange(phone)
                                            }}
                                            inputStyle={{
                                                width: '100%',
                                                height: '42px',
                                                fontSize: '12px',
                                                borderRadius: '6px',
                                                borderColor: errorsEdit.phone ? 'red' : '#d9d9d9'
                                            }}
                                            specialLabel="Phone Number"
                                        />
                                    )}
                                /> */}

                                {/* <Controller
                                    name="phone"
                                    control={controlEdit}
                                    render={({ field }) => {

                                        const handlePhoneChange = (value, data) => {
                                            const dialCode = data.dialCode || ''
                                            const formattedDialCode = '+' + dialCode

                                            if (data.countryCode !== country) {
                                                setCountry(data.countryCode)
                                                field.onChange(formattedDialCode)
                                                return
                                            }

                                            if (!value.startsWith(formattedDialCode)) {
                                                field.onChange(formattedDialCode)
                                                return
                                            }

                                            field.onChange(value)
                                        }

                                        return (
                                            <PhoneInput
                                                country="us"
                                                enableSearch
                                                value={field.value || ''}

                                                countryCodeEditable={false}

                                                placeholder=""
                                                onChange={handlePhoneChange}

                                                inputProps={{
                                                    name: field.name,
                                                    autoComplete: 'off'
                                                }}

                                                specialLabel="Phone Number"
                                            />
                                        )
                                    }}
                                /> */}
                                <Controller
                                    name="phone"
                                    control={controlEdit}
                                    defaultValue="+1"
                                    render={({ field }) => {

                                        let safeValue = field.value || '+1'

                                        if (safeValue && !safeValue.startsWith('+1')) {
                                            const digits = safeValue.replace(/\D/g, '').slice(-10)
                                            safeValue = `+1${digits}`
                                        }

                                        const handlePhoneChange = (value) => {
                                            let digits = value.replace(/\D/g, '')

                                            if (digits.startsWith('1')) {
                                                digits = digits.slice(1)
                                            }

                                            digits = digits.slice(0, 10)

                                            field.onChange(`+1${digits}`)
                                        }

                                        return (
                                            <PhoneInput
                                                country={'us'}
                                                onlyCountries={['us']}
                                                disableDropdown
                                                countryCodeEditable={false}
                                                disableCountryCode={false}

                                                value={safeValue}

                                                onChange={handlePhoneChange}

                                                inputProps={{
                                                    name: field.name,
                                                    autoComplete: 'off'
                                                }}

                                                specialLabel="Phone Number"
                                            />
                                        )
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="talentLMS_password"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="TalentLMS Password"
                                            {...field}
                                            error={Boolean(errorsEdit.talentLMS_password)}
                                            helperText={errorsEdit.talentLMS_password?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="primary_address"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Primary Address"
                                            {...field}
                                            error={Boolean(errorsEdit.primary_address)}
                                            helperText={errorsEdit.primary_address?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="primary_city"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="City"
                                            {...field}
                                            error={Boolean(errorsEdit.primary_city)}
                                            helperText={errorsEdit.primary_city?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="primary_state"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="State"
                                            {...field}
                                            error={Boolean(errorsEdit.primary_state)}
                                            helperText={errorsEdit.primary_state?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="primary_zip"
                                    control={controlEdit}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Zip"
                                            {...field}
                                            error={Boolean(errorsEdit.primary_zip)}
                                            helperText={errorsEdit.primary_zip?.message}
                                            inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                const numericValue = value.replace(/\D/g, '');
                                                field.onChange(numericValue);
                                            }}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name="roles"
                                    control={controlEdit}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue ?? null);
                                            setHideFacilityFields(false);
                                            setHideSalesRepFields(false);
                                            setHideDistributorFields(false);
                                            setHideFusionEmpFields(false);
                                            setHideOfficeAdmFields(false);
                                            setHideAdditionalDistributorFields(false);

                                            if (newValue?.roleID === 11) {
                                                setHideFacilityFields(true);
                                            } else if (newValue?.roleID === 3) {
                                                setHideSalesRepFields(true);
                                            } else if (newValue?.roleID === 2) {
                                                setHideDistributorFields(true);
                                            } else if (newValue?.roleID === 6) {
                                                setHideFusionEmpFields(true);
                                            } else if (newValue?.roleID === 10) {
                                                setHideOfficeAdmFields(true)
                                            } else if (newValue?.roleID === 30) {
                                                setHideAdditionalDistributorFields(true)
                                            }

                                        };

                                        const value = field.value || null;

                                        return (
                                            <CustomAutocomplete
                                                options={visibilityRoleData}
                                                filterSelectedOptions={false}
                                                getOptionLabel={(option) => option?.roleName || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.roleID === value?.roleID
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="I am a"
                                                        error={!!errors.roles}
                                                        helperText={errors.roles?.message || errors.roles?.roleName?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name="divisions"
                                    control={controlEdit}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered.length > 0 ? filtered : []);
                                        };


                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={divisions}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.name || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.id === value?.id
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Division"
                                                        error={!!errorsEdit.divisions}
                                                        helperText={
                                                            errorsEdit.divisions?.message
                                                        }
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />
                            </Grid>

                            {hideFacilityFields &&
                                (
                                    <>
                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityName'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Facility Name"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityName)}
                                                        helperText={errorsEdit.facilityName?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityPhone'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Facility Phone #"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityPhone)}
                                                        helperText={errorsEdit.facilityPhone?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityStreet'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Street"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityStreet)}
                                                        helperText={errorsEdit.facilityStreet?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityCity'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="City"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityCity)}
                                                        helperText={errorsEdit.facilityCity?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityState'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="State"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityState)}
                                                        helperText={errorsEdit.facilityState?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityZip'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Zip"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityZip)}
                                                        helperText={errorsEdit.facilityZip?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityCountry'
                                                control={controlEdit}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Country"
                                                        {...field}
                                                        error={Boolean(errorsEdit.facilityZip)}
                                                        helperText={errorsEdit.facilityZip?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                    </>
                                )
                            }

                            {hideFusionEmpFields &&
                                <Grid item xs={12} sm={6} md={6}>
                                    <Controller
                                        name='job_title'
                                        control={controlEdit}
                                        render={({ field }) => (
                                            <CustomTextField
                                                fullWidth
                                                label="Job Title"
                                                {...field}
                                                error={Boolean(errorsEdit.job_title)}
                                                helperText={errorsEdit.job_title?.message}
                                            />
                                        )}
                                    />

                                </Grid>
                            }

                            {(hideSalesRepFields || hideDistributorFields || hideOfficeAdmFields) && (
                                <>
                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='legal_name'
                                            control={controlEdit}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Distributor (Legal Name or DBA)"
                                                    {...field}
                                                />
                                            )}
                                        />
                                    </Grid>

                                    {(hideSalesRepFields || hideDistributorFields) && (
                                        <>
                                            <Grid item xs={12} sm={6} md={6}>
                                                <Typography variant='h6'>
                                                    Ship Inventory to the same Address previous?
                                                </Typography>
                                                <Controller
                                                    name="ship_radio"
                                                    control={controlEdit}
                                                    render={({ field }) => (
                                                        <FormControl>
                                                            <RadioGroup
                                                                row
                                                                value={field.value}
                                                                // onChange={field.onChange}
                                                                onChange={(e) => {
                                                                    const value = e.target.value
                                                                    field.onChange(value)
                                                                    if (value === 'No') {
                                                                        setShippingAddress(
                                                                            lastSavedShipping || {
                                                                                address: '',
                                                                                city: '',
                                                                                state: '',
                                                                                zip: ''
                                                                            }
                                                                        )
                                                                        setOpenShippingAddress(true)
                                                                    }
                                                                }}
                                                            >
                                                                <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                                                                    <FormControlLabel
                                                                        onClick={handleSwitchToYes}
                                                                        value="Yes"
                                                                        control={<Radio />}
                                                                        label="Yes"
                                                                        sx={{
                                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                            '& svg': { height: 20, width: 20 }
                                                                        }}
                                                                    />
                                                                    <FormControlLabel
                                                                        onClick={handleClickOpenShippingAddress}
                                                                        value="No"
                                                                        control={<Radio />}
                                                                        label="No"
                                                                        sx={{
                                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                            '& svg': { height: 20, width: 20 }
                                                                        }}
                                                                    />

                                                                    {showEditButton && (
                                                                        <IconButton
                                                                            onClick={handleClickOpenShippingAddress}
                                                                            sx={{
                                                                                background: '#FDB615',
                                                                                color: '#fff',
                                                                                padding: '3px',
                                                                                width: '22px',
                                                                                height: '22px',
                                                                                margin: '4px'
                                                                            }}
                                                                        >
                                                                            <Icon icon="mdi:circle-edit-outline" />
                                                                        </IconButton>
                                                                    )}
                                                                </Box>
                                                            </RadioGroup>
                                                            {errorsEdit.ship_radio && (
                                                                <p style={{ color: 'red', fontSize: '0.75rem' }}>
                                                                    {errorsEdit.ship_radio.message}
                                                                </p>
                                                            )}
                                                        </FormControl>
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={6}>
                                                <Controller
                                                    name='primary_area'
                                                    control={controlEdit}
                                                    render={({ field }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label="Primary Distribution Service Area"
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={6}>
                                                <Controller
                                                    name='secondary_area'
                                                    control={controlEdit}
                                                    render={({ field }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label="Secondary Distribution Service Area"
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={6}>
                                                <Controller
                                                    name='primary_surgeons'
                                                    control={controlEdit}
                                                    render={({ field }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label="Primary Surgeons You Currently Service"
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={6}>
                                                <Controller
                                                    name='prospective_surgeons'
                                                    control={controlEdit}
                                                    render={({ field }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label="Prospective Surgeons To Service"
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                        </>
                                    )}
                                </>
                            )}


                            {hideDistributorFields && (
                                <>
                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='ein'
                                            control={controlEdit}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="EIN (#) -or- SSN (#)"
                                                    {...field}
                                                />
                                            )}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name="w9_file"
                                            control={controlEdit}
                                            render={({ field: { onChange, value, ref }, fieldState: { error } }) => (
                                                <>
                                                    <label>Please Upload your W9 here</label>
                                                    <TextField
                                                        fullWidth
                                                        type="file"
                                                        className="custom-file-label"
                                                        inputRef={ref}
                                                        InputLabelProps={{ shrink: true }}
                                                        inputProps={{ accept: '.pdf,.jpg,.jpeg,.png' }}
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0] || null;
                                                            onChange(file);
                                                        }}
                                                        error={!!error}
                                                        helperText={error ? error.message : ''}
                                                    />

                                                    {selectedUser?.w9_file && (
                                                        <label>
                                                            You may download a{' '}
                                                            <a
                                                                className="text-orange"
                                                                href={selectedUser.w9_file}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                            >
                                                                W9 Form
                                                            </a>
                                                        </label>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </Grid>

                                    {/* commission rate - radio + rate input share one row, input collapses on custom */}
                                    <Grid item xs={12} sm={12} md={12}>
                                        <Typography variant='body2' sx={{ mb: 2, fontWeight: 600 }}>
                                            Commission Rate
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                                            <Controller
                                                name='commission_rate_type'
                                                control={controlEdit}
                                                defaultValue='fixed'
                                                render={({ field: { value, onChange } }) => (
                                                    <RadioGroup
                                                        row
                                                        value={value || 'fixed'}
                                                        onChange={(e) => onChange(e.target.value)}
                                                        sx={{ flexShrink: 0 }}
                                                    >
                                                        <FormControlLabel value='fixed' control={<Radio />} label='Fixed' />
                                                        <FormControlLabel value='custom' control={<Radio />} label='Custom' />
                                                    </RadioGroup>
                                                )}
                                            />
                                            <Collapse
                                                in={commissionRateType !== 'custom'}
                                                orientation='horizontal'
                                                timeout={250}
                                                sx={{ flexGrow: 1, minWidth: 0 }}
                                            >
                                                <Box sx={{ minWidth: 220, maxWidth: 320 }}>
                                                    <Controller
                                                        name='commission_rate'
                                                        control={controlEdit}
                                                        render={({ field: { value, onChange } }) => (
                                                            <CustomTextField
                                                                fullWidth
                                                                size='small'
                                                                type='number'
                                                                label='Rate (%)'
                                                                value={value ?? ''}
                                                                onChange={(e) => {
                                                                    const v = e.target.value;
                                                                    if (v === '') {
                                                                        onChange('');
                                                                        return;
                                                                    }
                                                                    const n = parseFloat(v);
                                                                    if (isNaN(n)) return;
                                                                    if (n < 0) onChange(0);
                                                                    else if (n > 100) onChange(100);
                                                                    else onChange(v);
                                                                }}
                                                                inputProps={{ min: 0, max: 100, step: 1 }}
                                                                placeholder='0-100'
                                                            />
                                                        )}
                                                    />
                                                </Box>
                                            </Collapse>
                                        </Box>
                                    </Grid>
                                </>
                            )}
                            {hideAdditionalDistributorFields &&
                                <Grid item xs={12} sm={6} md={6}>
                                    <Controller
                                        name="additionalDistributorVisibility"
                                        control={controlEdit}
                                        render={({ field }) => {

                                            const handleChange = (_, newValue = []) => {
                                                const currentDefaults = (field.value || []).filter(d => d.default_flag === true);
                                                const nonDefaults = newValue.filter(opt => !opt?.default_flag);

                                                const merged = [...currentDefaults, ...nonDefaults];

                                                const unique = merged.filter(
                                                    (v, i, arr) => arr.findIndex(o => o.location_group_id === v.location_group_id) === i
                                                );

                                                field.onChange(unique);
                                            };

                                            const value = field.value || [];

                                            const sortedValue = [...value].sort((a, b) => {
                                                if (a.default_flag === b.default_flag) return 0;
                                                return a.default_flag ? -1 : 1;
                                            });

                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={distributors}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 4 }}
                                                    getOptionLabel={(option) => option?.location_group_name || ''}
                                                    value={sortedValue}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) =>
                                                        option?.location_group_id === value?.location_group_id
                                                    }
                                                    renderTags={(tagValue, getTagProps) =>
                                                        tagValue.map((option, index) => {
                                                            const props = getTagProps({ index });

                                                            return (
                                                                <Chip
                                                                    {...props}
                                                                    label={option.location_group_name}
                                                                    color="default"
                                                                    deleteIcon={option.default_flag ? null : props.deleteIcon}
                                                                    onDelete={
                                                                        option.default_flag
                                                                            ? undefined
                                                                            : props.onDelete
                                                                    }
                                                                    onMouseDown={(e) => e.stopPropagation()}
                                                                    sx={{
                                                                        ...(option.default_flag && {
                                                                            color: '#FFFFFF',
                                                                        })
                                                                    }}
                                                                />
                                                            );
                                                        })
                                                    }
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Additional Distributor Visibility"
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    />


                                </Grid>
                            }
                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name="facilityVisibility"
                                    control={controlEdit}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered.length > 0 ? filtered : []);
                                        };


                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={facilities}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.name || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.id === value?.id
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Facility Visibility"
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>

                                <Controller
                                    name="inRegions"
                                    control={controlEdit}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            const original = getValuesEdit('inRegions');

                                            if (newValue === null) {
                                                field.onChange(null);
                                                return;
                                            }

                                            if (original?.regionID && newValue?.regionID !== original?.regionID) {
                                                toast.error(
                                                    "Please don’t change the region manually. It will automatically reset based on the default location group"
                                                );
                                                return;
                                            }
                                            field.onChange(newValue);
                                        };

                                        const handleInputChange = (event, newInputValue) => {
                                            const selected = getValuesEdit('inRegions');
                                            setInputValue(selected?.region_name || '');
                                        };

                                        useEffect(() => {
                                            const selected = getValuesEdit('inRegions');
                                            setInputValue(selected?.region_name || '');
                                        }, []);

                                        return (
                                            <CustomAutocomplete
                                                options={regionData}
                                                value={field.value ?? null}
                                                onChange={handleChange}
                                                inputValue={inputValue}
                                                onInputChange={handleInputChange}
                                                getOptionLabel={(option) => option?.region_name || ''}
                                                isOptionEqualToValue={(option, value) => option?.regionID === value?.regionID}

                                                filterSelectedOptions
                                                disableClearable={false}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="My region is"
                                                        error={!!errorsEdit.inRegions}
                                                        helperText={
                                                            errorsEdit.inRegions?.message ||
                                                            errorsEdit.inRegions?.region_name?.message
                                                        }
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                            </Grid>
                            <Grid item xs={12} sm={12} md={12}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 2 }}>

                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={
                                                    // accessType === 'default'
                                                    isDefaultGeneralMenuAccessibility && isDefaultMenuAccessibility
                                                }
                                                onChange={() => {
                                                    setAccessType('default')
                                                    setIsDefaultGeneralMenuAccessibility(true)
                                                    setIsDefaultMenuAccessibility(true)
                                                    handleDeleteAccessibility()
                                                }}
                                                icon={<CheckBoxOutlineBlankIcon />}
                                                checkedIcon={<CheckBoxIcon sx={{ color: '#fdb615' }} />}
                                            />
                                        }
                                        label={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                Default
                                                {deleteLoading && <CircularProgress size={16} />}
                                            </Box>
                                        }
                                    />

                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={!isDefaultGeneralMenuAccessibility && !isDefaultMenuAccessibility}
                                                onChange={() => {
                                                    setAccessType('custom')
                                                    setIsDefaultGeneralMenuAccessibility(false)
                                                    setIsDefaultMenuAccessibility(false)
                                                }}
                                                icon={<CheckBoxOutlineBlankIcon />}
                                                checkedIcon={<CheckBoxIcon sx={{ color: '#fdb615' }} />}
                                            />
                                        }
                                        label="Custom"
                                    />

                                </Box>
                            </Grid>
                            {!isDefaultMenuAccessibility && (
                                <Grid item xs={12} sm={6} md={6}>
                                    <Typography>Choose User Accessibility</Typography>

                                    <FormGroup>
                                        {updatedUserRolesData
                                            .sort((a, b) => a.sortID - b.sortID)
                                            .map((section, sectionIndex) => (
                                                <Box key={section.sectionID} sx={{ mb: 2 }} className="cusMenu_option" >

                                                    {(section.menuSection === 'Orders' ||
                                                        section.menuSection === 'Reports' ||
                                                        section.menuSection === 'Other' ||
                                                        section.menuSection === 'Training Portal') && (
                                                            <Typography color="orange" sx={{ mb: 1 }}>
                                                                {section.menuSection}
                                                            </Typography>
                                                        )}

                                                    {section.menu.map((menu, menuIndex) => {

                                                        const isDropdownOpen =
                                                            activeDropdown?.type === "main" &&
                                                            activeDropdown?.sectionIndex === sectionIndex &&
                                                            activeDropdown?.menuIndex === menuIndex

                                                        return (
                                                            <Box key={menu.main_menu_id} sx={{ mb: 1 }}>

                                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

                                                                    <FormControlLabel
                                                                        label={menu.main_menu_name}
                                                                        control={
                                                                            <Checkbox
                                                                                checked={menu.isActive === 1}
                                                                                onChange={() => {
                                                                                    handleChangeUserRoles(sectionIndex, menuIndex, null, "mainMenu")

                                                                                    if (section.sectionID === 10 && menu.main_menu_id === 16) {
                                                                                        const willBeActive = menu.isActive !== 1;
                                                                                        setValueEdit('productCategoryDashboardActive', willBeActive);
                                                                                    }

                                                                                    if (section.sectionID === 11 && menu.main_menu_id === 17) {
                                                                                        const willBeActive = menu.isActive !== 1;
                                                                                        setValueEdit('nationalAccountDashboardActive', willBeActive);

                                                                                        if (!willBeActive) {
                                                                                            setValueEdit('nationalAccountRegions', []);
                                                                                        }
                                                                                    }
                                                                                }}
                                                                            />
                                                                        }
                                                                    />

                                                                    <IconButton
                                                                        disabled={menu.isActive !== 1}

                                                                        onClick={() => {
                                                                            if (menu.isActive !== 1) return

                                                                            fetchRolePermissions(
                                                                                selectedUser?.userID,
                                                                                menu.main_menu_id,
                                                                                0
                                                                            )

                                                                            setActiveDropdown(
                                                                                isDropdownOpen
                                                                                    ? null
                                                                                    : { type: "main", sectionIndex, menuIndex }
                                                                            )
                                                                        }}

                                                                        sx={{
                                                                            color: menu.isActive === 1 ? "orange" : "#bdbdbd",

                                                                            cursor: menu.isActive === 1 ? "pointer" : "not-allowed",

                                                                            '&.Mui-disabled': {
                                                                                color: "#bdbdbd",
                                                                                opacity: 1,
                                                                                cursor: "not-allowed"
                                                                            },

                                                                            '&:hover': {
                                                                                backgroundColor:
                                                                                    menu.isActive === 1
                                                                                        ? "rgba(255,165,0,0.2)"
                                                                                        : "transparent",
                                                                            },
                                                                        }}
                                                                    >
                                                                        <Icon
                                                                            icon={
                                                                                isDropdownOpen
                                                                                    ? "mdi:minus-circle-outline"
                                                                                    : "mdi:plus-circle-outline"
                                                                            }
                                                                            fontSize={18}
                                                                            style={{
                                                                                color: menu.isActive === 1 ? "orange" : "#bdbdbd"
                                                                            }}
                                                                        />
                                                                    </IconButton>
                                                                </Box>



                                                                {menu.menu_items?.length > 0 && (
                                                                    <Box sx={{ pl: 4, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                                        {menu.menu_items.map((item, itemIndex) => {

                                                                            const isItemOpen =
                                                                                activeDropdown?.type === "item" &&
                                                                                activeDropdown?.sectionIndex === sectionIndex &&
                                                                                activeDropdown?.menuIndex === menuIndex &&
                                                                                activeDropdown?.itemIndex === itemIndex

                                                                            return (
                                                                                <Box key={item.menu_item_id}>

                                                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

                                                                                        <FormControlLabel
                                                                                            label={item.menu_item_name}
                                                                                            control={
                                                                                                <Checkbox
                                                                                                    checked={item.isActive === 1}
                                                                                                    onChange={() =>
                                                                                                        handleChangeUserRoles(
                                                                                                            sectionIndex,
                                                                                                            menuIndex,
                                                                                                            itemIndex,
                                                                                                            "menuItem"
                                                                                                        )
                                                                                                    }
                                                                                                />
                                                                                            }
                                                                                        />

                                                                                        <IconButton
                                                                                            disabled={menu.isActive !== 1 || item.isActive !== 1}
                                                                                            onClick={() => {
                                                                                                if (menu.isActive !== 1 || item.isActive !== 1) return

                                                                                                fetchRolePermissions(
                                                                                                    selectedUser?.userID,
                                                                                                    menu.main_menu_id,
                                                                                                    item.menu_item_id || 0
                                                                                                )

                                                                                                setActiveDropdown(
                                                                                                    isItemOpen
                                                                                                        ? null
                                                                                                        : {
                                                                                                            type: "item",
                                                                                                            sectionIndex,
                                                                                                            menuIndex,
                                                                                                            itemIndex
                                                                                                        }
                                                                                                )
                                                                                            }}
                                                                                            sx={{
                                                                                                color:
                                                                                                    menu.isActive === 1 && item.isActive === 1
                                                                                                        ? "orange"
                                                                                                        : "#bdbdbd",

                                                                                                cursor:
                                                                                                    menu.isActive === 1 && item.isActive === 1
                                                                                                        ? "pointer"
                                                                                                        : "not-allowed",

                                                                                                '&.Mui-disabled': {
                                                                                                    color: "#bdbdbd",
                                                                                                    opacity: 1,
                                                                                                    cursor: "not-allowed"
                                                                                                },

                                                                                                '&:hover': {
                                                                                                    backgroundColor:
                                                                                                        menu.isActive === 1 && item.isActive === 1
                                                                                                            ? "rgba(255,165,0,0.2)"
                                                                                                            : "transparent"
                                                                                                }
                                                                                            }}
                                                                                        >
                                                                                            <Icon
                                                                                                icon={
                                                                                                    isItemOpen
                                                                                                        ? "mdi:minus-circle-outline"
                                                                                                        : "mdi:plus-circle-outline"
                                                                                                }
                                                                                                fontSize={18}
                                                                                            />
                                                                                        </IconButton>
                                                                                    </Box>

                                                                                    {isItemOpen && (() => {
                                                                                        const key = getKey(menu.main_menu_id, item.menu_item_id)

                                                                                        return (
                                                                                            <Box sx={{ pl: 4, mt: 1 }}>
                                                                                                <Autocomplete
                                                                                                    multiple
                                                                                                    options={permissionsOptions[key] || []}
                                                                                                    loading={loadingPermissions[key]}
                                                                                                    disableCloseOnSelect
                                                                                                    renderTags={(value, getTagProps) =>
                                                                                                        value.map((option, index) => {
                                                                                                            const tagProps = getTagProps({ index });

                                                                                                            return (
                                                                                                                <Chip
                                                                                                                    {...tagProps}
                                                                                                                    label={option.pageName || option.label}

                                                                                                                    onDelete={() => {
                                                                                                                        tagProps.onDelete(event);
                                                                                                                        saveRolePermissions(selectedUser?.userID, permissionsOptions);
                                                                                                                    }}
                                                                                                                />
                                                                                                            );
                                                                                                        })
                                                                                                    }
                                                                                                    getOptionLabel={(o) => o.pageName || ""}

                                                                                                    value={(permissionsOptions[key] || []).filter(item => item.isActive === 1)}

                                                                                                    onChange={(_, selectedOptions) => {
                                                                                                        setPermissionsOptions(prev => {
                                                                                                            const updated = (prev[key] || []).map(item => ({
                                                                                                                ...item,
                                                                                                                isActive: selectedOptions.some(sel => sel.widgetID === item.widgetID) ? 1 : 0
                                                                                                            }))

                                                                                                            return {
                                                                                                                ...prev,
                                                                                                                [key]: updated
                                                                                                            }
                                                                                                        })

                                                                                                        isPermissionChangedRef.current = true
                                                                                                    }}

                                                                                                    // onClose={() => {
                                                                                                    //     if (!isPermissionChangedRef.current) return

                                                                                                    //     saveRolePermissions(selectedUser?.userID, permissionsOptions)

                                                                                                    //     isPermissionChangedRef.current = false
                                                                                                    // }}
                                                                                                    onClose={() => {
                                                                                                        if (!isPermissionChangedRef.current) return

                                                                                                        saveRolePermissions(selectedUser?.userID, {
                                                                                                            [key]: permissionsOptions[key] || []
                                                                                                        })

                                                                                                        isPermissionChangedRef.current = false
                                                                                                    }}

                                                                                                    isOptionEqualToValue={(o, v) => o.widgetID === v.widgetID}

                                                                                                    renderOption={(props, option, { selected }) => {
                                                                                                        const { key: optionKey, ...optionProps } = props

                                                                                                        return (
                                                                                                            <li key={optionKey} {...optionProps}
                                                                                                                className={`custom-option ${selected ? 'selected' : ''}`}
                                                                                                            >
                                                                                                                {selected ? (
                                                                                                                    <CheckBoxIcon fontSize="small" style={{ marginRight: 8 }} />
                                                                                                                ) : (
                                                                                                                    <CheckBoxOutlineBlankIcon fontSize="small" style={{ marginRight: 8 }} />
                                                                                                                )}
                                                                                                                {option.pageName || "-"}
                                                                                                            </li>
                                                                                                        )
                                                                                                    }}

                                                                                                    renderInput={(params) => (
                                                                                                        <TextField
                                                                                                            {...params}
                                                                                                            placeholder="Select"
                                                                                                            InputProps={{
                                                                                                                ...params.InputProps,
                                                                                                                endAdornment: (
                                                                                                                    <>
                                                                                                                        {loadingPermissions[key] ? (
                                                                                                                            <CircularProgress color="inherit" size={20} sx={{ mr: 1 }} />
                                                                                                                        ) : null}
                                                                                                                        {params.InputProps.endAdornment}
                                                                                                                    </>
                                                                                                                )
                                                                                                            }}
                                                                                                        />
                                                                                                    )}
                                                                                                />
                                                                                            </Box>
                                                                                        )
                                                                                    })()}
                                                                                </Box>
                                                                            )
                                                                        })}
                                                                    </Box>
                                                                )}

                                                                {isDropdownOpen && (() => {
                                                                    const key = getKey(menu.main_menu_id, 0)

                                                                    return (
                                                                        <Box sx={{ pl: 4, mt: 1 }}>
                                                                            <Autocomplete
                                                                                multiple
                                                                                options={permissionsOptions[key] || []}
                                                                                loading={loadingPermissions[key]}
                                                                                disableCloseOnSelect
                                                                                renderTags={(value, getTagProps) =>
                                                                                    value.map((option, index) => {
                                                                                        const tagProps = getTagProps({ index });

                                                                                        return (
                                                                                            <Chip
                                                                                                {...tagProps}
                                                                                                label={option.pageName || option.label}

                                                                                                onDelete={() => {
                                                                                                    tagProps.onDelete(event);
                                                                                                    saveRolePermissions(selectedUser?.userID, permissionsOptions);
                                                                                                }}
                                                                                            />
                                                                                        );
                                                                                    })
                                                                                }
                                                                                getOptionLabel={(o) => o.pageName || ""}

                                                                                value={
                                                                                    (permissionsOptions[key] || []).filter(item => item.isActive === 1)
                                                                                }

                                                                                onChange={(_, selectedOptions) => {
                                                                                    setPermissionsOptions(prev => {
                                                                                        const updated = (prev[key] || []).map(item => ({
                                                                                            ...item,
                                                                                            isActive: selectedOptions.some(sel => sel.widgetID === item.widgetID) ? 1 : 0
                                                                                        }))

                                                                                        return {
                                                                                            ...prev,
                                                                                            [key]: updated
                                                                                        }
                                                                                    })

                                                                                    isPermissionChangedRef.current = true
                                                                                }}

                                                                                // onClose={() => {
                                                                                //     if (!isPermissionChangedRef.current) return

                                                                                //     saveRolePermissions(selectedUser?.userID, permissionsOptions)

                                                                                //     isPermissionChangedRef.current = false
                                                                                // }}
                                                                                onClose={() => {
                                                                                    if (!isPermissionChangedRef.current) return

                                                                                    saveRolePermissions(selectedUser?.userID, {
                                                                                        [key]: permissionsOptions[key] || []
                                                                                    })

                                                                                    isPermissionChangedRef.current = false
                                                                                }}

                                                                                isOptionEqualToValue={(o, v) => o.widgetID === v.widgetID}

                                                                                renderOption={(props, option, { selected }) => (
                                                                                    <li {...props} className={`custom-option ${selected ? 'selected' : ''}`} >
                                                                                        {selected ? (
                                                                                            <CheckBoxIcon fontSize="small" style={{ marginRight: 8 }} />
                                                                                        ) : (
                                                                                            <CheckBoxOutlineBlankIcon fontSize="small" style={{ marginRight: 8 }} />
                                                                                        )}
                                                                                        {option.pageName}
                                                                                    </li>
                                                                                )}

                                                                                renderInput={(params) => (
                                                                                    <TextField
                                                                                        {...params}
                                                                                        placeholder="Select"
                                                                                        InputProps={{
                                                                                            ...params.InputProps,
                                                                                            endAdornment: (
                                                                                                <>
                                                                                                    {loadingPermissions[key] ? (
                                                                                                        <CircularProgress color="inherit" size={20} sx={{ mr: 1 }} />
                                                                                                    ) : null}
                                                                                                    {params.InputProps.endAdornment}
                                                                                                </>
                                                                                            )
                                                                                        }}
                                                                                    />
                                                                                )}
                                                                            />
                                                                        </Box>
                                                                    )
                                                                })()}
                                                                {section.sectionID === 11 &&
                                                                    menu.main_menu_id === 17 &&
                                                                    menu.isActive === 1 && (
                                                                        <Grid sx={{ pl: 4, mt: 1 }}>
                                                                            <Controller
                                                                                name="nationalAccountRegions"
                                                                                control={controlEdit}
                                                                                render={({ field }) => (
                                                                                    <CustomAutocomplete
                                                                                        multiple
                                                                                        options={nationalAccounts}
                                                                                        value={field.value ?? []}
                                                                                        onChange={(_, val) => field.onChange(val)}
                                                                                        getOptionLabel={(option) => option?.region_name || ''}
                                                                                        disableCloseOnSelect
                                                                                        renderInput={(params) => (
                                                                                            <CustomTextField
                                                                                                {...params}
                                                                                                label="National Account Regions"
                                                                                                error={!!errorsEdit.nationalAccountRegions}
                                                                                                helperText={errorsEdit.nationalAccountRegions?.message}
                                                                                            />
                                                                                        )}
                                                                                    />
                                                                                )}
                                                                            />
                                                                        </Grid>
                                                                    )}
                                                                {section.sectionID === 10 &&
                                                                    menu.main_menu_id === 16 &&
                                                                    menu.isActive === 1 && (
                                                                        <Grid sx={{ pl: 4, mt: 1 }}>
                                                                            <Controller
                                                                                name="productCategories"
                                                                                control={controlEdit}
                                                                                render={({ field }) => (
                                                                                    <CustomAutocomplete
                                                                                        multiple
                                                                                        options={productCategories}
                                                                                        value={field.value ?? []}
                                                                                        onChange={(_, val) => field.onChange(val)}
                                                                                        getOptionLabel={(option) => option || ''}
                                                                                        disableCloseOnSelect
                                                                                        renderInput={(params) => (
                                                                                            <CustomTextField
                                                                                                {...params}
                                                                                                label="Product Categories"
                                                                                                error={!!errorsEdit.productCategories}
                                                                                                helperText={errorsEdit.productCategories?.message}
                                                                                            />
                                                                                        )}
                                                                                    />
                                                                                )}
                                                                            />
                                                                        </Grid>
                                                                    )}
                                                            </Box>
                                                        )
                                                    })}
                                                </Box>
                                            ))}
                                    </FormGroup>
                                </Grid>
                            )}
                            {!isDefaultGeneralMenuAccessibility && (
                                <Grid item xs={12} sm={6} md={6}>
                                    <Typography>
                                        Choose General Admin Settings
                                    </Typography>
                                    <FormGroup>
                                        {generalSettingsModule.map(({ id, name }) => (
                                            <FormControlLabel
                                                key={id}
                                                control={
                                                    <Controller
                                                        name="general_menu_accessibility"
                                                        control={controlEdit}
                                                        defaultValue={[]}
                                                        render={({ field }) => (
                                                            <Checkbox
                                                                checked={field.value?.includes(id)}
                                                                onChange={(e) => {
                                                                    const isChecked = e.target.checked;

                                                                    const newValue = isChecked
                                                                        ? [...field.value, id]
                                                                        : field.value.filter((val) => val !== id);

                                                                    field.onChange(newValue);
                                                                }}
                                                                sx={{
                                                                    '& .MuiSvgIcon-root': { color: 'black' },
                                                                    '& svg': { height: 20, width: 20 },
                                                                }}
                                                            />
                                                        )}
                                                    />
                                                }
                                                label={name}
                                            />
                                        ))}
                                    </FormGroup>
                                </Grid>
                            )}
                        </Grid>

                        <Box
                            display="flex"
                            justifyContent="space-between"
                            alignItems="center"
                            mb={2} className="general-title" sx={{ mt: 5 }}
                        >
                            <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                                Activity Log
                            </Typography>
                        </Box>

                        <Box className="cus-tabel-data cus-fus-table" sx={{ mb: 3, }}>
                            <MaterialReactTable
                                columns={activityLogColumns}
                                data={paginatedData || []}
                                enableSorting
                                enableMultiSort={false}
                                initialState={{ showGlobalFilter: true }}
                                enablePagination={false}
                                manualPagination
                                enableGlobalFilter
                                enableToolbarInternalActions
                                enableColumnActions={false}
                                enableDensityToggle={false}
                                enableFullScreenToggle={false}
                                enableColumnFilters={false}
                                onGlobalFilterChange={setGlobalFilter}
                                onPaginationChange={setPagination}
                                state={{
                                    pagination,
                                    globalFilter,
                                    sorting,
                                }}
                                onSortingChange={setSorting}
                                rowCount={filteredActivityData.length}
                                positionGlobalFilter="left"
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
                                    const totalRecords = filteredActivityData.length;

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
                                                    count={filteredActivityData.length}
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
                        <Box>

                            <Button variant='contained' onClick={handleDownloadUserActivity} > Download Activity Log
                            </Button>
                        </Box>


                    </DialogContent>
                    <DialogActions sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                        <Grid container spacing={5} sx={{
                            alignItems: 'center'
                        }}>
                            <Grid item xs={12} md={4}>
                                <Typography variant='div' sx={{ pb: 2, fontWeight: '600', fontSize: '14px' }}>
                                    Date Registered : {registeredDate ? format(new Date(registeredDate), 'MM/dd/yyyy') : '-'}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Typography variant='div' sx={{ pb: 2, fontWeight: '600', fontSize: '14px' }}>
                                    {/* Last Login : Mar 10, 2025, 10:43 PM {lastLoginActivity ? format(new Date(lastLoginActivity), 'MM/dd/yyyy ') : ''} */}
                                    Last Login : {lastLoginActivity ? format(new Date(lastLoginActivity), 'MM/dd/yyyy ') : '-'}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4} sx={{ textAlign: 'end' }} >
                                <Button variant='contained' type='submit' disabled={editLoading || deleteLoading}> {editLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Save'}</Button>
                            </Grid>
                        </Grid>
                    </DialogActions>
                </form>

            </Dialog >

            {/* ACCOUNT APPROVAL */}
            <Dialog Dialog
                className="lg-modal-popup"
                open={openAccountApproval}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseAccountApproval();
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }
                }
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57 ", }}>
                    <Typography variant='h6' component='span' color="white">
                        Account Approval
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseAccountApproval}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <Typography variant='div' sx={{ fontSize: 16, pt: 3, pb: 5, display: 'block' }}>
                            Would you like to approve this account?
                        </Typography>

                        <Grid container spacing={5}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='first_name'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (

                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='First Name'
                                            value={value}
                                            onChange={onChange}
                                            error={Boolean(errors.first_name)}
                                            helperText={errors.first_name?.message}
                                            sx={{ mb: 4 }}
                                        />
                                    )}
                                />


                            </Grid>



                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='last_name'
                                    control={control}
                                    rules={{ required: 'Last Name is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='Last Name'
                                            {...field}
                                            error={Boolean(errors.last_name)}
                                            helperText={errors.last_name?.message}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="email"
                                    control={control}
                                    defaultValue=""
                                    rules={{ required: 'Email is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label="Email"
                                            {...field}
                                            disabled
                                            error={Boolean(errors.email)}
                                            helperText={errors.email?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                {/* <Controller
                                    name='phone'
                                    control={control}
                                    rules={{ required: 'Phone Number is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='Phone Number'
                                            {...field}
                                            error={Boolean(errors.phone)}
                                            helperText={errors.phone?.message}
                                        />
                                    )}
                                /> */}
                                <Controller
                                    name="phone"
                                    control={control}
                                    rules={{ required: 'Phone Number is required' }}
                                    render={({ field }) => {
                                        let safeValue = field.value || '+1'

                                        if (safeValue && !safeValue.startsWith('+1')) {
                                            const digits = safeValue.replace(/\D/g, '').slice(-10)
                                            safeValue = `+1${digits}`
                                        }

                                        const handlePhoneChange = (value) => {
                                            let digits = value.replace(/\D/g, '')

                                            if (digits.startsWith('1')) {
                                                digits = digits.slice(1)
                                            }

                                            digits = digits.slice(0, 10)

                                            field.onChange(`+1${digits}`)
                                        }

                                        return (
                                            <>
                                                <PhoneInput
                                                    country="us"
                                                    onlyCountries={['us']}
                                                    disableDropdown
                                                    countryCodeEditable={false}
                                                    value={safeValue}
                                                    onChange={handlePhoneChange}
                                                    inputProps={{
                                                        name: field.name,
                                                        autoComplete: 'off'
                                                    }}
                                                    specialLabel="Phone Number"
                                                />

                                                {errors.phone && (
                                                    <Typography variant="caption" color="error">
                                                        {errors.phone.message}
                                                    </Typography>
                                                )}
                                            </>
                                        )
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='primary_address'
                                    control={control}
                                    rules={{ required: 'Primary Address is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='Primary Address'
                                            {...field}
                                            error={Boolean(errors.primary_address)}
                                            helperText={errors.primary_address?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='primary_city'
                                    control={control}
                                    rules={{ required: 'City is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='City'
                                            {...field}
                                            error={Boolean(errors.primary_city)}
                                            helperText={errors.primary_city?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='primary_state'
                                    control={control}
                                    rules={{ required: 'State is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='State'
                                            {...field}
                                            error={Boolean(errors.primary_state)}
                                            helperText={errors.primary_state?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='primary_zip'
                                    control={control}
                                    rules={{ required: 'Zip is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='Zip'
                                            {...field}
                                            error={Boolean(errors.primary_zip)}
                                            helperText={errors.primary_zip?.message}
                                            inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                const numericValue = value.replace(/\D/g, '');
                                                field.onChange(numericValue);
                                            }}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>

                                <Controller
                                    name="roles"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue ?? null);
                                        };

                                        const value = field.value || null;

                                        return (
                                            <CustomAutocomplete
                                                options={visibilityRoleData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.roleName || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.roleID === value?.roleID
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Roles"
                                                        error={!!errors.roles}
                                                        helperText={errors.roles?.message || errors.roles?.roleName?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                            </Grid>

                            {hideFacilityFields &&
                                (
                                    <>
                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityName'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Facility Name"
                                                        {...field}
                                                        error={Boolean(errors.facilityName)}
                                                        helperText={errors.facilityName?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityPhone'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Facility Phone #"
                                                        {...field}
                                                        error={Boolean(errors.facilityPhone)}
                                                        helperText={errors.facilityPhone?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityStreet'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Street"
                                                        {...field}
                                                        error={Boolean(errors.facilityStreet)}
                                                        helperText={errors.facilityStreet?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={6}>
                                            <Controller
                                                name='facilityCity'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="City"
                                                        {...field}
                                                        error={Boolean(errors.facilityCity)}
                                                        helperText={errors.facilityCity?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityState'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="State"
                                                        {...field}
                                                        error={Boolean(errors.facilityState)}
                                                        helperText={errors.facilityState?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityZip'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Zip"
                                                        {...field}
                                                        error={Boolean(errors.facilityZip)}
                                                        helperText={errors.facilityZip?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                        <Grid item xs={12} sm={6} md={4}>
                                            <Controller
                                                name='facilityCountry'
                                                control={control}
                                                render={({ field }) => (
                                                    <CustomTextField
                                                        fullWidth
                                                        label="Country"
                                                        {...field}
                                                        error={Boolean(errors.facilityZip)}
                                                        helperText={errors.facilityZip?.message}
                                                    />
                                                )}
                                            />

                                        </Grid>
                                    </>
                                )
                            }

                            {(hideSalesRepFields || hideDistributorFields || hideOfficeAdmFields) && (
                                <>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Controller
                                            name='distributor'
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field: { value, onChange, onBlur } }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label='Distributor (Legal Name or DBA)'
                                                    value={value}
                                                    onChange={onChange}
                                                    error={Boolean(errors.distributor)}
                                                    {...(errors.distributor && { helperText: errors.distributor.message })}
                                                />
                                            )}
                                        />
                                    </Grid>

                                    {(hideSalesRepFields || hideDistributorFields) && (
                                        <>
                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='shipping_address'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Shipping Address'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.shipping_address)}
                                                            {...(errors.shipping_address && { helperText: errors.shipping_address.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='shipping_city'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Shipping City'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.shipping_city)}
                                                            {...(errors.shipping_city && { helperText: errors.shipping_city.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='shipping_state'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Shipping State'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.shipping_state)}
                                                            {...(errors.shipping_state && { helperText: errors.shipping_state.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='shipping_zip'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Shipping Zip'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.shipping_zip)}
                                                            {...(errors.shipping_zip && { helperText: errors.shipping_zip.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='primary_distribution_service_area'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Primary Distribution Service Area'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.primary_distribution_service_area)}
                                                            {...(errors.primary_distribution_service_area && { helperText: errors.primary_distribution_service_area.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='secondary_distribution_service_area'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Secondary Distribution Service Area'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.secondary_distribution_service_area)}
                                                            {...(errors.secondary_distribution_service_area && { helperText: errors.secondary_distribution_service_area.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='primary_surgeons'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Primary Surgeons You Currently Service'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.primary_surgeons)}
                                                            {...(errors.primary_surgeons && { helperText: errors.primary_surgeons.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='prospective_surgeons'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            label='Prospective Surgeons To Service'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.prospective_surgeons)}
                                                            {...(errors.prospective_surgeons && { helperText: errors.prospective_surgeons.message })}
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                        </>
                                    )}
                                    {hideDistributorFields && (
                                        <>
                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='ein'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            autoFocus
                                                            label='EIN (#) -or- SSN (#)'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.ein)}
                                                            helperText={errors.ein?.message}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Controller
                                                    name='jobTitle'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field: { value, onChange, onBlur } }) => (
                                                        <CustomTextField
                                                            fullWidth
                                                            autoFocus
                                                            label='Job Title'
                                                            value={value}
                                                            onChange={onChange}
                                                            error={Boolean(errors.jobTitle)}
                                                            helperText={errors.jobTitle?.message}
                                                        />
                                                    )}
                                                />
                                            </Grid>

                                            <Grid item xs={12} sm={6} md={4}>
                                                <Box className="pdf-file" sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <label>W9</label>
                                                    <Box className="pdf-field">
                                                        {userApprovalData?.w9_pdf ? (
                                                            <Link href={userApprovalData?.w9_pdf} target="_blank" rel="noopener noreferrer" id="aprv_w9">
                                                                {userApprovalData?.w9_pdf.split('/').pop()}
                                                            </Link>
                                                        ) : (
                                                            <Typography variant="body2" color="text.secondary">No W9 uploaded</Typography>
                                                        )}
                                                    </Box>
                                                </Box>
                                            </Grid>
                                        </>
                                    )}
                                </>
                            )}


                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='registered_date'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Date Registered'
                                            value={value ? format(new Date(value), 'MM/dd/yyyy') : ''}
                                            onChange={onChange}
                                            error={Boolean(errors.dateRegistered)}
                                            helperText={errors.dateRegistered?.message}
                                            disabled
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='talentLMS_password'
                                    control={control}
                                    rules={{ required: 'TalentLMS Password is required' }}
                                    render={({ field }) => (
                                        <CustomTextField
                                            fullWidth
                                            label='TalentLMS Password'
                                            {...field}
                                            error={Boolean(errors.talentLMS_password)}
                                            helperText={errors.talentLMS_password?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name="inRegions"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue ?? null);
                                        };

                                        const value = field.value ?? null;

                                        return (
                                            <CustomAutocomplete
                                                options={regionData}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.region_name || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.regionID === value.regionID}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="In Region"
                                                        error={!!errors.inRegions}
                                                        helperText={errors.inRegions?.region_name?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />

                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='invited_by'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Invited By'
                                            value={value}
                                            onChange={onChange}
                                            error={Boolean(errors.invitedBy)}
                                            helperText={errors.invitedBy?.message}
                                            disabled
                                        />
                                    )}
                                />
                            </Grid>

                        </Grid>

                    </DialogContent>
                    <DialogActions className="cus-secondary-greenbtn" sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                        <DialogActions
                            className="cus-secondary-greenbtn"
                            sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}
                        >
                            <Button
                                variant='contained'
                                color='warning'
                                type='submit'
                                onClick={() => setApprovalStatus('Yes')}
                            >
                                Approval
                            </Button>

                            <Button
                                onClick={() => {
                                    setApprovalStatus('No');
                                    handleSubmit(onSubmit)();
                                }}
                                variant='outlined'
                            >
                                Reject
                            </Button>
                        </DialogActions>
                    </DialogActions >
                </form>
            </Dialog >


            {/* EXPORT ALL USERS */}
            <Dialog
                open={openExportUser}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseExportUser();
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }
                }
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                        Export All Users
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseExportUser}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to export all users ?
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 4 }}>
                    <Button onClick={handleClickCloseExportUser} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={() => {
                        handleExportUsersToCSV()
                        handleClickCloseExportUser()
                    }}>Yes</Button>
                </DialogActions >
            </Dialog >

            {/* SHIPPING ADDRESS  */}
            <Dialog
                open={openShippingAddress}
                onClose={(event, reason) => {
                    if (
                        reason === 'backdropClick' ||
                        reason === 'escapeKeyDown'
                    ) {
                        return;
                    }
                    handleClickCloseShippingAddress();
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
                    <Typography variant='h6' component='span' >
                        Shipping Address
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseShippingAddress}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitShippingAddress(onSubmitShippingAdress)}>

                    <DialogContent>
                        <Grid container spacing={5}>
                            <Grid item xs={12}>
                                <Controller
                                    name="shipping_address"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Primary Address"
                                            placeholder="Office Address"
                                            error={!!errorsShippingAddress.shipping_address}
                                            helperText={errorsShippingAddress.shipping_address?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_city"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="City"
                                            error={!!errorsShippingAddress.shipping_city}
                                            helperText={errorsShippingAddress.shipping_city?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_state"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="State"
                                            error={!!errorsShippingAddress.shipping_state}
                                            helperText={errorsShippingAddress.shipping_state?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_zip"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Zip"
                                            error={!!errorsShippingAddress.shipping_zip}
                                            helperText={errorsShippingAddress.shipping_zip?.message}
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                        <Button
                            variant="contained"
                            type='submit'
                        >
                            Use This Address
                        </Button>
                    </DialogActions >
                </form>
            </Dialog >
        </>
    )
}

export default Users
