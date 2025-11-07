import React, { useEffect, useRef, useState } from 'react'
import { Typography, Button, Box, IconButton, Card, Menu, MenuItem, ListItemIcon, ListItemText, Dialog, DialogContent, DialogTitle, Grid, DialogActions, FormGroup, FormControlLabel, Checkbox, Tooltip, FormControl, RadioGroup, TextField, } from '@mui/material'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import CustomTextField from 'src/@core/components/mui/text-field'
import MuiRadio from '@mui/material/Radio'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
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

const EditFacility = ({ open, handleOpen, handleClose, facility }) => {
    const myFacilities = useMyFacilities()
    const fileInputRef = useRef(null)

    // const [showAlternateEmail, setShowAlternateEmail] = useState(false)

    // const handleCheckboxChange = () => {
    //     setShowAlternateEmail(prev => !prev);
    // };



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

    const facilityName = facility?.facilities?.customerInfo?.customer_name || null

    const facilitiesStateList = facilitiesStateListRaw.map((item) =>
        item.code === 'ZZ' ? { ...item, name: '--' } : item
    ).sort((a, b) => a.name.localeCompare(b.name));

    const facilityInfo = facility?.facilities || {}
    const defaultCountry = facilitiesCountryList.find(c => c.abbreviation === 'US');

    const [selectedFile, setSelectedFile] = useState(null)
    const [selectedGroup, setSelectedGroup] = useState(null)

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
            alternative_email_ischecked: false
        }
    });


    useEffect(() => {
        if (facilityInfo) {
            const regionName = facilityInfo?.customerInfo?.region;
            const matchedFacility = facilities.find(f => f?.name === regionName) || null;

            if (!facilityInfo || !facilityInfo.address) return;

            const addresses = facilityInfo.address;

            const mainOffice = addresses.find(addr => addr.type === 'Main Office');
            const billTo = addresses.find(addr => addr.type === 'Bill To');
            const shipTo = addresses.find(addr => addr.type === 'Ship To');

            const isBillToSame = billTo && mainOffice &&
                billTo.name === mainOffice.name && billTo.street === mainOffice.street;

            const isShipToSame = shipTo && mainOffice &&
                shipTo.name === mainOffice.name && shipTo.street === mainOffice.street;

            const getState = (code) =>
                facilitiesStateList.find(state => state.code === code) || facilitiesStateList[0];

            const getCountry = (abbr) =>
                facilitiesCountryList.find(country => country.abbreviation === abbr) || defaultCountry;

            reset({
                name: facilityInfo?.customerInfo?.customer_name || '',
                fullName: facilityInfo?.customerInfo?.customer_name || '',
                email: facilityInfo?.contacts?.Email || '',
                phone: facilityInfo?.contacts?.Mobile || '',
                fax: facilityInfo?.contacts?.Fax || '',
                fname: facilityInfo?.customerInfo?.customer_name || '',
                alternative_email_ischecked: facilityInfo?.alternative_email_ischecked === 1,
                alternateEmail: facilityInfo?.alternative_email || '',

                facilityRegion: matchedFacility,
                // addressName: 'Facility Address',
                // billToAddressName: 'Bill To Address',
                // shipToAddressName: ',



                addressName: 'Facility Address',
                name: mainOffice?.name || '',
                streetAddress: mainOffice?.street || '',
                city: mainOffice?.city || '',
                state: getState(mainOffice?.state),
                zip: mainOffice?.zipcode || '',
                country: getCountry(mainOffice?.country),

                // Bill To
                sameAsFacilityAddress: isBillToSame,
                billToAddressName: 'Bill To Address',
                billToName: billTo?.name || '',
                billToStreetAddress: billTo?.street || '',
                billToCity: billTo?.city || '',
                billToState: getState(billTo?.state),
                billToZip: billTo?.zipcode || '',
                billToCountry: getCountry(billTo?.country),

                // Ship To
                sameAsFacilityAddressShipTo: isShipToSame,
                shipToAddressName: 'Ship To Address',
                shipToName: shipTo?.name || '',
                shipToStreetAddress: shipTo?.street || '',
                shipToCity: shipTo?.city || '',
                shipToState: getState(shipTo?.state),
                shipToZip: shipTo?.zipcode || '',
                shipToCountry: getCountry(shipTo?.country),

            })
        }
    }, [facilityInfo])


    const showAlternateEmail = watch('alternative_email_ischecked');
    useEffect(() => {
        if (!showAlternateEmail) {
            setValueForm('alternateEmail', '');
        }
    }, [showAlternateEmail, setValueForm]);

    const sameAsFacilityAddress = watch('sameAsFacilityAddress');
    const sameAsFacilityAddressShipTo = watch('sameAsFacilityAddressShipTo');

    const facilityAddress = {
        addressName: watch('addressName'),
        name: watch('name'),
        streetAddress: watch('streetAddress'),
        city: watch('city'),
        state: watch('state'),
        zip: watch('zip'),
        country: watch('country'),
    };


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

    const getPricingOptionValue = (name) => {
        switch (name) {
            case "List":
                return "list";
            case "Consignment":
                return "consignment";
            case "Contracted":
                return "contracted";
            case "New-Price-File":
                return "custom";
            default:
                return "";
        }
    };

    useEffect(() => {
        if (sameAsFacilityAddress) {
            setValueForm('billToName', facilityAddress.name || '');
            setValueForm('billToStreetAddress', facilityAddress.streetAddress);
            setValueForm('billToCity', facilityAddress.city);
            setValueForm('billToState', facilityAddress.state);
            setValueForm('billToZip', facilityAddress.zip);
            setValueForm('billToCountry', facilityAddress.country);
        }
        // else {
        //     setValueForm('billToStreetAddress', '');
        //     setValueForm('billToCity', '');
        //     setValueForm('billToState', null);
        //     setValueForm('billToZip', '');
        //     setValueForm('billToCountry', defaultCountry ?? '');
        // }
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
        // else {
        //     setValueForm('shipToName', '');
        //     setValueForm('shipToStreetAddress', '');
        //     setValueForm('shipToCity', '');
        //     setValueForm('shipToState', '');
        //     setValueForm('shipToZip', '');
        //     setValueForm('shipToCountry', defaultCountry ?? '');
        // }
    }, [sameAsFacilityAddressShipTo, facilityAddress]);


    const onSubmit = async (data) => {
        let groupData = null
        if (data?.pricing_group_name === 'Hospital') {
            groupData = 'Custom-1'
        } else {
            groupData = data?.pricing_group_name
        }

        const payload = {
            customer_number: facilityInfo?.customerInfo?.customer_number || '',
            customer_name: data.name || '',
            contact_name: data.fullName || '',
            contact_email: data.email || '',
            contact_phone: data.phone || '',
            contact_fax: data.fax || '',
            alternative_email_ischecked: data.alternative_email_ischecked ? 1 : 0,
            alternative_email: data.alternateEmail,
            quickbooks_classname: 'Nevada',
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
            group: groupData || 'List',
            is_price_locked: data.is_price_locked ? 1 : 0 || 0,
            facility_pricing_group: selectedGroup?.group_name,
            price_list: selectedFile
        };

        const res = await myFacilities.editFacility(payload)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            reset()
            handleClose()
        }
    }

    // const normalizePricingGroup = (val) => {
    //     if (!val) return "List"
    //     switch (val.toLowerCase()) {
    //         case "list": return "List"
    //         case "consignment": return "Consignment"
    //         case "contracted": return "Contracted"
    //         case "hospital": return "Hospital"
    //         case "new-price-file": return "New-Price-File"
    //         default: return ""
    //     }
    // }

    // const selectedPricingGroup = useWatch({
    //     control,
    //     name: 'pricing_group_name',
    //     defaultValue: normalizePricingGroup(facility?.pricing_group_name)
    // })

    // useEffect(() => {
    //     if (facility) {
    //         const currentValues = getValues();
    //         reset({
    //             ...currentValues,
    //             pricing_group_name: normalizePricingGroup(facility?.pricing_group_name),
    //         });
    //     }
    // }, [facility, reset]);



    const normalizePricingGroup = (val) => {
        if (!val) return "List";
        switch (val.toLowerCase()) {
            case "list": return "List";
            case "consignment": return "Consignment";
            case "contracted": return "Contracted";
            case "hospital": return "Hospital";
            case "new-price-file": return "New-Price-File";
            default: return "Hospital";
        }
    };

    // Watch the selected radio
    const selectedPricingGroup = useWatch({
        control,
        name: 'pricing_group_name',
        defaultValue: normalizePricingGroup(facility?.pricing_group_name)
    });

    // useEffect(() => {
    //     if (selectedPricingGroup !== 'Hospital') {
    //         setValueForm('hospitalGroup', '')
    //         setSelectedGroup(null);
    //     }
    // }, [selectedPricingGroup, setValueForm]);

    useEffect(() => {
        if (selectedPricingGroup !== 'Hospital') {
            setValueForm('hospitalGroup', '');
            setSelectedGroup(null);
        } else {
            if (facility?.pricing_group_name) {
                const match = hospitalGroups.find(
                    g => g.group_name === facility.pricing_group_name
                );
                if (match) {
                    setValueForm('hospitalGroup', match.id);
                    setSelectedGroup(match);
                }
            }
        }
    }, [selectedPricingGroup, facility, hospitalGroups, setValueForm]);

    useEffect(() => {
        if (facility) {
            const normalized = normalizePricingGroup(facility.pricing_group_name);
            const currentValues = getValues();
            reset({
                ...currentValues,
                pricing_group_name: normalized,
                hospitalGroup: normalized === 'Hospital'
                    ? hospitalGroups.find(g => g.group_name === facility.pricing_group_name)?.id || ''
                    : ''
            });

            if (normalized === 'Hospital') {
                const matchedGroup = hospitalGroups.find(g => g.group_name === facility.pricing_group_name);
                setSelectedGroup(matchedGroup || null);
            }
        }
    }, [facility, reset, hospitalGroups]);



    const handleLockUnlockPricingFacility = (isLocked) => {
        myFacilities.lockUnlockFacilityPricing(isLocked ? 1 : 0, facilityName)
    }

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
                        Edit Facility
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent>

                        <Box sx={{ mb: 6 }}>
                            <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility name</Typography>
                            {/* <CustomTextField fullWidth label="Name" name="name" value={facility?.facilities?.customerInfo?.customer_name} sx={{ mb: 4 }} /> */}
                            <Controller
                                name="name"
                                control={control}
                                rules={{ required: 'Name is required' }}
                                render={({ field, fieldState: { error } }) => (
                                    <CustomTextField
                                        fullWidth
                                        label="Name"
                                        {...field}
                                        error={!!error}
                                        helperText={error?.message}
                                    />
                                )}
                            />

                        </Box>
                        <Box sx={{ mb: 6 }}>
                            <Typography variant='h5' sx={{ mb: 3, fontWeight: 400 }}>Facility Contact</Typography>
                            <Grid container rowSpacing={2} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                                <Grid item xs={12} sm={6} mb={2}>
                                    <CustomTextField
                                        fullWidth
                                        label="Full Name"
                                        name="fullName"
                                        {...register('fullName', { required: 'Full Name is required' })}
                                        error={!!errors.fullName}
                                        helperText={errors.fullName?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} mb={2}>
                                    <CustomTextField
                                        fullWidth
                                        label="Email (Send Invoice To:)"
                                        name="email"
                                        {...register('email', { required: 'Email is required' })}
                                        error={!!errors.email}
                                        helperText={errors.email?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} mb={2}>
                                    <CustomTextField
                                        fullWidth
                                        label="Phone"
                                        name="phone"
                                        {...register('phone', { required: 'Phone is required' })}
                                        error={!!errors.phone}
                                        helperText={errors.phone?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} mb={2}>
                                    <CustomTextField
                                        fullWidth
                                        label="Fax"
                                        name="fax"
                                        {...register('fax')}
                                    // error={!!errors.fax}
                                    // helperText={errors.fax?.message}
                                    />
                                </Grid>
                            </Grid>
                            <Grid item xs={12} sm={6} mb={3} mt={3}>
                                <FormGroup row>
                                    {/* <FormControlLabel
                                        label='Define an alternative email address for emailing the Sales Order Form to'
                                        control={
                                            <Checkbox
                                                checked={Boolean(value)}
                                                onChange={(e) => onChange(e.target.checked)}
                                                {...register('alternative_email_ischecked')}
                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                            />
                                        }
                                    /> */}
                                    <Controller
                                        name="alternative_email_ischecked"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <FormControlLabel
                                                label="Define an alternative email address for emailing the Sales Order Form to"
                                                control={
                                                    <Checkbox
                                                        checked={Boolean(value)}
                                                        onChange={(e) => onChange(e.target.checked)}
                                                        sx={{
                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                        }}
                                                    />
                                                }
                                            />
                                        )}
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
                                        name="facilityRegion"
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
                                    <CustomTextField
                                        fullWidth
                                        label="Name"
                                        name="fname"
                                        {...register('fname', { required: 'Name is required' })}
                                        error={!!errors.fname}
                                        helperText={errors.fname?.message}
                                        InputProps={{ readOnly: true }}
                                    />
                                </Grid>

                                <Grid item xs={12} mb={2}>
                                    <CustomTextField fullWidth label="Street Address" name="streetAddress" {...register('streetAddress', { required: 'Address is required' })} error={!!errors.streetAddress} helperText={errors.streetAddress?.message} />
                                </Grid>

                                <Grid item xs={12} sm={3} mb={2}>
                                    <CustomTextField fullWidth label="City" name="city" {...register('city', { required: 'City is required' })} error={!!errors.city} helperText={errors.city?.message} />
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
                                    <CustomTextField fullWidth label="Zip" name="zip" {...register('zip', { required: 'Zip is required' })} error={!!errors.zip} helperText={errors.zip?.message} />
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
                                    <CustomTextField fullWidth label="Name" name="billToName" {...register('billToName', { required: 'Name is required' })} error={!!errors.billToName} helperText={errors.billToName?.message} />
                                </Grid>

                                <Grid item xs={12} mb={2}>
                                    <CustomTextField fullWidth label="Street Address" name="billToStreetAddress" {...register('billToStreetAddress', { required: 'Address is required' })} error={!!errors.billToStreetAddress} helperText={errors.billToStreetAddress?.message} />
                                </Grid>

                                <Grid item xs={12} sm={3} mb={2}>
                                    <CustomTextField fullWidth label="City" name="billToCity"  {...register('billToCity', { required: 'City is required' })} error={!!errors.billToCity} helperText={errors.billToCity?.message} />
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
                                    <CustomTextField fullWidth label="Zip" name="billToZip" {...register('billToZip', { required: 'Zip is required' })} error={!!errors.billToZip} helperText={errors.billToZip?.message} />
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
                                    <CustomTextField fullWidth label="Name" name="shipToName" {...register('shipToName', { required: 'Name is Required' })} error={!!errors.shipToName} helperText={errors.shipToName?.message} />
                                </Grid>

                                <Grid item xs={12} mb={2}>
                                    <CustomTextField fullWidth label="Street Address" name="shipToStreetAddress" {...register('shipToStreetAddress', { required: 'Address is required' })} error={!!errors.shipToStreetAddress} helperText={errors.shipToStreetAddress?.message} />
                                </Grid>

                                <Grid item xs={12} sm={3} mb={2} >
                                    <CustomTextField fullWidth label="City" name="shipToCity" {...register('shipToCity', { required: 'City is required' })} error={!!errors.shipToCity} helperText={errors.shipToCity?.message} />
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
                                    <CustomTextField fullWidth label="Zip" name="shipToZip" {...register('shipToZip', { required: "Zip is required" })} error={!!errors.shipToZip} helperText={errors.shipToZip?.message} />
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

                        <Typography variant="h5" sx={{ mt: 5, mb: 2 }}>
                            Assign pricing to this facility
                        </Typography>

                        <Typography variant="body2" sx={{ mb: 3 }}>
                            If you are unsure of the pricing, select none for now.
                        </Typography>

                        <Grid container spacing={2}>
                            {/* Pricing Options */}
                            <Grid item xs={12} md={8}>
                                <FormControl component="fieldset">
                                    <Controller
                                        name="pricing_group_name"
                                        control={control}
                                        defaultValue={normalizePricingGroup(facility?.pricing_group_name)}

                                        render={({ field }) => (
                                            <Grid item xs={12}>
                                                <FormControl component="fieldset">
                                                    <RadioGroup {...field}>
                                                        <FormControlLabel
                                                            value="List"
                                                            control={<Radio />}
                                                            label="None - List Pricing"
                                                        />
                                                        <FormControlLabel
                                                            value="Consignment"
                                                            control={<Radio />}
                                                            label="Fusion - Consignment Pricing"
                                                        />
                                                        <FormControlLabel
                                                            value="Contracted"
                                                            control={<Radio />}
                                                            label="Fusion - Contracted Pricing"
                                                        />
                                                        <FormControlLabel
                                                            value="Hospital"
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
                                {selectedPricingGroup === 'Hospital' && (
                                    <Grid item xs={12}>
                                        {/* <Controller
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
                                        /> */}
                                        <Controller
                                            name="hospitalGroup"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (event) => {
                                                    const selectedId = event.target.value;
                                                    const matched = hospitalGroups.find(g => g.id === selectedId);
                                                    field.onChange(selectedId);
                                                    setSelectedGroup(matched || null);
                                                };

                                                return (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="Which group does this facility belong to?"
                                                        SelectProps={{
                                                            MenuProps,
                                                            displayEmpty: true,
                                                            renderValue: (selected) => {
                                                                if (!selected) return '-- Select Group --';
                                                                const match = hospitalGroups.find(g => g.id === selected);
                                                                return match?.group_name || '-- Select Group --';
                                                            }
                                                        }}
                                                        value={field.value || ''}
                                                        onChange={handleChange}
                                                        sx={{ mb: 6 }}
                                                    >
                                                        <MenuItem value="">-- Select Facility --</MenuItem>
                                                        {hospitalGroups.map(group => (
                                                            <MenuItem key={group.id} value={group.id}>
                                                                {group.group_name}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                );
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

                            {hasAccess &&
                                <Box style={{ paddingLeft: 15 }}>
                                    {/* <FormControlLabel
                                    control={<Checkbox />}
                                    label="Lock pricing for this facility"
                                />
                                <Tooltip title="This will prevent reps from being able to edit pricing. The pricing of all parts will be locked to the assignment above. This will only lock the pricing for this facility.">
                                    <IconButton size="small">
                                        <Icon icon="mdi:information" />
                                    </IconButton>
                                </Tooltip> */}
                                    {/* <Controller
                                        name="is_price_locked"
                                        control={control}
                                        defaultValue={facility?.is_price_locked || false}
                                        render={({ field }) => (
                                            <Box display="flex" alignItems="center">
                                                <FormControlLabel
                                                    control={<Checkbox {...field} checked={field.value} />}
                                                    label="Lock pricing for this facility"
                                                />
                                                <Tooltip title="This will prevent reps from being able to edit pricing. The pricing of all parts will be locked to the assignment above. This will only lock the pricing for this facility.">
                                                    <IconButton size="small">
                                                        <Icon icon="mdi:information" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        )}
                                    /> */}
                                    <Controller
                                        name="is_price_locked"
                                        control={control}
                                        defaultValue={facility?.is_price_locked || false}
                                        render={({ field }) => (
                                            <Box display="flex" alignItems="center">
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            {...field}
                                                            checked={field.value}
                                                            onChange={(e) => {
                                                                const newValue = e.target.checked
                                                                field.onChange(newValue)
                                                                handleLockUnlockPricingFacility(newValue)
                                                            }}
                                                        />
                                                    }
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
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    <strong>Note:</strong> Our accounts team will receive a request, and they will check and update the facility details.
                                    As the process would take some time, kindly be patient.
                                </Typography>
                            </Grid>
                        </Grid>


                    </DialogContent>
                    <DialogActions >
                        <Button type='submit' variant='contained'>Save</Button>
                    </DialogActions >
                </form>
            </Dialog>
        </div >
    )
}

export default EditFacility
