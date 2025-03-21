import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'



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


const EditPhysicianModal = ({ open, handleClose }) => {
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
                        Edit Physician
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                        Physician Name
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <CustomTextField fullWidth placeholder="First Name Only (no titles)" name="firstName" />
                        </Grid>
                        <Grid item xs={6}>
                            <CustomTextField fullWidth placeholder="Last Name only" name="lastName" />
                        </Grid>
                    </Grid>

                    <Grid item xs={12} sm={10} mt={1}>
                        <Typography variant="body2" color="textSecondary">
                            <Icon icon="mdi:alert-octagon-outline" style={{ marginRight: 5 }} />
                            Please avoid adding titles i.e: Dr, DR., Doctor, Doc etc. Should be just first name and last name.
                        </Typography>
                    </Grid>

                    <Typography variant="h6" fontWeight="bold" mt={2} sx={{ mb: 3 }}>
                        Phone
                    </Typography>
                    <CustomTextField fullWidth name="phone" />

                    <Typography variant="h6" fontWeight="bold" mt={2} sx={{ mb: 3 }}>
                        Email
                    </Typography>
                    <CustomTextField fullWidth placeholder="Enter email" name="email" />

                    <Typography variant="h6" fontWeight="bold" mt={2} sx={{ mb: 3 }}>
                        Address
                    </Typography>
                    <CustomTextField fullWidth placeholder="Enter address" name="address" />
                </DialogContent>
                <DialogActions >
                    <Button onClick={handleClose} variant='outlined'
                    // sx={{ color: '#000', borderColor: '#000', '&:hover': { borderColor: '#000' } }}
                    >Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleClose} >
                        Save
                    </Button>
                </DialogActions >
            </Dialog>
        </div>
    )
}

export default EditPhysicianModal
