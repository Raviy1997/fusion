import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, FormGroup, FormControlLabel, Checkbox, Tooltip, FormControl, RadioGroup, Tab, TextField } from '@mui/material'
import { Icon } from '@iconify/react'
import MuiRadio from '@mui/material/Radio'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import * as yup from 'yup'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import Link from 'next/link'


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


const userSchema = yup.object().shape({
    name: yup.string().required("Facility name is required"),
    fullName: yup.string().required("Full name is required"),
    email: yup.string().email("Invalid email").required("Email is required"),
    phone: yup
        .string()
        .required("Phone is required")
        .matches(/^[0-9]+$/, "Phone must be a number")
    // .min(10, "Phone must be at least 10 characters long")
});


const facilityAddressSchema = yup.object().shape({
    addressName: yup.string().required('Address Name is required'),
    name: yup.string().min(4, 'Please enter at least 4 characters').required('Name is required'),
    streetAddress: yup.string().required('Street Address is required'),
    city: yup.string().required('City is required'),
    state: yup
        .object({
            name: yup.string().required(),
            code: yup.string().required()
        })
        .test('not-default', 'Please select a valid state', value => value?.code !== 'ZZ')
        .nullable()
        .required('State is required'),

    zip: yup.string().matches(/^[0-9]+$/, 'Zip must be a number').required('Zip is required'),
    country: yup
        .object({
            abbreviation: yup.string().required(),
            name: yup.string().required()
        })
        .nullable()
        .required('Country is required'),

    billToAddressName: yup.string().required('Address Name is required'),
    billToName: yup.string().min(4, 'Please enter at least 4 characters').required('Name is required'),
    billToStreetAddress: yup.string().required('Street Address is required'),
    billToCity: yup.string().required('City is required'),
    billToState: yup
        .object({
            name: yup.string().required(),
            code: yup.string().required()
        })
        .test('not-default', 'Please select a valid state', value => value?.code !== 'ZZ')
        .nullable()
        .required('State is required'),
    billToZip: yup.string().matches(/^[0-9]+$/, 'Zip must be a number').required('Zip is required'),
    billToCountry: yup
        .object({
            abbreviation: yup.string().required(),
            name: yup.string().required()
        })
        .nullable()
        .required('Country is required'),

    shipToAddressName: yup.string().required('Address Name is required'),
    shipToName: yup.string().min(4, 'Please enter at least 4 characters').required('Name is required'),
    shipToStreetAddress: yup.string().required('Street Address is required'),
    shipToCity: yup.string().required('City is required'),
    shipToState: yup
        .object({
            name: yup.string().required(),
            code: yup.string().required()
        })
        .test('not-default', 'Please select a valid state', value => value?.code !== 'ZZ')
        .nullable()
        .required('State is required'),
    shipToZip: yup.string().matches(/^[0-9]+$/, 'Zip must be a number').required('Zip is required'),
    shipToCountry: yup
        .object({
            abbreviation: yup.string().required(),
            name: yup.string().required()
        })
        .nullable()
        .required('Country is required'),

});



const AddFacility = ({ open, handleOpen, handleClose, hideFields, setFacilityRefreshState }) => {
    const myFacilities = useMyFacilities()
    const fileInputRef = useRef(null)


    useEffect(() => {
        myFacilities.fetchMyFacilities()
    }, [])



    const facilities = myFacilities?.myFacilities?.fullqbclass_list?.sort((a, b) =>
        (a?.name || '').localeCompare(b?.name || '', undefined, {
            sensitivity: 'base',
        })) || []
    const facilitiesStateListRaw = myFacilities?.myFacilities?.state_list || []
    const facilitiesCountryList = myFacilities?.myFacilities?.country_list?.sort((a, b) => a.name.localeCompare(b.name)) || []
    const hospitalGroups = myFacilities?.myFacilities?.hospital_groups?.sort((a, b) => a.group_name.localeCompare(b.group_name)) || []
    const userRole = myFacilities?.myFacilities?.my_role_id;
    const permissionUserRoles = myFacilities?.myFacilities?.permission_user_roles || []
    const hasAccess = permissionUserRoles.includes(userRole);

    const facilitiesStateList = facilitiesStateListRaw.map((item) =>
        item.code === 'ZZ' ? { ...item, name: '--' } : item
    ).sort((a, b) => a.name.localeCompare(b.name));

    const [selectedFile, setSelectedFile] = useState(null)
    const [selectedGroup, setSelectedGroup] = useState(null)




    const [value, setValue] = useState('1')

    const handleChange = (event, newValue) => {
        setValue(newValue)
    }

    // const [showAlternateEmail, setShowAlternateEmail] = useState(false)

    // const handleCheckboxChange = () => {
    //     setShowAlternateEmail(prev => !prev);
    // };

    const handleNext = () => {
        setValue((prev) => (parseInt(prev) + 1).toString());
    };

    const handlePrevious = () => {
        setValue((prev) => (parseInt(prev) - 1).toString());
    };


    useEffect(() => {
        if (!open) {
            reset()
            setValue('1')
        }
    }, [open])

    const getSchemaForStep = (step) => {
        switch (step) {
            case '1': return userSchema;
            case '2': return facilityAddressSchema;
            case '3': return;
            // case '4': return facilityRegionSchemXa;
            default: return yup.object().shape({});
        }
    };

    const currentSchema = useMemo(() => getSchemaForStep(value), [value]);


    const {
        control,
        handleSubmit,
        register,
        formState: { errors },
        reset,
        setValue: setValueForm,
        trigger,
        clearErrors,
        getValues,
        watch
    } = useForm({
        resolver: currentSchema ? yupResolver(currentSchema) : undefined,
        mode: 'onChange',
        defaultValues: {
            name: '',
            fullName: '',
            email: '',
            phone: '',
            fax: '',
            address: '',
            pricing: '',
            region: '',
            alternateEmail: '',
            country: null,
            addressName: 'Facility Address',
            billToAddressName: 'Bill To Address',
            shipToAddressName: 'Ship To Address',
        }
    });

    const showAlternateEmail = watch('alternative_email_ischecked');

    const sameAsFacilityAddress = watch('sameAsFacilityAddress');
    const sameAsFacilityAddressShipTo = watch('sameAsFacilityAddressShipTo');

    useEffect(() => {
        if (!showAlternateEmail) {
            setValueForm('alternateEmail', '');
        }
    }, [showAlternateEmail, setValueForm]);


    const facilityAddress = {
        addressName: watch('addressName'),
        name: watch('name'),
        streetAddress: watch('streetAddress'),
        city: watch('city'),
        state: watch('state'),
        zip: watch('zip'),
        country: watch('country'),
    };

    const defaultCountry = facilitiesCountryList.find(c => c.abbreviation === 'US');

    useEffect(() => {
        if (sameAsFacilityAddress) {
            setValueForm('billToName', facilityAddress.name || '');
            setValueForm('billToStreetAddress', facilityAddress.streetAddress);
            setValueForm('billToCity', facilityAddress.city);
            setValueForm('billToState', facilityAddress.state);
            setValueForm('billToZip', facilityAddress.zip);
            setValueForm('billToCountry', facilityAddress.country);
        }
    }, [sameAsFacilityAddress, facilityAddress]);



    useEffect(() => {
        if (sameAsFacilityAddressShipTo) {
            // setValueForm('shipToAddressName', facilityAddress.addressName);
            setValueForm('shipToName', facilityAddress.name);
            setValueForm('shipToStreetAddress', facilityAddress.streetAddress);
            setValueForm('shipToCity', facilityAddress.city);
            setValueForm('shipToState', facilityAddress.state);
            setValueForm('shipToZip', facilityAddress.zip);
            setValueForm('shipToCountry', facilityAddress.country);
        }

    }, [sameAsFacilityAddressShipTo, facilityAddress]);


    useEffect(() => {
        if (facilitiesCountryList.length > 0) {
            if (defaultCountry) {
                setValueForm('country', defaultCountry);
                setValueForm('billToCountry', defaultCountry);
                setValueForm('shipToCountry', defaultCountry);
            }
        }
    }, [facilitiesCountryList, setValueForm]);

    useEffect(() => {
        if (facilitiesStateList.length > 0) {
            const updatedList = facilitiesStateList.map((state) =>
                state.name === 'Unknown' ? { ...state, name: '--' } : state
            );
            const defaultState = updatedList.find((state) => state.name === '--');

            if (defaultState && !getValues('state')) {
                setValueForm('state', defaultState);
                setValueForm('billToState', defaultState);
                setValueForm('shipToState', defaultState);
            }
        }
    }, [facilitiesStateList, setValueForm]);



    const fieldsForStep = {
        '1': ['name', 'fullName', 'email', 'phone'],
        '2': [
            'addressName',
            'name',
            'streetAddress',
            'city',
            'state',
            'zip',
            'country',
            'billToAddressName',
            'billToName',
            'billToStreetAddress',
            'billToCity',
            'billToState',
            'billToZip',
            'billToCountry',
            'shipToAddressName',
            'shipToName',
            'shipToStreetAddress',
            'shipToCity',
            'shipToState',
            'shipToZip',
            'shipToCountry'
        ],
        '3': ['region', 'pricing', 'alternateEmail']
    }


    const handleStepValidationAndNext = async () => {
        const isValid = await trigger(fieldsForStep[value]);

        if (isValid) {
            if (value === '3') {
                handleSubmit(onSubmit)();
            } else {
                handleNext();
            }
        }
    };


    const onSubmit = async (data) => {

        const payload = {
            customer_name: data.name || '',
            contact_name: data.fullName || '',
            contact_email: data.email || '',
            contact_phone: data.phone || '',
            contact_fax: data.fax || '',
            alternative_email_ischecked: data.alternative_email_ischecked ? 1 : 0,
            alternative_email: data.alternateEmail || '',
            quickbooks_classname: data?.facility?.name,
            facility_address_name: data.addressName || 'Facility Address',
            facility_name: data.name || 'tsfusion',
            facility_street_address: data.streetAddress || '',
            facility_city: data.city || '',
            facility_state: data.state?.code || '',
            facility_zip: data.zip || '',
            facility_country: data.country?.abbreviation || '',
            billto_address_name: data.billToAddressName || 'Bill To Address',
            billto_name: data.billToName || data.name || '',
            billto_street_address: data.billToStreetAddress || '',
            billto_city: data.billToCity || '',
            billto_state: data.billToState?.code || '',
            billto_zip: data.billToZip || '',
            billto_country: data.billToCountry?.abbreviation || '',
            shipto_address_name: data.shipToAddressName || 'Ship To Address',
            shipto_name: data.shipToName || data.name || '',
            shipto_street_address: data.shipToStreetAddress || '',
            shipto_city: data.shipToCity || '',
            shipto_state: data.shipToState?.code || '',
            shipto_zip: data.shipToZip || '',
            shipto_country: data.shipToCountry?.abbreviation || '',
            group: data.pricing_group_name || 'List',
            is_price_locked: data.is_price_locked ? 1 : 0 || 0,
            facility_pricing_group: selectedGroup?.group_name,
            price_list: selectedFile
        };


        const res = await myFacilities.saveFacility(payload)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            reset()
            handleClose()
            setFacilityRefreshState(true)
        }
    }


    const getPricingOptionValue = (name) => {
        switch (name) {
            case "List":
                return "none";
            case "Consignment":
                return "consignment";
            case "Contracted":
                return "contracted";
            case "New-Price-File":
                return "custom";
            default:
                return "hospital";
        }
    };

    const selectedPricingGroup = useWatch({ control, name: 'pricing_group_name' })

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
                                    // color: '#000',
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
                                <CustomTextField fullWidth label="Name" {...register('name')} error={!!errors.name} helperText={errors.name?.message} sx={{ mb: 4 }} />
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Contact</Typography>
                                <Grid container rowSpacing={2} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Full Name" {...register('fullName')} error={!!errors.fullName} helperText={errors.fullName?.message} />

                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Email (Send Invoice To:)" {...register('email')} error={!!errors.email} helperText={errors.email?.message} />

                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Phone" {...register('phone')} error={!!errors.phone} helperText={errors.phone?.message} />
                                    </Grid>
                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Fax" {...register('fax')} />
                                    </Grid>
                                </Grid>
                                {!hideFields && (
                                    <Grid item xs={12} sm={6} mb={3} mt={3}>
                                        <FormGroup row>
                                            <FormControlLabel
                                                label='Define an alternative email address for emailing the Sales Order Form to'
                                                control={
                                                    <Checkbox
                                                        {...register('alternative_email_ischecked')}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                            />

                                        </FormGroup>
                                        {showAlternateEmail && (
                                            <Grid container spacing={2} mt={1} mb={3}>
                                                <Grid item xs={12}>
                                                    <CustomTextField
                                                        fullWidth
                                                        label='Alternative Email'
                                                        {...register('alternateEmail', {
                                                            required: 'Alternate Email is required',
                                                            pattern: {
                                                                value: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
                                                                message: 'Invalid email format'
                                                            }
                                                        })}
                                                        error={!!errors.alternateEmail}
                                                        helperText={errors.alternateEmail?.message}
                                                    />
                                                </Grid>
                                            </Grid>
                                        )}
                                    </Grid>
                                )}
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Region </Typography>
                                <Grid container rowSpacing={2} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                                    <Grid item xs={12} sm={6} mb={2}>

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

                                        <Controller
                                            name="facility"
                                            control={control}
                                            defaultValue={facilities.length > 0 ? facilities[0] : null}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilities}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option?.id === value?.id}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label=""
                                                            />
                                                        )}
                                                    />
                                                );
                                            }}
                                        />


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
                                        <CustomTextField
                                            fullWidth
                                            label="Address Name"
                                            name="addressName"
                                            {...register('addressName')}
                                            error={!!errors.addressName}
                                            helperText={errors.addressName?.message}
                                            InputProps={{ readOnly: true }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="name" {...register('name')} error={!!errors.name} helperText={errors.name?.message} />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="streetAddress" {...register('streetAddress')} error={!!errors.streetAddress} helperText={errors.streetAddress?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="City" name="city" {...register('city')} error={!!errors.city} helperText={errors.city?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <Controller
                                            name="state"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                    clearErrors('state');
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesStateList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.code === value?.code
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="State"
                                                                error={!!errors.state}
                                                                helperText={errors.state?.message}
                                                            />
                                                        )}

                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="zip" {...register('zip')} error={!!errors.zip} helperText={errors.zip?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <Controller
                                            name="country"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesCountryList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.abbreviation === value?.abbreviation
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField {...params} label="Country" />
                                                        )}
                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>
                                    Bill To Address
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <Controller
                                            name="sameAsFacilityAddress"
                                            control={control}
                                            defaultValue={false}
                                            render={({ field }) => (
                                                <FormControlLabel
                                                    control={<Checkbox {...field} checked={field.value} />}
                                                    label="Same as Facility Address"
                                                />
                                            )}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField
                                            fullWidth
                                            label="Address Name"
                                            name="billToAddressName"
                                            {...register('billToAddressName')}
                                            error={!!errors.billToAddressName}
                                            helperText={errors.billToAddressName?.message}
                                            InputProps={{ readOnly: true }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="billToName" {...register('billToName')} error={!!errors.billToName} helperText={errors.billToName?.message} />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="billToStreetAddress" {...register('billToStreetAddress')} error={!!errors.billToStreetAddress} helperText={errors.billToStreetAddress?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="City" name="billToCity"  {...register('billToCity')} error={!!errors.billToCity} helperText={errors.billToCity?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>

                                        <Controller
                                            name="billToState"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                    clearErrors('billToState');
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesStateList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.code === value?.code
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="State"
                                                                error={!!errors.billToState}
                                                                helperText={errors.billToState?.message}
                                                            />
                                                        )}

                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="billToZip" {...register('billToZip')} error={!!errors.billToZip} helperText={errors.billToZip?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <Controller
                                            name="billToCountry"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesCountryList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.abbreviation === value?.abbreviation
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField {...params} label="Country" />
                                                        )}
                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                            <Box sx={{ mb: 6 }}>
                                <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>
                                    Ship To Address
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <Controller
                                            name="sameAsFacilityAddressShipTo"
                                            control={control}
                                            defaultValue={false}
                                            render={({ field }) => (
                                                <FormControlLabel
                                                    control={<Checkbox {...field} checked={field.value} />}
                                                    label="Same as Facility Address"
                                                />
                                            )}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField
                                            fullWidth
                                            label="Address Name"
                                            name="shipToAddressName"
                                            {...register('shipToAddressName')}
                                            error={!!errors.shipToAddressName}
                                            helperText={errors.shipToAddressName?.message}
                                            InputProps={{ readOnly: true }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} mb={2}>
                                        <CustomTextField fullWidth label="Name" name="shipToName" {...register('shipToName')} error={!!errors.shipToName} helperText={errors.shipToName?.message} />
                                    </Grid>

                                    <Grid item xs={12} mb={2}>
                                        <CustomTextField fullWidth label="Street Address" name="shipToStreetAddress" {...register('shipToStreetAddress')} error={!!errors.shipToStreetAddress} helperText={errors.shipToStreetAddress?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2} >
                                        <CustomTextField fullWidth label="City" name="shipToCity" {...register('shipToCity')} error={!!errors.shipToCity} helperText={errors.shipToCity?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <Controller
                                            name="shipToState"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                    clearErrors('shipToState');
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesStateList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.code === value?.code
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField {...params} label="State"
                                                                error={!!errors.shipToState}
                                                                helperText={errors.shipToState?.message}
                                                            />
                                                        )}
                                                    />
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <CustomTextField fullWidth label="Zip" name="shipToZip" {...register('shipToZip')} error={!!errors.shipToZip} helperText={errors.shipToZip?.message} />
                                    </Grid>

                                    <Grid item xs={12} sm={3} mb={2}>
                                        <Controller
                                            name="shipToCountry"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        options={facilitiesCountryList}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        getOptionLabel={(option) => option?.name || ''}
                                                        value={value}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) =>
                                                            option?.abbreviation === value?.abbreviation
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField {...params} label="Country" />
                                                        )}
                                                    />
                                                );
                                            }}
                                        />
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
                                    <Grid item xs={12} md={8}>
                                        <FormControl component="fieldset">
                                            {/* <RadioGroup name="pricingOptions">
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
                                    </RadioGroup> */}
                                            <Controller
                                                name="pricing_group_name"
                                                control={control}
                                                render={({ field }) => (
                                                    <Grid item xs={12}>
                                                        <FormControl component="fieldset">
                                                            <RadioGroup {...field}>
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
                                                                    value="New-Price-File"
                                                                    control={<Radio />}
                                                                    label="Custom - I will upload a new price file"
                                                                />
                                                            </RadioGroup>
                                                        </FormControl>

                                                        {/* If custom1 logic is needed (i.e., value not matching above) */}
                                                        {/* {facility?.pricing_group_name &&
                                                    !["List", "Consignment", "Contracted", "New-Price-File"].includes(
                                                        facility.pricing_group_name
                                                    ) && (
                                                        <TextField
                                                            label="Enter Custom Pricing Group"
                                                            defaultValue={facility.pricing_group_name}
                                                            name="custom_pricing_group"
                                                            fullWidth
                                                            sx={{ mt: 2 }}
                                                        />
                                                    )} */}
                                                    </Grid>
                                                )}
                                            />

                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        {selectedPricingGroup === 'hospital' && (
                                            <Grid item xs={12}>
                                                <Controller
                                                    name="hospitalGroup"
                                                    control={control}
                                                    render={({ field }) => {
                                                        const handleChange = (event) => {
                                                            const selectedId = event.target.value
                                                            const selectedGroup = hospitalGroups.find(group => group.id === selectedId)
                                                            field.onChange(selectedId)
                                                            setSelectedGroup(selectedGroup || null)
                                                        }

                                                        return (
                                                            <CustomTextField
                                                                select
                                                                fullWidth
                                                                label="Which group does this facility belong to?"
                                                                SelectProps={{
                                                                    MenuProps,
                                                                    displayEmpty: true,
                                                                    renderValue: (selected) => {
                                                                        if (!selected) return '-- Select Group --'
                                                                        const match = hospitalGroups.find(c => c.id === selected)
                                                                        return match?.group_name || '-- Select Group --'
                                                                    }
                                                                }}
                                                                sx={{ mb: 6 }}
                                                                value={field.value || ''}
                                                                onChange={handleChange}
                                                            >
                                                                <MenuItem value="">-- Select Facility --</MenuItem>
                                                                {hospitalGroups.map(group => (
                                                                    <MenuItem key={group.id} value={group.id}>
                                                                        {group.group_name}
                                                                    </MenuItem>
                                                                ))}
                                                            </CustomTextField>
                                                        )
                                                    }}
                                                />
                                            </Grid>
                                        )}

                                        {selectedPricingGroup === 'New-Price-File' && (
                                            <Grid item xs={12}>
                                                <label>Upload Pricing Template (.xlsx)</label>
                                                <Controller
                                                    name="file"
                                                    control={control}
                                                    rules={{
                                                        required: 'Please select a valid .xlsx file'
                                                    }}
                                                    render={({ field: { onChange, ref } }) => (
                                                        <TextField
                                                            fullWidth
                                                            className="custom-file-label"
                                                            type="file"
                                                            error={!!errors.file}
                                                            helperText={errors.file?.message}
                                                            inputRef={fileInputRef}
                                                            sx={{ mt: 2 }}
                                                            onChange={e => {
                                                                const file = e.target.files[0]
                                                                onChange(file)
                                                                setSelectedFile(file)
                                                            }}
                                                            inputProps={{ accept: '.xlsx' }}
                                                            variant="outlined"
                                                            margin="normal"

                                                        />
                                                    )}
                                                />
                                                <Box className="capCodes Download" sx={{ display: 'flex', gap: '2px', alignItem: 'center', mb: 5 }}>
                                                    <Icon icon='mdi:file-excel-outline' width={20} height={20} />
                                                    <Link href="https://dev-myaccount-api.fusionorthopedics.com/media/fo_price_list_template/Fusion_Orthopedics_Price_List_Template.xlsx" target="_blank" download=""> Download Current Spreadsheet</Link>
                                                </Box>
                                            </Grid>
                                        )}
                                    </Grid>


                                </Grid>
                                {hasAccess &&
                                    <Box style={{}}>
                                        {/* <FormControlLabel
                                    control={<Checkbox />}
                                    label="Lock pricing for this facility"
                                />
                                <Tooltip title="This will prevent reps from being able to edit pricing. The pricing of all parts will be locked to the assignment above. This will only lock the pricing for this facility.">
                                    <IconButton size="small">
                                        <Icon icon="mdi:information" />
                                    </IconButton>
                                </Tooltip> */}
                                        <Controller
                                            name="is_price_locked"
                                            control={control}
                                            render={({ field }) => (
                                                <Box display="flex" alignItems="center">
                                                    <FormControlLabel
                                                        control={<Checkbox {...field} checked={field.value} />}
                                                        label="Lock pricing for this facility"
                                                    />
                                                    <Tooltip title="This will prevent reps from being able to edit pricing. The pricing of all parts will be locked to the assignment above. This will only lock the pricing for this facility. Reps must request a pricing override if the locked pricing does not align with their case.">
                                                        <IconButton size="small">
                                                            <Icon icon="mdi:information" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            )}
                                        />
                                    </Box>
                                }
                            </Box>
                        </TabPanel>
                    </TabContext>
                </DialogContent>
                <DialogActions >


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
                                onClick={handleStepValidationAndNext}
                                type='button'>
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
                                onClick={handleStepValidationAndNext}
                                type="button"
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
