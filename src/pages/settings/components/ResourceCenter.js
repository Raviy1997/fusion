// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    Checkbox,
    FormGroup,
    FormControlLabel,
    RadioGroup,
    FormControl,
    FormLabel,
    Tab,
    CardHeader,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem
} from '@mui/material'

import * as source from 'src/views/forms/form-elements/autocomplete/AutocompleteSourceCode'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import MuiRadio from '@mui/material/Radio'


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

const Radio = props => {
    return (
        <MuiRadio
            {...props}
            disableRipple={true}
            sx={{ '& svg': { height: 18, width: 18 } }}
            checkedIcon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path fill='currentColor' d='M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z' />
                </svg>
            }
            icon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path
                        fill='currentColor'
                        d='M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z'
                    />
                </svg>
            }
        />
    )
}


const ResourceCenter = () => {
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
            flex: 0.125,
            field: 'actions',
            minWidth: 200,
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
                        <Icon icon='mdi:square-edit-outline' width={20} height={20} />
                    </IconButton>
                    <IconButton onClick={() => { }} sx={{
                        color: 'red', '&:hover': {
                            backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        },
                    }}>
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton>
                </Box>
            )
        },

    ]

    const formColumns = [
        {
            flex: 0.275,
            minWidth: 100,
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

                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.275,
            minWidth: 290,
            field: 'Url',
            headerName: 'Url',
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
            field: 'isActive',
            headerName: 'IsActive',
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
            minWidth: 100,
            field: 'Folder Name',
            headerName: 'Folder Name',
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
            minWidth: 150,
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
                        <Icon icon='mdi:square-edit-outline' width={20} height={20} />
                    </IconButton>
                    <IconButton onClick={() => { }} sx={{
                        color: 'red', '&:hover': {
                            backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        },
                    }}>
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton>
                </Box>
            )
        },

    ]


    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [open, setOpen] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openAddDocument, setOpenAddDocument] = useState(false)
    const [radioValue, setRadioValue] = useState('url');

    const handleClickOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)


    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)


    const handleAddDocument = () => setOpenAddDocument(true)
    const handleCloseDocument = () => setOpenAddDocument(false)

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }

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

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Document Folders
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Folder
                        </Button>

                    </Box>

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

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >

                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage Documentations
                        </Typography>
                        <Button variant='contained'
                            onClick={handleAddDocument}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add Document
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
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Folder
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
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
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Folder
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
                open={openAddDocument}
                onClose={handleCloseDocument}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Category
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseDocument}>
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

                    <FormControl>
                        <RadioGroup row defaultValue='url' aria-label='gender' name='customized-radios' onChange={handleChangeRadioButton}>
                            <FormControlLabel value='url' control={<Radio />} label='URL' />
                            <FormControlLabel value='embedCode' control={<Radio />} label='Embed Code' />
                        </RadioGroup>
                    </FormControl>

                    {radioValue === 'url' &&
                        <CustomTextField
                            fullWidth
                            label='URL'
                            name='url'
                            placeholder="Form Url"
                            sx={{ mb: 4 }}
                        />
                    }

                    {radioValue === 'embedCode' &&
                        <CustomTextField
                            fullWidth
                            label='Embed Code'
                            name='embedCode'
                            placeholder="Embed Code"
                            multiline
                            rows={4}
                            sx={{ mb: 4 }}
                        />
                    }
                    <CustomTextField
                        select
                        fullWidth
                        label='Icon'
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
                        label='Folder'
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

                    <Typography sx={{ mb: 4 }}>
                        Document Visibility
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
                    <Button onClick={handleCloseDocument} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Close</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseDocument} >
                        Save
                    </Button>
                </DialogActions >
            </Dialog>
        </>
    )
}


export default ResourceCenter
