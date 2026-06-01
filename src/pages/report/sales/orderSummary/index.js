import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'
import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Typography,
    CircularProgress,
    InputAdornment
} from '@mui/material'
import CustomTextField from 'src/@core/components/mui/text-field'
import OrderSummaryPdfContent from './pdf'
import Spinner from 'src/@core/components/spinner'
import * as pdfMake from 'pdfmake/build/pdfmake'
import * as pdfFonts from 'pdfmake/build/vfs_fonts'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { useSpinner } from 'src/context/SpinnerContext'

pdfMake.vfs = pdfFonts.vfs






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

// hardcoded fallback product familys
const KNOWN_FAMILIES = [
    'FuzeFix CS', 'FuzeFix Large FT', 'FuzeFix', 'FuzeFix Long',
    'PercuFix', 'PolyLock', 'FibFix', 'Metalogix',
    'K-wire',
]

const extractFamily = (description, partNumber) => {
    const desc = (description || '').trim()
    if (!desc) return partNumber || 'Other'
    const afterDash = desc.includes(' - ') ? desc.split(' - ').slice(1).join(' - ') : desc
    for (const fam of KNOWN_FAMILIES) {
        if (afterDash.toLowerCase().includes(fam.toLowerCase())) {
            if (fam.toLowerCase() === 'k-wire') return 'K-Wires'
            return fam
        }
    }
    const words = afterDash.split(/\s+/).filter(w => w.length > 2)
    return words.length > 0 ? words[0] : 'Other'
}

const parseAmount = (value) => {
    if (!value) return 0
    return parseFloat(value.toString().replace(/,/g, ''))
}

const OrderSummary = forwardRef(({ orderPreview, fusionAddress }, ref) => {
    // prod refs/state for PDF + email
    const pdfRef = useRef()
    const pageRefs = useRef([])
    const hiddenContainerRef = useRef(null)
    const [pdfLoading, setPdfLoading] = useState(false)
    const [responseData, setResponseData] = useState(null)
    const [reportLoading, setReportLoading] = useState(true)
    const [pdfFile, setPdfFile] = useState(null)
    const [openEmailModal, setOpenEmailModal] = useState(false)

    // redesign state
    const [collapsedOrders, setCollapsedOrders] = useState({})
    const [allCollapsed, setAllCollapsed] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [activeFilter, setActiveFilter] = useState(null)
    const [sortBy, setSortBy] = useState('date')
    const [viewMode, setViewMode] = useState('detail')
    const [hoveredRank, setHoveredRank] = useState(null) // { type, idx }
    const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 600 : false)

    const report = useSalesReports()
    const { setLoading } = useSpinner()

    const [formData, setFormData] = useState({ to: '', cc: '', subject: '', messageBody: '' })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < 600)
        onResize()
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [])

    useEffect(() => { setLoading(report.loading) }, [report.loading])

    useEffect(() => {
        const fetchReport = async () => {
            try {
                setReportLoading(true)
                const jsonFilters = localStorage.getItem('orderSummaryReportFilters')
                if (!jsonFilters) return
                const filters = JSON.parse(jsonFilters)
                const res = await report.fetchFilteredSalesOrderSummaryReportInfo(filters)
                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    setResponseData(res.data)
                } else {
                    console.error('Failed to fetch report data', res)
                }
            } catch (err) {
                console.error('Error loading report:', err)
            } finally {
                setReportLoading(false)
            }
        }
        if (!responseData) fetchReport()
    }, [responseData])

    const reports = responseData?.reports || []
    const isDisabled = reports.length === 0
    const grandTotal = `$${responseData?.grand_total_subtotal}`

    // large datasets default to summary view + collapsed cards to keep ram down
    const LARGE_DATASET_THRESHOLD = 500
    const isLargeDataset = reports.length > LARGE_DATASET_THRESHOLD

    useEffect(() => {
        if (isLargeDataset) {
            setViewMode('summary')
            setAllCollapsed(true)
        }
    }, [isLargeDataset])

    // Chunk reports into pages
    const itemsPerPage = 2
    const pages = []
    for (let i = 0; i < (responseData?.reports?.length || 0); i += itemsPerPage) {
        pages.push(responseData.reports.slice(i, i + itemsPerPage))
    }
    pageRefs.current = []

    // analytics
    const analytics = useMemo(() => {
        if (!reports.length) return null

        const doctorMap = {}, customerMap = {}, productMap = {}, categoryMap = {}, repMap = {}, dailySales = {}
        let totalSales = 0, totalQty = 0

        reports.forEach(r => {
            const subtotal = parseFloat(r.subtotal) || 0
            totalSales += subtotal

            const doc = r.doctor || 'Unknown'
            if (!doctorMap[doc]) doctorMap[doc] = { sales: 0, orders: 0 }
            doctorMap[doc].sales += subtotal
            doctorMap[doc].orders += 1

            const cust = r.customer || 'Unknown'
            if (!customerMap[cust]) customerMap[cust] = { sales: 0, orders: 0 }
            customerMap[cust].sales += subtotal
            customerMap[cust].orders += 1

            const rep = r.salesman || 'Unknown'
            if (!repMap[rep]) repMap[rep] = { sales: 0, orders: 0 }
            repMap[rep].sales += subtotal
            repMap[rep].orders += 1

            const date = r.applied_date || r.dateCompleted
            if (date) dailySales[date] = (dailySales[date] || 0) + subtotal

                ; (r.products || []).forEach(p => {
                    const pname = p.description || p.part_number || 'Unknown'
                    const pqty = parseInt(p.qty) || 0
                    const pprice = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                    const lineSales = pprice * pqty
                    totalQty += pqty

                    if (!productMap[pname]) productMap[pname] = { qty: 0, sales: 0, orders: 0 }
                    productMap[pname].qty += pqty
                    productMap[pname].sales += lineSales
                    productMap[pname].orders += 1

                    const cat = p.product_family || p.category || extractFamily(p.description, p.part_number)
                    if (!categoryMap[cat]) categoryMap[cat] = { qty: 0, sales: 0, orders: 0 }
                    categoryMap[cat].qty += pqty
                    categoryMap[cat].sales += lineSales
                    categoryMap[cat].orders += 1
                })
            //
        })

        const topDoctors = Object.entries(doctorMap).map(([name, d]) => ({ name, ...d })).sort((a, b) => b.sales - a.sales).slice(0, 5)
        const topCustomers = Object.entries(customerMap).map(([name, d]) => ({ name, ...d })).sort((a, b) => b.sales - a.sales).slice(0, 5)
        const topCategories = Object.entries(categoryMap).map(([name, d]) => ({ name, ...d })).sort((a, b) => b.sales - a.sales).slice(0, 5)
        const trendData = Object.entries(dailySales).map(([date, sales]) => ({ date, sales })).sort((a, b) => new Date(a.date) - new Date(b.date))

        const avgOrderSize = totalSales / reports.length
        const largestOrder = Math.max(...reports.map(r => parseFloat(r.subtotal) || 0))
        const smallestOrder = Math.min(...reports.map(r => parseFloat(r.subtotal) || 0))

        return {
            topDoctors, topCustomers, topCategories,
            trendData, totalSales, totalQty,
            avgOrderSize, largestOrder, smallestOrder,
            uniqueDoctors: Object.keys(doctorMap).length,
            uniqueCustomers: Object.keys(customerMap).length
        }
    }, [reports])

    const filteredReports = useMemo(() => {
        let result = [...reports]
        if (activeFilter) {
            result = result.filter(r => {
                if (activeFilter.type === 'doctor') return r.doctor === activeFilter.value
                if (activeFilter.type === 'customer') return r.customer === activeFilter.value
                if (activeFilter.type === 'rep') return r.salesman === activeFilter.value
                if (activeFilter.type === 'category') {
                    return (r.products || []).some(p => {
                        const cat = p.product_family || p.category || extractFamily(p.description, p.part_number)
                        return cat === activeFilter.value
                    })
                }
                return true
            })
        }
        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase()
            result = result.filter(r => {
                const haystack = [
                    r.so_num, r.doctor, r.customer, r.salesman, r.tray_number, r.customerPo,
                    ...(r.products || []).map(p => p.description),
                    ...(r.products || []).map(p => p.part_number)
                ].filter(Boolean).join(' ').toLowerCase()
                return haystack.includes(q)
            })
        }
        if (sortBy === 'total_desc') result.sort((a, b) => (parseFloat(b.subtotal) || 0) - (parseFloat(a.subtotal) || 0))
        else if (sortBy === 'total_asc') result.sort((a, b) => (parseFloat(a.subtotal) || 0) - (parseFloat(b.subtotal) || 0))
        else if (sortBy === 'so') result.sort((a, b) => String(a.so_num).localeCompare(String(b.so_num)))
        return result
    }, [reports, activeFilter, searchTerm, sortBy])

    const filteredTotal = filteredReports.reduce((sum, r) => sum + (parseFloat(r.subtotal) || 0), 0)

    const fmtCompact = (n) => {
        if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`
        if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`
        return `$${Math.round(n)}`
    }

    const toggleOrder = (idx) => setCollapsedOrders(prev => ({ ...prev, [idx]: !prev[idx] }))
    const toggleAll = () => {
        const next = !allCollapsed
        setAllCollapsed(next)
        const state = {}
        filteredReports.forEach((_, idx) => { state[idx] = next })
        setCollapsedOrders(state)
    }

    const setFilter = (type, value) => {
        if (activeFilter?.type === type && activeFilter?.value === value) setActiveFilter(null)
        else setActiveFilter({ type, value })
    }
    const clearFilter = () => setActiveFilter(null)

    // pdf export
    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true)
        try {
            const headerColor = '#000000'
            const textColor = '#fcb63a'
            const showCustomerPo = responseData?.customerPo === 'Yes'

            const headers = [
                { text: 'SO#', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'CUSTOMER', style: 'tableHeader' },
                ...(showCustomerPo ? [{ text: 'CUST. PO', style: 'tableHeader' }] : []),
                { text: 'SALES', style: 'tableHeader' },
                { text: 'TRAY NO.', style: 'tableHeader' },
                { text: 'DATE COMPLETED', style: 'tableHeader' },
                { text: 'QUANTITY', style: 'tableHeader' },
                { text: 'TOTAL PRICE', style: 'tableHeader' }
            ]

            const tableBody = [headers]

            for (const r of responseData.reports) {
                const quantities = {
                    stack: [
                        { text: 'Fulfilled', style: 'tableCell' },
                        ...r.products.map(p => ({ text: `${p.qty ?? '-'} ea`, style: 'tableSubCell' }))
                    ]
                }

                const row = [
                    { text: r.so_num || '-', style: 'tableCell' },
                    { text: r.doctor || '-', style: 'tableCell' },
                    { text: r.customer || '-', style: 'tableCell' },
                    ...(showCustomerPo ? [{ text: r.customerPo || '-', style: 'tableCell' }] : []),
                    {
                        stack: [
                            { text: r.salesman || '-', style: 'tableCell' },
                            ...(r.products?.length > 0
                                ? r.products.map(p => ({ text: p.description || '-', style: 'tableSubCell' }))
                                : [{ text: '-', style: 'tableSubCell' }]
                            )
                        ]
                    },
                    { text: r.tray_number || '-', style: 'tableCell' },
                    { text: r.applied_date || '-', style: 'tableCell' },
                    { ...quantities },
                    {
                        stack: [
                            { text: `$${r.subtotal?.toFixed(2) || '0.00'}`, style: 'tablePriceCell' },
                            ...(r.products?.length > 0
                                ? r.products.map(p => ({ text: `$${p.unit_price ?? '0.00'}`, style: 'tableSubCell' }))
                                : [{ text: '-', style: 'tableSubCell' }]
                            )
                        ]
                    },
                ]
                tableBody.push(row)
            }

            const totalPriceIndex = headers.findIndex(h => h.text === 'TOTAL PRICE')
            const grandTotalRow = Array(headers.length).fill({ text: '', style: 'tableFooter' })
            grandTotalRow[0] = { text: 'Grand Total:', style: 'tableFooter', alignment: 'left' }
            grandTotalRow[totalPriceIndex] = { text: `${grandTotal || '0.00'}`, style: 'tableFooterContent' }
            tableBody.push(grandTotalRow)

            const widths = [
                'auto', 65, 100,
                ...(showCustomerPo ? [50] : []),
                150, 50, 100, 50, 65,
            ]

            setTimeout(() => {
                const docDefinition = {
                    pageSize: 'A4',
                    pageOrientation: 'landscape',
                    pageMargins: [40, 40, 40, 30],
                    content: [
                        { text: 'Fusion Orthopedics', style: 'header' },
                        { text: 'Sales Order Summary', style: 'subheader' },
                        { text: responseData?.daterange || '', style: 'daterange' },
                        {
                            style: 'tableStyle',
                            table: { headerRows: 0, widths, body: tableBody },
                            layout: {
                                fillColor: (rowIndex) => (rowIndex === 0 ? headerColor : null),
                                hLineColor: () => '#ccc',
                                vLineColor: () => '#ccc',
                                hLineWidth: () => 0.5,
                                vLineWidth: () => 0.5,
                                paddingLeft: () => 6,
                                paddingRight: () => 6,
                                paddingTop: () => 4,
                                paddingBottom: () => 4
                            }
                        }
                    ],
                    styles: {
                        header: { fontSize: 24, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
                        subheader: { fontSize: 18, alignment: 'center', margin: [0, 0, 0, 5] },
                        daterange: { fontSize: 12, alignment: 'center', margin: [0, 0, 0, 15] },
                        tableHeader: { fontSize: 10, bold: true, color: '#ffffff', fillColor: '#000000', alignment: 'center' },
                        tableFooter: { fontSize: 10, bold: true, color: textColor, alignment: 'right' },
                        tableFooterContent: { fontSize: 9, bold: true, color: textColor },
                        tablePriceCell: { fontSize: 9, color: textColor, marginBottom: 5 },
                        tableCell: { fontSize: 9, color: textColor },
                        tableStyle: { margin: [0, 10, 0, 0] },
                        tableSubCell: { fontSize: 8, margin: [0, 2, 0, 0] }
                    },
                    defaultStyle: { wordBreak: 'break-word' }
                }

                const randomId = Math.floor(100000 + Math.random() * 900000)
                pdfMake.createPdf(docDefinition).getBlob((blob) => {
                    const blobUrl = URL.createObjectURL(blob)
                    const file = new File([blob], `order-summary-${randomId}.pdf`, { type: 'application/pdf' })
                    setPdfFile(file)
                    if (isTriggeredFromEmail) setOpenEmailModal(true)
                    else window.open(blobUrl, '_blank')
                    setPdfLoading(false)
                })
            }, 0)
        } catch (error) {
            console.error('PDF Export Failed:', error)
            setPdfLoading(false)
        }
    }

    // csv export
    const handleExport = (e) => {
        if (e?.preventDefault) e.preventDefault()
        const reps = responseData?.reports || []
        const csvRows = []
        const showDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3
        const showRep = responseData?.total_rep_status === 'Yes'

        const csvSafe = (text) => {
            if (text == null) return ''
            const str = text.toString()
            if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`
            return str
        }

        const headerRow = ['SO #', 'Doctor', 'Customer', 'Customer PO', 'Sales', 'Tray Number', 'Date Completed', 'Quantity', 'Total Price']
        if (showDist) headerRow.push('Dist % 1')
        if (showRep) headerRow.push('Rep % 1')
        csvRows.push(headerRow)
        csvRows.push([])

        reps.forEach(r => {
            const { so_num, doctor, customer, customerPo, salesman, tray_number, applied_date, products = [], subtotal, dist, rep } = r
            const row = [
                csvSafe(so_num), csvSafe(doctor), csvSafe(customer), csvSafe(customerPo), csvSafe(salesman),
                csvSafe(tray_number), csvSafe(applied_date), 'FulFilled', `$${parseFloat(subtotal || 0).toFixed(2)}`
            ]
            if (showDist) row.push(`$${parseFloat(dist || 0).toFixed(2)}`)
            if (showRep) row.push(`$${parseFloat(rep || 0).toFixed(2)}`)
            csvRows.push(row)
            csvRows.push([])

            products.forEach(product => {
                const productRow = ['', '', '', '', csvSafe(product.description), '', '', `${product.qty} - ea`,
                    csvSafe(`$${parseFloat(product.unit_price || 0).toFixed(2)}`)]
                if (showDist) productRow.push('')
                if (showRep) productRow.push(csvSafe(`$${parseFloat(product.item_rep_price || 0).toFixed(2)}`))
                csvRows.push(productRow)
                csvRows.push([])
            })
        })

        csvRows.push([])
        const grandTotalRow = ['Grand Total:', '', '', '', '', '', '', '', `$${parseAmount(responseData?.grand_total_subtotal || 0).toFixed(2)}`]
        if (showDist) grandTotalRow.push('')
        if (showRep) grandTotalRow.push('')
        csvRows.push(grandTotalRow)

        const csvContent = csvRows.map(r => r.join(',')).join('\n')
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', 'OrderSummaryReport.csv')
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const handlePrint = () => window.print()
    const handleClickOpenEmailModal = async () => { handlePdfExport(true) }
    const handleClickCloseEmailModal = () => {
        setOpenEmailModal(false)
        setFormData({ to: '', cc: '', subject: '', messageBody: '' })
    }

    // email send
    const handleSend = async (e) => {
        e.preventDefault()
        const { to, cc, subject, messageBody } = formData
        const res = await report.sendEmailReport({ to, cc, subject, messageBody, pdfFile })
        if (res?.messageCode === 200 && res?.messageType === 'success') handleClickCloseEmailModal()
    }

    // styles
    const container = { maxWidth: 1200, margin: '0 auto', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", padding: '0 10px', overflowX: 'hidden', boxSizing: 'border-box' }
    const headerStyle = { background: 'linear-gradient(135deg, #f5a623 0%, #f7931e 100%)', color: 'white', padding: '25px 30px', borderRadius: '10px 10px 0 0' }
    const summaryCardsContainer = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, padding: 16, background: 'white', borderBottom: '1px solid #eee' }
    const summaryCard = { background: '#f9f9f9', padding: isMobile ? '12px 14px' : '15px 20px', borderRadius: 8, borderLeft: '4px solid #f5a623', minWidth: 0 }
    const summaryLabel = { fontSize: 11, color: '#666', textTransform: 'uppercase', margin: 0, fontWeight: 600, letterSpacing: 0.5 }
    const summaryValue = { fontSize: isMobile ? 20 : 24, fontWeight: 600, color: '#333', marginTop: 5, lineHeight: 1.2, whiteSpace: 'nowrap' }
    const summarySubtext = { fontSize: 11, color: '#999', marginTop: 4 }
    const sectionHeader = { fontSize: 13, color: '#666', marginBottom: 12, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }
    const analyticsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, padding: 16, background: 'white', borderBottom: '1px solid #eee' }
    const analyticsCol = { padding: isMobile ? 10 : 15, background: '#fafafa', borderRadius: 8 }
    const rankRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: 13, cursor: 'pointer' }
    const rankName = { color: '#333', flex: '1 1 auto', minWidth: 0, marginRight: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }
    const rankValue = { color: '#f5a623', fontWeight: 600, fontSize: 12, flexShrink: 0, whiteSpace: 'nowrap' }
    const rankBarBg = { flex: '0 0 40px', height: 4, background: '#eee', borderRadius: 2, margin: '0 8px', overflow: 'hidden' }
    const rankBarFill = (pct) => ({ height: '100%', background: '#f5a623', width: `${Math.max(pct, 2)}%`, borderRadius: 2 })
    const orderCardStyle = { border: '1px solid #e0e0e0', borderRadius: 8, marginBottom: 15, overflow: 'hidden', background: 'white' }
    const orderHeaderStyle = { background: '#fafafa', padding: '15px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10, borderBottom: '1px solid #e0e0e0', alignItems: 'center' }
    const fieldLabel = { color: '#888', fontSize: 10, textTransform: 'uppercase', display: 'block', marginBottom: 3, letterSpacing: 0.5 }
    const fieldValue = { color: '#333', fontWeight: 500, fontSize: 13 }
    const orderNumValue = { ...fieldValue, color: '#f5a623', fontWeight: 600 }
    const linkedFieldValue = { ...fieldValue, cursor: 'pointer', textDecoration: 'underline', textDecorationColor: '#ddd', textDecorationStyle: 'dotted' }
    const tableStyleCSS = { width: '100%', borderCollapse: 'collapse', fontSize: 13 }
    const thStyle = { background: '#f5f5f5', padding: '10px 15px', textAlign: 'left', fontWeight: 600, color: '#555', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }
    const tdStyle = { padding: '10px 15px', borderBottom: '1px solid #f0f0f0', color: '#444' }
    const Icons = { color: 'inherit', marginLeft: 16, cursor: 'pointer' }
    const orderFooterStyle = { background: '#f9f9f9', padding: '12px 20px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e0e0e0' }
    const footerLabel = { fontSize: 11, color: '#888', textTransform: 'uppercase', display: 'block', marginBottom: 3 }
    const footerValue = { fontSize: 16, fontWeight: 600, color: '#333' }
    const filterChip = { display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff4e0', color: '#b8730e', padding: '5px 10px', borderRadius: 16, fontSize: 12, fontWeight: 500, border: '1px solid #f5d089' }
    const toolButton = { background: 'white', border: '1px solid #ddd', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#555', fontWeight: 500 }

    const renderSparkline = () => {
        if (!analytics?.trendData || analytics.trendData.length < 2) return null
        const data = analytics.trendData
        const maxVal = Math.max(...data.map(d => d.sales))
        const width = 100, height = 30
        const points = data.map((d, i) => {
            const x = (i / (data.length - 1)) * width
            const y = height - (d.sales / maxVal) * height
            return `${x},${y}`
        }).join(' ')
        return <svg width={width} height={height} style={{ marginTop: 4 }}><polyline fill="none" stroke="#f5a623" strokeWidth="2" points={points} /></svg>
    }

    return (
        <>
            {(pdfLoading || reportLoading) && <Spinner />}
            <div className='cusPdfBlock' ref={ref}>
                <div style={container}>
                    {/* toolbar */}
                    <div style={{ textAlign: 'right', padding: '10px 0' }}>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }} onClick={isDisabled ? undefined : handlePrint}>
                            <Icon icon="mdi:printer-outline" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }} onClick={isDisabled ? undefined : () => handlePdfExport(false)}>
                            <Icon icon="mdi:file-pdf-box" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }} onClick={isDisabled ? undefined : (e) => handleExport(e)}>
                            <Icon icon="mdi:file-excel" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }} onClick={isDisabled ? undefined : handleClickOpenEmailModal}>
                            <Icon icon="mdi:email" width={20} height={20} />
                        </a>
                    </div>

                    <div ref={pdfRef}>
                        {/* header */}
                        <div style={headerStyle}>
                            <h1 style={{ fontSize: 24, marginBottom: 5, fontWeight: 600 }}>Order Summary</h1>
                            <p style={{ opacity: 0.9, fontSize: 14, margin: 0 }}>
                                {reports[0]?.distributor ? `${reports[0].distributor} | ` : ''}{responseData?.daterange || ''}
                            </p>
                        </div>

                        {/* summary cards  */}
                        {analytics && (
                            <div style={summaryCardsContainer}>
                                <div style={summaryCard}>
                                    <p style={summaryLabel}>Total Orders</p>
                                    <div style={summaryValue}>{reports.length}</div>
                                    <div style={summarySubtext}>{analytics.totalQty} units</div>
                                </div>
                                <div style={summaryCard}>
                                    <p style={summaryLabel}>Total Sales</p>
                                    <div style={summaryValue}>{isMobile ? fmtCompact(analytics.totalSales) : `$${analytics.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</div>
                                    {renderSparkline()}
                                </div>
                                <div style={summaryCard}>
                                    <p style={summaryLabel}>Avg Order</p>
                                    <div style={summaryValue}>{isMobile ? fmtCompact(analytics.avgOrderSize) : `$${analytics.avgOrderSize.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</div>
                                    <div style={summarySubtext}>Range: ${analytics.smallestOrder.toFixed(0)}–${analytics.largestOrder.toFixed(0)}</div>
                                </div>
                                <div style={summaryCard}>
                                    <p style={summaryLabel}>Coverage</p>
                                    <div style={summaryValue}>{analytics.uniqueDoctors}<span style={{ fontSize: 14, color: '#999', fontWeight: 400 }}> drs</span></div>
                                    <div style={summarySubtext}>{analytics.uniqueCustomers} facilities</div>
                                </div>
                            </div>
                        )}

                        {/* 3 analytic brkdwns */}
                        {analytics && (
                            <div style={analyticsGrid}>
                                <div style={analyticsCol}>
                                    <h3 style={sectionHeader}>Top Doctors</h3>
                                    {analytics.topDoctors.map((d, i) => {
                                        const pct = (d.sales / analytics.topDoctors[0].sales) * 100
                                        const isActive = activeFilter?.type === 'doctor' && activeFilter?.value === d.name
                                        const isHovered = hoveredRank?.type === 'doctor' && hoveredRank?.idx === i
                                        const bg = isActive ? '#fff4e0' : (isHovered ? '#fff8ee' : 'transparent')
                                        return (
                                            <div
                                                key={i}
                                                style={{ ...rankRow, background: bg, padding: '8px 6px', borderRadius: 4, transition: 'background 0.15s ease' }}
                                                onClick={() => setFilter('doctor', d.name)}
                                                onMouseEnter={() => setHoveredRank({ type: 'doctor', idx: i })}
                                                onMouseLeave={() => setHoveredRank(null)}
                                            >
                                                <span style={rankName} title={d.name}>{d.name}</span>
                                                {!isMobile && <div style={rankBarBg}><div style={rankBarFill(pct)} /></div>}
                                                <span style={rankValue}>{isMobile ? fmtCompact(d.sales) : `$${d.sales.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                                <div style={analyticsCol}>
                                    <h3 style={sectionHeader}>Top Facilities</h3>
                                    {analytics.topCustomers.map((c, i) => {
                                        const pct = (c.sales / analytics.topCustomers[0].sales) * 100
                                        const isActive = activeFilter?.type === 'customer' && activeFilter?.value === c.name
                                        const isHovered = hoveredRank?.type === 'customer' && hoveredRank?.idx === i
                                        const bg = isActive ? '#fff4e0' : (isHovered ? '#fff8ee' : 'transparent')
                                        return (
                                            <div
                                                key={i}
                                                style={{ ...rankRow, background: bg, padding: '8px 6px', borderRadius: 4, transition: 'background 0.15s ease' }}
                                                onClick={() => setFilter('customer', c.name)}
                                                onMouseEnter={() => setHoveredRank({ type: 'customer', idx: i })}
                                                onMouseLeave={() => setHoveredRank(null)}
                                            >
                                                <span style={rankName} title={c.name}>{c.name}</span>
                                                {!isMobile && <div style={rankBarBg}><div style={rankBarFill(pct)} /></div>}
                                                <span style={rankValue}>{isMobile ? fmtCompact(c.sales) : `$${c.sales.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                                <div style={{ ...analyticsCol, ...(isMobile ? { gridColumn: 'span 2' } : {}) }}>
                                    <h3 style={sectionHeader}>Top Categories (by sales)</h3>
                                    {analytics.topCategories.map((c, i) => {
                                        const pct = (c.sales / analytics.topCategories[0].sales) * 100
                                        const isActive = activeFilter?.type === 'category' && activeFilter?.value === c.name
                                        const isHovered = hoveredRank?.type === 'category' && hoveredRank?.idx === i
                                        const bg = isActive ? '#fff4e0' : (isHovered ? '#fff8ee' : 'transparent')
                                        return (
                                            <div
                                                key={i}
                                                style={{ ...rankRow, background: bg, padding: '8px 6px', borderRadius: 4, transition: 'background 0.15s ease' }}
                                                onClick={() => setFilter('category', c.name)}
                                                onMouseEnter={() => setHoveredRank({ type: 'category', idx: i })}
                                                onMouseLeave={() => setHoveredRank(null)}
                                            >
                                                <span style={rankName} title={c.name}>{c.name}</span>
                                                <div style={rankBarBg}><div style={rankBarFill(pct)} /></div>
                                                <span style={rankValue}>${c.sales.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* search n sort */}
                        {!isDisabled && (
                            <div style={{ background: 'white', padding: '15px 20px', borderBottom: '1px solid #eee', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                                <CustomTextField
                                    size="small"
                                    placeholder={isMobile ? "Search..." : "Search SO, doctor, product..."}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    sx={{ flex: 1, minWidth: isMobile ? 100 : 200 }}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><Icon icon="mdi:magnify" /></InputAdornment> }}
                                />
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ ...toolButton, padding: '8px 12px', flexShrink: 0 }}>
                                    <option value="date">{isMobile ? 'Date' : 'Sort: Date'}</option>
                                    <option value="total_desc">{isMobile ? 'Total ↓' : 'Sort: Total (high→low)'}</option>
                                    <option value="total_asc">{isMobile ? 'Total ↑' : 'Sort: Total (low→high)'}</option>
                                    <option value="so">{isMobile ? 'SO #' : 'Sort: SO #'}</option>
                                </select>
                                {activeFilter && (
                                    <span style={filterChip}>
                                        {activeFilter.type}: {activeFilter.value}
                                        <span onClick={clearFilter} style={{ cursor: 'pointer', fontWeight: 700 }}>×</span>
                                    </span>
                                )}
                                <span style={{ fontSize: 13, color: '#666', marginLeft: 'auto' }}>
                                    Showing {filteredReports.length} of {reports.length} orders · <strong style={{ color: '#f5a623' }}>${filteredTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                                </span>
                            </div>
                        )}

                        {/* large query return notice */}
                        {isLargeDataset && (
                            <div style={{ background: '#fff8ee', borderLeft: '3px solid #f5a623', padding: '10px 20px', fontSize: 12, color: '#8a5a0e', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Icon icon="mdi:information-outline" width={16} height={16} />
                                <span>
                                    Showing Summary View for your {reports.length.toLocaleString()} orders so the page stays fast. Switch to Detail View anytime.
                                </span>
                            </div>
                        )}

                       {/* view toggle */}
                        {!isDisabled && (
                            <div style={{ background: 'white', padding: '12px 20px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                                <h3 style={{ ...sectionHeader, margin: 0 }}>Order Details</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                                    <button onClick={() => setViewMode('detail')} style={{
                                        display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 6,
                                        border: `1px solid ${viewMode === 'detail' ? '#f5a623' : '#e0e0e0'}`,
                                        background: viewMode === 'detail' ? '#fff8ee' : '#f5f5f5',
                                        cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                        color: viewMode === 'detail' ? '#f5a623' : '#555',
                                        whiteSpace: 'nowrap', flex: '0 0 auto',
                                    }}>
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                            <rect x="0" y="0" width="14" height="3" rx="1" fill={viewMode === 'detail' ? '#f5a623' : '#aaa'} />
                                            <rect x="0" y="5.5" width="14" height="3" rx="1" fill={viewMode === 'detail' ? '#f5a623' : '#aaa'} />
                                            <rect x="0" y="11" width="14" height="3" rx="1" fill={viewMode === 'detail' ? '#f5a623' : '#aaa'} />
                                        </svg>
                                        Detail View
                                    </button>
                                    <button onClick={() => setViewMode('summary')} style={{
                                        display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 6,
                                        border: `1px solid ${viewMode === 'summary' ? '#f5a623' : '#e0e0e0'}`,
                                        background: viewMode === 'summary' ? '#fff8ee' : '#f5f5f5',
                                        cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                        color: viewMode === 'summary' ? '#f5a623' : '#555',
                                        whiteSpace: 'nowrap', flex: '0 0 auto',
                                    }}>
                                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                            <rect x="0" y="0" width="14" height="14" rx="1" stroke={viewMode === 'summary' ? '#f5a623' : '#aaa'} strokeWidth="1.2" fill="none" />
                                            <line x1="0" y1="4.5" x2="14" y2="4.5" stroke={viewMode === 'summary' ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                            <line x1="0" y1="9" x2="14" y2="9" stroke={viewMode === 'summary' ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                            <line x1="4" y1="0" x2="4" y2="14" stroke={viewMode === 'summary' ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                        </svg>
                                        Summary View
                                    </button>
                                    {viewMode === 'detail' && (
                                        <button onClick={toggleAll} style={{
                                            display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 6,
                                            border: '1px solid #e0e0e0', background: '#f5f5f5',
                                            cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#555',
                                            whiteSpace: 'nowrap', flex: '0 0 auto',
                                        }}>
                                            {allCollapsed ? '▶ Expand All' : '▼ Collapse All'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* order */}
                        {!reportLoading && isDisabled ? (
                            <div style={{ padding: 40, textAlign: 'center', background: 'white' }}>
                                <p style={{ color: '#999', fontSize: 14 }}>No orders available.</p>
                            </div>
                        ) : (
                            <div style={{ background: 'white', padding: '20px' }}>
                                {!reportLoading && filteredReports.length === 0 ? (
                                    <div style={{ padding: 40, textAlign: 'center', color: '#999', fontSize: 14 }}>
                                        No orders match your filters.
                                    </div>
                                ) : viewMode === 'summary' ? (
                                    isMobile ? (
                                        <div>
                                            {filteredReports.map((order, idx) => {
                                                const itemCount = (order.products || []).reduce((s, p) => s + (parseInt(p.qty) || 0), 0)
                                                const isEven = idx % 2 === 0
                                                return (
                                                    <div key={idx} style={{ border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, marginBottom: 10, background: isEven ? '#fff' : '#fafafa' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                                            <div style={{ color: '#f5a623', fontWeight: 600, fontSize: 14 }}>{order.so_num}</div>
                                                            <div style={{ color: '#333', fontWeight: 600, fontSize: 14 }}>${parseFloat(order.subtotal || 0).toFixed(2)}</div>
                                                        </div>
                                                        <div style={{ fontSize: 13, color: '#333', fontWeight: 500, marginBottom: 4 }} onClick={() => setFilter('doctor', order.doctor)}>
                                                            {order.doctor || '-'}
                                                        </div>
                                                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }} onClick={() => setFilter('customer', order.customer)}>
                                                            {order.customer || '-'}
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#888', marginTop: 6, paddingTop: 6, borderTop: '1px solid #f0f0f0' }}>
                                                            <span>{order.salesman || '-'}</span>
                                                            <span>{order.applied_date || '-'}</span>
                                                            <span>{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    ) : (
                                        <div className="table-view-wrapper" style={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: 8 }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                                <thead>
                                                    <tr style={{ background: '#fafafa', borderBottom: '2px solid #e0e0e0' }}>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>SO #</th>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Doctor</th>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Customer</th>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Rep</th>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Date</th>
                                                        <th style={{ ...thStyle, textAlign: 'right' }}>Items</th>
                                                        <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredReports.map((order, idx) => {
                                                        const itemCount = (order.products || []).reduce((s, p) => s + (parseInt(p.qty) || 0), 0)
                                                        const isEven = idx % 2 === 0
                                                        return (
                                                            <tr key={idx} style={{ background: isEven ? '#fff' : '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                                                                <td data-label="SO #" style={{ ...tdStyle, color: '#f5a623', fontWeight: 600, whiteSpace: 'nowrap' }}>{order.so_num}</td>
                                                                <td data-label="Doctor" style={{ ...tdStyle, cursor: 'pointer' }} onClick={() => setFilter('doctor', order.doctor)}>{order.doctor || '-'}</td>
                                                                <td data-label="Customer" style={{ ...tdStyle, cursor: 'pointer' }} onClick={() => setFilter('customer', order.customer)}>{order.customer || '-'}</td>
                                                                <td data-label="Rep" style={tdStyle}>{order.salesman || '-'}</td>
                                                                <td data-label="Date" style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{order.applied_date || '-'}</td>
                                                                <td data-label="Items" style={{ ...tdStyle, textAlign: 'right' }}>{itemCount}</td>
                                                                <td data-label="Total" style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, color: '#333' }}>${parseFloat(order.subtotal || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                ) : filteredReports.map((order, idx) => {
                                    const isCollapsed = collapsedOrders[idx] !== undefined ? collapsedOrders[idx] : allCollapsed
                                    return (
                                        <div key={idx} style={orderCardStyle}>
                                            <div style={orderHeaderStyle}>
                                                <div>
                                                    <label style={fieldLabel}>SO #</label>
                                                    <div style={orderNumValue}>{order.so_num}</div>
                                                </div>
                                                <div>
                                                    <label style={fieldLabel}>Doctor</label>
                                                    <div style={linkedFieldValue} onClick={() => setFilter('doctor', order.doctor)} title="Click to filter by this doctor">
                                                        {order.doctor || '-'}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label style={fieldLabel}>Customer</label>
                                                    <div style={linkedFieldValue} onClick={() => setFilter('customer', order.customer)} title="Click to filter by this customer">
                                                        {order.customer || '-'}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label style={fieldLabel}>Rep</label>
                                                    <div style={fieldValue}>{order.salesman || '-'}</div>
                                                </div>
                                                <div>
                                                    <label style={fieldLabel}>Date</label>
                                                    <div style={fieldValue}>{order.applied_date || '-'}</div>
                                                </div>
                                                <div>
                                                    <label style={fieldLabel}>Total</label>
                                                    <div style={{ ...fieldValue, color: '#f5a623', fontWeight: 600 }}>
                                                        ${parseFloat(order.subtotal || 0).toFixed(2)}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => toggleOrder(idx)}
                                                style={{
                                                    width: '100%', background: '#fafafa', border: 'none',
                                                    borderBottom: '1px solid #e0e0e0', cursor: 'pointer',
                                                    color: '#f5a623', fontSize: 12, fontWeight: 600,
                                                    padding: '10px', textTransform: 'uppercase', letterSpacing: 0.5
                                                }}
                                            >
                                                {isCollapsed ? '▼ Show Items' : '▲ Hide Items'}
                                            </button>

                                            {!isCollapsed && (
                                                <>
                                                    {order.tray_number && (
                                                        <div style={{ background: '#fafafa', padding: '8px 20px', fontSize: 12, color: '#666', borderBottom: '1px solid #f0f0f0' }}>
                                                            Tray: <strong>{order.tray_number}</strong>
                                                            {order.customerPo && <span style={{ marginLeft: 20 }}>Customer PO: <strong>{order.customerPo}</strong></span>}
                                                        </div>
                                                    )}
                                                    <table style={tableStyleCSS}>
                                                        <thead>
                                                            <tr>
                                                                <th style={thStyle}>Product</th>
                                                                <th style={{ ...thStyle, textAlign: 'right', width: 80 }}>Qty</th>
                                                                <th style={{ ...thStyle, textAlign: 'right', width: 120 }}>Unit Price</th>
                                                                <th style={{ ...thStyle, textAlign: 'right', width: 120 }}>Line Total</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(order.products || []).map((p, pidx) => {
                                                                const unitPrice = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                                                                const qty = parseInt(p.qty) || 0
                                                                return (
                                                                    <tr key={pidx}>
                                                                        <td style={tdStyle}>{p.description || '-'}</td>
                                                                        <td style={{ ...tdStyle, textAlign: 'right' }}>{qty}</td>
                                                                        <td style={{ ...tdStyle, textAlign: 'right' }}>${unitPrice.toFixed(2)}</td>
                                                                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 500 }}>${(unitPrice * qty).toFixed(2)}</td>
                                                                    </tr>
                                                                )
                                                            })}
                                                        </tbody>
                                                    </table>
                                                    <div style={orderFooterStyle}>
                                                        <div>
                                                            <label style={footerLabel}>Order Total</label>
                                                            <div style={{ ...footerValue, color: '#f5a623' }}>${parseFloat(order.subtotal || 0).toFixed(2)}</div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )
                                })}

                                {/* grand total */}
                                {filteredReports.length > 0 && (
                                    <div style={{ background: 'linear-gradient(135deg, #f5a623 0%, #f7931e 100%)', color: 'white', padding: '18px 25px', borderRadius: 8, marginTop: 15, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: 11, textTransform: 'uppercase', opacity: 0.85, letterSpacing: 0.5 }}>
                                                {activeFilter || searchTerm ? 'Filtered Total' : 'Grand Total'}
                                            </div>
                                            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                                                {filteredReports.length} order{filteredReports.length !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                        <div style={{ fontSize: 24, fontWeight: 600 }}>
                                            ${filteredTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* PDF render cont */}
                <div ref={hiddenContainerRef} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                    {pages.map((page, i) => (
                        <div
                            key={i}
                            ref={(el) => (pageRefs.current[i] = el)}
                            style={{ width: '794px', minHeight: '1122px', background: '#fff' }}
                        >
                            <OrderSummaryPdfContent
                                responseData={{ ...responseData, reports: page }}
                                isFirstPage={i === 0}
                            />
                        </div>
                    ))}
                </div>

                <Dialog
                    open={openEmailModal}
                    onClose={handleClickCloseEmailModal}
                    aria-labelledby='customized-dialog-title'
                    sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                >
                    <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: '#fdb615' }}>
                        <Typography variant='h6' component='span' color="white">Email Report</Typography>
                        <CustomCloseButton aria-label='close' onClick={handleClickCloseEmailModal}>
                            <Icon icon='tabler:x' fontSize='1.25rem' />
                        </CustomCloseButton>
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant='h4' component='span'>Sales Order Summary</Typography>
                        <form>
                            <CustomTextField fullWidth label="To" sx={{ mb: 6, mt: 4 }} name="to" value={formData.to} onChange={handleChange} />
                            <CustomTextField fullWidth label="CC" sx={{ mb: 6 }} name="cc" value={formData.cc} onChange={handleChange} />
                            <CustomTextField fullWidth label="Subject" sx={{ mb: 6 }} name="subject" value={formData.subject} onChange={handleChange} />
                            <CustomTextField fullWidth label="Message Body" multiline rows={4} sx={{ mb: 6 }} name="messageBody" value={formData.messageBody} onChange={handleChange} />
                        </form>
                    </DialogContent>
                    <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                        <Button onClick={handleClickCloseEmailModal} variant='outlined'>Cancel</Button>
                        <Button variant='contained' color='warning' onClick={handleSend}
                            disabled={report.loading}
                            startIcon={report.loading ? <CircularProgress size={20} color="inherit" /> : null}
                        >
                            {report.loading ? 'Sending...' : 'Send'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </div>
        </>
    )
})

OrderSummary.getLayout = page => page
OrderSummary.authGuard = false
OrderSummary.guestGuard = false

export default OrderSummary
