// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import { styled, useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'

// ** Custom Icon Import
import Icon from 'src/@core/components/icon'

// ** Configs
import themeConfig from 'src/configs/themeConfig'
import { Switch } from '@mui/material'
import { useEffect, useState } from 'react'
import { keyframes } from '@mui/material/styles'
// ** Styled Components
const MenuHeaderWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingRight: theme.spacing(3.5),
  transition: 'padding .25s ease-in-out',
  minHeight: theme.mixins.toolbar.minHeight
}))

const HeaderTitle = styled(Typography)({
  fontWeight: 700,
  lineHeight: '24px',
  transition: 'opacity .25s ease-in-out, margin .25s ease-in-out'
})

const LinkStyled = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none'
})

const VerticalNavHeader = props => {
  // ** Props
  const {
    hidden,
    navHover,
    settings,
    saveSettings,
    collapsedNavWidth,
    toggleNavVisibility,
    navigationBorderWidth,
    menuLockedIcon: userMenuLockedIcon,
    navMenuBranding: userNavMenuBranding,
    menuUnlockedIcon: userMenuUnlockedIcon,
    setIsActive
  } = props


  useEffect(() => {
    const storedCollapsed = localStorage.getItem('navCollapsed')
    if (storedCollapsed !== null) {
      const parsedValue = storedCollapsed === 'true'
      saveSettings({ ...settings, navCollapsed: parsedValue })
      setIsActive(!parsedValue)
    }
  }, [])
  // ** Hooks & Vars
  const theme = useTheme()
  const { navCollapsed } = settings
  const menuCollapsedStyles = navCollapsed && !navHover ? { opacity: 0 } : { opacity: 1 }

  const menuHeaderPaddingLeft = () => {
    if (navCollapsed && !navHover) {
      if (userNavMenuBranding) {
        return 0
      } else {
        return (collapsedNavWidth - navigationBorderWidth - 34) / 8
      }
    } else {
      return 6
    }
  }
  const MenuLockedIcon = () => userMenuLockedIcon || <Icon icon='tabler:circle-dot' />
  const MenuUnlockedIcon = () => userMenuUnlockedIcon || <Icon icon='tabler:circle' />


  const handleSwitchChange = () => {
    const newValue = !navCollapsed
    saveSettings({ ...settings, navCollapsed: newValue })
    localStorage.setItem('navCollapsed', newValue.toString())
    setIsActive(!newValue)
  }
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const target = document.querySelector('.layout-vertical-nav');

    if (!target) return;

    const updateBodyClass = () => {
      if (target.classList.contains('drawer-expanded')) {
        document.body.classList.add('skelton-loading');
      } else {
        document.body.classList.remove('skelton-loading');
      }
    };

    // Initial check
    updateBodyClass();

    // Observe class changes
    const observer = new MutationObserver(updateBodyClass);

    observer.observe(target, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const revealLogo = keyframes`
  from {
    width: 0;
    opacity: 0;
  }
  to {
    width: 120px;
    opacity: 1;
  }
`

  const hideLogo = keyframes`
  from {
    width: 120px;
    opacity: 1;
  }
  to {
    width: 0;
    opacity: 0;
  }
`

  return (
    <MenuHeaderWrapper className={`nav-header ${navCollapsed ? 'nav-expanded' : ''} ${isHovered ? 'nav-hover' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{ pl: menuHeaderPaddingLeft() }}>
      {userNavMenuBranding ? (
        userNavMenuBranding(props)
      ) : (
        <LinkStyled className="fusion-logo-block" href='/' onClick={(e) => {
          e.preventDefault();
          window.location.href = '/';
        }}>
          <HeaderTitle className="fo-logo-ball" variant='div'>
            <img src='/images/pages/logo-Fusion-CMYK_Ball-100x100.png' width={'40px'} />
          </HeaderTitle>
          <HeaderTitle
            className="fo-logo-full"
            variant='div'
            sx={{
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              ml: navCollapsed && !navHover ? 0 : 2.5
            }}
          >
            <Box
              sx={{
                overflow: 'hidden',
                width: navCollapsed && !navHover ? '0px' : '120px',
                animation: navCollapsed && !navHover
                  ? `${hideLogo} 0.6s ease forwards`
                  : `${revealLogo} 1s ease forwards`
              }}
            >
              <img
                src='/images/pages/fusion-orth.png'
                alt='logo'
                style={{
                  width: '120px',
                  display: 'block'
                }}
              />
            </Box>
          </HeaderTitle>
        </LinkStyled>
      )}

      {/* {hidden ? (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={toggleNavVisibility}
          sx={{ p: 0, color: 'text.secondary', backgroundColor: 'transparent !important' }}
        >
          <Icon icon='tabler:x' fontSize='1.25rem' />
        </IconButton>
      ) : userMenuLockedIcon === null && userMenuUnlockedIcon === null ? null : (
        <Switch
          checked={!navCollapsed}
          onChange={handleSwitchChange}
        />
      )} */}
      {hidden ? (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={toggleNavVisibility}
          sx={{
            p: 0,
            color: 'text.secondary',
            backgroundColor: 'transparent !important'
          }}
        >
          <Icon icon='tabler:x' fontSize='1.25rem' />
        </IconButton>
      ) : userMenuLockedIcon === null && userMenuUnlockedIcon === null ? null : (
        <Box
          className="collapseBtn"
          onClick={() =>
            handleSwitchChange({
              target: { checked: navCollapsed }
            })
          }
          sx={{
            position: 'absolute',
            width: 25,
            height: 25, right: '-15px',
            borderRadius: '50%',
            backgroundColor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all .3s ease',
            boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
            border: theme => `1px solid ${theme.palette.divider}`,

            '&:hover': {
              transform: 'scale(1.01)',
              backgroundColor: 'background.paper',
            }
          }}
        >
          <Icon
            icon='tabler:chevron-left'
            fontSize='14px'
            style={{
              transition: 'transform .3s ease',
              transform: navCollapsed ? 'rotate(180deg)' : 'rotate(0deg)'
            }}
          />
        </Box>
      )}

    </MenuHeaderWrapper>
  )
}

export default VerticalNavHeader
