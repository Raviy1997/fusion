import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography,
    ListItemIcon,
    ListItemText,
    Chip
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { useEffect, useRef, useState } from 'react'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import DeleteOrderModal from './components/savedOrdersModal/DeleteOrderModal'
import EditItemsModal from './components/savedOrdersModal/EditItemsModal'
import EditOrderModal from './components/savedOrdersModal/EditOrderModal'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'



const savedOrders = () => {

    const inventory = useinventory()
    const { setLoading } = useSpinner()
    const reports = useSalesReports()
    const prevIdsRef = useRef([]);

    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    useEffect(() => {
        inventory.fetchSavedOrders()
    }, [])

    useEffect(() => {
        setLoading(inventory.loading);
    }, [inventory.loading]);


    const savedOrders = inventory?.savedOrders?.data?.orders || []
    console.log(inventory?.savedOrders?.data, "inventory?.savedOrders?.data")

    const locationGroupsData = inventory?.savedOrders?.data?.location_groups || [];
    const allLocationGroupIds = inventory?.savedOrders?.data?.all_location_group_ids

    const isSalesRep = inventory?.savedOrders?.data?.my_role === 'Sales Rep'
    const myRole = inventory?.savedOrders?.data?.my_role
    const selectedLgId = inventory?.savedOrders?.data?.selected_lg_id
    const selectedSalesPersonRaw = inventory?.savedOrders?.data?.selected_sales_person;
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = inventory?.savedOrders?.data?.sales_persons || [];


    const selectedLocation = locationGroupsData.find(
        loc => String(loc.id) === selectedLgId
    );

    const selectedSalesPersonId = selectedSalesPersonRaw?.replace(/[\[\]']+/g, '') || '';


    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'fromLocationGroup',
            headerName: 'From LocationGroup',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.fromLocationGroup}
                            </Typography>

                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            type: 'toLocationGroup',
            minWidth: 120,
            headerName: 'To LocationGroup',
            field: 'start_date',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.toLocationGroupName}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'salesPerson',
            headerName: 'SalesPerson',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salesperson}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'items',
            headerName: 'Items',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.num_product}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'dateNeededBy',
            headerName: 'Date Needed By',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.date_needed_by}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'lastUpdatedBy',
            headerName: 'Last Updated By',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.updatedOn}
                </Typography>
            )
        },
        {
            flex: 0.125,
            field: 'actions',
            minWidth: 200,
            headerName: '',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={event => {
                        handleClick(event)
                        setSelectedRow(params.row);
                    }}
                    >
                        Actions
                        <Icon icon='mdi:chevron-down' width={20} height={20} />
                    </Button>
                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleOpenEditItemsModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Edit Items' />
                        </MenuItem>

                        <MenuItem onClick={handleOpenEditOrderModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Edit Order' />
                        </MenuItem>

                        <MenuItem onClick={handleOpenDeleteOrderModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Delete' />
                        </MenuItem>
                    </Menu>

                </Box>
            )
        },

    ]

    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

    const [selectedRow, setSelectedRow] = useState(null)

    const [openDeleteOrderModal, setOpenDeleteOrderModal] = useState(false)
    const [openEditItemsModal, setOpenEditItemsModal] = useState(false)
    const [openEditOrderModal, setOpenEditOrderModal] = useState(false)
    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);


    const handleOpenDeleteOrderModal = () => {
        setAnchorEl(null)
        setOpenDeleteOrderModal(true)
    }
    const handleCloseDeleteOrderModal = () => {
        setSelectedRow(null)
        setOpenDeleteOrderModal(false)
    }

    const handleOpenEditItemsModal = () => {
        setAnchorEl(null)
        setOpenEditItemsModal(true)
    }

    const handleCloseEditItemsModal = () => {
        setSelectedRow(null)
        setOpenEditItemsModal(false)
    }

    const handleOpenEditOrderModal = () => {
        setAnchorEl(null)
        setOpenEditOrderModal(true)
    }

    const handleCloseEditOrderModal = () => {
        setSelectedRow(null)
        setOpenEditOrderModal(false)
    }


    const handleSearch = (value) => {
        setSearchText(value);

        if (value === '') {
            setFilteredData(savedOrders)
            return;
        }

        const lowercasedValue = value.toLowerCase();

        const filtered = savedOrders.filter(order => {
            return Object.values(order).some(val =>
                val?.toString().toLowerCase().includes(lowercasedValue)
            );
        });

        setFilteredData(filtered);
    };


    const defaultOption = {
        id: "0",
        name: "All distributors, select one from the list",
        isDefault: true,
    };

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];

    useEffect(() => {
        if (isSalesRep && selectedLocation) {
            setValue('distributors', [selectedLocation]);
        }
    }, [locationGroupsData, selectedLgId]);

    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            distributors:
                isSalesRep && selectedLocation
                    ? [selectedLocation]
                    : [defaultOption],
            salesPerson: []
        },
    })


    const watchedDistributors = watch('distributors') || [];

    useEffect(() => {
        const currentIds = watchedDistributors.map(d => d.id);

        const areSame =
            currentIds.length === prevIdsRef.current.length &&
            currentIds.every((id, idx) => id === prevIdsRef.current[idx]);

        if (!areSame) {
            prevIdsRef.current = currentIds;

            const isDefaultSelected = currentIds.includes("0");
            const ids = isDefaultSelected ? [] : currentIds;

            reports.fetchSalesPerson(ids).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributors]);

    useEffect(() => {
        const isDefaultSelected = watch('distributors')?.some(d => d.id === "0");

        const sortedSalesData =
            isDefaultSelected || !hasFetchedFilteredData
                ? [...salesPersonData]
                : [...filteredSalesPersonData];

        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));
        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        setDynamicSalesPersonOptions(finalOptions);

        const currentSalesPerson = watch('salesPerson') || [];
        const matched =
            isSalesRep && selectedSalesPersonId
                ? finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId))
                : finalOptions.find(opt => opt.isDefault);

        const intended = matched ? [matched] : [];

        const areSame =
            currentSalesPerson.length === intended.length &&
            currentSalesPerson.every((item, index) =>
                String(item.id) === String(intended[index].id)
            );

        if (!areSame) {
            setValue('salesPerson', intended);
        }
    }, [
        filteredSalesPersonData,
        salesPersonData,
        hasFetchedFilteredData,
        selectedSalesPersonId,
        isSalesRep,
        watch('distributors')
    ]);


    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Saved Orders
                        </Typography>


                        {myRole !== 'Admin' && (
                            <Box
                                display="flex"
                                justifyContent="space-between"
                                alignItems="center"
                                mb={2} className="general-title"
                                gap={2}
                            >
                                <>
                                    <Controller
                                        name="distributors"
                                        control={control}
                                        render={({ field }) => {
                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                // If user clears all → set default
                                                if (newValue.length === 0) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                // If default option selected → reset to default only
                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                // Remove default if others are selected
                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            // Decide initial value
                                            const value =
                                                field.value?.length > 0
                                                    ? field.value
                                                    : isSalesRep && selectedLocation
                                                        ? [selectedLocation]
                                                        : [defaultOption];

                                            return (
                                                <>
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={updatedLocationGroupsData}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => option?.name || option.label || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        disableClearable
                                                        openOnFocus={!isSalesRep}
                                                        readOnly={isSalesRep}
                                                        onOpen={(event) => {
                                                            if (isSalesRep) event.preventDefault();
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Distributors"
                                                                error={!!errors.distributors}
                                                                helperText={errors.distributors?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                    readOnly: isSalesRep,
                                                                    style: {
                                                                        backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                        pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = option?.isDefault;

                                                                return (
                                                                    <Chip
                                                                        label={option.name}
                                                                        {...getTagProps({ index })}
                                                                        onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                        sx={{
                                                                            backgroundColor: '#fdb615',
                                                                            color: 'white',
                                                                            fontWeight: 'bold',
                                                                            '& .MuiChip-deleteIcon': {
                                                                                display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                            }
                                                                        }}
                                                                    />
                                                                );
                                                            })
                                                        }
                                                    />
                                                </>
                                            );
                                        }}
                                    />

                                    <Controller
                                        name="salesPerson"
                                        control={control}
                                        render={({ field }) => {
                                            const value = field.value || [];

                                            const handleChange = (_, newValue = []) => {
                                                const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);

                                                if (newValue.length === 0) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                const justSelected = newValue.at(-1);
                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            return (
                                                <>
                                                    <CustomAutocomplete
                                                        multiple
                                                        disabled={isSalesRep}
                                                        options={dynamicSalesPersonOptions}
                                                        filterSelectedOptions={false}
                                                        value={value}
                                                        onChange={handleChange}
                                                        sx={{ width: '100%', mb: 6 }}
                                                        getOptionLabel={(option) => option?.name || option.label || ''}
                                                        isOptionEqualToValue={(option, value) =>
                                                            parseInt(option.id) === parseInt(value.id)
                                                        }
                                                        noOptionsText={
                                                            dynamicSalesPersonOptions.length === 0 ? "No results found" : "Loading..."
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Salesperson"
                                                                error={!!errors.salesPerson}
                                                                helperText={errors.salesPerson?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                    readOnly: isSalesRep,
                                                                    style: {
                                                                        backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                        pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                        renderTags={(value, getTagProps) =>
                                                            value.map((option, index) => {
                                                                const isDefault = option?.isDefault;

                                                                return (
                                                                    <Chip
                                                                        label={`${option.name.charAt(0).toUpperCase() + option.name.slice(1)} (${option.initials})`}

                                                                        {...getTagProps({ index })}
                                                                        onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                        sx={{
                                                                            backgroundColor: '#fdb615',
                                                                            color: 'white',
                                                                            fontWeight: 'bold',
                                                                            '& .MuiChip-deleteIcon': {
                                                                                display: isDefault || isSalesRep ? 'none' : 'inline',
                                                                            },
                                                                        }}
                                                                    />
                                                                );
                                                            })
                                                        }
                                                    />
                                                </>
                                            );
                                        }}
                                    />



                                    <Button className="left-btn" variant='contained' disabled={isSalesRep}>
                                        Apply
                                    </Button>
                                </>
                            </Box>
                        )
                        }
                    </Box>



                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={filteredData?.length || savedOrders?.length} />,
                                toolbar: QuickSearchToolbar,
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
                            rows={searchText ? filteredData : savedOrders}
                            getRowId={row => row?.id}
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


            <DeleteOrderModal open={openDeleteOrderModal} handleOpen={handleOpenDeleteOrderModal} handleClose={handleCloseDeleteOrderModal} selectedOrder={selectedRow} />

            <EditItemsModal open={openEditItemsModal} handleOpen={handleOpenEditItemsModal} handleClose={handleCloseEditItemsModal} selectedOrder={selectedRow} />

            <EditOrderModal open={openEditOrderModal} handleOpen={handleOpenEditOrderModal} handleClose={handleCloseEditOrderModal} selectedOrder={selectedRow} />

        </div>
    )
}

export default savedOrders
