import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns';
import { styled } from '@mui/material/styles'
import { Icon } from '@iconify/react'
import {
    Box, Button, Card, CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ListItemIcon,
    TextField,
    ListItemText,
    FormControl,
    FormLabel,
    FormControlLabel,
    IconButton, Menu, MenuItem, Typography,
    CircularProgress
} from '@mui/material'
import CustomTextField from 'src/@core/components/mui/text-field';
import Spinner from 'src/@core/components/spinner';

import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { useSpinner } from 'src/context/SpinnerContext';
import { useSalesReports } from 'src/hooks/reports/sales/useSales';

pdfMake.vfs = pdfFonts.vfs;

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

const royaltyReport = forwardRef(({ orderPreview, fusionAddress }, ref) => {

    const border = {
        border: '1px solid #ddd',
        padding: '10px 10px', minWidth: 75,
        fontSize: 12, fontWeight: 400, color: '#fdb615', lineHeight: 1.5
    };


    const th = {
        border: '1px solid #ddd',
        padding: '10px 10px', minWidth: 75,
        fontSize: 14, fontWeight: 600, lineHeight: 1.5
    };

    const tableContentSec = {
        width: '95%', margin: '0px auto 30px',
    };


    const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: ' 30px auto 30px', border: '1px solid #ddd', textAlign: 'left'
    };

    const p = {
        fontSize: '12px',
        fontWeight: 400,
        margin: 0
    };
    const table = {
        width: '100%',
        maxWidth: '75%',
        margin: 'auto',
    };

    const center = {
        textAlign: 'center'
    };

    const textBlue = {
        color: '#013047'
    };

    const bgBlue = {
        background: '#013047'
    };
    const bgOrange = {
        background: '#fdb615'
    };

    const bgLight = {
        background: '#F5F6F4'
    };

    const textWhite = {
        color: '#fff'
    };
    const Icons = { color: 'inherit', marginLeft: '30px' }

    const socialIcons = {
        width: '95%', borderCollapse: 'collapse', margin: '30px auto 0', textAlign: 'right'
    };

    const [pdfLoading, setPdfLoading] = useState(false)
    const [responseData, setResponseData] = useState(null)

    const [reportLoading, setReportLoading] = useState(true)
    const [pdfFile, setPdfFile] = useState(null);
    const report = useSalesReports()
    const { setLoading } = useSpinner()


    const [formData, setFormData] = useState({
        to: '',
        cc: '',
        subject: '',
        messageBody: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };


    useEffect(() => {
        setLoading(report.loading)
    }, [report.loading])

    useEffect(() => {
        const jsondata = localStorage.getItem('filteredMiscRoyaltyReport');

        if (jsondata) {
            try {
                const parsedData = JSON.parse(jsondata);
                setResponseData(parsedData);
            } catch (err) {
                console.error('Invalid JSON in localStorage:', err);
            }
        }
    }, [])


    const { reports, physician_name, total_royalty, paid_daterange, invoice_daterange } = responseData || {};
    const isDisabled = reports?.length === 0;

    useEffect(() => {
        const timeout = setTimeout(() => {
            setReportLoading(false)
        }, 100)

        return () => clearTimeout(timeout)
    }, [reports])



    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        try {
            const {
                physician_name = '',
                paid_daterange = '',
                total_royalty = '0.00',
                reports = []
            } = responseData || {};

            const headerColor = '#013047';
            const textColor = '#fdb615';

            const headers = [
                { text: 'INV #', style: 'tableHeader' },
                { text: 'INV DATE', style: 'tableHeader' },
                { text: 'FACILITY', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'PAID DATE', style: 'tableHeader' },
                { text: 'PART #', style: 'tableHeader' },
                { text: 'QTY', style: 'tableHeader' },
                { text: 'SALES', style: 'tableHeader' },
                { text: 'ROYALTY', style: 'tableHeader' }
            ];

            const tableBody = [];

            tableBody.push([
                {
                    colSpan: 5,
                    text: `${physician_name} Royalty on Invoices Paid Between ${paid_daterange}`,
                    style: 'tableHeaderTop',
                    alignment: 'center'
                },
                {}, {}, {}, {},
                {
                    colSpan: 4,
                    text: `TOTAL ROYALTY OWED: $${parseFloat(total_royalty).toFixed(2)}`,
                    style: 'tableHeaderTopTotal',
                    alignment: 'center'
                },
                {}, {}, {}
            ]);

            tableBody.push(headers);

            reports.length > 0 && reports?.forEach((report) => {
                tableBody.push([
                    { text: report.invoiceNumber || '-', style: 'tableCell' },
                    { text: report.invoiceDate || '-', style: 'tableCell' },
                    { text: report.customer || '-', style: 'tableCell' },
                    { text: report.physicianName?.trim() !== '' ? report.physicianName : '\u00A0', style: 'tableCell' },
                    { text: report.invoicePaidDate || '-', style: 'tableCell' },
                    { text: report.description || '-', style: 'tableCell' },
                    { text: `${report.qty ?? '-'} ea`, style: 'tableCell' },
                    { text: `$${parseFloat((report.total_price || '0').toString().replace(/,/g, '')).toFixed(2)}`, style: 'tableCell' },
                    { text: `$${parseFloat((report.royalty || '0').toString().replace(/,/g, '')).toFixed(2)}`, style: 'tableCell' }
                ]);
            });

            const docDefinition = {
                pageSize: 'A4',
                pageOrientation: 'landscape',
                pageMargins: [40, 40, 40, 30],
                content: [
                    {
                        style: 'tableStyle',
                        table: {
                            headerRows: 0,
                            widths: ['auto', 'auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto'],
                            body: tableBody
                        },
                        layout: {
                            fillColor: (rowIndex) => rowIndex === 1 ? headerColor : null,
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
                    tableHeaderTop: {
                        fontSize: 12,
                        bold: true,
                        color: '#013047',
                        margin: [0, 4, 0, 4]
                    },
                    tableHeaderTopTotal: {
                        fontSize: 12,
                        bold: true,
                        color: '#fff',
                        fillColor: '#fdb615',
                        margin: [0, 4, 0, 4]
                    },
                    tableHeader: {
                        fontSize: 10,
                        bold: true,
                        color: '#ffffff',
                        fillColor: headerColor,
                        alignment: 'center'
                    },
                    tableCell: {
                        fontSize: 9,
                        color: textColor
                    },
                    tableStyle: {
                        margin: [0, 10, 0, 0]
                    }
                },
                defaultStyle: {
                    wordBreak: 'break-word'
                }
            };

            const randomId = Math.floor(100000 + Math.random() * 900000);
            pdfMake.createPdf(docDefinition).getBlob((blob) => {
                const blobUrl = URL.createObjectURL(blob);
                const file = new File([blob], `royalty-report-${randomId}.pdf`, { type: 'application/pdf' });
                setPdfFile(file);
                if (isTriggeredFromEmail) {
                    setOpenEmailModal(true);
                } else {
                    window.open(blobUrl, '_blank');
                }
                setPdfLoading(false);
            });
        } catch (error) {
            console.error('PDF Export Failed:', error);
            setPdfLoading(false);
        }
    };



    const handleExport = (e) => {
        e.preventDefault();

        const csvRows = [];

        const csvSafe = (text) => {
            if (text == null) return '';
            const str = text.toString();
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const headerRow = [
            'Inv #',
            'Inv Date',
            'Facility',
            'Doctor',
            'Paid Date',
            'Part #',
            'Qty',
            'Sales',
            'Royalty'
        ];

        csvRows.push(headerRow);

        reports.forEach((report) => {
            const row = [
                csvSafe(report.invoiceNumber),
                csvSafe(report.invoiceDate),
                csvSafe(report.customer),
                csvSafe(report.physicianName),
                csvSafe(report.invoicePaidDate),
                csvSafe(report.description),
                csvSafe(report.qty),
                csvSafe(report.total_price),
                csvSafe(report.royalty),
            ];

            csvRows.push(row);
        });

        const csvContent = csvRows.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'MiscellaneousRoyaltyReport.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };



    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = async () => {
        handlePdfExport(true);
    }

    const handleClickCloseEmailModal = () => {
        setOpenEmailModal(false)
        setFormData({
            to: '',
            cc: '',
            subject: '',
            messageBody: ''
        })
    }


    const handleSend = async (e) => {
        e.preventDefault();

        const {
            to,
            cc,
            subject,
            messageBody,
        } = formData;

        const res = await report.sendEmailReport({ to, cc, subject, messageBody, pdfFile })
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickCloseEmailModal()
        }
    };


    return (
        <>
            {(pdfLoading || reportLoading) && <Spinner />}
            <div className='cusPdfBlock' ref={ref}>
                <Card style={table}>
                    <table style={socialIcons} className="socialIcons pdf">
                        <tbody>
                            <tr>
                                <td>
                                    <a
                                        style={{ ...Icons, pointerEvents: isDisabled ? 'none' : 'auto', opacity: isDisabled ? 0.5 : 1 }}
                                        className="Icons"
                                        href="#"
                                        onClick={isDisabled ? undefined : () => handlePdfExport(false)}
                                    >
                                        <Icon icon="mdi:printer-outline" width={20} height={20} />
                                    </a>

                                    <a
                                        style={{ ...Icons, pointerEvents: isDisabled ? 'none' : 'auto', opacity: isDisabled ? 0.5 : 1 }}
                                        className="Icons"
                                        href="#"
                                        onClick={isDisabled ? undefined : () => handlePdfExport(false)}
                                    >
                                        <Icon icon="mdi:file-pdf-box" width={20} height={20} />
                                    </a>

                                    <a
                                        style={{ ...Icons, pointerEvents: isDisabled ? 'none' : 'auto', opacity: isDisabled ? 0.5 : 1 }}
                                        className="Icons"
                                        href="#"
                                        onClick={isDisabled ? undefined : handleExport}
                                    >
                                        <Icon icon="mdi:file-excel" width={20} height={20} />
                                    </a>

                                    <a
                                        style={{ ...Icons, pointerEvents: isDisabled ? 'none' : 'auto', opacity: isDisabled ? 0.5 : 1 }}
                                        className="Icons"
                                        href="#"
                                        onClick={isDisabled ? undefined : handleClickOpenEmailModal}
                                    >
                                        <Icon icon="mdi:email" width={20} height={20} />
                                    </a>

                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div style={tableContentSec} className='tableContentSec'>
                        <table style={tableContent} className="tableContent">
                            <tbody>
                                <tr>
                                    <th colSpan={5} style={{ ...th, ...center, ...textBlue }}>{physician_name} Royalty on Invoices Paid Between {paid_daterange}</th>
                                    <th colSpan={4} style={{ ...th, ...center, ...textBlue, ...bgOrange }}>TOTAL ROYALTY OWED: ${total_royalty}</th>
                                </tr>
                                <tr>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>INV #</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>INV DATE</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>FACILITY</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>DOCTOR</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>PAID DATE</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>PART # </th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>QTY</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>SALES</th>
                                    <th style={{ ...th, ...textWhite, ...bgBlue }}>ROYALTY</th>

                                </tr>
                                {reports?.length > 0
                                    ? reports.map((report, idx) => (
                                        <tr key={idx}>
                                            <td style={{ ...border, ...bgLight }}>{report.invoiceNumber}</td>
                                            <td style={{ ...border, ...bgLight }}>{report.invoiceDate}</td>
                                            <td style={{ ...border, ...bgLight }}>{report.customer}</td>
                                            <td style={{ ...border, ...bgLight }}>{report.physicianName?.trim() !== '' ? report.physicianName : '\u00A0'}</td>
                                            <td style={{ ...border, ...bgLight }}>{report.invoicePaidDate}</td>
                                            <td style={border}>{report.description}</td>
                                            <td style={border}>{report.qty} ea</td>
                                            <td style={border}>${report.total_price}</td>
                                            <td style={border}>${report.royalty}</td>
                                        </tr>
                                    ))
                                    : (

                                        <tr>
                                            <td colSpan={9} style={{ textAlign: 'center', padding: '16px', fontSize: '14px', color: '#888' }}>
                                                0 Result found.
                                            </td>
                                        </tr>

                                    )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Dialog
                    open={openEmailModal}
                    onClose={handleClickCloseEmailModal}
                    aria-labelledby='customized-dialog-title'
                    sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                >
                    <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                        <Typography variant='h6' component='span' color="white">
                            Email Report
                        </Typography>
                        <CustomCloseButton aria-label='close' onClick={handleClickCloseEmailModal}>
                            <Icon icon='tabler:x' fontSize='1.25rem' />
                        </CustomCloseButton>
                    </DialogTitle>

                    <DialogContent >
                        <Typography variant='h4' component='span' >Sales Commission Summary
                        </Typography>
                        <form>
                            <CustomTextField
                                fullWidth
                                label="To"
                                sx={{ mb: 6, mt: 4 }}
                                name="to"
                                value={formData.to}
                                onChange={handleChange}
                            />
                            <CustomTextField
                                fullWidth
                                label="CC"
                                sx={{ mb: 6 }}
                                name="cc"
                                value={formData.cc}
                                onChange={handleChange}
                            />
                            <CustomTextField
                                fullWidth
                                label="Subject"
                                sx={{ mb: 6 }}
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                            />
                            <CustomTextField
                                fullWidth
                                label="Message Body"
                                multiline
                                rows={4}
                                sx={{ mb: 6 }}
                                name="messageBody"
                                value={formData.messageBody}
                                onChange={handleChange}
                            />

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

royaltyReport.getLayout = page => page;

royaltyReport.authGuard = false;
royaltyReport.guestGuard = false;

export default royaltyReport