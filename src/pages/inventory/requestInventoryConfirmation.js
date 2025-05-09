import React, { useEffect, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, IconButton, InputAdornment, Switch, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox,
    ListItemIcon,
    Menu,
    MenuItem,
    ListItemText
} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { DataGrid } from '@mui/x-data-grid'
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



const requestInventoryConfirmation = () => {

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
            type: 'role',
            minWidth: 120,
            headerName: 'Role',
            field: 'role',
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
            field: 'phone',
            headerName: 'Phone',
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
                        <MenuItem onClick={handleOpenEditFacilityModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View / Edit' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenReportModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Report Location Closed' />
                        </MenuItem>

                    </Menu>
                </>
            )
        },

    ]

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
    const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
    const [openReportModal, setOpenReportModal] = useState(false)

    const handleOpenEditFacilityModal = () => setOpenEditFacilityModal(true)
    const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


    const handleOpenReportModal = () => setOpenReportModal(true)
    const handleCloseReportModal = () => setOpenReportModal(false)

    return (
        <div>

            <Box className="general-header-title" >
                <Typography className="content-header-title" variant='h2' sx={{ pt: 2 }}>
                    Request Inventory <small>Review and confirm your request</small>
                </Typography>
            </Box>
            <Card sx={{ padding: 10 }}>
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} md={4} lg={4}>
                        <Box display="flex" flexDirection="column">
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>From</Typography>
                            <Typography variant='h5' sx={{ fontSize: '16px' }}>Fusion Inventory </Typography>
                            <Typography variant='h5' sx={{ fontSize: '16px' }}>Fusion Orthopedics USA</Typography>
                            <Typography variant='body1' sx={{ mt: 1 }}>
                                6859 E. Rembradt Ave. #122 <br />
                                Mesa, AZ 85212<br />
                                U.S.A.
                            </Typography>
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={4} md={4} lg={4}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1 }}>To</Typography>
                            <CustomTextField
                                fullWidth
                            />
                        </Box>
                        <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                            <CustomTextField
                                fullWidth
                            />
                        </Box>
                        <Box display="flex" flexDirection="column" sx={{ mb: 2, mt: 4 }} >
                            <Typography variant='h5' sx={{ fontSize: '16px' }}>Fusion Orthopedics</Typography>
                            <Typography variant='body1' sx={{ mb: 1 }}>
                                4135 S Power Rd #118 <br />
                                Mesa, AZ 85212<br />
                                UNITED STATES
                            </Typography>
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={4} md={4} lg={4}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                            <Typography variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Carrier</Typography>
                            <CustomTextField
                                fullWidth
                            />
                        </Box>
                        <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                            <Typography className="tooltip" variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Service <Tooltip title="Next day delivery may be subject to additional fees. Please list a purpose for 'next day' in the notes field below. A member from the fulfillment team will call to confirm, before releasing the order.">
                                <Icon icon="mdi:information" fontSize={18}></Icon></Tooltip> </Typography>
                            <CustomTextField
                                fullWidth
                                sx={{ mb: 3 }} />
                        </Box>

                        <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                            <Typography variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Note (To Fusion Fulfillment)</Typography>
                            <TextareaAutosize
                                aria-label="minimum height"
                                minRows={4}
                            />
                        </Box>

                    </Grid>
                </Grid>

                <Divider className="spacer" />

                <Box className="general-header-title" >
                    <Typography className="content-header-title" variant='h4' sx={{ pt: 2 }}>
                        Review Your Order
                    </Typography>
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
                </Box>

                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container spacing={5} sx={{ alignItems: 'center', my: 3 }}>
                        <Grid className="leftSide" item xs={12} sm={12} md={6} lg={6}>
                            <Typography variant='div' sx={{ fontSize: '16px' }}>Requests submitted after 4pm EST are processed the following business day.</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={6} lg={6} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 4 }}>
                            <Button variant="outlined">Cancel</Button>
                            <Button variant="outlined">Save Progress</Button>
                            <Button variant="contained">Request Inventory</Button>
                        </Grid>
                    </Grid>

                </Box>

            </Card>
        </div>
    )
}

export default requestInventoryConfirmation
