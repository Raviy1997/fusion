// ** React Imports
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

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
    createFilterOptions,
} from '@mui/material'

import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { top100Films } from 'src/@fake-db/autocomplete'
import CustomTextField from 'src/@core/components/mui/text-field'
import Link from 'next/link'
import { useSms } from 'src/hooks/settings/sms'

import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";
import { format, isToday } from 'date-fns';



const schema = yup.object().shape({
    toRoles: yup.array().of(
        yup.object({
            roleName: yup.string().required(),
            roleID: yup.number().required(),
        })
    ).min(1, 'Select at least one role'),

    inRegions: yup.array().of(
        yup.object({
            regionName: yup.string().required(),
            regionID: yup.number().required(),
        })
    ).min(1, 'Select at least one region'),

    // includeIndividuals: yup.array().of(
    //     yup.object().shape({
    //         salesPeopleID: yup.mixed().required(),
    //         salesPeopleName: yup.string().required()
    //     })
    // ).min(1, 'Please select at least one individual'),

    includeIndividuals: yup.array().of(
        yup.object().shape({
            salesPeopleID: yup.mixed().required(),
            salesPeopleName: yup.string().required()
        })
    )
        .test(
            'require-if-individual-only',
            'Please select at least one individual',
            function (value) {
                const { toRoles } = this.parent; // get the parent form values
                const isIndividualOnlySelected = toRoles?.some(role => role.roleName === 'Individuals Only');
                if (isIndividualOnlySelected) {
                    return Array.isArray(value) && value.length > 0;
                }
                return true; // not required otherwise
            }
        ),

    messageBody: yup.string().required('Message body is required'),

    scheduleOption: yup.string()
        .oneOf(['sendNow', 'scheduleForLater'])
        .required('Please select at least one schedule option'),

    sms_schedule_date: yup
        .mixed()
        .when('scheduleOption', ([scheduleOption], schema) => {
            if (scheduleOption === 'scheduleForLater') {
                return yup.date()
                    .typeError('Please select a valid date and time')
                    .required('Schedule date and time is required');
            }
            return yup.mixed().nullable();
        }),
});



const Sms = () => {
    const smsData = useSms()
    const fileInputRef = useRef()

    const visibilityRoleData = smsData?.sms?.data?.visibilityRole || []
    const includeIndividualsData = smsData?.sms?.data?.individualList || []
    const regionData = smsData?.sms?.data?.regionList || []
    const [time, setTime] = useState()

    const { setLoading } = useSpinner()

    useEffect(() => {
        smsData.fetchSMSData()
    }, [])

    useEffect(() => {
        setLoading(smsData.loading);
    }, [smsData.loading, setLoading]);


    const defaultOption = {
        roleID: "0",
        roleName: "All Roles, select one from the list",
        isDefault: true,
    };

    const defaultRegionOption = {
        regionID: "0",
        regionName: "All Regions, or select one from the list",
        isDefault: true,
    };

    const updatedVisibilityRole = [defaultOption, ...visibilityRoleData];
    const updatedRegion = [defaultRegionOption, ...regionData];

    const initialRegions =
        regionData.length === 1 ? [regionData[0]] : updatedRegion;

    const {
        control,
        handleSubmit,
        register,
        setValue,
        watch,
        formState: { errors },
        reset,
        trigger,
        clearErrors

    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            toRoles: [defaultOption],
            // inRegions: initialRegions,
            includeIndividuals: [],
            messageBody: '',
            scheduleOption: 'sendNow',
            sms_schedule_date: null,
            media: null
        }
    })

    useEffect(() => {
        if (regionData.length === 1) {
            setValue('inRegions', [initialRegions[0]]);
        } else {
            setValue('inRegions', [initialRegions[0]]);
        }
    }, [initialRegions])

    const onSubmit = async (data) => {
        let selectedRoles = data.toRoles;
        const isOnlyDefaultSelected = selectedRoles.length === 1 && selectedRoles[0]?.roleID === 0;

        if (isOnlyDefaultSelected) {
            selectedRoles = visibilityRoleData;
        }

        let selectedRegions = data.inRegions;
        const isOnlyDefaultRegionSelected = selectedRegions.length === 1 && selectedRegions[0]?.regionID === 0;

        if (isOnlyDefaultRegionSelected) {
            selectedRegions = regionData;
        }

        let formattedScheduleDate = data.sms_schedule_date;
        if (formattedScheduleDate) {
            formattedScheduleDate = format(new Date(formattedScheduleDate), "yyyy-MM-dd'T'HH:mm");
        }

        const updatedData = {
            ...data,
            toRoles: selectedRoles,
            inRegions: selectedRegions,
            sms_schedule_date: formattedScheduleDate,

        };


        const res = await smsData.sendSMS(updatedData);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            reset()
            setValue('media', null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };


    const scheduleOption = watch('scheduleOption')

    const toRolesValue = watch('toRoles') || [];
    const isIndividualOnlySelected = toRolesValue.some(role => role.roleName === 'Individuals Only');


    useEffect(() => {
        const isIndividualOnlySelected = toRolesValue?.some(role => role.roleName === 'Individuals Only');

        if (!isIndividualOnlySelected) {
            setValue('includeIndividuals', []);
            clearErrors('includeIndividuals');
        } else {
            trigger('includeIndividuals');
        }
    }, [toRolesValue, setValue, trigger, clearErrors]);


    return (
        <Box sx={{ flex: 1, p: 3 }}>
            <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2, width: 'auto' }}>

                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Message Details
                        </Typography>
                        <Link href="https://spa.eztexting.com/dashboard" passHref legacyBehavior>
                            <a target="_blank" rel="noopener noreferrer">
                                <Button variant="outlined" sx={{ borderColor: '#000', color: '#000' }}>
                                    Login to EZ Texting
                                </Button>
                            </a>
                        </Link>
                    </Box>

                    <Grid container spacing={5}>
                        <Grid item xs={12} sm={12} md={8} >
                            <form onSubmit={handleSubmit(onSubmit, (error) => {
                            })} noValidate>
                                <Box>
                                    {/* <Controller
                                        name="toRoles"
                                        control={control}
                                        render={({ field }) => {
                                            const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            const value = field.value || [];

                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={updatedVisibilityRole}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 4 }}
                                                    getOptionLabel={(option) => option?.roleName || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="To Role(s)"
                                                            error={!!errors.toRoles}
                                                            helperText={errors.toRoles?.message}
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    /> */}
                                    <Controller
                                        name="toRoles"
                                        control={control}
                                        render={({ field }) => {
                                            const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);
                                            const individualOnlyOption = updatedVisibilityRole.find(opt => opt.roleName === 'Individuals Only');

                                            // const handleChange = (_, newValue = []) => {
                                            //     const justSelected = newValue.at(-1);
                                            //     const currentValue = field.value || [];

                                            //     if (justSelected?.isDefault) {
                                            //         field.onChange([defaultOption]);
                                            //         return;
                                            //     }

                                            //     if (currentValue.some(v => v.roleName === 'Individuals Only')) {
                                            //         if (justSelected?.isDefault) {
                                            //             field.onChange([defaultOption]);
                                            //         }
                                            //         else {
                                            //             field.onChange([individualOnlyOption]);
                                            //         }
                                            //         return;
                                            //     }

                                            //     if (justSelected?.roleName === 'Individuals Only') {
                                            //         field.onChange([individualOnlyOption]);
                                            //         return;
                                            //     }

                                            //     const filtered = newValue.filter(opt => !opt?.isDefault);
                                            //     field.onChange(filtered);
                                            // };

                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);
                                                const currentValue = field.value || [];

                                                const removedIndividuals = currentValue.some(v => v.roleName === 'Individuals Only') &&
                                                    !newValue.some(v => v.roleName === 'Individuals Only');

                                                if (removedIndividuals) {
                                                    if (defaultOption) {
                                                        field.onChange([defaultOption]);
                                                    } else {
                                                        field.onChange(newValue);
                                                    }
                                                    return;
                                                }

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                if (justSelected?.roleName === 'Individuals Only') {
                                                    field.onChange([individualOnlyOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={updatedVisibilityRole}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 4 }}
                                                    getOptionLabel={(option) => option?.roleName || option.label || ''}
                                                    value={field.value || []}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="To Role(s)"
                                                            error={!!errors.toRoles}
                                                            helperText={errors.toRoles?.message}
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    />


                                    <Controller
                                        name="inRegions"
                                        control={control}
                                        render={({ field }) => {
                                            const defaultOption = updatedRegion.find(opt => opt?.isDefault);

                                            const handleChange = (_, newValue = []) => {
                                                const justSelected = newValue.at(-1);

                                                if (justSelected?.isDefault) {
                                                    field.onChange([defaultOption]);
                                                    return;
                                                }

                                                const filtered = newValue.filter(opt => !opt?.isDefault);
                                                field.onChange(filtered);
                                            };

                                            const value = field.value || [];
                                            const isDisabled = regionData.length === 1 || isIndividualOnlySelected;
                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={updatedRegion}
                                                    filterSelectedOptions={false}
                                                    sx={{
                                                        width: '100%', mb: 4,
                                                        '& .MuiInputBase-root.Mui-disabled': {
                                                            backgroundColor: '#F5F6F4 !important',
                                                        },
                                                    }}
                                                    getOptionLabel={(option) => option?.regionName || option.label || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.regionID === value.regionID}
                                                    disabled={isDisabled}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="In Region(s)"
                                                            error={!!errors.inRegions}
                                                            helperText={errors.inRegions?.message}
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    />

                                    <Controller
                                        name="includeIndividuals"
                                        control={control}
                                        render={({ field }) => {
                                            const value = Array.isArray(field.value) ? field.value : [];

                                            const handleChange = (_, newValue = []) => {
                                                field.onChange(
                                                    Array.isArray(newValue)
                                                        ? newValue.filter(opt => !opt?.isDefault)
                                                        : []
                                                );
                                            };

                                            const uniqueIndividuals = useMemo(() => {
                                                const seen = new Set();
                                                return includeIndividualsData.filter(opt => {
                                                    if (!opt?.salesPeopleID || seen.has(opt.salesPeopleID)) return false;
                                                    seen.add(opt.salesPeopleID);
                                                    return true;
                                                });
                                            }, [includeIndividualsData]);

                                            const [inputValue, setInputValue] = useState("");

                                            const filteredIndividuals = useMemo(() => {
                                                if (!inputValue.trim()) return uniqueIndividuals;
                                                const normalized = inputValue.toLowerCase();
                                                return uniqueIndividuals.filter(opt =>
                                                    (opt.salesPeopleName || "").toLowerCase().includes(normalized)
                                                );
                                            }, [uniqueIndividuals, inputValue]);

                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={filteredIndividuals}
                                                    value={value}
                                                    onChange={handleChange}
                                                    inputValue={inputValue}
                                                    onInputChange={(_, newInput) => setInputValue(newInput)}
                                                    filterSelectedOptions
                                                    getOptionLabel={option => option.salesPeopleName || ""}
                                                    isOptionEqualToValue={(option, val) =>
                                                        option.salesPeopleID === val.salesPeopleID
                                                    }
                                                    sx={{ width: "100%", mb: 4 }}
                                                    renderInput={params => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Include Individual(s)"
                                                            error={!!errors.includeIndividuals}
                                                            helperText={errors.includeIndividuals?.message}
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    />

                                    <Controller
                                        name="messageBody"
                                        control={control}
                                        render={({ field }) => (
                                            <>
                                                <FormLabel component="legend">Message Body</FormLabel>
                                                <CustomTextField
                                                    {...field}
                                                    fullWidth
                                                    multiline
                                                    rows={4}
                                                    sx={{ mb: 4 }}
                                                    error={!!errors.messageBody}
                                                    helperText={errors.messageBody?.message}
                                                />
                                            </>
                                        )}
                                    />

                                    <FormLabel component="legend">Upload Media Here</FormLabel>
                                    <Controller
                                        name="media"
                                        control={control}
                                        defaultValue={null}
                                        render={({ field }) => (
                                            <TextField
                                                type="file"
                                                inputRef={fileInputRef}
                                                fullWidth
                                                className="custom-file-label"

                                                onChange={(e) => field.onChange(e.target.files[0])}
                                                // helperText={errors.media?.message}
                                                // error={!!errors.media}
                                                InputLabelProps={{ shrink: true }}
                                                variant="outlined"
                                                sx={{ mb: 2 }}
                                            />
                                        )}
                                    />


                                    <Controller
                                        name="scheduleOption"
                                        control={control}
                                        render={({ field }) => (
                                            <FormControl>
                                                <FormLabel component="legend">Schedule</FormLabel>
                                                <RadioGroup row {...field}>
                                                    <Box className="cus-radiobtn" sx={{ display: 'flex', flexDirection: 'column' }}>
                                                        <FormControlLabel
                                                            value="sendNow"
                                                            control={<Radio />}
                                                            label="Send Now"
                                                            sx={{
                                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                '& svg': { height: 20, width: 20 }
                                                            }}
                                                        />
                                                        <FormControlLabel
                                                            value="scheduleForLater"
                                                            control={<Radio />}
                                                            label="Schedule For Later"
                                                            sx={{
                                                                '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                                '& svg': { height: 20, width: 20 }
                                                            }}
                                                        />
                                                    </Box>
                                                </RadioGroup>
                                                {errors.scheduleOption && (
                                                    <p style={{ color: 'red', fontSize: '0.75rem' }}>
                                                        {errors.scheduleOption.message}
                                                    </p>
                                                )}
                                            </FormControl>
                                        )}
                                    />
                                    {scheduleOption === 'scheduleForLater' && (
                                        <>
                                            <Controller
                                                name="sms_schedule_date"
                                                control={control}
                                                defaultValue=""
                                                render={({ field }) => {
                                                    const selectedDate = field.value ? new Date(field.value) : null;
                                                    const now = new Date();

                                                    return (
                                                        <DatePicker
                                                            selected={selectedDate}
                                                            onChange={(date) => {
                                                                const formattedDate = format(date, "yyyy-MM-dd'T'HH:mm");
                                                                field.onChange(formattedDate);
                                                            }}
                                                            showTimeSelect
                                                            timeIntervals={5}
                                                            minDate={now}
                                                            minTime={
                                                                selectedDate && isToday(selectedDate)
                                                                    ? now
                                                                    : new Date().setHours(0, 0)
                                                            }
                                                            maxTime={new Date().setHours(23, 55)}
                                                            dateFormat="yyyy-MM-dd'T'HH:mm"
                                                            placeholderText="Select date and time"
                                                        />
                                                    );
                                                }}
                                            />
                                            {errors.sms_schedule_date && (
                                                <p style={{ color: 'red', fontSize: '0.75rem', marginTop: '4px' }}>
                                                    {errors.sms_schedule_date.message}
                                                </p>
                                            )}
                                        </>

                                    )}
                                </Box>
                                <Button variant="contained" color="warning" sx={{ mt: 4 }} type="submit">
                                    Send Message
                                </Button>
                            </form>


                            {/* <Box>

                                <Controller
                                    name="toRoles"
                                    control={control}
                                    render={({ field }) => {
                                        const defaultOption = updatedVisibilityRole.find(opt => opt?.isDefault);

                                        const handleChange = (_, newValue = []) => {
                                            const justSelected = newValue.at(-1);

                                            if (justSelected?.isDefault) {
                                                field.onChange([defaultOption]);
                                                return;
                                            }

                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={updatedVisibilityRole}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.roleName || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.roleID === value.roleID}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="To Role(s)"
                                                        error={!!documentErrors.toRoles}
                                                        helperText={documentErrors.toRoles?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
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


                                <Controller
                                    name="includeIndividuals"
                                    control={control}
                                    render={({ field }) => {

                                        const handleChange = (_, newValue = []) => {
                                            const filtered = newValue.filter(opt => !opt?.isDefault);
                                            field.onChange(filtered);
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={includeIndividuals}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option?.salesPeopleName || option.label || ''}
                                                value={value}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) => option.salesPeopleID === value.salesPeopleID}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label="Include Individual(s)"
                                                        error={!!documentErrors.includeIndividuals}
                                                        helperText={documentErrors.includeIndividuals?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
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
                                    className="custom-file-label"
                                    fullWidth
                                    type="file"
                                    helperText=""
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    variant="outlined"
                                    sx={{ mb: 2 }}
                                />
                                <FormControl>
                                    <FormLabel component='legend'>Schedule
                                    </FormLabel>
                                    <RadioGroup row defaultValue='female' aria-label='gender' name='customized-radios'>
                                        <Box className="cus-radiobtn" sx={{ display: 'flex', flexDirection: 'column', }}>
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
                            <Button variant="contained" color="warning" sx={{ mt: 4 }}>
                                Send Message
                            </Button> */}
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Box>
    )
}

export default Sms
