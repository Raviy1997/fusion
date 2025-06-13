import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, Divider, Link } from '@mui/material'

import { Icon } from '@iconify/react'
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

const ViewDetailsModal = ({ open, handleClose, shipTrackingData, selectedToNum, statusLabels }) => {
    return (
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleClose}
                // fullWidth={true}
                // maxWidth={'md'}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: " #1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Shipment #
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ padding: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', mb: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Order Number</Typography>
                            <Typography sx={{ mt: 5 }}>{shipTrackingData?.orderNumber}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Tracking #</Typography>
                            {/* <Typography sx={{ color: '#f39c12', mb: 5 }}>{shipTrackingData?.trackingNumber}</Typography> */}
                            {shipTrackingData?.trackingNumber && (
                                <Typography sx={{ color: '#f39c12', mb: 5 }}>
                                    {shipTrackingData.trackingNumber !== 'Coming soon' ? (
                                        <Link
                                            href={`https://www.fedex.com/fedextrack/?action=track&trackingnumber=${shipTrackingData.trackingNumber}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            underline="none"
                                            sx={{ color: '#f39c12' }}
                                        >
                                            {shipTrackingData.trackingNumber}
                                        </Link>
                                    ) : (
                                        shipTrackingData.trackingNumber
                                    )}
                                </Typography>
                            )}

                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Status</Typography>
                            <Typography sx={{ mt: 5 }}>  {statusLabels[selectedToNum] || '-'}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Created Date</Typography>
                            <Typography sx={{ mb: 5 }}>{shipTrackingData?.createdOn}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Ship To</Typography>
                            {/* <Typography>{shipTrackingData?.toAddressName}</Typography> */}
                            <Typography>{shipTrackingData?.toAddressName}<br />{shipTrackingData?.toAddress}<br />{shipTrackingData?.toCity}, {shipTrackingData?.toState}{shipTrackingData?.toZip}<br />{shipTrackingData?.toCountry}</Typography>
                            {/* <Typography>Lavaca, Arkansas 72941</Typography>
                            <Typography>UNITED STATES</Typography> */}
                        </Box>
                    </Box>

                    <Divider />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', py: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Shipment Items</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Qty</Typography>
                    </Box>
                    <Divider />
                    {shipTrackingData?.items?.map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', px: 2, py: 2 }}>
                            <Typography>{item?.part_number}</Typography>
                            <Typography>{item?.qty}</Typography>
                        </Box>
                    ))}
                </DialogContent>
                <DialogActions >

                </DialogActions >
            </Dialog>
        </div>
    )
}

export default ViewDetailsModal
