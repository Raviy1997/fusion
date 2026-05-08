import { useEffect, useMemo, useRef, useState } from 'react'
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Menu,
    CircularProgress
} from '@mui/material'
import { useSpinner } from 'src/context/SpinnerContext'
import { Controller, useForm } from 'react-hook-form'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useCycleCount } from 'src/hooks/settings/cycleCount'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'


const CycleCount = () => {
    const cycleCount = useCycleCount()

    const loader = cycleCount.loading
    const isSaving = cycleCount.saving

    useEffect(() => {
        cycleCount.fetchFrozenDistributors()
    }, [])

    const distributors = useMemo(() => {
        return (cycleCount?.frozenDistributors?.distributors || [])
            .slice()
            .sort((a, b) =>
                (a.location_group_name || '').localeCompare(b.location_group_name || '')
            );
    }, [cycleCount?.frozenDistributors?.distributors]);

    const frozenDistributors = useMemo(() => {
        return cycleCount?.frozenDistributors?.frozen_distributors || [];
    }, [cycleCount?.frozenDistributors?.frozen_distributors]);

    const {
        control,
        handleSubmit,
        reset,
        formState: { isDirty, errors }
    } = useForm({
        defaultValues: {}
    })

    useEffect(() => {
        if (!distributors.length || !frozenDistributors.length) return;

        const selected = distributors.filter(distributor =>
            frozenDistributors.some(frozen =>
                frozen.location_group_id === distributor.location_group_id
            )
        );

        reset({ distributor: selected });
    }, [frozenDistributors, distributors, reset]);

    const onSubmit = (data) => {
        const payload = data.distributor.map(d => d.location_group_id).join(';')
        cycleCount.saveFrozenDistributors(payload)
    }

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box onSubmit={handleSubmit(onSubmit)} component='form'>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Cycle Count
                        </Typography>
                        {loader ? (
                            <Grid container justifyContent="center" alignItems="center" sx={{ minHeight: 200 }}>
                                <CircularProgress
                                    size={40}
                                    thickness={4}
                                    sx={{ color: '#fdb615' }}
                                />
                            </Grid>
                        ) : (
                            <Grid container spacing={1}>
                                <Grid item xs={12} sm={12} md={12} lg={12}>
                                    <Controller
                                        name="distributor"
                                        control={control}
                                        render={({ field }) => {
                                            const handleChange = (event, value) => {
                                                field.onChange(value)
                                            }

                                            const value = field.value || [];

                                            return (
                                                <CustomAutocomplete
                                                    multiple
                                                    options={distributors}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 4 }}
                                                    getOptionLabel={(option) => option?.location_group_name || ''}
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option.location_group_id === value.location_group_id}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label="Frozen Distributors"
                                                            error={!!errors.distributor}
                                                            helperText={errors.distributor?.message}
                                                        />
                                                    )}
                                                />
                                            );
                                        }}
                                    />
                                    <Button
                                        type="submit"
                                        variant='contained'
                                        color='warning'
                                        disabled={isSaving || !isDirty}
                                    >
                                        {isSaving ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Save'}
                                    </Button>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </>
    )
}

export default CycleCount