import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ListItemIcon,
    ListItemText,
    IconButton, Menu, MenuItem, Typography
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { styled } from '@mui/material/styles'

// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }

const savedOrders = () => {
    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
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

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'facility',
            headerName: 'Facility',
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
            headerName: 'Facility PO',
            field: 'facilityPO',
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
            field: 'salesPerson',
            headerName: 'SalesPerson',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'total',
            headerName: 'Total',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'surgeryDate',
            headerName: 'Surgery Date',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 210,
            field: 'patientInitialAndNumber',
            headerName: 'Patient Initial and Number',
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
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box className="sales-action">
                        <Button className="left-btn" variant='contained' onClick={handleClickOpenSalesReview} >
                            <Icon icon='mdi:plus-circle-outline' width={20} height={20} />
                            Review
                        </Button>
                        <Button className="right-btn" variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
                            <Icon icon='mdi:chevron-down' width={20} height={20} />
                        </Button>
                    </Box>

                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleOpenEditItemsModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Edit Items' />

                        </MenuItem>
                        <MenuItem onClick={handleOpenEditOrderModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Edit Order' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenDeleteOrderModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Delete' />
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


    const [openDeleteOrderModal, setOpenDeleteOrderModal] = useState(false)
    const [openEditItemsModal, setOpenEditItemsModal] = useState(false)
    const [openEditOrderModal, setOpenEditOrderModal] = useState(false)


    const handleOpenDeleteOrderModal = () => setOpenDeleteOrderModal(true)
    const handleCloseDeleteOrderModal = () => setOpenDeleteOrderModal(false)


    const handleOpenEditItemsModal = () => setOpenEditItemsModal(true)
    const handleCloseEditItemsModal = () => setOpenEditItemsModal(false)

    const handleOpenEditOrderModal = () => setOpenEditOrderModal(true)
    const handleCloseEditOrderModal = () => setOpenEditOrderModal(false)



    const [openSalesReview, setOpenSalesReview] = useState(false)
    const handleClickOpenSalesReview = () => setOpenSalesReview(true)
    const handleClickCloseSalesReview = () => setOpenSalesReview(false)




    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Saved Orders
                        </Typography>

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
                </CardContent>
            </Card>


            <Dialog
                open={openSalesReview}
                onClose={handleClickCloseSalesReview}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Add PO Number
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseSalesReview}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Do you want to open this Sales Order to make changes and/or add PO?
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 4 }}>
                    <Button onClick={handleClickCloseSalesReview} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >

        </div>
    )
}

export default savedOrders
