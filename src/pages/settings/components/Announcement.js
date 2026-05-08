// ** React Imports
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
import { useAnnouncementAuth } from 'src/hooks/settings/announcement'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'


const schema = yup.object().shape({
    title: yup.string().required('Title is required'),
    titleLink: yup.string().url('Enter a valid URL').nullable().notRequired(),
    description: yup.string().required('Description is required'),
    descriptionLink: yup.string().url('Enter a valid URL').nullable().notRequired()
})

const Announcement = () => {
    const announcement = useAnnouncementAuth()
    const { setLoading } = useSpinner()

    const {
        control,
        handleSubmit,
        reset,
        formState: { isDirty, errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            title: '',
            titleLink: '',
            description: '',
            descriptionLink: ''
        }
    })
    const data = announcement?.announcement
    const loader = announcement.loading

    useEffect(() => {
        announcement.fetchAnnouncement()
    }, [])

    // useEffect(() => {
    //     setLoading(announcement.loading)
    // }, [announcement.loading, setLoading])


    useEffect(() => {
        if (!announcement.loading && data) {
            reset({
                title: data.title || '',
                titleLink: data.title_link || '',
                description: data.description || '',
                descriptionLink: data.description_link || ''
            })
        }
    }, [data, announcement.loading, reset])

    const onSubmit = async (formData) => {
        const payload = {
            title: formData.title,
            title_link: formData.titleLink,
            description: formData.description,
            description_link: formData.descriptionLink
        }

        const res = await announcement.updateAnnouncement(payload)
        if (res?.messageCode === 200 && res?.mmessageType === 'success') {
            announcement.fetchAnnouncement()
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                <CardContent>
                    <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615' }}>
                        Announcement Details
                    </Typography>
                    {loader ? (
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
                                    name="title"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Title"
                                            sx={{ mb: 4 }}
                                            className={errors.title ? 'error-field' : ''}
                                            error={!!errors.title}
                                            helperText={errors.title?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="titleLink"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Title Link"
                                            sx={{ mb: 4 }}
                                            className={errors.titleLink ? 'error-field' : ''}
                                            error={!!errors.titleLink}
                                            helperText={errors.titleLink?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Description"
                                            sx={{ mb: 4 }}
                                            className={errors.description ? 'error-field' : ''}
                                            error={!!errors.description}
                                            helperText={errors.description?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="descriptionLink"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label="Description Link"
                                            sx={{ mb: 4 }}
                                            className={errors.descriptionLink ? 'error-field' : ''}
                                            error={!!errors.descriptionLink}
                                            helperText={errors.descriptionLink?.message}
                                        />
                                    )}
                                />
                                <Button
                                    type="submit"
                                    variant='contained'
                                    color='warning'
                                    disabled={loader || !isDirty}
                                >
                                    {/* {loader ? <CircularProgress size={24} color="inherit" /> : 'Save Changes'} */}
                                    Save Changes
                                </Button>

                            </Grid>

                        </Grid>
                    )}
                </CardContent>
            </Card>
        </form >
    )
}

export default Announcement
