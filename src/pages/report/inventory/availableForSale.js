import React, { useState } from 'react'
import { Box, Button, Card, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography } from '@mui/material'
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
            <Typography sx={{ mb: 5 }}>
                Available For Sale | Generate inventory report
            </Typography>

            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Card sx={{ padding: '42px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Location Group</Typography>
                        <CustomTextField
                            select
                            fullWidth
                            label=""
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
                        <FormGroup row>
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
            </Box>
        </div>
    )
}

export default availableForSale
