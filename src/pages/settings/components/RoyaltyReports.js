import { useState } from 'react'

// ** MUI Imports
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
} from '@mui/material'



const RoyaltyReports = () => {
    return (
        <div>
            <Box sx={{ flex: 1, p: 3 }}>
                <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                    <CardContent>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Royalty Report
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={6}>
                                <TextField
                                    className="custom-file-label"
                                    fullWidth
                                    type="file"
                                    helperText="Upload Current XLSX File"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    variant="outlined"
                                    margin="normal"
                                />
                                <Button variant="contained" color="warning" sx={{ mt: 2 }}>
                                    Save
                                </Button>
                            </Grid>

                            <Grid item xs={6}>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Box>
        </div >
    )
}

export default RoyaltyReports
