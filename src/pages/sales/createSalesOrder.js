import React, { useState } from 'react'
import { Box, Button, Card, CardContent, Divider, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import AddFacility from '../myteam/components/myFacilities/AddFacility'


const createSalesOrder = () => {

    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)

    const handleOpenAddFacilityModal = () => setopenAddFacilityModal(true)

    const handleCloseAddFacilityModal = () => setopenAddFacilityModal(false)

    return (
        <div>
            <Typography variant='h5' sx={{ mb: 4 }}>
                Create Sales Order | New sales order to bill facility
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', padding: 3, }}>

                <Card sx={{ flex: 1, padding: 2 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant='h5' >
                                Select Facility
                            </Typography>
                            <Box onClick={handleOpenAddFacilityModal} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                <IconButton>
                                    <Icon icon="mdi:plus-circle-outline"></Icon>
                                </IconButton>
                                <Typography variant='h6'>Add Facility</Typography>
                            </Box>
                        </Box>
                        <TextField
                            fullWidth
                            placeholder="Search by Part # or Description"
                            variant="outlined"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton>
                                            <Icon icon="mdi:search"></Icon>
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />



                        <Typography variant='h5' sx={{ mb: 4, mt: 4 }}>
                            Search & Add Items
                        </Typography>

                        <TextField
                            fullWidth
                            placeholder="Search by Part # or Description"
                            variant="outlined"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton>
                                            <Icon icon="mdi:search"></Icon>
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </CardContent>
                </Card>

                <Card sx={{ flex: 1.5, padding: 2 }}>
                    <CardContent>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Sales Order Items
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'background.paper',
                                p: 2,
                                borderRadius: 1,
                                minHeight: 50,
                            }}
                        >
                            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon icon="mdi:alert-circle-outline" fontSize="small" />
                                Items haven't been added yet!
                            </Typography>
                        </Box>

                        <Divider />
                        <Box sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>

                            <Typography variant="h6" sx={{ mt: 2, fontWeight: 'bold' }}>
                                Subtotal
                            </Typography>

                            <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                                $0.00
                            </Typography>

                        </Box>

                        <Box sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>
                            <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled>
                                Clear Cart
                            </Button>
                            <Button variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled>
                                Review Sales Order
                            </Button>
                        </Box>

                        {/* <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton>
                                <Icon icon="mdi:warning"></Icon>
                            </IconButton>
                            Items haven't been added yet!
                        </Typography>
 */}

                        {/* <Card sx={{ mt: 2, padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width={40} />
                                <Box>
                                    <Typography variant="subtitle1">PEEK Implant System Small</Typography>
                                    <Typography variant="body2" color="text.secondary">HT-10-1130-S</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold', mt: 1 }}>
                                        Quantity
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                        <IconButton size="small" color="red">
                                            <Icon icon="mdi:minus-box-outline"></Icon>

                                        </IconButton>
                                        <Typography variant="body1" sx={{ mx: 1 }}>1</Typography>
                                        <IconButton size="small" color="primary">
                                            <Icon icon="mdi:plus-box-outline"></Icon>

                                        </IconButton>
                                    </Box>
                                </Box>
                            </Box>

                            <Button variant="outlined" color="error" startIcon={
                                <IconButton size="small" color="primary">
                                    <Icon icon="mdi:close"></Icon>
                                </IconButton>}>
                                Remove
                            </Button>
                        </Card> */}
                    </CardContent>
                </Card>
            </Box>


            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} />

        </div >
    )
}

export default createSalesOrder
