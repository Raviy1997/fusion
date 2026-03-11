import React, { forwardRef, useEffect, useRef, useState } from 'react'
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

                // Build form-encoded data matching existing format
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
                params.append('hide_line_items', filters.hideLineItems || 'No')

                // Call YOUR custom endpoint directly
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

    const reports = responseData?.reports || []
    const commissionSummary = responseData?.commission_summary || {}
    const hideLineItems = responseData?.hide_line_items === 'Yes'
    const isDisabled = reports.length === 0

    // Rule summary
    const ruleSummaryData = Object.entries(commissionSummary).map(([rule, data]) => ({
        rule, count: data.count, sales: data.sales, commission: data.commission
    })).sort((a, b) => b.commission - a.commission)

    // Salesperson summary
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

    // CSV Export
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

        csvRows.push(['SO #', 'Doctor', 'Customer', 'Customer PO', 'Sales', 'Tray Number', 'Date Completed', 'Rule Applied', 'Quantity', 'Total Price', 'Commission'])
        csvRows.push([])

        reports.forEach(r => {
            csvRows.push([
                csvSafe(r.so_num), csvSafe(r.doctor), csvSafe(r.customer),
                csvSafe(r.customerPo), csvSafe(r.salesman), csvSafe(r.tray_number),
                csvSafe(r.dateCompleted), csvSafe(r.rule_applied || ''),
                'Fulfilled',
                `$${parseFloat(r.subtotal || 0).toFixed(2)}`,
                `$${parseFloat(String(r.dist).replace(/,/g, '') || 0).toFixed(2)}`
            ])
            csvRows.push([])
            ;(r.products || []).forEach(p => {
                csvRows.push([
                    '', '', '', '', csvSafe(p.description), '', '', '',
                    `${p.qty} ea`,
                    `$${parseFloat(String(p.unit_price).replace(/,/g, '') || 0).toFixed(2)}`,
                    `$${parseFloat(String(p.item_rep_price).replace(/,/g, '') || 0).toFixed(2)}`
                ])
                csvRows.push([])
            })
        })
        csvRows.push([])
        csvRows.push(['Grand Total:', '', '', '', '', '', '', '', '', `$${grandTotalSales.toFixed(2)}`, `$${grandTotalCommission.toFixed(2)}`])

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

    // PDF Export
    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true)
        try {
            const headers = [
                { text: 'SO#', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'CUSTOMER', style: 'tableHeader' },
                { text: 'DISTRIBUTOR', style: 'tableHeader' },
                { text: 'SALES', style: 'tableHeader' },
                { text: 'TRAY NO.', style: 'tableHeader' },
                { text: 'DATE', style: 'tableHeader' },
                { text: 'RULE', style: 'tableHeader' },
                { text: 'TOTAL', style: 'tableHeader' },
                { text: 'COMMISSION', style: 'tableHeader' },
            ]
            const tableBody = [headers]

            for (const r of reports) {
                tableBody.push([
                    { text: r.so_num || '-', style: 'tableCell' },
                    { text: r.doctor || '-', style: 'tableCell' },
                    { text: r.customer || '-', style: 'tableCell' },
                    { text: r.distributor || '-', style: 'tableCell' },
                    { stack: [{ text: r.salesman || '-', style: 'tableCell' }, ...(r.products || []).map(p => ({ text: p.description || '-', style: 'tableSubCell' }))] },
                    { text: r.tray_number || '-', style: 'tableCell' },
                    { text: r.dateCompleted || '-', style: 'tableCell' },
                    { text: r.rule_applied || '-', style: 'tableCell' },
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
                        { text: 'Custom Commission Report', style: 'header' },
                        { text: responseData?.daterange || '', style: 'daterange' },
                        {
                            style: 'tableStyle',
                            table: { headerRows: 1, widths: ['auto', 55, 60, 60, 80, 40, 50, 70, 55, 55], body: tableBody },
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

    // Email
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

    // ── Styles ──
    const container = { maxWidth: 1200, margin: '0 auto', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }
    const headerStyle = { background: 'linear-gradient(135deg, #f5a623 0%, #f7931e 100%)', color: 'white', padding: '25px 30px', borderRadius: '10px 10px 0 0' }
    const summaryCardsContainer = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15, padding: 20, background: 'white', borderBottom: '1px solid #eee' }
    const summaryCard = { background: '#f9f9f9', padding: '15px 20px', borderRadius: 8, borderLeft: '4px solid #f5a623' }
    const summaryLabel = { fontSize: 12, color: '#666', textTransform: 'uppercase', margin: 0 }
    const summaryValue = { fontSize: 24, fontWeight: 600, color: '#333', marginTop: 5 }
    const commissionColor = { color: '#2ecc71' }
    const sectionHeader = { fontSize: 14, color: '#666', marginBottom: 15, textTransform: 'uppercase', fontWeight: 600 }
    const barContainer = { flex: 1, height: 24, background: '#eee', borderRadius: 4, overflow: 'hidden' }
    const barStyle = (pct) => ({ height: '100%', background: 'linear-gradient(90deg, #f5a623, #f7931e)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 10, color: 'white', fontSize: 12, fontWeight: 600, minWidth: 80, width: `${Math.max(pct, 8)}%` })
    const blueBar = (pct) => ({ ...barStyle(pct), background: 'linear-gradient(90deg, #3498db, #2980b9)' })
    const orderCardStyle = { border: '1px solid #e0e0e0', borderRadius: 8, marginBottom: 20, overflow: 'hidden' }
    const orderHeaderStyle = { background: '#fafafa', padding: '15px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 15, borderBottom: '1px solid #e0e0e0' }
    const fieldLabel = { color: '#888', fontSize: 11, textTransform: 'uppercase', display: 'block', marginBottom: 3 }
    const fieldValue = { color: '#333', fontWeight: 500, fontSize: 13 }
    const orderNumValue = { ...fieldValue, color: '#f5a623', fontWeight: 600 }
    const ruleBadge = { display: 'inline-block', background: '#e8f5e9', color: '#2e7d32', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }
    const tableStyleCSS = { width: '100%', borderCollapse: 'collapse', fontSize: 13 }
    const thStyle = { background: '#f5f5f5', padding: '12px 15px', textAlign: 'left', fontWeight: 600, color: '#555', fontSize: 11, textTransform: 'uppercase' }
    const thRight = { ...thStyle, textAlign: 'right' }
    const tdStyle = { padding: '12px 15px', borderBottom: '1px solid #f0f0f0', color: '#444' }
    const tdRight = { ...tdStyle, textAlign: 'right' }
    const rateChip = { background: '#fff3e0', color: '#e65100', padding: '3px 8px', borderRadius: 4, fontWeight: 500, fontSize: 12 }
    const orderFooterStyle = { background: '#f9f9f9', padding: '15px 20px', display: 'flex', justifyContent: 'flex-end', gap: 40, borderTop: '2px solid #e0e0e0' }
    const footerLabel = { fontSize: 11, color: '#888', textTransform: 'uppercase', display: 'block', marginBottom: 3 }
    const footerValue = { fontSize: 18, fontWeight: 600 }
    const Icons = { color: 'inherit', marginLeft: 20, cursor: 'pointer' }

    return (
        <>
            {(reportLoading || pdfLoading) && <Spinner />}
            <div ref={ref}>
                <div style={container}>
                    {/* Export Icons */}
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
                            onClick={isDisabled ? undefined : handleExport}>
                            <Icon icon="mdi:file-excel" width={20} height={20} />
                        </a>
                        <a style={{ ...Icons, opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? 'none' : 'auto' }}
                            onClick={isDisabled ? undefined : handleClickOpenEmailModal}>
                            <Icon icon="mdi:email" width={20} height={20} />
                        </a>
                    </div>

                    {/* Header */}
                    <div style={headerStyle}>
                        <h1 style={{ fontSize: 24, marginBottom: 5, fontWeight: 600 }}>Custom Commission Report</h1>
                        <p style={{ opacity: 0.9, fontSize: 14, margin: 0 }}>{responseData?.daterange || ''}</p>
                    </div>

                    {/* Summary Cards */}
                    <div style={summaryCardsContainer}>
                        <div style={summaryCard}>
                            <p style={summaryLabel}>Total Orders</p>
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

                    {/* Breakdown Sections */}
                    <div style={{ display: 'grid', gridTemplateColumns: salespersonData.length > 1 ? '1fr 1fr' : '1fr', background: 'white', borderBottom: '1px solid #eee' }}>
                        <div style={{ padding: 20, borderRight: salespersonData.length > 1 ? '1px solid #eee' : 'none' }}>
                            <h3 style={sectionHeader}>Commission Breakdown by Rule</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {ruleSummaryData.map((item, idx) => {
                                    const pct = grandTotalSales > 0 ? (item.sales / grandTotalSales * 100) : 0
                                    return (
                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                                            <span style={{ width: 200, fontSize: 13, color: '#555' }}>{item.rule}</span>
                                            <div style={barContainer}>
                                                <div style={barStyle(pct)}>${item.sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                            </div>
                                            <span style={{ width: 100, textAlign: 'right', fontSize: 13, fontWeight: 600, color: '#2ecc71' }}>
                                                ${item.commission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {salespersonData.length > 1 && (
                            <div style={{ padding: 20 }}>
                                <h3 style={sectionHeader}>Sales by Salesperson</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {salespersonData.map((sp, idx) => {
                                        const pct = grandTotalSales > 0 ? (sp.sales / grandTotalSales * 100) : 0
                                        return (
                                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                                                <span style={{ width: 200, fontSize: 13, color: '#555' }}>{sp.name}</span>
                                                <div style={barContainer}>
                                                    <div style={blueBar(pct)}>${sp.sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                                </div>
                                                <span style={{ width: 100, textAlign: 'right', fontSize: 13, fontWeight: 600, color: '#2ecc71' }}>
                                                    ${sp.commission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Details */}
                    <div style={{ background: 'white', padding: 20, borderRadius: '0 0 10px 10px' }}>
                        <h3 style={{ ...sectionHeader, marginBottom: 20 }}>Order Details</h3>

                        {reports.length > 0 ? (
                            [...reports]
                                .sort((a, b) => (b.dateCompleted || '').localeCompare(a.dateCompleted || ''))
                                .map((order, idx) => (
                                    <div key={idx} style={orderCardStyle}>
                                        <div style={orderHeaderStyle}>
                                            <div>
                                                <label style={fieldLabel}>Order #</label>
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

                                        {!hideLineItems && (
                                            <div>
                                                <table style={tableStyleCSS}>
                                                    <thead>
                                                        <tr>
                                                            <th style={thStyle}>Part Number</th>
                                                            <th style={thStyle}>Description</th>
                                                            <th style={thRight}>Qty</th>
                                                            <th style={thRight}>Unit Price</th>
                                                            <th style={thRight}>Total</th>
                                                            <th style={thRight}>Rate</th>
                                                            <th style={thRight}>Commission</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(order.products || []).map((p, pIdx) => {
                                                            const desc = p.description || ''
                                                            const parts = desc.split(' - ')
                                                            const partNum = parts[0] || ''
                                                            const description = parts.slice(1).join(' - ') || ''
                                                            const unitPrice = parseFloat(String(p.unit_price).replace(/,/g, '')) || 0
                                                            const repPrice = parseFloat(String(p.item_rep_price).replace(/,/g, '')) || 0

                                                            return (
                                                                <tr key={pIdx}>
                                                                    <td style={{ ...tdStyle, fontWeight: 500, color: '#333' }}>{partNum}</td>
                                                                    <td style={{ ...tdStyle, color: '#666', fontSize: 12 }}>{description}</td>
                                                                    <td style={tdRight}>{p.qty}</td>
                                                                    <td style={tdRight}>${p.unit_price}</td>
                                                                    <td style={tdRight}>${p.unit_price}</td>
                                                                    <td style={tdRight}>
                                                                        {repPrice > 0 && unitPrice > 0 && (
                                                                            <span style={rateChip}>
                                                                                {((repPrice / unitPrice) * 100).toFixed(0)}%
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td style={{ ...tdRight, color: '#2ecc71', fontWeight: 600 }}>
                                                                        ${p.item_rep_price || '0.00'}
                                                                    </td>
                                                                </tr>
                                                            )
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        <div style={orderFooterStyle}>
                                            <div style={{ textAlign: 'right' }}>
                                                <label style={footerLabel}>Order Subtotal</label>
                                                <div style={footerValue}>
                                                    ${parseFloat(order.subtotal || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <label style={footerLabel}>Order Commission</label>
                                                <div style={{ ...footerValue, ...commissionColor }}>
                                                    ${order.dist || '0.00'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                        ) : (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                                <h4>No order available.</h4>
                            </Box>
                        )}
                    </div>
                </div>
            </div>

            {/* Email Modal */}
            <Dialog open={openEmailModal} onClose={handleClickCloseEmailModal}
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
                <DialogTitle sx={{ p: 4, background: '#f5a623' }}>
                    <Typography variant='h6' component='span' color='white'>Email Report</Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseEmailModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='h4' component='span'>Custom Commission Report</Typography>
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
