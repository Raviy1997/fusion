import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Tooltip, Dialog, DialogTitle, DialogContent, Divider, DialogActions } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import Head from 'next/head'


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

const index = () => {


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


    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const columns = [
        {
            flex: 0.1,
            minWidth: 90,
            field: 'name',
            headerName: 'Serial Number',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.full_name}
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
            headerName: 'Description',
            field: 'role',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
                </Typography>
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

            <Head>
                <title>{`TrayMinder - Fusion Orthopedics`}</title>

                <meta
                    name="trayMinder"
                    content={`TrayMinder - Fusion Orthopedics`}
                />
            </Head>
            <Typography sx={{ mb: 5 }}>
                TrayMinder | Overview of all trays in my distributorship

            </Typography>

            <Card sx={{ padding: 5 }}>
                <Typography>My Distributor's Trays

                    <Tooltip title="All Trays across my distributorship" arrow placement="top-start">
                        <IconButton>
                            <Icon icon='mdi:information'></Icon>
                        </IconButton>
                    </Tooltip>
                </Typography>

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
            </Card>
            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Shipment #
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ padding: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Order Number</Typography>
                            <Typography>SP-186</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Status</Typography>
                            <Typography>Entered</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Ship To</Typography>
                            <Typography>(AR) B1 Solutions</Typography>
                            <Typography>1800 N Highway 96</Typography>
                            <Typography>Lavaca, Arkansas 72941</Typography>
                            <Typography>UNITED STATES</Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Tracking #</Typography>
                            <Typography sx={{ color: '#f39c12', mt: 1 }}>Coming soon</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Created Date</Typography>
                            <Typography>03/06/2025</Typography>
                        </Box>
                    </Box>

                    <Divider />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', py: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Shipment Items</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Qty</Typography>
                    </Box>
                    <Divider />
                    {['HT-10-1120-S', 'CD-LL-0018', 'CD-LL-1020', 'FX-HD-2026'].map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', px: 2, py: 2 }}>
                            <Typography>{item}</Typography>
                            <Typography>1</Typography>
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions >

                </DialogActions >
            </Dialog>

        </div >
    )
}

export default index
