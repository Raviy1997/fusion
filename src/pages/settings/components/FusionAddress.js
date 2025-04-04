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


const FusionAddress = () => {
    const [formData, setFormData] = useState({
        locationGroup: '',
        addressName: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        fax: ''
    });

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
        console.log(event.target.value);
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
                        Fusion Address
                    </Typography>

                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={6} md={6} lg={5}>
                            <CustomTextField
                                fullWidth
                                label='Location Group'
                                name='locationGroup'
                                value={formData.locationGroup}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Address Name'
                                name='addressName'
                                value={formData.addressName}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Address'
                                name='address'
                                value={formData.address}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='City'
                                name='city'
                                value={formData.city}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='State'
                                name='state'
                                value={formData.state}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Zip'
                                name='zip'
                                value={formData.zip}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Country'
                                name='country'
                                value={formData.country}
                                onChange={handleChange}
                                sx={{ mb: 4 }}
                            />
                            <CustomTextField
                                fullWidth
                                label='Fax'
                                name='fax'
                                value={formData.fax}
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

export default FusionAddress
