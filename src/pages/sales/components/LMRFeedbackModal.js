import React, { useEffect, useState } from 'react'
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
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useCart } from 'src/context/CartContext'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'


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

const schema = yup.object().shape({
    comments: yup.string().required('Comments are required')
})

const LMRFeedbackModal = ({ open, handleClose, product, onSubmitFeedback }) => {
    const [selectedSatisfaction, setSelectedSatisfaction] = useState('')

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            comments: ''
        }
    })


    const satisfactionOptions = [
        "Strongly Unsatisfied",
        "Unsatisfied",
        "Somewhat Unsatisfied",
        "Unsure",
        "Somewhat Satisfied",
        "Satisfied",
        "Strongly Satisfied"
    ]


    const handleFeedbackSubmit = (data) => {
        const feedback = {
            satisfaction: selectedSatisfaction,
            comments: data.comments
        }

        if (onSubmitFeedback) {
            onSubmitFeedback(feedback, true, true)
        }

        setSelectedSatisfaction('')
        reset()
    }


    const handleCloseAndReset = () => {
        setSelectedSatisfaction('')
        reset()
        handleClose()
    }


    return (
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                // onClose={handleCloseAndReset}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCloseAndReset()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        LMR Feedback Preview
                    </Typography>
                    <CustomCloseButton className='cus-secondary-greenclose' aria-label='close' onClick={handleCloseAndReset}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>



                <DialogContent>
                    <Typography variant='h4'>Please provide feedback for the following LMR product(s)</Typography>
                    <Typography>{product?.map(p => p.product_name).join(', ')}</Typography>

                    <Typography variant='h4' sx={{ mt: 4 }}>Rate the doctor's satisfaction with the LMR product(s)</Typography>

                    <Box className='lmr-satisfaction' sx={{ display: 'flex', justifyContent: 'space-between', mt: 7, mb: 7 }}>
                        {satisfactionOptions.map(option => (
                            <Box
                                key={option}
                                sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
                                onClick={() => setSelectedSatisfaction(option)}
                            >
                                <Icon
                                    icon="mdi:circle"
                                    color={selectedSatisfaction === option ? "orange" : "lightgray"}
                                    width={24}
                                    height={24}
                                />
                                <Typography variant="caption" sx={{ color: '#000 !important' }}>{option}</Typography>
                            </Box>
                        ))}
                    </Box>

                    <Typography >Comments</Typography>
                    <Controller
                        name='comments'
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                fullWidth
                                multiline
                                rows={4}
                                error={!!errors.comments}
                                helperText={errors.comments?.message}
                                sx={{ mt: 1 }}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button variant="contained" type='submit' onClick={handleSubmit(handleFeedbackSubmit)}>
                        Submit Feedback
                    </Button>
                </DialogActions>

            </Dialog >
        </div>
    )
}

export default LMRFeedbackModal
