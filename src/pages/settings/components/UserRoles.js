// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    Checkbox,
    FormGroup,
    FormControlLabel,
    RadioGroup,
    Radio,
    FormControl,
    FormLabel,
    Tab,
    CardHeader,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem
} from '@mui/material'

import * as source from 'src/views/forms/form-elements/autocomplete/AutocompleteSourceCode'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import { userRoles } from 'src/hooks/settings/userRole'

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


const schema = yup.object().shape({
    role: yup.string().required('Role is required'),
    description: yup.string().required('Description is required'),
})


const UserRoles = () => {

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'id',
            headerName: '#Id',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.roleID}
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
            field: 'role_name',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.roleName}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'roleDescription',
            headerName: 'Description',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.roleDescription}
                </Typography>
            )
        },
        {
            flex: 0.125,
            field: 'actions',
            minWidth: 200,
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <IconButton
                        onClick={() => handleClickEditOpen(params.row)}
                        sx={{
                            color: 'orange',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 165, 0, 0.2)',
                            },
                        }}
                    >
                        <Icon icon='mdi:square-edit-outline' width={20} height={20} />
                    </IconButton>
                    {/* <IconButton onClick={handleDeleteRole} sx={{
                        color: 'red', '&:hover': {
                            backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        },
                    }}>
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton> */}
                </Box>
            )
        },

    ]


    const roles = userRoles()

    const { setLoading } = useSpinner()

    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openEditRole, setOpenEditRole] = useState(false)
    const [deleteRole, setDeleteRole] = useState(false)
    const [updatedUserRolesData, setUpdatedUserRolesData] = useState([])
    const [selectedRole, setSelectedRole] = useState(null);


    // const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => {
        setFormData({
            accessibility: {}
        })
        reset()
        setOpenAddRole(false)
    }

    const handleDeleteRole = async () => setDeleteRole(true)

    const handleClickEditOpen = async (roleData) => {
        setSelectedRole(roleData);

        reset({
            role: roleData.roleName,
            description: roleData.roleDescription,
        });

        const res = await roles.getRoleMenuDetails(roleData?.roleID)
        if (res.messageCode === 200) {
            setUpdatedUserRolesData(res?.data?.role_menu)
        }
        setOpenEditRole(true);
    };

    const handleEditClose = () => {
        // reset();
        setOpenEditRole(false);
    };
    const handleCloseDeleteRole = () => setDeleteRole(false)

    const [formData, setFormData] = useState({
        accessibility: {}
    });


    useEffect(() => {
        roles.fetchRoleMenu()
        roles.fetchRoles()
    }, [])

    useEffect(() => {
        setLoading(roles.loading);
    }, [roles.loading, setLoading]);


    const userRolesData = roles?.roles?.data || []
    const userRoleTableData = roles?.roleMenu?.data || []


    const {
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            role: '',
            description: ''
        }
    })

    const handleAddRoleClickOpen = () => {
        const prefilledData = userRolesData.map(section => ({
            ...section,
            menu: section.menu.map(mainMenu => ({
                ...mainMenu,
                isActive: mainMenu.isActive ?? 0,
                menu_items: mainMenu.menu_items.map(menuItem => ({
                    ...menuItem,
                    isActive: menuItem.isActive ?? 0
                }))
            }))
        }));

        setUpdatedUserRolesData(prefilledData);
        setOpenAddRole(true);
    };


    useEffect(() => {
        if (!openAddRole) {
            reset({
                role: '',
                description: ''
            });
        }
    }, [openAddRole, reset]);


    useEffect(() => {
        if (!openEditRole) {
            reset({
                role: '',
                description: ''
            });
        }
    }, [openEditRole, reset]);


    const handleChange = (sectionIndex, menuIndex, menuItemIndex, type) => {
        setUpdatedUserRolesData(prevData => {
            const updatedData = [...prevData];

            if (type === "mainMenu") {
                updatedData[sectionIndex].menu[menuIndex].isActive = updatedData[sectionIndex].menu[menuIndex].isActive ? 0 : 1;
            } else if (type === "menuItem") {
                updatedData[sectionIndex].menu[menuIndex].menu_items[menuItemIndex].isActive =
                    updatedData[sectionIndex].menu[menuIndex].menu_items[menuItemIndex].isActive ? 0 : 1;
            }

            return updatedData;
        });
    };


    const onSubmit = async ({ role, description }) => {
        const payload = {
            roleName: role,
            description,
            accessibility: updatedUserRolesData
        }

        const res = await roles.saveRole(payload)
        if (res.messageCode === 200) {
            handleCloseAddRole()
        }
    }

    const onSubmitEditRole = async ({ role, description }) => {
        const payload = {
            roleID: selectedRole.roleID,
            roleName: role,
            description,
            accessibility: updatedUserRolesData
        }

        const res = await roles.updateRole(payload)
        if (res.messageCode === 200) {
            setOpenEditRole(false);
            setSelectedRole(null);

            setTimeout(() => {
                reset();
            }, 300);
        }
    }

    const handleSearch = (value) => {
        setSearchText(value)

        if (value === '') {
            setFilteredData([])
            return
        }

        const lowercasedValue = value.toLowerCase()

        const filtered = userRoleTableData.filter((item) => {
            return (
                (item.roleName && item.roleName.toLowerCase().includes(lowercasedValue))
            )
        })

        setFilteredData(filtered)
    }


    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage User Roles
                        </Typography>

                        <Button variant='contained'
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add
                        </Button>
                    </Box>

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={paginationModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : userRoleTableData?.length
                                        }
                                    />
                                ),
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            height: '100%',
                                            color: 'text.secondary',
                                            p: 2
                                        }}
                                    >
                                        <Typography className='no-data-table'>
                                            {searchText ? 'No matching records found.' : 'No data available'}
                                        </Typography>
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={searchText ? filteredData : userRoleTableData}
                            getRowId={row => row.roleID}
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
                </CardContent>
            </Card>



            {/* ADD USER ROLE MODAL */}
            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible', } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent
                        sx={{
                            maxHeight: '70vh',
                            overflowY: 'auto',
                        }}>
                        <Controller
                            name="role"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Role"
                                    error={Boolean(errors.role)}
                                    helperText={errors.role?.message}
                                    sx={{ mb: 4 }}
                                />
                            )}
                        />

                        <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Description"
                                    error={Boolean(errors.description)}
                                    helperText={errors.description?.message}
                                    sx={{ mb: 4 }}
                                />
                            )}
                        />
                        <Typography>
                            Choose User Accessibility
                        </Typography>


                        <FormGroup>

                            {updatedUserRolesData.sort((a, b) => a.sortID - b.sortID).map((section, sectionIndex) => (
                                <Box key={section.sectionID} sx={{ mb: 2 }}>
                                    {(section.menuSection === 'Orders' || section.menuSection === 'Reports' || section.menuSection === 'Other' || section.menuSection === 'Training Portal') && (
                                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                            {section.menuSection}
                                        </Typography>
                                    )}

                                    <FormGroup>
                                        {section.menu
                                            .filter(mainMenu => mainMenu.main_menu_name !== 'Submissions' && mainMenu.main_menu_name !== 'Documentation')
                                            .map((menu, menuIndex) => (
                                                <Box key={menu.main_menu_id}>
                                                    <FormControlLabel
                                                        label={menu.main_menu_name}
                                                        control={
                                                            <Checkbox
                                                                checked={menu.isActive === 1}
                                                                onChange={() => handleChange(sectionIndex, menuIndex, null, "mainMenu")}
                                                                sx={{
                                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                    '& svg': { height: 20, width: 20 }
                                                                }}
                                                            />
                                                        }
                                                    />

                                                    {menu.menu_items.length > 0 && (
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                                            {menu.menu_items.map((item, itemIndex) => (
                                                                <FormControlLabel
                                                                    key={item.menu_item_id}
                                                                    label={item.menu_item_name}
                                                                    control={
                                                                        <Checkbox
                                                                            checked={item.isActive === 1}
                                                                            onChange={() => handleChange(sectionIndex, menuIndex, itemIndex, "menuItem")}
                                                                            sx={{
                                                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                                '& svg': { height: 20, width: 20 }
                                                                            }}
                                                                        />
                                                                    }
                                                                />
                                                            ))}
                                                        </Box>
                                                    )}
                                                </Box>
                                            ))}
                                    </FormGroup>
                                </Box>
                            ))}


                        </FormGroup>

                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >




            {/* EDIT ROLE MODAL */}
            <Dialog
                open={openEditRole}
                onClose={handleEditClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleEditClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmit(onSubmitEditRole)} noValidate>
                    <DialogContent
                        sx={{
                            maxHeight: '70vh',
                            overflowY: 'auto',
                        }}>
                        <Controller
                            name="role"
                            control={control}
                            defaultValue={selectedRole?.roleName || ''}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Role"
                                    error={Boolean(errors.role)}
                                    helperText={errors.role?.message}
                                    sx={{ mb: 4 }}
                                />
                            )}
                        />

                        {/* Description Field */}
                        <Controller
                            name="description"
                            control={control}
                            defaultValue={selectedRole?.description || ''}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Description"
                                    error={Boolean(errors.description)}
                                    helperText={errors.description?.message}
                                    sx={{ mb: 4 }}
                                />
                            )}
                        />

                        <Typography>
                            Choose User Accessibility
                        </Typography>

                        <FormGroup>
                            {updatedUserRolesData.sort((a, b) => a.sortID - b.sortID).map((section, sectionIndex) => (
                                <Box key={section.sectionID} sx={{ mb: 2 }}>
                                    {(section.menuSection === 'Orders' || section.menuSection === 'Reports' || section.menuSection === 'Other' || section.menuSection === 'Training Portal') && (
                                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                            {section.menuSection}
                                        </Typography>
                                    )}

                                    <FormGroup>
                                        {section.menu
                                            .filter(mainMenu => mainMenu.main_menu_name !== 'Submissions' && mainMenu.main_menu_name !== 'Documentation')
                                            .map((menu, menuIndex) => (
                                                <Box key={menu.main_menu_id}>
                                                    <FormControlLabel
                                                        label={menu.main_menu_name}
                                                        control={
                                                            <Checkbox
                                                                checked={menu.isActive === 1}
                                                                onChange={() => handleChange(sectionIndex, menuIndex, null, "mainMenu")}
                                                                sx={{
                                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                    '& svg': { height: 20, width: 20 }
                                                                }}
                                                            />
                                                        }
                                                    />

                                                    {menu.menu_items.length > 0 && (
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                                            {menu.menu_items.map((item, itemIndex) => (
                                                                <FormControlLabel
                                                                    key={item.menu_item_id}
                                                                    label={item.menu_item_name}
                                                                    control={
                                                                        <Checkbox
                                                                            checked={item.isActive === 1}
                                                                            onChange={() => handleChange(sectionIndex, menuIndex, itemIndex, "menuItem")}
                                                                            sx={{
                                                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                                '& svg': { height: 20, width: 20 }
                                                                            }}
                                                                        />
                                                                    }
                                                                />
                                                            ))}
                                                        </Box>
                                                    )}
                                                </Box>
                                            ))}
                                    </FormGroup>
                                </Box>
                            ))}
                        </FormGroup>

                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleEditClose} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >



            {/*  DELETE ROLE MODAL */}
            <Dialog
                open={deleteRole}
                onClose={handleCloseDeleteRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseDeleteRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>
                        Are you sure to delete this role?
                    </Typography>

                </DialogContent>
                <DialogActions >
                    <Button onClick={handleCloseDeleteRole} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >No</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseDeleteRole} >
                        Yes
                    </Button>
                </DialogActions >
            </Dialog >
        </>
    )
}

export default UserRoles
