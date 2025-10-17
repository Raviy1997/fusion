import React from 'react'
import { Icon } from '@iconify/react'
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    styled,
    Typography
} from '@mui/material'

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

const MetalogixModal = ({ openMetalogix, closeMetalogix, quantity, onConfirm }) => {
    return (
        <Dialog
            className="lg-modal-popup"
            open={openMetalogix}
            aria-labelledby='customized-dialog-title'
            sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            onClose={(event, reason) => {
                if (reason !== 'backdropClick') {
                    closeMetalogix()
                }
            }}
            disableEscapeKeyDown
        >
            <DialogTitle
                id='customized-dialog-title'
                sx={{ p: 4, background: 'orange', position: 'relative' }}
            >
                <Typography variant='h6' component='span' color='white'>
                    Odd Quantity Detected for Metalogix Walker Rail
                </Typography>
                <CustomCloseButton aria-label='close' onClick={closeMetalogix}>
                    <Icon icon='tabler:x' fontSize='1.25rem' />
                </CustomCloseButton>
            </DialogTitle>

            <DialogContent sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                <Grid container spacing={5} className='productInfoSec'>
                    <Typography >
                        Metalogix Walker Rails are typically utilized as a pair. You currently have {quantity}{' '}
                        selected for this case. <br />
                        Did you actually utilize odd {quantity + 1} single Walker Rails?
                    </Typography>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ borderTop: '1px solid rgba(0, 0, 0, 0.05)', pt: 3 }}>
                <Button variant='outlined' onClick={closeMetalogix}>
                    No - Keep Current Quantity
                </Button>
                <Button variant='contained' color='warning' onClick={onConfirm}>
                    Yes - Update Quantity
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default MetalogixModal
