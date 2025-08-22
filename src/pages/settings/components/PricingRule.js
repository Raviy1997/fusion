// ** React Imports
import { useEffect, useRef, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { hospitalGroup } from 'src/hooks/settings/hospitalGroup'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import Link from 'next/link'



const groupSchema = yup.object().shape({
    groupName: yup.string().required('Group name is required'),
})

const pricingRuleSchema = yup.object().shape({
    file: yup
        .mixed()
        .required('File is required')
        .test('fileType', 'Only .xlsx files are accepted', value =>
            value && value.name?.endsWith('.xlsx')
        )
})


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

const PricingRule = () => {
    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'group_name',
            headerName: 'Group Name',
            renderCell: params => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {params.row.group_name}
                </Typography>
            )
        },
        {
            flex: 0.125,
            field: 'actions',
            minWidth: 200,
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                        aria-controls='simple-menu'
                        aria-haspopup='true'
                        onClick={(e) => handleClick(e, params.row)}
                    >
                        <Icon icon='mdi:dots-vertical' width={20} height={20} />
                    </Button>

                </Box>

            )
        }
    ]

    const groups = hospitalGroup()
    const { setLoading } = useSpinner()


    useEffect(() => {
        groups.fetchHospitalGroups()
    }, [])

    useEffect(() => {
        setLoading(groups.loading)
    }, [groups.loading, setLoading])

    const tableData = groups.hospitalGroups.pricingGroupList || []
    const data = tableData.map(row => ({ ...row, id: row.groupID }))

    const handleSearch = value => {
        setSearchText(value)
        const filtered = data.filter(row =>
            row.group_name.toLowerCase().includes(value.toLowerCase())
        )
        setFilteredData(filtered)
    }

    const {
        control: groupControl,
        handleSubmit: handleGroupSubmit,
        setValue: setGroupValue,
        formState: { errors: groupErrors },
        reset,
    } = useForm({
        resolver: yupResolver(groupSchema),
        defaultValues: {
            groupName: '',
            groupID: null
        }
    })

    const {
        control: pricingControl,
        handleSubmit: handlePricingSubmit,
        formState: { errors: pricingErrors },
        reset: pricingReset
    } = useForm({
        resolver: yupResolver(pricingRuleSchema),
        defaultValues: {
            file: null
        }
    })


    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [open, setOpen] = useState(false)

    const [openAddRole, setOpenAddRole] = useState(false)
    const [editRow, setEditRow] = useState(null)
    const [selectedFile, setSelectedFile] = useState(null)
    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [openDeleteGroup, setOpenDeleteGroup] = useState(false)


    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }

    const handleAddRoleClickOpen = () => {
        reset()
        setOpenAddRole(true)
    }

    const handleCloseAddRole = () => {
        reset()
        setOpenAddRole(false)
    }

    const handleEdit = row => {
        setGroupValue('groupName', row.group_name)
        setGroupValue('groupID', row.groupID)
        setEditRow(row)
        setOpen(true)
    }
    const handleClose = () => {
        reset()
        setOpen(false)
    }

    const onSubmitAdd = async (data) => {
        console.log('Add Group Data:', data)

        const response = await groups.createHospitalGroup(data.groupName)
        if (response.messageCode === 200) {
            groups.fetchHospitalGroups()
            handleCloseAddRole()
        }
    }

    const onSubmitEdit = async (formData) => {
        const payloadData = {
            groupID: editRow?.groupID,
            groupName: formData.groupName
        }


        const response = await groups.updateHospitalGroup(payloadData)
        if (response.messageCode === 200) {
            groups.fetchHospitalGroups()
            handleClose()
        }
    }

    const fileInputRef = useRef(null)

    const onSubmitUploadPricingRule = async (data) => {
        console.log(data)
        console.log('Upload File Data:', data)

        const response = await groups.uploadPricingRule(data)
        if (response.messageCode === 200) {
            pricingReset()
            if (fileInputRef.current) {
                fileInputRef.current.value = null
            }
            setSelectedFile(null)
            console.log('File uploaded successfully')
        }
    }

    const handleClickDeleteOpen = () => {
        setOpenDeleteGroup(true)
    }

    const handleClickDeleteClose = () => {
        setOpenDeleteGroup(false)

    }

    const handleConfirmDelete = async () => {
        const id = selectedRow?.groupID
        if (!id) return

        const res = await groups.deleteHospitalGroup(id)
        if (res?.messageCode === 200) {
            setOpenDeleteGroup(false)
            handleClose()
        }
    }


    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Pricing Rule
                        </Typography>

                        <form onSubmit={handlePricingSubmit(onSubmitUploadPricingRule)}>
                            <Grid container>
                                <Grid item sm={8} xs={12} md={6}>
                                    <Controller
                                        name="file"
                                        control={pricingControl}
                                        rules={{
                                            required: 'Please select a valid .xlsx file'
                                        }}
                                        render={({ field: { onChange, ref } }) => (
                                            <TextField
                                                sx={{ mb: 0 }}
                                                fullWidth
                                                className="custom-file-label"
                                                type="file"
                                                error={!!pricingErrors.file}
                                                helperText={pricingErrors.file?.message || ''}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                                inputProps={{
                                                    accept: '.xlsx'
                                                }}
                                                inputRef={fileInputRef}
                                                onChange={e => {
                                                    const file = e.target.files[0]
                                                    onChange(file)
                                                    setSelectedFile(file)
                                                }}
                                                variant="outlined"
                                                margin="normal"
                                                rules={{
                                                    required: 'Please select a valid .xlsx file'
                                                }}
                                            />
                                        )}
                                    />
                                    <Box className="capCodes Download" sx={{ display: 'flex', gap: '2px', alignItem: 'center', mb: 5 }}>
                                        <Icon icon='mdi:file-excel-outline' width={20} height={20} />
                                        <Link href="https://dev-myaccount-api.fusionorthopedics.com/media/price_list_master/Fusion%20Orthopedics%20Price%20List%20Master%20No%20Headers.xlsx" target="_blank" download=""> Download Current Spreadsheet</Link>
                                    </Box>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="warning"
                                        sx={{ mt: 2 }}
                                    >
                                        Save
                                    </Button>
                                </Grid>

                                <Grid item xs={12}>

                                </Grid>
                            </Grid>
                        </form>

                        <Typography sx={{ marginTop: '20px', marginBottom: '20px' }}><hr /></Typography>
                    </Box>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Hospital Groups
                        </Typography>
                        <Button variant='outlined' className="MuiButton-outlinedSecondary"
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add New Group
                        </Button>
                    </Box>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[7, 10, 25, 50]}
                            paginationModel={paginationModel}
                            onPaginationModelChange={setPaginationModel}
                            rows={searchText ? filteredData : data}
                            getRowId={row => row.groupID}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : data?.length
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
                            slotProps={{
                                baseButton: { variant: 'outlined' },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleSearch(''),
                                    onChange: event => handleSearch(event.target.value)
                                }
                            }}
                        />
                        <Menu
                            id='simple-menu'
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                        >
                            <MenuItem
                                onClick={() => {
                                    handleEdit(selectedRow)
                                    handleMenuClose()
                                }}
                            >
                                View / Edit
                            </MenuItem>
                            <MenuItem
                                onClick={() => {
                                    handleClickDeleteOpen(selectedRow)
                                    handleMenuClose()
                                }}
                            >
                                Delete
                            </MenuItem>
                        </Menu>

                    </Box>
                </CardContent >
            </Card >


            <Dialog
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h4' component='span' color="white">
                        Add New Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Controller
                        name='groupName'
                        control={groupControl}
                        render={({ field }) => (
                            <CustomTextField
                                {...field}
                                fullWidth
                                label='Group Name'
                                error={!!groupErrors.groupName}
                                helperText={groupErrors.groupName?.message}
                                sx={{ mb: 4 }}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                    <Button variant='contained' color='warning' onClick={handleGroupSubmit(onSubmitAdd)}>Save</Button>
                </DialogActions>
            </Dialog >


            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Controller
                        name='groupName'
                        control={groupControl}
                        render={({ field }) => (
                            <CustomTextField
                                {...field}
                                fullWidth
                                label='Group Name'
                                error={!!groupErrors.groupName}
                                helperText={groupErrors.groupName?.message}
                                sx={{ mb: 4 }}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} variant='outlined'>Close</Button>
                    <Button variant='contained' color='warning' onClick={handleGroupSubmit(onSubmitEdit)}>Save</Button>
                </DialogActions>
            </Dialog >


            <Dialog
                open={openDeleteGroup}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography>Are you sure to delete this group ?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' onClick={handleConfirmDelete}>
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default PricingRule
