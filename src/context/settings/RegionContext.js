// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    trayMinders: [],
    fetchRegions: () => Promise.resolve(),
    addRegion: () => Promise.resolve(),
    updateRegion: () => Promise.resolve(),
    deleteRegion: () => Promise.resolve(),
    validateRegionLocationGroup: () => Promise.resolve(),
    setLoading: () => { }
}

const RegionContext = createContext(defaultProvider)

const RegionProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchRegions = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getRegion,
                method: 'GET',
                token
            })
            setTrayMinders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const addRegion = async (payload) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('region_name', payload.region_name);
        formBody.append('tp_link', payload.tp_link);
        formBody.append(
            'distributor_lg_name_lg_id',
            JSON.stringify(payload.distributor_lg_name_lg_id)
        );
        formBody.append('branch_name', payload.branch_name);
        try {
            const response = await apiRequest({
                url: settingsConfig.addRegion,
                method: 'POST',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(`${response?.message}\nBranch names must be changed directly in TalentLMS.`);
                fetchRegions()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error adding region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const updateRegion = async (payload) => {
        setLoading(true)
        const formattedPayload = {
            ...payload,
            distributor_lg_name_lg_id: payload.distributor_lg_name_lg_id.map(item => ({
                LocationGroupID: item.LocationGroupID,
                LocationGroupName: item.LocationGroupName
            }))
        }
        const formBody = new URLSearchParams()
        formBody.append('region_id', formattedPayload.region_id)
        formBody.append('region_name', formattedPayload.region_name)
        formBody.append('tp_link', formattedPayload.tp_link)
        formBody.append(
            'distributor_lg_name_lg_id',
            JSON.stringify(formattedPayload.distributor_lg_name_lg_id)
        )
        formBody.append('branch_name', payload.branch_name);

        try {
            const response = await apiRequest({
                url: settingsConfig.updateRegion,
                method: 'PUT',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setLoading(false)
                toast.success(response?.message)
                fetchRegions()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error adding region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteRegion = async (regionID) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('regionID', regionID);


        try {
            const response = await apiRequest({
                url: settingsConfig.deleteRegion,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchRegions()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const validateRegionLocationGroup = async (locationGroupId, regionID) => {
        setLoading(true);

        try {
            const response = await apiRequest({
                url: `${settingsConfig.validateRegionLocationGroup}?dist_id=${locationGroupId}&region_id=${regionID}`,
                method: 'GET',
                token
            });

            // toast.success(response?.message);
            // fetchRegions();
            return response;
        } catch (error) {
            console.error('Error validating region:', error);
            toast.error(error?.response?.data?.message || 'Validation failed');
        } finally {
            setLoading(false);
        }
    };


    const values = {
        loading,
        trayMinders,
        fetchRegions,
        addRegion,
        updateRegion,
        deleteRegion,
        validateRegionLocationGroup,
        setLoading
    }

    return <RegionContext.Provider value={values}>{children}</RegionContext.Provider>
}

export { RegionContext, RegionProvider }
