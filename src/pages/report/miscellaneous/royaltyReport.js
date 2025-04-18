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

const royaltyReport = () => {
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
    return (
        <div>
            <Head>
                <title>{`Royalty Report - Fusion Orthopedics`}</title>

                <meta
                    name="royaltyReport"
                    content={`Royalty Report - Fusion Orthopedics`}
                />
            </Head>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
                    Royalty Report  <small>Generate royalty summary by doctor</small>
                </Typography>
            </Box>


            <Grid className="reports-block" container spacing={1}>
                <Grid item xs={12} sm={8} md={8} lg={6} sx={{ margin: '0 auto' }}>
                    <Card sx={{ padding: 5 }}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 3 }}>

                            <CustomTextField
                                select
                                fullWidth
                                label="Doctor"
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
                                customInput={<CustomInput label='Invoice(s) Dated Between' end={endDateRange} start={startDateRange}
                                    sx={{ mb: 6 }}
                                />}
                            />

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
                                customInput={<CustomInput label='Invoice(s) Paid Between' end={endDateRange} start={startDateRange} />}
                            />


                            <Button variant="contained" color="primary">Run Report</Button>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default royaltyReport
