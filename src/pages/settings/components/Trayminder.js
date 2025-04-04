import React, { useState } from 'react'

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

const Trayminder = () => {

    const [language, setLanguage] = useState([])

    const handleSelectChange = event => {
        setLanguage(event.target.value)
    }


    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'full_name',
            headerName: 'Serial Number',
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
            minWidth: 110,
            field: 'salary',
            headerName: 'Description',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },


    ]

    const [data] = useState([])
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })



    return (
        <Card sx={{ padding: 0, width: '100%' }}>
            <CardContent>
                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                    TrayMinder
                </Typography>

                <Grid container spacing={2}>
                    <Grid item xs={6} sm={8}>
                        <Typography variant="h6" gutterBottom>
                            My Trays | All Trays across my distributorship.
                        </Typography>

                    </Grid>
                    <Grid item xs={6} sm={4}>
                        <CustomTextField
                            select
                            fullWidth
                            defaultValue=''
                            id='form-layouts-tabs-multiple-select'
                            SelectProps={{
                                multiple: true,
                                value: language,
                                onChange: e => handleSelectChange(e)
                            }}
                        >
                            <MenuItem value='English'>English</MenuItem>
                            <MenuItem value='French'>French</MenuItem>
                            <MenuItem value='Spanish'>Spanish</MenuItem>
                            <MenuItem value='Portuguese'>Portuguese</MenuItem>
                            <MenuItem value='Italian'>Italian</MenuItem>
                            <MenuItem value='German'>German</MenuItem>
                            <MenuItem value='Arabic'>Arabic</MenuItem>
                        </CustomTextField>
                    </Grid>
                </Grid>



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
    )
}

export default Trayminder
