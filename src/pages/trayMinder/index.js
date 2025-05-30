import React, { useEffect, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, FormGroup, FormControlLabel, ListItemIcon, ListItemText, Tooltip, Dialog, DialogTitle, DialogContent, Divider, DialogActions, Grid, TextField } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { useSpinner } from 'src/context/SpinnerContext'
import { Controller, useForm } from 'react-hook-form'
import Link from 'next/link'
import { CustomFooter } from 'src/@core/layouts/utils'
// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     },
// }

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
    const [anchorNotesEl, setAnchorNotesEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [note, setNote] = useState('')
    const groupData = locationGroup()
    const { setLoading } = useSpinner()

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    const handleDeleteClick = (event, row) => {
        event.stopPropagation()
        setAnchorNotesEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorNotesEl(null)
    }


    useEffect(() => {
        groupData.fetchTrayMinders()
    }, [])

    useEffect(() => {
        setLoading(groupData.loading);
    }, [groupData.loading, setLoading]);

    const trayMinderData = groupData?.trayMinders?.myTrays || []



    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [searchImageText, setSearchImageText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [trayMinderInfo, setTrayMinderInfo] = useState(null)

    const notes = trayMinderInfo?.notes || []
    const images = trayMinderInfo?.images || []

    const [filteredImages, setFilteredImages] = useState(images);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [trayDetailsModal, setTrayDetailsModal] = useState(false)
    const [addImageModal, setAddImageModal] = useState(false)

    const handleChange = event => {
        setPersonName(event.target.value)
    }

    const handleOpenTrayDetailsModal = async (data) => {
        const res = await groupData.fetchTrayMinderInfoBySerial(data)
        if (res.messageCode === 200 && res.messageType === 'success') {
            setTrayMinderInfo(res?.data)
            setTrayDetailsModal(true)
        }
    }

    const handleCloseTrayDetailsModal = () => setTrayDetailsModal(false)

    const handleOpenAddImageModal = () => {
        handleClose()
        setAddImageModal(true)
        setTrayDetailsModal(false)
    }
    const handleCloseAddImageModal = () => setAddImageModal(false)

    const {
        control,
        handleSubmit,
        register,
        formState: { errors },
        reset,
        setValue: setValueForm,
        trigger,
        clearErrors,
        getValues,
        watch
    } = useForm({});


    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'serial_number',
            headerName: 'Serial Number',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={() => handleOpenTrayDetailsModal(row)}>
                                {row?.serial_number}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'description',
            headerName: 'Description',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params?.row?.description}
                </Typography>
            )
        },


    ]

    const [selectedLocation, setSelectedLocation] = useState('');
    const [searchTerm, setSearchTerm] = useState('');





    const baseTrayColumns = [
        {
            flex: 0.2,
            minWidth: 90,
            field: 'serialNumber',
            headerName: 'Serial Number',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2'>
                                {row.serial_number}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Description',
            field: 'description',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.description}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Last S.O. Completed',
            field: 'lastSoCompleted',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.last_so_completed}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Last S.O. Facility',
            field: 'lastSoFacility',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.last_so_facility}
                </Typography>
            )
        },

        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Action',
            field: 'action',
            renderCell: params => (
                <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Button aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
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
            flex: 0.5,
            minWidth: 90,
            field: 'name',
            headerName: 'Image Archive List',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Link href={row?.image} target='_blank' underline='hover'>
                                <Typography
                                    noWrap
                                    variant='body2'
                                    sx={{
                                        color: '#FDB615',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {row?.image_name} {row.img_id}
                                </Typography>
                            </Link>
                        </Box>

                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Action',
            field: 'action',
            renderCell: params => (
                <>
                    <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, cursor: 'pointer' }}>

                        <Icon icon='mdi:delete-outline' width={15} height={15} onClick={() => {
                            handleDeleteTrayImage(params.row.img_id)
                        }} />

                    </Box>


                </>
            )
        },
    ]

    const notesColumns = [
        {
            flex: 0.8,
            minWidth: 90,
            field: 'note',
            headerName: 'Tray Notes',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', color: '#FDB615' }} onClick={handleOpenTrayDetailsModal}>
                                {row.note}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Action',
            field: 'action',
            renderCell: params => (
                <>
                    <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Button aria-controls='simple-menu' aria-haspopup='true' onClick={(e) => handleDeleteClick(e, params.row)}>
                            <Icon icon='mdi:dots-vertical' width={20} height={20} />
                        </Button>
                        <Menu id='simple-menu' anchorEl={anchorNotesEl} onClose={handleMenuClose} open={Boolean(anchorNotesEl)}>
                            <MenuItem onClick={() => {
                                handleDeleteTrayNote()
                                handleMenuClose()
                            }}>
                                <Icon icon='mdi:delete-outline' width={15} height={15} />
                                Delete
                            </MenuItem>
                        </Menu>
                    </Box>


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

    const handleSearchImage = () => {
        const filtered = images?.filter(image =>
            image.image_name.toLowerCase().includes(searchImageText.toLowerCase())
        );
        setFilteredImages(filtered);
    };


    const onSubmitTrayMinderImage = async (data) => {
        console.log('Form submitted!', data)
        const payload = {
            serial_number: trayMinderInfo.serial_number,
            image: data.file
        }
        const res = await groupData.saveTrayMinderImage(payload)
        if (res.messageCode === 200 && res.messageType === 'success') {
            handleCloseAddImageModal()
        }
    }

    const handleSaveTrayMinderNote = async () => {
        console.log('Note:', note)
        const payload = {
            serial_number: trayMinderInfo.serial_number,
            note: note
        }
        const res = await groupData.saveTrayMinderNotesBySerial(payload)
        if (res.messageCode === 200 && res.messageType === 'success') {
            setNote('')
            // handleCloseTrayDetailsModal()
            const updatedInfo = await groupData.fetchTrayMinderInfoBySerial(trayMinderInfo)
            setTrayMinderInfo(updatedInfo)
        }
    }

    const handleDeleteTrayNote = async () => {
        const data = {
            trayMinderId: trayMinderInfo?.serial_number,
            noteId: selectedRow.note_id
        }

        await groupData.deleteTrayMinderNotesByTray(data)

        const updatedInfo = await groupData.fetchTrayMinderInfoBySerial(trayMinderInfo)
        setTrayMinderInfo(updatedInfo)
    }

    const handleDeleteTrayImage = async (imageId) => {
        const data = {
            serialNumber: trayMinderInfo?.serial_number,
            imageId: imageId
        }

        await groupData.deleteTrayMinderImageByTray(data)

        const updatedInfo = await groupData.fetchTrayMinderInfoBySerial(trayMinderInfo)
        setTrayMinderInfo(updatedInfo)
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
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    TrayMinder <small>Overview of all trays in my distributorship</small>
                </Typography>
            </Box>

            <Card sx={{ padding: 5 }}>
                <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                    <Typography className="text-orange" variant='h4' sx={{ mb: 2, color: '#FDB615' }}>My Distributor's Trays
                        <Tooltip title="All Trays across my distributorship" arrow placement="top-start">
                            <IconButton>
                                <Icon icon='mdi:information'></Icon>
                            </IconButton>
                        </Tooltip>
                    </Typography>
                </Box>

                <Box className="cus-tabel-data">
                    <DataGrid
                        autoHeight
                        columns={columns}
                        pageSizeOptions={[10, 25, 50, 100]}
                        paginationModel={paginationModel}
                        slots={{ toolbar: QuickSearchToolbar }}
                        onPaginationModelChange={setPaginationModel}
                        rows={searchText ? filteredData : trayMinderData}
                        getRowId={(row) => row.serial_number}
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
            </Card>



            <Dialog
                open={trayDetailsModal}
                className='lg-modal-popup'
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
                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                        <Typography className="text-orange" variant='h4' sx={{ mb: 2, color: '#FDB615' }}>Base Tray</Typography>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={baseTrayColumns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            // slots={{ toolbar: QuickSearchToolbar }}
                            onPaginationModelChange={setPaginationModel}
                            rows={filteredData.length ? filteredData : [trayMinderInfo]}
                            getRowId={row => row?.serial_number}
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
                                // ...dataGridStyles,
                                '& .MuiDataGrid-footerContainer': {
                                    display: 'none'
                                }
                            }}
                        />
                    </Box>
                    <Divider sx={{ mt: 6, mb: 6 }} />
                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                        <Typography className="text-orange" variant='h4' sx={{ mb: 2, color: '#FDB615' }}>Image Archive</Typography>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={imageArchiveColumns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchImageText ? filteredImages.length : images.length
                                        }
                                    />
                                ),
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {searchImageText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={searchImageText ? filteredImages : images}
                            getRowId={row => row?.img_id}
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchImageText,
                                    clearSearch: () => handleSearchImage(''),
                                    onChange: event => handleSearchImage(event.target.value)
                                }
                            }}
                        // sx={dataGridStyles}
                        />
                    </Box>
                    <Divider sx={{ mt: 6, mb: 6 }} />

                    <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                        <Typography className="text-orange" variant='h4' sx={{ mb: 2, color: '#FDB615' }}>Notes</Typography>

                        <Box className="addNote" display="flex" flexDirection="row" sx={{ mb: 3 }}>

                            <CustomTextField
                                fullWidth
                                label="Add Note"
                                id="addNote"
                                value={note}
                                onChange={e => setNote(e.target.value)}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    border: '0',
                                    boxShadow: '0 0 0'
                                }}
                            />

                            <Button variant="contained" color="primary" onClick={handleSaveTrayMinderNote} sx={{
                                borderRadius: '0',
                                height: '36px',
                                padding: 2,
                                minWidth: 'fit-content'
                            }}>Save</Button>
                        </Box>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={notesColumns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData.length : notes.length
                                        }
                                    />
                                ),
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
                            rows={filteredData.length ? filteredData : notes}
                            getRowId={row => row?.note_id}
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
                <form onSubmit={handleSubmit(onSubmitTrayMinderImage)}>
                    <DialogContent sx={{ padding: 3 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                {/* <TextField
                                    fullWidth
                                    className="custom-file-label"
                                    type="file"
                                    helperText=""
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    variant="outlined"
                                    margin="normal"
                                /> */}
                                <Controller
                                    name="file"
                                    control={control}
                                    rules={{ required: 'Field is required' }}
                                    render={({ field: { onChange, ref }, fieldState }) => (
                                        <TextField
                                            fullWidth
                                            type="file"
                                            className="custom-file-label"

                                            inputRef={ref}
                                            onChange={(e) => {
                                                onChange(e.target.files?.[0])
                                            }}
                                            error={!!fieldState.error}
                                            helperText={fieldState.error?.message}
                                            variant="outlined"
                                            margin="normal"
                                            InputLabelProps={{
                                                shrink: true,
                                            }}
                                        />
                                        //         <TextField
                                        //     fullWidth
                                        //     className="custom-file-label"
                                        //     type="file"
                                        //     helperText=""
                                        //     InputLabelProps={{
                                        //         shrink: true,
                                        //     }}
                                        //     variant="outlined"
                                        //     margin="normal"
                                        // />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={6}>

                            </Grid>
                        </Grid>
                    </DialogContent>

                    <DialogActions sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 4 }} >
                        <Button variant='outlined' >Cancel</Button>
                        <Button variant='contained' type="submit" >Save</Button>
                    </DialogActions >
                </form>
            </Dialog>

        </div >
    )
}

export default index
