// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import {
    Box,
    Paper,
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
    Radio,
    FormControl,
    FormLabel,
    Tab,
    CardHeader,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    CircularProgress
} from '@mui/material'

import * as source from 'src/views/forms/form-elements/autocomplete/AutocompleteSourceCode'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid } from '@mui/x-data-grid'
import CustomChip from 'src/@core/components/mui/chip'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'
import { userRoles } from 'src/hooks/settings/userRole'
import { distributors, useDistributors } from 'src/hooks/settings/distributorLocationGroups'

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


const schema = yup.object().shape({
    locationGroupName: yup.string().required('Location Group is required'),
})

const columns = [
    {
        flex: 0.1,
        minWidth: 50,
        field: 'id',
        headerName: '#Id',
        renderCell: params => {
            const { row } = params

            return (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {row.fblocationGroupID}
                        </Typography>
                    </Box>
                </Box>
            )
        }
    },
    {
        flex: 0.1,
        minWidth: 180,
        headerName: 'Role',
        field: 'role_name',
        valueGetter: params => new Date(params.value),
        renderCell: params => {
            const { row } = params
            return (
                <>
                    <Typography variant='body2' sx={{ color: 'text.primary' }} >
                        {row.locationGroupName}
                    </ Typography >
                </>)
        }
    },
    // {
    //     flex: 0.125,
    //     field: 'actions',
    //     minWidth: 180,
    //     headerName: 'Actions',
    //     sortable: false,
    //     renderCell: params => (
    //         <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //             <IconButton
    //                 onClick={() => handleClickEditOpen(params.row)}
    //                 sx={{
    //                     color: 'orange',
    //                     '&:hover': {
    //                         backgroundColor: 'rgba(255, 165, 0, 0.2)',
    //                     },
    //                 }}
    //             >
    //                 <Icon icon='mdi:square-edit-outline' width={20} height={20} />
    //             </IconButton>
    //         </Box>
    //     )
    // },

]




const paginationModel = { page: 0, pageSize: 5 };

const Distributors = () => {
    const distributorsLocationGroups = useDistributors()
    const { setLoading } = useSpinner()
    const [addLocationLoading, setAddLocationLoading] = useState(false);
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openAddLocation, setOpenAddLocation] = useState(false)


    // const handleAddLocationClickOpen = () => setOpenAddLocation(true)
    const handleCloseAddLocation = () => {
        reset()
        setOpenAddLocation(false)
    }



    useEffect(() => {
        distributorsLocationGroups.fetchLocationGroups()
    }, [])

    useEffect(() => {
        setLoading(distributorsLocationGroups.loading)
    }, [distributorsLocationGroups.loading, setLoading]);

    const locationGroupsData = distributorsLocationGroups?.locationGroups?.locationGroups || []

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            locationGroupName: '',
        }
    })

    const handleAddLocationClickOpen = () => {
        setOpenAddLocation(true);
    };


    // useEffect(() => {
    //     if (!openAddLocation) {
    //         reset({
    //             locationGroupName: '',
    //         });
    //     }
    // }, [openAddLocation, reset]);




    const onSubmit = async (data) => {
        try {
            setAddLocationLoading(true);
            const res = await distributorsLocationGroups.saveLocationGroup(data?.locationGroupName)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                handleCloseAddLocation()
            }
        }
        finally {
            setAddLocationLoading(false);
        }
    }

    const handleSearch = (value) => {
        setSearchText(value)

        if (value === '') {
            setFilteredData([])
            return
        }

        const lowercasedValue = value.toLowerCase()

        const filtered = locationGroupsData.filter((item) => {
            return (
                (item.locationGroupName && item.locationGroupName.toLowerCase().includes(lowercasedValue))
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
                        alignItems="center"
                        mb={5}
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Distributors
                        </Typography>

                        <Button variant='contained' onClick={handleAddLocationClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add
                        </Button>
                    </Box>

                    <Box className="cus-tabel-data">
                        <Paper sx={{ height: 400, width: '100%', boxShadow: '0 0 0', borderRadius: '0', overflow: 'overlay' }}>
                            <DataGrid
                                // autoHeight
                                columns={columns}
                                pageSizeOptions={[10, 25, 50, 100]}
                                paginationModel={paginationModel}
                                slots={{
                                    toolbar: QuickSearchToolbar,
                                    footer: () => (
                                        <CustomFooter
                                            totalRecords={
                                                searchText ? filteredData?.length : locationGroupsData?.length
                                            }
                                        />
                                    ),
                                    noRowsOverlay: () => (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                height: '100%',
                                                color: 'text.secondary',
                                                p: 2
                                            }}
                                        >
                                            <Typography className='no-data-table'>
                                                {searchText ? 'No matching records found.' : 'No data available'}
                                            </Typography>
                                        </Box>
                                    )
                                }}
                                onPaginationModelChange={setPaginationModel}
                                rows={searchText ? filteredData : locationGroupsData}
                                getRowId={row => row.locationGroupName}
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
                        </Paper>
                    </Box>
                </CardContent>
            </Card>


            {/* ADD LOCATION GROUP  MODAL */}
            <Dialog
                open={openAddLocation}
                onClose={handleCloseAddLocation}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible', } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add Location Group
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddLocation}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <DialogContent
                        sx={{
                            maxHeight: '70vh',
                            overflowY: 'auto',
                        }}>
                        <Controller
                            name="locationGroupName"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Location Group Name"
                                    error={Boolean(errors.locationGroupName)}
                                    helperText={errors.locationGroupName?.message}
                                    sx={{ mb: 4 }}
                                />
                            )}
                        />
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseAddLocation} variant='outlined'>Close</Button>
                        <Button
                            variant='contained'
                            color='warning'
                            type='submit'
                            disabled={addLocationLoading}
                        >
                            {addLocationLoading ? (
                                <>
                                    <CircularProgress
                                        size={20}
                                        color="inherit"
                                        sx={{ mr: 1 }}
                                    />
                                    Saving...
                                </>
                            ) : (
                                'Save'
                            )}
                        </Button>
                    </DialogActions >
                </form>
            </Dialog >
        </>

    );


}

export default Distributors

