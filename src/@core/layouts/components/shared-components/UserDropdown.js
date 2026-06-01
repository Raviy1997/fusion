// ** React Imports
import { useState, Fragment, useEffect, useMemo } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Context
import { useAuth } from 'src/hooks/authentication/useAuth'
import { useUsers } from 'src/hooks/settings/users'

// ** Styled Components
const BadgeContentSpan = styled('span')(({ theme }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: theme.palette.success.main,
  boxShadow: `0 0 0 2px ${theme.palette.background.paper}`
}))

const MenuItemStyled = styled(MenuItem)(({ theme }) => ({
  '&:hover .MuiBox-root, &:hover .MuiBox-root svg': {
    backgroundColor: `${theme.palette.primary.main} !important`
  }
}))

const UserDropdown = props => {
  // ** Props
  const { settings } = props

  // ** States
  const [anchorEl, setAnchorEl] = useState(null)

  // ** Hooks
  const router = useRouter()
  const { user } = useAuth()

  const menuData = user?.roleMenu || [];
  const customSettingsAccesss = user?.general_settings_accessibility || [];

  const { isImpersonating, previousUserData, revertImpersonation, logout } = useUsers()

  // ** Vars
  const { direction } = settings

  const handleDropdownOpen = event => {
    setAnchorEl(event.currentTarget)
  }

  const handleDropdownClose = url => {
    setAnchorEl(null)
    if (url) {
      router.push(url)
    }
  }

  const styles = {
    px: 4,
    py: 1.75,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    color: 'text.primary',
    textDecoration: 'none',
    '& svg': {
      mr: 2.5,
      fontSize: '1.5rem',
      color: 'text.secondary'
    }
  }

  const handleLogout = () => {
    logout()
    handleDropdownClose()
  }
  // const handleLogout = () => {
  //   const lastRoute = router.asPath;

  //   logout();
  //   handleDropdownClose();

  //   window.location.href = lastRoute;
  // };
  const avatarSrc = useMemo(() => {
    return settings.mode === 'dark'
      ? '/images/pages/avatar-man-white.gif'
      : '/images/avatars/avatar-man-hover-jumploop.gif';
  }, [settings.mode]);
  useEffect(() => {
    new Image().src = '/images/pages/avatar-man-white.gif';
    new Image().src = '/images/avatars/avatar-man-hover-jumploop.gif';
  }, []);
  return (
    <Fragment>
      <Box className="user-pofile" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'flex-end' }}>
          {isImpersonating && previousUserData ? (
            <>
              <Typography className="username" sx={{ fontWeight: 600, fontSize: 15, textAlign: 'right' }}>
                {previousUserData?.userFullName}{' '}
                <Box className="userRole" component="span" sx={{ fontSize: 13, fontWeight: 400 }}>
                  {previousUserData?.role}
                </Box>
              </Typography>

              <Typography className="username" sx={{ fontSize: 15, fontWeight: 400, textAlign: 'right' }}>
                Logged-in as{' '}
                <Box className="userName" component="span" sx={{ fontSize: 13, fontWeight: 400 }}>
                  {user?.userFullName}{' '}
                </Box>
              </Typography>
            </>
          ) : (
            <Typography className="username" sx={{ fontWeight: 600, fontSize: 15, textAlign: 'right' }}>
              {user?.userFullName}{' '}
              <Box className="userRole" component="span" sx={{ fontSize: 13, fontWeight: 400 }}>
                {user?.role}
              </Box>
            </Typography>
          )}
        </Box>

        <Badge
          onClick={handleDropdownOpen}
          sx={{ ml: 2, cursor: 'pointer' }}
        >
          <Box className='cus-user-avatar' sx={{ width: 50, height: 50 }}>
            <Box sx={{ position: 'relative', width: 50, height: 50 }} onClick={handleDropdownOpen}>

              {/* Light mode */}
              <Box
                component="img"
                src="/images/avatars/avatar-man-hover-jumploop.gif"
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  opacity: settings.mode === 'dark' ? 0 : 1,
                  transition: 'opacity 0.3s ease-in-out'
                }}
              />

              {/* Dark mode */}
              <Box
                component="img"
                src="/images/pages/avatar-man-white.gif"
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  opacity: settings.mode === 'dark' ? 1 : 0,
                  transition: 'opacity 0.3s ease-in-out'
                }}
              />

            </Box>
            {/* <Avatar
              // className='display-none'
              alt='User'
              src={settings.mode === 'dark' ? '/images/pages/avatar-man-white.gif' : '/images/avatars/avatar-man-hover-jumploop.gif'}
              // src='/images/avatars/avatar-man.svg'/images/avatars/avatar-man.svg
              onClick={handleDropdownOpen}
              sx={{ width: 50, height: 50 }}
            /> */}
            {/* <Avatar
              alt='User'
              src={avatarSrc}
              imgProps={{ loading: 'eager' }}
              onClick={handleDropdownOpen}
              sx={{ width: 50, height: 50 }}
            /> */}
            {/* <Avatar
              className='display-block'
              alt='User'
              src={settings.mode === 'dark' ? '/images/pages/avatar-man-white.gif' : '/images/avatars/avatar-man-hover-jumploop.gif'}
              // src='/images/avatars/avatar-man-hover-jumploop.gif'
              onClick={handleDropdownOpen}
              sx={{ width: 50, height: 50, display: 'none', }}
            /> */}
          </Box>
        </Badge>

      </Box>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleDropdownClose}
        sx={{ '& .MuiMenu-paper': { width: 230, mt: 4.75 } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        keepMounted
        elevation={0}
        id='customized-menu'
        MenuListProps={{ autoFocusItem: false }}
      >
        {/* {customSettingsAccesss?.length > 0 && [
          <MenuItemStyled key="settings" sx={{ p: 0 }} onClick={() => handleDropdownClose('/settings/')}>
            <Box sx={styles}>
              <Icon icon='tabler:settings' />
              Settings
            </Box>
          </MenuItemStyled>,
          <Divider sx={{ my: theme => `${theme.spacing(2)} !important` }} />
        ]} */}

        {customSettingsAccesss?.length > 0 && [
          <MenuItemStyled
            key="settings"
            sx={{ p: 0 }}
            onClick={() => handleDropdownClose('/settings/')}
          >
            <Box sx={styles}>
              <Icon icon='tabler:settings' />
              Settings
            </Box>
          </MenuItemStyled>,
          <Divider key="divider-settings" sx={{ my: theme => `${theme.spacing(2)} !important` }} />
        ]}

        <MenuItemStyled sx={{ p: 0 }} onClick={handleLogout}>
          <Box sx={styles}>
            <Icon icon='tabler:logout' />
            Logout
          </Box>
        </MenuItemStyled>
      </Menu>

    </Fragment>
  )
}

export default UserDropdown
