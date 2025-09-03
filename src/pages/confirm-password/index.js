import React, { useEffect, useState } from 'react'
import Link from 'next/link'

// ** MUI Components
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import InputAdornment from '@mui/material/InputAdornment'
import MuiFormControlLabel from '@mui/material/FormControlLabel'
import Spinner from 'src/@core/components/spinner';

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import { useRouter } from 'next/router'
import { useAuth } from 'src/hooks/authentication/useAuth'
import { useForm, Controller } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

const LinkStyled = styled(Link)(({ theme }) => ({
    textDecoration: 'none',
    color: `${theme.palette.primary.main} !important`
}))
const RightWrapper = styled(Box)(({ theme }) => ({
    width: '100%',
    [theme.breakpoints.up('md')]: {
        maxWidth: 450
    },
    [theme.breakpoints.up('lg')]: {
        maxWidth: 600
    },
    [theme.breakpoints.up('xl')]: {
        maxWidth: 750
    }
}))


const schema = yup.object().shape({
    password: yup
        .string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[@$!%*?&]/, 'Password must contain at least one special character'),
    confirmPassword: yup
        .string()
        .required('Confirm Password is required')
        .oneOf([yup.ref('password')], 'Passwords must match')
})


const index = () => {
    const router = useRouter()
    const auth = useAuth()

    const [decodedData, setDecodedData] = useState(null)
    const [isValid, setIsValid] = useState(null)
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const { handleSubmit, control, formState: { errors, isSubmitting }, reset } = useForm({
        resolver: yupResolver(schema),
        mode: 'onBlur'
    })


    useEffect(() => {
        if (!router.isReady) return

        const cleanPath = router.asPath.split('?')[0]
        const parts = cleanPath.split('/').filter(Boolean)

        if (parts.length >= 2) {
            try {
                const [param1, param2] = parts
                setDecodedData({
                    decodedPart1: atob(param1),
                    decodedPart2: atob(param2),
                })
            } catch (err) {
            }
        }
    }, [router.isReady, router.asPath])

    useEffect(() => {
        if (decodedData) {
            const checkStatus = async () => {
                const res = await auth.checkPasswordStatus(decodedData.decodedPart1)
                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    setIsValid(true)
                } else {
                    setIsValid(false)
                }

            }

            checkStatus()
        }
    }, [decodedData])


    if (isValid === null) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                <Spinner />
            </Box>
        )
    }

    if (isValid === false) {
        return (
            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100vh">
                <Typography variant="h6" color="error">❌ Invalid or expired link</Typography>
                <Button variant="contained" sx={{ mt: 2 }} onClick={() => router.push('/login')}>
                    Go to Login
                </Button>
            </Box>
        )
    }



    const maskEmail = (email) => {
        if (!email) return ''
        const [user, domain] = email.split('@')
        if (!user || !domain) return email
        const maskedUser = user.slice(0, 2) + '*'.repeat(user.length - 2)
        return `${maskedUser}@${domain}`
    }


    const onSubmit = async (data) => {
        const res = await auth.changePassword(decodedData.decodedPart1, data.password)
        if (res.messageCode === "200" && res.messageType === 'success') {
            reset()
            setTimeout(() => {
                router.push('/login')
            }, 2000)
        }

    }


    return (
        <Box className='resetPassword info-account' sx={{ backgroundColor: '#fdb615' }}>
            <Box className="inner-content" sx={{ width: '91.7%', maxWidth: 900, backgroundColor: '#fff', margin: 'auto' }}>
                <Box
                    className='leftSide-content col-6'
                    sx={{
                        p: [6, 12],
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <Box sx={{ width: '100%' }}>
                        <Box sx={{ mb: 6 }}>
                            <Typography className="display-4 " variant='h1' sx={{ mb: 1.5, color: '#FDB615' }}>
                                Reset Password
                            </Typography>
                            <Typography sx={{ color: 'text.secondary', fontSize: '16px' }}>
                                We sent a verification code to your registered email
                            </Typography>
                            {/* <Typography sx={{ color: '#FDB615', fontSize: '16px' }}>
                                {maskEmail(decodedData?.decodedPart1)}
                            </Typography> */}
                        </Box>

                        <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete='off'>
                            <Box sx={{ mb: 1.5 }}>
                                <Controller
                                    name="password"
                                    control={control}
                                    defaultValue=""
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='New Password'
                                            type={showPassword ? 'text' : 'password'}
                                            sx={{
                                                mb: 4
                                            }}
                                            error={!!errors.password}
                                            helperText={errors.password?.message}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position='end'>
                                                        <IconButton onClick={() => setShowPassword(prev => !prev)}>
                                                            <Icon fontSize='1.25rem' icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    )}
                                />
                            </Box>

                            <Box sx={{ mb: 1.5 }}>
                                <Controller
                                    name="confirmPassword"
                                    control={control}
                                    defaultValue=""
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Confirm Password'
                                            sx={{
                                                mb: 4
                                            }}
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            error={!!errors.confirmPassword}
                                            helperText={errors.confirmPassword?.message}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position='end'>
                                                        <IconButton onClick={() => setShowConfirmPassword(prev => !prev)}>
                                                            <Icon fontSize='1.25rem' icon={showConfirmPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />
                                    )}
                                />
                            </Box>
                            <Button
                                fullWidth
                                type='submit'
                                variant='contained'
                                disabled={isSubmitting}
                                sx={{
                                    mb: 4,
                                    opacity: isSubmitting ? 0.6 : 1,
                                    pointerEvents: isSubmitting ? 'none' : 'auto'
                                }}

                            >
                                {isSubmitting ? 'Submitting...' : 'Set New Password'}
                            </Button>
                            {/* <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', fontSize: '16px', mb: 2 }}>
                                <Typography sx={{ color: 'text.secondary', mr: 2, fontSize: '14px' }}>Didn't get the code ?</Typography>
                                <Typography sx={{ fontSize: '14px' }} href='#' component={LinkStyled}>
                                    Resend Code
                                </Typography>
                            </Box> */}
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', minHeight: '40px', fontSize: '16px' }}>
                                <Typography sx={{ fontSize: '14px', color: '#FDB615', display: 'flex', gap: 2 }} href='/login' component={LinkStyled}>
                                    <Icon fontSize='1.25rem' icon="mdi:chevron-left" />  Back to login
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', mt: 1 }}>
                                <Typography sx={{ fontSize: '14px' }} >© 2025 <a className="text-orange text-bold-800 grey darken-2" href="#">Fusion Orthopedics</a> All rights reserved.</Typography>
                            </Box>
                        </form>
                    </Box>
                </Box>

                <RightWrapper className='rightSide-content col-6' sx={{ backgroundColor: '#fffcff' }}>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'Column',
                        height: '100%',
                        p: 4

                    }}>
                        <Box sx={{ width: '90%', maxWidth: 160, p: 4 }}> <img src={`/images/pages/fusion-orth.png`} />
                        </Box>
                        <Box sx={{ width: '80%' }}> <img src={`/images/pages/Resetpassword.svg`} /></Box>
                    </Box>
                </RightWrapper>
            </Box>
        </Box >
    )
}

index.getLayout = page => page;

index.authGuard = false;
index.guestGuard = false;
export default index