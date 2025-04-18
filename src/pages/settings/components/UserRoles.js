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


const UserRoles = () => {

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'full_name',
            headerName: '#Id',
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
            headerName: 'Role',
            field: 'start_date',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.start_date}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'salary',
            headerName: 'Description',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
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
                    <IconButton onClick={handleDeleteRole} sx={{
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
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
    const [open, setOpen] = useState(false)
    const [openAddRole, setOpenAddRole] = useState(false)
    const [deleteRole, setDeleteRole] = useState(false)

    const handleClickOpen = () => setOpen(true)
    const handleClose = () => setOpen(false)


    const handleAddRoleClickOpen = () => setOpenAddRole(true)
    const handleCloseAddRole = () => setOpenAddRole(false)
    const handleDeleteRole = () => setDeleteRole(true)
    const handleCloseDeleteRole = () => setDeleteRole(false)

    const [formData, setFormData] = useState({
        role: '',
        description: '',
        accessibility: {}
    });

    console.log(formData)



    // const handleChange = (e, menuID, itemId) => {
    //     const { checked } = e.target;

    //     setFormData(prevState => {
    //         const updatedData = { ...prevState };

    //         if (!Array.isArray(updatedData.accessibility[menuID])) {
    //             updatedData.accessibility[menuID] = [];
    //         }

    //         if (checked) {
    //             if (!updatedData.accessibility[menuID].includes(itemId)) {
    //                 updatedData.accessibility[menuID].push(itemId);
    //             }
    //         } else {
    //             updatedData.accessibility[menuID] = updatedData.accessibility[menuID].filter(
    //                 id => id !== itemId
    //             );

    //             if (updatedData.accessibility[menuID].length === 0) {
    //                 delete updatedData.accessibility[menuID];
    //             }
    //         }

    //         return updatedData;
    //     });

    //     console.log(`menuID: ${menuID}, itemId: ${itemId}, checked: ${checked}`);
    // };


    // const handleChange = (e, menuID = null, itemId = null) => {
    //     const { name, value, checked } = e.target;

    //     setFormData(prevState => {
    //         const updatedData = { ...prevState };

    //         if (name) {
    //             // Handle text input (role and description)
    //             updatedData[name] = value;
    //         } else if (menuID !== null && itemId !== null) {
    //             // Handle checkbox input (accessibility)
    //             if (!Array.isArray(updatedData.accessibility[menuID])) {
    //                 updatedData.accessibility[menuID] = [];
    //             }

    //             if (checked) {
    //                 if (!updatedData.accessibility[menuID].includes(itemId)) {
    //                     updatedData.accessibility[menuID].push(itemId);
    //                 }
    //             } else {
    //                 updatedData.accessibility[menuID] = updatedData.accessibility[menuID].filter(
    //                     id => id !== itemId
    //                 );

    //                 if (updatedData.accessibility[menuID].length === 0) {
    //                     delete updatedData.accessibility[menuID];
    //                 }
    //             }
    //         }

    //         return updatedData;
    //     });

    //     console.log(formData);
    // };

    const handleChange = (e, menuID = null, itemId = null) => {
        const { name, value, checked } = e.target;

        setFormData(prevState => {
            const updatedData = { ...prevState };

            if (name) {
                // Handle text input (role and description)
                updatedData[name] = value;
            } else if (menuID !== null && itemId !== null) {
                // Handle checkbox input (accessibility)
                if (!Array.isArray(updatedData.accessibility[menuID])) {
                    updatedData.accessibility[menuID] = [];
                }

                if (checked) {
                    if (!updatedData.accessibility[menuID].includes(itemId)) {
                        updatedData.accessibility[menuID].push(itemId);
                    }
                } else {
                    updatedData.accessibility[menuID] = updatedData.accessibility[menuID].filter(
                        id => id !== itemId
                    );
                }
            }

            // Remove all instances of 0 from accessibility arrays without deleting keys
            Object.keys(updatedData.accessibility).forEach(menuID => {
                updatedData.accessibility[menuID] = updatedData.accessibility[menuID].filter(id => id !== 0);
            });

            return updatedData;
        });

        console.log(formData);
    };




    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2}
                        className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Manage User Roles
                        </Typography>

                        <Button variant='contained'
                            onClick={handleAddRoleClickOpen}
                        >
                            <Icon icon='mdi:plus'></Icon>
                            Add
                        </Button>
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
                sx={{ '& .MuiDialog-paper': { overflow: 'visible', } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={(e) => {
                    e.preventDefault()
                    handleCloseAddRole()
                }}>
                    <DialogContent
                        sx={{
                            maxHeight: '70vh',
                            overflowY: 'auto',
                        }}>
                        <CustomTextField
                            fullWidth
                            label='Role'
                            name='role'
                            value={formData.role}
                            onChange={handleChange}
                            sx={{ mb: 4 }}
                        />
                        <CustomTextField
                            fullWidth
                            label='Description'
                            name='description'
                            value={formData.description}
                            onChange={handleChange}
                            sx={{ mb: 4 }}
                        />
                        <Typography>
                            Choose User Accessibility
                        </Typography>
                        <FormGroup>
                            <FormControlLabel
                                label="Dashboard"
                                control={
                                    <Checkbox
                                        onChange={(e) => handleChange(e, 1, 0, 'Dashboard')}

                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />

                            {/* Products */}
                            <FormControlLabel
                                label="Products"
                                control={
                                    <Checkbox
                                        onChange={(e) => handleChange(e, 2, 0, 'Products')}

                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />

                            {/* Tray Minder */}
                            <FormControlLabel
                                label="Tray Minder"
                                control={
                                    <Checkbox
                                        onChange={(e) => handleChange(e, 13, 0, 'TrayMinder')}
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />

                            <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                Orders
                            </Typography>

                            <FormGroup>
                                <FormControlLabel
                                    label="Sales Orders"
                                    control={
                                        <Checkbox
                                            onChange={(e) => handleChange(e, 14, 0, 'Sales Orders')}

                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="Saved Orders"
                                        control={
                                            <Checkbox
                                                onChange={(e) => handleChange(e, 14, 1, 'Saved Orders')}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />

                                    {/* Submitted Orders */}
                                    <FormControlLabel
                                        label="Submitted Orders"
                                        control={
                                            <Checkbox
                                                onChange={(e) => handleChange(e, 14, 2, 'Submitted Orders')}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />

                                    {/* Create New Order */}
                                    <FormControlLabel
                                        label="Create New Order"
                                        control={
                                            <Checkbox
                                                onChange={(e) => handleChange(e, 14, 3, 'Create New Order')}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Override Requests"
                                        control={
                                            <Checkbox
                                                onChange={(e) => handleChange(e, 14, 4, 'Override Requests')}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                            </FormGroup>

                            <FormGroup>
                                <FormControlLabel
                                    label="Inventory Orders"
                                    control={
                                        <Checkbox
                                            onChange={(e) => handleChange(e, 5, 0, 'Inventory Orders')}
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="Saved Orders"
                                        control={
                                            <Checkbox
                                                onChange={(e) => handleChange(e, 5, 1, 'Saved Orders')}

                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Submitted Orders"
                                        control={
                                            <Checkbox
                                                name="Submitted Orders"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Create New Order"
                                        control={
                                            <Checkbox
                                                name="Create New Order"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                            </FormGroup>

                            <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                Reports
                            </Typography>

                            <FormGroup>
                                <FormControlLabel
                                    label="Sales"
                                    control={
                                        <Checkbox
                                            name="Sales"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="Commission Summary"
                                        control={
                                            <Checkbox
                                                name="Commission Summary"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Order Summary"
                                        control={
                                            <Checkbox
                                                name="Order Summary"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Itemized Sales"
                                        control={
                                            <Checkbox
                                                name="Itemized Sales"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                            </FormGroup>

                            <FormGroup>
                                <FormControlLabel
                                    label="Inventory"
                                    control={
                                        <Checkbox
                                            name="Inventory"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="Available For Sale"
                                        control={
                                            <Checkbox
                                                name="Available For Sale"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                                <FormControlLabel
                                    label="Miscellaneous"
                                    control={
                                        <Checkbox
                                            name="Miscellaneous"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="Sales Order With Prcing"
                                        control={
                                            <Checkbox
                                                name="Sales Order With Prcing"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Sales Order Without Prcing"
                                        control={
                                            <Checkbox
                                                name="Sales Order Without Prcing"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="Royalty Report"
                                        control={
                                            <Checkbox
                                                name="Royalty Report"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                                <FormControlLabel
                                    label="Doctor Trends"
                                    control={
                                        <Checkbox
                                            name="Doctor Trends"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </FormGroup>
                            <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                Other
                            </Typography>

                            <FormGroup>
                                <FormControlLabel
                                    label="My Team"
                                    control={
                                        <Checkbox
                                            name="My Team"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                    <FormControlLabel
                                        label="My Distributor"
                                        control={
                                            <Checkbox
                                                name="My Distributor"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="My Physicians"
                                        control={
                                            <Checkbox
                                                name="My Physicians"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                    <FormControlLabel
                                        label="My Facilities"
                                        control={
                                            <Checkbox
                                                name="My Facilities"
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                            />
                                        }
                                    />
                                </Box>
                                <FormControlLabel
                                    label="Forms"
                                    control={
                                        <Checkbox
                                            name="Forms"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Resource Center"
                                    control={
                                        <Checkbox
                                            name="Resource Center"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </FormGroup>
                            <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                                Training Portal
                            </Typography>

                            <FormGroup>
                                <FormControlLabel
                                    label="Training Portal"
                                    control={
                                        <Checkbox
                                            name="Training Portal"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />


                            </FormGroup>
                        </FormGroup>
                    </DialogContent>
                    <DialogActions >
                        <Button onClick={handleCloseAddRole} variant='outlined'
                        // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                        >Close</Button>
                        <Button variant='contained' color='warning' type='submit'>
                            Save
                        </Button>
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
                        Edit User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <CustomTextField
                        fullWidth
                        label='Role'
                        name='role'
                        // value={formData.locationGroup}
                        // onChange={handleChange}
                        sx={{ mb: 4 }}
                    />
                    <CustomTextField
                        fullWidth
                        label='Description'
                        name='description'
                        // value={formData.addressName}
                        // onChange={handleChange}
                        sx={{ mb: 4 }}
                    />
                    <Typography>
                        Choose User Accessibility
                    </Typography>
                    <FormGroup>
                        <FormControlLabel
                            label='Dashboard'
                            control={
                                <Checkbox
                                    name='Dashboard'
                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                />
                            }
                        />
                        <FormControlLabel
                            label='Products'
                            control={
                                <Checkbox
                                    name='Products'
                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                />
                            }
                        />
                        <FormControlLabel
                            label='TrayMinder'
                            control={
                                <Checkbox
                                    name='TrayMinder'
                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' }, '& svg': { height: 20, width: 20 } }}
                                />
                            }
                        />

                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                            Orders
                        </Typography>

                        <FormGroup>
                            <FormControlLabel
                                label="Sales Orders"
                                control={
                                    <Checkbox
                                        name="Sales Orders"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="Saved Orders"
                                    control={
                                        <Checkbox
                                            name="Saved Orders"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Submitted Orders"
                                    control={
                                        <Checkbox
                                            name="Submitted Orders"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Create New Order"
                                    control={
                                        <Checkbox
                                            name="Create New Order"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Override Requests"
                                    control={
                                        <Checkbox
                                            name="Override Requests"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                        </FormGroup>

                        <FormGroup>
                            <FormControlLabel
                                label="Inventory Orders"
                                control={
                                    <Checkbox
                                        name="Inventory Orders"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="Saved Orders"
                                    control={
                                        <Checkbox
                                            name="Saved Orders"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Submitted Orders"
                                    control={
                                        <Checkbox
                                            name="Submitted Orders"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Create New Order"
                                    control={
                                        <Checkbox
                                            name="Create New Order"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                        </FormGroup>

                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                            Reports
                        </Typography>

                        <FormGroup>
                            <FormControlLabel
                                label="Sales"
                                control={
                                    <Checkbox
                                        name="Sales"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="Commission Summary"
                                    control={
                                        <Checkbox
                                            name="Commission Summary"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Order Summary"
                                    control={
                                        <Checkbox
                                            name="Order Summary"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Itemized Sales"
                                    control={
                                        <Checkbox
                                            name="Itemized Sales"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                        </FormGroup>

                        <FormGroup>
                            <FormControlLabel
                                label="Inventory"
                                control={
                                    <Checkbox
                                        name="Inventory"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="Available For Sale"
                                    control={
                                        <Checkbox
                                            name="Available For Sale"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                            <FormControlLabel
                                label="Miscellaneous"
                                control={
                                    <Checkbox
                                        name="Miscellaneous"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="Sales Order With Prcing"
                                    control={
                                        <Checkbox
                                            name="Sales Order With Prcing"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Sales Order Without Prcing"
                                    control={
                                        <Checkbox
                                            name="Sales Order Without Prcing"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="Royalty Report"
                                    control={
                                        <Checkbox
                                            name="Royalty Report"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                            <FormControlLabel
                                label="Doctor Trends"
                                control={
                                    <Checkbox
                                        name="Doctor Trends"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                        </FormGroup>
                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                            Other
                        </Typography>

                        <FormGroup>
                            <FormControlLabel
                                label="My Team"
                                control={
                                    <Checkbox
                                        name="My Team"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
                                <FormControlLabel
                                    label="My Distributor"
                                    control={
                                        <Checkbox
                                            name="My Distributor"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="My Physicians"
                                    control={
                                        <Checkbox
                                            name="My Physicians"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                                <FormControlLabel
                                    label="My Facilities"
                                    control={
                                        <Checkbox
                                            name="My Facilities"
                                            sx={{
                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                '& svg': { height: 20, width: 20 }
                                            }}
                                        />
                                    }
                                />
                            </Box>
                            <FormControlLabel
                                label="Forms"
                                control={
                                    <Checkbox
                                        name="Forms"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                            <FormControlLabel
                                label="Resource Center"
                                control={
                                    <Checkbox
                                        name="Resource Center"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />
                        </FormGroup>
                        <Typography color="orange" gutterBottom sx={{ marginBottom: 0 }}>
                            Training Portal
                        </Typography>

                        <FormGroup>
                            <FormControlLabel
                                label="Training Portal"
                                control={
                                    <Checkbox
                                        name="Training Portal"
                                        sx={{
                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                            '& svg': { height: 20, width: 20 }
                                        }}
                                    />
                                }
                            />


                        </FormGroup>
                    </FormGroup>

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
                open={deleteRole}
                onClose={handleCloseDeleteRole}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete User Role
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseDeleteRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>
                        Are you sure to delete this role?
                    </Typography>

                </DialogContent>
                <DialogActions >
                    <Button onClick={handleCloseDeleteRole} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >No</Button>
                    <Button variant='contained' color='warning' onClick={handleCloseDeleteRole} >
                        Yes
                    </Button>
                </DialogActions >
            </Dialog >
        </>
    )
}

export default UserRoles
