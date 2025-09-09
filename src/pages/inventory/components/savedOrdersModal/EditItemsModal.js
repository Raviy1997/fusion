import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'

import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { useRouter } from 'next/router'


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


const EditItemsModal = ({ open, handleOpen, handleClose, selectedOrder }) => {
    const inventory = useinventory()
    const router = useRouter()
    const handleClickFetchOrderDetials = async () => {
        const res = await inventory.fetchRequestInventory(selectedOrder?.encrypted_id)
        if (res.messageCode === 200) {
            console.log(res.data, "JSON.stringify(res.data.product_list")
            sessionStorage.setItem('responseData', JSON.stringify(res.data));
            // sessionStorage.setItem('cartProducts', JSON.stringify(res.data.parts));

            handleClose()
            router.push({
                pathname: '/inventory/createInventoryOrder',
                query: { orderId: selectedOrder.encrypted_id },
            });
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
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Items
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Do you want to open and edit this inventory order ?</Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickFetchOrderDetials} variant='contained'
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

export default EditItemsModal
