import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Avatar, Typography, Button, Box, IconButton, Card, Menu, MenuItem, Tooltip, useTheme, useMediaQuery } from '@mui/material'
import { Icon } from '@iconify/react'
import ReportLocation from './components/myFacilities/ReportLocation'
import EditFacility from './components/myFacilities/EditFacility'
import AddFacility from './components/myFacilities/AddFacility'
import Head from 'next/head'
import Link from 'next/link'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { pricingRule } from 'src/hooks/settings/pricingRule'
//import { CustomFooter } from 'src/@core/layouts/utils'
import CustomChip from 'src/@core/components/mui/chip'
import {
  MaterialReactTable,
  MRT_GlobalFilterTextField,
  MRT_ShowHideColumnsMenu,
  MRT_ToggleDensePaddingButton,
  MRT_ToggleFiltersButton,
} from 'material-react-table'
import toast from 'react-hot-toast'

const COLORS = {
  brand: {
    yellow: '#fdb615',
    teal: '#083A4A',
  },
  surface: {
    head: '#F5F6F4',
    white: '#fff',
    rowHover: '#F5F5F5',
    inputBg: '#fafafa',
    inputHover: '#f5f5f5',
    headerExportFill: 'FFE0E0E0',
  },
  text: {
    black: '#000',
    primary: '#111',
    muted: '#333',
    faint: '#999',
    disabled: '#bbb',
    white: 'white',
  },
  border: {
    divider: '#D7DDE8',
    pinned: '#E5E7EB',
  },
  overlay: {
    hover: 'rgba(0, 0, 0, 0.06)',
    disabled: 'rgba(0, 0, 0, 0.38)',
    pinShadowStrong: 'rgba(15, 23, 42, 0.35)',
    pinShadowSoft: 'rgba(15, 23, 42, 0.25)',
  },
  status: {
    idn: { bg: '#E0EDFB', fg: '#1976D2' },
    gpo: { bg: '#E8F8EE', fg: '#28C76F' },
    opportunity: '#d32f2f',
  },
}
//
const AVATAR_PALETTE = [
  { bg: 'rgba(253, 182, 21, 0.85)', fg: '#1A3500' },
  { bg: '#C5D2DD', fg: '#1A3654' },
  { bg: 'rgba(8, 58, 74, 0.78)', fg: '#FFFFFF' },
  { bg: '#A8BBD1', fg: '#0E2B4D' },

  { bg: '#D1DCE0', fg: '#083A4A' },
  { bg: '#DDE0E3', fg: '#3A4554' },
]

const getFacilityAvatarColor = (rowIndex) =>
  AVATAR_PALETTE[((rowIndex % AVATAR_PALETTE.length) + AVATAR_PALETTE.length) % AVATAR_PALETTE.length]

const getFacilityInitials = (name) => {
  const cleaned = String(name || '').replace(/[^A-Za-z0-9 ]/g, ' ').trim()
  if (!cleaned) return 'F'
  const words = cleaned.split(/\s+/).filter((w) => !/^\d+$/.test(w))
  const source = words.length ? words : cleaned.split(/\s+/)
  const letters = source.map((w) => w[0]).join('').toUpperCase()

  return letters.slice(0, 2) || 'F'
}

const formatCurrency = (value) => {
  const num = Number(value)

  if (!Number.isFinite(num) || num === 0) return null

  return num.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

let exportDependenciesPromise

const loadExportDependencies = async () => {
  if (!exportDependenciesPromise) {
    exportDependenciesPromise = Promise.all([
      import('exceljs'),
      import('file-saver'),
    ]).then(([excelJsModule, fileSaverModule]) => ({
      ExcelJS: excelJsModule.default || excelJsModule,
      saveAs: fileSaverModule.saveAs || fileSaverModule.default,
    }))
  }

  return exportDependenciesPromise
}

const exportToExcel = async (data, filename) => {
  const { ExcelJS, saveAs } = await loadExportDependencies()
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Facilities')

  worksheet.columns = [
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Address', key: 'street', width: 35 },
    { header: 'City', key: 'city', width: 15 },
    { header: 'State', key: 'state', width: 10 },
    { header: 'Zip', key: 'zipcode', width: 12 },
    { header: 'IDN', key: 'idn', width: 15 },
    { header: 'GPO', key: 'gpo', width: 15 },
    { header: 'Opportunity', key: 'opportunity', width: 20 },
    { header: 'YTD Sales', key: 'ytd_sales', width: 15 },
    { header: 'Region', key: 'region', width: 15 },
    { header: 'Pricing', key: 'pricing', width: 15 },
  ]

  const headerRow = worksheet.getRow(1)
  headerRow.font = { bold: true }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.surface.headerExportFill } }

  data.forEach((row) => {
    worksheet.addRow(row)
  })

  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), `${filename}.xlsx`)
}

const PREFS_KEY = 'myfacilities_prefs'

const loadPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}
  } catch {
    return {}
  }
}

const savePrefs = (patch) => {
  try {
    const current = loadPrefs()
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...current, ...patch }))
  } catch { }
}

const columnActionMenuItemSx = {
  mx: 1,
  my: 0.25,
  borderRadius: '6px',
  backgroundColor: 'transparent !important',
  color: COLORS.text.primary,
  '&.MuiButtonBase-root': {
    backgroundColor: 'transparent !important',
  },
  '& .MuiListItemIcon-root': {
    color: 'inherit !important',
  },
  '& .MuiSvgIcon-root': {
    color: 'inherit !important',
  },
  '& .MuiTypography-root, & .MuiListItemText-root, & > .MuiBox-root, & > .MuiBox-root *': {
    backgroundColor: 'transparent !important',
    color: 'inherit !important',
  },
  '&:hover, &.Mui-focusVisible, &.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': {
    backgroundColor: `${COLORS.overlay.hover} !important`,
    color: `${COLORS.text.primary} !important`,
  },
  '&.Mui-disabled': {
    backgroundColor: 'transparent !important',
    color: `${COLORS.overlay.disabled} !important`,
  },
  '&.Mui-disabled .MuiListItemIcon-root, &.Mui-disabled .MuiSvgIcon-root, &.Mui-disabled .MuiTypography-root, &.Mui-disabled .MuiListItemText-root': {
    color: `${COLORS.overlay.disabled} !important`,
  },
}

const stickyActionsHeaderSx = {
  position: 'sticky',
  right: 0,
  zIndex: 4,
  backgroundColor: `${COLORS.surface.white} !important`,
  borderBottom: 'none !important',
  backgroundImage: 'none',
  boxShadow: 'none',
  '&::before, &::after': {
    display: 'none',
  },
}

const stickyActionsBodyCellSx = {
  position: 'sticky',
  right: 0,
  zIndex: 2,
  backgroundColor: `${COLORS.surface.white} !important`,
  backgroundImage: 'none',
  transition: 'none !important',
  borderRight: 'none !important',
  boxShadow: 'none',
  '&::before, &::after': {
    display: 'none',
  },
  '&, &:hover, &.MuiTableCell-root, &.MuiTableCell-root:hover': {
    outline: 'none !important',
  },
}

const getPinnedLeftBoxShadow = (column) =>
  column.getIsPinned() === 'left' && column.getIsLastColumn?.('left')
    ? `8px 0 14px -12px ${COLORS.overlay.pinShadowStrong}`
    : 'none'

const pinnedColumnOverlayResetSx = {
  '&[data-pinned="true"]': {
    opacity: '1 !important',
  },
  '&[data-pinned="true"]::before, &[data-pinned="true"]:before': {
    backgroundColor: 'transparent !important',
    backgroundImage: 'none !important',
    boxShadow: 'none !important',
  },
}

const showHideColumnsMenuListSx = {
  '& .MuiMenuItem-root': {
    backgroundColor: 'transparent !important',
    color: COLORS.text.primary,
  },
  '& .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root.Mui-selected:hover': {
    backgroundColor: 'transparent !important',
    color: COLORS.text.primary,
  },
  '& .MuiMenuItem-root > .MuiBox-root, & .MuiMenuItem-root > .MuiBox-root svg': {
    background: 'transparent !important',
    color: 'inherit !important',
  },
  '& .MuiMenuItem-root:hover > .MuiBox-root, & .MuiMenuItem-root:hover > .MuiBox-root svg': {
    background: 'transparent !important',
    color: 'inherit !important',
  },
  '& .MuiFormControlLabel-root': {
    ml: 0,
    mr: 0,
    width: '100%',
  },
  '& .MuiFormControlLabel-label': {
    background: 'transparent !important',
    color: COLORS.text.primary,
  },
  '& > .MuiBox-root > .MuiButton-root:nth-of-type(2)': {
    display: 'none',
  },
  '& .MuiMenuItem-root > .MuiBox-root > .MuiBox-root': {
    display: 'none',
  },
}

const facilityBadgeSx = {
  maxWidth: '100%',
  height: 24,
  borderRadius: '999px !important',
  fontWeight: 700,
  textTransform: 'capitalize',
  '& .MuiChip-label': {
    px: 1.5,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
}

const facilityAutocompleteFilterSx = {
  width: '100%',
  minWidth: 'unset',
  '& .MuiOutlinedInput-root': {
    borderRadius: '6px',
    backgroundColor: '#fafafa',
    fontSize: '0.875rem',
    padding: '0 28px 0 8px',
    '&:hover': {
      backgroundColor: '#f5f5f5',
    },
  },
  '& .MuiAutocomplete-input': {
    padding: '4px 4px !important',
    textOverflow: 'ellipsis',
  },
  '& .MuiOutlinedInput-input::placeholder': {
    color: '#999',
    opacity: 1,
  },
}

const MyFacilitiesShowHideColumnsButton = ({ table }) => {
  const [anchorEl, setAnchorEl] = useState(null)
  const density = table.getState().density
  const ViewColumnIcon = table?.options?.icons?.ViewColumnIcon
  const menuBackgroundColor = table?.options?.mrtTheme?.menuBackgroundColor || COLORS.surface.white
  const label = table?.options?.localization?.showHideColumns || 'Show/Hide Columns'

  return (
    <>
      <Tooltip title={label}>
        <IconButton aria-label={label} onClick={(event) => setAnchorEl(event.currentTarget)}>
          {ViewColumnIcon ? <ViewColumnIcon /> : <Icon icon='tabler:layout-columns' />}
        </IconButton>
      </Tooltip>
      {anchorEl && (
        <MRT_ShowHideColumnsMenu
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          table={table}
          MenuListProps={{
            dense: density === 'compact',
            sx: {
              backgroundColor: menuBackgroundColor,
              ...showHideColumnsMenuListSx,
            },
          }}
        />
      )}
    </>
  )
}

const RowActionMenu = ({ row, detailHref, myRoleId, onEdit }) => {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  // Build link into the pricing rule page targeted to the clicked facility
  const canManagePricing = [1, 22, 17].includes(myRoleId)
  const facilityIdForPricing = row?.fusion_facility_id ?? row?.id
  const pricingHref = facilityIdForPricing
    ? `/settings/?tab=pricing&facilityId=${encodeURIComponent(facilityIdForPricing)}`
    : null

  return (
    <>
      <IconButton
        size='small'
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          '& svg': {
            color: `${COLORS.text.black} !important`,
          },
        }}
      >
        <Icon icon='tabler:dots-vertical' />
      </IconButton>
      <Menu
        keepMounted
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ style: { minWidth: '8rem' } }}
      >
        {detailHref && (
          <MenuItem
            component={Link}
            href={detailHref}
            sx={{ '& svg': { mr: 2 } }}
            onClick={() => setAnchorEl(null)}
          >
            <Icon icon='tabler:eye' fontSize={20} />
            View
          </MenuItem>
        )}
        {/* edit button */}
        {/* admin (1), contract national (22), contract regional (17) */}
        {[1, 22, 17].includes(myRoleId) && (
          <MenuItem
            sx={{ '& svg': { mr: 2 } }}
            onClick={() => {
              setAnchorEl(null)
              onEdit(row)
            }}
          >
            <Icon icon='tabler:edit' fontSize={20} />
            Edit
          </MenuItem>
        )}
        {/* links to Pricing Rule for a facility */}
        {/* same gt as admin 1, contract national 22, contract regional 17 */}
        {canManagePricing && facilityIdForPricing && (
          <MenuItem
            component={Link}
            href={{
              pathname: '/settings/',
              query: {
                impersonateUserTab: 'pricingRule',
                facilityId: String(facilityIdForPricing),
              },
            }}
            sx={{ '& svg': { mr: 2 } }}
            onClick={() => setAnchorEl(null)}
          >
            <Icon icon='tabler:currency-dollar' fontSize={20} />
            Manage Pricing
          </MenuItem>
        )}
      </Menu>
    </>
  )
}

const MemoRowActionMenu = React.memo(RowActionMenu)

const encodeFacilityRouteId = value => {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  const normalizedValue = String(value)

  try {
    if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
      return window.btoa(normalizedValue)
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(normalizedValue, 'ascii').toString('base64')
    }
  } catch (error) {
  }

  return normalizedValue
}

const getStableFacilityRowId = (facility) =>
  facility?._rowId ||
  String(
    facility?.fusion_facility_id ??
    facility?.number ??
    `${facility?.name || 'facility'}-${facility?.street || 'address'}`
  )

const createFacilitySearchText = (facility) =>
  [
    facility?.name,
    facility?.street,
    facility?.city,
    facility?.state,
    facility?.zipcode,
    facility?.idn,
    facility?.gpo,
    facility?.opportunity,
    facility?.ytd_sales,
    facility?.region,
  ]
    .filter((value) => value !== undefined && value !== null && value !== '')
    .join(' ')
    .toLowerCase()

const normalizeFacilityForTable = (facility) => ({
  ...facility,
  _rowId: getStableFacilityRowId(facility),
  _formattedOpportunity: formatCurrency(facility?.opportunity),
  _formattedYtdSales: formatCurrency(facility?.ytd_sales),
  _searchText: createFacilitySearchText(facility),
  _sortableAddress: facility?.street ?? '',
  _sortableName: facility?.name ?? '',
})

const getSortableFacilityValue = (row, columnId) => {
  if (columnId === 'address') return row?._sortableAddress ?? ''
  if (columnId === 'name') return row?._sortableName ?? ''

  const value = row?.[columnId]

  if (value === undefined || value === null) return ''

  return value
}

const compareFacilitySortValues = (leftValue, rightValue) => {
  const leftNumber = Number(leftValue)
  const rightNumber = Number(rightValue)
  const leftIsNumber = Number.isFinite(leftNumber) && `${leftValue}`.trim() !== ''
  const rightIsNumber = Number.isFinite(rightNumber) && `${rightValue}`.trim() !== ''

  if (leftIsNumber && rightIsNumber) {
    return leftNumber - rightNumber
  }

  return String(leftValue).localeCompare(String(rightValue), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

const INITIAL_VISIBLE_ROWS = 15
const LOAD_MORE_ROWS = 15
const SEARCH_CHECKBOX_ALIGN_OFFSET = 26

const Myfacilities = () => {
  const facilities = useMyFacilities()
  const pricing = pricingRule()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.down('md'))

  const facilitiesData = useMemo(() => facilities?.myFacilities?.facilities || [], [facilities?.myFacilities?.facilities])

  const myRoleId = localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData'))?.my_role_id : null

  const savedPrefs = useMemo(() => loadPrefs(), [])

  const [anchorEl, setAnchorEl] = useState(null)
  const [searchText, setSearchText] = useState('')

  const [selectedFacility, setSelectedFacility] = useState(null)
  const [editSelectedFacility, setEditSelectedFacility] = useState(null)

  const [openReportModal, setOpenReportModal] = useState(false)
  const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
  const [openAddFacilityModal, setOpenAddFacilityModal] = useState(false)

  const [facilityRefreshState, setFacilityRefreshState] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  const [columnFilters, setColumnFilters] = useState([])
  const [exportAnchor, setExportAnchor] = useState(null)
  const [columnVisibility, setColumnVisibility] = useState(savedPrefs.columnVisibility ?? {})
  const [density, setDensity] = useState(savedPrefs.density ?? 'compact')
  const [columnSizing, setColumnSizing] = useState(savedPrefs.columnSizing ?? {})
  const [sorting, setSorting] = useState([])
  const [visibleRowCount, setVisibleRowCount] = useState(INITIAL_VISIBLE_ROWS)
  const tableContainerRef = useRef(null)
  const touchStartYRef = useRef(null)
  const lastLoadMoreAtRef = useRef(0)

  // import a single facility current price list via xlsx.
  const handleDownloadFacilityPricing = useCallback((row) => {
    const facilityId = row?.fusion_facility_id ?? row?.id
    if (!facilityId) return
    pricing.downloadPricing(facilityId, row?.name || 'facility')
  }, [pricing])

  const finalFacilitiesData = useMemo(() => {
    return facilitiesData.map(normalizeFacilityForTable)
  }, [facilitiesData])

  const regionOptions = useMemo(() => {
    const unique = new Set()
    facilitiesData.forEach((f) => {
      if (f?.region) unique.add(String(f.region))
    })

    return Array.from(unique).sort((a, b) => a.localeCompare(b))
  }, [facilitiesData])

  const pricingOptions = useMemo(() => {
    const unique = new Set()
    facilitiesData.forEach((f) => {
      if (f?.pricing) unique.add(String(f.pricing))
    })

    return Array.from(unique).sort((a, b) => a.localeCompare(b))
  }, [facilitiesData])

  const getFacilityDetailHref = React.useCallback((facility) => {
    const facilityId = facility?.fusion_facility_id

    if (facilityId === undefined || facilityId === null || facilityId === '') {
      return null
    }

    return `/myteam/facilities/${encodeFacilityRouteId(facilityId)}/`
  }, [])


  const handleOpenReportModal = (row) => {
    setAnchorEl(null)
    setSelectedFacility(row)
    setOpenReportModal(true)
  }

  const handleCloseReportModal = () => {
    setSelectedFacility(null)
    setOpenReportModal(false)
  }

  useEffect(() => {
    if (myRoleId === 17) {
      facilities.fetchFilteredContractRegionalFacilities()
    } else if (myRoleId === 22) {
      facilities.fetchContractNationalFacilities()
    } else {
      facilities.fetchMyFacilities()
    }

    // Avoid fetch loops from the unstable context object identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myRoleId, facilityRefreshState])

  const handleOpenEditFacilityModal = React.useCallback(async (facility) => {
    setAnchorEl(null)
    const res = await facilities.getEditFacilityLive(facility.number)

    const liveFacilities = res?.data?.facilities

    const hasLiveData = Boolean(
      liveFacilities?.customerInfo?.customer_name &&
      Array.isArray(liveFacilities?.address) &&
      liveFacilities.address.length > 0
    )

    if (res?.messageCode === 200 && res?.messageType === 'success' && hasLiveData) {
      setEditSelectedFacility(res?.data)
      setOpenEditFacilityModal(true)

      return
    }

    setEditSelectedFacility(null)
    setOpenEditFacilityModal(false)
    toast.error(
      res?.message || `Unable to load live Fishbowl data for facility #${facility.number}.`
    )
  }, [facilities])
  const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


  const handleOpenAddFacilityModal = () => setOpenAddFacilityModal(true)
  const handleCloseAddFacilityModal = () => setOpenAddFacilityModal(false)

  const handleClick = (event, row) => {
    setSelectedFacility(row)
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        Cell: ({ row }) => {
          const detailHref = getFacilityDetailHref(row.original)
          const avatarSize = density === 'compact' ? 30 : density === 'spacious' ? 40 : 34
          const avatarColor = getFacilityAvatarColor(row.index)

          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: density === 'compact' ? 1.5 : 2, overflow: 'hidden', minWidth: 0 }}>
              <Avatar
                sx={{
                  width: avatarSize,
                  height: avatarSize,
                  minWidth: avatarSize,
                  fontWeight: 800,
                  fontSize: density === 'compact' ? '0.72rem' : '0.82rem',
                  letterSpacing: '0.5px',
                  flexShrink: 0,
                  backgroundColor: avatarColor.bg,
                  color: avatarColor.fg,
                }}
              >
                {getFacilityInitials(row.original.name)}
              </Avatar>

              <Tooltip title={row.original.name || ''} placement="top-start" enterDelay={400}>
                <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                  {detailHref ? (
                    <Link href={detailHref} style={{ textDecoration: 'none' }}>
                      <Typography
                        onClick={(event) => event.stopPropagation()}
                        noWrap
                        sx={{
                          color: 'text.secondary',
                          fontWeight: 500,
                          fontSize: '0.925rem',
                          '&:hover': { color: 'primary.main' }
                        }}
                      >
                        {row.original.name}
                      </Typography>
                    </Link>
                  ) : (
                    <Typography
                      noWrap
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 500,
                        fontSize: '0.925rem',
                      }}
                    >
                      {row.original.name}
                    </Typography>
                  )}
                </Box>
              </Tooltip>
            </Box>
          )
        },
        size: 290,
      },

      {
        accessorFn: (row) => `${row.city}, ${row.state} ${row.zipcode} YTD`,
        id: 'address',
        header: 'Address',
        Cell: ({ row }) => (
          <Tooltip title={row.original.street || ''} placement="top-start" enterDelay={400}>
            <Typography noWrap variant="body2" sx={{ color: 'text.primary' }}>
              {row.original.street}
            </Typography>
          </Tooltip>
        ),
        size: 165,
      },

      {
        accessorKey: 'city',
        header: 'City',
        grow: false,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.city}
          </Typography>
        ),
        size: 130,
      },
      {
        accessorKey: 'state',
        header: 'State',
        grow: false,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.state}
          </Typography>
        ),
        size: 140,
      },
      {
        accessorKey: 'zipcode',
        header: 'Zip',
        grow: false,
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.zipcode}
          </Typography>
        ),
        size: 120,
      },
      {
        accessorKey: 'idn',
        header: 'IDN',
        grow: false,
        Cell: ({ row }) =>
          row.original.idn ? (
            <Tooltip title={row.original.idn} placement="top-start" enterDelay={400}>
              <CustomChip
                rounded
                size='small'
                label={row.original.idn}
                sx={{
                  ...facilityBadgeSx,
                  backgroundColor: `${COLORS.status.idn.bg} !important`,
                  color: `${COLORS.status.idn.fg} !important`,
                  '& .MuiChip-label': {
                    ...facilityBadgeSx['& .MuiChip-label'],
                    color: `${COLORS.status.idn.fg} !important`,
                  },
                }}
              />
            </Tooltip>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>-</Typography>
          ),
        size: 160,
      },
      {
        accessorKey: 'gpo',
        header: 'GPO',
        grow: false,
        Cell: ({ row }) =>
          row.original.gpo ? (
            <Tooltip title={row.original.gpo} placement="top-start" enterDelay={400}>
              <CustomChip
                rounded
                size='small'
                label={row.original.gpo}
                sx={{
                  ...facilityBadgeSx,
                  backgroundColor: `${COLORS.status.gpo.bg} !important`,
                  color: `${COLORS.status.gpo.fg} !important`,
                  '& .MuiChip-label': {
                    ...facilityBadgeSx['& .MuiChip-label'],
                    color: `${COLORS.status.gpo.fg} !important`,
                  },
                }}
              />
            </Tooltip>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>-</Typography>
          ),
        size: 160,
      },
      {
        accessorKey: 'opportunity',
        header: 'Opportunity',
        grow: false,
        Header: () => (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            Opportunity
            <Tooltip title='The average sales price multiplied by case volume for the last 4 quarters'>
              <Box
                component='span'
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: '#9CA3AF',
                  cursor: 'pointer',
                  transform: 'translateY(-1px)',
                }}
              >
                <Icon icon='mdi:information' fontSize={16} />
              </Box>
            </Tooltip>
          </Box>
        ),
        Cell: ({ row }) => {
          const formatted = row.original._formattedOpportunity

          return formatted ? (
            <Typography sx={{ color: COLORS.status.opportunity, fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.2px' }}>
              {formatted}
            </Typography>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>-</Typography>
          )
        },
        size: 200,
      },
      {
        accessorKey: 'ytd_sales',
        header: 'YTD Sales',
        grow: false,
        Cell: ({ row }) => {
          const formatted = row.original._formattedYtdSales

          return formatted ? (
            <Typography sx={{ color: COLORS.status.gpo.fg, fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.2px' }}>
              {formatted}
            </Typography>
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>-</Typography>
          )
        },
        size: 175,
      },
      {
        accessorKey: 'region',
        header: 'Region',
        grow: false,
        filterVariant: 'autocomplete',
        filterSelectOptions: regionOptions,
        muiFilterAutocompleteProps: {
          size: 'small',
          sx: facilityAutocompleteFilterSx,
        },
        Header: () => (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            Region
            <Tooltip title='The region where this facility last placed a sale'>
              <Box
                component='span'
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: '#9CA3AF',
                  cursor: 'pointer',
                  transform: 'translateY(-1px)',
                }}
              >
                <Icon icon='mdi:information' fontSize={16} />
              </Box>
            </Tooltip>
          </Box>
        ),
        Cell: ({ row }) => (
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {row.original.region || '-'}
          </Typography>
        ),
        size: 130,
      },
      {
        accessorKey: 'pricing',
        header: 'Pricing',
        grow: false,
        filterVariant: 'autocomplete',
        filterSelectOptions: pricingOptions,
        muiFilterAutocompleteProps: {
          size: 'small',
          sx: facilityAutocompleteFilterSx,
        },
        // Click on the pricing tier, downloads that facility current price list as xlsx. Same handler
        Cell: ({ row }) => {
          const tier = row.original.pricing
          if (!tier || tier === '-') {
            return (
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>-</Typography>
            )
          }

          return (
            <Typography
              component="span"
              variant="body2"
              role="button"
              tabIndex={0}
              title={`Export ${row.original.name || 'facility'}'s ${tier} pricing as XLSX`}
              onClick={(e) => {
                e.stopPropagation()
                handleDownloadFacilityPricing(row.original)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.stopPropagation()
                  handleDownloadFacilityPricing(row.original)
                }
              }}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                color: 'text.primary',
                cursor: 'pointer',
                transition: 'color 0.15s',
                '&:hover': {
                  color: '#1d6f42',
                  '& .pt-export-icon': { opacity: 1 },
                },
                '&:focus-visible': {
                  outline: '2px solid #fdb615',
                  outlineOffset: '2px',
                  borderRadius: '4px',
                },
              }}
            >
              {tier}
              <Icon
                icon="mdi:download-outline"
                fontSize={14}
                className="pt-export-icon"
                style={{ opacity: 0.35, transition: 'opacity 0.15s' }}
              />
            </Typography>
          )
        },
        size: 130,
      },
    ],
    [getFacilityDetailHref, density, regionOptions, pricingOptions, handleDownloadFacilityPricing],
  );

  const memoizedColumns = useMemo(() => columns || [], [columns])

  const memoizedData = useMemo(
    () => (Array.isArray(finalFacilitiesData) ? finalFacilitiesData : []),
    [finalFacilitiesData]
  )

  const [globalFilterInput, setGlobalFilterInput] = useState('');
  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    if (globalFilterInput === globalFilter) return
    const timer = setTimeout(() => setGlobalFilter(globalFilterInput), 150)

    return () => clearTimeout(timer)
  }, [globalFilterInput, globalFilter]);

  const filteredData = useMemo(() => {
    let data = memoizedData;

    if (globalFilter) {
      const lowercasedFilter = globalFilter.toLowerCase();
      data = data.filter((row) => row._searchText.includes(lowercasedFilter));
    }

    if (columnFilters.length > 0) {
      columnFilters.forEach(({ id, value }) => {
        if (!value) return;
        data = data.filter((row) => {
          let fieldValue;
          if (id === 'address') {
            fieldValue = row.street;
          } else {
            fieldValue = row[id];
          }

          if (!fieldValue) return false;

          return fieldValue.toString().toLowerCase().includes(value.toString().toLowerCase());
        });
      });
    }

    return data;
  }, [memoizedData, globalFilter, columnFilters]);

  const sortedData = useMemo(() => {
    const sortedRows = [...filteredData]

    sortedRows.sort((leftRow, rightRow) => {
      if (!sorting.length) {
        return compareFacilitySortValues(leftRow._sortableName, rightRow._sortableName)
      }

      for (const sort of sorting) {
        const leftValue = getSortableFacilityValue(leftRow, sort.id)
        const rightValue = getSortableFacilityValue(rightRow, sort.id)
        const comparison = compareFacilitySortValues(leftValue, rightValue)

        if (comparison !== 0) {
          return sort.desc ? -comparison : comparison
        }
      }

      return 0
    })

    return sortedRows
  }, [filteredData, sorting]);

  const visibleData = useMemo(
    () => sortedData.slice(0, visibleRowCount),
    [sortedData, visibleRowCount]
  )

  const selectedCount = useMemo(
    () => Object.values(rowSelection).filter(Boolean).length,
    [rowSelection]
  )

  const getSelectedRowsForExport = useCallback(
    () => sortedData.filter((row) => rowSelection[getStableFacilityRowId(row)]),
    [rowSelection, sortedData]
  )

  const handleExportAllData = useCallback(
    () => exportToExcel(memoizedData, 'Facilities_All_Data'),
    [memoizedData]
  )

  const handleExportFilteredRows = useCallback(
    () => exportToExcel(filteredData, 'Facilities_Filtered'),
    [filteredData]
  )

  const handleExportSelectedRows = useCallback(
    () => exportToExcel(getSelectedRowsForExport(), 'Facilities_Selected'),
    [getSelectedRowsForExport]
  )

  const memoizedInitialState = useMemo(
    () => ({
      showGlobalFilter: true,
      showColumnFilters: true,
      ...(!isMobile && {
        columnPinning: { left: ['mrt-row-select', 'name'] },
      }),
    }),
    [isMobile]
  )

  const loadMoreRows = useCallback(() => {
    const now = Date.now()

    if (now - lastLoadMoreAtRef.current < 200) {
      return
    }

    lastLoadMoreAtRef.current = now
    setVisibleRowCount((currentCount) =>
      currentCount >= sortedData.length
        ? currentCount
        : Math.min(currentCount + LOAD_MORE_ROWS, sortedData.length)
    )
  }, [sortedData.length])

  const maybeLoadMoreRows = useCallback((container) => {
    if (!container || visibleRowCount >= sortedData.length) {
      return
    }

    const { scrollHeight, scrollTop, clientHeight } = container
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    const hasScrollableOverflow = scrollHeight > clientHeight + 1

    if (!hasScrollableOverflow || distanceFromBottom <= 300) {
      loadMoreRows()
    }
  }, [loadMoreRows, sortedData.length, visibleRowCount])

  const handleTableScroll = useCallback((event) => {
    maybeLoadMoreRows(event.currentTarget)
  }, [maybeLoadMoreRows])

  const handleTableWheel = useCallback((event) => {
    if (event.deltaY <= 0) {
      return
    }

    maybeLoadMoreRows(event.currentTarget)
  }, [maybeLoadMoreRows])

  const handleTableTouchStart = useCallback((event) => {
    touchStartYRef.current = event.touches?.[0]?.clientY ?? null
  }, [])

  const handleTableTouchMove = useCallback((event) => {
    const currentY = event.touches?.[0]?.clientY

    if (currentY == null || touchStartYRef.current == null) {
      return
    }

    const deltaY = touchStartYRef.current - currentY
    touchStartYRef.current = currentY

    if (deltaY <= 8) {
      return
    }

    maybeLoadMoreRows(event.currentTarget)
  }, [maybeLoadMoreRows])

  const handleTableTouchEnd = useCallback(() => {
    touchStartYRef.current = null
  }, [])

  useEffect(() => {
    setVisibleRowCount(
      Math.min(INITIAL_VISIBLE_ROWS, sortedData.length || INITIAL_VISIBLE_ROWS)
    )
  }, [globalFilter, columnFilters, sorting, sortedData.length])

  useEffect(() => {
    savePrefs({ columnVisibility })
  }, [columnVisibility])

  useEffect(() => {
    savePrefs({ density })
  }, [density])

  useEffect(() => {
    if (Object.keys(columnSizing).length) savePrefs({ columnSizing })
  }, [columnSizing])

  return (
    <div>

      <Head>
        <title>{`My Facilities - Fusion Orthopedics`}</title>

        <meta
          name="myFacilities"
          content={`My Facilities - Fusion Orthopedics`}
        />
      </Head>
      <Box className="general-header-title">
        <Typography className="content-header-title" variant='h2' sx={{ pb: 2 }}>
          My Facilities <small>Add & Edit Facilities From Here</small>
        </Typography>
      </Box>

      <Card sx={{ p: 0, overflow: 'hidden', width: '100%', maxWidth: '100%', minWidth: 0 }}>
        <Box className="cus-tabel-data cus-fus-table" sx={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
          <MaterialReactTable
            key={`myfacilities-table-${density}`}
            columns={memoizedColumns}
            data={visibleData}
            getRowId={getStableFacilityRowId}
            defaultColumn={{ enablePinning: false }}
            defaultDisplayColumn={{ enablePinning: false }}
            layoutMode="grid"
            memoMode="cells"
            initialState={memoizedInitialState}
            positionActionsColumn="last"
            enableSorting
            enablePagination={false}
            enableGlobalFilter
            enableToolbarInternalActions={!isMobile}
            enableColumnActions={true}
            enableDensityToggle={true}
            enableFullScreenToggle={false}
            enableColumnFilters={!isMobile}
            enableStickyHeader
            enableRowActions={true}
            enableRowSelection={true}
            enableColumnResizing
            enableColumnPinning={!isMobile}
            muiSelectCheckboxProps={{
              disableRipple: true,
              disableTouchRipple: true,
              disableFocusRipple: true,
            }}
            muiSelectAllCheckboxProps={({ table }) => ({
              disableRipple: true,
              disableTouchRipple: true,
              disableFocusRipple: true,
              onChange: () => {
                const anySelected = table.getIsSomeRowsSelected() || table.getIsAllRowsSelected()
                if (anySelected) {
                  table.resetRowSelection()
                } else {
                  table.toggleAllRowsSelected(true)
                }
              },
            })}
            muiResizeHandleProps={{
              sx: {
                backgroundColor: 'transparent',
                borderWidth: 0,
                width: '10px',
                minWidth: '10px',
                height: '100%',
                borderRadius: 0,
                opacity: 0,
                transition: 'opacity 0.15s ease-in-out',
                '&:hover, &:active': {
                  backgroundColor: 'transparent',
                  borderWidth: 0,
                  width: '10px',
                  minWidth: '10px',
                  opacity: 0,
                },
              },
            }}
            state={{ globalFilter: globalFilterInput, rowSelection, columnFilters, columnVisibility, density, columnSizing, sorting, isLoading: facilities.loading }}
            onColumnSizingChange={setColumnSizing}
            onGlobalFilterChange={setGlobalFilterInput}
            onRowSelectionChange={setRowSelection}
            onSortingChange={setSorting}
            onColumnFiltersChange={(updater) => {
              const newFilters = typeof updater === 'function' ? updater(columnFilters) : updater;
              setColumnFilters(newFilters);
            }}
            onColumnVisibilityChange={setColumnVisibility}
            onDensityChange={setDensity}
            displayColumnDefOptions={{
              'mrt-row-select': {
                enablePinning: false,
                size: 44,
                muiTableHeadCellProps: {
                  sx: {
                    ...pinnedColumnOverlayResetSx,
                    backgroundColor: `${COLORS.surface.head} !important`,
                    position: 'sticky !important',
                    top: '-20px !important',

                    zIndex: 21,
                    borderBottom: 'none',
                  },
                },
                muiTableBodyCellProps: {
                  sx: {
                    ...pinnedColumnOverlayResetSx,
                    backgroundColor: `${COLORS.surface.white} !important`,
                    transition: 'none !important',
                    'tr:hover &': { backgroundColor: `${COLORS.surface.rowHover} !important` },
                  },
                },
              },
              'mrt-row-actions': {
                header: '',
                size: 50,
                enablePinning: false,
                muiTableHeadCellProps: {
                  sx: { ...stickyActionsHeaderSx, '& *': { display: 'none' } },
                },
                muiTableBodyCellProps: {
                  sx: stickyActionsBodyCellSx,
                },
              },
            }}
            muiColumnActionsButtonProps={{
              sx: {
                color: COLORS.text.black,
                width: '1.5rem',
                height: '1.5rem',
                p: '2px',
                m: 0,
                '& .MuiSvgIcon-root': {
                  color: `${COLORS.text.black} !important`,
                },
              },
            }}
            renderColumnActionsMenuItems={({ internalColumnMenuItems, table }) =>
              React.Children.toArray(internalColumnMenuItems)
                .filter((menuItem) => {
                  if (!React.isValidElement(menuItem)) {
                    return true
                  }

                  return ![
                    table.options.localization.pinToLeft,
                    table.options.localization.pinToRight,
                    table.options.localization.unpin,
                  ].includes(menuItem.props?.label)
                })
                .map((menuItem) =>
                  React.isValidElement(menuItem)
                    ? React.cloneElement(menuItem, {
                      sx: [menuItem.props?.sx, columnActionMenuItemSx],
                    })
                    : menuItem
                )
            }
            renderToolbarInternalActions={({ table }) =>
              isMobile ? null : (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <MRT_ToggleFiltersButton table={table} />
                  <MyFacilitiesShowHideColumnsButton table={table} />
                  <MRT_ToggleDensePaddingButton table={table} />
                </Box>
              )
            }

            renderRowActions={({ row }) => {
              const detailHref = getFacilityDetailHref(row.original)

              return (
                <MemoRowActionMenu
                  row={row.original}
                  detailHref={detailHref}
                  myRoleId={myRoleId}
                  onEdit={handleOpenEditFacilityModal}
                />
              )
            }}
            positionToolbarAlertBanner="none"
            positionGlobalFilter={isMobile ? 'none' : 'left'}
            globalFilterFn="includesString"
            muiSearchTextFieldProps={{
              size: isMobile ? 'medium' : 'small',
              sx: {
                width: isMobile ? '100%' : isTablet ? '340px' : '400px',
                minWidth: isMobile ? 0 : '300px',
                maxWidth: isMobile ? 'none' : isTablet ? '340px' : '400px',
                flex: isMobile ? '1 1 auto' : 'unset',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '6px',
                  backgroundColor: COLORS.surface.inputBg,
                  '&:hover': {
                    backgroundColor: COLORS.surface.inputHover,
                  },
                },
              },
              value: globalFilterInput,
              onChange: (e) => {
                setGlobalFilterInput(e.target.value);
              },
            }}
            muiFilterTextFieldProps={{
              size: 'small',
              placeholder: 'Filter',
              sx: {
                width: '100%',
                minWidth: 'unset',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '6px',
                  backgroundColor: COLORS.surface.inputBg,
                  fontSize: '0.875rem',
                  '&:hover': {
                    backgroundColor: COLORS.surface.inputHover,
                  },
                },
                '& .MuiOutlinedInput-input': {
                  textOverflow: 'ellipsis',
                },
                '& .MuiOutlinedInput-input::placeholder': {
                  color: COLORS.text.faint,
                  opacity: 1,
                },
              },
              variant: 'outlined',
            }}
            muiTablePaperProps={{
              sx: { backgroundColor: 'transparent', boxShadow: 'none' },
            }}
            muiTableContainerProps={{
              ref: tableContainerRef,
              onScroll: handleTableScroll,
              onWheel: handleTableWheel,
              onTouchStart: handleTableTouchStart,
              onTouchMove: handleTableTouchMove,
              onTouchEnd: handleTableTouchEnd,
              sx: {
                backgroundColor: 'transparent',
                maxHeight: isMobile ? 'calc(100vh - 270px)' : 'calc(100vh - 340px)',
                maxWidth: '100%',
                overflowX: 'auto',
              },
            }}
            muiTableBodyRowProps={{
              hover: true,
              sx: {
                transition: 'none !important',
                '& td': { transition: 'none !important' },
              },
            }}
            muiPaperProps={{
              elevation: 0,
              sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
            }}
            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
            muiTableHeadProps={{
              sx: {
                backgroundColor: COLORS.surface.head,
                position: 'sticky !important',
                zIndex: 2,
                marginTop: '-20px',
                top: '-20px',
              },
            }}
            muiTableHeadRowProps={{
              sx: {
                backgroundColor: COLORS.surface.head,
                position: 'sticky !important',
                top: 0,
                zIndex: 20,
              },
            }}
            muiTableHeadCellProps={({ column }) => ({
              sx: {
                ...pinnedColumnOverlayResetSx,
                backgroundColor: `${COLORS.surface.head} !important`,
                borderBottom: 'none',
                position: 'sticky !important',
                top: '-20px !important',
                zIndex: column.getIsPinned() ? 23 : 20,
                py: density === 'compact' ? 0.5 : density === 'spacious' ? 2 : 1,
                boxShadow: getPinnedLeftBoxShadow(column),
                ...(column.columnDef.columnDefType === 'data'
                  ? {
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      right: 0,
                      top: density === 'compact' ? '10px' : density === 'spacious' ? '14px' : '12px',
                      bottom: density === 'compact' ? '10px' : density === 'spacious' ? '14px' : '12px',
                      width: '1px',
                      backgroundColor: COLORS.border.divider,
                      pointerEvents: 'none',
                    },
                  }
                  : {}),
                '& .Mui-TableHeadCell-Content': {
                  justifyContent: 'flex-start',
                  pr: 0,
                },
                '& .Mui-TableHeadCell-Content-Actions': {
                  position: 'static',
                  right: 'auto',
                  top: 'auto',
                  transform: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  ml: '2px',
                },
                '& .Mui-TableHeadCell-Content-Labels, & .Mui-TableHeadCell-Content-Wrapper': {
                  color: 'text.secondary !important',
                  fontWeight: '600 !important',
                  fontSize: '0.75rem !important',
                  letterSpacing: '0.6px !important',
                  textTransform: 'uppercase !important',
                },
                '& .Mui-TableHeadCell-Content, & .Mui-TableHeadCell-Content-Labels, & .Mui-TableHeadCell-Content-Actions': {
                  display: 'inline-flex',
                  alignItems: 'center',
                },
                '& .Mui-TableHeadCell-Content-Labels': {
                  gap: '4px',
                },
                '& .Mui-TableHeadCell-ResizeHandle-Wrapper': {
                  top: 0,
                  bottom: 0,
                  right: '-6px',
                  width: '12px',
                  height: 'auto',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'stretch',
                  cursor: 'col-resize',
                  zIndex: 6,
                },
                '& .Mui-TableHeadCell-ResizeHandle-Divider': {
                  opacity: 0,
                  borderWidth: 0,
                  backgroundColor: 'transparent',
                  width: '12px',
                  minWidth: '12px',
                  transform: 'none',
                },
                '& button': {
                  padding: '2px 4px',
                  minWidth: 'auto',
                  fontSize: '14px',
                },
              },
            })}
            muiTableBodyProps={{
              sx: {
                backgroundColor: 'transparent',
                '& tr': { backgroundColor: 'transparent' },
                '& tr:hover': { backgroundColor: 'transparent' },
                '& td': {
                  textAlign: 'left',
                  borderBottom: 'none',
                },
              },
            }}
            muiTableBodyCellProps={({ column }) => ({
              sx: {
                ...pinnedColumnOverlayResetSx,
                backgroundColor: column.getIsPinned() ? `${COLORS.surface.white} !important` : 'transparent !important',
                transition: 'none !important',
                py: density === 'compact' ? 0.25 : density === 'spacious' ? 3 : 1.25,
                'tr:hover &': { backgroundColor: `${COLORS.surface.rowHover} !important` },
                ...(column.getIsPinned() === 'left' && {
                  position: 'sticky !important',
                  zIndex: '3 !important',
                  boxShadow: column.getIsLastColumn('left') ? `inset -1px 0 0 ${COLORS.border.pinned}, 6px 0 12px -10px ${COLORS.overlay.pinShadowSoft}` : 'none',
                }),
              },
            })}
            muiTableRowProps={{
              sx: { backgroundColor: 'transparent' },
            }}
            muiTopToolbarProps={{
              sx: {
                backgroundColor: 'transparent',
                boxShadow: 'none',
                maxWidth: '100%',
                overflow: 'hidden',
                pl: isMobile ? 2 : `${SEARCH_CHECKBOX_ALIGN_OFFSET}px !important`,
                pr: isMobile ? 2 : '24px !important',
                pt: isMobile ? 2 : 3,
                pb: 1,
                '& > .MuiLinearProgress-root': { display: 'none !important' },
                '& > .MuiBox-root': {
                  flexWrap: isTablet ? 'wrap' : 'nowrap',
                  rowGap: 1,
                },
                ...(isMobile && {
                  px: 2,
                  '& > .MuiBox-root': {
                    width: '100%',
                    display: 'block',
                  },
                }),
              },
            }}
            muiBottomToolbarProps={{
              sx: {
                backgroundColor: 'transparent',
                boxShadow: 'none',
                px: isMobile ? 1 : 2,
              },
            }}
            renderTopToolbarCustomActions={({ table }) => {
              const handleExportClick = (e) => setExportAnchor(e.currentTarget);
              const handleExportClose = () => setExportAnchor(null);

              if (isMobile) {
                return (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        width: '100%',
                        pl: '24px !important',
                        pr: '24px !important',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          alignItems: 'center',
                          gap: 0.5,
                          width: '100%',
                        }}
                      >
                        <IconButton
                          onClick={handleExportClick}
                          sx={{
                            color: `${COLORS.text.black} !important`,
                            '& svg': { color: `${COLORS.text.black} !important` },
                          }}
                        >
                          <Icon icon="tabler:download" width={22} />
                        </IconButton>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            '& .MuiIconButton-root, & .MuiSvgIcon-root': {
                              color: `${COLORS.brand.yellow} !important`,
                            },
                          }}
                        >
                          <MRT_ToggleFiltersButton table={table} />
                          <MyFacilitiesShowHideColumnsButton table={table} />
                          <MRT_ToggleDensePaddingButton table={table} />
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          width: '100%',
                          pt: 0.5,
                          pb: 0.75,
                          pl: '12px !important',
                          pr: '12px !important',
                          boxSizing: 'border-box',
                          '& > *': {
                            width: '100% !important',
                            maxWidth: '100% !important',
                            minWidth: '0 !important',
                            flex: '1 1 100% !important',
                            margin: '0 !important',
                          },
                          '& .MuiTextField-root, & .MuiOutlinedInput-root, & .MuiInputBase-root, & input': {
                            width: '100% !important',
                            maxWidth: '100% !important',
                            margin: '0 !important',
                          },
                          '& .MuiCollapse-root, & .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner': {
                            width: '100% !important',
                            margin: '0 !important',
                          },
                        }}
                      >
                        <MRT_GlobalFilterTextField table={table} />
                      </Box>
                    </Box>

                    <Menu
                      anchorEl={exportAnchor}
                      open={Boolean(exportAnchor)}
                      onClose={handleExportClose}
                    >
                      <MenuItem onClick={() => { handleExportAllData(); handleExportClose(); }}>
                        Export All Data
                      </MenuItem>
                      <MenuItem onClick={() => { handleExportFilteredRows(); handleExportClose(); }}>
                        Export Filtered Rows
                      </MenuItem>
                      <MenuItem disabled={selectedCount === 0} onClick={() => { handleExportSelectedRows(); handleExportClose(); }}>
                        Export Selected Rows
                      </MenuItem>
                    </Menu>
                  </>
                )
              }

              return (
                <>
                  <Box
                    className="myfacilities-export-actions"
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      flex: '1 1 auto',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', width: 'auto' }}>
                      <Button
                        size="small"
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: COLORS.text.muted,
                        }}
                        variant="text"
                        startIcon={<Icon icon="tabler:download" width={18} />}
                        onClick={handleExportAllData}
                      >
                        Export All Data
                      </Button>
                      <Button
                        size="small"
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: COLORS.text.muted,
                        }}
                        variant="text"
                        startIcon={<Icon icon="tabler:download" width={18} />}
                        onClick={handleExportFilteredRows}
                      >
                        Export Filtered Rows
                      </Button>
                      <Button
                        size="small"
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: selectedCount === 0 ? COLORS.text.disabled : COLORS.text.muted,
                        }}
                        variant="text"
                        disabled={selectedCount === 0}
                        startIcon={<Icon icon="tabler:download" width={18} />}
                        onClick={handleExportSelectedRows}
                      >
                        Export Selected Rows
                      </Button>
                    </Box>
                  </Box>
                </>
              );
            }}
            renderBottomToolbarCustomActions={() => {
              const totalRecords = sortedData.length;
              const isFullyLoaded = visibleData.length >= totalRecords;

              return (
                <Box
                  className="custom_row_pagination_wrrpr"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                    py: 1.25,
                    pl: isMobile ? 2 : `${SEARCH_CHECKBOX_ALIGN_OFFSET}px !important`,
                    pr: isMobile ? 2 : '24px !important',
                    width: '100%'
                  }}
                >
                  <Typography variant="body2">
                    Total Records: {totalRecords}
                  </Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {isFullyLoaded
                        ? `Showing all ${visibleData.length}`
                        : `Showing ${visibleData.length} of ${totalRecords} - scroll to load more`}
                    </Typography>
                  </Box>
                </Box>
              );
            }}

            renderEmptyRowsFallback={() => (
              (facilities.loading || !facilitiesData.length) ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                  <Typography></Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                  <Typography className="no-data-table">No data available</Typography>
                </Box>
              )
            )}
          />
        </Box>
      </Card>


      <ReportLocation open={openReportModal} handleOpen={handleOpenReportModal} handleClose={handleCloseReportModal} facility={selectedFacility} />

      <EditFacility open={openEditFacilityModal} handleOpen={handleOpenEditFacilityModal} handleClose={handleCloseEditFacilityModal} facility={editSelectedFacility} />

      <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} />
    </div >
  )
}

export default Myfacilities
