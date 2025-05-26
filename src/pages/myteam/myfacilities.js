import React, { useEffect, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import ReportLocation from './components/myFacilities/ReportLocation'
import EditFacility from './components/myFacilities/EditFacility'
import AddFacility from './components/myFacilities/AddFacility'
import Head from 'next/head'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSpinner } from 'src/context/SpinnerContext'


const MenuItemStyled = styled(MenuItem)(({ theme }) => ({
    '&:hover .MuiBox-root, &:hover .MuiBox-root svg': {
        color: theme.palette.primary.main
    }
}))

const styles = {
    px: 4,
    py: 1.75,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    color: 'text.primary',
    textDecoration: 'none',
    '& svg': {
        mr: 2.5,
        fontSize: '1.5rem',
        color: 'text.secondary'
    }
}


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


const Myfacilities = () => {
    const facilities = useMyFacilities()
    const { setLoading } = useSpinner()


    useEffect(() => {
        facilities.fetchMyFacilities()
    }, [])


    const facilitiesData = facilities?.myFacilities?.facilities || []
    const qbClassListData = facilities?.myFacilities?.qbclass_list || []

    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }


    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

    const [selectedQbClassId, setSelectedQbClassId] = useState('')


    const [openReportModal, setOpenReportModal] = useState(false)
    const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
    const [openAddFacilityModal, setOpenAddFacilityModal] = useState(false)


    const handleOpenReportModal = () => setOpenReportModal(true)
    const handleCloseReportModal = () => setOpenReportModal(false)

    const handleOpenEditFacilityModal = () => setOpenEditFacilityModal(true)
    const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


    const handleOpenAddFacilityModal = () => setOpenAddFacilityModal(true)
    const handleCloseAddFacilityModal = () => setOpenAddFacilityModal(false)

    const handleQbClassChange = (event) => {
        setSelectedQbClassId(event.target.value)
    }

    useEffect(() => {
        setLoading(facilities.loading)
    }, [facilities.loading])



    useEffect(() => {
        if (qbClassListData.length > 1) {
            const allIds = qbClassListData.map((qb) => qb.id).join(';')
            setSelectedQbClassId(allIds)
        } else if (qbClassListData.length === 1) {
            setSelectedQbClassId(qbClassListData[0].id)
        }
    }, [qbClassListData])

    const columns = [
        {
            flex: 0.18,
            minWidth: 290,
            field: 'name',
            headerName: 'Name',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.name}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.4,
            minWidth: 120,
            headerName: 'Address',
            field: 'address',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.street} {params.row.city} {params.row.state} {params.row.zipcode} {params.row.country}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'phone',
            headerName: 'Phone #',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.phone}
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
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Button variant='outlined'
                            aria-haspopup='true' onClick={handleClick} aria-controls='customized-menu'
                        >Actions
                            <ListItemIcon>
                                <Icon icon='mdi:chevron-down' fontSize={20} />
                            </ListItemIcon>
                        </Button>
                    </Box>
                    <Menu
                        keepMounted
                        elevation={0}
                        anchorEl={anchorEl}
                        onClose={handleClose}
                        id='customized-menu'
                        open={Boolean(anchorEl)}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'center'
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'center'
                        }}
                    >
                        <MenuItem onClick={handleOpenEditFacilityModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View / Edit' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenReportModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Report Location Closed' />
                        </MenuItem>

                    </Menu>
                </>
            )
        },

    ]

    const escapeRegExp = value => {
        return value.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
    }
    const handleSearch = searchValue => {
        setSearchText(searchValue)
        const searchRegex = new RegExp(escapeRegExp(searchValue), 'i')

        const filteredRows = data.filter(row => {
            return Object.keys(row).some(field => {
                return searchRegex.test(row[field].toString())
            })
        })
        if (searchValue.length) {
            setFilteredData(filteredRows)
        } else {
            setFilteredData([])
        }
    }

    return (
        <div>

            <Head>
                <title>{`My Facilities - Fusion Orthopedics`}</title>

                <meta
                    name="myFacilities"
                    content={`My Facilities - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    My Facilities <small>Add & Edit Facilities From Here</small>
                </Typography>
            </Box>


            <Card sx={{ padding: 5 }}>
                <Box className="general-tabel-header" display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 7 }}>
                    <CustomTextField
                        select
                        fullWidth
                        name="qbclassID"
                        value={selectedQbClassId}
                        onChange={(e) => setSelectedQbClassId(e.target.value)}
                        sx={{ maxWidth: 300 }}
                    >
                        {qbClassListData.length > 1 && (
                            <MenuItem value={qbClassListData.map((qb) => qb.id).join(';')}>
                                View All
                            </MenuItem>
                        )}

                        {[...qbClassListData]
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((qb) => (
                                <MenuItem key={qb.id} value={qb.id}>
                                    {qb.name}
                                </MenuItem>
                            ))}
                    </CustomTextField>


                    <Button variant="outlined" sx={{ height: 40, ml: 2 }} onClick={handleOpenAddFacilityModal}>
                        <Icon icon='mdi:plus'></Icon> Add New Facility
                    </Button>
                </Box>

                <Box className="cus-tabel-data">
                    <DataGrid
                        autoHeight
                        columns={columns}
                        pageSizeOptions={[10, 25, 50]}
                        paginationModel={paginationModel}
                        slots={{
                            toolbar: QuickSearchToolbar,
                            footer: () => (
                                <CustomFooter
                                    totalRecords={
                                        searchText ? filteredData?.length : facilitiesData?.length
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
                        onPaginationModelChange={setPaginationModel}
                        rows={searchText ? filteredData : facilitiesData}
                        getRowId={row => row.number}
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
            </Card>


            <ReportLocation open={openReportModal} handleOpen={handleOpenReportModal} handleClose={handleCloseReportModal} />

            <EditFacility open={openEditFacilityModal} handleOpen={handleOpenEditFacilityModal} handleClose={handleCloseEditFacilityModal} />

            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} />
        </div >
    )
}

export default Myfacilities
