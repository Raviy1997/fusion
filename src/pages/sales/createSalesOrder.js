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

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Sales Order <small>New sales order to bill facility</small>
                </Typography>
            </Box>


            <Box className="create-order-data" sx={{ display: 'flex', gap: 7, justifyContent: 'space-between', padding: 3, }}>
                <Card sx={{ flex: 1, padding: 2 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <Typography variant='h4' sx={{ pb: 3 }}>
                                Select Facility
                            </Typography>
                            <Box onClick={handleOpenAddFacilityModal} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                    <Icon icon="mdi:plus-circle-outline"></Icon>
                                </IconButton>
                                <Typography variant='div' sx={{ mb: 0 }}>Add Facility</Typography>
                            </Box>
                        </Box>
                        <Box className="fus-search-sec" sx={{ pb: 6 }}>
                            <TextField
                                className="fus-search-field"
                                placeholder="Search by Part # or Description"
                                variant="outlined"
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton color='inherit'>
                                                <Icon icon="mdi:search"></Icon>
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>


                        <Typography variant='h4' sx={{ pb: 3 }}>
                            Search & Add Items
                        </Typography>
                        <Box className="fus-search-sec" sx={{ pb: 6 }}>
                            <TextField
                                className="fus-search-field"
                                placeholder="Search by Part # or Description"
                                variant="outlined"
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton color='inherit'>
                                                <Icon icon="mdi:search"></Icon>
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>

                <Card sx={{ flex: 1.5, padding: 2 }}>
                    <CardContent>
                        <Typography variant='h4' sx={{ pb: 3 }}>
                            Sales Order Items
                        </Typography>
                        <Box
                            className="data-table"
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'background.paper',
                                p: 1,
                                mb: 8,
                                borderRadius: 2,
                                minHeight: 50,
                            }}
                        >
                            <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                Items haven't been added yet!
                            </Typography>
                        </Box>

                        <Divider />
                        <Box className="price-detail-cart" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>

                            <Typography variant="h5" sx={{ mt: 2, fontWeight: 'bold' }}>
                                Subtotal
                            </Typography>

                            <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                                $0.00
                            </Typography>

                        </Box>

                        <Box className="full-width-btn" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>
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
