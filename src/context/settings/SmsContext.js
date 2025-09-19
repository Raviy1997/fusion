// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    sms: {},
    fetchSMSData: () => Promise.resolve(),
    sendSMS: () => Promise.resolve(),
    setLoading: () => { }
}

const SmsContext = createContext(defaultProvider)

const SmsProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [sms, setSms] = useState(false)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchSMSData = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.fetchSms,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSms(response)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching SMS data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch SMS data')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const sendSMS = async (data) => {
        setLoading(true)

        try {
            const formData = new FormData()
            formData.append('user_roles_info', JSON.stringify(data.toRoles.map(role => role.roleID)))
            formData.append('user_region_info', JSON.stringify(data.inRegions))
            formData.append('individualList', JSON.stringify(data.includeIndividuals))
            // formData.append('individualList', JSON.stringify([]))
            formData.append('sms_message_body', data.messageBody)
            if (data.media) {
                formData.append('sms_media_file', data.media)
            }
            formData.append('sms_schedule', data.scheduleOption === 'scheduleForLater' ? '1' : '0')
            if (data.scheduleOption === 'scheduleForLater' && data.sms_schedule_date) {
                formData.append('sms_shedule_date', data.sms_schedule_date)
            }

            const response = await apiRequest({
                url: settingsConfig.sendSms,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'SMS sent successfully')
                return response
            }
            else {
                toast.error(response?.message || 'Failed to send SMS')
            }
        } catch (error) {
            console.error('Error sending SMS:', error)
            toast.error(error.response?.data?.message || 'Failed to send SMS')
            throw error
        } finally {
            setLoading(false)
        }
    }



    const values = {
        loading,
        sms,
        fetchSMSData,
        sendSMS,
        setLoading
    }

    return <SmsContext.Provider value={values}>{children}</SmsContext.Provider>
}

export { SmsContext, SmsProvider }
