// ** React Imports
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
    FormControlLabel,
    RadioGroup,
    Radio,
    FormControl,
    FormLabel,
} from '@mui/material'

import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'



const Sms = () => {
    return (
        <Box sx={{ flex: 1, p: 3 }}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2, width: 'auto' }}>

                <CardContent>
                    <Typography variant='h5' color='orange' sx={{ mb: 4 }}>
                        Message Details
                    </Typography>

                    <Grid container spacing={5}>
                        <Grid item xs={8}>
                            <Box>

                                <FormLabel component='legend'>To Role(s)
                                </FormLabel>
                                <CustomAutocomplete
                                    multiple
                                    sx={{ width: '100%', mb: 4 }}
                                    options={top100Films}
                                    filterSelectedOptions
                                    defaultValue={[top100Films[13]]}
                                    id='autocomplete-multiple-outlined'
                                    getOptionLabel={option => option.title || ''}
                                    renderInput={params => <CustomTextField {...params} placeholder='Select from the list...' />}
                                />

                                <FormLabel component='legend'>In Region(s)
                                </FormLabel>
                                <CustomAutocomplete
                                    multiple
                                    sx={{ width: '100%', mb: 4 }}
                                    options={top100Films}
                                    filterSelectedOptions
                                    defaultValue={[top100Films[13]]}
                                    id='autocomplete-multiple-outlined'
                                    getOptionLabel={option => option.title || ''}
                                    renderInput={params => <CustomTextField {...params} placeholder='Select from the list...' />}
                                />

                                <FormLabel component='legend'>Include Individual(s)
                                </FormLabel>
                                <CustomAutocomplete
                                    multiple
                                    sx={{ width: '100%', mb: 4 }}
                                    options={top100Films}
                                    filterSelectedOptions
                                    defaultValue={[top100Films[13]]}
                                    id='autocomplete-multiple-outlined'
                                    getOptionLabel={option => option.title || ''}
                                    renderInput={params => <CustomTextField {...params} placeholder='Select from the list...' />}
                                />

                                <FormLabel component='legend'>Message Body
                                </FormLabel>
                                <CustomTextField
                                    fullWidth
                                    multiline
                                    rows={4}
                                    sx={{ mb: 4 }}
                                />

                                <FormLabel component='legend'>Upload Media Here
                                </FormLabel>
                                <TextField
                                    fullWidth
                                    type="file"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    variant="outlined"
                                    sx={{ mb: 4 }}
                                />

                                <FormControl>
                                    <FormLabel component='legend'>Schedule
                                    </FormLabel>
                                    <RadioGroup row defaultValue='female' aria-label='gender' name='customized-radios'>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', }}>
                                            <FormControlLabel value='sendNow' control={<Radio />}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }}
                                                label='Send Now' />
                                            <FormControlLabel value='scheduleForLater' control={<Radio />}
                                                sx={{
                                                    '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                    '& svg': { height: 20, width: 20 }
                                                }} label='Schedule For Later' />
                                        </Box>
                                    </RadioGroup>
                                </FormControl>
                            </Box>
                            <Button variant="contained" color="warning" sx={{ mt: 2 }}>
                                Send Message
                            </Button>

                        </Grid>

                        <Grid item xs={4} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
                            <Button variant="outlined" sx={{ borderColor: '#000', color: '#000' }}>
                                Login to EZ Texting
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Box>
    )
}

export default Sms
