import React from 'react'
import { Box, Button, Card, CardContent, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import Grid from '@mui/material/Grid';
const createInventoryOrder = () => {
    return (
        <div>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Inventory Order <small>Request for inventory items</small>
                </Typography>
            </Box>

            <Box>
                 <Grid container spacing={10}>
                 <Grid item xs={12} sm={5} lg={5}>
                <Card sx={{ flex: 1, padding: 2 }}>
                    <CardContent>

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
             </Grid>
             <Grid item xs={12} sm={7} lg={7}>
                <Card sx={{ flex: 1.5, padding: 2 }}>
                    <CardContent>
                        <Typography variant='h4' sx={{ pb: 3 }}>
                            Inventory Request Items
                        </Typography>

                        <Box className=" InventoryRequest" sx={{ display: 'flex', gap: 2, mb: 2, justifyContent: 'space-between' }}>
                            <Button variant="outlined" startIcon={

                                <Icon icon="mdi:backspace-outline"></Icon>
                            } disabled>
                                Clear Cart
                            </Button>
                            <Button  className="hidden-btn" variant="outlined" startIcon={
                                <Icon icon="mdi:content-save-outline"></Icon>} disabled>
                                Save Progress
                            </Button>
                            <Button variant="contained" color="warning" startIcon={

                                <Icon icon="mdi:cart-outline"></Icon>

                            }>
                                Checkout
                            </Button>
                        </Box>

                        <Typography variant="h5" sx={{ pb: 3, pt: 3, display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center' }}>
                            <IconButton>
                                <Icon icon="mdi:warning"></Icon>
                            </IconButton>
                            Items haven't been added yet!
                        </Typography>
                        <Card className="inventory-product-list" sx={{ mt: 2, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            {/* Product Image (Placeholder) */}
                            <Box className="item-img" sx={{ padding: 5, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width={40} />
                            </Box>
                            <Box className="item-content" sx={{ padding: 5 }} >
                                <Typography variant="body2" sx={{ fontSize: '13px', fontWeight: '600' }}>PEEK Implant System Small</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', fontWeight: '600' }}>HT-10-1130-S</Typography>
                                <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 'bold', mt: 3 }}>
                                    Quantity
                                </Typography>
                                <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                    <IconButton className="increment-sign" size="small" color="red">
                                        <Icon icon="mdi:minus-thick"></Icon>
                                    </IconButton>
                                    <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>1</Typography>
                                    <IconButton className="decrement-sign" size="small" color="primary">
                                        <Icon icon="mdi:plus-thick"></Icon>

                                    </IconButton>
                                </Box>
                            </Box>

                            {/* Remove Button */}
                            <Box className="product-action" sx={{ padding: 5 }}>
                                <Button variant="outlined" color="error" startIcon={
                                    <Icon icon="mdi:close"></Icon>} sx={{ mt: 3, }}>
                                    Remove
                                </Button>
                            </Box>
                        </Card>
                    </CardContent>
                </Card>
                </Grid>
                </Grid>
            </Box>
        </div >
    )
}

export default createInventoryOrder
