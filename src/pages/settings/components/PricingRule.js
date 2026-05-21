// react imports
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'

// mui imports
import { styled } from '@mui/material/styles'
import {
    Box,
    Button,
    Card,
    CardContent,
    Collapse,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    Grid,
    Grow,
    IconButton,
    InputAdornment,
    Menu,
    MenuItem,
    Select,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material'

import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { MaterialReactTable } from 'material-react-table'
import { hospitalGroup } from 'src/hooks/settings/hospitalGroup'
import { pricingRule } from 'src/hooks/settings/pricingRule'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import NewAddFacility from 'src/pages/myteam/components/myFacilities/NewAddFacility'
import { apiRequest } from 'src/store/apiHelper'
import { toast } from 'react-hot-toast'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useSpinner } from 'src/context/SpinnerContext'
import Link from 'next/link'

// schemas
const groupSchema = yup.object().shape({
    groupName: yup.string().required('Group name is required'),
})

// styled close button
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
    '&:hover': { transform: 'translate(7px, -5px)', backgroundColor: '#FFF' }
}))

// view toggle button same pattern as commission report detail
const ViewToggleBtn = ({ active, onClick, svgIcon, label }) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 18px', borderRadius: 6,
            border: `1px solid ${active ? '#fdb615' : '#e0e0e0'}`,
            background: active ? '#fff8ee' : '#f5f5f5',
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            color: active ? '#fdb615' : '#555',
            transition: 'all 0.15s ease',
        }}
    >
        {svgIcon}
        {label}
    </button>
)

const FacilityIcon = ({ active }) => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
        <rect x="1" y="5" width="13" height="9" rx="1" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" fill="none" />
        <rect x="4" y="8" width="2.5" height="6" rx="0.5" fill={active ? '#fdb615' : '#aaa'} />
        <rect x="8.5" y="8" width="2.5" height="6" rx="0.5" fill={active ? '#fdb615' : '#aaa'} />
        <path d="M3.5 5V3a1 1 0 011-1h7a1 1 0 011 1v2" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" />
        <rect x="6" y="1.5" width="3" height="1.5" rx="0.5" fill={active ? '#fdb615' : '#aaa'} />
    </svg>
)

const GroupIcon = ({ active }) => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="5" cy="5" r="2.5" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" fill="none" />
        <circle cx="10.5" cy="5" r="2" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" fill="none" />
        <path d="M1 13c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" />
        <path d="M10.5 9c1.7 0 3 1.3 3 3" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" />
    </svg>
)

const PriceTagIcon = ({ active }) => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
        <path d="M2 2h5.5l5.5 5.5-5.5 5.5L2 7.5V2z" stroke={active ? '#fdb615' : '#aaa'} strokeWidth="1.3" fill="none" strokeLinejoin="round" />
        <circle cx="5" cy="5" r="1" fill={active ? '#fdb615' : '#aaa'} />
    </svg>
)

// info tooltip helper keeps tooltip chrome consistent across
const InfoTooltip = ({ title, placement = 'top' }) => (
    <Tooltip
        arrow
        placement={placement}
        title={title}
        enterDelay={150}
        leaveDelay={50}
        componentsProps={{
            tooltip: {
                sx: {
                    maxWidth: 280,
                    fontSize: 12,
                    lineHeight: 1.5,
                    backgroundColor: '#2d2d2d',
                    px: 1.2, py: 0.8,
                },
            },
            arrow: { sx: { color: '#2d2d2d' } },
        }}
    >
        <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', cursor: 'help' }}>
            <Icon icon='mdi:information-outline' width={14} color='#bbb' />
        </Box>
    </Tooltip>
)

// getinitials picks up to 2 letters from a facility name for
const getInitials = name => {
    const cleaned = String(name || '').replace(/[^A-Za-z0-9 ]/g, ' ').trim()
    if (!cleaned) return '·'
    const words = cleaned.split(/\s+/).filter(Boolean)
    return (words.map(w => w[0]).join('').toUpperCase()).slice(0, 2) || '·'
}

// encodefacilityrouteid base64 encode the fusion_facility_id
const encodeFacilityRouteId = value => {
    if (value === undefined || value === null || value === '') return ''
    const normalizedValue = String(value)
    try {
        if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
            return window.btoa(normalizedValue)
        }
        if (typeof Buffer !== 'undefined') {
            return Buffer.from(normalizedValue, 'ascii').toString('base64')
        }
    } catch (error) {}
    return normalizedValue
}
const getFacilityDetailHref = facility => {
    const id = facility?.fusion_facility_id ?? facility?.id
    if (!id) return null
    return `/myteam/facilities/${encodeFacilityRouteId(id)}/`
}

// facilityavatarcell small badge with initials facility name
const FacilityAvatarCell = ({ name, href }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden', minWidth: 0 }}>
        <Box sx={{
            width: 32, height: 32, minWidth: 32,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: '50%',
            background: 'rgba(8, 58, 74, 0.10)',
            color: '#083A4A',
            fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.5px',
            flexShrink: 0,
        }}>
            {getInitials(name)}
        </Box>
        {href ? (
            <Link href={href} style={{ textDecoration: 'none', minWidth: 0, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                <Typography
                    noWrap
                    title={name || ''}
                    sx={{
                        color: 'text.primary', fontWeight: 600, fontSize: '0.9rem', minWidth: 0,
                        cursor: 'pointer',
                        '&:hover': { color: '#fdb615', textDecoration: 'underline' },
                    }}
                >
                    {name || '—'}
                </Typography>
            </Link>
        ) : (
            <Typography
                noWrap
                title={name || ''}
                sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.9rem', minWidth: 0 }}
            >
                {name || '—'}
            </Typography>
        )}
    </Box>
)

// cases style table chrome applied to all three pricing rule
const CASES_HEAD_BG   = '#F5F6F4'

// growtransition used by all pricing rule modals so they pop
const GrowTransition = forwardRef(function GrowTransition(props, ref) {
    return <Grow ref={ref} {...props} timeout={260} style={{ transformOrigin: 'center center' }} />
})

// rowdrillchevron the only thing in the row actions slot now
const RowDrillChevron = () => (
    <Box
        className='row-drill-chevron'
        sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
            width: '100%',
            color: '#bbb',
            opacity: 0.7,
            transition: 'color 0.18s, transform 0.18s, opacity 0.18s',
        }}
    >
        <Icon icon='mdi:chevron-right' fontSize={22} />
    </Box>
)

const CASES_ROW_HOVER = '#F7F8F6'
const CASES_DIVIDER   = '#D7DDE8'

// shared style for column filter input placeholders left
const COLUMN_FILTER_INPUT_SX = {
    '& .MuiInputBase-input': {
        pl: 1,
        fontSize: '0.8rem',
    },
}

const casesStyleTableProps = {
    muiTablePaperProps:    { sx: { backgroundColor: 'transparent', boxShadow: 'none' } },
    muiPaperProps:         { elevation: 0, sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 } },
    muiTableContainerProps:{ sx: { backgroundColor: 'transparent' } },
    muiTableProps:         { sx: { backgroundColor: 'transparent' } },
    muiTableHeadProps:     { sx: { backgroundColor: CASES_HEAD_BG } },
    muiTableHeadRowProps:  { sx: { backgroundColor: CASES_HEAD_BG } },
    muiTableHeadCellProps: {
        sx: {
            backgroundColor: `${CASES_HEAD_BG} !important`,
            borderBottom: 'none',
            py: 1.2,
            '& .Mui-TableHeadCell-Content-Labels, & .Mui-TableHeadCell-Content-Wrapper': {
                color: 'text.secondary !important',
                fontWeight: '600 !important',
                fontSize: '0.7rem !important',
                letterSpacing: '0.7px !important',
                textTransform: 'uppercase !important',
            },
            '& .Mui-TableHeadCell-Content': { justifyContent: 'flex-start', pr: 0 },
            '& .Mui-TableHeadCell-Content-Labels': { gap: '4px' },
            '&::after': {
                content: '""', position: 'absolute', right: 0,
                top: '12px', bottom: '12px',
                width: '1px', backgroundColor: CASES_DIVIDER,
                pointerEvents: 'none',
            },
            '&:last-child::after': { display: 'none' },
        },
    },
    muiTableBodyProps: {
        sx: {
            backgroundColor: 'transparent',
            '& tr': { backgroundColor: 'transparent' },
            '& td': { textAlign: 'left', borderBottom: 'none' },
        },
    },
    // note muitablebodyrowprops is deliberately not defined here
    muiTableBodyCellProps:  { sx: { backgroundColor: 'transparent' } },
    muiTopToolbarProps:     { sx: { backgroundColor: 'transparent', boxShadow: 'none' } },
    muiBottomToolbarProps:  { sx: { backgroundColor: 'transparent', boxShadow: 'none' } },
}

// clear two panel layout assigned facilities top are the
const CompactFacilityPicker = ({ value, onChange, options, emptyMessage }) => {
    const [search, setSearch]     = useState('')
    const [dropdownOpen, setOpen] = useState(false)
    const containerRef            = useRef(null)

    // close dropdown on outside click
    useEffect(() => {
        const onDocClick = e => {
            if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', onDocClick)
        return () => document.removeEventListener('mousedown', onDocClick)
    }, [])

    const selectedIds = useMemo(
        () => new Set(value.map(v => v.fusion_facility_id)),
        [value]
    )

    const filteredOptions = useMemo(() => {
        const q = search.trim().toLowerCase()
        const base = options.filter(o => !selectedIds.has(o.fusion_facility_id))
        if (!q) return base.slice(0, 50)
        return base
            .filter(o => (o.facility_name || '').toLowerCase().includes(q))
            .slice(0, 50)
    }, [search, options, selectedIds])

    const addFacility = f => {
        onChange([...value, f])
        setSearch('')
        setOpen(false)
    }
    const removeFacility = id => {
        onChange(value.filter(v => v.fusion_facility_id !== id))
    }

    return (
        <Box>
            {/* assigned list primary content */}
            {value.length === 0 ? (
                <Box sx={{
                    px: 2, py: 3, textAlign: 'center',
                    border: '1px dashed #ddd', borderRadius: '8px',
                    backgroundColor: '#fafafa',
                }}>
                    <Icon icon='mdi:office-building-outline' width={24} color='#bbb' />
                    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                        {emptyMessage || 'No facilities assigned yet.'}
                    </Typography>
                </Box>
            ) : (
                <Box sx={{
                    maxHeight: 260, overflowY: 'auto',
                    border: '1px solid #e8e8e8', borderRadius: '8px',
                    backgroundColor: '#fff',
                }}>
                    {value.map((f, idx) => (
                        <Box
                            key={f.fusion_facility_id}
                            sx={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                px: 1.5, py: 1,
                                borderBottom: idx === value.length - 1 ? 'none' : '1px solid #f5f5f5',
                                '&:hover': { backgroundColor: '#fafafa' },
                            }}
                        >
                            <Typography variant='body2' sx={{ color: '#333', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {f.facility_name}
                            </Typography>
                            <IconButton
                                size='small'
                                title='Remove facility'
                                onClick={() => removeFacility(f.fusion_facility_id)}
                                sx={{ color: '#999', '&:hover': { color: '#c0392b', backgroundColor: 'rgba(192, 57, 43, 0.06)' } }}
                            >
                                <Icon icon='mdi:close' width={16} />
                            </IconButton>
                        </Box>
                    ))}
                </Box>
            )}

            {/* add facility panel secondary visually distinct */}
            <Box
                ref={containerRef}
                sx={{
                    mt: 2, p: 1.5,
                    border: '1px solid #fde4a6',
                    borderRadius: '8px',
                    backgroundColor: '#fffdf6',
                    position: 'relative',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                    <Icon icon='mdi:plus-circle-outline' width={14} color='#fdb615' />
                    <Typography variant='caption' sx={{ fontWeight: 700, color: '#7a5c00', textTransform: 'uppercase', letterSpacing: '0.3px', fontSize: 11 }}>
                        Add Facility
                    </Typography>
                </Box>

                <TextField
                    fullWidth
                    size='small'
                    placeholder='Type facility name...'
                    value={search}
                    onChange={e => { setSearch(e.target.value); setOpen(true) }}
                    onFocus={() => setOpen(true)}
                    InputProps={{
                        startAdornment: <InputAdornment position='start'><Icon icon='mdi:magnify' color='#999' /></InputAdornment>,
                        sx: { backgroundColor: '#fff' },
                    }}
                />

                {/* dropdown floats over whitespace below does not overlap the */}
                {dropdownOpen && (search.length > 0 || filteredOptions.length > 0) && (
                    <Box sx={{
                        position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20,
                        mt: 0.5, maxHeight: 240, overflowY: 'auto',
                        backgroundColor: '#fff',
                        border: '1px solid #fdb615',
                        borderRadius: '8px',
                        boxShadow: '0 6px 24px rgba(0,0,0,0.12)',
                    }}>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map(opt => (
                                <Box
                                    key={opt.fusion_facility_id}
                                    onClick={() => addFacility(opt)}
                                    sx={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
                                        px: 1.5, py: 1, cursor: 'pointer',
                                        borderBottom: '1px solid #f5f5f5',
                                        '&:last-child': { borderBottom: 'none' },
                                        '&:hover': { backgroundColor: '#fff8ee' },
                                    }}
                                >
                                    <Box sx={{ minWidth: 0, flex: 1 }}>
                                        <Typography variant='body2' sx={{ color: '#333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {opt.facility_name}
                                        </Typography>
                                        {(opt.city || opt.state) && (
                                            <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: 11 }}>
                                                {[opt.city, opt.state].filter(Boolean).join(', ')}
                                            </Typography>
                                        )}
                                    </Box>
                                    <Box sx={{
                                        display: 'inline-flex', alignItems: 'center', gap: 0.3,
                                        px: 0.8, py: '2px', borderRadius: '10px',
                                        backgroundColor: '#fff8ee', border: '1px solid #fdb615',
                                        color: '#7a5c00', fontSize: 10, fontWeight: 700, letterSpacing: '0.3px',
                                        whiteSpace: 'nowrap', flexShrink: 0,
                                    }}>
                                        <Icon icon='mdi:plus' fontSize={11} />
                                        ADD
                                    </Box>
                                </Box>
                            ))
                        ) : (
                            <Box sx={{ p: 1.5 }}>
                                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                    No matching facilities.
                                </Typography>
                            </Box>
                        )}
                    </Box>
                )}
            </Box>
        </Box>
    )
}

// component
const PricingRule = () => {
    const groups  = hospitalGroup()
    const pricing = pricingRule()
    const myTeam  = useMyFacilities()
    const { setLoading } = useSpinner()

    const groupFileRef = useRef(null)
    const ptFileRef    = useRef(null)
    const facFileRef   = useRef(null)

    // forms
    const {
        control: groupControl,
        handleSubmit: handleGroupSubmit,
        setValue: setGroupValue,
        formState: { errors: groupErrors },
        reset,
    } = useForm({
        resolver: yupResolver(groupSchema),
        defaultValues: { groupName: '', groupID: null }
    })

    // active view
    const [activeView, setActiveView] = useState('facilities')

    // deep link receiver state when my facilities sends users
    const router              = useRouter()
    const deepLinkConsumedRef = useRef(false)
    // pending deep link target when set the table shows a opening
    const [pendingDeepLink, setPendingDeepLink] = useState(null)
    // track whether the facilities fetch has completed at least
    const [facilitiesLoaded, setFacilitiesLoaded] = useState(false)

    // modal state hospital groups
    const [open, setOpen]                           = useState(false)
    const [openAddRole, setOpenAddRole]             = useState(false)
    const [editRow, setEditRow]                     = useState(null)
    const [openDeleteGroup, setOpenDeleteGroup]     = useState(false)
    const [selectedRow, setSelectedRow]             = useState(null)
    const [editFacilities, setEditFacilities]       = useState([])
    const [assignLoading, setAssignLoading]         = useState(false)
    const [groupAssignSaving, setGroupAssignSaving] = useState(false)
    const [groupUploadFile, setGroupUploadFile]     = useState(null)
    const [groupUploadErrors, setGroupUploadErrors] = useState([])
    const [groupUploadLoading, setGroupUploadLoading] = useState(false)
    const [groupUploadSuccess, setGroupUploadSuccess] = useState(false)
    const [groupFacilitiesExpanded, setGroupFacilitiesExpanded] = useState(false)

    // modal state price types
    const [openPriceTypeEdit, setOpenPriceTypeEdit] = useState(false)
    const [editPriceType, setEditPriceType]         = useState(null)
    const [ptUploadFile, setPtUploadFile]           = useState(null)
    const [ptUploadErrors, setPtUploadErrors]       = useState([])
    const [ptUploadLoading, setPtUploadLoading]     = useState(false)
    const [ptUploadSuccess, setPtUploadSuccess]     = useState(false)
    const [ptAssignedFacilities, setPtAssignedFacilities] = useState([])
    const [ptOriginalAssigned, setPtOriginalAssigned]     = useState([])
    const [ptFacilitiesExpanded, setPtFacilitiesExpanded] = useState(false)
    const [ptAssignSaving, setPtAssignSaving]             = useState(false)

    // modal state facility detail
    const [openFacility, setOpenFacility]           = useState(false)
    const [editFacility, setEditFacility]           = useState(null)
    const [facUploadFile, setFacUploadFile]         = useState(null)
    const [facUploadErrors, setFacUploadErrors]     = useState([])
    const [facUploadLoading, setFacUploadLoading]   = useState(false)
    const [facUploadSuccess, setFacUploadSuccess]   = useState(false)
    const [facLockState, setFacLockState]           = useState(0)
    const [facTierId, setFacTierId]                 = useState(null)
    // original values captured on open used to detect pending
    const [facOriginalTier, setFacOriginalTier]     = useState(null)
    const [facOriginalLock, setFacOriginalLock]     = useState(0)
    const [facSavingAll, setFacSavingAll]           = useState(false)
    // collapsible facility price list import export section
    const [facImportExpanded, setFacImportExpanded] = useState(false)

    // modal state add facility search
    const [openFacilitySearch, setOpenFacilitySearch]   = useState(false)
    const [facilitySearchTerm, setFacilitySearchTerm]   = useState('')
    const [facilitySearchResults, setFacilitySearchResults] = useState([])
    const [facilitySearchLoading, setFacilitySearchLoading] = useState(false)
    const [selectedNewFacility, setSelectedNewFacility] = useState(null)
    const [openAddFacility, setOpenAddFacility]         = useState(false)

    // shared table state
    const [pagination, setPagination]     = useState({ pageIndex: 0, pageSize: 10 })
    const [globalFilter, setGlobalFilter] = useState('')
    const [sorting, setSorting]           = useState([])

    // row selection facilities table used for the multi facility
    const [facilityRowSelection, setFacilityRowSelection] = useState({})
    const [bulkExportLoading, setBulkExportLoading]       = useState(false)
    const [columnsAnchor, setColumnsAnchor]               = useState(null)

    // fetch on mount
    useEffect(() => {
        groups.fetchHospitalGroups()
        pricing.fetchPriceTypes()
        pricing.fetchFacilities()
        myTeam.fetchMyFacilities()
    }, [])

    // track when facilities have loaded at least once we require
    useEffect(() => {
        if (Array.isArray(pricing.facilities) && pricing.facilities.length > 0) {
            setFacilitiesLoaded(true)
        }
    }, [pricing.facilities])

    // deep link receiver when my facilities sends users here via
    useEffect(() => {
        if (!router.isReady) return
        if (deepLinkConsumedRef.current) return
        const { facilityId } = router.query
        if (!facilityId) return

        // url has the deep link set pending state so the user sees
        if (!pendingDeepLink) setPendingDeepLink(String(facilityId))

        // wait until facilities are actually populated length 0 empty
        if (!facilitiesLoaded) return

        const list = Array.isArray(pricing.facilities) ? pricing.facilities : []
        const target = list.find(
            f => String(f.fusion_facility_id) === String(facilityId)
        )
        deepLinkConsumedRef.current = true
        setActiveView('facilities')
        setPendingDeepLink(null)
        if (target) {
            handleEditFacility(target)
        } else {
            console.warn('[PricingRule] Deep link facility not found', {
                requestedId: facilityId,
                visibleFacilityCount: list.length,
            })
            toast.error(`Couldn't open facility — it's not in your accessible list. (ID: ${facilityId})`)
        }
    }, [router.isReady, router.query, pricing.facilities, facilitiesLoaded])

    // deep link safety timeout if facilities never finish loading
    useEffect(() => {
        if (!pendingDeepLink) return
        if (facilitiesLoaded) return
        const timer = setTimeout(() => {
            if (!facilitiesLoaded && !deepLinkConsumedRef.current) {
                deepLinkConsumedRef.current = true
                setPendingDeepLink(null)
                console.warn('[PricingRule] Deep link timed out waiting for facilities to load')
                toast.error('Couldn\'t load facilities in time. Please refresh and try again.')
            }
        }, 30000)
        return () => clearTimeout(timer)
    }, [pendingDeepLink, facilitiesLoaded])

    useEffect(() => { setLoading(groups.loading) }, [groups.loading, setLoading])

    // reset table when switching views
    useEffect(() => {
        setPagination({ pageIndex: 0, pageSize: 10 })
        setGlobalFilter('')
        setSorting([])
    }, [activeView])

    // hospital groups table data
    const groupTableData = useMemo(() => {
        const raw = groups?.hospitalGroups?.pricingGroupList
        if (!Array.isArray(raw)) return []
        return raw.map(row => ({ ...row, id: row.groupID }))
    }, [groups?.hospitalGroups?.pricingGroupList])

    // precompute facility counts per group so we don t filter per
    const facilitiesByGroup = useMemo(() => {
        const map = new Map()
        const priceTypes = Array.isArray(pricing.priceTypes) ? pricing.priceTypes : []
        const facilities = Array.isArray(pricing.facilities) ? pricing.facilities : []
        for (const pt of priceTypes) {
            const count = facilities.filter(f => f.price_type_id === pt.id).length
            map.set(pt.name, count)
        }
        return map
    }, [pricing.priceTypes, pricing.facilities])

    const groupColumns = useMemo(() => [
        {
            accessorKey: 'group_name',
            header: 'Group Name',
            enableSorting: true,
            size: 290,
            accessorFn: row => (row.group_name ?? '').toString().trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.group_name}
                </Typography>
            ),
            muiFilterTextFieldProps: {
                placeholder: 'Filter by Group Name',
                sx: COLUMN_FILTER_INPUT_SX,
            },
        },
        {
            id: 'facility_count',
            header: 'Facilities Using This Group',
            size: 240,
            enableSorting: true,
            // sort and filter on the numeric count rather than the
            accessorFn: row => facilitiesByGroup.get(row.group_name) ?? 0,
            Cell: ({ row }) => {
                const count = facilitiesByGroup.get(row.original.group_name) ?? 0
                // empty state no facilities nothing to drill into
                if (count === 0) {
                    return (
                        <Typography variant='body2' sx={{ color: 'text.disabled', fontSize: '0.875rem' }}>
                            No facilities assigned
                        </Typography>
                    )
                }
                // click open the group modal with the assigned facilities
                return (
                    <Box
                        component='span'
                        title={`View the ${count} facility${count === 1 ? '' : 'ies'} assigned to ${row.original.group_name}`}
                        onClick={e => { e.stopPropagation(); handleViewGroupFacilities(row.original) }}
                        sx={{
                            display: 'inline-flex', alignItems: 'center', gap: 0.5,
                            color: 'text.secondary', fontSize: '0.875rem',
                            cursor: 'pointer',
                            transition: 'color 0.15s',
                            '&:hover': { color: '#fdb615' },
                        }}
                    >
                        <strong style={{ color: '#083A4A' }}>{count}</strong>
                        {count === 1 ? 'facility' : 'facilities'}
                    </Box>
                )
            },
            muiFilterTextFieldProps: {
                placeholder: 'Filter by count',
                sx: COLUMN_FILTER_INPUT_SX,
            },
        },
    // eslint disable next line react hooks exhaustive deps
    ], [facilitiesByGroup])

    // facilities table uses myteam myfacilities the 1 484 real
    const facilityTableData = useMemo(() => {
    const raw = Array.isArray(pricing?.facilities) ? pricing.facilities : []
    return raw.filter(f => f.pricing_category)
}, [pricing?.facilities])

    const facilityColumns = useMemo(() => [
        {
            accessorKey: 'facility_name',
            header: 'Facility Name',
            enableSorting: true,
            size: 360,
            accessorFn: row => (row.facility_name ?? '').toString().trim().toLowerCase(),
            Cell: ({ row }) => (
                <FacilityAvatarCell
                    name={row.original.facility_name}
                    href={getFacilityDetailHref(row.original)}
                />
            ),
            muiFilterTextFieldProps: {
                placeholder: 'Filter by Facility Name',
                sx: COLUMN_FILTER_INPUT_SX,
            },
        },
        {
            accessorKey: 'pricing_category',
            header: 'Price Type',
            size: 200,
            accessorFn: row => (row.pricing_category ?? '').toString().trim().toLowerCase(),
            // the price type text is a one click export shortcut clicking
            Cell: ({ row }) => {
                const tier = row.original.pricing_category
                if (!tier) {
                    return <Typography variant='body2' sx={{ color: 'text.disabled', fontSize: '0.875rem' }}>—</Typography>
                }
                return (
                    <Box
                        component='span'
                        title={`Export ${row.original.facility_name}'s ${tier} pricing as XLSX`}
                        onClick={e => { e.stopPropagation(); handleExportFacilityRow(row.original) }}
                        sx={{
                            display: 'inline-flex', alignItems: 'center', gap: 0.5,
                            color: 'text.secondary', fontSize: '0.875rem',
                            cursor: 'pointer',
                            transition: 'color 0.15s',
                            '&:hover': {
                                color: '#1d6f42',
                                '& .pt-export-icon': { opacity: 1 },
                            },
                        }}
                    >
                        {tier}
                        <Icon
                            icon='mdi:download-outline'
                            fontSize={14}
                            className='pt-export-icon'
                            style={{ opacity: 0.35, transition: 'opacity 0.15s' }}
                        />
                    </Box>
                )
            },
            muiFilterTextFieldProps: {
                placeholder: 'Filter by Price Type',
                sx: COLUMN_FILTER_INPUT_SX,
            },
        },
    // eslint disable next line react hooks exhaustive deps
    ], [])

    // price types table
    const PROTECTED_NAMES = ['List', 'tier One', 'tier Two', 'Full Commission', 'No Commission']

    // three tier options for the facility modal consignment is
    const tierOptions = useMemo(() => {
        const raw = Array.isArray(pricing?.priceTypes) ? pricing.priceTypes : []
        const findBy = (...names) => {
            for (const n of names) {
                const m = raw.find(p => (p.name ?? '').toLowerCase() === n.toLowerCase())
                if (m) return m
            }
            return null
        }
        const list     = findBy('List')
        const tierOne  = findBy('tier one', 'Consignment')
        const tierTwo  = findBy('tier two', 'Contracted')
        return [
            list     ? { id: list.id,    label: 'List'     } : null,
            tierOne  ? { id: tierOne.id, label: 'Tier One' } : null,
            tierTwo  ? { id: tierTwo.id, label: 'Tier Two' } : null,
        ].filter(Boolean)
    }, [pricing?.priceTypes])

    const priceTypeTableData = useMemo(() => {
        const raw = Array.isArray(pricing?.priceTypes) ? pricing.priceTypes : []
        return raw.filter(pt => PROTECTED_NAMES.map(n => n.toLowerCase()).includes(pt.name.toLowerCase()))
    }, [pricing?.priceTypes])

    const priceTypeColumns = useMemo(() => [
        {
            accessorKey: 'name',
            header: 'Price Type Name',
            enableSorting: true,
            size: 300,
            accessorFn: row => (row.name ?? '').toString().trim().toLowerCase(),
            Cell: ({ row }) => (
                <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    {row.original.name}
                </Typography>
            ),
        },
        {
            accessorKey: 'facility_count',
            header: 'Facilities Using This Type',
            size: 200,
            Cell: ({ row }) => (
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    {row.original.facility_count ?? '—'}
                </Typography>
            ),
        },
    ], [])

    // generic filter sort paginate
    const applyFSP = (rawData, cols, filter, sort, page) => {
        if (!Array.isArray(rawData)) return { paged: [], total: 0, filtered: [] }
        let result = rawData
        if (filter) {
            const f = filter.toLowerCase()
            result = result.filter(row =>
                cols.some(col => {
                    const val = col.accessorFn ? col.accessorFn(row) : row[col.accessorKey]
                    return String(val ?? '').toLowerCase().includes(f)
                })
            )
        }
        if (sort.length > 0) {
            const { id, desc } = sort[sort.length - 1]
            const col = cols.find(c => c.accessorKey === id)
            result = [...result].sort((a, b) => {
                const aV = col?.accessorFn ? col.accessorFn(a) : a[id] ?? ''
                const bV = col?.accessorFn ? col.accessorFn(b) : b[id] ?? ''
                return desc ? String(bV).localeCompare(String(aV)) : String(aV).localeCompare(String(bV))
            })
        }
        const start = page.pageIndex * page.pageSize
        // filtered full filtered sorted set no pagination used by
        return { paged: result.slice(start, start + page.pageSize), total: result.length, filtered: result }
    }

    const { paged: pagedGroups,     total: totalGroups }     = useMemo(() => applyFSP(groupTableData,     groupColumns,     globalFilter, sorting, pagination), [groupTableData,     groupColumns,     globalFilter, sorting, pagination])
    const { paged: pagedFacilities, total: totalFacilities, filtered: filteredFacilities } = useMemo(() => applyFSP(facilityTableData,  facilityColumns,  globalFilter, sorting, pagination), [facilityTableData,  facilityColumns,  globalFilter, sorting, pagination])
    const { paged: pagedPriceTypes, total: totalPriceTypes } = useMemo(() => applyFSP(priceTypeTableData, priceTypeColumns, globalFilter, sorting, pagination), [priceTypeTableData, priceTypeColumns, globalFilter, sorting, pagination])

    const memoizedInitialState = useMemo(() => ({ showGlobalFilter: true }), [])

    // per table initial states with explicit columnorder so the
    const facilitiesInitialState = useMemo(() => ({
        showGlobalFilter: true,
        columnOrder: ['facility_name', 'pricing_category', 'mrt-row-actions'],
    }), [])
    const groupsInitialState = useMemo(() => ({
        showGlobalFilter: true,
        columnOrder: ['group_name', 'facility_count', 'mrt-row-actions'],
    }), [])
    const priceTypesInitialState = useMemo(() => ({
        showGlobalFilter: true,
        columnOrder: ['name', 'facility_count', 'mrt-row-actions'],
    }), [])

    // hospital group handlers
    const handleAddRoleClickOpen = () => { reset(); setOpenAddRole(true) }
    const handleCloseAddRole     = () => { reset(); setOpenAddRole(false) }

    const handleEditGroup = async row => {
        setGroupValue('groupName', row.group_name)
        setGroupValue('groupID', row.groupID)
        setEditRow(row)
        setGroupUploadFile(null)
        setGroupUploadErrors([])
        setGroupUploadSuccess(false)
        const groupPriceType = pricing.priceTypes.find(p => p.name === row.group_name)
        if (groupPriceType && Array.isArray(pricing.facilities)) {
            const preSelected = pricing.facilities.filter(f => f.price_type_id === groupPriceType.id)
            setEditFacilities(preSelected)
        } else {
            setEditFacilities([])
        }

        setOpen(true)
    }
    // click on the facilities using this group count opens the
    const handleViewGroupFacilities = async row => {
        await handleEditGroup(row)
        setGroupFacilitiesExpanded(true)
    }

    const handleClose = () => {
        reset(); setOpen(false); setEditFacilities([])
        setGroupUploadFile(null); setGroupUploadErrors([]); setGroupUploadSuccess(false)
        setGroupFacilitiesExpanded(false)
    }

    const handleClickDeleteOpen  = row => { setSelectedRow(row); setOpenDeleteGroup(true) }
    const handleClickDeleteClose = () => setOpenDeleteGroup(false)

    const onSubmitAdd = async data => {
        const response = await groups.createHospitalGroup(data.groupName)
        if (response?.messageCode === 200 && response?.messageType === 'success') {
            groups.fetchHospitalGroups(); handleCloseAddRole()
        }
    }

    const onSubmitEdit = async formData => {
        const response = await groups.updateHospitalGroup({ groupID: editRow?.groupID, groupName: formData.groupName })
        if (response?.messageCode !== 200) return
        if (editFacilities.length > 0) {
            const groupPriceType = pricing.priceTypes.find(p => p.name === editRow?.group_name)
            if (groupPriceType) {
                setAssignLoading(true)
                await pricing.assignFacilities(groupPriceType.id, editFacilities.map(f => f.fusion_facility_id ?? f.id))
                setAssignLoading(false)
            } else {
                toast.error(`No price type found matching "${editRow?.group_name}"`)
            }
        }
        groups.fetchHospitalGroups(); handleClose()
    }

    // save only the facility assignments for this group mirrors
    const handleSaveGroupAssignments = async () => {
        if (!editRow?.groupID) return
        const groupPriceType = pricing.priceTypes.find(p => p.name === editRow?.group_name)
        if (!groupPriceType) {
            toast.error(`No price type found matching "${editRow?.group_name}"`)
            return
        }
        setGroupAssignSaving(true)
        const res = await pricing.assignFacilities(
            groupPriceType.id,
            editFacilities.map(f => f.fusion_facility_id ?? f.id)
        )
        setGroupAssignSaving(false)
        if (res?.messageCode === 200) {
            pricing.fetchFacilities()
            toast.success('Facility assignments updated.')
        } else {
            toast.error(res?.message || 'Failed to update assignments.')
        }
    }

    const handleConfirmDelete = async () => {
        const id = selectedRow?.groupID
        if (!id) return
        const res = await groups.deleteHospitalGroup(id)
        if (res?.messageCode === 200) { setOpenDeleteGroup(false); handleClose() }
    }

    const handleDownloadGroupPricing = () => {
        if (!editRow?.groupID) return
        pricing.downloadGroupPricing(editRow.groupID, editRow.group_name)
    }

    const handleGroupUpload = async () => {
        if (!groupUploadFile || !editRow?.groupID) return
        setGroupUploadLoading(true); setGroupUploadErrors([]); setGroupUploadSuccess(false)
        const pt = pricing.priceTypes.find(p => p.name === editRow.group_name)
        if (!pt) {
            setGroupUploadErrors(['No price type found for this group.'])
            setGroupUploadLoading(false)
            return
        }
        const res = await pricing.uploadGroupPricing(groupUploadFile, pt.id)
        setGroupUploadLoading(false)
        if (res?.messageCode === 200) {
            setGroupUploadSuccess(true); setGroupUploadFile(null)
            if (groupFileRef.current) groupFileRef.current.value = null
        } else {
            setGroupUploadErrors(res?.data?.errors || [res?.message || 'Import failed.'])
        }
    }

    // direct from row export handlers no modal needed
    const handleExportFacilityRow = row => {
        if (!row?.fusion_facility_id) return
        pricing.downloadPricing(row.fusion_facility_id, row.facility_name)
    }
    const handleExportGroupRow = row => {
        if (!row?.groupID) return
        pricing.downloadGroupPricing(row.groupID, row.group_name)
    }
    const handleExportPriceTypeRow = row => {
        if (!row?.id) return
        pricing.downloadPriceTypeTemplate(row.id, row.name)
    }

    // bulk facility pricing export multi facility view only used
    const BULK_EXPORT_ENDPOINT = '/fo-pricing/bulk-export/' // todo confirm path with backend
    const BULK_EXPORT_AVAILABLE = true // flip to true once backend is live

    const doBulkExport = async (facilityIds, scope) => {
        if (!facilityIds || facilityIds.length === 0) {
            toast.error('No facilities to export.')
            return
        }
        setBulkExportLoading(true)
        try {
            if (BULK_EXPORT_AVAILABLE) {
                // production path single bulk call
                const apiBase = process.env.NEXT_PUBLIC_API_URL || ''
                const token   = localStorage.getItem('accessToken')
                const res = await fetch(`${apiBase}${BULK_EXPORT_ENDPOINT}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type':  'application/json',
                    },
                    body: JSON.stringify({ facility_ids: facilityIds }),
                })
                if (!res.ok) {
                    let msg = `Server returned ${res.status}`
                    try {
                        const err = await res.json()
                        msg = err?.message || msg
                    } catch {}
                    toast.error('Bulk export failed: ' + msg)
                    return
                }
                const blob = await res.blob()
                const url = window.URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                const stamp = new Date().toISOString().slice(0, 10)
                link.setAttribute('download', `Pricing_${scope}_VIEW_ONLY_${stamp}.xlsx`)
                document.body.appendChild(link); link.click(); link.remove()
                window.URL.revokeObjectURL(url)
                toast.success(`Exported pricing for ${facilityIds.length} facility(ies).`)
            } else {
                // fallback path sequential per facility downloads inform the
                toast(
                    `Bulk export endpoint not deployed yet — downloading ${facilityIds.length} individual file(s). One bulk file will replace this once the backend is live.`,
                    { duration: 6000 }
                )
                for (const id of facilityIds) {
                    const fac = facilityTableData.find(f => String(f.fusion_facility_id) === String(id))
                    if (fac) await pricing.downloadPricing(fac.fusion_facility_id, fac.facility_name)
                }
            }
        } catch (err) {
            toast.error('Bulk export failed: ' + (err?.message || 'Unknown error'))
        } finally {
            setBulkExportLoading(false)
        }
    }

    const handleExportAllPricing = () => {
        const ids = facilityTableData.map(f => f.fusion_facility_id).filter(Boolean)
        doBulkExport(ids, 'All')
    }
    const handleExportFilteredPricing = () => {
        const ids = (filteredFacilities || []).map(f => f.fusion_facility_id).filter(Boolean)
        if (ids.length === 0) {
            toast.error('No filtered rows to export.')
            return
        }
        doBulkExport(ids, 'Filtered')
    }
    const handleExportSelectedPricing = () => {
        const ids = Object.keys(facilityRowSelection).filter(id => facilityRowSelection[id])
        if (ids.length === 0) {
            toast.error('No rows selected.')
            return
        }
        doBulkExport(ids, 'Selected')
    }
    const selectedFacilityCount = useMemo(
        () => Object.values(facilityRowSelection).filter(Boolean).length,
        [facilityRowSelection]
    )

    // facility handlers
    const handleEditFacility = row => {
        setEditFacility(row); setFacUploadFile(null); setFacUploadErrors([]); setFacUploadSuccess(false)
        setFacLockState(row?.is_price_locked ? 1 : 0)
        setFacTierId(row?.price_type_id ?? null)
        setFacOriginalLock(row?.is_price_locked ? 1 : 0)
        setFacOriginalTier(row?.price_type_id ?? null)
        setOpenFacility(true)
    }
    const handleCloseFacility = () => {
        setOpenFacility(false); setEditFacility(null)
        setFacUploadFile(null); setFacUploadErrors([]); setFacUploadSuccess(false)
        setFacLockState(0)
        setFacTierId(null)
        setFacOriginalLock(0); setFacOriginalTier(null)
        setFacSavingAll(false)
        setFacImportExpanded(false)
    }
    const handleDownloadFacilityPricing = async () => {
        if (!editFacility?.fusion_facility_id) return
        pricing.downloadPricing(editFacility.fusion_facility_id, editFacility.facility_name)
    }
    const handleFacilityUpload = async () => {
        if (!facUploadFile || !editFacility?.fusion_facility_id) return
        setFacUploadLoading(true); setFacUploadErrors([]); setFacUploadSuccess(false)
        const res = await pricing.uploadPricing(editFacility.fusion_facility_id, facUploadFile)
        setFacUploadLoading(false)
        if (res?.messageCode === 200) {
            setFacUploadSuccess(true); setFacUploadFile(null)
            if (facFileRef.current) facFileRef.current.value = null
        } else {
            setFacUploadErrors(res?.data?.errors || [res?.message || 'Import failed.'])
        }
    }
    // whether there are un saved tier lock changes in the
    const facHasPendingChanges = useMemo(
        () => (facTierId !== facOriginalTier) || (facLockState !== facOriginalLock),
        [facTierId, facOriginalTier, facLockState, facOriginalLock]
    )
    // explicit save commits tier lock in sequence staged button
    const handleSaveFacilityChanges = async () => {
        if (!editFacility?.fusion_facility_id || !facHasPendingChanges) return
        setFacSavingAll(true)
        let tierOk = true
        let lockOk = true
        // save tier if changed
        if (facTierId !== facOriginalTier && facTierId) {
            const res = await apiRequest({
                url: `/fo-facilities/${editFacility.fusion_facility_id}/price-type/`,
                method: 'POST',
                data: { price_type_id: facTierId },
            })
            if (res?.messageCode === 200) {
                const newName = res?.context?.assignment?.price_type_name
                setEditFacility(prev => prev ? { ...prev, price_type_id: facTierId, price_type_name: newName || prev.price_type_name } : prev)
                setFacOriginalTier(facTierId)
            } else {
                tierOk = false
                toast.error(res?.message || 'Failed to update tier.')
            }
        }
        // save lock if changed
        if (facLockState !== facOriginalLock) {
            const res = await apiRequest({
                url: `/fo-facilities/${editFacility.fusion_facility_id}/lock-pricing/`,
                method: 'POST',
                data: { is_price_locked: facLockState },
            })
            if (res?.messageCode === 200) {
                setEditFacility(prev => prev ? { ...prev, is_price_locked: facLockState } : prev)
                setFacOriginalLock(facLockState)
            } else {
                lockOk = false
                toast.error(res?.message || 'Failed to update lock.')
            }
        }
        setFacSavingAll(false)
        if (tierOk && lockOk) {
            pricing.fetchFacilities()
            toast.success('Facility updated.')
        }
    }
    // lightweight local togglers do not call the api the save
    const handleLocalTierSelect = newPriceTypeId => {
        if (!newPriceTypeId) return
        setFacTierId(newPriceTypeId)
    }
    const handleLocalLockToggle = () => {
        setFacLockState(prev => (prev === 1 ? 0 : 1))
    }

    // add facility handlers
    const handleFacilitySearchChange = async (value) => {
        setFacilitySearchTerm(value)
        if (!value || value.length < 2) { setFacilitySearchResults([]); return }
        setFacilitySearchLoading(true)
        try {
            const res = await apiRequest({ url: `/fo-facilities/?search=${encodeURIComponent(value)}`, method: 'GET' })
            setFacilitySearchResults(res?.data?.facilities || [])
        } catch (e) {
            setFacilitySearchResults([])
        } finally {
            setFacilitySearchLoading(false)
        }
    }
    const handleSelectNewFacility = (facility) => {
        if (facility.pricing_category) {
            toast.error('This facility has already been added to Fusion Orthopedics.')
            return
        }
        setSelectedNewFacility(facility)
        setOpenFacilitySearch(false)
        setOpenAddFacility(true)
    }
    const handleFacilityAdded = async () => {
        setOpenAddFacility(false)
        const fusionFacilityId = selectedNewFacility?.fusion_facility_id
        setSelectedNewFacility(null)
        setFacilitySearchTerm('')
        setFacilitySearchResults([])
        await new Promise(resolve => setTimeout(resolve, 1000))
        if (fusionFacilityId) await pricing.syncFacilityPricing(fusionFacilityId)
        pricing.fetchFacilities()
    }

    // price type handlers
    const handleEditPriceType = row => {
        setEditPriceType(row); setPtUploadFile(null); setPtUploadErrors([]); setPtUploadSuccess(false)
        setPtFacilitiesExpanded(false)
        if (Array.isArray(pricing.facilities)) {
            const current = pricing.facilities.filter(f => f.price_type_id === row.id)
            setPtAssignedFacilities(current)
            setPtOriginalAssigned(current)
        } else {
            setPtAssignedFacilities([])
            setPtOriginalAssigned([])
        }
        setOpenPriceTypeEdit(true)
    }

    const handleClosePriceTypeEdit = () => {
        setOpenPriceTypeEdit(false); setEditPriceType(null)
        setPtUploadFile(null); setPtUploadErrors([]); setPtUploadSuccess(false)
        setPtAssignedFacilities([]); setPtOriginalAssigned([]); setPtFacilitiesExpanded(false)
    }

    const handleDownloadPriceTypeTemplate = () => {
        if (!editPriceType?.id) return
        pricing.downloadPriceTypeTemplate(editPriceType.id, editPriceType.name)
    }
    const handlePriceTypeUpload = async () => {
        if (!ptUploadFile || !editPriceType?.id) return
        setPtUploadLoading(true); setPtUploadErrors([]); setPtUploadSuccess(false)
        const res = await pricing.uploadPriceTypeTemplate(ptUploadFile, editPriceType.id)
        setPtUploadLoading(false)
        if (res?.messageCode === 200) {
            setPtUploadSuccess(true); setPtUploadFile(null)
            if (ptFileRef.current) ptFileRef.current.value = null
            pricing.fetchPriceTypes()
        } else {
            setPtUploadErrors(res?.data?.errors || [res?.message || 'Import failed.'])
        }
    }
    const handleSavePriceTypeAssignments = async () => {
        if (!editPriceType?.id) return
        const originalIds = new Set(ptOriginalAssigned.map(f => f.fusion_facility_id))
        const currentIds  = new Set(ptAssignedFacilities.map(f => f.fusion_facility_id))
        const added   = [...currentIds].filter(id => !originalIds.has(id))
        const removed = [...originalIds].filter(id => !currentIds.has(id))

        if (added.length === 0 && removed.length === 0) {
            toast('No facility changes to save')
            return
        }

        setPtAssignSaving(true)
        try {
            if (added.length > 0) {
                await pricing.assignFacilities(editPriceType.id, added)
            }
            if (removed.length > 0) {
                const listPt = pricing.priceTypes.find(p => p.name.toLowerCase() === 'list')
                if (!listPt) {
                    toast.error('Cannot reassign removed facilities — List price type not found.')
                    setPtAssignSaving(false)
                    return
                }
                await pricing.assignFacilities(listPt.id, removed)
            }
            toast.success(`Saved. ${added.length} added, ${removed.length} removed.`)
            await pricing.fetchFacilities()
            const refreshed = (pricing.facilities || []).filter(f => f.price_type_id === editPriceType.id)
            setPtAssignedFacilities(refreshed)
            setPtOriginalAssigned(refreshed)
        } catch (e) {
            console.error('save price type assignments:', e)
            toast.error('Failed to save assignment changes')
        } finally {
            setPtAssignSaving(false)
        }
    }

    // transparent table props shared table toolbar sharedtoolbar
    const sharedToolbar = (total, actionBtn) => ({
        positionGlobalFilter: 'none',
        globalFilterFn: 'includesString',
        enableToolbarInternalActions: false,
        enableColumnFilters: true,
        enableHiding: true,
        renderTopToolbarCustomActions: ({ table }) => (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', flexWrap: 'wrap' }}>
                <TextField
                    size='small'
                    placeholder='Search…'
                    value={globalFilter}
                    onChange={e => { setGlobalFilter(e.target.value); setPagination(p => ({ ...p, pageIndex: 0 })) }}
                    sx={{ flex: 1, minWidth: 240, maxWidth: 380 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <Icon icon='mdi:magnify' color='#999' />
                            </InputAdornment>
                        ),
                        endAdornment: globalFilter && (
                            <InputAdornment position='end'>
                                <IconButton size='small' edge='end' onClick={() => { setGlobalFilter(''); setPagination(p => ({ ...p, pageIndex: 0 })) }}>
                                    <Icon icon='mdi:close' fontSize={16} />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
                {/* bare orange filter toggle */}
                <IconButton
                    title='Toggle column filters'
                    onClick={() => table.setShowColumnFilters(prev => !prev)}
                    sx={{
                        color: '#fdb615',
                        opacity: table.getState().showColumnFilters ? 1 : 0.85,
                        '&:hover': { backgroundColor: 'rgba(253, 182, 21, 0.08)', opacity: 1 },
                    }}
                >
                    <Icon icon='mdi:filter-variant' fontSize={22} />
                </IconButton>
                {/* bare orange columns toggle */}
                <IconButton
                    title='Show / hide columns'
                    onClick={e => setColumnsAnchor(e.currentTarget)}
                    sx={{
                        color: '#fdb615',
                        opacity: 0.85,
                        '&:hover': { backgroundColor: 'rgba(253, 182, 21, 0.08)', opacity: 1 },
                    }}
                >
                    <Icon icon='mdi:view-column-outline' fontSize={22} />
                </IconButton>
                <Menu
                    anchorEl={columnsAnchor}
                    open={Boolean(columnsAnchor)}
                    onClose={() => setColumnsAnchor(null)}
                >
                    <Box sx={{ px: 1.5, py: 0.5 }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: 10 }}>
                            Show / Hide Columns
                        </Typography>
                    </Box>
                    {table.getAllLeafColumns()
                        .filter(col => col.id !== 'mrt-row-actions' && col.id !== 'mrt-row-select')
                        .map(col => (
                            <MenuItem
                                key={col.id}
                                onClick={() => col.toggleVisibility()}
                                sx={{ minWidth: 200 }}
                            >
                                <Icon
                                    icon={col.getIsVisible() ? 'mdi:eye-outline' : 'mdi:eye-off-outline'}
                                    style={{ marginRight: 8 }}
                                    fontSize={18}
                                />
                                {typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}
                            </MenuItem>
                        ))}
                </Menu>
                {/* spacer primary action outlined fusion orange on far right */}
                {actionBtn && <Box sx={{ flex: 1, minWidth: 0 }} />}
                {actionBtn}
            </Box>
        ),
        renderBottomToolbarCustomActions: () => {
            const lastPage = Math.max(0, Math.ceil(total / pagination.pageSize) - 1)
            const onFirst = () => setPagination(p => ({ ...p, pageIndex: 0 }))
            const onPrev  = () => setPagination(p => ({ ...p, pageIndex: Math.max(0, p.pageIndex - 1) }))
            const onNext  = () => setPagination(p => ({ ...p, pageIndex: Math.min(lastPage, p.pageIndex + 1) }))
            const onLast  = () => setPagination(p => ({ ...p, pageIndex: lastPage }))
            const start   = total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1
            const end     = Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)
            return (
                <Box sx={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    p: 1, width: '100%', flexWrap: 'wrap', gap: 1.5,
                }}>
                    <Typography variant='body2'>Total Records: {total}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <FormControl size='small' sx={{ minWidth: 95 }}>
                            <Select
                                value={pagination.pageSize}
                                onChange={e => setPagination(prev => ({ ...prev, pageSize: Number(e.target.value), pageIndex: 0 }))}
                                sx={{ '& .MuiSelect-select': { py: 0.6 } }}
                            >
                                {[10, 25, 50, 100].map(size => (
                                    <MenuItem key={size} value={size}>Show {size}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Typography variant='body2' sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                            {total === 0 ? '0 of 0' : `${start}–${end} of ${total}`}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <IconButton size='small' onClick={onFirst} disabled={pagination.pageIndex === 0} title='First page'>
                                <Icon icon='mdi:chevron-double-left' fontSize={20} />
                            </IconButton>
                            <IconButton size='small' onClick={onPrev} disabled={pagination.pageIndex === 0} title='Previous page'>
                                <Icon icon='mdi:chevron-left' fontSize={20} />
                            </IconButton>
                            <IconButton size='small' onClick={onNext} disabled={pagination.pageIndex >= lastPage} title='Next page'>
                                <Icon icon='mdi:chevron-right' fontSize={20} />
                            </IconButton>
                            <IconButton size='small' onClick={onLast} disabled={pagination.pageIndex >= lastPage} title='Last page'>
                                <Icon icon='mdi:chevron-double-right' fontSize={20} />
                            </IconButton>
                        </Box>
                    </Box>
                </Box>
            )
        },
        renderEmptyRowsFallback: () => (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                <Typography className='no-data-table'>No data available</Typography>
            </Box>
        ),
    })

    // shared table base config
    const baseTableConfig = {
        enableSorting: true,
        enableMultiSort: false,
        initialState: memoizedInitialState,
        state: { pagination, globalFilter, sorting },
        onSortingChange: updater => {
            setSorting(prev => {
                const next = typeof updater === 'function' ? updater(prev) : updater
                if (!next || next.length === 0) return []
                const last = next[next.length - 1]
                return last ? [last] : []
            })
        },
        positionActionsColumn: 'last',
        enableSortingRemoval: true,
        enablePagination: false,
        manualPagination: true,
        enableGlobalFilter: true,
        enableToolbarInternalActions: true,
        enableColumnActions: true,
        enableDensityToggle: true,
        enableFullScreenToggle: false,
        enableColumnFilters: false,
        enableRowActions: true,
        onPaginationChange: setPagination,
        onGlobalFilterChange: setGlobalFilter,
        displayColumnDefOptions: {
            'mrt-row-actions': { header: '', size: 120 },
        },
    }

    // reusable upload feedback
    const UploadFeedback = ({ success, errors, successMsg }) => (
        <>
            {success && (
                <Typography variant='body2' sx={{ color: 'success.main', mt: 1 }}>{successMsg}</Typography>
            )}
            {errors.length > 0 && (
                <Box sx={{ mt: 1, p: 1.5, backgroundColor: '#fff0f0', borderRadius: 1, border: '1px solid #f5c6cb' }}>
                    {errors.map((err, i) => (
                        <Typography key={i} variant='body2' sx={{ color: 'error.main', fontSize: 12 }}>{err}</Typography>
                    ))}
                </Box>
            )}
        </>
    )

    return (
        <>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>

                    {/* header title three way toggle */}
                    <Box display='flex' justifyContent='space-between' alignItems='center' mb={3} flexWrap='wrap' gap={2}>
                        <Typography className='text-orange' variant='h4' sx={{ color: '#fdb615' }}>
                            Pricing Rules
                        </Typography>

                        {/* toggle buttons identical visual style to commission report */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ViewToggleBtn
                                active={activeView === 'facilities'}
                                onClick={() => setActiveView('facilities')}
                                svgIcon={<FacilityIcon active={activeView === 'facilities'} />}
                                label='Facilities'
                            />
                            <ViewToggleBtn
                                active={activeView === 'hospitalGroups'}
                                onClick={() => setActiveView('hospitalGroups')}
                                svgIcon={<GroupIcon active={activeView === 'hospitalGroups'} />}
                                label='Hospital Groups'
                            />
                            <ViewToggleBtn
                                active={activeView === 'priceTypes'}
                                onClick={() => setActiveView('priceTypes')}
                                svgIcon={<PriceTagIcon active={activeView === 'priceTypes'} />}
                                label='Price Tiers'
                            />
                        </div>
                    </Box>

                    <Divider sx={{ mb: 3 }} />

                    {/* view facilities */}
                    {activeView === 'facilities' && (
                        <Box>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                                    Every Fusion Facility and its assigned pricing tier. Change a facility's tier, toggle price lock, or edit the facility pricing. Select multiple facilities to export their pricing together for review.
                                </Typography>
                            </Box>
                            <Box className='cus-tabel-data cus-fus-table'>
                                <MaterialReactTable
                                    key='facilities-table'
                                    columns={facilityColumns}
                                    data={pagedFacilities}
                                    rowCount={totalFacilities}
                                    renderRowActions={() => <RowDrillChevron />}
                                    muiTableBodyRowProps={({ row }) => ({
                                        hover: true,
                                        onClick: () => handleEditFacility(row.original),
                                        sx: {
                                            cursor: 'pointer',
                                            '& td': { py: 1.5 },
                                            '&:hover > td': { backgroundColor: `${CASES_ROW_HOVER} !important` },
                                            '&:hover .row-drill-chevron': {
                                                color: '#fdb615', opacity: 1, transform: 'translateX(2px)',
                                            },
                                        },
                                    })}

                                    // row selection keyed by fusion_facility_id so it survives
                                    enableRowSelection
                                    getRowId={row => String(row.fusion_facility_id ?? row.id ?? '')}
                                    state={{
                                        pagination,
                                        globalFilter,
                                        sorting,
                                        rowSelection: facilityRowSelection,
                                    }}
                                    onRowSelectionChange={setFacilityRowSelection}
                                    positionToolbarAlertBanner='none'

                                    // inherit shared sorting pagination filter behavior
                                    enableSorting
                                    enableMultiSort={false}
                                    enableSortingRemoval
                                    enablePagination={false}
                                    manualPagination
                                    enableGlobalFilter
                                    enableToolbarInternalActions={false}
                                    enableColumnActions
                                    enableDensityToggle={false}
                                    enableFullScreenToggle={false}
                                    enableColumnFilters
                                    enableHiding
                                    enableRowActions
                                    positionActionsColumn='last'
                                    onPaginationChange={setPagination}
                                    onGlobalFilterChange={setGlobalFilter}
                                    onSortingChange={updater => {
                                        setSorting(prev => {
                                            const next = typeof updater === 'function' ? updater(prev) : updater
                                            if (!next || next.length === 0) return []
                                            const last = next[next.length - 1]
                                            return last ? [last] : []
                                        })
                                    }}

                                    initialState={{
                                        ...facilitiesInitialState,
                                        showGlobalFilter: true,
                                    }}

                                    // hide the actions header label keep the column
                                    displayColumnDefOptions={{
                                        'mrt-row-actions': { header: '', size: 120 },
                                    }}

                                    // search lives inside rendertoptoolbarcustomactions not the
                                    positionGlobalFilter='none'
                                    globalFilterFn='includesString'

                                    // top toolbar 2 rows row 1 full width search row 2 export add
                                    renderTopToolbarCustomActions={({ table }) => {
                                        // one smart export button some rows selected export selected
                                        const exportMode = selectedFacilityCount > 0
                                            ? 'selected'
                                            : globalFilter
                                                ? 'filtered'
                                                : 'all'
                                        const exportCount = exportMode === 'selected'
                                            ? selectedFacilityCount
                                            : exportMode === 'filtered'
                                                ? (filteredFacilities?.length ?? 0)
                                                : totalFacilities
                                        const exportLabel = exportMode === 'selected'
                                            ? `Export Selected (${exportCount})`
                                            : exportMode === 'filtered'
                                                ? `Export Filtered (${exportCount})`
                                                : `Export All (${exportCount})`
                                        const runExport = () => {
                                            if (exportMode === 'selected')      handleExportSelectedPricing()
                                            else if (exportMode === 'filtered') handleExportFilteredPricing()
                                            else                                 handleExportAllPricing()
                                        }
                                        return (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', flexWrap: 'wrap' }}>
                                                <TextField
                                                    size='small'
                                                    placeholder='Search facilities…'
                                                    value={globalFilter}
                                                    onChange={e => { setGlobalFilter(e.target.value); setPagination(p => ({ ...p, pageIndex: 0 })) }}
                                                    sx={{ flex: 1, minWidth: 240, maxWidth: 380 }}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position='start'>
                                                                <Icon icon='mdi:magnify' color='#999' />
                                                            </InputAdornment>
                                                        ),
                                                        endAdornment: globalFilter && (
                                                            <InputAdornment position='end'>
                                                                <IconButton size='small' edge='end' onClick={() => { setGlobalFilter(''); setPagination(p => ({ ...p, pageIndex: 0 })) }}>
                                                                    <Icon icon='mdi:close' fontSize={16} />
                                                                </IconButton>
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                />
                                                {/* export bare orange icon plain text utility action */}
                                                <Box
                                                    component='button'
                                                    type='button'
                                                    onClick={runExport}
                                                    disabled={bulkExportLoading || exportCount === 0}
                                                    sx={{
                                                        display: 'inline-flex', alignItems: 'center', gap: 0.75,
                                                        px: 1, py: 0.5,
                                                        background: 'none', border: 'none',
                                                        cursor: (bulkExportLoading || exportCount === 0) ? 'not-allowed' : 'pointer',
                                                        opacity: (bulkExportLoading || exportCount === 0) ? 0.4 : 1,
                                                        fontFamily: 'inherit',
                                                        fontSize: '0.875rem',
                                                        color: 'text.primary',
                                                        whiteSpace: 'nowrap',
                                                        transition: 'color 0.15s',
                                                        '&:hover:not(:disabled)': { color: '#fdb615' },
                                                    }}
                                                >
                                                    <Icon icon='mdi:download-outline' fontSize={20} color='#fdb615' />
                                                    {bulkExportLoading ? 'Exporting…' : exportLabel}
                                                </Box>
                                                {/* column filter toggle bare orange icon */}
                                                <IconButton
                                                    title='Toggle column filters'
                                                    onClick={() => table.setShowColumnFilters(prev => !prev)}
                                                    sx={{
                                                        color: '#fdb615',
                                                        opacity: table.getState().showColumnFilters ? 1 : 0.85,
                                                        '&:hover': { backgroundColor: 'rgba(253, 182, 21, 0.08)', opacity: 1 },
                                                    }}
                                                >
                                                    <Icon icon='mdi:filter-variant' fontSize={22} />
                                                </IconButton>
                                                {/* column visibility menu bare orange icon */}
                                                <IconButton
                                                    title='Show / hide columns'
                                                    onClick={e => setColumnsAnchor(e.currentTarget)}
                                                    sx={{
                                                        color: '#fdb615',
                                                        opacity: 0.85,
                                                        '&:hover': { backgroundColor: 'rgba(253, 182, 21, 0.08)', opacity: 1 },
                                                    }}
                                                >
                                                    <Icon icon='mdi:view-column-outline' fontSize={22} />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={columnsAnchor}
                                                    open={Boolean(columnsAnchor)}
                                                    onClose={() => setColumnsAnchor(null)}
                                                >
                                                    <Box sx={{ px: 1.5, py: 0.5 }}>
                                                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: 10 }}>
                                                            Show / Hide Columns
                                                        </Typography>
                                                    </Box>
                                                    {table.getAllLeafColumns()
                                                        .filter(col => col.id !== 'mrt-row-actions' && col.id !== 'mrt-row-select')
                                                        .map(col => (
                                                            <MenuItem
                                                                key={col.id}
                                                                onClick={() => col.toggleVisibility()}
                                                                sx={{ minWidth: 200 }}
                                                            >
                                                                <Icon
                                                                    icon={col.getIsVisible() ? 'mdi:eye-outline' : 'mdi:eye-off-outline'}
                                                                    style={{ marginRight: 8 }}
                                                                    fontSize={18}
                                                                />
                                                                {typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}
                                                            </MenuItem>
                                                        ))}
                                                </Menu>
                                                {/* spacer pushes the primary action button to the far right */}
                                                <Box sx={{ flex: 1, minWidth: 0 }} />
                                                {/* add facility primary action outlined fusion orange button */}
                                                <Button
                                                    onClick={() => setOpenFacilitySearch(true)}
                                                    startIcon={<Icon icon='mdi:plus' fontSize={18} />}
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontWeight: 600,
                                                        fontSize: '0.875rem',
                                                        px: 2.25, py: 0.7,
                                                        height: 38,
                                                        borderRadius: '8px',
                                                        color: '#d89400',
                                                        backgroundColor: 'transparent',
                                                        border: '1.5px solid #fdb615',
                                                        boxShadow: 'none',
                                                        whiteSpace: 'nowrap',
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(253, 182, 21, 0.08)',
                                                            borderColor: '#fdb615',
                                                            color: '#a87000',
                                                            boxShadow: 'none',
                                                        },
                                                    }}
                                                >
                                                    Add Facility
                                                </Button>
                                            </Box>
                                        )
                                    }}

                                    // bottom toolbar total selection left show pagination buttons
                                    renderBottomToolbarCustomActions={() => {
                                        const lastPage = Math.max(0, Math.ceil(totalFacilities / pagination.pageSize) - 1)
                                        const onFirst = () => setPagination(p => ({ ...p, pageIndex: 0 }))
                                        const onPrev  = () => setPagination(p => ({ ...p, pageIndex: Math.max(0, p.pageIndex - 1) }))
                                        const onNext  = () => setPagination(p => ({ ...p, pageIndex: Math.min(lastPage, p.pageIndex + 1) }))
                                        const onLast  = () => setPagination(p => ({ ...p, pageIndex: lastPage }))
                                        const start   = pagination.pageIndex * pagination.pageSize + 1
                                        const end     = Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalFacilities)
                                        return (
                                            <Box sx={{
                                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                p: 1, width: '100%', flexWrap: 'wrap', gap: 1.5,
                                            }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Typography variant='body2'>
                                                        Total Records: {totalFacilities}
                                                    </Typography>
                                                    {selectedFacilityCount > 0 && (
                                                        <Typography variant='body2' sx={{ color: '#fdb615', fontWeight: 600 }}>
                                                            · {selectedFacilityCount} selected
                                                        </Typography>
                                                    )}
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <FormControl size='small' sx={{ minWidth: 95 }}>
                                                        <Select
                                                            value={pagination.pageSize}
                                                            onChange={e => setPagination(prev => ({ ...prev, pageSize: Number(e.target.value), pageIndex: 0 }))}
                                                            sx={{ '& .MuiSelect-select': { py: 0.6 } }}
                                                        >
                                                            {[10, 25, 50, 100].map(size => (
                                                                <MenuItem key={size} value={size}>Show {size}</MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                    <Typography variant='body2' sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                                        {totalFacilities === 0 ? '0 of 0' : `${start}–${end} of ${totalFacilities}`}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                        <IconButton size='small' onClick={onFirst} disabled={pagination.pageIndex === 0} title='First page'>
                                                            <Icon icon='mdi:chevron-double-left' fontSize={20} />
                                                        </IconButton>
                                                        <IconButton size='small' onClick={onPrev} disabled={pagination.pageIndex === 0} title='Previous page'>
                                                            <Icon icon='mdi:chevron-left' fontSize={20} />
                                                        </IconButton>
                                                        <IconButton size='small' onClick={onNext} disabled={pagination.pageIndex >= lastPage} title='Next page'>
                                                            <Icon icon='mdi:chevron-right' fontSize={20} />
                                                        </IconButton>
                                                        <IconButton size='small' onClick={onLast} disabled={pagination.pageIndex >= lastPage} title='Last page'>
                                                            <Icon icon='mdi:chevron-double-right' fontSize={20} />
                                                        </IconButton>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    }}

                                    renderEmptyRowsFallback={() => (
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 6 }}>
                                            {!facilitiesLoaded ? (
                                                <>
                                                    <Box sx={{
                                                        display: 'inline-flex',
                                                        animation: 'pricing-spin 1s linear infinite',
                                                        '@keyframes pricing-spin': {
                                                            from: { transform: 'rotate(0deg)' },
                                                            to:   { transform: 'rotate(360deg)' },
                                                        },
                                                    }}>
                                                        <Icon icon='mdi:loading' fontSize={28} color='#fdb615' />
                                                    </Box>
                                                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                                                        {pendingDeepLink
                                                            ? 'Loading facilities — opening the one you selected…'
                                                            : 'Loading facilities…'}
                                                    </Typography>
                                                </>
                                            ) : (
                                                <>
                                                    <Icon icon='mdi:office-building-outline' fontSize={28} color='#bbb' />
                                                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                                                        No facilities match the current filters.
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
                                    )}

                                    {...casesStyleTableProps}
                                />
                            </Box>
                        </Box>
                    )}

                    {/* view hospital groups */}
                    {activeView === 'hospitalGroups' && (
                        <Box>
                            <Box sx={{ mb: 2 }} className='general-title'>
                                <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                                    Hospital systems that have contracted pricing (i.e. Banner Health, Honor Health). Create or edit a Hospital Group and assign it facilities to apply group pricing.
                                </Typography>
                            </Box>
                            <Box className='cus-tabel-data cus-fus-table'>
                                <MaterialReactTable
                                    key='hospital-groups-table'
                                    columns={groupColumns}
                                    data={pagedGroups}
                                    rowCount={totalGroups}
                                    renderRowActions={() => <RowDrillChevron />}
                                    muiTableBodyRowProps={({ row }) => ({
                                        hover: true,
                                        onClick: () => handleEditGroup(row.original),
                                        sx: {
                                            cursor: 'pointer',
                                            '& td': { py: 1.5 },
                                            '&:hover > td': { backgroundColor: `${CASES_ROW_HOVER} !important` },
                                            '&:hover .row-drill-chevron': {
                                                color: '#fdb615', opacity: 1, transform: 'translateX(2px)',
                                            },
                                        },
                                    })}
                                    {...baseTableConfig}
                                    initialState={groupsInitialState}
                                    {...sharedToolbar(totalGroups, (
                                        <Button
                                            onClick={handleAddRoleClickOpen}
                                            startIcon={<Icon icon='mdi:plus' fontSize={18} />}
                                            sx={{
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                fontSize: '0.875rem',
                                                px: 2.25, py: 0.7,
                                                height: 38,
                                                borderRadius: '8px',
                                                color: '#d89400',
                                                backgroundColor: 'transparent',
                                                border: '1.5px solid #fdb615',
                                                boxShadow: 'none',
                                                whiteSpace: 'nowrap',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(253, 182, 21, 0.08)',
                                                    borderColor: '#fdb615',
                                                    color: '#a87000',
                                                    boxShadow: 'none',
                                                },
                                            }}
                                        >
                                            Add New Group
                                        </Button>
                                    ))}
                                    {...casesStyleTableProps}
                                />
                            </Box>
                        </Box>
                    )}

                    {/* view price types */}
                    {activeView === 'priceTypes' && (
                        <Box>
                            <Box className='cus-tabel-data cus-fus-table'>
                                <MaterialReactTable
                                    key='price-types-table'
                                    columns={priceTypeColumns}
                                    data={pagedPriceTypes}
                                    rowCount={totalPriceTypes}
                                    renderRowActions={() => <RowDrillChevron />}
                                    muiTableBodyRowProps={({ row }) => ({
                                        hover: true,
                                        onClick: () => handleEditPriceType(row.original),
                                        sx: {
                                            cursor: 'pointer',
                                            '& td': { py: 1.5 },
                                            '&:hover > td': { backgroundColor: `${CASES_ROW_HOVER} !important` },
                                            '&:hover .row-drill-chevron': {
                                                color: '#fdb615', opacity: 1, transform: 'translateX(2px)',
                                            },
                                        },
                                    })}
                                    {...baseTableConfig}
                                    initialState={priceTypesInitialState}
                                    {...sharedToolbar(totalPriceTypes)}
                                    {...casesStyleTableProps}
                                />
                            </Box>
                        </Box>
                    )}

                </CardContent>
            </Card>

            {/* add new group modal */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={openAddRole}
                onClose={handleCloseAddRole}
                aria-labelledby='add-group-title'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        minWidth: { xs: '95vw', sm: '520px' },
                        maxWidth: { xs: '95vw', sm: '560px' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    }
                }}
            >
                <DialogTitle id='add-group-title' sx={{ p: 3, background: 'linear-gradient(135deg, #fdb615 0%, #e69c00 100%)', borderRadius: '12px 12px 0 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:domain-plus' fontSize={22} color='white' />
                        <Box>
                            <Typography variant='h6' component='div' color='white' fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                Add New Hospital Group
                            </Typography>
                            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: 500 }}>
                                
                            </Typography>
                        </Box>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={handleCloseAddRole}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3, px: 3, pb: 2 }}>
                    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 2, lineHeight: 1.5 }}>
                        Enter the hospital system name (e.g. Banner Health, HonorHealth). You can assign facilities and import the group's price list after creation.
                    </Typography>
                    <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333', mb: 1 }}>Group Name</Typography>
                    <Controller
                        name='groupName'
                        control={groupControl}
                        render={({ field }) => (
                            <CustomTextField
                                {...field}
                                fullWidth
                                placeholder='e.g. Banner Health'
                                error={!!groupErrors.groupName}
                                helperText={groupErrors.groupName?.message}
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', px: 3, py: 2, justifyContent: 'space-between' }}>
                    <Button onClick={handleCloseAddRole} variant='outlined' size='small'>Cancel</Button>
                    <Button variant='contained' color='warning' size='small' onClick={handleGroupSubmit(onSubmitAdd)}>Create Group</Button>
                </DialogActions>
            </Dialog>

            {/* hospital group edit */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={open}
                onClose={handleClose}
                aria-labelledby='edit-group-title'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        minWidth: { xs: '95vw', sm: '640px' },
                        maxWidth: { xs: '95vw', sm: '720px' },
                        maxHeight: { xs: '92vh', sm: '92vh' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        display: 'flex',
                        flexDirection: 'column',
                    }
                }}
            >
                <DialogTitle id='edit-group-title' sx={{ p: 3, background: 'linear-gradient(135deg, #fdb615 0%, #e69c00 100%)', borderRadius: '12px 12px 0 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:domain' fontSize={22} color='white' />
                        <Box>
                            <Typography variant='h6' component='div' color='white' fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                {editRow?.group_name || 'Hospital Group'}
                            </Typography>
                            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: 500 }}>
                                
                            </Typography>
                        </Box>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 3, px: 3, pb: 2, overflow: 'auto', flex: 1 }}>
                    {/* scope warning */}
                    <Box sx={{ p: 2, mb: 3, backgroundColor: '#fff8f0', border: '1px solid #ffc107', borderRadius: '8px', display: 'flex', gap: 1.5 }}>
                        <Icon icon='mdi:alert-circle-outline' width={20} color='#c28100' style={{ flexShrink: 0, marginTop: 2 }} />
                        <Box>
                            <Typography variant='body2' sx={{ color: '#856404', fontWeight: 700, mb: 0.5 }}>
                                Imports affect every facility in this group
                            </Typography>
                            <Typography variant='caption' sx={{ color: '#6b5a1f', lineHeight: 1.6, display: 'block' }}>
                                Price list changes you save here apply to every facility assigned to this group. To change pricing for a single facility, use the <strong>Facilities</strong> tab instead.
                            </Typography>
                        </Box>
                    </Box>

                    {/* group name */}
                    <Box sx={{ mb: 3 }}>
                        <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333', mb: 1 }}>Group Name</Typography>
                        <Controller
                            name='groupName'
                            control={groupControl}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    error={!!groupErrors.groupName}
                                    helperText={groupErrors.groupName?.message}
                                />
                            )}
                        />
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    {/* assigned facilities */}
                    <Box sx={{ mb: 3 }}>
                        <Box
                            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                            onClick={() => setGroupFacilitiesExpanded(v => !v)}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>
                                    Assigned Facilities
                                </Typography>
                                <Box component='span' sx={{
                                    px: 1, py: '1px', borderRadius: '10px',
                                    backgroundColor: '#fff8ee', border: '1px solid #fdb61540',
                                    color: '#7a5c00', fontSize: 11, fontWeight: 700, letterSpacing: '0.3px'
                                }}>
                                    {editFacilities.length}
                                </Box>
                            </Box>
                            <Icon icon={groupFacilitiesExpanded ? 'mdi:chevron-up' : 'mdi:chevron-down'} width={20} />
                        </Box>

                        {groupFacilitiesExpanded && (
                            <Box sx={{ mt: 1.5 }}>
                                <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 1.5, lineHeight: 1.5 }}>
                                    Every facility listed here uses this group's contracted price list. Remove a facility to reassign it to <strong>List</strong> pricing.
                                </Typography>
                                <CompactFacilityPicker
                                    value={editFacilities}
                                    onChange={setEditFacilities}
                                    options={Array.isArray(pricing.facilities) ? pricing.facilities.filter(f => f.price_type_id != null) : []}
                                    emptyMessage="No facilities assigned to this group yet. Use the search above to add facilities."
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                    <Button
                                        variant='contained'
                                        color='warning'
                                        size='small'
                                        disabled={groupAssignSaving}
                                        onClick={handleSaveGroupAssignments}
                                    >
                                        {groupAssignSaving ? 'Saving...' : 'Save Assignment Changes'}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    {/* import export */}
                    <Box sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>Group Price List</Typography>
                            <Icon
                                icon='mdi:information-outline'
                                width={14}
                                color='#bbb'
                                title='Import an updated price list for this group. All assigned facilities will see the new prices.'
                            />
                        </Box>
                        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 1.5, lineHeight: 1.5 }}>
                            Import an updated price list for this group. Changes apply to every facility in this group.
                        </Typography>

                        <Box sx={{ p: 2, backgroundColor: '#fafafa', border: '1px solid #e8e8e8', borderRadius: '8px' }}>
                            <Typography variant='caption' sx={{ color: '#555', fontWeight: 700, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.3px', fontSize: 10 }}>
                                Import Updated Price List
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <TextField
                                    type='file' size='small'
                                    inputProps={{ accept: '.xlsx' }}
                                    inputRef={groupFileRef}
                                    className='custom-file-label'
                                    onChange={e => {
                                        setGroupUploadFile(e.target.files[0] || null)
                                        setGroupUploadErrors([]); setGroupUploadSuccess(false)
                                    }}
                                    sx={{ flex: 1, backgroundColor: '#fff' }}
                                />
                                <Button variant='contained' color='warning' size='small'
                                    disabled={!groupUploadFile || groupUploadLoading} onClick={handleGroupUpload}>
                                    {groupUploadLoading ? 'Importing...' : 'Import'}
                                </Button>
                            </Box>
                            <UploadFeedback success={groupUploadSuccess} errors={groupUploadErrors} successMsg='Price list updated successfully.' />
                        </Box>

                        {/* secondary export small text only link row level export is */}
                        <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Icon icon='mdi:file-excel-outline' width={14} height={14} color='#999' />
                            <Typography
                                variant='caption'
                                onClick={handleDownloadGroupPricing}
                                sx={{
                                    color: '#666', cursor: 'pointer', textDecoration: 'underline',
                                    textDecorationColor: '#ccc', textUnderlineOffset: '2px',
                                    '&:hover': { color: '#fdb615', textDecorationColor: '#fdb615' },
                                }}
                            >
                                Need the current pricing? Export it here.
                            </Typography>
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', px: 3, py: 2, justifyContent: 'space-between' }}>
                    <Button
                        size='small'
                        onClick={() => { handleClose(); handleClickDeleteOpen(editRow) }}
                        startIcon={<Icon icon='mdi:trash-can-outline' fontSize={18} />}
                        sx={{
                            textTransform: 'none',
                            color: '#c0392b',
                            '&:hover': { backgroundColor: 'rgba(192, 57, 43, 0.06)' },
                        }}
                    >
                        Delete Group
                    </Button>
                    <Button variant='contained' color='warning' size='small' disabled={assignLoading} onClick={handleGroupSubmit(onSubmitEdit)}>
                        {assignLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* facility detail modal from facilities tab */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={openFacility}
                onClose={handleCloseFacility}
                aria-labelledby='edit-facility-title'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        minWidth: { xs: '95vw', sm: '640px' },
                        maxWidth: { xs: '95vw', sm: '720px' },
                        maxHeight: { xs: '92vh', sm: '92vh' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        display: 'flex',
                        flexDirection: 'column',
                    }
                }}
            >
                <DialogTitle id='edit-facility-title' sx={{ p: 3, background: 'linear-gradient(135deg, #fdb615 0%, #e69c00 100%)', borderRadius: '12px 12px 0 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:hospital-building' fontSize={22} color='white' />
                        <Box>
                            <Typography variant='h6' component='div' color='white' fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                {editFacility?.facility_name || 'Facility'}
                            </Typography>
                            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: 500 }}>
                                
                            </Typography>
                        </Box>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={handleCloseFacility}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 3, px: 3, pb: 2, overflow: 'auto', flex: 1 }}>
                    {/* current pricing overview */}
                    {editFacility?.price_type_name && (
                        <Box sx={{ mb: 3, p: 2, backgroundColor: '#fff8ee', border: '1px solid #fdb61540', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Icon icon='mdi:tag-outline' width={20} color='#fdb615' />
                            <Box>
                                <Typography variant='caption' sx={{ color: '#7a5c00', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: 10, fontWeight: 600 }}>
                                    Currently on
                                </Typography>
                                <Typography variant='body2' sx={{ color: '#3d2e00', fontWeight: 700, lineHeight: 1.2 }}>
                                    {editFacility.price_type_name}
                                    {facLockState === 1 && (
                                        <Box component='span' sx={{
                                            display: 'inline-flex', alignItems: 'center', gap: 0.5,
                                            ml: 1, px: 1, py: '2px', borderRadius: '10px',
                                            backgroundColor: '#fef2f2', border: '1px solid #fca5a5',
                                            color: '#c0392b', fontSize: 10, fontWeight: 700, letterSpacing: '0.3px'
                                        }}>
                                            <Icon icon='mdi:lock' fontSize={11} />
                                            LOCKED
                                        </Box>
                                    )}
                                </Typography>
                            </Box>
                        </Box>
                    )}

                    {/* pricing tier section */}
                    <Box sx={{ mb: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.5 }}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>Pricing Tier</Typography>
                            <InfoTooltip
                                title={
                                    <>
                                        Choose which standard tier this facility should use. Each tier has its own product price list.
                                        Click <strong>Save Changes</strong> at the bottom to apply your selection — the facility will see the new tier's prices on their next order.
                                    </>
                                }
                            />
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {tierOptions.map(opt => (
                                <Button
                                    key={opt.id}
                                    variant={facTierId === opt.id ? 'contained' : 'outlined'}
                                    color={facTierId === opt.id ? 'warning' : 'inherit'}
                                    size='small'
                                    disabled={facSavingAll}
                                    onClick={() => handleLocalTierSelect(opt.id)}
                                    sx={{ minWidth: 90 }}
                                >
                                    {opt.label}
                                </Button>
                            ))}
                        </Box>
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    {/* price lock section */}
                    <Box sx={{ mb: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.5 }}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>Price Lock</Typography>
                            <InfoTooltip
                                title={
                                    <>
                                        Prevents sales reps from adjusting prices at case submission. Use this for facilities with contracted pricing that must not be overridden.
                                        Only Admin or Contracts can toggle the lock. Click <strong>Save Changes</strong> at the bottom to apply.
                                    </>
                                }
                            />
                        </Box>
                        <Button
                            variant={facLockState === 1 ? 'contained' : 'outlined'}
                            color={facLockState === 1 ? 'warning' : 'inherit'}
                            size='small'
                            startIcon={<Icon icon={facLockState === 1 ? 'mdi:lock' : 'mdi:lock-open-outline'} />}
                            disabled={facSavingAll}
                            onClick={handleLocalLockToggle}
                        >
                            {facLockState === 1
                                ? 'Pricing Locked — Click to Unlock'
                                : 'Pricing Unlocked — Click to Lock'}
                        </Button>
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    {/* facility price list collapsible import export */}
                    <Box sx={{ mb: 1 }}>
                        <Box
                            onClick={() => setFacImportExpanded(v => !v)}
                            sx={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                cursor: 'pointer', userSelect: 'none',
                                py: 0.5,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>
                                    Facility Price List
                                </Typography>
                                <InfoTooltip title='Import an updated price list for this facility. Imports affect only this facility — other facilities on the same tier are unchanged.' />
                            </Box>
                            <Icon
                                icon={facImportExpanded ? 'mdi:chevron-up' : 'mdi:chevron-down'}
                                width={20}
                                color='#666'
                            />
                        </Box>
                        <Collapse in={facImportExpanded} timeout='auto' unmountOnExit>
                            <Box sx={{ mt: 1.5 }}>
                                <Box sx={{ p: 2, backgroundColor: '#fafafa', border: '1px solid #e8e8e8', borderRadius: '8px' }}>
                                    <Typography variant='caption' sx={{ color: '#555', fontWeight: 600, display: 'block', mb: 1 }}>
                                        Import Updated Price List
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <TextField
                                            type='file' size='small'
                                            inputProps={{ accept: '.xlsx' }}
                                            inputRef={facFileRef}
                                            className='custom-file-label'
                                            onChange={e => {
                                                setFacUploadFile(e.target.files[0] || null)
                                                setFacUploadErrors([]); setFacUploadSuccess(false)
                                            }}
                                            sx={{ flex: 1, backgroundColor: '#fff' }}
                                        />
                                        <Button variant='contained' color='warning' size='small'
                                            disabled={!facUploadFile || facUploadLoading} onClick={handleFacilityUpload}>
                                            {facUploadLoading ? 'Importing...' : 'Import'}
                                        </Button>
                                    </Box>
                                    <UploadFeedback success={facUploadSuccess} errors={facUploadErrors} successMsg='Price list updated successfully.' />
                                </Box>

                                {/* secondary export small text only link row level export is */}
                                <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Icon icon='mdi:file-excel-outline' width={14} height={14} color='#999' />
                                    <Typography
                                        variant='caption'
                                        onClick={handleDownloadFacilityPricing}
                                        sx={{
                                            color: '#666', cursor: 'pointer', textDecoration: 'underline',
                                            textDecorationColor: '#ccc', textUnderlineOffset: '2px',
                                            '&:hover': { color: '#fdb615', textDecorationColor: '#fdb615' },
                                        }}
                                    >
                                        Need the current file? Export it here.
                                    </Typography>
                                </Box>
                            </Box>
                        </Collapse>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', px: 3, py: 2, justifyContent: 'flex-end' }}>
                    <Button
                        variant='contained'
                        color='warning'
                        size='small'
                        disabled={!facHasPendingChanges || facSavingAll}
                        onClick={handleSaveFacilityChanges}
                    >
                        {facSavingAll ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* price type edit modal */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={openPriceTypeEdit}
                onClose={handleClosePriceTypeEdit}
                aria-labelledby='price-type-edit-title'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        minWidth: { xs: '95vw', sm: '640px' },
                        maxWidth: { xs: '95vw', sm: '720px' },
                        maxHeight: { xs: '92vh', sm: '92vh' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        display: 'flex',
                        flexDirection: 'column',
                    }
                }}
            >
                <DialogTitle id='price-type-edit-title' sx={{ p: 3, background: 'linear-gradient(135deg, #fdb615 0%, #e69c00 100%)', borderRadius: '12px 12px 0 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:tag-multiple' fontSize={22} color='white' />
                        <Box>
                            <Typography variant='h6' component='div' color='white' fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                {editPriceType?.name}
                            </Typography>
                            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.95)', fontSize: 11, fontWeight: 500 }}>
                                
                            </Typography>
                        </Box>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={handleClosePriceTypeEdit}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 3, px: 3, pb: 2, overflow: 'auto', flex: 1 }}>
                    {/* global impact warning */}
                    <Box sx={{ p: 2, mb: 3, backgroundColor: '#fff8f0', border: '1px solid #ffc107', borderRadius: '8px', display: 'flex', gap: 1.5 }}>
                        <Icon icon='mdi:alert-circle-outline' width={20} color='#c28100' style={{ flexShrink: 0, marginTop: 2 }} />
                        <Box>
                            <Typography variant='body2' sx={{ color: '#856404', fontWeight: 700, mb: 0.5 }}>
                                Changes here affect every facility on this tier
                            </Typography>
                            <Typography variant='caption' sx={{ color: '#6b5a1f', lineHeight: 1.6, display: 'block' }}>
                                Any import below updates the <strong>{editPriceType?.name}</strong> price list globally. All facilities currently assigned to this tier will see the new prices on their next export. To change pricing for one facility only, close this modal and use the Facilities tab.
                            </Typography>
                        </Box>
                    </Box>

                    {/* assigned facilities collapsible */}
                    <Box sx={{ mb: 3 }}>
                        <Box
                            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                            onClick={() => setPtFacilitiesExpanded(v => !v)}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#333' }}>
                                    Assigned Facilities
                                </Typography>
                                <Box component='span' sx={{
                                    px: 1, py: '1px', borderRadius: '10px',
                                    backgroundColor: '#fff8ee', border: '1px solid #fdb61540',
                                    color: '#7a5c00', fontSize: 11, fontWeight: 700, letterSpacing: '0.3px'
                                }}>
                                    {ptAssignedFacilities.length}
                                </Box>
                            </Box>
                            <Icon icon={ptFacilitiesExpanded ? 'mdi:chevron-up' : 'mdi:chevron-down'} width={20} />
                        </Box>

                        {ptFacilitiesExpanded && (
                            <Box sx={{ mt: 1.5 }}>
                                <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1.5, lineHeight: 1.5 }}>
                                    Add facilities to assign them to this tier. Removing a facility reassigns it to <strong>List</strong> by default.
                                </Typography>
                                <CompactFacilityPicker
                                    value={ptAssignedFacilities}
                                    onChange={setPtAssignedFacilities}
                                    options={Array.isArray(pricing.facilities) ? pricing.facilities.filter(f => f.price_type_id != null) : []}
                                    emptyMessage="No facilities on this tier yet. Use the search above to add facilities."
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                    <Button
                                        variant='contained'
                                        color='warning'
                                        size='small'
                                        disabled={ptAssignSaving}
                                        onClick={handleSavePriceTypeAssignments}
                                    >
                                        {ptAssignSaving ? 'Saving...' : 'Save Assignment Changes'}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    {/* import */}
                    <Box sx={{ p: 2, backgroundColor: '#fafafa', border: '1px solid #e8e8e8', borderRadius: '8px' }}>
                        <Typography variant='caption' sx={{ color: '#555', fontWeight: 700, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.3px', fontSize: 10 }}>
                            Import Updated {editPriceType?.name} Prices
                        </Typography>
                        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 1.5, lineHeight: 1.5 }}>
                            Only the file originally exported for this tier should be imported. Edits will apply to all facilities on <strong>{editPriceType?.name}</strong>.
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <TextField
                                type='file' size='small'
                                inputProps={{ accept: '.xlsx' }}
                                inputRef={ptFileRef}
                                className='custom-file-label'
                                onChange={e => {
                                    setPtUploadFile(e.target.files[0] || null)
                                    setPtUploadErrors([]); setPtUploadSuccess(false)
                                }}
                                sx={{ flex: 1, backgroundColor: '#fff' }}
                            />
                            <Button variant='contained' color='warning' size='small'
                                disabled={!ptUploadFile || ptUploadLoading} onClick={handlePriceTypeUpload}>
                                {ptUploadLoading ? 'Importing...' : 'Import'}
                            </Button>
                        </Box>
                        <UploadFeedback
                            success={ptUploadSuccess}
                            errors={ptUploadErrors}
                            successMsg='Prices updated. All facilities on this tier will see the change on their next export.'
                        />
                    </Box>

                    {/* secondary export small text only link row level export is */}
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Icon icon='mdi:file-excel-outline' width={14} height={14} color='#999' />
                        <Typography
                            variant='caption'
                            onClick={handleDownloadPriceTypeTemplate}
                            sx={{
                                color: '#666', cursor: 'pointer', textDecoration: 'underline',
                                textDecorationColor: '#ccc', textUnderlineOffset: '2px',
                                '&:hover': { color: '#fdb615', textDecorationColor: '#fdb615' },
                            }}
                        >
                            Need the current {editPriceType?.name} file? Export it here.
                        </Typography>
                    </Box>
                </DialogContent>
            </Dialog>

            {/* delete group modal */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={openDeleteGroup}
                onClose={handleClickDeleteClose}
                aria-labelledby='delete-group-title'
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        minWidth: { xs: '95vw', sm: '480px' },
                        maxWidth: { xs: '95vw', sm: '520px' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    }
                }}
            >
                <DialogTitle id='delete-group-title' sx={{ p: 3, background: '#EA5455', borderRadius: '12px 12px 0 0' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:alert-circle' fontSize={22} color='white' />
                        <Typography variant='h6' component='div' color='white' fontWeight={700}>
                            Delete Hospital Group
                        </Typography>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={handleClickDeleteClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3, px: 3, pb: 2 }}>
                    <Box sx={{ p: 2, mb: 2, backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', display: 'flex', gap: 1.5 }}>
                        <Icon icon='mdi:alert-circle-outline' width={20} color='#c0392b' style={{ flexShrink: 0, marginTop: 2 }} />
                        <Box>
                            <Typography variant='body2' sx={{ color: '#c0392b', fontWeight: 700, mb: 0.5 }}>
                                This action cannot be undone
                            </Typography>
                            <Typography variant='caption' sx={{ color: '#7f1d1d', lineHeight: 1.6, display: 'block' }}>
                                Deleting this group removes its contracted pricing. Every facility currently assigned to the group will be reassigned to <strong>List</strong> pricing.
                            </Typography>
                        </Box>
                    </Box>
                    <Typography variant='body2' sx={{ color: '#333' }}>Are you sure you want to delete this hospital group?</Typography>
                </DialogContent>
                <DialogActions sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', px: 3, py: 2, justifyContent: 'space-between' }}>
                    <Button onClick={handleClickDeleteClose} variant='outlined' size='small'>Cancel</Button>
                    <Button variant='contained' size='small' onClick={handleConfirmDelete}
                        sx={{ backgroundColor: '#EA5455', '&:hover': { backgroundColor: '#d32f2f' } }}>
                        Delete Group
                    </Button>
                </DialogActions>
            </Dialog>

            {/* facility search modal */}
            <Dialog
                TransitionComponent={GrowTransition}
                open={openFacilitySearch}
                onClose={() => { setOpenFacilitySearch(false); setFacilitySearchTerm(''); setFacilitySearchResults([]) }}
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        width: { xs: '95vw', sm: '640px' },
                        minWidth: { xs: '95vw', sm: '640px' },
                        maxWidth: { xs: '95vw', sm: '640px' },
                        height: { xs: '80vh', sm: '560px' },
                        maxHeight: { xs: '92vh', sm: '560px' },
                        borderRadius: '12px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        display: 'flex',
                        flexDirection: 'column',
                    }
                }}
            >
                <DialogTitle sx={{ p: 3, background: 'linear-gradient(135deg, #fdb615 0%, #e69c00 100%)', borderRadius: '12px 12px 0 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Box display='flex' alignItems='center' gap={1.5}>
                        <Icon icon='mdi:hospital-building' fontSize={22} color='white' />
                        <Box>
                            <Typography variant='h6' component='div' color='white' fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                Add Facility
                            </Typography>
                        </Box>
                    </Box>
                    <CustomCloseButton aria-label='close' onClick={() => { setOpenFacilitySearch(false); setFacilitySearchTerm(''); setFacilitySearchResults([]) }}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3, px: 3, pb: 3, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <TextField
                        fullWidth
                        size='small'
                        placeholder='Start typing a facility name...'
                        value={facilitySearchTerm}
                        onChange={e => handleFacilitySearchChange(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position='start'><Icon icon='mdi:magnify' /></InputAdornment>
                        }}
                        sx={{ mb: 2 }}
                    />
                    {/* results pane fixed height scrolls internally never reshapes */}
                    <Box sx={{
                        flex: 1, minHeight: 0, overflowY: 'auto',
                        border: '1px solid #eee', borderRadius: 1,
                        backgroundColor: '#fafafa',
                    }}>
                        {facilitySearchLoading && (
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                <Typography variant='body2' sx={{ color: 'text.secondary' }}>Searching…</Typography>
                            </Box>
                        )}
                        {!facilitySearchLoading && facilitySearchTerm.length < 2 && (
                            <Box sx={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                height: '100%', px: 3, textAlign: 'center', gap: 1,
                            }}>
                                <Icon icon='mdi:magnify' fontSize={36} color='#ccc' />
                                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                                    Start typing to search facilities
                                </Typography>
                                <Typography variant='caption' sx={{ color: 'text.disabled' }}>
                                    Results appear as you type
                                </Typography>
                            </Box>
                        )}
                        {!facilitySearchLoading && facilitySearchTerm.length >= 2 && facilitySearchResults.length === 0 && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 1 }}>
                                <Icon icon='mdi:file-search-outline' fontSize={36} color='#ccc' />
                                <Typography variant='body2' sx={{ color: 'text.secondary' }}>No facilities found.</Typography>
                            </Box>
                        )}
                        {!facilitySearchLoading && facilitySearchResults.length > 0 && (
                            <Box>
                                {facilitySearchResults.map(f => (
                                    <Box
                                        key={f.id}
                                        onClick={() => handleSelectNewFacility(f)}
                                        sx={{
                                            p: 1.5, cursor: 'pointer', borderBottom: '1px solid #f0f0f0',
                                            backgroundColor: '#fff',
                                            '&:hover': { backgroundColor: '#fff8ee' },
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography variant='body2' sx={{ fontWeight: 600 }}>{f.facility_name}</Typography>
                                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>{f.city}, {f.state} {f.zipcode}</Typography>
                                        </Box>
                                        {f.pricing_category && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                                                <Box component='span' sx={{
                                                    display: 'inline-flex', alignItems: 'center', gap: 0.3,
                                                    px: 0.8, py: '2px', borderRadius: '10px',
                                                    backgroundColor: '#f0f4f8', border: '1px solid #d0d7de',
                                                    color: '#57606a', fontSize: 10, fontWeight: 600, letterSpacing: '0.2px',
                                                    whiteSpace: 'nowrap',
                                                }}>
                                                    <Icon icon='mdi:tag-outline' fontSize={10} />
                                                    {f.pricing_category}
                                                </Box>
                                                <Box component='span' sx={{
                                                    display: 'inline-flex', alignItems: 'center', gap: 0.3,
                                                    px: 0.8, py: '2px', borderRadius: '10px',
                                                    backgroundColor: '#fff8ee', border: '1px solid #fdb615',
                                                    color: '#7a5c00', fontSize: 10, fontWeight: 700, letterSpacing: '0.3px',
                                                    whiteSpace: 'nowrap',
                                                }}>
                                                    <Icon icon='mdi:check' fontSize={11} />
                                                    ADDED
                                                </Box>
                                            </Box>
                                        )}
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>
                </DialogContent>
            </Dialog>

            {/* add facility modal pre populated from search */}
            {openAddFacility && selectedNewFacility && (
                <NewAddFacility
                    open={openAddFacility}
                    handleClose={handleFacilityAdded}
                    setFacilityRefreshState={() => {}}
                    selectedFacilityDetails={{
                        fusion_facility_id: selectedNewFacility.fusion_facility_id,
                        name: selectedNewFacility.facility_name,
                        street: selectedNewFacility.address,
                        city: selectedNewFacility.city,
                        state: selectedNewFacility.state,
                        zipcode: selectedNewFacility.zipcode,
                    }}
                />
            )}

        </>
    )
}

export default PricingRule
