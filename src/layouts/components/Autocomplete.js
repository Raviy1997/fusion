// ** React Imports
import { useEffect, useCallback, useMemo, useRef, useState } from 'react'

// ** Next Imports
import Link from 'next/link'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import MuiDialog from '@mui/material/Dialog'
import ListItem from '@mui/material/ListItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme, alpha } from '@mui/material/styles'
import ListItemButton from '@mui/material/ListItemButton'
import InputAdornment from '@mui/material/InputAdornment'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Custom Component Import
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'

// ** Configs Imports
import themeConfig from 'src/configs/themeConfig'
import { useAuth } from 'src/hooks/authentication/useAuth'
import { customSearchData } from 'src/@fake-db/app-bar-search'
import { forms } from 'src/hooks/settings/forms'
import { resourceCenter } from 'src/hooks/settings/resourceCenter'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'

const categoryTitle = {
  appsPages: 'Accessible Items'
}
const MAX_ORDER_SEARCH_RESULTS = 12

// ** Styled Autocomplete component
const Autocomplete = styled(CustomAutocomplete)(({ theme }) => ({
  '& fieldset': {
    border: 0
  },
  '& + .MuiAutocomplete-popper': {
    '& .MuiAutocomplete-listbox': {
      paddingTop: 0,
      height: '100%',
      maxHeight: 'inherit',
      '& .MuiListSubheader-root': {
        top: 0,
        fontWeight: 400,
        lineHeight: '15px',
        fontSize: '0.75rem',
        letterSpacing: '1px',
        color: theme.palette.text.disabled
      }
    },
    '& .MuiPaper-root': {
      border: 0,
      height: '100%',
      borderRadius: 0,
      boxShadow: 'none !important'
    },
    '& .MuiListItem-root.suggestion': {
      padding: 0,
      '& .MuiListItemSecondaryAction-root': {
        display: 'flex'
      },
      '& .MuiListItemButton-root:hover': {
        backgroundColor: 'transparent'
      },
      '&:hover': {
        backgroundColor: alpha(theme.palette.primary.main, 0.08),
        '& .MuiTypography-root': { color: `${theme.palette.primary.main} !important` },
        '& svg': { color: `${theme.palette.primary.main} !important` }
      },
      '&:not(:hover)': {
        '& .MuiListItemSecondaryAction-root': {
          display: 'none'
        },
        '&.Mui-focused, &.Mui-focused.Mui-focusVisible:not(:hover)': {
          backgroundColor: alpha(theme.palette.primary.main, 0.08),
          '& .MuiListItemSecondaryAction-root': {
            display: 'flex',
            '& svg': { color: `${theme.palette.primary.main} !important` }
          },
          '& .MuiTypography-root': { color: `${theme.palette.primary.main} !important` },
          '& svg': { color: `${theme.palette.primary.main} !important` }
        },
        [theme.breakpoints.down('sm')]: {
          '&.Mui-focused:not(.Mui-focusVisible) .MuiListItemSecondaryAction-root': {
            display: 'none'
          }
        }
      }
    },
    '& .MuiAutocomplete-noOptions': {
      display: 'grid',
      minHeight: '100%',
      alignItems: 'center',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: theme.spacing(10)
    }
  }
}))

// ** Styled Dialog component
const Dialog = styled(MuiDialog)({
  '& .MuiBackdrop-root': {
    backdropFilter: 'blur(4px)'
  },
  '& .MuiDialog-paper': {
    overflow: 'hidden',
    '&:not(.MuiDialog-paperFullScreen)': {
      height: '100%',
      maxHeight: 550
    }
  }
})

const NoResult = ({ value, setOpenDialog, suggestions = [] }) => {
  const fallbackSuggestions = suggestions.slice(0, 3)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column', justifyContent: 'center' }}>
      <Box sx={{ mb: 2.5, color: 'text.primary' }}>
        <Icon icon='tabler:file-off' fontSize='5rem' />
      </Box>
      <Typography variant='h5' sx={{ mb: 11.5, wordWrap: 'break-word' }}>
        No results for{' '}
        <Typography variant='h5' component='span' sx={{ wordWrap: 'break-word' }}>
          {`"${value}"`}
        </Typography>
      </Typography>

      <Typography variant='body2' sx={{ mb: 2.5, color: 'text.disabled' }}>
        Try searching for
      </Typography>
      <List sx={{ py: 0 }}>
        {fallbackSuggestions.map(suggestion => (
          <ListItem key={suggestion.id} sx={{ py: 2 }} disablePadding onClick={() => setOpenDialog(false)}>
            <Box
              component={Link}
              href={suggestion.query ? { pathname: suggestion.url, query: suggestion.query } : suggestion.url}
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                '&:hover > *': { color: 'primary.main' }
              }}
            >
              <Box sx={{ mr: 2.5, display: 'flex', color: 'text.primary' }}>
                <Icon icon={suggestion.icon || themeConfig.navSubItemIcon} />
              </Box>
              <Typography>{suggestion.title}</Typography>
            </Box>
          </ListItem>
        ))}
      </List>
    </Box>
  )
}

const DefaultSuggestions = ({ setOpenDialog, suggestions = [] }) => {
  const groupedSuggestions = suggestions

  return (
    <List
      sx={{ py: 0 }}
      subheader={
        <Typography
          component='li'
          variant='overline'
          sx={{
            display: 'block',
            fontWeight: 400,
            lineHeight: '15px',
            fontSize: '0.75rem',
            letterSpacing: '1px',
            color: 'text.disabled',
            p: theme => theme.spacing(3.75, 6, 1.75)
          }}
        >
          Accessible Items
        </Typography>
      }
    >
      {groupedSuggestions.map(suggestionItem => (
        <ListItem
          key={suggestionItem.id}
          disablePadding
          sx={theme => ({
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.08),
              '& .MuiTypography-root': { color: `${theme.palette.primary.main} !important` },
              '& svg': { color: `${theme.palette.primary.main} !important` }
            }
          })}
        >
          <ListItemButton
            component={Link}
            href={suggestionItem.query ? { pathname: suggestionItem.url, query: suggestionItem.query } : suggestionItem.url}
            onClick={() => setOpenDialog(false)}
            sx={theme => ({
              py: 2,
              px: `${theme.spacing(6)} !important`,
              '& svg': { mr: 2.5, color: 'text.primary' }
            })}
          >
            <Icon icon={suggestionItem.icon || themeConfig.navSubItemIcon} />
            <Typography>{suggestionItem.title}</Typography>
          </ListItemButton>
        </ListItem>
      ))}
      {groupedSuggestions.length === 0 ? (
        <ListItem disablePadding>
          <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.disabled', px: 6, py: 2 }}>
            <Typography>No accessible items available</Typography>
          </Box>
        </ListItem>
      ) : null}
    </List>
  )
}

const AutocompleteComponent = ({ hidden, settings, variant = 'default' }) => {
  // ** States
  const [isMounted, setIsMounted] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [options, setOptions] = useState([])

  // ** Hooks & Vars
  const auth = useAuth()
  const formsData = forms()
  const resources = resourceCenter()
  const billFacility = useBillFacility()
  const inventory = useinventory()
  const theme = useTheme()
  const router = useRouter()
  const { layout } = settings
  const wrapper = useRef(null)
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'))

  const sourceMenu = useMemo(
    () => auth?.user?.custom_menu_accessibility ?? auth?.user?.roleMenu ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auth?.user?.custom_menu_accessibility, auth?.user?.roleMenu]
  )
  const userData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData') || 'null') : null
  const userRole = userData?.my_role_id
  const userId = userData?.userid

  useEffect(() => {
    const hasFormsAccess = sourceMenu.some(section =>
      (section.menu || []).some(menu => String(menu.main_menu_id) === '11' && menu.isActive === 1)
    )

    const hasResourceAccess = sourceMenu.some(section =>
      (section.menu || []).some(menu => String(menu.main_menu_id) === '12' && menu.isActive === 1)
    )

    if (hasFormsAccess && !formsData?.myforms?.data?.activeFolders) formsData.fetchMyForms()
    if (hasResourceAccess) {
      if (!resources?.folders?.data?.activeFolders) resources.fetchFolders()
      if (!resources?.documents?.data?.documentList) resources.fetchDocumemts()
    }
  }, [sourceMenu])

  const accessibleOptions = useMemo(() => {
    const allowedKeys = new Set()

    sourceMenu.forEach(section => {
      if (section?.isActive !== 1) return

        ; (section.menu || []).forEach(menu => {
          const childItems = menu.menu_items || []

          if (menu?.isActive === 1) {
            allowedKeys.add(`${menu.main_menu_id}:${menu.main_menu_id}`)
          }

          childItems
            .filter(item => item?.isActive === 1)
            .forEach(item => {
              allowedKeys.add(`${menu.main_menu_id}:${item.menu_item_id}`)
            })
        })
    })

    const baseOptions = customSearchData.filter(option => allowedKeys.has(`${option.mainMenuId}:${option.menuItemId}`))

    const formFolderOptions = allowedKeys.has('11:11')
      ? Array.from(
        new Map(
          ((formsData?.myforms?.data?.activeFolders || []).filter(folder => folder?.formName).map(folder => [
            folder.formName.toLowerCase(),
            {
              id: `forms-folder-${folder.formID || folder.formName}`,
              url: '/forms',
              icon: 'mdi:cloud-arrow-up-outline',
              title: folder.formName,
              category: 'appsPages',
              keywords: ['forms', 'form', 'submission', folder.formName]
            }
          ]))
        ).values()
      )
      : []

    const allFolders = resources?.folders?.data?.activeFolders || []
    const allDocuments = resources?.documents?.data?.documentList || []

    const validResourceFolders = allowedKeys.has('12:12')
      ? allFolders.filter(folder => {
        const folderRoleMatch = folder.activeRoles?.some(role => role.roleID === userRole)
        const folderUserMatch = folder.activeIndividual?.some(ind => ind.userID === userId)

        if (folderRoleMatch || folderUserMatch) return true

        return allDocuments.some(doc => {
          if (doc.folderName !== folder.folderName) return false

          const docRoleMatch = doc.activeRoles?.some(role => role.roleID === userRole)
          const docUserMatch = doc.activeIndividual?.some(ind => ind.userID === userId)

          return docRoleMatch || docUserMatch
        })
      })
      : []

    const resourceFolderOptions = validResourceFolders.map(folder => ({
      id: `resource-folder-${folder.doc_cat_id || folder.folderName}`,
      url: '/resourceCenter',
      query: { folder: folder.folderName },
      icon: 'mdi:file-outline',
      title: folder.folderName,
      category: 'appsPages',
      keywords: ['resource', 'resources', 'documents', 'folder', folder.folderName]
    }))

    return [...baseOptions, ...formFolderOptions, ...resourceFolderOptions]
  }, [sourceMenu, formsData?.myforms, resources?.folders, resources?.documents, userRole, userId])

  const numericQuery = searchValue.trim()
  const normalizedOrderQuery = numericQuery.toLowerCase()
  const looksLikeOrderNumber = normalizedOrderQuery.startsWith('p-') || /[a-z]*-?\d+/i.test(numericQuery)

  const accessibleOrderOptions = useMemo(() => {
    const allowedKeys = new Set()
    sourceMenu.forEach(section => {
      if (section?.isActive !== 1) return
        ; (section.menu || []).forEach(menu => {
          if (menu?.isActive === 1) allowedKeys.add(`${menu.main_menu_id}:${menu.main_menu_id}`)
            ; (menu.menu_items || []).filter(item => item?.isActive === 1).forEach(item => {
              allowedKeys.add(`${menu.main_menu_id}:${item.menu_item_id}`)
            })
        })
    })

    return customSearchData.filter(
      option => (option.mainMenuId === 5 || option.mainMenuId === 6) && allowedKeys.has(`${option.mainMenuId}:${option.menuItemId}`)
    )
  }, [sourceMenu])

  useEffect(() => {
    const hasSalesSubmittedAccess = accessibleOrderOptions.some(
      option => option.mainMenuId === 5 && option.menuItemId === 2
    )

    const hasInventorySubmittedAccess = accessibleOrderOptions.some(
      option => option.mainMenuId === 6 && option.menuItemId === 4
    )

    if (hasSalesSubmittedAccess && !billFacility?.salesWithPo?.data?.orders) billFacility.fetchSalesWithPo()
    if (hasInventorySubmittedAccess && !inventory?.submittedOrders?.data?.orders) inventory.fetchSubmittedOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessibleOrderOptions])

  const orderLookupOptions = useMemo(() => {
    if (!looksLikeOrderNumber) return []

    const normalize = value => String(value || '').trim().toLowerCase()
    const compact = value => normalize(value).replace(/[^a-z0-9]/g, '')
    const query = normalize(numericQuery)
    const compactQuery = compact(numericQuery)

    if (!query) return []

    const exactCategoriesByKey = new Map()
    const partialCategoriesByKey = new Map()

    const addMatch = (targetMap, order, categoryLabel, url, icon) => {
      const preferredIdentifiers = [
        order?.order_id,
        order?.custom_so,
        order?.custom_toNum,
        order?.so_num,
        order?.toNum,
        order?.custom_order_id
      ]

      const fallbackIdentifiers = Object.values(order || {})
        .filter(value => ['string', 'number'].includes(typeof value))
        .map(value => String(value))
      const identifiers = [...preferredIdentifiers, ...fallbackIdentifiers].map(normalize).filter(Boolean)

      const matchedIdentifier = identifiers.find(
        identifier => identifier.includes(query) || compact(identifier).includes(compactQuery)
      )

      if (!matchedIdentifier) return

      const displayNumber =
        order?.order_id ||
        order?.custom_so ||
        order?.custom_toNum ||
        order?.so_num ||
        order?.toNum ||
        order?.custom_order_id ||
        fallbackIdentifiers.find(value => normalize(value).includes(query) || compact(value).includes(compactQuery))

      const key = normalize(displayNumber)
      if (!key) return

      if (!targetMap.has(key)) {
        targetMap.set(key, {
          id: `order-${key}`,
          url,
          icon,
          title: String(displayNumber),
          subtitle: [],
          category: 'appsPages',
          orderSearch: String(displayNumber)
        })
      }

      const item = targetMap.get(key)
      if (!item.subtitle.includes(categoryLabel)) item.subtitle.push(categoryLabel)
    }

    const matchOrder = (order, categoryLabel, url, icon) => {
      const exactIdentifiers = [
        order?.order_id,
        order?.custom_so,
        order?.custom_toNum,
        order?.so_num,
        order?.toNum,
        order?.custom_order_id
      ]
        .map(normalize)
        .filter(Boolean)

      const hasExactMatch = exactIdentifiers.some(
        identifier => identifier === query || compact(identifier) === compactQuery
      )

      if (hasExactMatch) {
        addMatch(exactCategoriesByKey, order, categoryLabel, url, icon)

        return
      }

      const allIdentifiers = [
        ...exactIdentifiers,
        ...Object.values(order || {})
          .filter(value => ['string', 'number'].includes(typeof value))
          .map(normalize)
          .filter(Boolean)
      ]

      const hasPartialMatch = allIdentifiers.some(
        identifier => identifier.includes(query) || compact(identifier).includes(compactQuery)
      )
      if (hasPartialMatch) addMatch(partialCategoriesByKey, order, categoryLabel, url, icon)
    }

    const salesSubmittedOrders = billFacility?.salesWithPo?.data?.orders || []
    const inventorySubmittedOrders = inventory?.submittedOrders?.data?.orders || []

    if (accessibleOrderOptions.some(option => option.mainMenuId === 5 && option.menuItemId === 2)) {
      salesSubmittedOrders.forEach(order =>
        matchOrder(order, 'Submitted Cases', '/sales/submittedOrders', 'mdi:cash-check')
      )
    }

    if (accessibleOrderOptions.some(option => option.mainMenuId === 6 && option.menuItemId === 4)) {
      inventorySubmittedOrders.forEach(order =>
        matchOrder(order, 'Inventory Submitted Orders', '/inventory/submittedOrders', 'mdi:cart-plus')
      )
    }

    const finalResults = exactCategoriesByKey.size > 0 ? exactCategoriesByKey : partialCategoriesByKey

    return Array.from(finalResults.values())
      .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }))
      .slice(0, MAX_ORDER_SEARCH_RESULTS)
      .map(item => ({ ...item, subtitle: `Found in: ${item.subtitle.join(', ')}` }))
  }, [looksLikeOrderNumber, numericQuery, accessibleOrderOptions, billFacility?.salesWithPo, inventory?.submittedOrders])

  useEffect(() => {
    const query = searchValue.trim().toLowerCase()

    if (!query) {
      setOptions(
        accessibleOptions.filter(
          option =>
            !String(option.id).startsWith('forms-folder-') && !String(option.id).startsWith('resource-folder-')
        )
      )

      return
    }

    if (looksLikeOrderNumber) {
      setOptions(orderLookupOptions)

      return
    }

    const filteredOptions = accessibleOptions.filter(option => {
      const searchableText = [option.title, ...(option.keywords || [])].join(' ').toLowerCase()

      return searchableText.includes(query)
    })

    setOptions(filteredOptions)
  }, [searchValue, accessibleOptions, looksLikeOrderNumber, orderLookupOptions])
  useEffect(() => {
    if (!openDialog) {
      setSearchValue('')
    }
  }, [openDialog])
  useEffect(() => {
    setIsMounted(true)

    return () => setIsMounted(false)
  }, [])

  // Handle click event on a list item in search result
  const handleOptionClick = obj => {
    setSearchValue('')
    setOpenDialog(false)
    if (obj.url) {
      if (obj.orderSearch) {
        router.push({ pathname: obj.url, query: { orderSearch: obj.orderSearch } })
      } else if (obj.query) {
        router.push({ pathname: obj.url, query: obj.query })
      } else {
        router.push(obj.url)
      }
    }
  }

  // Handle ESC & shortcut keys keydown events
  const handleKeydown = useCallback(
    event => {
      // ** Shortcut keys to open searchbox (Ctrl + /)
      if (!openDialog && event.ctrlKey && event.which === 191) {
        setOpenDialog(true)
      }
    },
    [openDialog]
  )

  // Handle shortcut keys keyup events
  const handleKeyUp = useCallback(
    event => {
      // ** ESC key to close searchbox
      if (openDialog && event.keyCode === 27) {
        setOpenDialog(false)
      }
    },
    [openDialog]
  )
  useEffect(() => {
    document.addEventListener('keydown', handleKeydown)
    document.addEventListener('keyup', handleKeyUp)

    return () => {
      document.removeEventListener('keydown', handleKeydown)
      document.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyUp, handleKeydown])
  if (!isMounted) {
    return null
  } else {
    return (
      <Box
        ref={wrapper}
        onClick={() => !openDialog && setOpenDialog(true)}
        sx={{ display: 'flex', cursor: 'pointer', alignItems: 'center' }}
      >
        {variant === 'icon' ? (
          <IconButton color='inherit' aria-label='Open search'>
            <Icon fontSize='1.625rem' icon='tabler:search' />
          </IconButton>
        ) : (
          <>
            <IconButton color='inherit' sx={!hidden && layout === 'vertical' ? { mr: 0.5, ml: -2.75 } : {}}>
              <Icon fontSize='1.625rem' icon='tabler:search' />
            </IconButton>
            {!hidden && layout === 'vertical' ? (
              <Typography sx={{ userSelect: 'none', color: 'text.disabled' }}>Search (Ctrl+/)</Typography>
            ) : null}
          </>
        )}
        {openDialog && (
          <Dialog className="fusSearchFilter" fullWidth open={openDialog} fullScreen={fullScreenDialog} onClose={() => setOpenDialog(false)}>
            <Box sx={{ p: '10px', top: 0, width: '100%', position: 'sticky' }}>
              <Autocomplete
                autoHighlight
                disablePortal
                options={options}
                id='appBar-search'
                isOptionEqualToValue={() => true}
                onInputChange={(event, value) => setSearchValue(value)}
                onChange={(event, obj) => handleOptionClick(obj)}
                noOptionsText={
                  <NoResult value={searchValue} setOpenDialog={setOpenDialog} suggestions={accessibleOptions} />
                }
                getOptionLabel={option => option.title || ''}
                groupBy={option => (searchValue.length ? categoryTitle[option.category] : '')}
                sx={{
                  '& + .MuiAutocomplete-popper': {
                    ...(searchValue.length
                      ? {
                        overflow: 'auto',
                        maxHeight: 'calc(100vh - 69px)',
                        borderTop: `1px solid ${theme.palette.divider}`,
                        height: fullScreenDialog ? 'calc(100vh - 69px)' : 483,
                        '& .MuiListSubheader-root': { p: theme.spacing(3.75, 6, 1.75) }
                      }
                      : {
                        '& .MuiAutocomplete-listbox': { pb: 0 }
                      })
                  }
                }}
                renderInput={params => {
                  return (
                    <TextField
                      {...params}
                      value={searchValue}
                      onChange={event => setSearchValue(event.target.value)}
                      inputRef={input => {
                        if (input) {
                          if (openDialog) {
                            input.focus()
                          } else {
                            input.blur()
                          }
                        }
                      }}
                      InputProps={{
                        ...params.InputProps,
                        sx: { p: `${theme.spacing(3.75, 6)} !important`, '&.Mui-focused': { boxShadow: 0 } },
                        startAdornment: (
                          <InputAdornment position='start' sx={{ color: 'text.primary' }}>
                            <Icon fontSize='1.5rem' icon='tabler:search' />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment
                            position='end'
                            onClick={() => setOpenDialog(false)}
                            sx={{ display: 'flex', cursor: 'pointer', alignItems: 'center' }}
                          >
                            {/* {!hidden ? <Typography sx={{ mr: 2.5, color: 'text.disabled' }}>[esc]</Typography> : null} */}
                            <IconButton size='small' sx={{ p: 1 }}>
                              <Icon icon='tabler:x' fontSize='1.25rem' />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )
                }}
                renderOption={(props, option) => {
                  return searchValue.length ? (
                    <ListItem
                      {...props}
                      key={option.id}
                      className={`suggestion ${props.className}`}
                      onClick={() => handleOptionClick(option)}
                      secondaryAction={<Icon icon='tabler:corner-down-left' fontSize='1.25rem' />}
                      sx={{
                        '& .MuiListItemSecondaryAction-root': {
                          '& svg': {
                            cursor: 'pointer',
                            color: 'text.disabled'
                          }
                        }
                      }}
                    >
                      <ListItemButton
                        sx={{
                          py: 2,
                          px: `${theme.spacing(6)} !important`,
                          '& svg': { mr: 2.5, color: 'text.primary' }
                        }}
                      >
                        <Icon icon={option.icon || themeConfig.navSubItemIcon} />
                        <Box>
                          <Typography>{option.title}</Typography>
                          {option.subtitle ? (
                            <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block' }}>
                              {option.subtitle}
                            </Typography>
                          ) : null}
                        </Box>
                      </ListItemButton>
                    </ListItem>
                  ) : null
                }}
              />
            </Box>
            {searchValue.length === 0 ? (
              <Box
                sx={{
                  overflow: 'auto',
                  borderTop: `1px solid ${theme.palette.divider}`,
                  height: fullScreenDialog ? 'calc(100vh - 69px)' : '100%'
                }}
              >
                <DefaultSuggestions setOpenDialog={setOpenDialog} suggestions={options} />
              </Box>
            ) : null}
          </Dialog>
        )}
      </Box>
    )
  }
}

export default AutocompleteComponent
