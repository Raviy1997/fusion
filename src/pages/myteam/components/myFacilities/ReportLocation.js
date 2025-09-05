import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'

import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { useSpinner } from 'src/context/SpinnerContext'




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


const ReportLocation = ({ open, handleClose, facility }) => {
    const facilities = useMyFacilities()


    const handleReportLocationClosed = async () => {
        const res = await facilities.reportLocationClosed(facility)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClose()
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
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Report Location Closed
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography>Are you sure to close this location report?</Typography>
                </DialogContent>
                <DialogActions >
                    <Button variant='contained' onClick={handleReportLocationClosed}>Yes</Button>
                    <Button variant='outlined' color='warning' onClick={handleClose} >
                        No
                    </Button>
                </DialogActions >
            </Dialog>

        </div>
    )
}

export default ReportLocation
