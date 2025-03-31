import React from 'react'
import { Box, Button, Card, CardContent, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import { Icon } from '@iconify/react'

const createInventoryOrder = () => {
    return (
        <div>
            <Typography variant='h5' sx={{ mb: 4 }}>
                Create Inventory Order | Request for inventory items
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', padding: 3 }}>

                <Card sx={{ flex: 1, padding: 2 }}>
                    <CardContent>
                        <Typography variant='h5' sx={{ mb: 4 }}>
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
                            Inventory Request Items
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <Button variant="outlined" startIcon={
                                <IconButton>
                                    <Icon icon="mdi:backspace-outline"></Icon>
                                </IconButton>} disabled>
                                Clear Cart
                            </Button>
                            <Button variant="outlined" startIcon={
                                <IconButton>
                                    <Icon icon="mdi:content-save-outline"></Icon>
                                </IconButton>} disabled>
                                Save Progress
                            </Button>
                            <Button variant="contained" color="warning" startIcon={
                                <IconButton>
                                    <Icon icon="mdi:cart-outline"></Icon>
                                </IconButton>
                            }>
                                Checkout
                            </Button>
                        </Box>

                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton>
                                <Icon icon="mdi:warning"></Icon>
                            </IconButton>
                            Items haven't been added yet!
                        </Typography>
                        <Card sx={{ mt: 2, padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            {/* Product Image (Placeholder) */}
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

                            {/* Remove Button */}
                            <Button variant="outlined" color="error" startIcon={
                                <IconButton size="small" color="primary">
                                    <Icon icon="mdi:close"></Icon>
                                </IconButton>}>
                                Remove
                            </Button>
                        </Card>
                    </CardContent>
                </Card>
            </Box>
        </div >
    )
}

export default createInventoryOrder
