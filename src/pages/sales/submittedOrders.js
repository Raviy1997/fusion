import { Icon } from '@iconify/react'
import { Box, Button, Card, CardContent, IconButton, Menu, MenuItem, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { forwardRef, useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import format from 'date-fns/format'
import addDays from 'date-fns/addDays'
import DatePicker from 'react-datepicker'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";

const dataGridStyles = {
    '& .MuiDataGrid-columnHeaderTitle': {
        textTransform: 'capitalize'
    }
}



const submittedOrders = () => {
    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }
    const [startDate, setStartDate] = useState(new Date())
    const [endDate, setEndDate] = useState(addDays(new Date(), 15))
    const [startDateRange, setStartDateRange] = useState(new Date())
    const [endDateRange, setEndDateRange] = useState(addDays(new Date(), 5))

    const handleOnChange = dates => {
        const [start, end] = dates
        setStartDate(start)
        setEndDate(end)
    }

    const handleOnChangeRange = dates => {
        const [start, end] = dates
        setStartDateRange(start)
        setEndDateRange(end)
    }

    const CustomInput = forwardRef((props, ref) => {
        const startDate = format(props.start, 'MM/dd/yyyy');
        const endDate = props.end !== null ? format(props.end, 'MM/dd/yyyy') : '';

        const value = `${startDate} ${endDate}`.trim();

        return (
            <CustomTextField
                inputRef={ref}
                label={props.label || ''}
                {...props}
                value={value}
            />
        );
    });


    const columns = [
        {
            flex: 0.275,
            minWidth: 210,
            field: 'fromLocationGroup',
            headerName: 'Status',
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
            flex: 0.2,
            type: 'toLocationGroup',
            minWidth: 120,
            headerName: 'SO #',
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
            field: 'salesPerson',
            headerName: 'Facility',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'items',
            headerName: 'Salesperson',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },

        {
            flex: 0.2,
            minWidth: 110,
            field: 'facilityPO',
            headerName: 'Facility PO',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },

        {
            flex: 0.2,
            minWidth: 110,
            field: 'physician',
            headerName: 'Physician',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },

        {
            flex: 0.2,
            minWidth: 110,
            field: 'total',
            headerName: 'Total',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },

        {
            flex: 0.2,
            minWidth: 110,
            field: 'surgeryDate',
            headerName: 'Surgery Date',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'submitted',
            headerName: 'Submitted',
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
            headerName: '',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
                        Actions
                        <Icon icon='mdi:chevron-down' width={20} height={20} />
                    </Button>
                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleOpenViewDetailsModal}>
                            <Icon icon='mdi:truck-outline' />
                            View Details
                        </MenuItem>
                    </Menu>

                </Box>
            )
        },

    ]

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })


    const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false)

    const handleOpenViewDetailsModal = () => {
        setOpenViewDetailsModal(true)
        setAnchorEl(null)
    }
    const handleCloseViewDetailsModal = () => setOpenViewDetailsModal(false)


    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>

                        <Typography variant='h5' sx={{ mb: 4 }}>
                            Submitted Orders
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

                            <DatePicker
                                selectsRange
                                fullWidth
                                monthsShown={2}
                                endDate={endDateRange}
                                selected={startDateRange}
                                startDate={startDateRange}
                                shouldCloseOnSelect={false}
                                id='date-range-picker-months'
                                onChange={handleOnChangeRange}
                                customInput={<CustomInput label='Date Range' end={endDateRange} start={startDateRange} />}
                            />
                        </Box>
                    </Box>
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
                        sx={dataGridStyles}
                    />
                </CardContent>
            </Card>




        </div>
    )
}

export default submittedOrders
