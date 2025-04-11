import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, Checkbox } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'



const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8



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



const MergeWithModal = ({ open, handleOpen, handleClose }) => {

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'full_name',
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
            flex: 0.275,
            minWidth: 290,
            field: 'address',
            headerName: 'Address',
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
            minWidth: 290,
            field: 'phone',
            headerName: 'Phone #',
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
            minWidth: 290,
            field: 'email',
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
        }
    ]

    const formColumns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'full_name',
            headerName: 'Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                            <Checkbox />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                    {row.full_name}
                                </Typography>
                                <Typography noWrap variant='caption'>
                                    {row.email}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            minWidth: 290,
            field: 'address',
            headerName: 'Address',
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
            minWidth: 290,
            field: 'phone',
            headerName: 'Phone #',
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
            minWidth: 290,
            field: 'email',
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
        }

    ]


    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openn, setOpen] = useState(false)
    const [openAddCategory, setOpenAddCategory] = useState(false)
    const [openAddForm, setOpenAddForm] = useState(false)
    const [radioValue, setRadioValue] = useState('url');

    const handleClickOpen = () => setOpen(true)
    const handleClosee = () => setOpen(false)


    const handleOpenAddCategory = () => setOpenAddCategory(true)
    const handleCloseAddRole = () => setOpenAddCategory(false)


    const handleOpenAddForm = () => setOpenAddForm(true)
    const handleCloseAddForm = () => setOpenAddForm(false)

    const handleChangeRadioButton = (event) => {
        setRadioValue(event.target.value);
    };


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
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Merge With AARON BEAN
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='h5' color='orange' sx={{ mb: 4 }}>
                        Already Merged Doctors
                    </Typography>

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{ toolbar: QuickSearchToolbar, footer: () => <CustomFooter totalRecords={filteredData.length || data.length} /> }}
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
                    <Typography sx={{ marginTop: '40px', marginBottom: '40px' }}><hr /></Typography>
                    <Typography variant='h5' color='orange' sx={{ mb: 4 }}>
                        Merge Doctors

                    </Typography>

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
                </DialogContent>
                <DialogActions >
                    <Button onClick={handleClose} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleClose} >
                        Merge
                    </Button>
                </DialogActions >
            </Dialog>
        </div>
    )
}

export default MergeWithModal
