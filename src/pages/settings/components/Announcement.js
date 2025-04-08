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
import { announcementAuth } from 'src/hooks/settings/announcement'


const Announcement = () => {
    const announcement = announcementAuth()

    const data = announcement?.announcement
    const loader = announcement.loading

    const [formData, setFormData] = useState({
        title: '',
        titleLink: '',
        description: '',
        descriptionLink: ''
    });

    const [initialFormData, setInitialFormData] = useState(null)

    useEffect(() => {
        announcement.fetchAnnouncement()
    }, [])

    useEffect(() => {
        if (!announcement.loading && data) {
            const updatedData = {
                title: data.title || '',
                titleLink: data.title_link || '',
                description: data.description || '',
                descriptionLink: data.description_link || ''
            }

            setFormData(updatedData)
            setInitialFormData(updatedData)
        }
    }, [data, announcement.loading])

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const payload = {
            title: formData.title,
            title_link: formData.titleLink,
            description: formData.description,
            description_link: formData.descriptionLink
        }

        const res = await announcement.updateAnnouncement(payload)

        if (res.messageCode === 200) {
            announcement.fetchAnnouncement()
        }
    }

    const isFormChanged = () => {
        return JSON.stringify(formData) !== JSON.stringify(initialFormData)
    }

    return (
        <form onSubmit={handleSubmit}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                <CardContent >
                    <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615', }}>
                        Announcement Details
                    </Typography>
                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={6} md={6} lg={5}>
                            <CustomTextField
                                fullWidth
                                label='Title'
                                name='title'
                                value={formData.title}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Title Link'
                                name='titleLink'
                                value={formData.titleLink}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Description'
                                name='description'
                                value={formData.description}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Description Link'
                                name='descriptionLink'
                                value={formData.descriptionLink}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />

                            <Button type="submit" variant='contained' color='warning' disabled={loader || !isFormChanged()}>
                                Save Changes
                            </Button>
                        </Grid>

                    </Grid>
                </CardContent>
            </Card>
        </form >
    )
}

export default Announcement
