import React, { useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography
} from '@mui/material'
import { Icon } from '@iconify/react'
import AddFacility from '../myteam/components/myFacilities/AddFacility'
import CustomTextField from 'src/@core/components/mui/text-field'
import { styled } from '@mui/material/styles'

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
const createSalesOrder = () => {

    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)

    const handleOpenAddFacilityModal = () => setopenAddFacilityModal(true)

    const handleCloseAddFacilityModal = () => setopenAddFacilityModal(false)

    const [openEditItem, setOpenEditItem] = useState(false)
    const handleClickOpenEditItem = () => setOpenEditItem(true)
    const handleClickCloseEditItem = () => setOpenEditItem(false)




    return (
        <div>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Sales Order <small>New sales order to bill facility</small>
                </Typography>
            </Box>


            <Box className="create-order-data">
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={5} lg={5}>
                        <Card sx={{ flex: 1, padding: 2 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ pb: 1 }}>
                                        Select Facility
                                    </Typography>
                                    <Box onClick={handleOpenAddFacilityModal} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                        <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                            <Icon icon="mdi:plus-circle-outline"></Icon>
                                        </IconButton>
                                        <Typography variant='div' sx={{ mb: 0 }}>Add Facility</Typography>
                                    </Box>
                                </Box>
                                <CustomTextField
                                    select
                                    fullWidth
                                    id='select-multiple-default'
                                    sx={{ mb: 5 }}
                                >
                                </CustomTextField>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ pb: 1 }}>
                                        Sales Rep
                                    </Typography>
                                </Box>
                                <CustomTextField
                                    select
                                    fullWidth
                                    id='select-multiple-default' sx={{ mb: 5 }}
                                >
                                </CustomTextField>

                                <Typography variant='h4' sx={{ pb: 1 }}>
                                    Search & Add Items
                                </Typography>
                                <Box className="fus-search-sec" sx={{ pb: 6 }}>
                                    <TextField
                                        className="fus-search-field"
                                        placeholder="Search by Part # or Description"
                                        variant="outlined"
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton color='inherit'>
                                                        <Icon icon="mdi:search"></Icon>
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={7} lg={7}>
                        <Card sx={{ flex: 1.5, padding: 2 }}>
                            <CardContent>
                                <Typography variant='h4' sx={{ pb: 3 }}>
                                    Sales Order Items
                                </Typography>
                                <Box
                                    className="data-table"
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        bgcolor: 'background.paper',
                                        p: 3,
                                        mb: 8,
                                        borderRadius: 2,
                                        minHeight: 50,
                                    }}
                                >
                                    <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px' }}>
                                        Items haven't been added yet!
                                    </Typography>

                                    {/* product info */}

                                    <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 2, width: '100%' }}>
                                        <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, }}>
                                            <IconButton sx={{ marginRight: 1 }}>
                                                <Icon icon="mdi:cash"></Icon>
                                            </IconButton>
                                            <img src="https://picsum.photos/200/300" alt="Product" width="40" />
                                        </Box>
                                        <Box className="product-content">
                                            <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>Extra Small PIP Implant (Sterile)  </Typography>
                                            <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>HT-10-1120-S</Typography>
                                            <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                <Typography variant='div'>QTY : <b>1</b></Typography>
                                                <Typography variant='div'>Price : <b>$2750.00</b></Typography>
                                            </Box>
                                        </Box>
                                        <Box className="action" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <IconButton onClick={handleClickOpenEditItem} sx={{ background: '#FF8510', color: '#fff' }}>
                                                <Icon icon="mdi:square-edit-outline"></Icon>
                                            </IconButton>
                                            <IconButton sx={{ background: '#E42728', color: '#fff' }}>
                                                <Icon icon="mdi:delete-outline"></Icon>
                                            </IconButton>
                                        </Box>
                                    </Box>

                                    {/* product info */}


                                </Box>

                                <Divider />
                                <Box className="price-detail-cart" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>

                                    <Typography variant="h5" sx={{ mt: 2, fontWeight: 'bold' }}>
                                        Subtotal
                                    </Typography>

                                    <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                                        $0.00
                                    </Typography>

                                </Box>

                                <Box className="full-width-btn" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>
                                    <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled>
                                        Clear Cart
                                    </Button>
                                    <Button variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled>
                                        Review Sales Order
                                    </Button>
                                </Box>

                                {/* <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton>
                                <Icon icon="mdi:warning"></Icon>
                            </IconButton>
                            Items haven't been added yet!
                        </Typography>
 */}

                                {/* <Card sx={{ mt: 2, padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width={40} />
                                <Box>
                                    <Typography variant="subtitle1">PEEK Implant System Small</Typography>
                                    <Typography variant="body2" color="text.secondary">HT-10-1130-S</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold', mt: 1 }}>
                                        Quantity
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                        <IconButton size="small" color="red">
                                            <Icon icon="mdi:minus-box-outline"></Icon>

                                        </IconButton>
                                        <Typography variant="body1" sx={{ mx: 1 }}>1</Typography>
                                        <IconButton size="small" color="primary">
                                            <Icon icon="mdi:plus-box-outline"></Icon>

                                        </IconButton>
                                    </Box>
                                </Box>
                            </Box>

                            <Button variant="outlined" color="error" startIcon={
                                <IconButton size="small" color="primary">
                                    <Icon icon="mdi:close"></Icon>
                                </IconButton>}>
                                Remove
                            </Button>
                        </Card> */}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>


            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} />






            <Dialog
                className="lg-modal-popup"
                open={openEditItem}
                onClose={handleClickCloseEditItem}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseEditItem}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={7} className="productInfoSec" sx={{ flexWrap: 'wrap', mt: 0 }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>Extra Small PIP Implant (Sterile)  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 5 }}>HT-10-1120-S</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: 600, color: '#FDB615', mb: 2 }}>$2750.00</Typography>

                            <Box className="product-image" sx={{ width: '80%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width="40" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:852164007773</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F', fontWeight: 500 }}>Availability: 0</Typography>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Unit Price
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <Icon icon='mdi:currency-usd' fontSize={20} />
                                <CustomTextField
                                    fullWidth

                                >
                                </CustomTextField>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Quantity
                            </Typography>
                            <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                <IconButton className="increment-sign" size="small" color="red">
                                    <Icon icon="mdi:minus-thick"></Icon>
                                </IconButton>
                                <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>1</Typography>
                                <IconButton className="decrement-sign" size="small" color="primary">
                                    <Icon icon="mdi:plus-thick"></Icon>

                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 5 }} >
                                <Icon icon='mdi:truck' fontSize={20} />
                                <CustomTextField
                                    fullWidth
                                >
                                </CustomTextField>
                            </Box>
                            <Box>
                                <></>
                            </Box>
                        </Grid>
                    </Grid>

                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' color='warning' type='submit'> Add </Button>
                </DialogActions >
            </Dialog >


        </div >
    )
}

export default createSalesOrder
