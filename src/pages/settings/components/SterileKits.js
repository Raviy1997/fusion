// ** React Imports
import { useEffect, useRef, useState } from 'react'

// ** MUI Imports
import { styled } from '@mui/material/styles'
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

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Link from 'next/link'
import { useSpinner } from 'src/context/SpinnerContext'
import toast from 'react-hot-toast'
import { useSterileKits } from 'src/hooks/settings/sterileKits'

const SterileKits = () => {
    const sterilekit = useSterileKits()
    const { setLoading } = useSpinner()
    const fileInputRef = useRef(null)
    const isLoading = sterilekit.loading;
    const [sterileKits, setSterileKitsFile] = useState(null)

    useEffect(() => {
        sterilekit.fetchSterileKit()
    }, [])

    useEffect(() => {
        setSterileKitsFile(sterilekit?.sterileKitsFile?.sterile_kit_rules_latest_file)
    }, [sterilekit?.sterileKitsFile?.sterile_kit_rules_latest_file])


    const onSubmitUploadFile = async (data) => {

        const response = await sterilekit.updateSterileKitsFile(data)
        if (response?.messageCode === 200 && response?.messageType === "success") {
            setSterileKitsFile(response?.data?.sterile_kit_rules_latest_file)
            reset()
            if (fileInputRef.current) {
                fileInputRef.current.value = null
            }
        }
    }


    // useEffect(() => {
    //     setLoading(sterilekit.loading)
    // }, [sterilekit.loading, setLoading])


    const sterileKitsSchema = yup.object().shape({
        file: yup
            .mixed()
            .required('File is required')
            .test('fileType', 'Only .xlsx files are accepted', value =>
                value && value.name?.endsWith('.xlsx')
            )
    })


    const {
        control: pricingControl,
        handleSubmit: handleSubmit,
        formState: { errors: errors },
        reset: reset
    } = useForm({
        resolver: yupResolver(sterileKitsSchema),
        defaultValues: {
            file: null
        }
    })

    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Sterile Kits
                        </Typography>
                        {isLoading ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minHeight: 200
                                }}
                            >
                                <CircularProgress
                                    size={40}
                                    thickness={4}
                                    sx={{ color: '#fdb615' }}
                                />
                            </Box>
                        ) : (
                            <form onSubmit={handleSubmit(onSubmitUploadFile)}>
                                <Grid container>
                                    <Grid item sm={8} xs={12} md={6}>
                                        <Controller
                                            name="file"
                                            control={pricingControl}
                                            rules={{
                                                required: 'Please select a valid .xlsx file'
                                            }}
                                            render={({ field: { onChange, ref } }) => (
                                                <TextField
                                                    sx={{ mt: 0, mb: 0 }}
                                                    fullWidth
                                                    className="custom-file-label"
                                                    type="file"
                                                    error={!!errors.file}
                                                    helperText={errors.file?.message}
                                                    InputLabelProps={{
                                                        shrink: true,
                                                    }}
                                                    inputProps={{
                                                        accept: '.xlsx'
                                                    }}
                                                    inputRef={fileInputRef}
                                                    onChange={e => {
                                                        const file = e.target.files[0]
                                                        onChange(file)
                                                    }}
                                                    variant="outlined"
                                                    margin="normal"
                                                    rules={{
                                                        required: 'Please select a valid .xlsx file'
                                                    }}
                                                />
                                            )}
                                        />
                                        {sterileKits &&
                                            <Box className="capCodes Download" sx={{ display: 'flex', gap: '2px', alignItem: 'center', mb: 5 }}>
                                                <Icon icon='mdi:file-excel-outline' width={20} height={20} />
                                                <Link href={sterileKits} target="_blank" download=""> Download Current Spreadsheet</Link>
                                            </Box>
                                        }
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            color="warning"
                                            sx={{ mt: 2 }}
                                        >
                                            Save
                                        </Button>
                                    </Grid>
                                </Grid>
                            </form>
                        )}
                    </Box>
                </CardContent >
            </Card >

        </div>
    )
}

export default SterileKits