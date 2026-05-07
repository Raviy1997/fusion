// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** MUI Imports

import Link from 'next/link'
// ** Third Party Imports
import toast from 'react-hot-toast'
import 'react-phone-input-2/lib/style.css'
// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Custom Components Imports
import StepperCustomDot from 'src/views/forms/form-wizard/StepperCustomDot'

import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Util Import
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

// ** Styled Component
import StepperWrapper from 'src/@core/styles/mui/stepper'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Avatar from '@mui/material/Avatar'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Stepper from '@mui/material/Stepper'
import MenuItem from '@mui/material/MenuItem'
import { styled } from '@mui/material/styles'
import StepLabel from '@mui/material/StepLabel'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import MuiStep from '@mui/material/Step'
import InputAdornment from '@mui/material/InputAdornment'
import CardContent from '@mui/material/CardContent'
import { Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, Radio, RadioGroup, TextField } from '@mui/material'



import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useUsers } from 'src/hooks/settings/users'
import { useAuth } from 'src/hooks/authentication/useAuth'
import { useSpinner } from 'src/context/SpinnerContext'
import { useRouter } from 'next/router'
import PhoneInput from 'react-phone-input-2'



const stepOneSchema = yup.object().shape({
    firstName: yup.string().required('First Name is required'),
    lastName: yup.string().required('Last Name is required'),
    // email: yup.string().email('Enter a valid email').required('Email is required'),
    email: yup
        .string()
        .transform((value) => value?.replace(/\s+/g, '')) // 🔥 remove ALL spaces
        .email('Enter a valid email')
        .required('Email is required'),
    password: yup.string().required('Password is required'),
    password2: yup
        .string()
        .oneOf([yup.ref('password'), null], 'Passwords must match')
        .required('Confirm Password is required')
})

const stepTwoSchema = yup.object().shape({
    phoneNumber: yup
        .string()
        .required('Phone Number is required')
        .matches(
            /^[+]?[\d\s()-]{10,}$/,
            'Enter a valid phone number'
        ),
    primaryAddress: yup.string().required('Primary Address is required'),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    zip: yup.string().required('Zip is required'),
})

// const stepThreeSchema = yup.object().shape({
//     distributorName: yup.string().required('Distributor Name is required'),
//     primaryServiceArea: yup.string().required('Primary Distribution Service Area is required'),
//     primarySurgeons: yup.string().required('Primary Surgeons is required'),
//     prospectiveSurgeons: yup.string().required('Prospective Surgeons is required'),

// })

const getStepThreeSchema = (roleID) => {
    switch (roleID) {
        case 11:
            return yup.object().shape({
                facilityName: yup.string().required('Facility Name is required'),
                facilityPhone: yup.string().required('Facility Phone is required'),
                facilityStreet: yup.string().required('Street is required'),
                facilityCity: yup.string().required('City is required'),
                facilityState: yup.string().required('State is required'),
                facilityZip: yup.string().required('Zip is required'),
                facilityCountry: yup.string().required('Country is required')
            });

        case 3:
            return yup.object().shape({
                distributorName: yup.string().required('Distributor Name is required'),
                primaryServiceArea: yup.string().required('Primary Service Area is required'),
                primarySurgeons: yup.string().required('Primary Surgeons are required'),
                prospectiveSurgeons: yup.string().required('Prospective Surgeons are required')
            });

        case 2:
            return yup.object().shape({
                distributorName: yup.string().required('Distributor Name is required'),
                primaryServiceArea: yup.string().required('Primary Service Area is required'),
                primarySurgeons: yup.string().required('Primary Surgeons are required'),
                prospectiveSurgeons: yup.string().required('Prospective Surgeons are required'),
                ein: yup.string().required('EIN or SSN is required'),
                w9_file: yup
                    .mixed()
                    .test('required', 'W9 file is required', (value) => value instanceof File),
            });

        default:
            return yup.object().shape({
                distributorName: yup.string().nullable(),
                primaryServiceArea: yup.string().nullable(),
                primarySurgeons: yup.string().nullable(),
                prospectiveSurgeons: yup.string().nullable(),
            });
    }
};


const stepFourSchema = yup.object().shape({
    privacyPolicy: yup
        .boolean()
        .oneOf([true], 'You must accept the Privacy Policy')
        .required('You must accept the Privacy Policy'),
    termsAndConditions: yup
        .boolean()
        .oneOf([true], 'You must accept the Terms & Conditions')
        .required('You must accept the Terms & Conditions')
});


const shippingSchema = yup.object().shape({
    shipping_address: yup.string().required('Shipping Address is required'),
    shipping_city: yup.string().required('Shipping City is required'),
    shipping_state: yup.string().required('Shipping State is required'),
    shipping_zip: yup.string().required('Shipping Zip is required'),
})



const steps = [
    {
        stepNumber: 1,
        title: 'Account Details',
        subtitle: 'Setup Account Details'
    },
    {
        stepNumber: 2,
        title: 'Personal Info',
        subtitle: 'Add Personal Info and Address'
    },
    {
        stepNumber: 3,
        title: 'My Affiliation',
        subtitle: 'Specify Affiliation Info'
    },
    {
        stepNumber: 4,
        title: 'Confirm Policy & Terms ',
        subtitle: 'Privacy Policy / Terms & Conditions'
    }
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


const StepperHeaderContainer = styled(CardContent)(({ theme }) => ({
    borderRight: `1px solid ${theme.palette.divider}`,
    [theme.breakpoints.down('md')]: {
        borderRight: 0,
        borderBottom: `1px solid ${theme.palette.divider}`
    }
}))

const LinkStyled = styled(Link)(({ theme }) => ({
    textDecoration: 'none',
    color: `${theme.palette.primary.main} !important`
}))

const Step = styled(MuiStep)(({ theme }) => ({
    '& .MuiStepLabel-root': {
        paddingTop: 0
    },
    '&:not(:last-of-type) .MuiStepLabel-root': {
        paddingBottom: theme.spacing(6)
    },
    '&:last-of-type .MuiStepLabel-root': {
        paddingBottom: 0
    },
    '& .MuiStepLabel-iconContainer': {
        display: 'none'
    },
    '& .step-subtitle': {
        color: `${theme.palette.text.disabled} !important`
    },
    '& + svg': {
        color: theme.palette.text.disabled
    },
    '&.Mui-completed .step-title': {
        color: theme.palette.text.disabled
    }
}))

const RegisterPage = () => {
    // ** States
    const [email, setEmail] = useState('')
    const [google, setGoogle] = useState('')
    const [country, setCountry] = useState('')
    const [twitter, setTwitter] = useState('')
    const [username, setUsername] = useState('')
    const [lastName, setLastName] = useState('')
    const [facebook, setFacebook] = useState('')
    const [linkedIn, setLinkedIn] = useState('')
    const [activeStep, setActiveStep] = useState(0)
    const [language, setLanguage] = useState([])

    const user = useAuth()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const [state, setState] = useState({
        password: '',
        password2: '',
        showPassword: false,
        showPassword2: false
    })

    // Handle Stepper
    const handleBack = () => {
        setActiveStep(prevActiveStep => prevActiveStep - 1)
    }

    const handleNext = () => {
        setActiveStep(prevActiveStep => prevActiveStep + 1)
        if (activeStep === steps.length - 1) {
            toast.success('Form Submitted')
        }
    }

    const handleReset = () => {
        setEmail('')
        setGoogle('')
        setCountry('')
        setTwitter('')
        setUsername('')
        setLastName('')
        setFacebook('')
        setLinkedIn('')
        setLanguage([])
        setActiveStep(0)
        setState({ ...state, password: '', password2: '' })
    }

    // Handle Password
    const handlePasswordChange = prop => event => {
        setState({ ...state, [prop]: event.target.value })
    }

    const handleClickShowPassword = () => {
        setState({ ...state, showPassword: !state.showPassword })
    }

    // Handle Confirm Password
    const handleConfirmChange = prop => event => {
        setState({ ...state, [prop]: event.target.value })
    }

    const handleClickShowConfirmPassword = () => {
        setState({ ...state, showPassword2: !state.showPassword2 })
    }

    // Handle Language
    const handleSelectChange = event => {
        setLanguage(event.target.value)
    }

    const getSchemaForStep = step => {
        switch (step) {
            case 0:
                return stepOneSchema
            case 1:
                return stepTwoSchema
            case 2:
                return getStepThreeSchema(role?.roleID)
            case 3:
                return stepFourSchema
            default:
                return yup.object().shape({})
        }
    }

    const auth = useAuth()
    const router = useRouter()

    const { setLoading } = useSpinner()

    useEffect(() => {
        setLoading(auth.loading);
    }, [auth.loading,]);


    const [role, setUserRole] = useState('')
    const [isEmailValidating, setIsEmailValidating] = useState(false);
    const [isEmailValid, setIsEmailValid] = useState(false);
    const [hideFacilityFields, setHideFacilityFields] = useState(false)
    const [hideSalesRepFields, setHideSalesRepFields] = useState(false)
    const [hideDistributorFields, setHideDistributorFields] = useState(false)
    const [hideFusionEmpFields, setHideFusionEmpFields] = useState(false)
    const [hideOfficeAdmFields, setHideOfficeAdmFields] = useState(false)
    const [resUsername, setResUsername] = useState('')
    useEffect(() => {
        setUserRole(auth?.userRole?.userinfo || '')
    }, [auth?.userRole?.userinfo])


    useEffect(() => {
        if (role?.roleID === 11) {
            setHideFacilityFields(true)
            setHideSalesRepFields(false)
            setHideDistributorFields(false)
            setHideFusionEmpFields(false)
            setHideOfficeAdmFields(false)
        } else if (role?.roleID === 3) {
            setHideFacilityFields(false)
            setHideSalesRepFields(true)
            setHideDistributorFields(false)
            setHideFusionEmpFields(false)
            setHideOfficeAdmFields(false)
        } else if (role?.roleID === 2) {
            setHideFacilityFields(false)
            setHideSalesRepFields(false)
            setHideDistributorFields(true)
            setHideFusionEmpFields(false)
            setHideOfficeAdmFields(false)
        } else if (role?.roleID === 6) {
            setHideFacilityFields(false)
            setHideSalesRepFields(false)
            setHideDistributorFields(false)
            setHideFusionEmpFields(true)
            setHideOfficeAdmFields(false)
        } else if (role?.roleID === 10) {
            setHideFacilityFields(false)
            setHideSalesRepFields(false)
            setHideDistributorFields(false)
            setHideFusionEmpFields(false)
            setHideOfficeAdmFields(true)
        } else {
            setHideFacilityFields(false)
            setHideSalesRepFields(false)
            setHideDistributorFields(false)
            setHideFusionEmpFields(false)
            setHideOfficeAdmFields(false)
        }
    }, [role])

    const getStepContent = step => {
        switch (step) {
            case 0:
                return (
                    <Fragment>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="firstName"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        onBlur={handleNameChange}
                                        label="First Name"
                                        placeholder="John"
                                        error={!!errors.firstName}
                                        helperText={errors.firstName?.message}
                                    />
                                )}
                            />

                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="lastName"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        onBlur={handleNameChange}
                                        label="Last Name"
                                        placeholder="Doe"
                                        error={!!errors.lastName}
                                        helperText={errors.lastName?.message}
                                    />
                                )}
                            />

                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="email"
                                control={control}
                                //     render={({ field }) => (
                                //         <CustomTextField
                                //             {...field}
                                //             fullWidth
                                //             label="Email"
                                //             placeholder="johndoe@gmail.com"
                                //             error={Boolean(errors.email)}
                                //             helperText={errors.email?.message}
                                //         />
                                //     )}
                                // />
                                render={({ field: { onChange, onBlur, value, ...rest } }) => (
                                    <CustomTextField
                                        {...rest}
                                        fullWidth
                                        label="Email"
                                        placeholder="johndoe@gmail.com"
                                        value={value}
                                        // onChange={(e) => {
                                        //     onChange(e);
                                        // }}
                                        // onBlur={async (e) => {
                                        //     onBlur();

                                        //     if (e.target.value) {
                                        //         await auth.validateUser(null, e.target.value, (error) => {
                                        //             console.error('Validation API error:', error);
                                        //         });
                                        //     }
                                        // }}
                                        // onChange={(e) => {
                                        //     onChange(e);
                                        //     setIsEmailValid(false);
                                        // }}
                                        onChange={(e) => {
                                            let value = e.target.value;
                                            value = value.replace(/\s+/g, '');
                                            onChange(value);
                                            setIsEmailValid(false);
                                        }}
                                        onBlur={async (e) => {
                                            onBlur();

                                            const email = e.target.value;
                                            if (email) {
                                                setIsEmailValidating(true);
                                                try {
                                                    const firstName = getValues("firstName") || "";
                                                    const lastName = getValues("lastName") || "";

                                                    // Combine them into a username
                                                    const username = `${firstName}${lastName}`.trim();
                                                    const response = await auth.validateUser(
                                                        null,
                                                        email,
                                                        (error) => {
                                                            console.error("Validation API error:", error);
                                                        }
                                                    );
                                                    if (response?.messageCode === 200 && response?.messageType === 'success') {
                                                        setIsEmailValid(true);
                                                    } else {
                                                        // onChange("");
                                                        setIsEmailValid(false);
                                                    }
                                                } catch (err) {
                                                    console.error("Validation failed:", err);
                                                    onChange("");
                                                    setIsEmailValid(false);

                                                } finally {
                                                    setIsEmailValidating(false);
                                                }
                                            }
                                        }}

                                        error={Boolean(errors.email)}
                                        helperText={errors.email?.message}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="password"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="Password"
                                        placeholder="************"
                                        type={state.showPassword ? 'text' : 'password'}
                                        error={!!errors.password}
                                        helperText={errors.password?.message}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        edge="end"
                                                        onClick={handleClickShowPassword}
                                                        onMouseDown={e => e.preventDefault()}
                                                        aria-label="toggle password visibility"
                                                    >
                                                        <Icon fontSize="1.25rem" icon={state.showPassword ? 'tabler:eye' : 'tabler:eye-off'} />
                                                    </IconButton>
                                                </InputAdornment>
                                            )
                                        }}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="password2"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="Confirm Password"
                                        placeholder="************"
                                        type={state.showPassword2 ? 'text' : 'password'}
                                        error={!!errors.password2}
                                        helperText={errors.password2?.message}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        edge="end"
                                                        onMouseDown={e => e.preventDefault()}
                                                        aria-label="toggle password visibility"
                                                        onClick={handleClickShowConfirmPassword}
                                                    >
                                                        <Icon fontSize="1.25rem" icon={state.showPassword2 ? 'tabler:eye' : 'tabler:eye-off'} />
                                                    </IconButton>
                                                </InputAdornment>
                                            )
                                        }}
                                    />
                                )}
                            />
                        </Grid>
                    </Fragment>
                )
            case 1:
                return (
                    <Fragment key={step}>
                        {/* <Grid item xs={12} sm={6}>
                            <Controller
                                name="phoneNumber"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="Phone Number"
                                        error={!!errors.phoneNumber}
                                        helperText={errors.phoneNumber?.message}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const numericValue = value.replace(/\D/g, '');
                                            field.onChange(numericValue);
                                        }}
                                    />
                                )}
                            />

                        </Grid> */}
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="phoneNumber"
                                control={control}
                                defaultValue="+1"
                                render={({ field }) => {

                                    let safeValue = field.value || '+1'

                                    if (safeValue && !safeValue.startsWith('+1')) {
                                        const digits = safeValue.replace(/\D/g, '').slice(-10)
                                        safeValue = `+1${digits}`
                                    }

                                    const handlePhoneChange = (value) => {
                                        let digits = value.replace(/\D/g, '')

                                        if (digits.startsWith('1')) {
                                            digits = digits.slice(1)
                                        }

                                        digits = digits.slice(0, 10)

                                        field.onChange(`+1${digits}`)
                                    }

                                    return (
                                        <PhoneInput
                                            country="us"
                                            onlyCountries={['us']}
                                            disableDropdown
                                            countryCodeEditable={false}

                                            value={safeValue}
                                            onChange={handlePhoneChange}

                                            inputProps={{
                                                name: field.name,
                                                autoComplete: 'off'
                                            }}

                                            specialLabel="Phone Number"
                                        />
                                    )
                                }}
                            />
                        </Grid>
                        {/* <Grid item xs={12} sm={6}>
                            <CustomTextField
                                fullWidth
                                label='SSN (#)'
                                name="ssn"
                                placeholder="SSN"
                            />
                        </Grid> */}
                        <Grid item xs={12} sm={12}>
                            <Controller
                                name="primaryAddress"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="Primary Address"
                                        placeholder="Office Address"
                                        error={!!errors.primaryAddress}
                                        helperText={errors.primaryAddress?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid item xs={12} sm={4}>
                            <Controller
                                name="city"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="City"
                                        error={!!errors.city}
                                        helperText={errors.city?.message}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Controller
                                name="state"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="State"
                                        error={!!errors.state}
                                        helperText={errors.state?.message}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Controller
                                name="zip"
                                control={control}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label="Zip"
                                        error={!!errors.zip}
                                        helperText={errors.zip?.message}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const numericValue = value.replace(/\D/g, '');
                                            field.onChange(numericValue);
                                        }}
                                    />
                                )}
                            />
                        </Grid>

                    </Fragment>
                )
            case 2:
                return (
                    <Fragment key={step}>
                        <Grid item xs={12} sm={12}>
                            <Box className='register_wrrppr'>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label="I am a"
                                    id='select-multiple-default'
                                    value={role.roleName}
                                    disabled
                                >
                                    <MenuItem value={role.roleName}>{role.roleName}</MenuItem>
                                </CustomTextField>
                            </Box>
                        </Grid>
                        {hideFacilityFields &&
                            (
                                <>
                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='facilityName'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Facility Name"
                                                    {...field}
                                                    error={Boolean(errors.facilityName)}
                                                    helperText={errors.facilityName?.message}
                                                />
                                            )}
                                        />

                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='facilityPhone'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Facility Phone #"
                                                    {...field}
                                                    error={Boolean(errors.facilityPhone)}
                                                    helperText={errors.facilityPhone?.message}
                                                />
                                            )}
                                        />

                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='facilityStreet'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Street"
                                                    {...field}
                                                    error={Boolean(errors.facilityStreet)}
                                                    helperText={errors.facilityStreet?.message}
                                                />
                                            )}
                                        />

                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6}>
                                        <Controller
                                            name='facilityCity'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="City"
                                                    {...field}
                                                    error={Boolean(errors.facilityCity)}
                                                    helperText={errors.facilityCity?.message}
                                                />
                                            )}
                                        />

                                    </Grid>

                                    <Grid item xs={12} sm={6} md={4}>
                                        <Controller
                                            name='facilityState'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="State"
                                                    {...field}
                                                    error={Boolean(errors.facilityState)}
                                                    helperText={errors.facilityState?.message}
                                                />
                                            )}
                                        />

                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Controller
                                            name='facilityZip'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Zip"
                                                    {...field}
                                                    error={Boolean(errors.facilityZip)}
                                                    helperText={errors.facilityZip?.message}
                                                />
                                            )}
                                        />

                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Controller
                                            name='facilityCountry'
                                            control={control}
                                            render={({ field }) => (
                                                <CustomTextField
                                                    fullWidth
                                                    label="Country"
                                                    {...field}
                                                    error={Boolean(errors.facilityZip)}
                                                    helperText={errors.facilityZip?.message}
                                                />
                                            )}
                                        />

                                    </Grid>
                                </>
                            )
                        }
                        {(hideSalesRepFields || hideDistributorFields) && (
                            <>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name="distributorName"
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                {...field}
                                                fullWidth
                                                label="Distributor (Legal Name or DBA)"
                                                error={Boolean(errors.distributorName)}
                                                helperText={errors.distributorName?.message}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControl>
                                        <FormLabel component="legend">Ship Inventory to the same Address previous?</FormLabel>
                                        <RadioGroup row>
                                            <Box className="cus-radiobtn" sx={{ display: 'flex', flexDirection: 'row', gap: 5 }}>
                                                <Controller
                                                    name="ship_radio"
                                                    control={control}
                                                    render={({ field }) => (
                                                        <FormControl>
                                                            <RadioGroup
                                                                row
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                            >
                                                                <Box className="cus-radiobtn" sx={{ display: 'flex', gap: 2 }}>
                                                                    <FormControlLabel
                                                                        onClick={handleSwitchToYes}
                                                                        value="Yes"
                                                                        control={<Radio />}
                                                                        label="Yes"
                                                                        sx={{
                                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                            '& svg': { height: 20, width: 20 }
                                                                        }}
                                                                    />
                                                                    <FormControlLabel
                                                                        onClick={handleClickOpenShippingAddress}
                                                                        value="No"
                                                                        control={<Radio />}
                                                                        label="No"
                                                                        sx={{
                                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                            '& svg': { height: 20, width: 20 }
                                                                        }}
                                                                    />

                                                                    {showEditButton && (
                                                                        <IconButton
                                                                            onClick={handleClickOpenShippingAddress}
                                                                            sx={{
                                                                                background: '#FDB615',
                                                                                color: '#fff',
                                                                                padding: '3px',
                                                                                width: '22px',
                                                                                height: '22px',
                                                                                margin: '4px'
                                                                            }}
                                                                        >
                                                                            <Icon icon="mdi:circle-edit-outline" />
                                                                        </IconButton>
                                                                    )}
                                                                </Box>
                                                            </RadioGroup>
                                                            {setError.ship_radio && (
                                                                <p style={{ color: 'red', fontSize: '0.75rem' }}>
                                                                    {setError.ship_radio.message}
                                                                </p>
                                                            )}
                                                        </FormControl>
                                                    )}
                                                />
                                            </Box>
                                        </RadioGroup>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name="primaryServiceArea"
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                {...field}
                                                fullWidth
                                                placeholder="(i.e. Southern California - San Diego)"
                                                label="Primary Distribution Service Area"
                                                error={!!errors.primaryServiceArea}
                                                helperText={errors.primaryServiceArea?.message}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name="secondaryServiceArea"
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                {...field}
                                                fullWidth
                                                placeholder="Potential Opportunity to Expand (i.e. Southern California - Oceanside)"
                                                label="Secondary Distribution Service Area"
                                                error={!!errors.primaryServiceArea}
                                                helperText={errors.primaryServiceArea?.message}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name="primarySurgeons"
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                {...field}
                                                fullWidth
                                                label="Primary Surgeons You Currently Service"
                                                error={!!errors.primarySurgeons}
                                                helperText={errors.primarySurgeons?.message}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name="prospectiveSurgeons"
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                {...field}
                                                fullWidth
                                                label="Prospective Surgeons To Service"
                                                error={!!errors.prospectiveSurgeons}
                                                helperText={errors.prospectiveSurgeons?.message}
                                            />
                                        )}
                                    />
                                </Grid>
                            </>
                        )}
                        {hideDistributorFields && (
                            <>
                                <Grid item xs={12} sm={6}>
                                    <Controller
                                        name='ein'
                                        control={control}
                                        render={({ field }) => (
                                            <CustomTextField
                                                fullWidth
                                                label="EIN (#) -or- SSN (#)"
                                                {...field}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    {/* <label>Please Upload your W9 here</label>
                                    <TextField
                                        fullWidth
                                        className="custom-file-label"
                                        type="file"
                                        InputLabelProps={{
                                            shrink: true,
                                        }}

                                    />
                                    <label>You may download a <br />
                                        <a class="text-orange" href="https://fusionorthopedics.com/wp-content/uploads/2018/12/Generic-W9-Form.pdf" target="_blank"> W9 Form</a>
                                    </label> */}
                                    <Controller
                                        name="w9_file"
                                        control={control}
                                        render={({ field: { onChange, value, ref }, fieldState: { error } }) => (
                                            <>
                                                <label>Please Upload your W9 here</label>
                                                <TextField
                                                    fullWidth
                                                    type="file"
                                                    className="custom-file-label"
                                                    inputRef={ref}
                                                    InputLabelProps={{ shrink: true }}
                                                    inputProps={{ accept: '.pdf,.jpg,.jpeg,.png' }}
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0] || null;
                                                        onChange(file);
                                                    }}
                                                    error={!!error}
                                                    helperText={error ? error.message : ''}
                                                />

                                                {/* {selectedUser?.w9_file && ( */}
                                                <label>
                                                    You may download a{' '}
                                                    <a
                                                        className="text-orange"
                                                        href='https://fusionorthopedics.com/wp-content/uploads/2018/12/Generic-W9-Form.pdf'
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        W9 Form
                                                    </a>
                                                </label>
                                                {/* )} */}
                                            </>
                                        )}
                                    />
                                </Grid>
                            </>
                        )}
                    </Fragment>
                )

            case 3:
                return (
                    <Fragment key={step}>
                        <Grid item xs={12} sm={12}>
                            <FormGroup row sx={{ mb: 3, display: 'block', width: '100%' }}>
                                <Controller
                                    name="privacyPolicy"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl error={Boolean(errors.privacyPolicy)}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        {...field}
                                                        checked={!!field.value}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                                label="Please confirm that you agree to our Privacy Policy"
                                            />
                                            <FormHelperText sx={{ fontSize: '11.35px' }}>
                                                {errors.privacyPolicy?.message}
                                            </FormHelperText>
                                        </FormControl>
                                    )}
                                />
                            </FormGroup>

                            <Button onClick={handleClickOpenPrivacyPolicy}>Show Privacy Policy</Button>
                        </Grid>

                        <Grid item xs={12} sm={12}>
                            <FormGroup row sx={{ mt: 3, mb: 3, display: 'block', width: '100%' }}>
                                <Controller
                                    name="termsAndConditions"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl error={Boolean(errors.termsAndConditions)}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        {...field}
                                                        checked={!!field.value}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                                label="Please confirm that you agree to our Terms & Conditions"
                                            />
                                            <FormHelperText sx={{ fontSize: '11.35px' }}>
                                                {errors.termsAndConditions?.message}
                                            </FormHelperText>
                                        </FormControl>
                                    )}
                                />
                            </FormGroup>

                            <Button onClick={handleClickOpenTermsCondtitions}>Show Terms & Conditions</Button>
                        </Grid>
                    </Fragment >
                )
            default:
                return 'Unknown Step'
        }
    }

    const handleSwitchToYes = () => {
        resetShippingAddressForm({
            shipping_address: '',
            shipping_city: '',
            shipping_state: '',
            shipping_zip: ''
        });
        setShippingAddress({ address: '', city: '', state: '', zip: '' });
        setShowEditButton(false);
        setValue('ship_radio', 'Yes');
        setOpenShippingAddress(false);
    };


    const [showEditButton, setShowEditButton] = useState(false)
    const [shippingAddress, setShippingAddress] = useState({
        address: '',
        city: '',
        state: '',
        zip: ''
    });
    const handleNextStep = async () => {
        const isStepValid = await trigger();

        if (isStepValid) {
            setActiveStep((prev) => prev + 1);
        }

        // let fieldsToValidate = [];

        // if (activeStep === 0) {
        //     fieldsToValidate = ['firstName', 'lastName', 'email', 'password', 'password2'];  // Step 1
        // } else if (activeStep === 1) {
        //     fieldsToValidate = ['phoneNumber', 'primaryAddress', 'city', 'state', 'zip'];  // Step 2
        // } else if (activeStep === 2) {
        //     fieldsToValidate = ['distributorName', 'primaryServiceArea', 'primarySurgeons', 'prospectiveSurgeons'];
        // } else if (activeStep === 3) {
        //     fieldsToValidate = ['privacyPolicy', 'termsAndConditions'];
        // }


        // const isStepValid = await trigger(fieldsToValidate);


        // if (isStepValid) {
        //     setActiveStep((prev) => prev + 1);
        // } else {
        // }
    };

    const handleRegisterClick = async () => {
        const { privacyPolicy, termsAndConditions } = getValues();

        const checkboxes = [
            { name: 'privacyPolicy', message: 'You must accept the Privacy Policy' },
            { name: 'termsAndConditions', message: 'You must accept the Terms & Conditions' },
        ];

        let hasError = false;

        checkboxes.forEach((checkbox) => {
            if (!getValues(checkbox.name)) {
                setError(checkbox.name, {
                    type: 'manual',
                    message: checkbox.message,
                });
                hasError = true;
            } else {
                clearErrors(checkbox.name);
            }
        });

        if (!hasError) {
            handleSubmit(onSubmit)();
        } else {
        }
    };







    const renderContent = () => {
        if (activeStep === steps.length) {
            return (
                <>
                    <Typography variant='h3' sx={{ mb: 1.5, textAlign: 'center' }}>
                        All steps are completed!
                    </Typography>
                    <Typography></Typography>
                    <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                        <Button variant='contained' onClick={handleReset}>
                            Reset
                        </Button>
                    </Box>
                </>
            );
        } else {
            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={5}>
                        {getStepContent(activeStep)}
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Button variant="contained" disabled={activeStep === 0} onClick={handleBack}>
                                <Icon icon="mdi:arrow-left" />
                                Previous
                            </Button>

                            {/* <Button
                                variant="contained"
                                type={activeStep === steps.length - 1 ? 'submit' : 'button'}
                                onClick={activeStep === steps.length - 1 ? undefined : handleNextStep}
                            >
                                {activeStep === steps.length - 1 ? 'Register' : <>Next <Icon icon="mdi:arrow-right" /></>}
                            </Button> */}
                            {activeStep === steps.length - 1 ? (
                                <Button
                                    variant="contained"
                                    type="button"
                                    onClick={handleRegisterClick}
                                    disabled={isSubmitting}
                                    sx={{
                                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                        opacity: isSubmitting ? 0.6 : 1
                                    }}
                                >
                                    {isSubmitting ? 'Registering…' : 'Register'}
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    type="button"
                                    onClick={handleNextStep}
                                    disabled={!isEmailValid || isEmailValidating}
                                >
                                    {isEmailValidating ? "Validating..." : <>Next <Icon icon="mdi:arrow-right" /></>}
                                </Button>
                            )}

                        </Grid>
                    </Grid>
                </form>
            );
        }
    };



    const [openPrivacyPolicy, setOpenPrivacyPolicy] = useState(false)
    const handleClickOpenPrivacyPolicy = () => setOpenPrivacyPolicy(true)
    const handleClickClosePrivacyPolicy = () => setOpenPrivacyPolicy(false)


    const [openTermsCondtitions, setOpenTermsCondtitions] = useState(false)
    const handleClickOpenTermsCondtitions = () => setOpenTermsCondtitions(true)
    const handleClickCloseTermsCondtitions = () => setOpenTermsCondtitions(false)

    const [openShippingAddress, setOpenShippingAddress] = useState(false)
    const handleClickOpenShippingAddress = () => setOpenShippingAddress(true)
    const handleClickCloseShippingAddress = () => {
        const hasAddress =
            shippingAddress.address &&
            shippingAddress.city &&
            shippingAddress.state &&
            shippingAddress.zip;

        if (!hasAddress) {
            resetShippingAddressForm({
                shipping_address: '',
                shipping_city: '',
                shipping_state: '',
                shipping_zip: ''
            });
            setValue('ship_radio', 'Yes');
        }
        setOpenShippingAddress(false);
    };

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        setError,
        reset,
        formState: { errors, isSubmitting },
        trigger,
        getValues,
        clearErrors
    } = useForm({
        key: `${activeStep}-${role?.roleName}`,
        resolver: yupResolver(getSchemaForStep(activeStep)),
        mode: 'onBlur',
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            password2: '',
            ship_radio: 'Yes'
        }
    })

    const first_name = watch('firstName');
    const last_name = watch('lastName');

    const handleNameChange = async () => {
        const username = `${first_name || ''}${last_name || ''}`.trim();

        if (first_name && last_name) {
            try {
                const res = await auth.validateUser(username, '')
                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    setResUsername(res?.data?.username)
                    setValue('email', '');
                } else {
                }
            } catch (error) {
                console.error('Error in validating username:', error);
            }
        }
    };

    const handleEmailChange = async (e) => {
        const email = e.target.value;

        if (email && email.length > 3) {
            try {
                await auth.validateUser('', email, (error) => {
                    console.error('Validation API error:', error);
                });
            } catch (error) {
                console.error('Error in validating email:', error);
            }
        }
    };




    const {
        handleSubmit: handleSubmitShippingAddress,
        control: shippingAddressControl,
        formState: { errors: errorsShippingAddress },
        reset: resetShippingAddressForm
    } = useForm({
        defaultValues: {
            shipping_address: '',
            shipping_city: '',
            shipping_state: '',
            shipping_zip: ''
        },
        resolver: yupResolver(shippingSchema)
    })



    const onSubmit = async (data) => {
        // handleNext()
        const updatedData = {
            ...data,
            phoneNumber: data.phoneNumber?.replace('+1', ''),
            roleID: role.roleID,
            roleName: role.roleName,
            ship_primary_address: shippingAddress.address,
            ship_city: shippingAddress.city,
            ship_state: shippingAddress.state,
            ship_zip: shippingAddress.zip,
            username: resUsername
        }

        const res = await auth.registerUser(updatedData)
        if (res?.messageCode === 200 && res?.messageType === "success") {
            router.push('/login')
        }
    }


    const onSubmitShippingAdress = async (data) => {
        const newAddress = {
            address: data.shipping_address || '',
            city: data.shipping_city || '',
            state: data.shipping_state || '',
            zip: data.shipping_zip || '',
        };
        setShippingAddress(newAddress);

        const hasAddress =
            newAddress.address &&
            newAddress.city &&
            newAddress.state &&
            newAddress.zip;

        setShowEditButton(hasAddress);

        setValue('ship_radio', hasAddress ? 'No' : 'Yes');
        setOpenShippingAddress(false);
    };


    return (
        <>
            <Box className="register-account" sx={{ backgroundColor: '#fdb615' }}>
                <Card className="register-innerSec" sx={{ width: '95%', maxWidth: '83%', margin: 'auto' }}>
                    <Grid container spacing={0}>
                        <Grid className="register-stepperContent" item xs={12} md={12} lg={7} >
                            <Grid className='register-stepper' container spacing={3}>
                                <Grid item xs={12} md={12} >
                                    <Box className="register-header p-20" sx={{ mb: 3 }}>
                                        <Typography className="display-4" variant='h1' sx={{ mb: 1.5, color: '#FDB615' }}>
                                            Register
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Box className="stepperSec">
                                    <Box className="stepperHeader">
                                        <StepperHeaderContainer>
                                            <StepperWrapper sx={{ height: '100%' }}>
                                                <Stepper
                                                    activeStep={activeStep}
                                                    orientation='vertical'
                                                    connector={<></>}
                                                    sx={{ height: '100%', minWidth: '15rem' }}
                                                >
                                                    {steps.map((step, index) => {
                                                        const RenderAvatar = activeStep >= index ? CustomAvatar : Avatar

                                                        return (
                                                            <Step key={index}>
                                                                <StepLabel StepIconComponent={StepperCustomDot}>
                                                                    <div className='step-label'>
                                                                        <RenderAvatar
                                                                            variant='rounded'
                                                                            {...(activeStep >= index && { skin: 'light' })}
                                                                            {...(activeStep === index && { skin: 'filled' })}
                                                                            {...(activeStep >= index && { color: 'primary' })}
                                                                            sx={{
                                                                                ...(activeStep === index && { boxShadow: theme => theme.shadows[3] }),
                                                                                ...(activeStep > index && { color: theme => hexToRGBA(theme.palette.primary.main, 0.4) })
                                                                            }}
                                                                        >
                                                                            {step.stepNumber}
                                                                        </RenderAvatar>
                                                                        <div>
                                                                            <Typography className='step-title' variant='div' sx={{ fontWeight: 600, fontSize: '14px', display: 'block' }}>{step.title}</Typography>
                                                                            <Typography className='step-subtitle' variant='div' sx={{ fontSize: '12px' }}>{step.subtitle}</Typography>
                                                                        </div>
                                                                    </div>
                                                                </StepLabel>
                                                            </Step>
                                                        )
                                                    })}
                                                </Stepper>
                                            </StepperWrapper>
                                        </StepperHeaderContainer>
                                    </Box>
                                    <Box className="stepperContent" >
                                        <CardContent sx={{ width: '100%' }}>{renderContent()}</CardContent>
                                    </Box>
                                </Box>
                                <Grid item xs={12} md={12} >
                                    <Box className="p-20" sx={{ display: 'flex', flexWrap: 'wrap', pb: 2, fontSize: '16px' }}>
                                        <Typography sx={{ color: 'text.secondary', mr: 2, fontSize: '14px' }}>Already have an account?</Typography>
                                        <Typography sx={{ fontSize: '14px' }} href='/login' component={LinkStyled}>
                                            Login
                                        </Typography>
                                    </Box>

                                    <Box className="p-20" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <Typography sx={{ fontSize: '14px' }} >© 2025 <a className="text-orange text-bold-800 grey darken-2" href="#">Fusion Orthopedics</a> All rights reserved.</Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid className="register-bloc-img" item xs={12} md={12} lg={5}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexDirection: 'Column',
                                height: '100%',
                                p: 4,
                                background: '#FFFCFF'
                            }}>
                                <Box sx={{ width: '90%', maxWidth: 160, p: 4 }}> <img src={`/images/pages/fusion-orth.png`} />
                                </Box>
                                <Box className="register-vector-img" sx={{ width: '95%' }}> <img src={`/images/pages/registerVector-fus.png`} /></Box>

                            </Box>
                        </Grid>
                    </Grid>


                </Card>
            </Box>

            <Dialog
                open={openPrivacyPolicy}
                onClose={handleClickClosePrivacyPolicy}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
                    <Typography variant='h6' component='span' >
                        Privacy Policy
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickClosePrivacyPolicy}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent >
                    <h4>Introduction</h4>
                    <p>Fusion Orthopedics operates the fusionorthopedics.com website, which provides the SERVICE.</p>
                    <p>This page is used to inform website visitors regarding our policies with the collection, use, and
                        disclosure of Personal Information if anyone decided to use our Service, the Fusion Orthopedics website.
                    </p>
                    <p>If you choose to use our Service, then you agree to the collection and use of information in relation
                        with this policy. The Personal Information that we collect are used for providing and improving the
                        Service. We will not use or share your information with anyone except as described in this Privacy Policy.
                    </p>
                    <p>The terms used in this Privacy Policy have the same meanings as in our Terms and Conditions, which is
                        accessible at fusionorthopedics.com, unless otherwise defined in this Privacy Policy.</p>
                    <h4>Information Collection and Use</h4>
                    <p>For a better experience while using our Service, we may require you to provide us with certain personally
                        identifiable information, including but not limited to your name, phone number, and postal address. The
                        information that we collect will be used to contact or identify you.</p>
                    <h4>Log Data</h4>
                    <p>We want to inform you that whenever you visit our Service, we collect information that your browser sends
                        to us that is called Log Data. This Log Data may include information such as your computer’s Internet
                        Protocol (“IP”) address, browser version, pages of our Service that you visit, the time and date of your
                        visit, the time spent on those pages, and other statistics.</p>
                    <h4>Cookies</h4>
                    <p>Cookies are files with small amount of data that is commonly used as an anonymous unique identifier.
                        These are sent to your browser from the website that you visit and are stored on your computer’s hard
                        drive.</p>
                    <p>Our website uses these “cookies” to collection information and to improve our Service. You have the
                        option to either accept or refuse these cookies, and know when a cookie is being sent to your computer. If
                        you choose to refuse our cookies, you may not be able to use some portions of our Service.</p>
                    <p>You can learn how to manage cookies on your web browser by referring to your browser manual.</p>
                    <h4>Service Providers</h4>
                    <p>We may employ third-party companies and individuals due to the following reasons:</p>
                    <ul>
                        <li>To facilitate our Service;</li>
                        <li>To provide the Service on our behalf;</li>
                        <li>To perform Service-related services; or</li>
                        <li>To assist us in analyzing how our Service is used.</li>
                    </ul>
                    <p>We want to inform our Service users that these third parties have access to your Personal Information.
                        The reason is to perform the tasks assigned to them on our behalf. However, they are obligated not to
                        disclose or use the information for any other purpose.</p>
                    <h4>Security</h4>
                    <p>We value your trust in providing us your Personal Information, thus we are striving to use commercially
                        acceptable means of protecting it. But remember that no method of transmission over the internet, or
                        method of electronic storage is 100% secure and reliable, and we cannot guarantee its absolute security.
                    </p>
                    <h4>Links to Other Sites</h4>
                    <p>Our Service may contain links to other sites. If you click on a third-party link, you will be directed to
                        that site. Note that these external sites are not operated by us. Therefore, we strongly advise you to
                        review the Privacy Policy of these websites. We have no control over, and assume no responsibility for the
                        content, privacy policies, or practices of any third-party sites or services.</p>
                    <h4>Children’s Privacy</h4>
                    <p>Our Services do not address anyone under the age of 13. We do not knowingly collect personal identifiable
                        information from children under 13. In the case we discover that a child under 13 has provided us with
                        personal information, we immediately delete this from our servers. If you are a parent or guardian and you
                        are aware that your child has provided us with personal information, please contact us so that we will be
                        able to do necessary actions.</p>
                    <h4>Changes to This Privacy Policy</h4>
                    <p>We may update our Privacy Policy from time to time. Thus, we advise you to review this page periodically
                        for any changes. We will notify you of any changes by posting the new Privacy Policy on this page. These
                        changes are effective immediately, after they are posted on this page.</p>
                    <h4>Contact Us</h4>
                    <p>If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us.</p>
                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button onClick={handleClickClosePrivacyPolicy} variant='contained'>Close</Button>
                </DialogActions >
            </Dialog >

            <Dialog
                open={openTermsCondtitions}
                onClose={handleClickCloseTermsCondtitions}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
                    <Typography variant='h6' component='span' >
                        Terms & Conditions
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseTermsCondtitions}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent >
                    <h4>Introduction</h4>
                    <p>These Website Standard Terms and Conditions written on this webpage shall manage your use of our website,
                        Fusion Orthopedics accessible at fusionorthopedics.com.</p>
                    <p>These Terms will be applied fully and affect to your use of this Website. By using this Website, you
                        agreed to accept all terms and conditions written in here. You must not use this Website if you disagree
                        with any of these Website Standard Terms and Conditions.</p>
                    <p>Minors or people below 18 years old are not allowed to use this Website.</p>
                    <h4>Intellectual Property Rights</h4>
                    <p>Other than the content you own, under these Terms, Fusion Orthopedics and/or its licensors own all the
                        intellectual property rights and materials contained in this Website.</p>
                    <p>You are granted limited license only for purposes of viewing the material contained on this Website.</p>
                    <h4>Restrictions</h4>
                    <p>You are specifically restricted from all of the following:</p>
                    <ul>
                        <li>publishing any Website material in any other media;</li>
                        <li>selling, sublicensing and/or otherwise commercializing any Website material;</li>
                        <li>publicly performing and/or showing any Website material;</li>
                        <li>using this Website in any way that is or may be damaging to this Website;</li>
                        <li>using this Website in any way that impacts user access to this Website;</li>
                        <li>using this Website contrary to applicable laws and regulations, or in any way may cause harm to the
                            Website, or to any person or business entity;</li>
                        <li>engaging in any data mining, data harvesting, data extracting or any other similar activity in
                            relation to this Website;</li>
                        <li>using this Website to engage in any advertising or marketing.</li>
                    </ul>
                    <p>Certain areas of this Website are restricted from being access by you and Fusion Orthopedics may further
                        restrict access by you to any areas of this Website, at any time, in absolute discretion. Any user ID and
                        password you may have for this Website are confidential and you must maintain confidentiality as well.</p>
                    <h4>Your Content</h4>
                    <p>In these Website Standard Terms and Conditions, “Your Content” shall mean any audio, video text, images
                        or other material you choose to display on this Website. By displaying Your Content, you grant Fusion
                        Orthopedics a non-exclusive, worldwide irrevocable, sub licensable license to use, reproduce, adapt,
                        publish, translate and distribute it in any and all media.</p>
                    <p>Your Content must be your own and must not be invading any third-party’s rights. Fusion Orthopedics
                        reserves the right to remove any of Your Content from this Website at any time without notice.</p>
                    <h4>Accounts</h4>
                    <p>When you create an account with us, you must provide us information that is accurate, complete, and
                        current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate
                        termination of your account on our Service.</p>
                    <p>You are responsible for safeguarding the password that you use to access the Service and for any
                        activities or actions under your password, whether your password is with our Service or a third-party
                        service.</p>
                    <p>You agree not to disclose your password to any third party. You must notify us immediately upon becoming
                        aware of any breach of security or unauthorized use of your account.</p>
                    <h4>Your Privacy</h4>
                    <p>Please read&nbsp;<a href="http://www.fusionorthopedics.com/privacypolicy">our Privacy Policy</a>.</p>
                    <h4>No warranties</h4>
                    <p>This Website is provided “as is,” with all faults, and Fusion Orthopedics express no representations or
                        warranties, of any kind related to this Website or the materials contained on this Website. Also, nothing
                        contained on this Website shall be interpreted as advising you.</p>
                    <h4>Limitation of liability</h4>
                    <p>In no event shall Fusion Orthopedics, nor any of its officers, directors and employees, shall be held
                        liable for anything arising out of or in any way connected with your use of this Website whether such
                        liability is under contract. &nbsp;Fusion Orthopedics, including its officers, directors and employees
                        shall not be held liable for any indirect, consequential or special liability arising out of or in any way
                        related to your use of this Website.</p>
                    <h4>Indemnification</h4>
                    <p>You hereby indemnify to the fullest extent Fusion Orthopedics from and against any and/or all
                        liabilities, costs, demands, causes of action, damages and expenses arising in any way related to your
                        breach of any of the provisions of these Terms.</p>
                    <h4>Severability</h4>
                    <p>If any provision of these Terms is found to be invalid under any applicable law, such provisions shall be
                        deleted without affecting the remaining provisions herein.</p>
                    <h4>Variation of Terms</h4>
                    <p>Fusion Orthopedics is permitted to revise these Terms at any time as it sees fit, and by using this
                        Website you are expected to review these Terms on a regular basis.</p>
                    <h4>Assignment</h4>
                    <p>The Fusion Orthopedics is allowed to assign, transfer, and subcontract its rights and/or obligations
                        under these Terms without any notification. However, you are not allowed to assign, transfer, or
                        subcontract any of your rights and/or obligations under these Terms.</p>
                    <h4>Entire Agreement</h4>
                    <p>These Terms constitute the entire agreement between Fusion Orthopedics and you in relation to your use of
                        this Website, and supersede all prior agreements and understandings.</p>
                    <h4>Governing Law &amp; Jurisdiction</h4>
                    <p>These Terms will be governed by and interpreted in accordance with the laws of the State of Arizona, and
                        you submit to the non-exclusive jurisdiction of the state and federal courts located in us for the
                        resolution of any disputes.</p>
                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button onClick={handleClickCloseTermsCondtitions} variant='contained'>Close</Button>
                </DialogActions >
            </Dialog >




            <Dialog
                open={openShippingAddress}
                onClose={handleClickCloseShippingAddress}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8", }}>
                    <Typography variant='h6' component='span' >
                        Shipping Address
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseShippingAddress}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <form onSubmit={handleSubmitShippingAddress(onSubmitShippingAdress)}>

                    <DialogContent>
                        <Grid container spacing={5}>
                            <Grid item xs={12}>
                                <Controller
                                    name="shipping_address"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Primary Address"
                                            placeholder="Office Address"
                                            error={!!errorsShippingAddress.shipping_address}
                                            helperText={errorsShippingAddress.shipping_address?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_city"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="City"
                                            error={!!errorsShippingAddress.shipping_city}
                                            helperText={errorsShippingAddress.shipping_city?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_state"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="State"
                                            error={!!errorsShippingAddress.shipping_state}
                                            helperText={errorsShippingAddress.shipping_state?.message}
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <Controller
                                    name="shipping_zip"
                                    control={shippingAddressControl}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Zip"
                                            error={!!errorsShippingAddress.shipping_zip}
                                            helperText={errorsShippingAddress.shipping_zip?.message}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                const numericValue = value.replace(/\D/g, '');
                                                field.onChange(numericValue);
                                            }}
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                        <Button
                            variant="contained"
                            type='submit'
                        >
                            Use This Address
                        </Button>
                    </DialogActions >
                </form>
            </Dialog >
        </>



    )
}

export default RegisterPage

RegisterPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
RegisterPage.guestGuard = true
