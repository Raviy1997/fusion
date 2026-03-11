// ** React Imports
import { useEffect, useState } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Components
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import InputAdornment from '@mui/material/InputAdornment'
import MuiFormControlLabel from '@mui/material/FormControlLabel'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Hooks
import { useAuth } from 'src/hooks/authentication/useAuth'
import useBgColor from 'src/@core/hooks/useBgColor'
import { useSettings } from 'src/@core/hooks/useSettings'

// ** Configs

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Demo Imports
import { useSpinner } from 'src/context/SpinnerContext'

// ** Styled Components
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  maxHeight: 680,
  marginTop: theme.spacing(12),
  marginBottom: theme.spacing(12),
  [theme.breakpoints.down(1540)]: {
    maxHeight: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxHeight: 500
  }
}))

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

const LinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: `${theme.palette.primary.main} !important`
}))

const FormControlLabel = styled(MuiFormControlLabel)(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    color: theme.palette.text.secondary
  }
}))

const schema = yup.object().shape({
  email: yup
    .string()
    .email('Enter a valid email')
    .required('Email is required'),
  password: yup
    .string()
    .min(5, 'Password must be at least 5 characters')
    .required('Password is required')

})

const forgotPasswordSchema = yup.object().shape({
  email: yup
    .string()
    .email('Enter a valid email')
    .required('Email is required'),
})

// const defaultValues = {
//   password: 'admin@123',
//   email: 'tarunsharma192@gmail.com'
// }

const LoginPage = () => {
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)

  // ** Hooks
  const auth = useAuth()
  const theme = useTheme()
  const bgColors = useBgColor()
  const { settings } = useSettings()
  const hidden = useMediaQuery(theme.breakpoints.down('sm'))

  // ** Vars
  const { skin } = settings

  const {
    control,
    setError,
    handleSubmit,
    register,
    formState: { errors, isSubmitting }
  } = useForm({
    // defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  })

  const {
    control: passwordControl,
    setError: passwordSetError,
    handleSubmit: handlePasswordSubmit,
    register: passwordRegister,
    reset,
    formState: { errors: errorsPassword, isSubmitting: passwordSubmitting }
  } = useForm({
    resolver: yupResolver(forgotPasswordSchema)
  })

  const onSubmit = async (data) => {

    const { email, password } = data
    await auth.login({
      email: email,
      password
    })
  }


  const imageSource = skin === 'bordered' ? 'auth-v2-login-illustration-bordered' : 'auth-v2-login-illustration'
  const [openForgotPassword, setOpenForgotPassword] = useState(false)
  const handleClickOpenPassword = () => setOpenForgotPassword(true)
  const handleClickClosePassword = () => setOpenForgotPassword(false)

  const handleForgotPassword = async (data) => {
    const { email } = data

    const res = await auth.forgotPassword(email)
    if (res?.messageCode === 200 && res?.messageType === 'success') {
      reset()
      handleClickClosePassword()
    }
  }

  return (
    <Box className='login-sec info-account' sx={{ backgroundColor: '#fdb615' }}>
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
              <Typography className="display-4" variant='h1' sx={{ mb: 1.5, color: '#FDB615' }}>
                Login
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '16px' }}>
                Welcome back, please login to your account.
              </Typography>
            </Box>

            <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ mb: 5 }}>
                <Controller
                  name='email'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CustomTextField
                      fullWidth
                      autoFocus
                      label='Email'
                      value={value || ""}
                      onBlur={onBlur}
                      onChange={onChange}
                      // placeholder='admin@vuexy.com'
                      error={Boolean(errors.email)}
                      {...(errors.email && { helperText: errors.email.message })}
                    />
                  )}
                />
              </Box>
              <Box sx={{ mb: 1.5 }}>
                <Controller
                  name='password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CustomTextField
                      fullWidth
                      value={value}
                      onBlur={onBlur}
                      label='Password'
                      onChange={onChange}
                      id='auth-login-v2-password'
                      error={Boolean(errors.password)}
                      {...(errors.password && { helperText: errors.password.message })}
                      type={showPassword ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onMouseDown={e => e.preventDefault()}
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              <Icon fontSize='1.25rem' icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Box>
              <Box
                sx={{
                  mb: 5,
                  mt: 3,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >

                <Typography sx={{ color: '#fdb615', cursor: 'pointer', fontSize: '14px' }} onClick={handleClickOpenPassword}>
                  Forgot Password?
                </Typography>
              </Box>
              {/* <Button fullWidth type='submit' variant='contained' sx={{ mb: 4 }}>
                Login
              </Button> */}
              <Button
                fullWidth
                type='submit'
                variant='contained'
                disabled={isSubmitting}
                sx={{
                  mb: 4,
                  cursor: isSubmitting
                    ? 'not-allowed'
                    : 'pointer',
                  opacity: isSubmitting ? 0.6 : 1
                }}
              >
                {isSubmitting ? 'Logging in…' : 'Login'}
              </Button>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', minHeight: '40px', fontSize: '16px' }}>
                <Typography sx={{ color: 'text.secondary', mr: 2, fontSize: '14px' }}>Not registered yet?</Typography>
                <Typography sx={{ fontSize: '14px' }} href='/register' component={LinkStyled}>
                  Create an account
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', mt: 10 }}>
                <Typography sx={{ fontSize: '14px' }} >© 2025 <a className="text-orange text-bold-800 grey darken-2" href="#">Fusion Orthopedics</a> All rights reserved.</Typography>
              </Box>
            </form>
          </Box>
        </Box>


        {!hidden ? (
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
              <Box sx={{ width: '80%' }}> <img src={`/images/pages/login-vector.svg`} /></Box>


            </Box>



          </RightWrapper>
        ) : null}
      </Box>

      <Dialog
        open={openForgotPassword}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick') {
            handleClickClosePassword()
          }
        }}
        aria-labelledby='customized-dialog-title'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        disableEscapeKeyDown
      >
        <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
          <Typography variant='h4'>
            Forgot Password? 🔒
          </Typography>
          <CustomCloseButton aria-label='close' onClick={handleClickClosePassword}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
        </DialogTitle>

        <form noValidate autoComplete='off' onSubmit={handlePasswordSubmit(handleForgotPassword)}>
          <DialogContent>
            <Typography
              variant='div'
              sx={{ fontSize: '18px', fontWeight: '500', pb: 5, display: 'block' }}
            >
              Enter your email and we'll send you instructions to reset your password.
            </Typography>

            <CustomTextField
              fullWidth
              autoFocus
              type='email'
              label='Email'
              sx={{ display: 'flex', mb: 4 }}
              {...passwordRegister('email', { required: 'Email is required' })}
              error={!!errorsPassword.email}
              helperText={errorsPassword.email?.message}
            />
          </DialogContent>

          <Divider />

          <DialogActions >
            <Button
              type='submit'
              variant='contained'
              disabled={passwordSubmitting}
              sx={{
                cursor: passwordSubmitting ? 'not-allowed' : 'pointer',
                opacity: passwordSubmitting ? 0.6 : 1
              }}
            >
              {passwordSubmitting ? 'Submitting...' : 'Send reset link'}
            </Button>
          </DialogActions>
        </form>
      </Dialog >

    </Box>
  )
}
LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
LoginPage.guestGuard = true

export default LoginPage
