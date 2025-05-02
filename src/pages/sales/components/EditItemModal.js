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


const EditItemModal = ({ open, handleClose }) => {
    return (
        <div>

            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>Extra Small PIP Implant (Sterile)  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>HT-10-1120-S</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>$2750.00</Typography>

                            <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width="40" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:852164007773</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>Availability: 0</Typography>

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
        </div>
    )
}

export default EditItemModal
