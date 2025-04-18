import React, { useState, forwardRef } from 'react'
import { Box, Button, Card, Grid, Checkbox, FormControlLabel, FormGroup, MenuItem, Typography } from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import format from 'date-fns/format'
import addDays from 'date-fns/addDays'
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";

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




const salesOrderSummary = () => {
    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleChange = event => {
        setPersonName(event.target.value)
    }
    const [startDate, setStartDate] = useState(new Date())
    const [endDate, setEndDate] = useState(addDays(new Date(), 15))
    const [startDateRange, setStartDateRange] = useState(new Date())
    const [endDateRange, setEndDateRange] = useState(addDays(new Date(), 5))

    const handleOnChange = dates => {
        const [start, end] = dates
        setStartDate(start)
        setEndDate(end)
    }

    const handleOnChangeRange = dates => {
        const [start, end] = dates
        setStartDateRange(start)
        setEndDateRange(end)
    }

    const CustomInput = forwardRef((props, ref) => {
        const startDate = format(props.start, 'MM/dd/yyyy');
        const endDate = props.end !== null ? format(props.end, 'MM/dd/yyyy') : '';

        const value = `${startDate} ${endDate}`.trim();

        return (
            <CustomTextField
                inputRef={ref}
                label={props.label || ''}
                {...props}
                value={value}
            />
        );
    });

    const handleCheckboxChange = () => {
    };
    return (
        <div>
            <Head>
                <title>{`Sales Order Summary - Fusion Orthopedics`}</title>

                <meta
                    name="report"
                    content={`Sales Order Summary - Fusion Orthopedics`}
                />
            </Head>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Sales Order Summary<small>Generate summary below</small>
                </Typography>
            </Box>


            <Grid className="reports-block" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>

                            <CustomTextField
                                select
                                fullWidth
                                label="Distributor"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                sx={{ mb: 6 }}
                            >
                                <MenuItem value="choose">
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>

                            <CustomTextField
                                select
                                fullWidth
                                label="Salesperson"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                sx={{ mb: 6 }}
                            >
                                <MenuItem value="choose">
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>

                            <CustomTextField
                                select
                                fullWidth
                                label="Facility"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                sx={{ mb: 6 }}
                            >
                                <MenuItem value="choose">
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>

                            <CustomTextField
                                select
                                fullWidth
                                label="Physician"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, multiple: true, value: personName, onChange: e => handleChange(e) }}
                                sx={{ mb: 6 }}
                            >
                                <MenuItem value="choose">
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>

                            <CustomTextField
                                select
                                fullWidth
                                label="Report By Date Of
"
                                id='select-multiple-default'
                                SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                sx={{ mb: 6 }}
                            >
                                <MenuItem value="choose">
                                    Choose...
                                </MenuItem>
                                {names.map(name => (
                                    <MenuItem key={name} value={name}>
                                        {name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>


                            <DatePicker
                                selectsRange
                                fullWidth
                                monthsShown={2}
                                endDate={endDateRange}
                                selected={startDateRange}
                                startDate={startDateRange}
                                shouldCloseOnSelect={false}
                                id='date-range-picker-months'
                                onChange={handleOnChangeRange}
                                customInput={<CustomInput label='Date Range' end={endDateRange} start={startDateRange} />}
                            />
                            <FormGroup sx={{ mt: 3 }}>
                                <FormControlLabel
                                    label='Include Customer PO'
                                    control={
                                        <Checkbox
                                            name='Include Customer PO'
                                            sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                        />
                                    }
                                    labelPlacement="end" // Ensures the checkbox is on the left
                                    sx={{ display: 'flex', alignItems: 'left' }} // Ensur
                                />
                            </FormGroup>

                            <Button variant="contained" color="primary" sx={{ mt: 3 }}>Run Report</Button>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default salesOrderSummary
