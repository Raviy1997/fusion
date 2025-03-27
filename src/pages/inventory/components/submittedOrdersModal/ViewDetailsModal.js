import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, Divider } from '@mui/material'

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

const ViewDetailsModal = ({ open, handleClose }) => {
    return (
        <div>
            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Shipment #
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ padding: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Order Number</Typography>
                            <Typography>SP-186</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Status</Typography>
                            <Typography>Entered</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Ship To</Typography>
                            <Typography>(AR) B1 Solutions</Typography>
                            <Typography>1800 N Highway 96</Typography>
                            <Typography>Lavaca, Arkansas 72941</Typography>
                            <Typography>UNITED STATES</Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Tracking #</Typography>
                            <Typography sx={{ color: '#f39c12', mt: 1 }}>Coming soon</Typography>
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Created Date</Typography>
                            <Typography>03/06/2025</Typography>
                        </Box>
                    </Box>

                    <Divider />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', py: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Shipment Items</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Qty</Typography>
                    </Box>
                    <Divider />
                    {['HT-10-1120-S', 'CD-LL-0018', 'CD-LL-1020', 'FX-HD-2026'].map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', px: 2, py: 2 }}>
                            <Typography>{item}</Typography>
                            <Typography>1</Typography>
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
