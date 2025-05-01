import { Icon } from '@iconify/react'
import { Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon,
    ListItemText
 } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import DeleteOrderModal from './components/savedOrdersModal/DeleteOrderModal'
import EditItemsModal from './components/savedOrdersModal/EditItemsModal'
import EditOrderModal from './components/savedOrdersModal/EditOrderModal'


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


    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'fromLocationGroup',
            headerName: 'From LocationGroup',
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
            type: 'toLocationGroup',
            minWidth: 120,
            headerName: 'To LocationGroup',
            field: 'start_date',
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
            field: 'items',
            headerName: 'Items',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'dateNeededBy',
            headerName: 'Date Needed By',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'lastUpdatedBy',
            headerName: 'Last Updated By',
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
                    <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
                        Actions
                        <Icon icon='mdi:chevron-down' width={20} height={20} />
                    </Button>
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
                           <ListItemText primary='Edit Order' />
                          </MenuItem>

                          <MenuItem onClick={handleOpenDeleteOrderModal}>
                        <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                           <ListItemText primary='Delete' />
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
                        // sx={dataGridStyles}
                        />
                    </Box>
                </CardContent>
            </Card>


            <DeleteOrderModal open={openDeleteOrderModal} handleOpen={handleOpenDeleteOrderModal} handleClose={handleCloseDeleteOrderModal} />

            <EditItemsModal open={openEditItemsModal} handleOpen={handleOpenEditItemsModal} handleClose={handleCloseEditItemsModal} />

            <EditOrderModal open={openEditOrderModal} handleOpen={handleOpenEditOrderModal} handleClose={handleCloseEditOrderModal} />

        </div>
    )
}

export default savedOrders
