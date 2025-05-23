import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'

import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'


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


const DeleteOrderModal = ({ open, handleOpen, handleClose, selectedOrder }) => {
    const inventory = useinventory()

    const handleDeleteOrder = async () => {
        const res = await inventory.deleteInventoryOrder(selectedOrder.id)
        if (res.messageCode === 200) {
            handleClose()
            inventory.fetchSavedOrders()
        }
    }

    return (
        <div>
            <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure ? This will permanently delete this inventory order!</Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-redbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleDeleteOrder} variant='contained'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Yes</Button>
                    <Button variant='outlined' color='warning' onClick={handleClose} >
                        No
                    </Button>
                </DialogActions >
            </Dialog>
        </div>
    )
}

export default DeleteOrderModal
