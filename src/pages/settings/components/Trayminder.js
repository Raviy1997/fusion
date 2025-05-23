import React, { useEffect, useState } from 'react'

import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography,
    MenuItem,
    ListSubheader,
    TextField
} from '@mui/material'


import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { locationGroup } from 'src/hooks/trayMinder/trayMinderLocationGroup'
import { useSpinner } from 'src/context/SpinnerContext'
import { CustomFooter } from 'src/@core/layouts/utils'

const Trayminder = () => {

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
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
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

    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 })
    const [selectedLocation, setSelectedLocation] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const groupData = locationGroup()
    const { setLoading } = useSpinner()

    useEffect(() => {
        groupData.fetchTrayMinders()
    }, [])

    useEffect(() => {
        setLoading(groupData.loading);
    }, [groupData.loading, setLoading]);

    const trayMinderData = groupData?.trayMinders?.myTrays || []
    const filterTrayMinderData = groupData?.filterdTrayMinders?.myTrays || []

    const locationGroups = groupData?.trayMinders?.location_groups || []

    const handleSelectChange = async (event) => {
        const selectedId = event.target.value
        setSelectedLocation(selectedId)

        const selectedLocationObj = locationGroups.find(location => location.LocationGroupID === selectedId)

        if (selectedLocationObj) {
            await groupData.fetchTrayMindersWithLocation(
                selectedLocationObj.LocationGroupID,
                selectedLocationObj.LocationGroupName
            )
        } else {
            groupData.clearFilteredTrayMinders([])
        }

    }

    const filteredLocations = locationGroups?.filter(location => {
        const nameWithoutBracket = location.LocationGroupName.replace(/\(.*?\)\s*/g, '')
        return nameWithoutBracket.toLowerCase().includes(searchTerm.toLowerCase())
    })

    const handleSearch = value => {
        setSearchText(value);

        if (value.length) {
            const searchRegex = new RegExp(value, 'i');
            const filteredRows = filterTrayMinderData.filter(row => {
                return (
                    searchRegex.test(row.serial_number.replace(/-/g, ''))
                );
            });
            setFilteredData(filteredRows);
        } else {
            setFilteredData([]);
        }
    };

    return (
        <Card sx={{ padding: 0, width: '100%' }}>
            <CardContent>
                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                    TrayMinder
                </Typography>

                <Grid container spacing={2} sx={{ mb: 5 }}>
                    <Grid item xs={12} sm={6} md={8}>
                        <Typography variant="h6" gutterBottom>
                            My Trays | All Trays across my distributorship.
                        </Typography>

                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                        <CustomTextField
                            select
                            fullWidth
                            value={selectedLocation}
                            onChange={handleSelectChange}
                            displayEmpty
                            SelectProps={{
                                displayEmpty: true,
                                renderValue: selected => {
                                    if (selected === '') {
                                        return '-Select Location-'
                                    }
                                    const selectedLocationObj = locationGroups.find(
                                        location => location.LocationGroupID === selected
                                    )
                                    return selectedLocationObj?.LocationGroupName || ''
                                },
                                MenuProps: {
                                    PaperProps: {
                                        sx: { maxHeight: 300 }
                                    },
                                    MenuListProps: {
                                        subheader: (
                                            <ListSubheader disableSticky>
                                                <TextField
                                                    placeholder='Search location...'
                                                    size='small'
                                                    fullWidth
                                                    value={searchTerm}
                                                    onChange={e => setSearchTerm(e.target.value)}
                                                    onInput={e => setSearchTerm(e.target.value)}
                                                    autoFocus
                                                />
                                            </ListSubheader>
                                        )
                                    }
                                }
                            }}
                        >
                            <MenuItem value=''>
                                -Select Location-
                            </MenuItem>
                            {filteredLocations?.map((location, index) => (
                                <MenuItem key={index} value={location.LocationGroupID}>
                                    {location.LocationGroupName}
                                </MenuItem>
                            ))}
                        </CustomTextField>

                    </Grid>
                </Grid>



                <Box className="cus-tabel-data">
                    <DataGrid
                        autoHeight
                        columns={columns}
                        pageSizeOptions={[10, 25, 50, 100]}
                        paginationModel={paginationModel}
                        slots={{
                            toolbar: QuickSearchToolbar,
                            footer: () => (
                                <CustomFooter
                                    totalRecords={
                                        searchText ? filteredData?.length : filterTrayMinderData?.length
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
                        rows={searchText.length > 0 ? filteredData : filterTrayMinderData}
                        getRowId={row => row.serial_number}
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
    )
}

export default Trayminder
