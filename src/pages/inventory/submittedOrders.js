import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent, IconButton, Menu, MenuItem,
    ListItemIcon,
    ListItemText, Typography
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import DeleteOrderModal from './components/savedOrdersModal/DeleteOrderModal'
import EditItemsModal from './components/savedOrdersModal/EditItemsModal'
import EditOrderModal from './components/savedOrdersModal/EditOrderModal'

import DatePicker from 'react-datepicker'
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import ViewDetailsModal from './components/submittedOrdersModal/ViewDetailsModal'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'
import { DateRangePicker } from 'rsuite'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'



// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }



const submittedOrders = () => {
    const inventory = useinventory()
    const containerRef = useRef(null)
    const { setLoading } = useSpinner()


    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)

    const handleClick = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    useEffect(() => {
        inventory.fetchSubmittedOrders()
    }, [])

    useEffect(() => {
        setLoading(inventory.loading);
    }, [inventory.loading]);


    // const submittedOrders = inventory?.submittedOrders?.data?.orders || []
    const submittedOrders = [...(inventory?.submittedOrders?.data?.orders || [])].sort(
        (a, b) => Number(b.toNum) - Number(a.toNum)
    )
    const shipTrackingData = inventory?.trackingData?.data || null

    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));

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

    const statusLabels = {
        '10': 'Entered',
        '15': 'Request',
        '20': 'Issued',
        '30': 'Picking',
        '40': 'Partial',
        '50': 'Picked',
        '60': 'Shipped',
        '70': 'Fulfilled',
        '80': 'Closed Short',
        '90': 'Void',
    };



    const columns = [
        {
            flex: 0.1,
            minWidth: 290,
            field: 'toNum',
            headerName: 'TONum',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.custom_toNum}
                            </Typography>

                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.3,
            minWidth: 120,
            headerName: 'Shipping Address',
            field: 'shippingAddress',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.toAddress}, {params.row.toCity} {params.row.toState} {params.row.toZip}, {params.row.toCountry}
                </Typography>
            )
        },
        {
            flex: 0.15,
            minWidth: 110,
            field: 'status',
            headerName: 'Status',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {statusLabels[params.row.status] || params.row.status}
                </Typography>
            )
        },
        {
            flex: 0.1,
            minWidth: 110,
            field: 'createdDate',
            headerName: 'Created Date',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {format(new Date(params.row.createdDate), 'MM/dd/yyyy')}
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
                    <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={(e) => handleClick(e, params.row)}>
                        Actions
                        <Icon icon='mdi:chevron-down' width={20} height={20} />
                    </Button>
                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={() => handleOpenViewDetailsModal()}>
                            <ListItemIcon>
                                <Icon icon='mdi:truck-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' View Details' />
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
    const [selectedToNumStatus, setSelectedToNumStatus] = useState(null)

    const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false)

    const handleOpenViewDetailsModal = async () => {
        setAnchorEl(null)
        setSelectedToNumStatus(selectedRow?.status)
        const res = await inventory.fetchOrderShipTracking(selectedRow?.toNum)
        if (res?.messageCode === 200) {
            setOpenViewDetailsModal(true)
            setAnchorEl(null)
        }
    }
    const handleCloseViewDetailsModal = () => {
        setSelectedToNumStatus(null)
        setOpenViewDetailsModal(false)
    }

    const handleSearch = (value) => {
        setSearchText(value);

        if (value === '') {
            setFilteredData(submittedOrders)
            return;
        }

        const lowercasedValue = value.toLowerCase();

        const filtered = submittedOrders.filter(order => {
            return Object.values(order).some(val =>
                val?.toString().toLowerCase().includes(lowercasedValue)
            );
        });

        setFilteredData(filtered);
    };

    const predefinedRanges = [

        {
            label: 'This month',
            value: [startOfMonth(new Date()), new Date()],
            placement: 'left'
        },
        {
            label: 'Last month',
            value: [startOfMonth(addMonths(new Date(), -1)), endOfMonth(addMonths(new Date(), -1))],
            placement: 'left'
        },
        {
            label: 'This year',
            value: [new Date(new Date().getFullYear(), 0, 1), new Date()],
            placement: 'left'
        },
        {
            label: 'Last year',
            value: [new Date(new Date().getFullYear() - 1, 0, 1), new Date(new Date().getFullYear(), 0, 0)],
            placement: 'left'
        },

        {
            label: 'Cancel',
            closeOverlay: false,
            value: null,
            appearance: 'default'
        }
    ];

    const getContainer = () => containerRef.current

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
                            Submitted Orders
                        </Typography>
                        <Box className="dateRange" ref={containerRef} sx={{ position: 'relative', overflow: 'visible' }}>
                            <label>Date Range</label>
                            <DateRangePicker
                                format="MM/dd/yyyy"
                                ranges={predefinedRanges}
                                placeholder="Placement left"
                                character=" – "
                                value={[startDateRange, endDateRange]}
                                onChange={(range) => {
                                    setStartDateRange(range[0])
                                    setEndDateRange(range[1])
                                }}
                                container={getContainer}
                            />
                        </Box>
                    </Box>


                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={filteredData?.length || submittedOrders?.length} />,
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
                            rows={searchText ? filteredData : submittedOrders}
                            getRowId={row => row?.toNum}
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


            <ViewDetailsModal open={openViewDetailsModal} handleClose={handleCloseViewDetailsModal} shipTrackingData={shipTrackingData} selectedToNum={selectedToNumStatus} statusLabels={statusLabels} />


        </div>
    )
}

export default submittedOrders
