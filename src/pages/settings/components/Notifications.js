// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography,
    Checkbox,
    FormGroup,
    FormControlLabel,
    CircularProgress,
} from '@mui/material'
import { notification } from 'src/hooks/settings/notification'
import { useSpinner } from 'src/context/SpinnerContext'


const Notifications = () => {
    const emailNotification = notification()
    const { setLoading } = useSpinner()
    const data = emailNotification?.notification
    const isLoading = emailNotification.loading;
    const [isChecked, setIsChecked] = useState(false)

    const handleCheckboxChange = async (event) => {
        const checked = event.target.checked

        const payload = {
            is_active: checked ? '1' : '0'
        }

        const res = await emailNotification.saveNotification(payload)
        if (res.messageCode === 200) {
            if (typeof res.data?.notificationStatus !== 'undefined') {
                setIsChecked(res.data.notificationStatus === 1)
            } else {
                setIsChecked(checked)
            }
        } else {
            setIsChecked(!checked)
        }

    }

    useEffect(() => {
        emailNotification.fetchNotification()
    }, [])

    // useEffect(() => {
    //     setLoading(emailNotification.loading)
    // }, [emailNotification.loading, setLoading])


    useEffect(() => {
        if (data && typeof data.notificationStatus !== 'undefined') {
            setIsChecked(data.notificationStatus === 1)
        }
    }, [data])



    return (
        <div>
            <Box sx={{ width: 'auto' }}>

                <Card sx={{ padding: 0, boxShadow: 3, borderRadius: 2, width: '100%' }}>

                    <CardContent>
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            TrayMinder Email Notifications
                        </Typography>
                        {isLoading ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    height: '150px'
                                }}
                            >
                                <CircularProgress
                                    size={40}
                                    thickness={4}
                                    sx={{ color: '#fdb615' }}
                                />
                            </Box>
                        ) : (
                            <Grid container spacing={3}>
                                <Grid item xs={6}>
                                    <FormGroup row>
                                        <FormControlLabel
                                            label='Enable/Disable Email Notifications'
                                            control={
                                                <Checkbox
                                                    name='emailNotifications'
                                                    checked={isChecked}
                                                    onChange={handleCheckboxChange}
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                />
                                            }
                                        />
                                    </FormGroup>
                                </Grid>

                                <Grid item xs={6}>

                                </Grid>
                            </Grid>
                        )}
                    </CardContent>
                </Card>
            </Box>
        </div>
    )
}

export default Notifications
