import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon,
    ListItemText
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { useEffect, useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import DeleteOrderModal from './components/savedOrdersModal/DeleteOrderModal'
import EditItemsModal from './components/savedOrdersModal/EditItemsModal'
import EditOrderModal from './components/savedOrdersModal/EditOrderModal'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'


// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }


const savedOrders = () => {

    const inventory = useinventory()
    const { setLoading } = useSpinner()

    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    useEffect(() => {
        inventory.fetchSavedOrders()
    }, [])

    useEffect(() => {
        setLoading(inventory.loading);
    }, [inventory.loading]);


    const savedOrders = inventory?.savedOrders?.orders || []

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
                                {row.fromLocationGroup}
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
                    {params.row.toLocationGroupName}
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
                    {params.row.salesperson}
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
                    {params.row.num_product}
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
                    {params.row.date_needed_by}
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
                    {params.row.updatedOn}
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


    const handleSearch = (value) => {
        setSearchText(value);

        if (value === '') {
            setFilteredData(savedOrders)
            return;
        }

        const lowercasedValue = value.toLowerCase();

        const filtered = savedOrders.filter(order => {
            return Object.values(order).some(val =>
                val?.toString().toLowerCase().includes(lowercasedValue)
            );
        });

        setFilteredData(filtered);
    };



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
                        {/* <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{ toolbar: QuickSearchToolbar }}
                            onPaginationModelChange={setPaginationModel}
                            rows={filteredData.length ? filteredData : savedOrders}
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
                        /> */}
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={filteredData?.length || savedOrders?.length} />,
                                toolbar: QuickSearchToolbar,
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
                            rows={searchText ? filteredData : savedOrders}
                            getRowId={row => row?.id}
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


            <DeleteOrderModal open={openDeleteOrderModal} handleOpen={handleOpenDeleteOrderModal} handleClose={handleCloseDeleteOrderModal} />

            <EditItemsModal open={openEditItemsModal} handleOpen={handleOpenEditItemsModal} handleClose={handleCloseEditItemsModal} />

            <EditOrderModal open={openEditOrderModal} handleOpen={handleOpenEditOrderModal} handleClose={handleCloseEditOrderModal} />

        </div>
    )
}

export default savedOrders
