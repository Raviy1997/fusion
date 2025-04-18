import React, { useState } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'



const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8

const MenuProps = {
    PaperProps: {
        style: {
            width: 250,
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP
        }
    }
}


const names = [
    'Oliver Hansen',
    'Van Henry',
    'April Tucker',
    'Ralph Hubbard',
    'Omar Alexander',
    'Carlos Abbott',
    'Miriam Wagner',
    'Bradley Wilkerson',
    'Virginia Andrews',
    'Kelly Snyder'
]



const availableForSale = () => {


    const [personName, setPersonName] = useState("choose")
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }


    const handleCheckboxChange = () => {
    };



    return (
        <div>
            <Head>
                <title>{`Inventory - Available for Sales - Fusion Orthopedics`}</title>

                <meta
                    name="inventory"
                    content={`Inventory - Available for Sales - Fusion Orthopedics`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Available For Sale <small>Generate inventory report</small>
                </Typography>
            </Box>


            <Grid className="reports-block" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
                            <CustomTextField
                                select
                                fullWidth
                                label="Location Group"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                            >
                                <MenuItem value="choose" disabled>
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                            <FormGroup row sx={{ mt: 3, display: 'block', width: '100%' }}>
                                <FormControlLabel
                                    label='Hide Zero Quantity Inventory'
                                    control={
                                        <Checkbox
                                            name='Hide Zero Quantity Inventory'
                                            sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                            onChange={handleCheckboxChange}
                                        />
                                    }
                                />
                            </FormGroup>
                            <Button variant="contained" color="primary">Run Report</Button>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default availableForSale
