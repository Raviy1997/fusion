import React, { useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody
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

const DetailItemModal = ({ open, handleClose, productDetails }) => {
    const inventory = productDetails?.inventoryQtys
    return (
        <div>

            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
                    <Typography variant='h6' component='span'>
                        Product Details
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='m-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={10} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo' xs={12} md={6} sm={6} lg={4}>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{productDetails?.product?.description}  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{productDetails?.product?.num}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(productDetails?.product?.best_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ border: '1px solid #FDB615', borderRadius: 1, mt: 3, display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, px: 3, pb: 3 }}>
                                <img src={
                                    productDetails?.product?.image
                                        ? `data:image/jpeg;base64,${productDetails?.product?.image}`
                                        : '/images/products/image-placeholder-icon.png'
                                } alt="Product" width="50%" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo' xs={12} md={6} sm={6} lg={8}>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{productDetails?.product?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}> Availability: {Object.keys(productDetails?.total || {}).length > 0 ? productDetails.total.avl_for_sale : 0}</Typography>

                            <hr />
                            <Box>
                                {inventory?.length > 0 && (
                                    <>
                                        <Typography variant='h6' sx={{ mb: 2 }}>
                                            Inventory Lookup
                                        </Typography>

                                        <Table size="small" sx={{ borderTop: '1px solid #F8F8F8', mb: 2 }}>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell sx={{ borderBottom: '1px solid #F8F8F8', px: 5, py: 2 }}><strong>Group</strong></TableCell>
                                                    <TableCell sx={{ borderBottom: '1px solid #F8F8F8', px: 5, py: 2 }}><strong>Avl for Sale</strong></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {inventory?.map((item, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell sx={{ fontSize: 12, fontWeight: 600, px: 5, py: 2, borderBottom: '1px solid #F8F8F8' }}>{item?.locationGroupName}</TableCell>
                                                        <TableCell sx={{ fontSize: 12, px: 5, py: 2, borderBottom: '1px solid #F8F8F8' }}>{item?.avl_for_sale}</TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow>
                                                    <TableCell sx={{ fontSize: 12, fontWeight: 600, px: 5, py: 2, borderBottom: '1px solid #F8F8F8' }}>Total</TableCell>
                                                    <TableCell sx={{ fontSize: 12, px: 5, py: 2, borderBottom: '1px solid #F8F8F8' }}>{productDetails?.total?.avl_for_sale}</TableCell>
                                                </TableRow>


                                            </TableBody>
                                        </Table>
                                    </>
                                )}
                            </Box>
                        </Grid>
                    </Grid>

                </DialogContent>

            </Dialog >

        </div >
    )
}


export default DetailItemModal
