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
    ListItemText
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'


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
                        onClick={handleClickOpen}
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
                        <MenuItem>
                            <ListItemIcon>
                                <Icon icon='mdi:square-edit-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View/Edit' />
                        </MenuItem>
                        <MenuItem>
                            <ListItemIcon>
                                <Icon icon='mdi:account-remove-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Deactivate' />
                        </MenuItem>
                        <MenuItem>
                            <ListItemIcon>
                                <Icon icon='mdi:lock-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Reset Password' />
                        </MenuItem>
                        <MenuItem>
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
                            onClick={handleClickOpen}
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
                    >Close</Button>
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
                    >Close</Button>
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

                    <Typography>Are you sure to export all users ?</Typography>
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
        </>
    )
}

export default Users
