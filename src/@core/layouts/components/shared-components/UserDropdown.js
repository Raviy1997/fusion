// ** React Imports
import { useState, Fragment, useEffect } from 'react'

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
  const customSettingsAccesss = user?.general_menu_accessibility ? JSON.parse(user.general_menu_accessibility) : null;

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

  return (
    <Fragment>
      <Box className="user-pofile" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
        {/* <Box className="user-name" sx={{ paddingRight: 2 }}>
          {previousUserData && (
            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
              {previousUserData?.userFullName} &nbsp;
              <span style={{ fontWeight: 400 }}>Logged-in as</span>
            </Typography>
          )}
          <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{user?.userFullName}</Typography>
          <Typography>{user?.role}</Typography>
        </Box> */}

        {/* <Box sx={{ display: 'flex', gap: '10px' }}>
          {isImpersonating && previousUserData && (
            <Typography className="username" sx={{ fontWeight: 600, fontSize: 15, textAlign: 'right' }}>
              {previousUserData?.userFullName} <small sx={{ fontSize: 12 }}> {previousUserData?.role}</small>
            </Typography>
          )}
          <Typography className="username" sx={{ fontSize: 15, fontWeight: 400, textAlign: 'right' }}>
            {isImpersonating && previousUserData && (
              'Logged-in as')}  <small sx={{ fontSize: 12 }}> {user?.userFullName} <span className='userRole'>{user?.role} </span></small>
          </Typography>

        </Box> */}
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
                  {/* <Box component="span" className="userRole" sx={{ fontSize: 13, fontWeight: 400 }}>
                    {user?.role}
                  </Box> */}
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
          overlap='circular'
          onClick={handleDropdownOpen}
          sx={{ ml: 2, cursor: 'pointer' }}
          badgeContent={<BadgeContentSpan />}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
        >
          <Avatar
            alt='John Doe'
            src='/images/avatars/1.png'
            onClick={handleDropdownOpen}
            sx={{ width: 38, height: 38 }}
          />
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
        {customSettingsAccesss?.length > 0 && [
          <MenuItemStyled sx={{ p: 0 }} onClick={() => handleDropdownClose('/settings/')}>
            <Box sx={styles}>
              <Icon icon='tabler:settings' />
              Settings
            </Box>
          </MenuItemStyled>,
          <Divider sx={{ my: theme => `${theme.spacing(2)} !important` }} />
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
