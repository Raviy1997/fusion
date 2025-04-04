// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import {
    Button,
    Card,
    CardContent,
    Grid,
    Typography,
} from '@mui/material'
import CustomTextField from 'src/@core/components/mui/text-field'


const Announcement = () => {
    const [formData, setFormData] = useState({
        title: '',
        titleLink: '',
        description: '',
        descriptionLink: ''
    });

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        console.log(formData);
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

                            <Button type="submit" variant='contained' color='warning'>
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
