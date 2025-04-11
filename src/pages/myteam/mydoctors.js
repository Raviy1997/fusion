import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import MergeWithModal from './components/myDoctors/MergeWithModal'
import DeleteDoctorModal from './components/myDoctors/DeleteDoctorModal'
import EditVisibilityModal from './components/myDoctors/EditVisibilityModal'
import EditPhysicianModal from './components/myDoctors/EditPhysicianModal'
import AddPhysicianModal from './components/myDoctors/AddPhysicianModal'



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


const Mydoctors = () => {

    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }


    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }



    const [openPhysicianModal, setOpenPhysicianModal] = useState(false)
    const [openEditPhysicianModal, setOpenEditPhysicianModal] = useState(false)
    const [openEditVisibilityModal, setOpenEditVisibilityModal] = useState(false)
    const [openMergeWithModal, setOpenMergeWithModal] = useState(false)
    const [openDeleteDoctorModal, setOpenDeleteDoctorModal] = useState(false)



    const handleOpenPhysicianModal = () => setOpenPhysicianModal(true)
    const handleClosePhysicianModal = () => setOpenPhysicianModal(false)

    const handleOpenEditPhysicianModal = () => setOpenEditPhysicianModal(true)
    const handleCloseEditPhysicianModal = () => setOpenEditPhysicianModal(false)

    const handleOpenEditVisibilityModal = () => setOpenEditVisibilityModal(true)
    const handleCloseEditVisibilityModal = () => setOpenEditVisibilityModal(false)

    const handleOpenMergeModal = () => setOpenMergeWithModal(true)
    const handleCloseMergeModal = () => setOpenMergeWithModal(false)


    const handleOpenDeleteDoctorModal = () => setOpenDeleteDoctorModal(true)
    const handleCloseDeleteDoctorModal = () => setOpenDeleteDoctorModal(false)

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'name',
            headerName: 'Name',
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
            flex: 0.2,
            minWidth: 120,
            headerName: 'Address',
            field: 'address',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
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
                    {params.row.salary}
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
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'distributor',
            headerName: 'Distributor',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.125,
            field: 'actions',
            minWidth: 200,
            headerName: '',
            sortable: false,
            renderCell: params => (
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Button variant='outlined'
                            aria-haspopup='true' onClick={handleClick} aria-controls='customized-menu'
                        >Actions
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
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'center'
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'center'
                        }}
                    >
                        <MenuItem onClick={handleOpenEditPhysicianModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View / Edit' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenEditVisibilityModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:database-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Manage Visibility' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenMergeModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:plus' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Merge With' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenDeleteDoctorModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Delete' />
                        </MenuItem>

                    </Menu>
                </>
            )
        },

    ]

    const escapeRegExp = value => {
        return value.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
    }
    const handleSearch = searchValue => {
        setSearchText(searchValue)
        const searchRegex = new RegExp(escapeRegExp(searchValue), 'i')

        const filteredRows = data.filter(row => {
            return Object.keys(row).some(field => {
                return searchRegex.test(row[field].toString())
            })
        })
        if (searchValue.length) {
            setFilteredData(filteredRows)
        } else {
            setFilteredData([])
        }
    }


    return (
        <div>
            <Box className="general-header-title">

                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>

                    My Distributor <small>Add & Edit Doctors From Here</small>

                </Typography>

                <Card sx={{ padding: 5 }}>
                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 7 }}>
                        <CustomTextField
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
                        </CustomTextField>


                        <Button variant="outlined" sx={{ height: 40, ml: 2 }} onClick={handleOpenPhysicianModal}>
                            <Icon icon='mdi:plus'></Icon> Add New Physician
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{ toolbar: QuickSearchToolbar }}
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

                </Card>





                <AddPhysicianModal open={openPhysicianModal} handleOpen={handleOpenPhysicianModal} handleClose={handleClosePhysicianModal} />

                <EditPhysicianModal open={openEditPhysicianModal} handleOpen={handleOpenEditPhysicianModal} handleClose={handleCloseEditPhysicianModal} />

                <EditVisibilityModal open={openEditVisibilityModal} handleOpen={handleOpenEditVisibilityModal} handleClose={handleCloseEditVisibilityModal} />

                <MergeWithModal open={openMergeWithModal} handleOpen={handleOpenMergeModal} handleClose={handleCloseMergeModal} />

                <DeleteDoctorModal open={openDeleteDoctorModal} handleOpen={handleOpenDeleteDoctorModal} handleClose={handleCloseDeleteDoctorModal} />

            </Box>

        </div >
    )
}

export default Mydoctors
