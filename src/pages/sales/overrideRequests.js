import { Icon } from '@iconify/react'
import { Box, Button, Card, CardContent, 
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ListItemIcon,
    TextField,
    ListItemText,
    FormControl,
    FormLabel,
    FormControlLabel,
    IconButton, Menu, MenuItem, Typography } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import CustomTextField from 'src/@core/components/mui/text-field'
import { TextareaAutosize as BaseTextareaAutosize } from '@mui/base/TextareaAutosize';
import { DataGrid } from '@mui/x-data-grid'
import React, { useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { styled } from '@mui/material/styles'

// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }

const savedOrders = () => {
    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }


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

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'facility',
            headerName: 'Facility',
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
            minWidth: 120,
            headerName: 'Facility PO',
            field: 'facilityPO',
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
            headerName: 'SalesPerson',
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
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salary}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 210,
            field: 'patientInitialAndNumber',
            headerName: 'Patient Initial and Number',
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
                   <Box className="sales-action">
                    <Button className="left-btn" variant='contained'onClick={handleClickOpenSalesReview} >
                        <Icon icon='mdi:thumb-up' width={20} height={20} />
                        Approve
                    </Button>
                    <Button className="right-btn" variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={handleClick}>
                        <Icon icon='mdi:chevron-down' width={20} height={20} />
                    </Button>
                </Box>

                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleClickOpenPreviewOrder}>
                        <ListItemIcon>
                                <Icon icon='mdi:eye-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Preview' />
                           </MenuItem>
                        <MenuItem >
                       
                        <ListItemIcon>
                                <Icon icon='mdi:file-pdf-box' fontSize={20} />
                            </ListItemIcon>
                            <a href="http://68.183.16.42:8765/media/w9/downloads__vijay_1.pdf" target="_blank">  <ListItemText primary='Pdf' />
                            </a>
                           </MenuItem>

                        <MenuItem onClick={handleClickOpenEmailModal}>
                        <ListItemIcon>
                                <Icon icon='mdi:email-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Email' />
                           </MenuItem>
                           <MenuItem onClick={handleClickOpenDuplicateOrder}>
                        <ListItemIcon>
                                <Icon icon='mdi:content-copy' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Duplicate' />
                           </MenuItem>
                        <MenuItem onClick={handleClickOpenDeleteOrder}>
                        <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Delete' />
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


    const [openDeleteOrderModal, setOpenDeleteOrderModal] = useState(false)
    const [openEditItemsModal, setOpenEditItemsModal] = useState(false)
    const [openEditOrderModal, setOpenEditOrderModal] = useState(false)


    const handleOpenDeleteOrderModal = () => setOpenDeleteOrderModal(true)
    const handleCloseDeleteOrderModal = () => setOpenDeleteOrderModal(false)


    const handleOpenEditItemsModal = () => setOpenEditItemsModal(true)
    const handleCloseEditItemsModal = () => setOpenEditItemsModal(false)

    const handleOpenEditOrderModal = () => setOpenEditOrderModal(true)
    const handleCloseEditOrderModal = () => setOpenEditOrderModal(false)



    const [openSalesReview, setOpenSalesReview] = useState(false)
    const handleClickOpenSalesReview = () => setOpenSalesReview(true)
    const handleClickCloseSalesReview = () => setOpenSalesReview(false)
     
    const [openDeleteOrder, setOpenDeleteOrder] = useState(false)
    const handleClickOpenDeleteOrder = () => setOpenDeleteOrder(true)
    const handleClickCloseDeleteOrder = () => setOpenDeleteOrder(false)
     
    const [openDuplicateOrder, setOpenDuplicateOrder] = useState(false)
    const handleClickOpenDuplicateOrder = () => setOpenDuplicateOrder(true)
    const handleClickCloseDuplicateOrder = () => setOpenDuplicateOrder(false)
     
    const [openPreviewOrder, setOpenPreviewOrder] = useState(false)
    const handleClickOpenPreviewOrder = () => setOpenPreviewOrder(true)
    const handleClickClosePreviewOrder = () => setOpenPreviewOrder(false)
     
    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = () => setOpenEmailModal(true)
    const handleClickCloseEmailModal = () => setOpenEmailModal(false)
    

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
                        Override Requests
                        </Typography>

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
className="lg-modal-popup"
open={openSalesReview}
onClose={handleClickCloseSalesReview}
aria-labelledby='customized-dialog-title'
sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
>
<DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                    Override Price Request for Test 215 Surgery Center
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseSalesReview}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                            <Box sx={{display:'flex',alignItems:'center',justifyContent:'center',gap:7,mb:5}}>
                            <Typography variant='div' component='p'>
                            <b>Facility Name : </b>Test 215 Surgery Center </Typography>
                            <Typography variant='div' component='p'>
                            <b>Rep Name : </b>Vijay Kumar Gond  </Typography>
                            </Box>
                            <Box sx={{display:'flex',alignItems:'center',justifyContent:'center',gap:7,mb:5}}>
                            <Typography variant='div' component='p'>
                            <b>Distributor: </b> (AR) B1 Soultions</Typography>
                            <Typography variant='div' component='p'>
                            <b>Rep Phone:</b> (800) 774-705</Typography>
                            </Box>

                <table class="table overrideRequest">
                                    <thead>
                                        <tr>
                                            <th>Part Number </th>
                                            <th>Product Description</th>
                                            <th>QTY</th>
                                            <th>Original Price</th>
                                            <th>Requested Price</th>
                                            <th>Approved Price</th>
                                        </tr>
                                    </thead>
                                    <tbody id="products-info">
                                <tr>
                                    <td>HT-10-1120-S</td>
                                    <td>Extra Small PIP Implant (Sterile)</td>
                                    <td>1</td>
                                    <td>2750.00</td>
                                    <td>30.00</td>
                                    <td>
                                        <div class="input-group">
                                            <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                            <CustomTextField
                                fullWidth
                                sx={{ mb: 6 }}
                            />
                                        </div>
                                    </td>
                                </tr>
                            
                                <tr>
                                    <td>CD-LL-9002-SC</td>
                                    <td>YOCO Lapidus Single Conmed (sterile)</td>
                                    <td>1</td>
                                    <td>1450.00</td>
                                    <td>20.00</td>
                                    <td>
                                        <div class="input-group">
                                            <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                            <CustomTextField
                                fullWidth
                                sx={{ mb: 6 }}
                            />
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                                </table>


                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5}}>
        <Button variant='contained' color='warning' type='submit'>Approve</Button>
    </DialogActions >
</Dialog >



<Dialog
className="lg-modal-popup"
open={openPreviewOrder}
onClose={handleClickClosePreviewOrder}
aria-labelledby='customized-dialog-title'
sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
>
<DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                    Preview Order
                    </Typography>
                    <CustomCloseButton  aria-label='close' onClick={handleClickClosePreviewOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                  <Box className="pdfSec"> 
                <table>
                        <tbody>
                                <tr>
                                    <td> 
                                        <table className="innerTable"> 
                                            <thead></thead>
                                            <tbody> 
                                                <tr>
                                                <td>
                                                 <div className="logo"><img src="https://myaccount.fusionorthopedics.com/static/assets/images/Fusion_Color.png" /></div>
                                                </td>
                                                    <td>
                                                        <h1 className='textCenter'>Sales Order</h1></td>
                                                <td >
                                                <p className='address'>Fusion Orthopedics USA <br/>
                                                            6859 E. Rembradt Ave. #122
                                                            Mesa, AZ 85212 <br/>
                                                            Fax: 1(800)403-6876</p>
                                                </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <table className="tableContent">
                                            <tbody> 
                                                <tr>
                                            <td colspan="3" className='alignTop'><p><b>Patient Number and Initials : </b> 46654</p> </td>
                                            <td colspan="3">
                                            <p><b>PO Number : </b>POT7-042025</p>
                                            <p><b>Doctor : </b>MARK JONES</p>
                                            <p><b>Surgery Date : </b>04/25/2025</p>
                                            </td>
                                                </tr>
                                                <tr>
                                            <td colspan="3"><p><b>Distributor : </b> (AR) B1 Soultions</p> </td>
                                            <td  colspan="3"><p><b>Tray SN : </b>TW-18</p> </td>
                                                </tr>
                                                <tr>
                                           
                                            <td  colspan="3"><p><b>Facility Name : </b>Test 215 Surgery Center</p> </td>
                                            <td colspan="3"><p><b>Rep. Name : </b> Vijay Kumar Gond</p> </td>
                                                </tr>
                                                <tr>
                                            
                                            <td colspan="3"><p><b>Facility Phone : </b>8521479632</p> </td>
                                            <td colspan="3" ><p><b>Rep. Phone : </b> (800) 774-705</p> </td>
                                                </tr>
                                                <tr>
                                            <td colspan="3"><p><b>Facility Email : </b>vijayg@ghrix.com</p> </td>
                                            <td colspan="3"><p><b>Rep. Email  : </b>  vijayg@ghrix.com</p> </td>

                                                </tr>
                                                <tr>
                                        
                                            <td colspan="3"><p><b>Facility Bill To Address : </b><br/>
                                                Test 215 Surgery Center<br/>
                                                6120 S. Fort Apache Rd. #200 Las<br/>
                                                Vegas Nevada 89148<br/>
                                                UNITED STATES
                                              </p> </td>
                                              <td colspan="3" className='alignTop'><p><b>External Note  : </b>  Test</p> </td>
                                                </tr>
                                                <tr>
                                                <th className='border textCenter'><p><b>Part Number</b></p></th>
                                                <th className='border textCenter'><p><b>GTIN Number</b></p></th>
                                                <th className='border textCenter'><p><b>Product <br/>Description</b></p></th>
                                                <th className='border textCenter'><p><b>Price</b></p></th>
                                                <th className='border textCenter'><p><b>QTY</b></p></th>
                                                <th className='border textCenter'><p><b>Extension</b></p></th>
                                                </tr>
                                                <tr>
                                                <td className='border textCenter'><p>HT-10-1120-S</p></td>
                                                <td className='border textCenter'><p>852164007773</p></td>
                                                <td className='border textCenter'><p>Extra Small PIP <br/>Implant (Sterile)</p></td>
                                                <td className='border textCenter'><p>$2750.00</p></td>
                                                <td className='border textCenter'><p>1</p></td>
                                                <td className='border textCenter'><p>$2750.00</p></td>
                                                </tr>
                                                <tr>
                                                <td className='border textCenter'><p>CD-LL-1020</p></td> 
                                                <td className='border textCenter'><p>840124501720</p></td>
                                                <td className='border textCenter'><p>LapiLock <br/>Fenistration <br/>Drill 2.0mm</p></td>
                                                <td className='border textCenter'><p>$595.00</p></td>
                                                <td className='border textCenter'><p>1</p></td>
                                                <td className='border textCenter'><p>$595.00</p></td>
                                                </tr>
                                                <tr>
                                                <td className='border textLeft' colspan="4"><p>Standard Day Air or Applicable Fees for 2nd day and Overnight may apply.</p></td>
                                                <td className='border textCenter'><p>Shipping /Handling</p></td>
                                                <td className='border textCenter'><p>$0</p></td>
                                                </tr>
                                                <tr>
                                                <td className='border textCenter' colspan="4"></td>
                                                <td className='border textCenter'><p><b>Total</b></p></td>
                                                <td className='border textCenter'><p><b>$3345.0</b></p></td>
                                                </tr>
                                                <tr>
                                                <td className='border' colspan="3"><p>Customer Signature:</p>
                                                <p className='signature'></p>
                                                <p> Signed on 04-24-2025</p>
                                                </td>
                                                <td className='border' colspan="3"><p>SEND PO: ORDERS@FUSIONORTHOPEDICS.COM</p></td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        </Box> 
                </DialogContent>
</Dialog >



<Dialog
open={openDuplicateOrder}
onClose={handleClickCloseDuplicateOrder}
aria-labelledby='customized-dialog-title'
sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
>
<DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57" }}>
                    <Typography variant='h6' component='span' color="white">
                    Duplicate Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseDuplicateOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' /> 
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}> Are you sure ? This will re-created this sales order!

                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
        <Button onClick={handleClickCloseDuplicateOrder} variant='outlined'>No</Button>
        <Button variant='contained' color='warning' type='submit'>Yes</Button>
    </DialogActions >
</Dialog >


<Dialog
open={openEmailModal}
onClose={handleClickCloseEmailModal}
aria-labelledby='customized-dialog-title'
sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
>
<DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                    Email Order
                    </Typography>
                    <CustomCloseButton  aria-label='close' onClick={handleClickCloseEmailModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
       
                <DialogContent >
                <Typography  variant='h4' component='span' >Test 215 Surgery Center - 04/25/2025</Typography>
                <CustomTextField
                                fullWidth
                                label="To"
                                sx={{ mb: 6, mt:4 }}
                            >
                            </CustomTextField>
                            <CustomTextField
                                fullWidth
                                label="CC"
                                sx={{ mb: 6 }}
                            >
                            </CustomTextField>
                            <CustomTextField
                                fullWidth
                                label="Subject"
                                sx={{ mb: 6 }}
                            >
                            </CustomTextField>

                                             <CustomTextField
                                                    fullWidth
                                                     label="Message Body"
                                                    multiline
                                                    rows={4}
                                                    sx={{ mb: 6 }}
                                                   
                                                />
                                           

                                    <FormLabel component="legend">Attached File </FormLabel>
                                        <Box sx={{display:'flex',alignItems:'center', fontSize:'16px',mb:4}}>
                                        <Icon icon='mdi:file-pdf-box' fontSize='30px' /> sales_order_report_468.pdf </Box>
                                            <TextField
                                                type="file"
                                                fullWidth
                                                className="custom-file-label"
                                                variant="outlined"
                                                sx={{ mb: 2 }}
                                            />
                                      

            

                </DialogContent>
                <DialogActions  sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
        <Button onClick={handleClickCloseEmailModal} variant='outlined'>Cancel</Button>
        <Button variant='contained' color='warning' >Send</Button>
    </DialogActions >

</Dialog >

<Dialog
open={openDeleteOrder}
onClose={handleClickCloseDeleteOrder}
aria-labelledby='customized-dialog-title'
sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
>
<DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                    Delete Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeleteOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure ? This will permanently delete this sales order!
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
        <Button onClick={handleClickCloseDeleteOrder} variant='outlined'>No</Button>
        <Button variant='contained' color='warning' type='submit'>Yes</Button>
    </DialogActions >
</Dialog >

        </div>
    )
}

export default savedOrders
