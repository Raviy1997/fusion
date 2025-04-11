import { useEffect, useRef, useState } from 'react'

// ** MUI Imports
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
} from '@mui/material'


import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import { royaltyReport } from 'src/hooks/settings/royaltyReport'

const royaltyReportSchema = yup.object().shape({
    file: yup
        .mixed()
        .required('File is required')
        .test('fileType', 'Only .xlsx files are accepted', value =>
            value && value.name?.endsWith('.xlsx')
        )
})

const RoyaltyReports = () => {

    const report = royaltyReport()
    console.log(report)
    const { setLoading } = useSpinner()

    const {
        control,
        handleSubmit,
        formState: { errors: pricingErrors },
        reset
    } = useForm({
        resolver: yupResolver(royaltyReportSchema),
        defaultValues: {
            file: null
        }
    })


    const fileInputRef = useRef(null)

    const onSubmitUploadroyaltyReport = async (data) => {
        console.log(data)
        console.log('Upload File Data:', data)

        const response = await report.uploadRoyaltyReport(data)
        if (response.messageCode === 200) {
            reset()
            if (fileInputRef.current) {
                fileInputRef.current.value = null
            }
            console.log('File uploaded successfully')
        }
    }

    useEffect(() => {
        setLoading(report.loading)
    }, [report.loading, setLoading])


    return (
        <div>
            <Box sx={{ flex: 1, p: 3 }}>
                <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2 }}>
                    <CardContent>
                        <Typography className="text-orange" variant='h4' sx={{ color: '#fdb615', }}>
                            Royalty Report
                        </Typography>

                        <form onSubmit={handleSubmit(onSubmitUploadroyaltyReport)}>
                            <Grid container>
                                <Grid item xs={6}>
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
                                                error={!!pricingErrors.file}
                                                helperText={pricingErrors.file?.message || 'Upload Current XLSX File'}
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
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="warning"
                                        sx={{ mt: 2 }}
                                    >
                                        Save
                                    </Button>
                                </Grid>

                                <Grid item xs={12}>

                                </Grid>
                            </Grid>
                        </form>
                    </CardContent>
                </Card>
            </Box>
        </div >
    )
}

export default RoyaltyReports
