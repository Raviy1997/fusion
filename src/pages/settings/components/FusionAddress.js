// // ** React Imports
// import { useEffect, useState } from 'react'

// // ** MUI Imports
// import {
//     Button,
//     Card,
//     CardContent,
//     CircularProgress,
//     Grid,
//     Typography,
// } from '@mui/material'

// import CustomTextField from 'src/@core/components/mui/text-field'
// import { fusionAddress } from 'src/hooks/settings/fusionAddress'


// const FusionAddress = () => {
//     const address = fusionAddress()

//     const data = address?.fusionAddress
//     const loader = address.loading

//     console.log(data, loader)

//     const [formData, setFormData] = useState({
//         locationGroup: '',
//         addressName: '',
//         address: '',
//         city: '',
//         state: '',
//         zip: '',
//         country: '',
//         fax: ''
//     });

//     const handleChange = (event) => {
//         setFormData({
//             ...formData,
//             [event.target.name]: event.target.value
//         });
//         console.log(event.target.value);
//     }

//     const handleSubmit = async (event) => {
//         event.preventDefault();

//         const payload = {
//             location_group: formData.locationGroup,
//             address_name: formData.addressName,
//             address: formData.address,
//             city: formData.city,
//             state: formData.state,
//             zip_code: formData.zip,
//             country: formData.country,
//             fax: formData.fax
//         }

//         const res = await address.saveFusionAddress(payload)
//         if (res.messageCode === 200) {
//             // address.fetchFusionAddress()
//         }
//     }

//     useEffect(() => {
//         if (data) {
//             setFormData({
//                 locationGroup: data.location_group || '',
//                 addressName: data.address_name || '',
//                 address: data.address || '',
//                 city: data.city || '',
//                 state: data.state || '',
//                 zip: data.zip_code || '',
//                 country: data.country || '',
//                 fax: data.fax || ''
//             })
//         }
//     }, [data])

//     useEffect(() => {
//         address.fetchFusionAddress()
//     }, [])

//     return (
//         <form onSubmit={handleSubmit}>
//             <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
//                 <CardContent >
//                     <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615', }}>
//                         Fusion Address
//                     </Typography>

//                     <Grid container spacing={1}>
//                         <Grid item xs={12} sm={6} md={6} lg={5}>
//                             <CustomTextField
//                                 fullWidth
//                                 label='Location Group'
//                                 name='locationGroup'
//                                 value={formData.locationGroup}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='Address Name'
//                                 name='addressName'
//                                 value={formData.addressName}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='Address'
//                                 name='address'
//                                 value={formData.address}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='City'
//                                 name='city'
//                                 value={formData.city}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='State'
//                                 name='state'
//                                 value={formData.state}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='Zip'
//                                 name='zip'
//                                 value={formData.zip}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='Country'
//                                 name='country'
//                                 value={formData.country}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <CustomTextField
//                                 fullWidth
//                                 label='Fax'
//                                 name='fax'
//                                 value={formData.fax}
//                                 onChange={handleChange}
//                                 sx={{ mb: 4 }}
//                             />
//                             <Button type="submit" variant='contained' color='warning' disabled={loader} >
//                                 Save Changes
//                             </Button>
//                         </Grid>

//                     </Grid>
//                 </CardContent>
//             </Card>
//         </form >
//     )
// }

// export default FusionAddress

// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import {
    Button,
    Card,
    CardContent,
    Grid,
    Typography,
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
import { fusionAddress } from 'src/hooks/settings/fusionAddress'

const FusionAddress = () => {
    const address = fusionAddress()

    const data = address?.fusionAddress
    const loader = address.loading

    const [formData, setFormData] = useState({
        locationGroup: '',
        addressName: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        fax: ''
    })

    const [initialFormData, setInitialFormData] = useState(null)

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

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

    const isFormChanged = () => {
        return JSON.stringify(formData) !== JSON.stringify(initialFormData)
    }

    useEffect(() => {
        address.fetchFusionAddress()
    }, [])

    useEffect(() => {
        if (data) {
            const fetchedData = {
                locationGroup: data.location_group || '',
                addressName: data.address_name || '',
                address: data.address || '',
                city: data.city || '',
                state: data.state || '',
                zip: data.zip_code || '',
                country: data.country || '',
                fax: data.fax || ''
            }

            setFormData(fetchedData)
            setInitialFormData(fetchedData)
        }
    }, [data])

    return (
        <form onSubmit={handleSubmit}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                <CardContent>
                    <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#FDB615' }}>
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
                            <Button
                                type='submit'
                                variant='contained'
                                color='warning'
                                disabled={loader || !isFormChanged()}
                            >
                                Save Changes
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </form>
    )
}

export default FusionAddress
