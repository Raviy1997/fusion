import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Avatar,
  Typography,
  Button,
  Box,
  IconButton,
  Card,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  DialogActions,
  ListSubheader,
  TextField,
  Tooltip,
  useTheme,
  useMediaQuery,
  CircularProgress,
} from '@mui/material'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import Head from 'next/head'
import {
  MaterialReactTable,
  MRT_GlobalFilterTextField,
  MRT_ShowHideColumnsMenu,
  MRT_ToggleDensePaddingButton,
  MRT_ToggleFiltersButton,
} from 'material-react-table'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import toast from 'react-hot-toast'
import { useRouter } from 'next/router'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useMyDistributors } from 'src/hooks/myTeam/myDistributors'
import { useUsers } from 'src/hooks/settings/users'
import { useSms } from 'src/hooks/settings/sms'
import { userRoles } from 'src/hooks/settings/userRole'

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

const AVATAR_PALETTE = [
  { bg: 'rgba(253, 182, 21, 0.85)', fg: '#1A3500' },
  { bg: '#C5D2DD', fg: '#1A3654' },
  { bg: 'rgba(8, 58, 74, 0.78)', fg: '#FFFFFF' },
  { bg: '#A8BBD1', fg: '#0E2B4D' },
  { bg: '#D1DCE0', fg: '#083A4A' },
  { bg: '#DDE0E3', fg: '#3A4554' },
]

const ROLE_PALETTE = [
  { bg: '#E0EDFB', fg: '#1976D2' },
  { bg: '#E8F8EE', fg: '#28C76F' },
  { bg: '#FFF4E0', fg: '#B45309' },
  { bg: '#F3E8FF', fg: '#6B21A8' },
  { bg: '#E0E7FF', fg: '#3730A3' },
  { bg: '#FEE2E2', fg: '#B91C1C' },
]

const getDistributorAvatarColor = (rowIndex) =>
  AVATAR_PALETTE[((rowIndex % AVATAR_PALETTE.length) + AVATAR_PALETTE.length) % AVATAR_PALETTE.length]

const hashString = (value) => {
  const str = String(value || '')
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0
  }

  return Math.abs(h)
}

const getRoleColor = (role) => ROLE_PALETTE[hashString(role) % ROLE_PALETTE.length]

const getDistributorInitials = (firstName, lastName) => {
  const first = String(firstName || '').trim()
  const last = String(lastName || '').trim()

  const letters = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase().replace(/[^A-Z0-9]/g, '')

  if (letters) return letters

  const fallback = `${first} ${last}`.replace(/[^A-Za-z0-9 ]/g, ' ').trim()

  if (!fallback) return 'U'

  return fallback
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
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

const exportToExcel = async (data, filename, includeDistributor) => {
  const { ExcelJS, saveAs } = await loadExportDependencies()
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Distributors')

  const baseColumns = [
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Role', key: 'iam', width: 20 },
    { header: 'Email', key: 'email', width: 32 },
    { header: 'Phone', key: 'phone', width: 18 },
  ]

  if (includeDistributor) {
    baseColumns.push({ header: 'Distributor', key: 'lg_name', width: 24 })
  }

  worksheet.columns = baseColumns

  const headerRow = worksheet.getRow(1)
  headerRow.font = { bold: true }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.surface.headerExportFill } }

  data.forEach((row) => {
    worksheet.addRow({
      name: `${row.first_name || ''} ${row.last_name || ''}`.trim(),
      iam: row.iam || '',
      email: row.email || '',
      phone: row.phone || '',
      lg_name: row.lg_name || '',
    })
  })

  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), `${filename}.xlsx`)
}

const PREFS_KEY = 'mydistributors_prefs'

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

const roleBadgeSx = {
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

const distributorAutocompleteFilterSx = {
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
  import { MaterialReactTable } from 'material-react-table'
import toast from 'react-hot-toast'
import CircularProgress from '@mui/material/CircularProgress'
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions'

const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8

const MenuProps = {
    PaperProps: {
      style: {
        width: 250,
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP
      }
    }
  }

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
    top: 0,
    right: 0,
    color: 'grey.500',
    position: 'absolute',
    boxShadow: theme.shadows[2],
    transform: 'translate(10px, -10px)',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: '#FFF',
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
      transform: 'translate(7px, -5px)',
      backgroundColor: '#FFF',
    },
  }))

const userInviteSchema = yup.object().shape({
    email: yup.string().email('Enter a valid email').required('Email is required'),
    roles: yup
      .object({
        roleName: yup.string().required('Role is required'),
        roleID: yup.number().required('Role ID is required'),
      })
      .nullable()
      .typeError('Select a role')
      .required('Select a role'),
  })

const MyDistributorsShowHideColumnsButton = ({ table }) => {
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

const RowActionMenu = ({ row, onLoginAs, onDelete }) => {
    const [anchorEl, setAnchorEl] = useState(null)
    const open = Boolean(anchorEl)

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
          PaperProps={{ style: { minWidth: '9rem' } }}
        >
          <MenuItem
            sx={{ '& svg': { mr: 2 } }}
            onClick={() => {
              setAnchorEl(null)
              onLoginAs(row)
            }}
          >
            <Icon icon='mdi:login' fontSize={20} />
            Log-in as
          </MenuItem>
          <MenuItem
            sx={{ '& svg': { mr: 2 } }}
            onClick={() => {
              setAnchorEl(null)
              onDelete(row)
            }}
          >
            <Icon icon='mdi:trash-can-outline' fontSize={20} />
            Delete
          </MenuItem>
        </Menu>
      </>
    )
  }

const MemoRowActionMenu = React.memo(RowActionMenu)

const getStableDistributorRowId = (row) =>
    row?._rowId ||
    String(
      row?.userID ??
      row?.email ??
      `${row?.first_name || 'user'}-${row?.last_name || ''}-${row?.phone || ''}`
    )

const createDistributorSearchText = (row) =>
    [row?.first_name, row?.last_name, row?.iam, row?.email, row?.phone, row?.lg_name]
      .filter((value) => value !== undefined && value !== null && value !== '')
      .join(' ')
      .toLowerCase()

const normalizeDistributorForTable = (row) => ({
    ...row,
    _rowId: getStableDistributorRowId(row),
    _searchText: createDistributorSearchText(row),
    _sortableName: `${row?.first_name || ''} ${row?.last_name || ''}`.trim(),
  })

const getSortableDistributorValue = (row, columnId) => {
    if (columnId === 'full_name') return row?._sortableName ?? ''

    const value = row?.[columnId]

    if (value === undefined || value === null) return ''

    return value
  }

const compareDistributorSortValues = (leftValue, rightValue) => {
    return String(leftValue).localeCompare(String(rightValue), undefined, {
      numeric: true,
      sensitivity: 'base',
    })
  }

const INITIAL_VISIBLE_ROWS = 15
const LOAD_MORE_ROWS = 15
const SEARCH_CHECKBOX_ALIGN_OFFSET = 26

const Mydistributors = () => {
    const distributors = useMyDistributors()
    const smsData = useSms()
    const usersData = useUsers()
    const roles = userRoles()
    const route = useRouter()
    const permissions = useWidgetPermissions()


    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
    const isTablet = useMediaQuery(theme.breakpoints.down('md'))

    const savedPrefs = useMemo(() => loadPrefs(), [])

    const [anchorEl, setAnchorEl] = useState(null)
    const [inviteLoading, setInviteLoading] = useState(false)
    const [selectedRow, setSelectedRow] = useState(null)

    const [openInviteNewMemberModal, setOpenInviteNewMemberModal] = useState(false)
    const [openDeleteModal, setOpenDeleteModal] = useState(false)
    const [openLogInModal, setOpenLogInModal] = useState(false)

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
    const widgetPermissions = permissions?.widgetPermissions || []
    const isInviteNewMemberPermission = widgetPermissions?.some(
      item => item.widgetID === 62 && item.isActive === 1
    );

    const handleOpenInviteNewMemberModal = () => setOpenInviteNewMemberModal(true)
    const handleCloseInviteNewMemberModal = () => setOpenInviteNewMemberModal(false)

    const handleOpenDeleteModal = (row) => {
      setSelectedRow(row)
      setOpenDeleteModal(true)
      setAnchorEl(null)
    }

    const handleCloseDeleteModal = () => {
      setSelectedRow(null)
      setOpenDeleteModal(false)
    }

    const handleOpenLogInModal = (row) => {
      setSelectedRow(row)
      setOpenLogInModal(true)
      setAnchorEl(null)
    }

    const handleCloseLogInModal = () => {
      setSelectedRow(null)
      setOpenLogInModal(false)
    }

    useEffect(() => {
      distributors.fetchMyDistributors()
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const distributorData = distributors?.myDistributors?.distributors || []
    const visibilityRoleData = distributors?.myDistributors?.user_roles || []

    const sortedRoleData = useMemo(
      () =>
        [...visibilityRoleData].sort((a, b) =>
          (a?.roleName || '').localeCompare(b?.roleName || '', undefined, { sensitivity: 'base' })
        ),
      [visibilityRoleData]
    )

    const finalDistributorsData = distributorData
    const myRole = distributors?.myDistributors?.my_role_id || ''
    const canSeeDistributorColumn = myRole === 1 || myRole === 12

    const memoizedData = useMemo(
      () => (Array.isArray(finalDistributorsData) ? finalDistributorsData.map(normalizeDistributorForTable) : []),
      [finalDistributorsData]
    )

    const roleOptions = useMemo(() => {
      const unique = new Set()
      memoizedData.forEach((row) => {
        if (row?.iam) unique.add(String(row.iam))
      })

      return Array.from(unique).sort((a, b) => a.localeCompare(b))
    }, [memoizedData])

    const distributorOptions = useMemo(() => {
      const unique = new Set()
      memoizedData.forEach((row) => {
        if (row?.lg_name) unique.add(String(row.lg_name))
      })

      return Array.from(unique).sort((a, b) => a.localeCompare(b))
    }, [memoizedData])

    const columns = useMemo(() => {
      const baseColumns = [
        {
          accessorKey: 'full_name',
          header: 'Name',
          accessorFn: (row) => `${row.first_name || ''} ${row.last_name || ''}`.trim(),
          Cell: ({ row }) => {
            const avatarSize = density === 'compact' ? 30 : density === 'spacious' ? 40 : 34
            const avatarColor = getDistributorAvatarColor(row.index)
            const fullName = `${row.original.first_name || ''} ${row.original.last_name || ''}`.trim()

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
                  {getDistributorInitials(row.original.first_name, row.original.last_name)}
                </Avatar>

                <Tooltip title={fullName} placement='top-start' enterDelay={400}>
                  <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                    <Typography
                      noWrap
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 500,
                        fontSize: '0.925rem',
                      }}
                    >
                      {fullName}
                    </Typography>
                  </Box>
                </Tooltip>
              </Box>
            )
          },
          size: 290,
        },
        {
          accessorKey: 'iam',
          header: 'Role',
          grow: false,
          filterVariant: 'autocomplete',
          filterSelectOptions: roleOptions,
          muiFilterAutocompleteProps: {
            size: 'small',
            sx: distributorAutocompleteFilterSx,
          },
          Cell: ({ row }) => {
            if (!row.original.iam) {
              return <Typography variant='body2' sx={{ color: 'text.secondary' }}>-</Typography>
            }

            const roleColor = getRoleColor(row.original.iam)

            return (
              <Tooltip title={row.original.iam} placement='top-start' enterDelay={400}>
                <CustomChip
                  rounded
                  size='small'
                  label={row.original.iam}
                  sx={{
                    ...roleBadgeSx,
                    backgroundColor: `${roleColor.bg} !important`,
                    color: `${roleColor.fg} !important`,
                    '& .MuiChip-label': {
                      ...roleBadgeSx['& .MuiChip-label'],
                      color: `${roleColor.fg} !important`,
                    },
                  }}
                />
              </Tooltip>
            )
          },
          size: 180,
        },
        {
          accessorKey: 'email',
          header: 'Email',
          grow: false,
          Cell: ({ row }) => (
            <Tooltip title={row.original.email || ''} placement='top-start' enterDelay={400}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary' }}>
                {row.original.email || '-'}
              </Typography>
            </Tooltip>
          ),
          size: 240,
        },
        {
          accessorKey: 'phone',
          header: 'Phone',
          grow: false,
          Cell: ({ row }) => (
            <Typography variant='body2' sx={{ color: 'text.primary' }}>
              {row.original.phone || '-'}
            </Typography>
          ),
          size: 160,
        },
      ]

      if (canSeeDistributorColumn) {
        baseColumns.push({
          accessorKey: 'lg_name',
          header: 'Distributor',
          grow: false,
          filterVariant: 'autocomplete',
          filterSelectOptions: distributorOptions,
          muiFilterAutocompleteProps: {
            size: 'small',
            sx: distributorAutocompleteFilterSx,
          },
          Cell: ({ row }) => (
            <Tooltip title={row.original.lg_name || ''} placement='top-start' enterDelay={400}>
              <Typography noWrap variant='body2' sx={{ color: 'text.primary' }}>
                {row.original.lg_name || '-'}
              </Typography>
            </Tooltip>
          ),
          size: 200,
        })
      }

      return baseColumns
    }, [density, roleOptions, distributorOptions, canSeeDistributorColumn])

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const [globalFilterInput, setGlobalFilterInput] = useState('')
    const [globalFilter, setGlobalFilter] = useState('')

    useEffect(() => {
      if (globalFilterInput === globalFilter) return
      const timer = setTimeout(() => setGlobalFilter(globalFilterInput), 150)

      return () => clearTimeout(timer)
    }, [globalFilterInput, globalFilter])

    const filteredData = useMemo(() => {
      let data = memoizedData

      if (globalFilter) {
        const lowercasedFilter = globalFilter.toLowerCase()
        data = data.filter((row) => row._searchText.includes(lowercasedFilter))
      }

      if (columnFilters.length > 0) {
        columnFilters.forEach(({ id, value }) => {
          if (!value) return
          data = data.filter((row) => {
            let fieldValue
            if (id === 'full_name') {
              fieldValue = row._sortableName
            } else {
              fieldValue = row[id]
            }

            if (!fieldValue) return false

            return fieldValue.toString().toLowerCase().includes(value.toString().toLowerCase())
          })
        })
      }

      return data
    }, [memoizedData, globalFilter, columnFilters])

    const sortedData = useMemo(() => {
      const rows = [...filteredData]

      rows.sort((leftRow, rightRow) => {
        if (!sorting.length) {
          return compareDistributorSortValues(leftRow._sortableName, rightRow._sortableName)
        }

        for (const sort of sorting) {
          const leftValue = getSortableDistributorValue(leftRow, sort.id)
          const rightValue = getSortableDistributorValue(rightRow, sort.id)
          const comparison = compareDistributorSortValues(leftValue, rightValue)

          if (comparison !== 0) {
            return sort.desc ? -comparison : comparison
          }
        }

        return 0
      })

      return rows
    }, [filteredData, sorting])

    const visibleData = useMemo(
      () => sortedData.slice(0, visibleRowCount),
      [sortedData, visibleRowCount]
    )

    const selectedCount = useMemo(
      () => Object.values(rowSelection).filter(Boolean).length,
      [rowSelection]
    )

    const getSelectedRowsForExport = useCallback(
      () => sortedData.filter((row) => rowSelection[getStableDistributorRowId(row)]),
      [rowSelection, sortedData]
    )

    const handleExportAllData = useCallback(
      () => exportToExcel(memoizedData, 'Distributors_All_Data', canSeeDistributorColumn),
      [memoizedData, canSeeDistributorColumn]
    )

    const handleExportFilteredRows = useCallback(
      () => exportToExcel(filteredData, 'Distributors_Filtered', canSeeDistributorColumn),
      [filteredData, canSeeDistributorColumn]
    )

    const handleExportSelectedRows = useCallback(
      () => exportToExcel(getSelectedRowsForExport(), 'Distributors_Selected', canSeeDistributorColumn),
      [getSelectedRowsForExport, canSeeDistributorColumn]
    )

    const memoizedInitialState = useMemo(
      () => ({
        showGlobalFilter: true,
        showColumnFilters: true,
        ...(!isMobile && {
          columnPinning: { left: ['mrt-row-select', 'full_name'] },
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
      if (event.deltaY <= 0) return
      maybeLoadMoreRows(event.currentTarget)
    }, [maybeLoadMoreRows])

    const handleTableTouchStart = useCallback((event) => {
      touchStartYRef.current = event.touches?.[0]?.clientY ?? null
    }, [])

    const handleTableTouchMove = useCallback((event) => {
      const currentY = event.touches?.[0]?.clientY

      if (currentY == null || touchStartYRef.current == null) return

      const deltaY = touchStartYRef.current - currentY
      touchStartYRef.current = currentY

      if (deltaY <= 8) return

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

    const {
      control,
      handleSubmit,
      setValue,
      reset,
      formState: { errors },
      watch,
    } = useForm({
      resolver: yupResolver(userInviteSchema),
      defaultValues: {
        email: '',
        roles: null,
      },
    })

    const sendUserInvite = async (data) => {
      try {
        setInviteLoading(true)

        const payload = {
          to_email: data.email,
          roleID: data.roles?.roleID,
        }

        const res = await usersData.inviteUser(payload)

        if (res?.messageCode === 200 && res?.messageType === 'success') {
          handleCloseInviteNewMemberModal()
        }
      } catch (err) {
        console.error(err)
      } finally {
        setInviteLoading(false)
      }
    }

    const handleConfirmLoginAs = async () => {
      if (!selectedRow?.email) return

      const isAlreadyImpersonating = localStorage.getItem('isImpersonating') === 'true'

      if (isAlreadyImpersonating) {
        toast.error(
          'You are currently logged in as another user. Please revert to your original account before attempting to log in as a different user.'
        )

        return
      }

      localStorage.setItem('previousUserRoute', route.route)

      const res = await usersData.loginAsUser(selectedRow?.email)
      if (res?.messageCode === 200 && res?.messageType === 'success') {
        setOpenLogInModal(false)
        route.push('/')
      }
    }

    const handleDeleteDistributor = async () => {
      if (!selectedRow) return

      const response = await distributors.deleteDistributor(selectedRow)
      if (response?.messageCode === 200 && response.messageType === 'success') {
        distributors.fetchMyDistributors()
        handleCloseDeleteModal()
      } else {
        handleCloseDeleteModal()
      }
    }

    useEffect(() => {
      if (visibilityRoleData.length > 0) {
        if (visibilityRoleData.length === 1) {
          reset({ email: '', roles: visibilityRoleData[0] })

          return
        }
        const defaultRole = visibilityRoleData.find((role) => role.roleID === 3)
        if (defaultRole) {
          reset({ email: '', roles: defaultRole })
        }
      }
    }, [visibilityRoleData, reset])

    return (
      <div>
        <Head>
          <title>{`My Distributors - Fusion Orthopedics`}</title>
          <meta name='myDistributors' content={`My Distributors - Fusion Orthopedics`} />
        </Head>

        <Box className='general-header-title'>
          <Typography className='content-header-title' variant='h2' sx={{ pb: 2 }}>
            My Distributors <small>Add & Edit Members From Here</small>
          </Typography>
        </Box>

        <Card sx={{ p: 0, overflow: 'hidden', width: '100%', maxWidth: '100%', minWidth: 0 }}>
          {visibilityRoleData.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                px: isMobile ? 2 : 3,
                pt: 3,
                pb: 0,
              }}
            >
              <Button
                variant='outlined'
                sx={{ height: 40, flexShrink: 0, whiteSpace: 'nowrap' }}
                onClick={handleOpenInviteNewMemberModal}
                startIcon={<Icon icon='mdi:plus' />}
              >
                Invite New Member
              </Button>
            </Box>
          )}

          <Box className='cus-tabel-data cus-fus-table' sx={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
            <MaterialReactTable
              key={`mydistributors-table-${density}`}
              columns={memoizedColumns}
              data={visibleData}
              getRowId={getStableDistributorRowId}
              defaultColumn={{ enablePinning: false }}
              defaultDisplayColumn={{ enablePinning: false }}
              layoutMode='grid'
              memoMode='cells'
              initialState={memoizedInitialState}
              positionActionsColumn='last'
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
              state={{
                globalFilter: globalFilterInput,
                rowSelection,
                columnFilters,
                columnVisibility,
                density,
                columnSizing,
                sorting,
                isLoading: distributors.loading,
              }}
              onColumnSizingChange={setColumnSizing}
              onGlobalFilterChange={setGlobalFilterInput}
              onRowSelectionChange={setRowSelection}
              onSortingChange={setSorting}
              onColumnFiltersChange={(updater) => {
                const newFilters = typeof updater === 'function' ? updater(columnFilters) : updater
                setColumnFilters(newFilters)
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
                    if (!React.isValidElement(menuItem)) return true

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
                    <MyDistributorsShowHideColumnsButton table={table} />
                    <MRT_ToggleDensePaddingButton table={table} />
                  </Box>
                )
              }
              renderRowActions={({ row }) => (
                <MemoRowActionMenu
                  row={row.original}
                  onLoginAs={handleOpenLogInModal}
                  onDelete={handleOpenDeleteModal}
                />
              )}
              positionToolbarAlertBanner='none'
              positionGlobalFilter={isMobile ? 'none' : 'left'}
              globalFilterFn='includesString'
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
                  setGlobalFilterInput(e.target.value)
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
                  maxHeight: isMobile ? 'calc(100vh - 340px)' : 'calc(100vh - 400px)',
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
                    boxShadow: column.getIsLastColumn('left')
                      ? `inset -1px 0 0 ${COLORS.border.pinned}, 6px 0 12px -10px ${COLORS.overlay.pinShadowSoft}`
                      : 'none',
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
                const handleExportClick = (e) => setExportAnchor(e.currentTarget)
                const handleExportClose = () => setExportAnchor(null)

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
                            <Icon icon='tabler:download' width={22} />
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
                            <MyDistributorsShowHideColumnsButton table={table} />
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
                        <MenuItem onClick={() => { handleExportAllData(); handleExportClose() }}>
                          Export All Data
                        </MenuItem>
                        <MenuItem onClick={() => { handleExportFilteredRows(); handleExportClose() }}>
                          Export Filtered Rows
                        </MenuItem>
                        <MenuItem disabled={selectedCount === 0} onClick={() => { handleExportSelectedRows(); handleExportClose() }}>
                          Export Selected Rows
                        </MenuItem>
                      </Menu>
                    </>
                  )
                }

                return (
                  <Box
                    className='mydistributors-export-actions'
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
                        size='small'
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: COLORS.text.muted,
                        }}
                        variant='text'
                        startIcon={<Icon icon='tabler:download' width={18} />}
                        onClick={handleExportAllData}
                      >
                        Export All Data
                      </Button>
                      <Button
                        size='small'
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: COLORS.text.muted,
                        }}
                        variant='text'
                        startIcon={<Icon icon='tabler:download' width={18} />}
                        onClick={handleExportFilteredRows}
                      >
                        Export Filtered Rows
                      </Button>
                      <Button
                        size='small'
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          fontWeight: 600,
                          color: selectedCount === 0 ? COLORS.text.disabled : COLORS.text.muted,
                        }}
                        variant='text'
                        disabled={selectedCount === 0}
                        startIcon={<Icon icon='tabler:download' width={18} />}
                        onClick={handleExportSelectedRows}
                      >
                        Export Selected Rows
                      </Button>
                    </Box>
                  </Box>
                )
              }}
              renderBottomToolbarCustomActions={() => {
                const totalRecords = sortedData.length
                const isFullyLoaded = visibleData.length >= totalRecords

                return (
                  <Box
                    className='custom_row_pagination_wrrpr'
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1,
                      py: 1.25,
                      pl: isMobile ? 2 : `${SEARCH_CHECKBOX_ALIGN_OFFSET}px !important`,
                      pr: isMobile ? 2 : '24px !important',
                      width: '100%',
                    }}
                  >
                    <Typography variant='body2'>
                      Total Records: {totalRecords}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                        {isFullyLoaded
                          ? `Showing all ${visibleData.length}`
                          : `Showing ${visibleData.length} of ${totalRecords} - scroll to load more`}
                      </Typography>
                    </Box>
                  </Box>
                )
              }}
              renderEmptyRowsFallback={() => (
                distributors.loading || !distributorData.length ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    <Typography></Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    <Typography className='no-data-table'>No data available</Typography>
                  </Box>
                )
              )}
            />
          </Box>
        </Card>

        {/* INVITE NEW MEMBER MODAL */}
        <Dialog
          open={openInviteNewMemberModal}
          onClose={handleCloseInviteNewMemberModal}
          aria-labelledby='customized-dialog-title'
          sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        >
          <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: 'orange' }}>
            <Typography variant='h6' component='span' color='white'>
              Invite New Member
            </Typography>
            <CustomCloseButton aria-label='close' onClick={handleCloseInviteNewMemberModal}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </DialogTitle>
          <form onSubmit={handleSubmit(sendUserInvite)}>
            <DialogContent>
              <Controller
                name='roles'
                control={control}
                render={({ field }) => {
                  const handleChange = (_, newValue) => {
                    field.onChange(newValue)
                  }
                  const value = field.value || null

                  return (
                    <CustomAutocomplete
                      options={sortedRoleData}
                      filterSelectedOptions={false}
                      sx={{ width: '100%', mb: 4 }}
                      getOptionLabel={(option) => option?.roleName || option.label || ''}
                      value={value}
                      onChange={handleChange}
                      isOptionEqualToValue={(option, value) => option?.roleID === value?.roleID}
                      renderInput={(params) => (
                        <CustomTextField
                          {...params}
                          label='Roles'
                          error={!!errors.roles}
                          helperText={errors.roles?.message}
                        />
                      )}
                    />
                  )
                }}
              />

              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    fullWidth
                    label='Email'
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\s/g, '')
                      field.onChange(value)
                    }}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />

              <Grid item xs={12} sm={10}>
                <Typography variant='body2'></Typography>
              </Grid>
            </DialogContent>

            <DialogActions>
              <Button onClick={handleCloseInviteNewMemberModal} variant='outlined'>
                Cancel
              </Button>
              <Button type='submit' variant='contained' color='warning' disabled={inviteLoading}>
                {inviteLoading ? (
                  <CircularProgress size={20} sx={{ color: '#fff' }} />
                ) : 'Save'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* LOGIN AS MODAL */}
        <Dialog
          open={openLogInModal}
          onClose={handleCloseLogInModal}
          aria-labelledby='customized-dialog-title'
          sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        >
          <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: 'orange' }}>
            <Typography variant='h6' component='span' color='white'>
              Login as {selectedRow?.email}?
            </Typography>
            <CustomCloseButton aria-label='close' onClick={handleCloseLogInModal}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </DialogTitle>
          <DialogContent>
            <Typography variant='body2'>
              Are you sure to login as {selectedRow?.email}?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseLogInModal} variant='outlined'>No</Button>
            <Button variant='contained' color='warning' type='submit' onClick={handleConfirmLoginAs}>
              Yes
            </Button>
          </DialogActions>
        </Dialog>

        {/* DELETE MODAL */}
        <Dialog
          open={openDeleteModal}
          onClose={handleCloseDeleteModal}
          aria-labelledby='customized-dialog-title'
          sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        >
          <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: 'orange' }}>
            <Typography variant='h6' component='span' color='white'>
              Delete Distributor
            </Typography>
            <CustomCloseButton aria-label='close' onClick={handleCloseDeleteModal}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </DialogTitle>
          <DialogContent>
            <Typography variant='body2'>
              Are you sure to delete {`${selectedRow?.first_name || ''} ${selectedRow?.last_name || ''}`.trim() || 'this distributor'}?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteModal} variant='outlined'>No</Button>
            <Button variant='contained' color='warning' onClick={handleDeleteDistributor}>
              Yes
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    )
  }

export default Mydistributors
