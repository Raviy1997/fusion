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
    Menu
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
// ** Iconify Import
import { Icon } from '@iconify/react'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Link from 'next/link'
import { useCapCodes } from 'src/hooks/settings/capCodes'
import { useSpinner } from 'src/context/SpinnerContext'
import toast from 'react-hot-toast'

const CapCodes = () => {
    const capCodes = useCapCodes()
    const { setLoading } = useSpinner()
    const fileInputRef = useRef(null)

    const [selectedFile, setSelectedFile] = useState(null)
    const [capCodesFile, setcapCodesFile] = useState(null)

    useEffect(() => {
        capCodes.fetchCapCodes()
    }, [])

    useEffect(() => {
        setcapCodesFile(capCodes?.capCodeFile?.cap_code_latest_file)
    }, [capCodes?.capCodeFile?.cap_code_latest_file])


    const onSubmitUploadPricingRule = async (data) => {

        const response = await capCodes.updateCapCodes(data)
        if (response?.messageCode === 200 && response?.messageType === "success") {
            setcapCodesFile(response?.data?.cap_code_latest_file)
            pricingReset()
            if (fileInputRef.current) {
                fileInputRef.current.value = null
            }
            setSelectedFile(null)
        }
    }


    useEffect(() => {
        setLoading(capCodes.loading)
    }, [capCodes.loading, setLoading])




    const pricingRuleSchema = yup.object().shape({
        file: yup
            .mixed()
            .required('File is required')
            .test('fileType', 'Only .xlsx files are accepted', value =>
                value && value.name?.endsWith('.xlsx')
            )
    })
    const {
        control: pricingControl,
        handleSubmit: handlePricingSubmit,
        formState: { errors: pricingErrors },
        reset: pricingReset
    } = useForm({
        resolver: yupResolver(pricingRuleSchema),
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
                            CAP Codes
                        </Typography>

                        <form onSubmit={handlePricingSubmit(onSubmitUploadPricingRule)}>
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
                                                error={!!pricingErrors.file}
                                                helperText={pricingErrors.file?.message}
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
                                                    setSelectedFile(file)
                                                }}
                                                variant="outlined"
                                                margin="normal"
                                                rules={{
                                                    required: 'Please select a valid .xlsx file'
                                                }}
                                            />
                                        )}
                                    />
                                    {capCodesFile &&
                                        <Box className="capCodes Download" sx={{ display: 'flex', gap: '2px', alignItem: 'center', mb: 5 }}>
                                            <Icon icon='mdi:file-excel-outline' width={20} height={20} />
                                            <Link href={capCodesFile} target="_blank" download=""> Download Current Spreadsheet</Link>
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
                    </Box>
                </CardContent >
            </Card >

        </div>
    )
}

export default CapCodes