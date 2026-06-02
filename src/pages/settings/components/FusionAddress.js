import { useEffect, useState } from 'react'

// ** MUI Imports
import {
    Button,
    Card,
    CardContent,
    CircularProgress,
    Grid,
    Typography,
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
import { fusionAddress } from 'src/hooks/settings/fusionAddress'

// ** React Hook Form + Yup
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Spinner from 'src/@core/components/spinner'
import { useSpinner } from 'src/context/SpinnerContext'

const schema = yup.object().shape({
    locationGroup: yup.string().required('Location Group is required'),
    addressName: yup.string().required('Address Name is required'),
    address: yup.string().required('Address is required'),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    zip: yup.string().required('Zip is required').matches(/^\d+$/, 'Zip must be a number'),
    country: yup.string().required('Country is required'),
    fax: yup.string().required('Fax is required')
        .matches(/^1\(\d{3}\)\d{3}-\d{4}$/, 'Fax must be in the format 1(xxx)xxx-xxxx')
})

const FusionAddress = (props) => {
    const address = fusionAddress()
    const { setLoading } = useSpinner()
    const data = address?.fusionAddress
    const loader = address.loading
    const [saveLoading, setSaveLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isDirty }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            locationGroup: '',
            addressName: '',
            address: '',
            city: '',
            state: '',
            zip: '',
            country: '',
            fax: ''
        }
    })

    const onSubmit = async (formData) => {
        try {
            setSaveLoading(true);

            const payload = {
                location_group: formData.locationGroup,
                address_name: formData.addressName,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                zip_code: formData.zip,
                country: formData.country,
                fax: formData.fax
            }

            const res = await address.saveFusionAddress(payload)
            if (res.messageCode === 200) {
                address.fetchFusionAddress()
            }
        }
        finally {
            setSaveLoading(false);
        }
    }

    // useEffect(() => {
    //     address.fetchFusionAddress()
    // }, [])
    useEffect(() => {
        const loadData = async () => {
            try {
                setInitialLoading(true);
                await address.fetchFusionAddress();
            } finally {
                setInitialLoading(false);
            }
        };

        loadData();
    }, []);

    useEffect(() => {
        if (data) {
            reset({
                locationGroup: data.location_group || '',
                addressName: data.address_name || '',
                address: data.address || '',
                city: data.city || '',
                state: data.state || '',
                zip: data.zip_code || '',
                country: data.country || '',
                fax: data.fax || ''
            })
        }
    }, [data, reset])

    // useEffect(() => {
    //     setLoading(address.loading)
    // }, [address.loading, setLoading])

    return (
        <form onSubmit={handleSubmit(onSubmit)}>

            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                <CardContent>
                    <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615' }}>
                        Fusion Address
                    </Typography>
                    {/* {loader ? (  */}
                    {initialLoading ? (
                        <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: 200 }}>
                            <CircularProgress
                                size={40}
                                thickness={4}
                                sx={{ color: '#fdb615' }}
                            />
                        </Grid>
                    ) : (
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={6} md={6} lg={5}>
                                <Controller
                                    name="locationGroup"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Location Group'
                                            sx={{ mb: 4 }}
                                            className={errors.locationGroup ? 'error-field' : ''}
                                            error={!!errors.locationGroup}
                                            helperText={errors.locationGroup?.message}

                                        />
                                    )}
                                />

                                <Controller
                                    name="addressName"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Address Name'
                                            sx={{ mb: 4 }}
                                            className={errors.addressName ? 'error-field' : ''}
                                            error={!!errors.addressName}
                                            helperText={errors.addressName?.message}

                                        />
                                    )}
                                />

                                <Controller
                                    name="address"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Address'
                                            sx={{ mb: 4 }}
                                            className={errors.address ? 'error-field' : ''}
                                            error={!!errors.address}
                                            helperText={errors.address?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="city"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='City'
                                            sx={{ mb: 4 }}
                                            className={errors.city ? 'error-field' : ''}
                                            error={!!errors.city}
                                            helperText={errors.city?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="state"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='State'
                                            sx={{ mb: 4 }}
                                            className={errors.state ? 'error-field' : ''}
                                            error={!!errors.state}
                                            helperText={errors.state?.message}
                                        />

                                    )}
                                />
                                <Controller
                                    name="zip"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Zip'
                                            sx={{ mb: 4 }}
                                            className={errors.zip ? 'error-field' : ''}
                                            error={!!errors.zip}
                                            helperText={errors.zip?.message}
                                        />
                                    )}
                                />

                                <Controller
                                    name="country"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Country'
                                            sx={{ mb: 4 }}
                                            className={errors.country ? 'error-field' : ''}
                                            error={!!errors.country}
                                            helperText={errors.country?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="fax"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label='Fax'
                                            sx={{ mb: 4 }}
                                            className={errors.fax ? 'error-field' : ''}
                                            error={!!errors.fax}
                                            helperText={errors.fax?.message}
                                        />

                                    )}
                                />

                                <Button
                                    type='submit'
                                    variant='contained'
                                    color='warning'
                                    disabled={saveLoading || !isDirty}
                                >
                                    {saveLoading ? (
                                        <>
                                            <CircularProgress
                                                size={20}
                                                color="inherit"
                                                sx={{ mr: 1 }}
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </Button>
                            </Grid>
                        </Grid>
                    )}
                </CardContent>
            </Card>
        </form>
    )
}

export default FusionAddress
