import React, { useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, FormGroup, FormControlLabel, Checkbox, Tooltip, FormControl, RadioGroup, Tab, } from '@mui/material'
import { Icon } from '@iconify/react'
import MuiRadio from '@mui/material/Radio'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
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

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
    top: 0,
    right: 0,
    color: 'grey.500',
    position: 'absolute',
    boxShadow: theme.shadows[2],
    transform: 'translate(10px, -10px)',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: '#FFF',
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
        transform: 'translate(7px, -5px)',
        backgroundColor: '#FFF'
    }
}))


const Radio = props => {
    return (
        <MuiRadio
            {...props}
            disableRipple={true}
            sx={{ '& svg': { height: 18, width: 18 } }}
            checkedIcon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path fill='currentColor' d='M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z' />
                </svg>
            }
            icon={
                <svg width='24' height='24' viewBox='0 0 24 24'>
                    <path
                        fill='currentColor'
                        d='M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z'
                    />
                </svg>
            }
        />
    )
}

const TabList = styled(MuiTabList)(({ theme }) => ({
    borderBottom: '0 !important',
    '&, & .MuiTabs-scroller': {
        boxSizing: 'content-box',
        padding: theme.spacing(1.25, 1.25, 2),
    },
    '& .MuiTabs-indicator': {
        display: 'none'
    },
    '& .Mui-selected': {
        boxShadow: theme.shadows[2],
        backgroundColor: theme.palette.primary.main,
    },
    '& .MuiTab-root': {
        lineHeight: 1,
        borderRadius: theme.shape.borderRadius,
        '&:hover': {
            color: theme.palette.primary.main
        }
    }
}))



const AddFacility = ({ open, handleOpen, handleClose }) => {
    const [value, setValue] = useState('1')

    const handleChange = (event, newValue) => {
        setValue(newValue)
    }

    const [showAlternateEmail, setShowAlternateEmail] = useState(false)

    const [personName, setPersonName] = useState([])
    const [personNameNative, setPersonNameNative] = useState([])

    const handleCheckboxChange = () => {
        setShowAlternateEmail(prev => !prev);
    };

    const handleNext = () => {
        setValue((prev) => (parseInt(prev) + 1).toString());
    };

    const handlePrevious = () => {
        setValue((prev) => (parseInt(prev) - 1).toString());
    };


    return (

        <div>
            <Dialog
                open={open}
                className="lg-modal-popup"
                onClose={handleClose}
                maxWidth='md'
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h5' component='span' color="white">
                        Add Facility
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <TabContext value={value}>
                        <TabList
                            // onChange={handleChange}
                            aria-label="customized tabs example"
                            className="forms-facility-tab"
                            sx={{
                                borderBottom: 1,
                                borderColor: 'divider',
                                '& .MuiTabs-indicator': { display: 'none' },
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: '400',
                                    color: '#000',
                                    '&.Mui-selected': {
                                        backgroundColor: '#FFB300',
                                        color: '#fff',
                                        borderRadius: '6px'
                                    }
                                }
                            }}
                        >
                            <Tab value="1" label="Facility Info" />
                            <Tab value="2" label="Facility Address" />
                            <Tab value="3" label="Facility Pricing" />
                        </TabList>
                        <TabPanel value="1">
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility name</Typography>
                                <CustomTextField fullWidth label="Name" name="Name " sx={{ mb: 4 }} />
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Contact</Typography>
                                <Grid container rowSpacing={2} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Full Name" name="fullName" />
                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Email (Send Invoice To:)" name="email" />
                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Phone" name="phone" />
                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Fax" name="fax" />
                                    </Grid>
                                </Grid>
                                <Grid item xs={12} sm={6} mb={3} mt={3}>
                                    <FormGroup row>
                                        <FormControlLabel
                                            label='Define an alternative email address for emailing the Sales Order Form to'
                                            control={
                                                <Checkbox
                                                    name='Define an alternative email address for emailing the Sales Order Form to'
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    onChange={handleCheckboxChange}
                                                />
                                            }
                                        />

                                    </FormGroup>
                                    {showAlternateEmail && (
                                        <Grid container spacing={2} mt={1} mb={3}>
                                            <Grid item xs={12}>
                                                <CustomTextField fullWidth label="Alternative Email" name="alternateEmail" />
                                            </Grid>
                                        </Grid>
                                    )}
                                </Grid>
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Region </Typography>
                                <Grid container rowSpacing={2} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        {/* <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CustomTextField
                                    select
                                    fullWidth
                                    label='Select Facility Region'
                                    id='select-multiple-default'
                                    SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                    sx={{ mb: 4 }}
                                >
                                    {names.map(name => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                                <Tooltip title="You may only add facilities to the region selected. To add facilities outside this region please email orders@fusionorthopedics.com.">
                                    <IconButton>
                                        <Icon icon='mdi:information' />
                                    </IconButton>
                                </Tooltip>
                            </Box> */}


                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <Typography variant='h6' sx={{ fontWeight: 400, fontSize: 14 }}>
                                                Select Facility Region
                                            </Typography>
                                            <Tooltip title='You may only add facilities to the region selected. To add facilities outside this region please email orders@fusionorthopedics.com' arrow placement="top">
                                                <IconButton size="small" sx={{ ml: 1 }}>
                                                    <Icon icon='mdi:information' />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>

                                        <CustomTextField
                                            select
                                            fullWidth
                                            label=""
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>

                                </Grid>
                            </Box>


                        </TabPanel>
                        <TabPanel value="2">
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Address</Typography>
                                <Grid container spacing={2}>
                                    {/* Address Name */}
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Address Name" name="addressName" />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="name" />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="streetAddress" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="City" name="city" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="State"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="zip" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="Country"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>
                                </Grid>
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>
                                    Bill To Address
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={<Checkbox name="sameAsFacilityAddress" />}
                                            label="Same as Facility Address"
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Address Name" name="billToAddressName" />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="billToName" />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="billToStreetAddress" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="City" name="billToCity" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="State"
                                            name="billToState"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="billToZip" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="Country"
                                            name="billToCountry"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>
                                </Grid>
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>
                                    Ship To Address
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={<Checkbox name="sameAsFacilityAddressShipTo" />}
                                            label="Same as Facility Address"
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Address Name" name="shipToAddressName" />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="shipToName" />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="shipToStreetAddress" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2} >
                                        <CustomTextField fullWidth label="City" name="shipToCity" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="State"
                                            name="shipToState"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="shipToZip" />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField
                                            select
                                            fullWidth
                                            label="Country"
                                            name="shipToCountry"
                                            id='select-multiple-default'
                                            SelectProps={{ MenuProps, value: personName, onChange: e => handleChange(e) }}
                                        >
                                            {names.map(name => (
                                                <MenuItem key={name} value={name}>
                                                    {name}
                                                </MenuItem>
                                            ))}
                                        </CustomTextField>
                                    </Grid>
                                </Grid>
                            </Box>
                        </TabPanel>
                        <TabPanel value="3">
                            <Box sx={{ mb: 6 }}>
                                <Typography variant="h5" sx={{ mt: 5, mb: 2 }}>
                                    Assign pricing to this facility
                                </Typography>

                                <Typography variant="body2" sx={{ mb: 2 }}>
                                    If you are unsure of the pricing, select none for now.
                                </Typography>

                                <Grid container spacing={2}>
                                    {/* Pricing Options */}
                                    <Grid item xs={12}>
                                        <FormControl component="fieldset">
                                            <RadioGroup name="pricingOptions">
                                                <FormControlLabel
                                                    value="none"
                                                    control={<Radio />}
                                                    label="None - List Pricing"
                                                />
                                                <FormControlLabel
                                                    value="consignment"
                                                    control={<Radio />}
                                                    label="Fusion - Consignment Pricing"
                                                />
                                                <FormControlLabel
                                                    value="contracted"
                                                    control={<Radio />}
                                                    label="Fusion - Contracted Pricing"
                                                />
                                                <FormControlLabel
                                                    value="hospital"
                                                    control={<Radio />}
                                                    label="Fusion - Hospital Group Affiliation"
                                                />
                                                <FormControlLabel
                                                    value="custom"
                                                    control={<Radio />}
                                                    label="Custom - I will upload a new price file"
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    </Grid>
                                    <Box>
                                        <FormControlLabel
                                            control={<Checkbox />}
                                            label="Lock pricing for this facility"
                                        />
                                        <Tooltip title="This will prevent reps from being able to edit pricing. The pricing of all parts will be locked to the assignment above. This will only lock the pricing for this facility.">
                                            <IconButton size="small">
                                                <Icon icon="mdi:information" />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            <strong>Note:</strong> Our accounts team will receive a request, and they will check and update the facility details.
                                            As the process would take some time, kindly be patient.
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        </TabPanel>
                    </TabContext>
                </DialogContent>
                <DialogActions >
                    {/* <Box display="flex" justifyContent="space-between" mt={2}>
                        {value !== "1" && (
                            <Button variant="contained" color="secondary" onClick={handlePrevious}>
                                Previous
                            </Button>
                        )}

                        {value !== "3" ? (
                            <Button variant="contained" color="primary" onClick={handleNext}>
                                Next
                            </Button>
                        ) : (
                            <Button variant="contained" onClick={handleClose}>
                                Save
                            </Button>
                        )}
                    </Box> */}

                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={3} px={2} width="100%">
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#FFB300",
                                color: "#fff",
                                "&:hover": { backgroundColor: "#FFA000" },
                                visibility: value === "1" ? "hidden" : "visible",
                            }}
                            onClick={handlePrevious}
                        >
                            Previous
                        </Button>

                        {value !== "3" ? (
                            <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: "#FFB300",
                                    color: "#fff",
                                    "&:hover": { backgroundColor: "#FFA000" },
                                }}
                                onClick={handleNext}
                            >
                                Next
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: "#FFB300",
                                    color: "#fff",
                                    "&:hover": { backgroundColor: "#FFA000" },
                                }}
                                onClick={() => {
                                    handleClose();
                                    setValue('1');
                                }}
                            >
                                Save
                            </Button>
                        )}
                    </Box>

                </DialogActions >
            </Dialog>
        </div >



    )
}

export default AddFacility
