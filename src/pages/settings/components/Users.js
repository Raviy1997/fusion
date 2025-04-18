// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu,
    ListItemIcon,
    ListItemText,
    Divider,
    Paper,
    FormGroup,
    Checkbox,
    FormControlLabel
} from '@mui/material'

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

// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'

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



const Users = () => {
    const columns = [
        {
            flex: 0.275,
            field: 'email',
            headerName: 'Email',
            minWidth: '200px',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'first_name',
            headerName: 'First Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'last_name',
            headerName: 'Last Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'role',
            headerName: 'Role',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'date_registered',
            headerName: 'Date Registered',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.125,
            field: 'actions',
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <IconButton
                        onClick={handleClickOpenAccountApproval}
                        sx={{
                            color: 'orange',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 165, 0, 0.2)',
                            },
                        }}
                    >
                        <Icon icon='mdi:account-check' color='green' width={20} height={20} />
                    </IconButton>

                </Box>
            )
        },

    ]

    const formColumns = [
        {
            flex: 0.275,
            field: 'full_name',
            headerName: 'Email',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'first_name',
            headerName: 'First Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'last_name',
            headerName: 'Last Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        }, {
            flex: 0.275,
            field: 'location_group',
            headerName: 'Location Group',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        }, {
            flex: 0.275,
            field: 'role',
            headerName: 'Role',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'status',
            headerName: 'Status',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            field: 'last_activity',
            headerName: 'Last Activity',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
                            </Typography>
                            <Typography noWrap variant='caption'>
                                {row.email}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.125,
            field: 'actions',
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <IconButton
                        onClick={handleClick}
                    >
                        <Icon icon='mdi:dots-vertical' width={20} height={20} />
                    </IconButton>
                    <Menu
                        keepMounted
                        elevation={0}
                        anchorEl={anchorEl}
                        id='customized-menu'
                        onClose={handleCloseMenu}
                        open={Boolean(anchorEl)}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'center'
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'center'
                        }}
                    >
                        <MenuItem onClick={handleClickOpenEditUser}>
                            <ListItemIcon>
                                <Icon icon='mdi:square-edit-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View/Edit' />
                        </MenuItem>
                        <MenuItem onClick={handleClickOpenDeactivate}>
                            <ListItemIcon>
                                <Icon icon='mdi:account-remove-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Deactivate' />
                        </MenuItem>
                        <MenuItem onClick={handleClickOpenResetPassword}>
                            <ListItemIcon>
                                <Icon icon='mdi:lock-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Reset Password' />
                        </MenuItem>
                        <MenuItem onClick={handleClickOpenLogin}>
                            <ListItemIcon>
                                <Icon icon='mdi:login' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Log-in as' />
                        </MenuItem>
                    </Menu>
                </Box>
            )
        },

    ]


    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [open, setOpen] = useState(false)
    const [openAddCategory, setOpenAddCategory] = useState(false)
    const [openAddForm, setOpenAddForm] = useState(false)
    const [radioValue, setRadioValue] = useState('url');


    const [openExportUser, setOpenExportUser] = useState(false)
    const handleClickOpenExportUser = () => setOpenExportUser(true)
    const handleClickCloseExportUser = () => setOpenExportUser(false)


    const handleClickOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)


    const handleOpenAddCategory = () => setOpenAddCategory(true)
    const handleCloseAddRole = () => setOpenAddCategory(false)


    const handleOpenAddForm = () => setOpenAddForm(true)
    const handleCloseAddForm = () => setOpenAddForm(false)

    const handleChangeRadioButton = (event) => {
        setRadioValue(event.target.value);
    };
    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleCloseMenu = () => {
        setAnchorEl(null)
    }

    const CustomFooter = ({ totalRecords }) => (
        <GridFooterContainer>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    marginRight: '16px',
                }}
            >
                <Typography variant="body2">
                    Total {totalRecords} records
                </Typography>
            </Box>
            <GridPagination />
        </GridFooterContainer>
    );

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const handleChangeMultipleNative = event => {
        const { options } = event.target
        const value = []
        for (let i = 0, l = options.length; i < l; i += 1) {
            if (options[i].selected) {
                value.push(options[i].value)
            }
        }
        setPersonNameNative(value)
    }


    const [openDeactivate, setOpenDeactivate] = useState(false)
    const handleClickOpenDeactivate = () => setOpenDeactivate(true)
    const handleClickCloseDeactivate = () => setOpenDeactivate(false)


    const [openLogin, setOpenLogin] = useState(false)
    const handleClickOpenLogin = () => setOpenLogin(true)
    const handleClickCloseLogin = () => setOpenLogin(false)


    const [openResetPassword, setOpenResetPassword] = useState(false)
    const handleClickOpenResetPassword = () => setOpenResetPassword(true)
    const handleClickCloseResetPassword = () => setOpenResetPassword(false)

    const [openAccountApproval, setOpenAccountApproval] = useState(false)
    const handleClickOpenAccountApproval = () => setOpenAccountApproval(true)
    const handleClickCloseAccountApproval = () => setOpenAccountApproval(false)


    const [openEditUser, setOpenEditUser] = useState(false)
    const handleClickOpenEditUser = () => setOpenEditUser(true)
    const handleClickCloseEditUser = () => setOpenEditUser(false)



    const {
        control,
        setError,
        handleSubmit,
        formState: { errors }
    } = useForm({
        mode: 'onBlur',
    })

    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: '#fff',
        ...theme.typography.body2,
        padding: theme.spacing(1),
        textAlign: 'center',
        color: (theme.vars ?? theme).palette.text.secondary
    }));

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

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{ footer: () => <CustomFooter totalRecords={filteredData.length || data.length} /> }}
                            onPaginationModelChange={setPaginationModel}
                            rows={filteredData.length ? filteredData : data}
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined',
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleSearch(''),
                                    onChange: event => handleSearch(event.target.value),

                                }
                            }}
                        />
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

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={formColumns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                toolbar: QuickSearchToolbar, footer: () => <CustomFooter totalRecords={filteredData.length || data.length} />
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={filteredData.length ? filteredData : data}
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
            </Card >

            <Dialog
                open={openAddCategory}
                onClose={handleCloseAddRole}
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
                <DialogContent >

                    <CustomTextField
                        select
                        fullWidth
                        label='Role'
                        id='select-multiple-default'
                        SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                        sx={{ mb: 4 }}
                    >
                        <MenuItem value="choose" disabled>
                            Choose...
                        </MenuItem>
                        {names.map(name => (
                            <MenuItem key={name} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </CustomTextField>

                    <CustomTextField
                        fullWidth
                        label='Email'
                        name='Email'
                    // value={formData.locationGroup}
                    // onChange={handleChange}
                    />
                    <Grid item xs={12} sm={10}>
                        <Typography variant='body2' >
                            Enter comma(,) separated emails if you want to invite multiple users.
                        </Typography>
                    </Grid>
                </DialogContent>
                <DialogActions >
                    <Button onClick={handleCloseAddRole} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseAddRole} >
                        Save
                    </Button>
                </DialogActions >
            </Dialog>



            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Form Category
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <CustomTextField
                        fullWidth
                        label='Name'
                        name='Name'
                        // value={formData.locationGroup}
                        // onChange={handleChange}
                        sx={{ mb: 4 }}
                    />
                    <Typography sx={{ mb: 4 }}>
                        Visibility
                    </Typography>
                    <CustomTextField
                        select
                        fullWidth
                        label='To Role(s)'
                        id='select-multiple-default'
                        SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                        sx={{ mb: 4 }}
                    >
                        {names.map(name => (
                            <MenuItem key={name} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </CustomTextField>
                    <CustomTextField
                        select
                        fullWidth
                        label='Include Individual(s)'
                        id='select-multiple-default'
                        SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                    >
                        {names.map(name => (
                            <MenuItem key={name} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </CustomTextField>

                </DialogContent>
                <DialogActions >
                    <Button onClick={handleCloseAddRole} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseAddRole} >
                        Save
                    </Button>
                </DialogActions >
            </Dialog >




            <Dialog
                open={openAddForm}
                onClose={handleCloseAddForm}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Export All Users
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddForm}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >

                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to export all users ?</Typography>
                </DialogContent>
                <DialogActions >
                    <Button onClick={handleCloseAddForm} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >No</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseAddForm} >
                        Yes
                    </Button>
                </DialogActions >
            </Dialog>


            <Dialog
                open={openDeactivate}
                onClose={handleClickCloseDeactivate}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455 ", }}>
                    <Typography variant='h6' component='span' color="white">
                        Deactivate Sales Person
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeactivate}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to deactivate this Sales Person?</Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-redbtn" >
                    <Button onClick={handleClickCloseDeactivate} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >


            <Dialog
                open={openLogin}
                onClose={handleClickCloseLogin}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57 ", }}>
                    <Typography variant='h6' component='span' color="white">
                        Login as 122surajkashyap@gmail.com?
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseLogin}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to login as 122surajkashyap@gmail.com?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" >
                    <Button onClick={handleClickCloseLogin} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >



            <Dialog
                open={openResetPassword}
                onClose={handleClickCloseResetPassword}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                        Reset Password
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseResetPassword}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent className="reset-password">
                    <form noValidate autoComplete='off'>
                        <Box sx={{ mb: 7 }}>
                            <Controller
                                name='New Password'
                                control={control}
                                rules={{ required: true }}
                                render={({ field: { value, onChange, onBlur } }) => (
                                    <CustomTextField
                                        fullWidth
                                        autoFocus
                                        label='New Password'
                                        value={value}
                                        onBlur={onBlur}
                                        onChange={onChange}
                                        // placeholder='admin@vuexy.com'
                                        error={Boolean(errors.userName)}
                                        {...(errors.userName && { helperText: errors.userName.message })}
                                    />
                                )}
                            />
                        </Box>
                        <Box sx={{ mb: 5 }}>
                            <Controller
                                name='Verify Password'
                                control={control}
                                rules={{ required: true }}
                                render={({ field: { value, onChange, onBlur } }) => (
                                    <CustomTextField
                                        fullWidth
                                        autoFocus
                                        label='Verify Password'
                                        value={value}
                                        onBlur={onBlur}
                                        onChange={onChange}
                                        // placeholder='admin@vuexy.com'
                                        error={Boolean(errors.userName)}
                                        {...(errors.userName && { helperText: errors.userName.message })}
                                    />
                                )}
                            />
                        </Box>
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClickCloseResetPassword} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >


            <Dialog
                className="lg-modal-popup"
                open={openEditUser}
                onClose={handleClickCloseEditUser}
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
                <DialogContent >
                    <form noValidate autoComplete='off'>
                        <Grid container spacing={5}>
                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Email'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Email'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Full Name'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Full Name'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Last Name'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Last Name'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Phone Number'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Phone Number'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='TalentLMS Password'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='TalentLMS Password'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='SSN'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='SSN (#)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Primary Address'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Primary Address'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='City'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='City'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='State'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='State)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Zip'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Zip'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label='I am a'
                                    id='select-multiple-default'
                                    SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                    sx={{ mb: 4 }}
                                >
                                    <MenuItem value="choose" disabled>
                                        Choose...
                                    </MenuItem>
                                    {names.map(name => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>


                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Job Title'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Job Title'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Controller
                                    name='Facility Visibility'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Facility Visibility'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label='My region is'
                                    id='select-multiple-default'
                                    SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                    sx={{ mb: 4 }}
                                >
                                    <MenuItem value="choose" disabled>
                                        Choose...
                                    </MenuItem>
                                    {names.map(name => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12}>
                                <Controller
                                    name='Additional Doctor Visibility'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Additional Doctor Visibility'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6} md={6}>
                                <Typography>
                                    Choose User Accessibility
                                </Typography>
                                <FormGroup>
                                    <FormControlLabel
                                        label='Dashboard'
                                        control={
                                            <Checkbox
                                                name='Dashboard'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label='Products'
                                        control={
                                            <Checkbox
                                                name='Products'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label='TrayMinder'
                                        control={
                                            <Checkbox
                                                name='TrayMinder'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />

                                    <FormControlLabel
                                        label="Sales Orders"
                                        control={
                                            <Checkbox
                                                name="Sales Orders"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="Saved Orders"
                                            control={
                                                <Checkbox
                                                    name="Saved Orders"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Submitted Orders"
                                            control={
                                                <Checkbox
                                                    name="Submitted Orders"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Create New Order"
                                            control={
                                                <Checkbox
                                                    name="Create New Order"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Override Requests"
                                            control={
                                                <Checkbox
                                                    name="Override Requests"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>

                                    <FormControlLabel
                                        label="Inventory Orders"
                                        control={
                                            <Checkbox
                                                name="Inventory Orders"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="Saved Orders"
                                            control={
                                                <Checkbox
                                                    name="Saved Orders"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Submitted Orders"
                                            control={
                                                <Checkbox
                                                    name="Submitted Orders"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Create New Order"
                                            control={
                                                <Checkbox
                                                    name="Create New Order"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>
                                    <FormControlLabel
                                        label="Sales"
                                        control={
                                            <Checkbox
                                                name="Sales"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="Commission Summary"
                                            control={
                                                <Checkbox
                                                    name="Commission Summary"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Order Summary"
                                            control={
                                                <Checkbox
                                                    name="Order Summary"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Itemized Sales"
                                            control={
                                                <Checkbox
                                                    name="Itemized Sales"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>
                                    <FormControlLabel
                                        label="Inventory"
                                        control={
                                            <Checkbox
                                                name="Inventory"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="Available For Sale"
                                            control={
                                                <Checkbox
                                                    name="Available For Sale"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>
                                    <FormControlLabel
                                        label="Miscellaneous"
                                        control={
                                            <Checkbox
                                                name="Miscellaneous"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="Sales Order With Prcing"
                                            control={
                                                <Checkbox
                                                    name="Sales Order With Prcing"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Sales Order Without Prcing"
                                            control={
                                                <Checkbox
                                                    name="Sales Order Without Prcing"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="Royalty Report"
                                            control={
                                                <Checkbox
                                                    name="Royalty Report"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>
                                    <FormControlLabel
                                        label="Doctor Trends"
                                        control={
                                            <Checkbox
                                                name="Doctor Trends"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="My Team"
                                        control={
                                            <Checkbox
                                                name="My Team"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                        <FormControlLabel
                                            label="My Distributor"
                                            control={
                                                <Checkbox
                                                    name="My Distributor"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="My Physicians"
                                            control={
                                                <Checkbox
                                                    name="My Physicians"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                        <FormControlLabel
                                            label="My Facilities"
                                            control={
                                                <Checkbox
                                                    name="My Facilities"
                                                    sx={{
                                                        '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        '& svg': { height: 20, width: 20 }
                                                    }}
                                                />
                                            }
                                        />
                                    </Box>
                                    <FormControlLabel
                                        label="Forms"
                                        control={
                                            <Checkbox
                                                name="Forms"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Resource Center"
                                        control={
                                            <Checkbox
                                                name="Resource Center"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Training Portal"
                                        control={
                                            <Checkbox
                                                name="Training Portal"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </FormGroup>
                            </Grid>
                            <Grid item xs={12} sm={6} md={6}>
                                <Typography>
                                    Choose General Admin Settings
                                </Typography>
                                <FormGroup>
                                    <FormControlLabel
                                        label='Announcement'
                                        control={
                                            <Checkbox
                                                name='Announcement'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label='Featured Products'
                                        control={
                                            <Checkbox
                                                name='Featured Products'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label='Forms'
                                        control={
                                            <Checkbox
                                                name='Forms'
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                            />
                                        }
                                    />

                                    <FormControlLabel
                                        label="Fusion Address"
                                        control={
                                            <Checkbox
                                                name="Fusion Address"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />

                                    <FormControlLabel
                                        label="LMR Feedback"
                                        control={
                                            <Checkbox
                                                name="LMR Feedback"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Notifications"
                                        control={
                                            <Checkbox
                                                name="Notifications"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Pricing Rule"
                                        control={
                                            <Checkbox
                                                name="Pricing Rule"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Regions"
                                        control={
                                            <Checkbox
                                                name="Regions"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />

                                    <FormControlLabel
                                        label="Resource Center"
                                        control={
                                            <Checkbox
                                                name="Resource Center"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Royalty Report"
                                        control={
                                            <Checkbox
                                                name="Royalty Report"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="SMS"
                                        control={
                                            <Checkbox
                                                name="SMS"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="TrayMinder"
                                        control={
                                            <Checkbox
                                                name="TrayMinder"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="User Roles"
                                        control={
                                            <Checkbox
                                                name="User Roles"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Users"
                                        control={
                                            <Checkbox
                                                name="Users"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />

                                </FormGroup>
                            </Grid>

                        </Grid>
                    </form>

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

                    <Box className="cus-tabel-data" sx={{ mb: 3 }}>
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{ toolbar: QuickSearchToolbar }}
                            onPaginationModelChange={setPaginationModel}
                            rows={0}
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
                    <Box>

                        <Button variant='contained'
                        > Download Activity Log
                        </Button>
                    </Box>


                </DialogContent>
                <DialogActions sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Grid container spacing={5} sx={{
                        alignItems: 'center'
                    }}>
                        <Grid item xs={12} md={4}>
                            <Typography variant='div' sx={{ pb: 2, fontWeight: '600', fontSize: '14px' }}>
                                Date Registered : 12/26/2023
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Typography variant='div' sx={{ pb: 2, fontWeight: '600', fontSize: '14px' }}>
                                Last Login : Mar 10, 2025, 10:43 PM
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4} sx={{ textAlign: 'end' }} >
                            <Button variant='contained'
                            > Save
                            </Button>
                        </Grid>
                    </Grid>
                </DialogActions >
            </Dialog >




            <Dialog
                className="lg-modal-popup"
                open={openAccountApproval}
                onClose={handleClickCloseAccountApproval}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57 ", }}>
                    <Typography variant='h6' component='span' color="white">
                        Account Approval
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseAccountApproval}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: 16, pt: 3, pb: 5, display: 'block' }}>
                        Would you like to approve this account?
                    </Typography>

                    <form noValidate autoComplete='off'>
                        <Grid container spacing={5}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Full Name'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Full Name'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Last Name'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Last Name'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Email'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Email'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Phone'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Phone'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='SSN'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='SSN (#)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Primary Address'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Primary Address'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='City'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='City'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='State'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='State)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Zip'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Zip'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label='Role'
                                    id='select-multiple-default'
                                    SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                    sx={{ mb: 4 }}
                                >
                                    <MenuItem value="choose" disabled>
                                        Choose...
                                    </MenuItem>
                                    {names.map(name => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>

                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Distributor'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Distributor (Legal Name or DBA)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Shipping Address'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Shipping Address'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='City'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='City'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='State'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='State)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Zip'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Zip'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>


                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Primary Distribution Service Area'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Primary Distribution Service Area'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Secondary Distribution Service Area'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Secondary Distribution Service Area'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Primary Surgeons You Currently Service'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Primary Surgeons You Currently Service'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Prospective Surgeons To Service'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Prospective Surgeons To Service'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='EIN'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='EIN (#) -or- SSN (#)'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Job Title'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Job Title'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Box className="pdf-file" sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <label>W9</label>
                                    <Box className="pdf-field">
                                        <a href="http://68.183.16.42:8765/media/w9/downloads__vijay_1.pdf" target="_blank" id="aprv_w9">downloads__vijay_1.pdf</a>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Date Registered'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Date Registered'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='TalentLMS Password'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='TalentLMS Password'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label='My region is'
                                    id='select-multiple-default'
                                    SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                    sx={{ mb: 4 }}
                                >
                                    <MenuItem value="choose" disabled>
                                        Choose...
                                    </MenuItem>
                                    {names.map(name => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Controller
                                    name='Invited By'
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field: { value, onChange, onBlur } }) => (
                                        <CustomTextField
                                            fullWidth
                                            autoFocus
                                            label='Invited By'
                                            value={value}
                                            onBlur={onBlur}
                                            onChange={onChange}
                                            // placeholder='admin@vuexy.com'
                                            error={Boolean(errors.userName)}
                                            {...(errors.userName && { helperText: errors.userName.message })}
                                        />
                                    )}
                                />
                            </Grid>

                        </Grid>

                    </form>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button onClick={handleClickCloseAccountApproval} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >



            <Dialog
                open={openExportUser}
                onClose={handleClickCloseExportUser}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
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
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >


        </>
    )
}

export default Users
