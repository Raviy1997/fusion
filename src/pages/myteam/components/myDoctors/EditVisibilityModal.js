import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions } from '@mui/material'
import { rows } from 'src/@fake-db/table/static-data'
import { DataGrid } from '@mui/x-data-grid'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'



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

const EditVisibilityModal = ({ open, handleOpen, handleClose }) => {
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
                        Visibility
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <CustomAutocomplete
                        multiple
                        sx={{ width: 325 }}
                        options={top100Films}
                        filterSelectedOptions
                        defaultValue={[top100Films[13]]}
                        id='autocomplete-multiple-outlined'
                        getOptionLabel={option => option.title || ''}
                        renderInput={params => <CustomTextField {...params} label='Sales Rep -' />}
                    />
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

export default EditVisibilityModal
