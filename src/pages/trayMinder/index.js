import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Tooltip, Dialog, DialogTitle, DialogContent, Divider, DialogActions, Grid, TextField } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import Head from 'next/head'

const dataGridStyles = {
    '& .MuiDataGrid-columnHeaderTitle': {
        textTransform: 'capitalize'
    },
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
    const [trayDetailsModal, setTrayDetailsModal] = useState(false)
    const [addImageModal, setAddImageModal] = useState(false)


    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const handleOpenTrayDetailsModal = () => setTrayDetailsModal(true)
    const handleCloseTrayDetailsModal = () => setTrayDetailsModal(false)


    const handleOpenAddImageModal = () => {
        setAddImageModal(true)
        setTrayDetailsModal(false)
    }
    const handleCloseAddImageModal = () => setAddImageModal(false)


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
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={handleOpenTrayDetailsModal}>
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

    const baseTrayColumns = [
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
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={handleOpenTrayDetailsModal}>
                                {row.full_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            type: 'description',
            minWidth: 120,
            headerName: 'Description',
            field: 'description',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
                </Typography>
            )
        },
        {
            flex: 0.2,
            type: 'completed',
            minWidth: 120,
            headerName: 'Last S.O. Completed',
            field: 'completed',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
                </Typography>
            )
        },
        {
            flex: 0.2,
            type: 'facility',
            minWidth: 120,
            headerName: 'Last S.O. Facility',
            field: 'facility',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
                </Typography>
            )
        },

        {
            flex: 0.2,
            type: 'action',
            minWidth: 120,
            headerName: 'Action',
            field: 'action',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
                        <Icon icon='mdi:dots-vertical' width={20} height={20} />
                    </Button>
                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleOpenAddImageModal}>
                            <Icon icon='mdi:plus' />
                            Add Image
                        </MenuItem>
                    </Menu>

                </Box>
            )
        },


    ]

    const imageArchiveColumns = [
        {
            flex: 0.1,
            minWidth: 90,
            field: 'name',
            headerName: 'Image Archive List',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={handleOpenTrayDetailsModal}>
                                {row.full_name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },



    ]

    const notesColumns = [
        {
            flex: 0.1,
            minWidth: 90,
            field: 'name',
            headerName: 'Tray Notes',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={handleOpenTrayDetailsModal}>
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
            headerName: 'Action',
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
                    sx={dataGridStyles}
                />
            </Card>

            <Dialog
                open={trayDetailsModal}
                onClose={handleCloseTrayDetailsModal}
                maxWidth='md'
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Tray Details
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseTrayDetailsModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ padding: 3 }}>
                    <Box>
                        <Typography variant='h5'>Base Tray</Typography>
                        <DataGrid
                            autoHeight
                            columns={baseTrayColumns}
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
                            sx={{
                                ...dataGridStyles,
                                '& .MuiDataGrid-footerContainer': {
                                    display: 'none'
                                }
                            }}
                        />
                    </Box>
                    <Divider sx={{ mt: 3, mb: 3 }} />
                    <Box>
                        <Typography variant='h5'>Image Archive</Typography>

                        <DataGrid
                            autoHeight
                            columns={imageArchiveColumns}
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
                            sx={dataGridStyles}
                        />
                    </Box>
                    <Divider sx={{ mt: 3, mb: 3 }} />

                    <Box>
                        <Typography variant='h5'>Notes</Typography>

                        <DataGrid
                            autoHeight
                            columns={notesColumns}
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
                            sx={dataGridStyles}
                        />
                    </Box>
                </DialogContent>
                <DialogActions >

                </DialogActions >
            </Dialog>





            <Dialog
                open={addImageModal}
                onClose={handleCloseAddImageModal}
                maxWidth='md'
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add Image
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddImageModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ padding: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                type="file"
                                helperText=""
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                variant="outlined"
                                margin="normal"
                            />

                        </Grid>

                        <Grid item xs={6}>

                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions >

                    <DialogActions >
                        <Button variant='outlined' >Cancel</Button>
                        <Button variant='contained'>Save</Button>
                    </DialogActions >
                </DialogActions >
            </Dialog>

        </div >
    )
}

export default index
