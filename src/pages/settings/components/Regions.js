// ** React Imports
import { useEffect, useMemo, useState } from 'react'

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
    Typography,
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
import { DataGrid } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { regions } from 'src/hooks/settings/regions'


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

const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    portalLink: yup.string().url('Enter a valid URL').required('Training portal link is required'),
    distributors: yup.array().min(1, 'Please select at least one distributor'),
})


const Regions = () => {
    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'full_name',
            headerName: 'Region Name',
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
            type: 'date',
            minWidth: 120,
            headerName: 'Training Protal URL',
            field: 'start_date',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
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
                    <IconButton onClick={handleClickDeleteOpen} sx={{
                        color: 'red', '&:hover': {
                            backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        },
                    }}>
                        <Icon icon='mdi:delete-outline' width={20} height={20} />
                    </IconButton>
                </Box >
            )
        },

    ]

    const groupData = locationGroup()
    const regionList = regions()

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [open, setOpen] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openDeleteRegion, setOpenDeleteRegion] = useState(false)
    const [openExportAllRegions, setOpenExportAllRegions] = useState(false)

    const handleClickOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)

    const handleClickDeleteOpen = () => setOpenDeleteRegion(true)
    const handleClickDeleteClose = () => setOpenDeleteRegion(false)


    const handleClickExportOpen = () => setOpenExportAllRegions(true)
    const handleClickExportClose = () => setOpenExportAllRegions(false)

    const defaultDistributor = {
        locationGroup: 'All distributors, select one from the list',
        value: 'all',
    }

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        reset
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
            portalLink: '',
            distributors: [defaultDistributor]
        }
    })

    const onSubmit = (data) => {
        console.log('Form Data:', data)
        const formattedData = {
            region_name: data.name,
            tp_link: data.portalLink,
            distributor_lg_name_lg_id: data.distributors
        }
        regionList.addRegion(formattedData)

        reset()
        handleCloseAddRole()
    }

    useEffect(() => {
        groupData.fetchTrayMinders()
    }, [])

    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)

    const handleSearch = value => {
        setSearchText(value)
        const filtered = data.filter(row =>
            row.group_name.toLowerCase().includes(value.toLowerCase())
        )
        setFilteredData(filtered)
    }

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Region Lists
                        </Typography>

                        <Typography className="group-btn" variant='div' color='orange' sx={{ textAlign: 'end', alignItems: 'flex-end', display: 'flex', flexDirection: 'column', gap: 2, }}>
                            <Button variant='outlined' className="MuiButton-outlinedSecondary"
                                onClick={handleAddRoleClickOpen}
                            >
                                <Icon icon='mdi:plus'></Icon>
                                Add New Region
                            </Button>
                            <Button variant='outlined' className="MuiButton-outlinedSecondary"
                                onClick={handleClickExportOpen}
                            >
                                <Icon icon='mdi:tray-arrow-down'></Icon>
                                Export All Regions</Button>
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
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add New Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...register('name')}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                            sx={{ mb: 4 }}
                        />

                        <CustomTextField
                            fullWidth
                            label='Training Portal Link'
                            {...register('portalLink')}
                            error={!!errors.portalLink}
                            helperText={errors.portalLink?.message}
                            sx={{ mb: 4 }}
                        />

                        {/* <Controller
                            name='distributors'
                            control={control}
                            render={({ field }) => (
                                <CustomAutocomplete
                                    multiple
                                    sx={{ width: '100%', mb: 4 }}
                                    options={top100Films}
                                    filterSelectedOptions
                                    getOptionLabel={option => option.title || ''}
                                    value={field.value}
                                    onChange={(_, newValue) => field.onChange(newValue)}
                                    renderInput={params => (
                                        <CustomTextField
                                            {...params}
                                            // placeholder='Select from the list...'
                                            error={!!errors.distributors}
                                            helperText={errors.distributors?.message}
                                        />
                                    )}
                                />
                            )}
                        /> */}

                        <Controller
                            name='distributors'
                            control={control}
                            render={({ field }) => {
                                const optionsWithDefault = useMemo(() => {
                                    return [defaultDistributor, ...top100Films]
                                }, [top100Films])

                                const handleChange = (_, newValue) => {
                                    const selectedDefault = newValue?.some(opt => opt?.isDefault)

                                    if (selectedDefault) {
                                        field.onChange([defaultDistributor])
                                    } else {
                                        const filtered = newValue?.filter(opt => !opt?.isDefault) || []
                                        field.onChange(filtered)
                                    }
                                }

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        sx={{ width: '100%', mb: 4 }}
                                        options={optionsWithDefault}
                                        filterSelectedOptions
                                        getOptionLabel={option => option.locationGroup || option.title || ''}
                                        value={field.value}
                                        onChange={handleChange}
                                        renderInput={params => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributors"
                                                error={!!errors.distributors}
                                                helperText={errors.distributors?.message}
                                            />
                                        )}
                                    />
                                )
                            }}
                        />
                    </DialogContent>

                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >


            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <CustomTextField
                            fullWidth
                            label='Name'
                            {...register('name')}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                            sx={{ mb: 4 }}
                        />

                        <CustomTextField
                            fullWidth
                            label='Training Portal Link'
                            {...register('portalLink')}
                            error={!!errors.portalLink}
                            helperText={errors.portalLink?.message}
                            sx={{ mb: 4 }}
                        />

                        <Controller
                            name='distributors'
                            control={control}
                            render={({ field }) => {
                                const optionsWithDefault = useMemo(() => {
                                    return [defaultDistributor, ...top100Films]
                                }, [top100Films])

                                const handleChange = (_, newValue) => {
                                    const selectedDefault = newValue?.some(opt => opt?.isDefault)

                                    if (selectedDefault) {
                                        field.onChange([defaultDistributor])
                                    } else {
                                        const filtered = newValue?.filter(opt => !opt?.isDefault) || []
                                        field.onChange(filtered)
                                    }
                                }

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        sx={{ width: '100%', mb: 4 }}
                                        options={optionsWithDefault}
                                        filterSelectedOptions
                                        getOptionLabel={option => option.locationGroup || option.title || ''}
                                        value={field.value}
                                        onChange={handleChange}
                                        renderInput={params => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributors"
                                                error={!!errors.distributors}
                                                helperText={errors.distributors?.message}
                                            />
                                        )}
                                    />
                                )
                            }}
                        />
                    </DialogContent>

                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'>Close</Button>
                        <Button variant='contained' color='warning' type='submit'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog >


            <Dialog
                open={openDeleteRegion}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <Typography>Are you sure to delete this region ?</Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit'>Yes</Button>
                    </DialogActions >
                </form>
            </Dialog >


            <Dialog
                open={openExportAllRegions}
                onClose={handleClickExportClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Export All Regions
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickExportClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent >
                        <Typography>Are you sure to export all regions ?</Typography>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleClickExportClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit'>Yes</Button>
                    </DialogActions >
                </form>
            </Dialog >

        </>
    )
}
export default Regions
