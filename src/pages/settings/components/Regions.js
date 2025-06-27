// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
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
    MenuItem,
    Menu
} from '@mui/material'

import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { regions } from 'src/hooks/settings/regions'
import { CustomFooter } from 'src/@core/layouts/utils'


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


const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    portalLink: yup
        .string()
        .url('Enter a valid URL')
        .required('Training portal link is required'),
    distributors: yup
        .array()
        .of(
            yup.object({
                LocationGroupID: yup.string().required(),
                LocationGroupName: yup.string().required()
            })
        )
        .test('valid-distributors', 'Please select at least one distributor', function (value) {
            if (!Array.isArray(value) || value.length === 0) return false;

            if (value.length === 1 && value[0].LocationGroupID === "0") {
                return true;
            }

            const filtered = value.filter(opt => opt.LocationGroupID !== "0");
            return filtered.length > 0;
        })
})



const Regions = () => {
    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'region_name',
            headerName: 'Region Name',
            renderCell: params => {
                const { region_name } = params.row;

                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {region_name}
                        </Typography>
                    </Box>
                );
            }
        },
        {
            flex: 0.4,
            minWidth: 250,
            headerName: 'Training Portal URL',
            field: 'training_portal_url',
            renderCell: params => (
                <Typography
                    variant='body2'
                    component="a"
                    href={params.row.training_portal_url}
                    target="_blank"
                    sx={{ color: 'primary.main', textDecoration: 'underline' }}
                >
                    {params.row.training_portal_url}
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
                <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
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
    ];


    const groupData = locationGroup()
    const regionList = regions()
    const { setLoading } = useSpinner()


    useEffect(() => {
        groupData.fetchTrayMinders()
        regionList.fetchRegions()
    }, [])
    console.log(groupData.loading, regionList.loading)

    useEffect(() => {
        setLoading(groupData.loading || regionList.loading);
    }, [groupData.loading, regionList.loading, setLoading]);



    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openEdit, setOpenEdit] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [openDeleteRegion, setOpenDeleteRegion] = useState(false)
    const [openExportAllRegions, setOpenExportAllRegions] = useState(false)
    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)


    const handleEditClose = () => {
        reset()
        setOpenEdit(false)
    }

    const handleClickDeleteOpen = () => setOpenDeleteRegion(true)
    const handleClickDeleteClose = () => setOpenDeleteRegion(false)


    const handleClickExportOpen = () => setOpenExportAllRegions(true)
    const handleClickExportClose = () => setOpenExportAllRegions(false)


    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }


    const locationGroupsData = groupData?.trayMinders?.location_groups || [];
    const regionsData = regionList?.trayMinders?.data || [];

    const defaultOption = {
        LocationGroupID: "0",
        LocationGroupName: "All distributors, select one from the list",
        isDefault: true,
    };

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];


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
            distributors: [defaultOption]
        }
    })

    const onSubmit = async (data) => {
        let selectedDistributors = data.distributors;

        const isOnlyDefaultSelected =
            selectedDistributors.length === 1 &&
            selectedDistributors[0]?.LocationGroupID === "0";

        if (isOnlyDefaultSelected) {
            selectedDistributors = locationGroupsData;
        }

        const formattedData = {
            region_name: data.name,
            tp_link: data.portalLink,
            distributor_lg_name_lg_id: selectedDistributors
        }

        const res = await regionList.addRegion(formattedData)
        if (res.messageCode === 200) {
            reset()
            handleCloseAddRole()
        }
    }



    const handleEdit = (row) => {
        const distributorIDs = row.distributors.map(id => id.toString())

        const matchedDistributors = updatedLocationGroupsData.filter(opt =>
            distributorIDs.includes(opt.LocationGroupID.toString())
        )
        setValue('name', row.region_name)
        setValue('portalLink', row.training_portal_url)
        setValue('distributors', matchedDistributors.length > 0 ? matchedDistributors : [defaultOption])

        setOpenEdit(true)
    }

    const handleEditRegionSubmit = async (data) => {
        let selectedDistributors = data.distributors;

        const isOnlyDefaultSelected =
            selectedDistributors.length === 1 &&
            selectedDistributors[0]?.LocationGroupID === "0";

        if (isOnlyDefaultSelected) {
            selectedDistributors = locationGroupsData;
        }

        const formattedData = {
            region_id: selectedRow?.regionID,
            region_name: data.name,
            tp_link: data.portalLink,
            distributor_lg_name_lg_id: selectedDistributors
        }
        console.log(formattedData)
        const res = await regionList.updateRegion(formattedData)
        if (res.messageCode === 200) {
            reset()
            handleEditClose()
        }
    }


    const handleDeleteRegionSubmit = async (e) => {
        e.preventDefault()

        if (selectedRow?.regionID) {
            const res = await regionList.deleteRegion(selectedRow.regionID)
            if (res.messageCode === 200) {
                handleClickDeleteClose()
                setSelectedRow(null)
            }
        }
    }



    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)

    const handleSearch = (value) => {
        setSearchText(value)
        const trimmedValue = value.trim().toLowerCase()

        const filtered = regionsData.filter(row => {
            return (
                row.region_name?.toLowerCase().includes(trimmedValue) ||
                row.training_portal_url?.toLowerCase().includes(trimmedValue) ||
                row.regionID?.toString().includes(trimmedValue)
            )
        })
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
                            {/* <Button variant='outlined' className="MuiButton-outlinedSecondary"
                                onClick={handleClickExportOpen}
                            >
                                <Icon icon='mdi:tray-arrow-down'></Icon>
                                Export All Regions</Button> */}
                        </Typography>
                    </Box>
                    <Box className="cus-tabel-data">

                        <DataGrid
                            autoHeight
                            columns={columns}
                            rows={searchText ? filteredData : regionsData}
                            getRowId={(row) => row.regionID}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            onPaginationModelChange={setPaginationModel}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : regionsData?.length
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
                                    onChange: (event) => handleSearch(event.target.value)
                                }
                            }}
                        />

                        <Menu
                            id='simple-menu'
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                        >
                            <MenuItem onClick={() => {
                                handleEdit(selectedRow)
                                handleMenuClose()
                            }}>
                                View / Edit
                            </MenuItem>
                            <MenuItem onClick={() => {
                                handleClickDeleteOpen()
                                handleMenuClose()
                            }}>
                                Delete
                            </MenuItem>
                        </Menu>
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
                    <DialogContent>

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
                            name="distributors"
                            control={control}
                            render={({ field }) => {
                                const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedLocationGroupsData}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributors"
                                                error={!!errors.distributors}
                                                helperText={errors.distributors?.message}
                                            />
                                        )}
                                    />
                                );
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
                open={openEdit}
                onClose={handleEditClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Region
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleEditClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(handleEditRegionSubmit)} noValidate>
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
                            name="distributors"
                            control={control}
                            render={({ field }) => {
                                const defaultOption = updatedLocationGroupsData.find(opt => opt.isDefault);

                                const handleChange = (_, newValue = []) => {
                                    const justSelected = newValue.at(-1);

                                    if (justSelected?.isDefault) {
                                        field.onChange([defaultOption]);
                                        return;
                                    }

                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                    field.onChange(filtered);
                                };

                                const value = field.value || [];

                                return (
                                    <CustomAutocomplete
                                        multiple
                                        options={updatedLocationGroupsData}
                                        filterSelectedOptions={false}
                                        sx={{ width: '100%', mb: 4 }}
                                        getOptionLabel={(option) => option?.LocationGroupName || option.label || ''}
                                        value={value}
                                        onChange={handleChange}
                                        isOptionEqualToValue={(option, value) => option.LocationGroupID === value.LocationGroupID}
                                        renderInput={(params) => (
                                            <CustomTextField
                                                {...params}
                                                label="Distributors"
                                                error={!!errors.distributors}
                                                helperText={errors.distributors?.message}
                                            />
                                        )}
                                    />
                                );
                            }}
                        />
                    </DialogContent>

                    <DialogActions >
                        <Button onClick={handleEditClose} variant='outlined'>Close</Button>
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

                <form onSubmit={handleDeleteRegionSubmit} noValidate>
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
