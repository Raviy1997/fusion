import React, { forwardRef, useEffect, useRef, useState } from 'react'
import XLSX from 'xlsx-js-style'
import { Box, Button, Card, Typography, CircularProgress, IconButton, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'
import { useSpinner } from 'src/context/SpinnerContext'
import Spinner from 'src/@core/components/spinner'
import apiClient from 'src/store/apiHelper/apiClient'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as pdfMake from "pdfmake/build/pdfmake"
import * as pdfFonts from "pdfmake/build/vfs_fonts"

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

const CustomCommissionReport = forwardRef(({ }, ref) => {
    const [responseData, setResponseData] = useState(null)
    const [reportLoading, setReportLoading] = useState(true)
    const [pdfLoading, setPdfLoading] = useState(false)
    const [pdfFile, setPdfFile] = useState(null)
    const [openEmailModal, setOpenEmailModal] = useState(false)
    const [emailSending, setEmailSending] = useState(false)
    const { setLoading } = useSpinner()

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
            @media (max-width: 768px) {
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
    const totalOrders = reports.length
    const totalLineItems = reports.reduce((sum, r) => sum + (r.products?.length || 0), 0)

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
            const multiplier = parseFloat(r.multiplier) || 1.0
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
        //      cell style defis for aligment, numbers, font, fill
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
        // keeping condtions of if > 1 salesperson itll show commission per sales rep
        if (salespersonData.length > 1) {
            xlAdd([{ v: 'COMMISSION BY SALESPERSON', s: st.section }, ...Array(COLS - 1).fill({ v: '' })])
            salespersonData.forEach(sp => { xlAdd([{ v: sp.name, s: st.brkLabel }, { v: '' }, { v: '' }, { v: '' }, { v: sp.sales, s: st.brkSales }, { v: '' }, { v: sp.commission, s: st.brkComm }]) })
            xlAdd(blankRow())
        }
        xlAdd([{ v: 'CASE DETAILS', s: st.section }, ...Array(COLS - 1).fill({ v: '' })])
        xlAdd(blankRow())
        const xlSorted = [...reports].sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
        xlSorted.forEach((order) => {
            const xMult = parseFloat(order.multiplier) || 1.0
            const xOrig = parseFloat(order.original_rate) || 0
            const xAdj = parseFloat(order.adjusted_rate) || xOrig
            const xSub = parseFloat(order.subtotal || 0)
            const xComm = parseFloat(String(order.dist).replace(/,/g, '')) || 0
            const xIsAdj = xMult < 1.0
            const cr = xlAdd([{ v: `Case # ${order.so_num}`, s: st.caseNum }, ...Array(COLS - 1).fill({ v: '' })])
            xlMerges.push({ s: { r: cr, c: 0 }, e: { r: cr, c: COLS - 1 } })
            // case info grid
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
        // convert row data to sheet then applys styles
        const ws = XLSX.utils.aoa_to_sheet(xlRows.map(row => row.map(cell => cell.v)))
        xlRows.forEach((row, r) => { row.forEach((cell, c) => { const addr = XLSX.utils.encode_cell({ r, c }); if (!ws[addr]) ws[addr] = { v: '', t: 's' }; ws[addr].s = cell.s || {}; if (cell.s?.numFmt) ws[addr].z = cell.s.numFmt }) })
        ws['!merges'] = xlMerges
        ws['!cols'] = [{ wch: 18 }, { wch: 28 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }]
        ws['!rows'] = [{ hpt: 30 }, { hpt: 20 }, { hpt: 22 }]
        //  creates xlsx and trigger DL
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Commission Statement')
        const safeDist = distName.replace(/[^a-zA-Z0-9]/g, '_')
        const safeDate = dateRange.replace(/\s/g, '')
        XLSX.writeFile(wb, `CommissionStatement_${safeDist}_${safeDate}.xlsx`)
    }


    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true)
        try {
            const headers = [
                { text: 'SO#', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'CUSTOMER', style: 'tableHeader' },
                { text: 'DISTRIBUTOR', style: 'tableHeader' },
                { text: 'SALES', style: 'tableHeader' },
                { text: 'DATE', style: 'tableHeader' },
                { text: 'RULE', style: 'tableHeader' },
                { text: 'MULTIPLIER', style: 'tableHeader' },
                { text: 'TOTAL', style: 'tableHeader' },
                { text: 'COMMISSION', style: 'tableHeader' },
            ]
            const tableBody = [headers]
            for (const r of reports) {
                const multiplier = parseFloat(r.multiplier) || 1.0
                tableBody.push([
                    { text: r.so_num || '-', style: 'tableCell' },
                    { text: r.doctor || '-', style: 'tableCell' },
                    { text: r.customer || '-', style: 'tableCell' },
                    { text: r.distributor || '-', style: 'tableCell' },
                    { stack: [{ text: r.salesman || '-', style: 'tableCell' }, ...(r.products || []).map(p => ({ text: p.description || '-', style: 'tableSubCell' }))] },
                    { text: r.dateCompleted || '-', style: 'tableCell' },
                    { text: r.rule_applied || '-', style: 'tableCell' },
                    { text: multiplier < 1.0 ? multiplier.toFixed(2) : '-', style: 'tableCell' },
                    { stack: [{ text: `$${parseFloat(r.subtotal || 0).toFixed(2)}`, style: 'tableCell' }, ...(r.products || []).map(p => ({ text: `$${p.unit_price}`, style: 'tableSubCell' }))] },
                    { text: `$${r.dist || '0.00'}`, style: 'tableCell' },
                ])
            }


            const grandRow = Array(headers.length).fill({ text: '', style: 'tableFooter' })
            grandRow[0] = { text: 'Grand Total:', style: 'tableFooter', alignment: 'left' }
            grandRow[8] = { text: `$${grandTotalSales.toFixed(2)}`, style: 'tableFooter' }
            grandRow[9] = { text: `$${grandTotalCommission.toFixed(2)}`, style: 'tableFooter' }
            tableBody.push(grandRow)

            setTimeout(() => {
                const docDefinition = {
                    pageSize: 'A4',
                    pageOrientation: 'landscape',
                    pageMargins: [30, 30, 30, 20],
                    content: [
                        { text: 'Custom Statement', style: 'header' },
                        { text: responseData?.daterange || '', style: 'daterange' },
                        {
                            style: 'tableStyle',
                            table: { headerRows: 1, widths: ['auto', 55, 60, 60, 80, 50, 70, 40, 55, 55], body: tableBody },
                            layout: {
                                fillColor: (i) => (i === 0 ? '#f5a623' : null),
                                hLineColor: () => '#ccc', vLineColor: () => '#ccc',
                                hLineWidth: () => 0.5, vLineWidth: () => 0.5,
                                paddingLeft: () => 5, paddingRight: () => 5,
                                paddingTop: () => 3, paddingBottom: () => 3
                            }
                        }
                    ],
                    styles: {
                        header: { fontSize: 20, bold: true, alignment: 'center', margin: [0, 0, 0, 5] },
                        daterange: { fontSize: 11, alignment: 'center', margin: [0, 0, 0, 12] },
                        tableHeader: { fontSize: 9, bold: true, color: '#fff' },
                        tableCell: { fontSize: 8, color: '#333' },
                        tableSubCell: { fontSize: 7, color: '#666', margin: [0, 1, 0, 0] },
                        tableFooter: { fontSize: 9, bold: true, color: '#f5a623' },
                        tableStyle: { margin: [0, 5, 0, 0] }
                    }
                }
                const randomId = Math.floor(100000 + Math.random() * 900000)
                pdfMake.createPdf(docDefinition).getBlob((blob) => {
                    const blobUrl = URL.createObjectURL(blob)
                    const file = new File([blob], `custom-commission-${randomId}.pdf`, { type: 'application/pdf' })
                    setPdfFile(file)
                    if (isTriggeredFromEmail) {
                        setOpenEmailModal(true)
                    } else {
                        window.open(blobUrl, '_blank')
                    }
                    setPdfLoading(false)
                })
            }, 0)
        } catch (error) {
            console.error('PDF Export Failed:', error)
            setPdfLoading(false)
        }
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
            emailData.append('attachment', pdfFile)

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
            {(reportLoading || pdfLoading) && <Spinner />}
            <div ref={ref}>
                <div style={container}>
                    <div style={{ textAlign: 'right', padding: '10px 0' }}>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : () => handlePdfExport(false)}>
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

                    <div style={headerStyle}>
                        <h1 style={{ fontSize: 24, marginBottom: 5, fontWeight: 600 }}>Commission Statement</h1>
                        <p style={{ opacity: 0.9, fontSize: 14, margin: 0 }}>
                            {reports[0]?.distributor ? `${reports[0].distributor} | ` : ''}{responseData?.daterange || ''}
                        </p>
                    </div>

                    <div style={summaryCardsContainer}>
                        <div style={summaryCard}>
                            <p style={summaryLabel}>Total Cases</p>
                            <div style={summaryValue}>{totalOrders}</div>
                        </div>
                        <div style={summaryCard}>
                            <p style={summaryLabel}>Line Items</p>
                            <div style={summaryValue}>{totalLineItems}</div>
                        </div>
                        <div style={summaryCard}>
                            <p style={summaryLabel}>Total Sales</p>
                            <div style={summaryValue}>${grandTotalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                        </div>
                        <div style={summaryCard}>
                            <p style={summaryLabel}>Total Commission</p>
                            <div style={{ ...summaryValue, ...commissionColor }}>${grandTotalCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                        </div>
                    </div>

                    <div className="breakdown-grid" style={{ display: 'grid', gridTemplateColumns: salespersonData.length > 1 ? '1fr 1fr' : '1fr', background: 'white', borderBottom: '1px solid #eee' }}>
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

                    <div style={{ background: 'white', padding: 20, borderRadius: '0 0 10px 10px' }}>
                        <h3 style={{ ...sectionHeader, marginBottom: 20 }}>Case Details</h3>

                        {reports.length > 0 ? (
                            [...reports]
                                .sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
                                .map((order, idx) => {
                                    const multiplier = parseFloat(order.multiplier) || 1.0
                                    const originalRate = parseFloat(order.original_rate) || 0
                                    const adjustedRate = parseFloat(order.adjusted_rate) || originalRate
                                    const orderSubtotal = parseFloat(order.subtotal || 0)
                                    const orderCommission = parseFloat(String(order.dist).replace(/,/g, '')) || 0
                                    const isAdjusted = multiplier < 1.0

                                    return (
                                        <div key={idx} style={orderCardStyle}>
                                            <div className="order-header" style={orderHeaderStyle}>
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
                                                <div>
                                                    <label style={fieldLabel}>Commission Rule</label>
                                                    <div><span style={ruleBadge}>{order.rule_applied || 'No rule matched'}</span></div>
                                                </div>
                                            </div>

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
                                                        {(order.products || []).map((p, pIdx) => {
                                                            const desc = p.description || ''
                                                            const parts = desc.split(' - ')
                                                            const partNum = parts[0] || ''
                                                            const description = parts.slice(1).join(' - ') || ''
                                                            const unitPrice = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                                                            const lineTotal = (parseFloat(String(p.unit_price).replace(/,/g, '')) || 0) * (parseInt(p.qty) || 0)

                                                            return (
                                                                <tr key={pIdx}>
                                                                    <td style={{ ...tdStyle, fontWeight: 500, color: '#333' }}>{partNum}</td>
                                                                    <td style={{ ...tdStyle, color: '#666', fontSize: 12 }}>{description}</td>
                                                                    <td style={tdRight}>{p.qty}</td>
                                                                    <td style={tdRight}>${unitPrice.toFixed(2)}</td>
                                                                    <td style={tdRight}>${lineTotal.toFixed(2)}</td>
                                                                </tr>
                                                            )
                                                        })}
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
                                        </div>
                                    )
                                })
                        ) : (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                                <h4>No order available.</h4>
                            </Box>
                        )}
                    </div>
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