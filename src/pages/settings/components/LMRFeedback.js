// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu
} from '@mui/material'

// ** Iconify Import
import { Icon } from '@iconify/react'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { useSpinner } from 'src/context/SpinnerContext'
import { feedback } from 'src/hooks/settings/lmrFeedback'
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


const LMRFeedback = () => {
    const columns = [
        {
            flex: 0.3,
            minWidth: 120,
            field: 'repName',
            headerName: 'Rep Name',
            renderCell: params => (
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {params.row.rep_name}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 100,
            field: 'repPhone',
            headerName: 'Rep Phone',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.rep_phone}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 100,
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.doctor}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 170,
            field: 'dateReceived',
            headerName: 'Date Received',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.received_date}
                </Typography>
            )
        },
        {
            flex: 0.3,
            minWidth: 100,
            field: 'productsUsed',
            headerName: 'Products Used',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.products_used}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 200,
            field: 'doctorSatisfaction',
            headerName: 'Doctor Satisfaction',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.doctor_satisfaction}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 80,
            field: 'comments',
            headerName: 'Comments',
            renderCell: params => (
                <Typography variant='body2'>
                    {params.row.comments}
                </Typography>
            )
        },
        {
            flex: 0.15,
            minWidth: 100,
            field: 'actions',
            headerName: 'Actions',
            sortable: false,
            renderCell: params => (
                <>
                    <Box className="actions-btn" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Button
                            aria-controls='simple-menu'
                            aria-haspopup='true'
                            onClick={(e) => handleClick(e, params.row)}
                        >
                            <Icon icon='mdi:dots-vertical' width={20} height={20} />
                        </Button>
                    </Box>


                </>
            )
        }
    ];


    const lmrFeedback = feedback()

    useEffect(() => {
        lmrFeedback.fetchFeedback()
    }, [])

    const { setLoading } = useSpinner()



    useEffect(() => {
        setLoading(lmrFeedback.loading);
    }, [lmrFeedback.loading, setLoading]);


    const feedbackArray = lmrFeedback?.feedback?.lmr_feedbacks || []

    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationFormModel, setPaginationFormModel] = useState({ page: 0, pageSize: 10 })


    const [openFeedbackPreview, setOpenFeedbackPreview] = useState(null)

    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)

    const handleClickOpenEditFormCategory = (row) => {
        setOpenFeedbackPreview(true);
    };

    const handleClickFeedbackClose = () => {
        setOpenFeedbackPreview(false);
        setSelectedRow(null);
    };
    const [openDeleteRegion, setOpenDeleteRegion] = useState(false)
    const handleClickDeleteOpen = () => setOpenDeleteRegion(true)
    const handleClickDeleteClose = () => setOpenDeleteRegion(false)

    const handleDeleteRegionSubmit = async (e) => {
        e.preventDefault()

        if (selectedRow?.id) {
            const res = await lmrFeedback.deleteLMRFeedback(selectedRow.id)
            if (res.messageCode === 200) {
                setSelectedRow(null)
                handleClickDeleteClose()
            }
        }
    }




    const handleClick = (event, row) => {
        event.stopPropagation()
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
    }

    const handleFeedbackSearch = (value) => {
        setSearchText(value);

        if (value) {
            const filtered = feedbackArray.filter(item => {
                return (
                    item.rep_name?.toLowerCase().includes(value.toLowerCase()) ||
                    item.rep_phone?.toLowerCase().includes(value.toLowerCase()) ||
                    item.doctor?.toLowerCase().includes(value.toLowerCase()) ||
                    item.comments?.toLowerCase().includes(value.toLowerCase()) ||
                    item.products_used?.toLowerCase().includes(value.toLowerCase()) ||
                    item.doctor_satisfaction?.toLowerCase().includes(value.toLowerCase())
                );
            });
            setFilteredData(filtered);
        } else {
            setFilteredData([]);
        }
    };

    const satisfactionOptions = [
        "Strongly Unsatisfied",
        "Unsatisfied",
        "Somewhat Unsatisfied",
        "Unsure",
        "Somewhat Satisfied",
        "Satisfied",
        "Strongly Satisfied"
    ]


    return (
        <>
            <Card sx={{ pEditing: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            LMR Feedback
                        </Typography>

                    </Box>

                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[5, 10, 25, 50]}
                            paginationModel={paginationFormModel}
                            onPaginationModelChange={setPaginationFormModel}
                            rows={searchText ? filteredData : feedbackArray}
                            slots={{
                                toolbar: QuickSearchToolbar,
                                footer: () => (
                                    <CustomFooter
                                        totalRecords={
                                            searchText ? filteredData?.length : feedbackArray?.length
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
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleFeedbackSearch(''),
                                    onChange: event => handleFeedbackSearch(event.target.value)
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
                                handleClickOpenEditFormCategory(selectedRow)
                                handleMenuClose()
                            }}>
                                Preview
                            </MenuItem>
                            <MenuItem onClick={() => {
                                handleClickDeleteOpen(selectedRow)
                                handleMenuClose()
                            }}>
                                Delete
                            </MenuItem>
                        </Menu>


                    </Box>

                </CardContent>
            </Card >


            <Dialog
                className="lg-modal-popup"
                open={openFeedbackPreview}
                onClose={handleClickFeedbackClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        LMR Feedback Preview
                    </Typography>
                    <CustomCloseButton className='cus-secondary-greenclose' aria-label='close' onClick={handleClickFeedbackClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>



                <DialogContent>
                    <Typography variant='h4'>Please provide feedback for the following LMR product(s)</Typography>
                    <Typography>{selectedRow?.products_used}</Typography>

                    <Typography variant='h4' sx={{ mt: 4 }}>Rate the doctor's satisfaction with the LMR product(s)</Typography>

                    <Box className='lmr-satisfaction' sx={{ display: 'flex', justifyContent: 'space-between', mt: 7, mb: 7 }}>
                        {satisfactionOptions.map(option => (
                            <Box key={option} sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Icon
                                    icon="mdi:circle"
                                    color={selectedRow?.doctor_satisfaction === option ? "orange" : "lightgray"}
                                    width={24}
                                    height={24}
                                />
                                <Typography variant="caption" sx={{ color: '#000 !important' }}>{option}</Typography>
                            </Box>
                        ))}
                    </Box>

                    <Typography >Comments</Typography>
                    <TextField
                        className="lmr-feedback"
                        fullWidth
                        multiline
                        value={selectedRow?.comments || ''}
                        InputProps={{ readOnly: true }}
                        sx={{ mt: 1 }}
                    />
                </DialogContent>

            </Dialog >


            <Dialog
                open={openDeleteRegion}
                onClose={handleClickDeleteClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete LMR Feedback
                    </Typography>
                    <CustomCloseButton className='cus-secondary-redclose' aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleDeleteRegionSubmit} noValidate>
                    <DialogContent >
                        <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to delete this feedback ?</Typography>
                    </DialogContent>
                    <DialogActions className='cus-secondary-redbtn'>
                        <Button onClick={handleClickDeleteClose} variant='outlined'>No</Button>
                        <Button variant='contained' color='warning' type='submit'>Yes</Button>
                    </DialogActions >
                </form>
            </Dialog >
        </>
    )
}

export default LMRFeedback