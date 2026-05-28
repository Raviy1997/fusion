import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import XLSX from 'xlsx-js-style'
import { Box, Button, Card, Typography, CircularProgress, IconButton, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'
import { useSpinner } from 'src/context/SpinnerContext'
import Spinner from 'src/@core/components/spinner'
import apiClient from 'src/store/apiHelper/apiClient'
import CustomTextField from 'src/@core/components/mui/text-field'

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
        backgroundColor: '#FFF'
    }
}))

const MultiplierTooltip = ({ children }) => {
    const [show, setShow] = useState(false)
    const [pos, setPos] = useState({ x: 0, y: 0 })
    const tipRef = useRef(null)
    const tooltipText = "Commission Adjustment Notice: This case's total sales are below the full commission threshold, so the full rate does not apply. Your commission has been adjusted proportionally based on the shortfall."

    const handleEnter = () => {
        if (tipRef.current) {
            const rect = tipRef.current.getBoundingClientRect()
            setPos({ x: rect.left + rect.width / 2, y: rect.top })
        }
        setShow(true)
    }

    return (
        <span
            ref={tipRef}
            style={{ position: 'relative', display: 'inline-block', cursor: 'help' }}
            onMouseEnter={handleEnter}
            onMouseLeave={() => setShow(false)}
        >
            {children}
            {show && (
                <span style={{
                    position: 'fixed', top: pos.y - 80, left: pos.x, transform: 'translateX(-50%)',
                    background: '#333', color: 'white', padding: '10px 14px', borderRadius: 6,
                    fontSize: 11, width: 220, whiteSpace: 'normal', lineHeight: 1.4, zIndex: 9999, fontWeight: 400
                }}>
                    {tooltipText}
                </span>
            )}
        </span>
    )
}

// Extracts just the percentage string from a rule label
const extractRulePercent = (ruleStr) => {
    if (!ruleStr) return 'No rule'
    const match = ruleStr.match(/(\d+(?:\.\d+)?%)/);
    return match ? match[1] : ruleStr
}

const CustomCommissionReport = forwardRef(({ }, ref) => {
    const [responseData, setResponseData] = useState(null)
    const [reportLoading, setReportLoading] = useState(true)
    const [openEmailModal, setOpenEmailModal] = useState(false)
    const [emailSending, setEmailSending] = useState(false)
    const { setLoading } = useSpinner()
    const reportRef = useRef(null)

    const [formData, setFormData] = useState({
        to: '', cc: '', subject: '', messageBody: ''
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    useEffect(() => {
        const fetchReport = async () => {
            try {
                setReportLoading(true)
                const jsonFilters = localStorage.getItem('commissionSummaryReportFilters')
                if (!jsonFilters) return

                const filters = JSON.parse(jsonFilters)

                const params = new URLSearchParams()

                const appendParam = (key, value) => {
                    if (Array.isArray(value)) {
                        params.append(key, value.join(';'))
                    } else if (value !== undefined && value !== null && value !== '') {
                        params.append(key, value)
                    }
                }

                appendParam('division_id', filters.division)
                appendParam('location-group', filters.locationGroup)
                appendParam('salesperson', filters.salesPerson)
                appendParam('my_facility', filters.myFacility)
                appendParam('my_physician', filters.physician)

                if (filters.daterange) {
                    params.append('daterange', filters.daterange)
                }

                const res = await apiClient.post(
                    '/new-sales-commision-summary-report/',
                    params,
                    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
                )

                if (res.data?.messageCode === 200 && res.data?.messageType === "success") {
                    setResponseData(res.data.data)
                }
            } catch (err) {
                console.error("Error fetching custom commission report:", err)
            } finally {
                setReportLoading(false)
            }
        }

        if (!responseData) fetchReport()
    }, [responseData])

    useEffect(() => {
        const styleId = 'commission-responsive-styles'
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style')
            style.id = styleId
            style.textContent = `
            @media print {
                .commission-toolbar { display: none !important; }
                body * { visibility: hidden; }
                .commission-report-body, .commission-report-body * { visibility: visible; }
                .commission-report-body { position: absolute; left: 0; top: 0; width: 100%; }
                .commission-case-card { page-break-inside: avoid; break-inside: avoid; }
                .commission-case-card table { page-break-inside: avoid; break-inside: avoid; }
                .commission-summary-cards { page-break-inside: avoid; break-inside: avoid; }
                .commission-breakdown { page-break-inside: avoid; break-inside: avoid; }
            }
            @media (min-width: 669px) {
                .order-header .commission-rule-cell { text-align: center; }
            }
            @media (max-width: 668px) {
                .breakdown-grid { grid-template-columns: 1fr !important; }
                .breakdown-left { border-right: none !important; border-bottom: 1px solid #eee; }
                .order-header { grid-template-columns: repeat(2, 1fr) !important; }
                .line-items-table th, .line-items-table td { padding: 8px 6px !important; font-size: 11px !important; }
                .bar-row { gap: 8px !important; }
                .bar-label-name { min-width: 100px !important; font-size: 11px !important; }
                .bar-commission { min-width: 60px !important; font-size: 11px !important; }
                .order-footer-expanded { padding: 8px 6px !important; }
                .order-footer-expanded > div { text-align: center !important; }
                .order-footer-expanded > div > label { font-size: 8px !important; margin-bottom: 1px !important; }
                .order-footer-expanded > div > div { font-size: 12px !important; }
                .order-footer-expanded .footer-arrow { font-size: 12px !important; padding: 0 1px !important; }

                .table-view-wrapper thead { display: none !important; }
                .table-view-wrapper tbody tr {
                    display: grid !important;
                    grid-template-columns: 1fr 1fr !important;
                    border: 1px solid #e0e0e0 !important;
                    border-radius: 8px !important;
                    margin-bottom: 12px !important;
                    padding: 12px !important;
                    background: #fff !important;
                    row-gap: 10px !important;
                }
                .table-view-wrapper td {
                    display: flex !important;
                    flex-direction: column !important;
                    padding: 0 !important;
                    border: none !important;
                    font-size: 13px !important;
                    white-space: normal !important;
                }
                .table-view-wrapper td::before {
                    content: attr(data-label) !important;
                    font-size: 10px !important;
                    color: #888 !important;
                    text-transform: uppercase !important;
                    font-weight: 600 !important;
                    margin-bottom: 2px !important;
                    letter-spacing: 0.3px !important;
                }
                .table-view-wrapper td.tv-case { grid-column: 1 / -1 !important; border-bottom: 1px solid #f0f0f0 !important; padding-bottom: 10px !important; }
                .table-view-wrapper td.tv-total { text-align: left !important; }
                .table-view-wrapper td.tv-commission { text-align: left !important; }
                .table-view-wrapper td.tv-rule { text-align: left !important; }
                .table-view-wrapper { border: none !important; border-radius: 0 !important; overflow: visible !important; }
                .table-view-wrapper table { border-collapse: separate !important; border-spacing: 0 !important; }

                .case-details-toolbar { flex-wrap: wrap !important; gap: 6px !important; }
                .case-details-toolbar button { padding: 5px 10px !important; font-size: 11px !important; white-space: nowrap !important; }

                .order-header .commission-rule-cell { grid-column: auto !important; text-align: left !important; justify-content: flex-start !important; }
                .order-header .commission-rule-cell label { text-align: left !important; }
                .order-header .commission-rule-cell div { text-align: left !important; }
                .order-header .commission-rule-cell span { display: inline-block !important; width: auto !important; }
                .order-header .collapse-btn-cell { grid-column: 1 / -1 !important; display: flex !important; justify-content: flex-end !important; }
            }
        `
            document.head.appendChild(style)
        }
        return () => {
            const el = document.getElementById(styleId)
            if (el) el.remove()
        }
    }, [])

    const reports = responseData?.reports || []

    const [collapsedCases, setCollapsedCases] = useState({})
    const [allCollapsed, setAllCollapsed] = useState(false)
    const [tableView, setTableView] = useState(false)

    const toggleCase = (idx) => {
        setCollapsedCases(prev => ({ ...prev, [idx]: !prev[idx] }))
    }

    const toggleAll = () => {
        const newCollapsed = !allCollapsed
        setAllCollapsed(newCollapsed)
        const newState = {}
        reports.forEach((_, idx) => { newState[idx] = newCollapsed })
        setCollapsedCases(newState)
    }

    const commissionSummary = responseData?.commission_summary || {}
    const isDisabled = reports.length === 0

    const ruleSummaryData = Object.entries(commissionSummary).map(([rule, data]) => ({
        rule, count: data.count, sales: data.sales, commission: data.commission
    })).sort((a, b) => b.commission - a.commission)

    const salespersonSummary = {}
    reports.forEach(r => {
        const name = r.salesman || 'Unknown'
        if (!salespersonSummary[name]) {
            salespersonSummary[name] = { sales: 0, commission: 0, orders: 0 }
        }
        salespersonSummary[name].sales += parseFloat(r.subtotal) || 0
        salespersonSummary[name].commission += parseFloat(String(r.dist).replace(/,/g, '')) || 0
        salespersonSummary[name].orders += 1
    })
    const salespersonData = Object.entries(salespersonSummary)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.sales - a.sales)

    const grandTotalSales = parseFloat(String(responseData?.grand_total_subtotal).replace(/,/g, '')) || 0
    const grandTotalCommission = parseFloat(String(responseData?.grand_total_dist).replace(/,/g, '')) || 0
    const grandTotalPerfPoints = parseFloat(String(responseData?.grand_total_perf_points).replace(/,/g, '')) || 0
    const hasPerfPoints = (responseData?.total_perf_points_status === 'Yes') || grandTotalPerfPoints > 0
    const totalOrders = reports.length
    const totalLineItems = reports.reduce((sum, r) => sum + (r.products?.length || 0), 0)

    // chargeback detection, invoice unpaid >120d after invoice date trigger clawback
    const CHARGEBACK_DAYS = 120
    const [activeTab, setActiveTab] = useState('statement') // 'statement' | 'chargebacks'

    // read chargeback ledger > backend resp
    // shape of func { starting_balance, new_chargebacks [..], reversals [..], total_charges, total_reversals, net_due_back, ..archive-only fields } (may change as impacted)
    const chargebackLedger = responseData?.chargeback_ledger || null

    const chargebackCases = useMemo(() => {
        if (!chargebackLedger || !chargebackLedger.new_chargebacks) return []
        const today = new Date()
        return chargebackLedger.new_chargebacks.map(ev => {
            const inv = ev.invoice_date ? new Date(ev.invoice_date) : null
            const daysOld = inv && !isNaN(inv.getTime())
                ? Math.floor((today - inv) / (1000 * 60 * 60 * 24))
                : 0
            return {
                so_num: ev.order_id,
                invoiceDate: ev.invoice_date || '',
                daysOld,
                daysOverdue: Math.max(0, daysOld - CHARGEBACK_DAYS),
                commission: parseFloat(ev.amount) || 0,
            }
        }).sort((a, b) => b.daysOverdue - a.daysOverdue)
    }, [chargebackLedger])

    const reversalCases = useMemo(() => {
        if (!chargebackLedger || !chargebackLedger.reversals) return []
        return chargebackLedger.reversals.map(ev => ({
            so_num: ev.order_id,
            invoiceDate: ev.invoice_date || '',
            commission: parseFloat(ev.amount) || 0,
        }))
    }, [chargebackLedger])

    const chargebackTotal = chargebackLedger ? parseFloat(chargebackLedger.total_charges) || 0 : 0
    const reversalTotal = chargebackLedger ? parseFloat(chargebackLedger.total_reversals) || 0 : 0
    const startingBalance = chargebackLedger ? parseFloat(chargebackLedger.starting_balance) || 0 : 0
    const netDueBack = chargebackLedger ? parseFloat(chargebackLedger.net_due_back) || 0 : 0
    const hasChargebacks = chargebackCases.length > 0 || reversalCases.length > 0 || startingBalance > 0

    const handleExport = (e) => {
        e.preventDefault()
        const csvRows = []
        const csvSafe = (text) => {
            if (text == null) return ''
            const str = text.toString()
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`
            }
            return str
        }

        csvRows.push(['SO #', 'Doctor', 'Customer', 'Distributor', 'Sales', 'Date Completed', 'Rule Applied', 'Multiplier', 'Total Price', 'Commission'])
        csvRows.push([])

        reports.forEach(r => {
            const multiplier = (r.multiplier !== null && r.multiplier !== undefined && !isNaN(parseFloat(r.multiplier))) ? parseFloat(r.multiplier) : 1.0
            csvRows.push([
                csvSafe(r.so_num), csvSafe(r.doctor), csvSafe(r.customer),
                csvSafe(r.distributor), csvSafe(r.salesman),
                csvSafe(r.dateCompleted), csvSafe(r.rule_applied || ''),
                multiplier < 1.0 ? multiplier.toFixed(2) : '',
                `$${parseFloat(r.subtotal || 0).toFixed(2)}`,
                `$${parseFloat(String(r.dist).replace(/,/g, '') || 0).toFixed(2)}`
            ])
            csvRows.push([])
                ; (r.products || []).forEach(p => {
                    csvRows.push([
                        '', '', '', '', csvSafe(p.description), '', '', '',
                        `$${parseFloat(String(p.unit_price).replace(/,/g, '') || 0).toFixed(2)}`,
                        `$${parseFloat(String(p.item_rep_price).replace(/,/g, '') || 0).toFixed(2)}`
                    ])
                    csvRows.push([])
                })
        })
        csvRows.push([])
        csvRows.push(['Grand Total:', '', '', '', '', '', '', '', `$${grandTotalSales.toFixed(2)}`, `$${grandTotalCommission.toFixed(2)}`])

        const csvContent = csvRows.map(row => row.join(',')).join('\n')
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', 'CustomCommissionReport.csv')
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const handleExcelExport = (e) => {
        e.preventDefault()
        const ORANGE = 'F5A623', WHITE = 'FFFFFF', LIGHT_GRAY = 'F5F5F5', MED_GRAY = '888888', DARK_GRAY = '333333', GREEN = '2ECC71'
        const orangeBg = { fill: { fgColor: { rgb: ORANGE } } }
        const grayBg = { fill: { fgColor: { rgb: LIGHT_GRAY } } }
        const COLS = 7, xlRows = [], xlMerges = []
        const xlAdd = (cells) => { xlRows.push(cells); return xlRows.length - 1 }
        const blankRow = () => Array(COLS).fill({ v: '' })
        const oRow = () => Array(COLS).fill({ v: '', s: orangeBg })
        const st = {
            title: { font: { name: 'Arial', sz: 18, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'left', vertical: 'center' } },
            subtitle: { font: { name: 'Arial', sz: 11, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'left', vertical: 'center' } },
            sumLabel: { font: { name: 'Arial', sz: 9, color: { rgb: MED_GRAY } }, fill: { fgColor: { rgb: LIGHT_GRAY } }, alignment: { horizontal: 'left' } },
            sumVal: { font: { name: 'Arial', sz: 14, bold: true, color: { rgb: DARK_GRAY } }, fill: { fgColor: { rgb: LIGHT_GRAY } }, alignment: { horizontal: 'left' } },
            sumMoney: { font: { name: 'Arial', sz: 14, bold: true, color: { rgb: DARK_GRAY } }, fill: { fgColor: { rgb: LIGHT_GRAY } }, alignment: { horizontal: 'left' }, numFmt: '$#,##0.00' },
            sumGreen: { font: { name: 'Arial', sz: 14, bold: true, color: { rgb: GREEN } }, fill: { fgColor: { rgb: LIGHT_GRAY } }, alignment: { horizontal: 'left' }, numFmt: '$#,##0.00' },
            section: { font: { name: 'Arial', sz: 11, bold: true, color: { rgb: MED_GRAY } }, alignment: { horizontal: 'left' } },
            brkLabel: { font: { name: 'Arial', sz: 10, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'left' } },
            brkSales: { font: { name: 'Arial', sz: 10, bold: true, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'right' }, numFmt: '$#,##0.00' },
            brkComm: { font: { name: 'Arial', sz: 10, bold: true, color: { rgb: GREEN } }, alignment: { horizontal: 'right' }, numFmt: '$#,##0.00' },
            caseNum: { font: { name: 'Arial', sz: 12, bold: true, color: { rgb: ORANGE } }, alignment: { horizontal: 'left' } },
            fLabel: { font: { name: 'Arial', sz: 8, color: { rgb: MED_GRAY } }, alignment: { horizontal: 'left' } },
            fVal: { font: { name: 'Arial', sz: 10, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'left' } },
            ruleBadge: { font: { name: 'Arial', sz: 9, color: { rgb: '2E7D32' } }, fill: { fgColor: { rgb: 'E8F5E9' } }, alignment: { horizontal: 'left' } },
            prodHdr: { font: { name: 'Arial', sz: 9, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: MED_GRAY } }, alignment: { horizontal: 'left' } },
            prodHdrR: { font: { name: 'Arial', sz: 9, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: MED_GRAY } }, alignment: { horizontal: 'right' } },
            prodCell: { font: { name: 'Arial', sz: 9, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'left' }, border: { bottom: { style: 'thin', color: { rgb: 'EEEEEE' } } } },
            prodCellR: { font: { name: 'Arial', sz: 9, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'right' }, numFmt: '$#,##0.00', border: { bottom: { style: 'thin', color: { rgb: 'EEEEEE' } } } },
            prodQty: { font: { name: 'Arial', sz: 9, color: { rgb: DARK_GRAY } }, alignment: { horizontal: 'right' }, numFmt: '0', border: { bottom: { style: 'thin', color: { rgb: 'EEEEEE' } } } },
            caseBar: { font: { name: 'Arial', sz: 10, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'right' } },
            caseBarL: { font: { name: 'Arial', sz: 10, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'left' } },
            caseBarInfo: { font: { name: 'Arial', sz: 9, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'left' } },
            grandBar: { font: { name: 'Arial', sz: 12, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'right' } },
            grandBarL: { font: { name: 'Arial', sz: 12, bold: true, color: { rgb: WHITE } }, fill: { fgColor: { rgb: ORANGE } }, alignment: { horizontal: 'left' } }
        }
        xlAdd([{ v: 'Commission Statement', s: st.title }, ...Array(COLS - 1).fill({ v: '', s: orangeBg })])
        xlMerges.push({ s: { r: 0, c: 0 }, e: { r: 1, c: COLS - 1 } })
        xlAdd(oRow())
        const distName = reports[0]?.distributor || ''
        const dateRange = responseData?.daterange || ''
        xlAdd([{ v: `${distName}  |  ${dateRange}`, s: st.subtitle }, ...Array(COLS - 1).fill({ v: '', s: orangeBg })])
        xlMerges.push({ s: { r: 2, c: 0 }, e: { r: 2, c: COLS - 1 } })
        xlAdd(blankRow())
        const rateText = ruleSummaryData.length === 1 ? (ruleSummaryData[0].rule.match(/(\d+)%/)?.[1] + '%' || 'N/A') : 'Multiple'
        xlAdd([{ v: 'Total Cases', s: st.sumLabel }, { v: '', s: grayBg }, { v: 'Total Sales', s: st.sumLabel }, { v: '', s: grayBg }, { v: 'Total Commission', s: st.sumLabel }, { v: '', s: grayBg }, { v: 'Rate', s: st.sumLabel }])
        xlAdd([{ v: totalOrders, s: st.sumVal }, { v: '', s: grayBg }, { v: grandTotalSales, s: st.sumMoney }, { v: '', s: grayBg }, { v: grandTotalCommission, s: st.sumGreen }, { v: '', s: grayBg }, { v: rateText, s: st.sumVal }])
        xlAdd(blankRow())
        if (ruleSummaryData.length > 0) {
            xlAdd([{ v: 'COMMISSION BY DISTRIBUTOR', s: st.section }, ...Array(COLS - 1).fill({ v: '' })])
            ruleSummaryData.forEach(item => { xlAdd([{ v: item.rule, s: st.brkLabel }, { v: '' }, { v: '' }, { v: '' }, { v: item.sales, s: st.brkSales }, { v: '' }, { v: item.commission, s: st.brkComm }]) })
            xlAdd(blankRow())
        }
        if (salespersonData.length > 1) {
            xlAdd([{ v: 'COMMISSION BY SALESPERSON', s: st.section }, ...Array(COLS - 1).fill({ v: '' })])
            salespersonData.forEach(sp => { xlAdd([{ v: sp.name, s: st.brkLabel }, { v: '' }, { v: '' }, { v: '' }, { v: sp.sales, s: st.brkSales }, { v: '' }, { v: sp.commission, s: st.brkComm }]) })
            xlAdd(blankRow())
        }
        xlAdd([{ v: 'CASE DETAILS', s: st.section }, ...Array(COLS - 1).fill({ v: '' })])
        xlAdd(blankRow())
        const xlSorted = [...reports].sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
        xlSorted.forEach((order) => {
            const xMult = (order.multiplier !== null && order.multiplier !== undefined && !isNaN(parseFloat(order.multiplier))) ? parseFloat(order.multiplier) : 1.0
            const xOrig = parseFloat(order.original_rate) || 0
            const xAdjParsed = order.adjusted_rate === 'mixed' ? null : parseFloat(order.adjusted_rate)
            const xAdj = (xAdjParsed !== null && !isNaN(xAdjParsed)) ? xAdjParsed : xOrig
            const xSub = parseFloat(order.subtotal || 0)
            const xComm = parseFloat(String(order.dist).replace(/,/g, '')) || 0
            const xIsAdj = xMult < 1.0
            const cr = xlAdd([{ v: `Case # ${order.so_num}`, s: st.caseNum }, ...Array(COLS - 1).fill({ v: '' })])
            xlMerges.push({ s: { r: cr, c: 0 }, e: { r: cr, c: COLS - 1 } })
            xlAdd([{ v: 'Doctor', s: st.fLabel }, { v: '' }, { v: 'Customer', s: st.fLabel }, { v: '' }, { v: 'Date', s: st.fLabel }, { v: '' }, { v: 'Rule', s: st.fLabel }])
            xlAdd([{ v: order.doctor || '', s: st.fVal }, { v: '' }, { v: order.customer || '', s: st.fVal }, { v: '' }, { v: order.dateCompleted || '', s: st.fVal }, { v: '' }, { v: order.rule_applied || '', s: st.ruleBadge }])
            xlAdd([{ v: 'Salesman', s: st.fLabel }, { v: '' }, { v: 'Distributor', s: st.fLabel }, ...Array(COLS - 3).fill({ v: '' })])
            xlAdd([{ v: order.salesman || '', s: st.fVal }, { v: '' }, { v: order.distributor || '', s: st.fVal }, ...Array(COLS - 3).fill({ v: '' })])
            const phR = xlAdd([{ v: 'Part Number', s: st.prodHdr }, { v: 'Description', s: st.prodHdr }, { v: '', s: { fill: { fgColor: { rgb: MED_GRAY } } } }, { v: '', s: { fill: { fgColor: { rgb: MED_GRAY } } } }, { v: 'Qty', s: st.prodHdrR }, { v: 'Unit Price', s: st.prodHdrR }, { v: 'Total', s: st.prodHdrR }])
            xlMerges.push({ s: { r: phR, c: 1 }, e: { r: phR, c: 3 } })
                ; (order.products || []).forEach(p => {
                    const desc = p.description || ''
                    const pts = desc.split(' - ')
                    const pn = pts[0] || ''
                    const pd = pts.slice(1).join(' - ') || ''
                    const up = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                    const q = parseInt(p.qty) || 0
                    const lt = up * q
                    const pr = xlAdd([{ v: pn, s: st.prodCell }, { v: pd, s: st.prodCell }, { v: '', s: st.prodCell }, { v: '', s: st.prodCell }, { v: q, s: st.prodQty }, { v: up, s: st.prodCellR }, { v: lt, s: st.prodCellR }])
                    xlMerges.push({ s: { r: pr, c: 1 }, e: { r: pr, c: 3 } })
                })
            if (xIsAdj) {
                xlAdd([{ v: 'Case Total', s: st.caseBarL }, { v: `Rate: ${xOrig}% → ${xAdj.toFixed(2)}% (×${xMult.toFixed(2)})`, s: st.caseBarInfo }, { v: '', s: orangeBg }, { v: '', s: orangeBg }, { v: xSub, s: { ...st.caseBar, numFmt: '$#,##0.00' } }, { v: '', s: orangeBg }, { v: xComm, s: { ...st.caseBar, numFmt: '$#,##0.00' } }])
            } else {
                xlAdd([{ v: 'Case Total', s: st.caseBarL }, { v: '', s: orangeBg }, { v: '', s: orangeBg }, { v: '', s: orangeBg }, { v: xSub, s: { ...st.caseBar, numFmt: '$#,##0.00' } }, { v: '', s: orangeBg }, { v: xComm, s: { ...st.caseBar, numFmt: '$#,##0.00' } }])
            }
            xlAdd(blankRow())
        })
        xlAdd([{ v: 'GRAND TOTAL', s: st.grandBarL }, { v: '', s: orangeBg }, { v: '', s: orangeBg }, { v: '', s: orangeBg }, { v: grandTotalSales, s: { ...st.grandBar, numFmt: '$#,##0.00' } }, { v: '', s: orangeBg }, { v: grandTotalCommission, s: { ...st.grandBar, numFmt: '$#,##0.00' } }])
        const ws = XLSX.utils.aoa_to_sheet(xlRows.map(row => row.map(cell => cell.v)))
        xlRows.forEach((row, r) => { row.forEach((cell, c) => { const addr = XLSX.utils.encode_cell({ r, c }); if (!ws[addr]) ws[addr] = { v: '', t: 's' }; ws[addr].s = cell.s || {}; if (cell.s?.numFmt) ws[addr].z = cell.s.numFmt }) })
        ws['!merges'] = xlMerges
        ws['!cols'] = [{ wch: 18 }, { wch: 28 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }]
        ws['!rows'] = [{ hpt: 30 }, { hpt: 20 }, { hpt: 22 }]
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Commission Statement')
        const safeDist = distName.replace(/[^a-zA-Z0-9]/g, '_')
        const safeDate = dateRange.replace(/\s/g, '')
        XLSX.writeFile(wb, `CommissionStatement_${safeDist}_${safeDate}.xlsx`)
    }

    // Print and PDF both use the browser's viz.
    const handlePrint = () => window.print()

    const handlePdfExport = (isTriggeredFromEmail = false) => {
        if (isTriggeredFromEmail) {
            setOpenEmailModal(true)
            return
        }
        window.print()
    }

    const handleClickOpenEmailModal = () => handlePdfExport(true)
    const handleClickCloseEmailModal = () => {
        setOpenEmailModal(false)
        setFormData({ to: '', cc: '', subject: '', messageBody: '' })
    }

    const handleSend = async (e) => {
        e.preventDefault()
        setEmailSending(true)
        try {
            const emailData = new FormData()
            emailData.append('to', formData.to)
            emailData.append('cc', formData.cc)
            emailData.append('subject', formData.subject)
            emailData.append('message', formData.messageBody)

            const res = await apiClient.post('/report/sales-commission-summary/email-report/', emailData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            if (res.data?.messageCode === 200 && res.data?.messageType === 'success') {
                handleClickCloseEmailModal()
            }
        } catch (err) {
            console.error('Error sending email:', err)
        } finally {
            setEmailSending(false)
        }
    }

    const container = { maxWidth: 1200, margin: '0 auto', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", padding: '0 10px', overflowX: 'hidden' }
    const headerStyle = { background: 'linear-gradient(135deg, #f5a623 0%, #f7931e 100%)', color: 'white', padding: '25px 30px', borderRadius: '10px 10px 0 0' }
    const summaryCardsContainer = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15, padding: 20, background: 'white', borderBottom: '1px solid #eee' }
    const summaryCard = { background: '#f9f9f9', padding: '15px 20px', borderRadius: 8, borderLeft: '4px solid #f5a623' }
    const summaryLabel = { fontSize: 12, color: '#666', textTransform: 'uppercase', margin: 0 }
    const summaryValue = { fontSize: 24, fontWeight: 600, color: '#333', marginTop: 5 }
    const commissionColor = { color: '#2ecc71' }
    const sectionHeader = { fontSize: 14, color: '#666', marginBottom: 15, textTransform: 'uppercase', fontWeight: 600 }
    const barContainer = { flex: 1, height: 24, background: '#eee', borderRadius: 4, overflow: 'hidden', position: 'relative' }
    const barFill = (pct, color) => ({ height: '100%', background: color, borderRadius: 4, width: `${Math.max(pct, 3)}%`, transition: 'width 0.3s ease' })
    const barLabel = { position: 'absolute', right: 8, top: 0, height: '100%', display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 600, color: '#333' }
    const orderCardStyle = { border: '1px solid #e0e0e0', borderRadius: 8, marginBottom: 20, overflow: 'hidden' }
    const orderHeaderStyle = { background: '#fafafa', padding: '15px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, borderBottom: '1px solid #e0e0e0' }
    const fieldLabel = { color: '#888', fontSize: 11, textTransform: 'uppercase', display: 'block', marginBottom: 3 }
    const fieldValue = { color: '#333', fontWeight: 500, fontSize: 13 }
    const orderNumValue = { ...fieldValue, color: '#f5a623', fontWeight: 600 }
    const ruleBadge = { display: 'inline-block', background: '#e8f5e9', color: '#2e7d32', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }
    const tableStyleCSS = { width: '100%', borderCollapse: 'collapse', fontSize: 13 }
    const thStyle = { background: '#f5f5f5', padding: '12px 15px', textAlign: 'left', fontWeight: 600, color: '#555', fontSize: 11, textTransform: 'uppercase' }
    const thRight = { ...thStyle, textAlign: 'right' }
    const tdStyle = { padding: '12px 15px', borderBottom: '1px solid #f0f0f0', color: '#444' }
    const tdRight = { ...tdStyle, textAlign: 'right' }
    const Icons = { color: 'inherit', marginLeft: 20, cursor: 'pointer' }

    const orderFooterSimple = { background: '#f9f9f9', padding: '15px 20px', display: 'flex', justifyContent: 'flex-end', gap: 40, borderTop: '2px solid #e0e0e0' }
    const orderFooterExpanded = { background: '#f9f9f9', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '2px solid #e0e0e0', overflowX: 'auto' }
    const footerLabel = { fontSize: 11, color: '#888', textTransform: 'uppercase', display: 'block', marginBottom: 3 }
    const footerValue = { fontSize: 16, fontWeight: 600 }
    const footerArrow = { color: '#ccc', fontSize: 18, display: 'flex', alignItems: 'center', padding: '0 5px' }
    const infoIcon = {
        display: 'inline-block', width: 14, height: 14, background: '#999', color: 'white',
        borderRadius: '50%', fontSize: 10, textAlign: 'center', lineHeight: '14px',
        cursor: 'help', marginLeft: 3, fontStyle: 'normal'
    }

    return (
        <>
            {reportLoading && <Spinner />}
            <div ref={ref}>
                {/* reportRef wraps only the visual report */}
                <div style={container}>
                    <div className="commission-toolbar" style={{ textAlign: 'right', padding: '10px 0' }}>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : handlePrint}>
                            <Icon icon="mdi:printer-outline" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : () => handlePdfExport(false)}>
                            <Icon icon="mdi:file-pdf-box" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : handleExcelExport}>
                            <Icon icon="mdi:file-excel" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : handleClickOpenEmailModal}>
                            <Icon icon="mdi:email" width={20} height={20} />
                        </a>
                    </div>

                    {/* commission-report-body is done by @media print to isolate the report */}
                    <div ref={reportRef} className="commission-report-body">
                        <div style={headerStyle}>
                            <h1 style={{ fontSize: 24, marginBottom: 5, fontWeight: 600 }}>Commission Statement</h1>
                            <p style={{ opacity: 0.9, fontSize: 14, margin: 0 }}>
                                {reports[0]?.distributor ? `${reports[0].distributor} | ` : ''}{responseData?.daterange || ''}
                            </p>
                        </div>

                        <div className="commission-summary-cards" style={summaryCardsContainer}>
                            <div style={summaryCard}>
                                <p style={summaryLabel}>Total Cases</p>
                                <div style={summaryValue}>{totalOrders}</div>
                            </div>
                            <div style={summaryCard}>
                                <p style={summaryLabel}>Line Items</p>
                                <div style={summaryValue}>{totalLineItems}</div>
                            </div>
                            {hasPerfPoints && (
                                <div style={summaryCard}>
                                    <p style={summaryLabel}>Performance Points</p>
                                    <div style={summaryValue}>${grandTotalPerfPoints.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                </div>
                            )}
                            <div style={summaryCard}>
                                <p style={summaryLabel}>Total Sales</p>
                                <div style={summaryValue}>${grandTotalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                            </div>
                            <div style={summaryCard}>
                                <p style={summaryLabel}>Total Commission</p>
                                <div style={{ ...summaryValue, ...commissionColor }}>${grandTotalCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                            </div>
                        </div>

                        <div className="commission-breakdown breakdown-grid" style={{ display: 'grid', gridTemplateColumns: salespersonData.length > 1 ? '1fr 1fr' : '1fr', background: 'white', borderBottom: '1px solid #eee' }}>
                            <div className="breakdown-left" style={{ padding: 20, borderRight: salespersonData.length > 1 ? '1px solid #eee' : 'none' }}>
                                <h3 style={sectionHeader}>Commission by Distributor</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {(() => {
                                        const maxSales = Math.max(...ruleSummaryData.map(i => i.sales), 1)
                                        return ruleSummaryData.map((item, idx) => {
                                            const pct = (item.sales / maxSales) * 100
                                            return (
                                                <div key={idx} className="bar-row" style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                                                    <span className="bar-label-name" style={{ minWidth: 150, fontSize: 12, color: '#555' }}>{item.rule}</span>
                                                    <div style={barContainer}>
                                                        <div style={barFill(pct, 'linear-gradient(90deg, #f7931e)')} />
                                                        <span style={barLabel}>${item.sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                                    </div>
                                                    <span className="bar-commission" style={{ minWidth: 80, textAlign: 'right', fontSize: 12, fontWeight: 600, color: '#2ecc71' }}>
                                                        ${item.commission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            )
                                        })
                                    })()}
                                </div>
                            </div>

                            {salespersonData.length > 1 && (
                                <div style={{ padding: 20 }}>
                                    <h3 style={sectionHeader}>Commission by Salesperson</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        {(() => {
                                            const maxSales = Math.max(...salespersonData.map(s => s.sales), 1)
                                            return salespersonData.map((sp, idx) => {
                                                const pct = (sp.sales / maxSales) * 100
                                                return (
                                                    <div key={idx} className="bar-row" style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                                                        <span className="bar-label-name" style={{ minWidth: 150, fontSize: 12, color: '#555' }}>{sp.name}</span>
                                                        <div style={barContainer}>
                                                            <div style={barFill(pct, 'linear-gradient(90deg, #f7931e)')} />
                                                            <span style={barLabel}>${sp.sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                                        </div>
                                                        <span className="bar-commission" style={{ minWidth: 80, textAlign: 'right', fontSize: 12, fontWeight: 600, color: '#2ecc71' }}>
                                                            ${sp.commission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </span>
                                                    </div>
                                                )
                                            })
                                        })()}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* chargeback alert banner, shows on both tbs when chargebacks trigger ineffect */}
                        {hasChargebacks && (
                            <div style={{
                                background: '#fff8f0',
                                borderLeft: '4px solid #d84315',
                                padding: '12px 18px',
                                margin: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 16,
                                flexWrap: 'wrap'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                                    <Icon icon="mdi:alert-circle" width={22} height={22} color="#d84315" style={{ flexShrink: 0 }} />
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#d84315', marginBottom: 2 }}>
                                            Chargeback Alert: {chargebackCases.length} case{chargebackCases.length !== 1 ? 's' : ''} unpaid past 120 days
                                        </div>
                                        <div style={{ fontSize: 11, color: '#666' }}>
                                            ${chargebackTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} in commission subject to clawback if invoices remain unpaid
                                        </div>
                                    </div>
                                </div>
                                {activeTab !== 'chargebacks' && (
                                    <button
                                        onClick={() => setActiveTab('chargebacks')}
                                        style={{
                                            background: '#d84315', color: 'white', border: 'none',
                                            padding: '7px 14px', borderRadius: 4, cursor: 'pointer',
                                            fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap'
                                        }}
                                    >
                                        Review Chargebacks →
                                    </button>
                                )}
                            </div>
                        )}

                        {/* tabs nav */}
                        <div style={{
                            display: 'flex', background: 'white', borderBottom: '1px solid #eee',
                            paddingLeft: 20
                        }}>
                            <button
                                onClick={() => setActiveTab('statement')}
                                style={{
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    padding: '14px 18px', fontSize: 13, fontWeight: 600,
                                    color: activeTab === 'statement' ? '#f5a623' : '#888',
                                    borderBottom: `3px solid ${activeTab === 'statement' ? '#f5a623' : 'transparent'}`,
                                    marginBottom: -1
                                }}
                            >
                                Commission Statement
                            </button>
                            <button
                                onClick={() => setActiveTab('chargebacks')}
                                style={{
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    padding: '14px 18px', fontSize: 13, fontWeight: 600,
                                    color: activeTab === 'chargebacks' ? '#d84315' : '#888',
                                    borderBottom: `3px solid ${activeTab === 'chargebacks' ? '#d84315' : 'transparent'}`,
                                    marginBottom: -1,
                                    display: 'flex', alignItems: 'center', gap: 6
                                }}
                            >
                                Chargebacks
                                {hasChargebacks && (
                                    <span style={{
                                        background: '#d84315', color: 'white', fontSize: 10,
                                        fontWeight: 700, padding: '2px 7px', borderRadius: 10,
                                        minWidth: 18, textAlign: 'center'
                                    }}>
                                        {chargebackCases.length}
                                    </span>
                                )}
                            </button>
                        </div>

                        {activeTab === 'chargebacks' && (
                            <div style={{ background: 'white', padding: 20, borderRadius: '0 0 10px 10px' }}>
                                {!hasChargebacks ? (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 200, gap: 1 }}>
                                        <Icon icon="mdi:check-circle" width={40} height={40} color="#2ecc71" />
                                        <h4 style={{ margin: 0, color: '#333' }}>No chargebacks</h4>
                                        <p style={{ margin: 0, fontSize: 12, color: '#888' }}>All invoices in this period are within the 120-day window.</p>
                                    </Box>
                                ) : (
                                    <>
                                        <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                                            <div style={{ flex: 1, minWidth: 180, background: '#fff8f0', border: '1px solid #ffccbc', padding: 16, borderRadius: 6 }}>
                                                <p style={summaryLabel}>Cases at Risk</p>
                                                <div style={{ ...summaryValue, color: '#d84315' }}>{chargebackCases.length}</div>
                                            </div>
                                            <div style={{ flex: 1, minWidth: 180, background: '#fff8f0', border: '1px solid #ffccbc', padding: 16, borderRadius: 6 }}>
                                                <p style={summaryLabel}>Commission to Reclaim</p>
                                                <div style={{ ...summaryValue, color: '#d84315' }}>
                                                    ${chargebackTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </div>
                                            </div>
                                            <div style={{ flex: 1, minWidth: 180, background: '#fafafa', border: '1px solid #e0e0e0', padding: 16, borderRadius: 6 }}>
                                                <p style={summaryLabel}>Threshold</p>
                                                <div style={{ ...summaryValue, color: '#555' }}>120 days</div>
                                            </div>
                                        </div>

                                        <div style={{ background: '#fafafa', borderLeft: '3px solid #888', padding: '10px 14px', marginBottom: 20, fontSize: 12, color: '#555', lineHeight: 1.5 }}>
                                            Per commission policy, if an invoice is not paid by the customer within 120 days of the invoice date, the associated commission is subject to chargeback. The cases below have crossed the 120-day mark. Confirm payment status with accounting before next disbursement.
                                        </div>

                                        <div style={{ overflowX: 'auto' }}>
                                            <table style={tableStyleCSS}>
                                                <thead>
                                                    <tr style={{ background: '#fafafa', borderBottom: '2px solid #e0e0e0' }}>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Case #</th>
                                                        <th style={{ ...thStyle, textAlign: 'left' }}>Invoice Date</th>
                                                        <th style={{ ...thStyle, textAlign: 'center' }}>Days Past Due</th>
                                                        <th style={thRight}>Commission at Risk</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {chargebackCases.map((cb, idx) => {
                                                        const isEven = idx % 2 === 0
                                                        return (
                                                            <tr key={idx} style={{ background: isEven ? '#fff' : '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                                                                <td data-label="Case #" className="tv-case" style={{ ...tdStyle, color: '#f5a623', fontWeight: 600, whiteSpace: 'nowrap' }}>{cb.so_num}</td>
                                                                <td data-label="Invoice Date" style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{cb.invoiceDate}</td>
                                                                <td data-label="Days Past Due" style={{ ...tdStyle, textAlign: 'center' }}>
                                                                    <span style={{
                                                                        display: 'inline-block', background: '#ffebee', color: '#c62828',
                                                                        padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600
                                                                    }}>
                                                                        +{cb.daysOverdue}d
                                                                    </span>
                                                                </td>
                                                                <td data-label="Commission at Risk" style={{ ...tdRight, fontWeight: 600, color: '#d84315' }}>
                                                                    -${cb.commission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                                <tfoot>
                                                    <tr style={{ background: '#fff8f0', borderTop: '2px solid #d84315' }}>
                                                        <td colSpan={3} style={{ ...tdStyle, fontWeight: 600, color: '#d84315' }}>
                                                            Total commission subject to chargeback
                                                        </td>
                                                        <td style={{ ...tdRight, fontWeight: 700, color: '#d84315', fontSize: 14 }}>
                                                            -${chargebackTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {activeTab === 'statement' && (
                            <div style={{ background: 'white', padding: 20, borderRadius: '0 0 10px 10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                                    <h3 style={{ ...sectionHeader, margin: 0 }}>Case Details</h3>
                                    {reports.length > 0 && (
                                        <div className="case-details-toolbar" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <button
                                                onClick={() => setTableView(false)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 5,
                                                    padding: '6px 14px', borderRadius: 6,
                                                    border: `1px solid ${!tableView ? '#f5a623' : '#e0e0e0'}`,
                                                    background: !tableView ? '#fff8ee' : '#f5f5f5',
                                                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                                    color: !tableView ? '#f5a623' : '#555',
                                                }}
                                            >
                                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                                                    <rect x="0" y="0" width="14" height="3" rx="1" fill={!tableView ? '#f5a623' : '#aaa'} />
                                                    <rect x="0" y="5.5" width="14" height="3" rx="1" fill={!tableView ? '#f5a623' : '#aaa'} />
                                                    <rect x="0" y="11" width="14" height="3" rx="1" fill={!tableView ? '#f5a623' : '#aaa'} />
                                                </svg>
                                                Detail View
                                            </button>
                                            <button
                                                onClick={() => setTableView(true)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 5,
                                                    padding: '6px 14px', borderRadius: 6,
                                                    border: `1px solid ${tableView ? '#f5a623' : '#e0e0e0'}`,
                                                    background: tableView ? '#fff8ee' : '#f5f5f5',
                                                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                                    color: tableView ? '#f5a623' : '#555',
                                                }}
                                            >
                                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                                                    <rect x="0" y="0" width="14" height="14" rx="1" stroke={tableView ? '#f5a623' : '#aaa'} strokeWidth="1.2" fill="none" />
                                                    <line x1="0" y1="4.5" x2="14" y2="4.5" stroke={tableView ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                                    <line x1="0" y1="9" x2="14" y2="9" stroke={tableView ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                                    <line x1="4" y1="0" x2="4" y2="14" stroke={tableView ? '#f5a623' : '#aaa'} strokeWidth="1.2" />
                                                </svg>
                                                Summary View
                                            </button>
                                            {!tableView && (
                                                <button
                                                    onClick={toggleAll}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 6,
                                                        padding: '6px 14px', borderRadius: 6,
                                                        border: '1px solid #e0e0e0', background: '#f5f5f5',
                                                        cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#555',
                                                    }}
                                                >
                                                    {allCollapsed ? '▶ Expand All' : '▼ Collapse All'}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {tableView && reports.length > 0 ? (
                                    <div className="table-view-wrapper" style={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: 8, overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                            <thead>
                                                <tr style={{ background: '#fafafa', borderBottom: '2px solid #e0e0e0' }}>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Case #</th>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Doctor</th>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Customer</th>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Distributor</th>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Salesman</th>
                                                    <th style={{ ...thStyle, textAlign: 'left' }}>Date</th>
                                                    <th style={{ ...thStyle, textAlign: 'center' }}>Commission Rule</th>
                                                    <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
                                                    <th style={{ ...thStyle, textAlign: 'right' }}>Commission</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[...reports]
                                                    .sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
                                                    .map((order, idx) => {
                                                        const multiplier = (order.multiplier !== null && order.multiplier !== undefined && !isNaN(parseFloat(order.multiplier))) ? parseFloat(order.multiplier) : 1.0
                                                        const originalRate = parseFloat(order.original_rate) || 0
                                                        const adjParsed = order.adjusted_rate === 'mixed' ? null : parseFloat(order.adjusted_rate)
                                                        const adjustedRate = (adjParsed !== null && !isNaN(adjParsed)) ? adjParsed : originalRate
                                                        const orderSubtotal = parseFloat(order.subtotal || 0)
                                                        const orderCommission = parseFloat(String(order.dist).replace(/,/g, '')) || 0
                                                        const isAdjusted = multiplier < 1.0
                                                        const isEven = idx % 2 === 0
                                                        return (
                                                            <tr key={idx} style={{ background: isEven ? '#fff' : '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                                                                <td data-label="Case #" className="tv-case" style={{ ...tdStyle, color: '#f5a623', fontWeight: 600, whiteSpace: 'nowrap' }}>{order.so_num}</td>
                                                                <td data-label="Doctor" style={tdStyle}>{order.doctor}</td>
                                                                <td data-label="Customer" style={tdStyle}>{order.customer}</td>
                                                                <td data-label="Distributor" style={tdStyle}>{order.distributor || '-'}</td>
                                                                <td data-label="Salesman" style={tdStyle}>{order.salesman}</td>
                                                                <td data-label="Date" style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{order.dateCompleted}</td>
                                                                <td data-label="Commission Rule" className="tv-rule" style={{ ...tdStyle, textAlign: 'center' }}>
                                                                    {isAdjusted ? (
                                                                        <span style={{ ...ruleBadge, background: '#fff3e0', color: '#e65100' }}>
                                                                            {adjustedRate.toFixed(2)}%
                                                                        </span>
                                                                    ) : (
                                                                        <span style={ruleBadge}>{extractRulePercent(order.rule_applied)}</span>
                                                                    )}
                                                                </td>
                                                                <td data-label="Total" className="tv-total" style={{ ...tdStyle, textAlign: 'right', fontWeight: 500 }}>
                                                                    ${orderSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                </td>
                                                                <td data-label="Commission" className="tv-commission" style={{ ...tdStyle, textAlign: 'right', fontWeight: 600, color: '#2ecc71' }}>
                                                                    ${orderCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : tableView && !reportLoading ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                                        <h4>No order available.</h4>
                                    </Box>
                                ) : null}

                                {!tableView && (
                                    <>{reports.length > 0 ? (
                                        [...reports]
                                            .sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
                                            .map((order, idx) => {
                                                const multiplier = (order.multiplier !== null && order.multiplier !== undefined && !isNaN(parseFloat(order.multiplier))) ? parseFloat(order.multiplier) : 1.0
                                                const originalRate = parseFloat(order.original_rate) || 0
                                                const adjParsed2 = order.adjusted_rate === 'mixed' ? null : parseFloat(order.adjusted_rate)
                                                const adjustedRate = (adjParsed2 !== null && !isNaN(adjParsed2)) ? adjParsed2 : originalRate
                                                const orderSubtotal = parseFloat(order.subtotal || 0)
                                                const orderCommission = parseFloat(String(order.dist).replace(/,/g, '')) || 0
                                                const isAdjusted = multiplier < 1.0

                                                const isCollapsed = !!collapsedCases[idx]

                                                return (
                                                    <div key={idx} className="commission-case-card" style={orderCardStyle}>
                                                        <div className="order-header" style={{ ...orderHeaderStyle, gridTemplateColumns: 'repeat(6, minmax(100px, 1fr)) minmax(80px, auto) minmax(90px, auto)' }}>
                                                            <div>
                                                                <label style={fieldLabel}>Case #</label>
                                                                <div style={orderNumValue}>{order.so_num}</div>
                                                            </div>
                                                            <div>
                                                                <label style={fieldLabel}>Doctor</label>
                                                                <div style={fieldValue}>{order.doctor}</div>
                                                            </div>
                                                            <div>
                                                                <label style={fieldLabel}>Customer</label>
                                                                <div style={fieldValue}>{order.customer}</div>
                                                            </div>
                                                            <div>
                                                                <label style={fieldLabel}>Distributor</label>
                                                                <div style={fieldValue}>{order.distributor || '-'}</div>
                                                            </div>
                                                            <div>
                                                                <label style={fieldLabel}>Salesman</label>
                                                                <div style={fieldValue}>{order.salesman}</div>
                                                            </div>
                                                            <div>
                                                                <label style={fieldLabel}>Date</label>
                                                                <div style={fieldValue}>{order.dateCompleted}</div>
                                                            </div>
                                                            <div className="commission-rule-cell">
                                                                <label style={fieldLabel}>Commission Rule</label>
                                                                <div><span style={ruleBadge}>{extractRulePercent(order.rule_applied)}</span></div>
                                                            </div>
                                                            <div className="collapse-btn-cell" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                                                <button
                                                                    onClick={() => toggleCase(idx)}
                                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#aaa', fontWeight: 600, padding: '3px 8px', display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}
                                                                >
                                                                    {isCollapsed ? '▶ Expand' : '▼ Collapse'}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {!isCollapsed && (<>
                                                            <div style={{ overflowX: 'auto' }}>
                                                                <table className="line-items-table" style={tableStyleCSS}>
                                                                    <thead>
                                                                        <tr>
                                                                            <th style={thStyle}>Part Number</th>
                                                                            <th style={thStyle}>Description</th>
                                                                            <th style={thRight}>Qty</th>
                                                                            <th style={thRight}>Unit Price</th>
                                                                            <th style={thRight}>Total</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody>
                                                                        {(() => {
                                                                            const products = order.products || []
                                                                            const lineRates = products.map(p => p.line_rate).filter(r => r !== undefined)
                                                                            const hasMixedRates = lineRates.length > 0 && new Set(lineRates).size > 1
                                                                            return products.map((p, pIdx) => {
                                                                                const desc = p.description || ''
                                                                                const parts = desc.split(' - ')
                                                                                const partNum = parts[0] || ''
                                                                                const description = parts.slice(1).join(' - ') || ''
                                                                                const unitPrice = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                                                                                const lineTotal = (parseFloat(String(p.unit_price).replace(/,/g, '')) || 0) * (parseInt(p.qty) || 0)
                                                                                const lineRate = p.line_rate

                                                                                return (
                                                                                    <tr key={pIdx}>
                                                                                        <td style={{ ...tdStyle, fontWeight: 500, color: '#333' }}>
                                                                                            {partNum}
                                                                                            {hasMixedRates && lineRate !== undefined && (
                                                                                                <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 600, color: lineRate !== originalRate ? '#e65100' : '#888', background: lineRate !== originalRate ? '#fff3e0' : '#f5f5f5', padding: '1px 5px', borderRadius: 3, verticalAlign: 'middle' }}>{lineRate}%</span>
                                                                                            )}
                                                                                        </td>
                                                                                        <td style={{ ...tdStyle, color: '#666', fontSize: 12 }}>{description}</td>
                                                                                        <td style={tdRight}>{p.qty}</td>
                                                                                        <td style={tdRight}>${unitPrice.toFixed(2)}</td>
                                                                                        <td style={tdRight}>${lineTotal.toFixed(2)}</td>
                                                                                    </tr>
                                                                                )
                                                                            })
                                                                        })()}
                                                                    </tbody>
                                                                </table>
                                                            </div>

                                                            {isAdjusted ? (
                                                                <div className="order-footer-expanded" style={orderFooterExpanded}>
                                                                    <div style={{ textAlign: 'left' }}>
                                                                        <label style={footerLabel}>Case Subtotal</label>
                                                                        <div style={footerValue}>
                                                                            ${orderSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </div>
                                                                    </div>
                                                                    <div className="footer-arrow" style={footerArrow}>→</div>
                                                                    <div style={{ textAlign: 'center' }}>
                                                                        <label style={footerLabel}>Original Commission</label>
                                                                        <div style={{ ...footerValue, color: '#999' }}>{originalRate}%</div>
                                                                    </div>
                                                                    <div className="footer-arrow" style={footerArrow}>−</div>
                                                                    <div style={{ textAlign: 'center' }}>
                                                                        <label style={footerLabel}>
                                                                            Reduction{' '}
                                                                            <MultiplierTooltip>
                                                                                <span style={infoIcon}>?</span>
                                                                            </MultiplierTooltip>
                                                                        </label>
                                                                        <div style={{ ...footerValue, color: '#e65100' }}>{(originalRate - adjustedRate).toFixed(2)}%</div>
                                                                    </div>
                                                                    <div className="footer-arrow" style={footerArrow}>=</div>
                                                                    <div style={{ textAlign: 'center' }}>
                                                                        <label style={footerLabel}>Adjusted Commission</label>
                                                                        <div style={{ ...footerValue, color: '#e65100' }}>{adjustedRate.toFixed(2)}%</div>
                                                                    </div>
                                                                    <div className="footer-arrow" style={footerArrow}>→</div>
                                                                    <div style={{ textAlign: 'right' }}>
                                                                        <label style={footerLabel}>Case Commission</label>
                                                                        <div style={{ ...footerValue, ...commissionColor }}>
                                                                            ${orderCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div style={orderFooterSimple}>
                                                                    <div style={{ textAlign: 'right' }}>
                                                                        <label style={footerLabel}>Case Subtotal</label>
                                                                        <div style={footerValue}>
                                                                            ${orderSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ textAlign: 'right' }}>
                                                                        <label style={footerLabel}>Case Commission</label>
                                                                        <div style={{ ...footerValue, ...commissionColor }}>
                                                                            ${orderCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </>)}
                                                        {isCollapsed && (
                                                            <div style={{ ...orderFooterSimple }}>
                                                                <span style={{ fontSize: 12, color: '#bbb', alignSelf: 'center' }}>{(order.products || []).length} line item{(order.products || []).length !== 1 ? 's' : ''} hidden</span>
                                                                <div style={{ display: 'flex', gap: 40 }}>
                                                                    <div style={{ textAlign: 'right' }}>
                                                                        <label style={footerLabel}>Case Subtotal</label>
                                                                        <div style={footerValue}>${orderSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                                                    </div>
                                                                    {isAdjusted && (
                                                                        <div style={{ textAlign: 'right' }}>
                                                                            <label style={footerLabel}>Reduction</label>
                                                                            <div style={{ ...footerValue, color: '#e65100' }}>-{(originalRate - adjustedRate).toFixed(2)}%</div>
                                                                        </div>
                                                                    )}
                                                                    <div style={{ textAlign: 'right' }}>
                                                                        <label style={footerLabel}>Case Commission</label>
                                                                        <div style={{ ...footerValue, ...commissionColor }}>${orderCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })
                                    ) : !reportLoading ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                                            <h4>No order available.</h4>
                                        </Box>
                                    ) : null}</>
                                )}
                            </div>
                        )}
                    </div>{/* end reportRef */}
                </div>
            </div>

            <Dialog open={openEmailModal} onClose={handleClickCloseEmailModal}
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
                <DialogTitle sx={{ p: 4, background: '#f5a623' }}>
                    <Typography variant='h6' component='span' color='white'>Email Report</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseEmailModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='h4' component='span'>Commission Statement</Typography>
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
                        disabled={emailSending}
                        startIcon={emailSending ? <CircularProgress size={20} color="inherit" /> : null}>
                        {emailSending ? 'Sending...' : 'Send'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
})

CustomCommissionReport.getLayout = page => page
CustomCommissionReport.authGuard = false
CustomCommissionReport.guestGuard = false

export default CustomCommissionReport
