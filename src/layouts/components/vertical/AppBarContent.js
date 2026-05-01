// ** MUI Imports
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Components
import Autocomplete from 'src/layouts/components/Autocomplete'
import SupportDialog from 'src/layouts/components/SupportDialog'
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler'
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown'
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown'
import NotificationDropdown from 'src/@core/layouts/components/shared-components/NotificationDropdown'
import ShortcutsDropdown from 'src/@core/layouts/components/shared-components/ShortcutsDropdown'

// ** Hook Import
import { useAuth } from 'src/hooks/authentication/useAuth'
import { useEffect, useState } from 'react'
import { Typography } from '@mui/material'
import { useSpinner } from 'src/context/SpinnerContext'
import { useAnnouncementAuth } from 'src/hooks/settings/announcement'
import Link from 'next/link'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'

const notifications = [
  {
    meta: 'Today',
    avatarAlt: 'Flora',
    title: 'Congratulation Flora! 🎉',
    avatarImg: '/images/avatars/4.png',
    subtitle: 'Won the monthly best seller badge'
  },
  {
    meta: 'Yesterday',
    avatarColor: 'primary',
    subtitle: '5 hours ago',
    avatarText: 'Robert Austin',
    title: 'New user registered.'
  },
  {
    meta: '11 Aug',
    avatarAlt: 'message',
    title: 'New message received 👋🏻',
    avatarImg: '/images/avatars/5.png',
    subtitle: 'You have 10 unread messages'
  },
  {
    meta: '25 May',
    title: 'Paypal',
    avatarAlt: 'paypal',
    subtitle: 'Received Payment',
    avatarImg: '/images/misc/paypal.png'
  },
  {
    meta: '19 Mar',
    avatarAlt: 'order',
    title: 'Received Order 📦',
    avatarImg: '/images/avatars/3.png',
    subtitle: 'New order received from John'
  },
  {
    meta: '27 Dec',
    avatarAlt: 'chart',
    subtitle: '25 hrs ago',
    avatarImg: '/images/misc/chart.png',
    title: 'Finance report has been generated'
  }
]

const shortcuts = [
  {
    title: 'Calendar',
    url: '/apps/calendar',
    icon: 'tabler:calendar',
    subtitle: 'Appointments'
  },
  {
    title: 'Invoice App',
    url: '/apps/invoice/list',
    icon: 'tabler:file-invoice',
    subtitle: 'Manage Accounts'
  },
  {
    title: 'User App',
    icon: 'tabler:users',
    url: '/apps/user/list',
    subtitle: 'Manage Users'
  },
  {
    url: '/apps/roles',
    icon: 'tabler:lock',
    subtitle: 'Permissions',
    title: 'Role Management'
  },
  {
    subtitle: 'CRM',
    title: 'Dashboard',
    url: '/dashboards/crm',
    icon: 'tabler:device-analytics'
  },
  {
    title: 'Settings',
    icon: 'tabler:settings',
    subtitle: 'Account Settings',
    url: '/pages/account-settings/account'
  },
  {
    icon: 'tabler:help',
    title: 'Help Center',
    url: '/pages/help-center',
    subtitle: 'FAQs & Articles'
  },
  {
    title: 'Dialogs',
    icon: 'tabler:square',
    subtitle: 'Useful Popups',
    url: '/pages/dialog-examples'
  }
]

const AppBarContent = props => {
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props

  // ** Hook
  const auth = useAuth()
  const announcement = useAnnouncementAuth()
  const billFacility = useBillFacility()

  const { setLoading } = useSpinner()

  const [isFullScreen, setIsFullScreen] = useState(false)

  const handleClick = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullScreen(true)
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
        setIsFullScreen(false)
      }
    }
  }

  useEffect(() => {
    announcement.fetchGeneralInfo()

    // billFacility.fetchBillFacilities()
  }, [])

  const announcementData = announcement?.generalInfo?.announcement
  const totalCartItems = announcement?.generalInfo?.carts
  localStorage.setItem('totalCartItems', JSON.stringify(totalCartItems))

  return (
    <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 3 }}>
      <Box className='actions-left' sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flexShrink: 1 }}>
        {hidden && !settings.navHidden ? (
          <IconButton color='inherit' sx={{ ml: -2.75 }} onClick={toggleNavVisibility}>
            <Icon fontSize='1.5rem' icon='tabler:menu-2' />
          </IconButton>
        ) : null}
        <Box
          className='fo-announcement-text'
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}
        >
          <Typography className='fo-announcement-text-title' fontSize={'16.8px'}>
            <IconButton>
              <Icon icon='mdi:bell-outline'></Icon>
            </IconButton>

           <Box sx={{
              display: { xs: 'none', sm: 'inline' },
              '@media (max-width:767px) and (orientation: landscape)': {
                display: 'none'
              }
            }}>
              <Link
                href={announcementData?.title_link || '#'}
                underline='none'
                sx={{ color: 'inherit', textDecoration: 'none' }}
 
                target='_blank'
                rel='noopener noreferrer'
              >
                {announcementData?.title}
              </Link>
            </Box>
          </Typography>
         <Typography className='fo-announcement-text-light' fontSize={'14px'} color='secondary' sx={{
            display: { xs: 'none', sm: 'inline' }, '@media (max-width:767px) and (orientation: landscape)': {
              display: 'none'
            }
          }}>
            <Link
              href={announcementData?.description_link || '#'}
              underline='none'
              sx={{ color: 'inherit', textDecoration: 'none' }}
              target='_blank'
              rel='noopener noreferrer'
            >
              {announcementData?.description}
            </Link>
          </Typography>
        </Box>
      </Box>
      {auth.user && (
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'right', minWidth: 0 }}>
          <Autocomplete hidden={hidden} settings={settings} variant='icon' />
        </Box>
      )}
      <Box className='actions-right' sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
        <SupportDialog />

        {/* <IconButton
          className="full-screen-icon"
          onClick={handleClick}
          color='inherit'>
          <Icon icon={isFullScreen ? 'mdi:fullscreen-exit' : 'mdi:fullscreen'} fontSize='22px' />


        </IconButton>*/}

        {/* <LanguageDropdown settings={settings} saveSettings={saveSettings} /> */}
        {<ModeToggler settings={settings} saveSettings={saveSettings} />}
        {auth.user && (
          <>
            {/* <ShortcutsDropdown settings={settings} shortcuts={shortcuts} /> */}
            {/* <NotificationDropdown settings={settings} notifications={notifications} /> */}
            <UserDropdown settings={settings} />
          </>
        )}
      </Box>
    </Box>
  )
}

export default AppBarContent
