// ** React Imports
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
// ** MUI Imports
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import { styled } from '@mui/material/styles'
import MuiTabList from '@mui/lab/TabList'
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Tab,
} from '@mui/material'

// ** Iconify Import
import { Icon } from '@iconify/react'
import Trayminder from './components/Trayminder'
import UserRoles from './components/UserRoles'
import Head from 'next/head'
import Forms from './components/Forms'
import ResourceCenter from './components/ResourceCenter'
import Regions from './components/Regions'
import Users from './components/Users'
import PricingRule from './components/PricingRule'
import Sms from './components/Sms'
import Announcement from './components/Announcement'
import FusionAddress from './components/FusionAddress'
import Notifications from './components/Notifications'
import RoyaltyReports from './components/RoyaltyReports'
import FeatureProducts from './components/FeatureProducts'
import LMRFeedback from './components/LMRFeedback'
import { useAuth } from 'src/hooks/authentication/useAuth'
import CapCodes from './components/CapCodes'
import Distributors from './components/Distributors'
import NationalAccountsMap from './components/NationalAccountsMap'
import Divisions from './components/Divisions'
import SyncCrons from './components/SyncCrons'
import SterileKits from './components/SterileKits'
import CycleCount from './components/CycleCount'



// Styled TabList component
const TabList = styled(MuiTabList)(({ theme }) => ({
  borderRight: 0,
  '&, & .MuiTabs-scroller': {
    boxSizing: 'content-box',
    padding: theme.spacing(1.25, 1.25, 2)
  },
  '& .MuiTabs-indicator': {
    display: 'none'
  },
  '& .Mui-selected': {
    boxShadow: theme.shadows[2],
    backgroundColor: '#000',
    color: '#fff !important'
  },
  '& .MuiTab-root': {
    lineHeight: 1,
    borderRadius: theme.shape.borderRadius,
    justifyContent: 'flex-start',
    '&:hover': {
      color: 'theme.palette.primary.main'
    }
  }
}))




const SettingPage = () => {
  // ** State


  // const handleChange = (event, newValue) => {
  //   setValue(newValue)

  //    setSettingsValue(newValue)

  // if (router.query.impersonateUserTab) {
  //   router.replace('/settings', undefined, { shallow: true })
  // }
  // }
  const handleChange = (event, newValue) => {
    if (router.query.impersonateUserTab) {
      router.replace('/settings', undefined, { shallow: true }).then(() => {
        setValue(newValue)
        setSettingsValue(newValue)
      })
    } else {
      setValue(newValue)
      setSettingsValue(newValue)
    }
  }
  const userData = useAuth()

  const menuData = userData?.user?.roleMenu || [];
  const customSettingsAccesss = userData?.user?.general_menu_accessibility || null;
  const [settingsValue, setSettingsValue] = useState('');

  const router = useRouter()
  const menuItems = [
    { id: 'announcement', label: 'Announcement', icon: 'mdi:volume-high' },
    { id: 'cycleCount', label: 'Cycle Count', icon: 'mdi:autorenew' },
    { id: 'sterileKits', label: 'Sterile Kits', icon: 'mdi:school' },
    // { id: 'capCodes', label: 'CAP Codes', icon: 'mdi:school' },
    { id: 'divisions', label: 'Divisions', icon: 'mdi:school' },
    // { id: 'distributors', label: 'Distributors', icon: 'mdi:school' },
    { id: 'featuredProducts', label: 'Featured Products', icon: 'mdi:view-grid-outline' },
    { id: 'forms', label: 'Forms', icon: 'mdi:cloud-arrow-up-outline' },
    { id: 'fusionAddress', label: 'Fusion Address', icon: 'mdi:navigation-outline' },
    { id: 'lmrFeedback', label: 'LMR Feedback', icon: 'mdi:star-half-full' },
    { id: 'notifications', label: 'Notifications', icon: 'mdi:bell-outline' },
    { id: 'pricingRule', label: 'Pricing Rule', icon: 'mdi:currency-usd' },
    { id: 'nationalAccountsMap', label: 'Regions - Contracts', icon: 'mdi:web' },
    { id: 'regions', label: 'Regions - Sales', icon: 'mdi:map-marker-outline' },
    { id: 'resourceCenter', label: 'Resource Center', icon: 'mdi:file-document-outline' },
    { id: 'royaltyReports', label: 'Royalty Report', icon: 'mdi:format-list-bulleted' },
    { id: 'sms', label: 'SMS', icon: 'mdi:chat-outline' },
    { id: 'syncCrons', label: 'Sync Crons', icon: 'mdi:sync' },
    { id: 'trayMinder', label: 'TrayMinder', icon: 'mdi:lightning-bolt-outline' },
    { id: 'userRoles', label: 'User Roles', icon: 'mdi:account-multiple-outline' },
    { id: 'users', label: 'Users', icon: 'mdi:badge-account' }
  ]

  const escapeRegExp = value => {
    return value.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
  }
  const handleSearch = searchValue => {
    setSearchText(searchValue)
    const searchRegex = new RegExp(escapeRegExp(searchValue), 'i')

    const filteredRows = data.filter(row => {
      return Object.keys(row).some(field => {
        return searchRegex.test(row[field].toString())
      })
    })
    if (searchValue.length) {
      setFilteredData(filteredRows)
    } else {
      setFilteredData([])
    }
  }


  const tabContentMap = {
    announcement: (<Announcement />),
    capCodes: (<CapCodes />),
    cycleCount: (<CycleCount />),
    sterileKits: (<SterileKits />),
    divisions: (<Divisions />),
    // distributors: (<Distributors />),
    nationalAccountsMap: (<NationalAccountsMap />),
    featuredProducts: (<FeatureProducts />),
    fusionAddress: (<FusionAddress />),
    lmrFeedback: (<LMRFeedback />),
    notifications: (<Notifications />),
    pricingRule: (<PricingRule />),
    regions: (<Regions />),
    resourceCenter: (<ResourceCenter />),
    royaltyReports: (<RoyaltyReports />),
    sms: (<Sms />),
    syncCrons: (<SyncCrons />),
    forms: (<Forms />),
    trayMinder: (<Trayminder />),
    userRoles: (<UserRoles />),
    users: (<Users />)
  }


  const filteredMenuItems = !customSettingsAccesss ? menuItems : menuItems.filter(item => customSettingsAccesss.includes(item.label));
  const [value, setValue] = useState('');
  // const [value, setValue] = useState(filteredMenuItems[0]?.id || '');
  const [prevMenu, setPrevMenu] = useState([]);

  useEffect(() => {
    const isMenuChanged = JSON.stringify(prevMenu) !== JSON.stringify(filteredMenuItems);
    if (filteredMenuItems.length > 0 && isMenuChanged) {
      setValue(filteredMenuItems[0].id);
      setSettingsValue(filteredMenuItems[0].id);
      setPrevMenu(filteredMenuItems);
    }
  }, [filteredMenuItems]);
  // useEffect(() => {
  //   if (!router.isReady || filteredMenuItems.length === 0) return;
  //   const isMenuChanged = JSON.stringify(prevMenu) !== JSON.stringify(filteredMenuItems);
  //   if (isMenuChanged) {
  //     const tabFromQuery = router.query.impersonateUserTab;
  //     if (
  //       tabFromQuery &&
  //       filteredMenuItems.some(item => item.id === tabFromQuery)
  //     ) {
  //       setValue(tabFromQuery);
  //       setSettingsValue(tabFromQuery);
  //     } else {
  //       setValue(filteredMenuItems[0].id);
  //       setSettingsValue(filteredMenuItems[0].id);
  //     }
  //     setPrevMenu(filteredMenuItems);
  //   }
  // }, [filteredMenuItems, router.isReady]);


  useEffect(() => {
    if (!router.isReady) return

    const tabFromQuery = router.query.impersonateUserTab

    if (
      tabFromQuery &&
      filteredMenuItems.some(item => item.id === tabFromQuery)
    ) {
      setValue(tabFromQuery)
      setSettingsValue(tabFromQuery)
    }
  }, [router.isReady, filteredMenuItems])

  return (
    <>
      <Head>
        <title>{`General Settings - Dashboard`}</title>

        <meta
          name="description"
          content={`General Settings - Fusion Orthopedics`}
        />
      </Head>

      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <Typography className="content-header-title" variant='h2' sx={{ pb: 4 }}>
          General Settings
        </Typography>
      </Box>

      <TabContext value={value}>
        <Box className="adminSetting" sx={{ display: 'flex' }}>
          <TabList className="setting_sidebar" orientation='vertical' onChange={handleChange}
            sx={{
              '& .MuiTab-root': {
                justifyContent: 'flex-start',
                textTransform: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              },
            }}

          >
            {filteredMenuItems.length > 0 ? filteredMenuItems.map((item) => (
              <Tab
                key={item.id}
                value={item.id}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon icon={item.icon} width={20} height={20} />
                    {item.label}
                  </Box>
                }
                sx={{
                  alignItems: 'flex-start',
                }}
              />
            )) : ''}
          </TabList>

          {filteredMenuItems.length > 0 ? filteredMenuItems.map((item) => (
            <TabPanel className="account-content-panel" key={item.id} value={item.id} sx={{ padding: 0, width: '100%' }} >
              {tabContentMap[item.id] || <Typography>Content for {item.label}</Typography>}
            </TabPanel>
          )) : ''}
        </Box>
      </TabContext>


    </>
  )
}

export default SettingPage
