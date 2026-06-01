import React, { forwardRef, use, useEffect, useRef, useState } from 'react'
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
import CommissionSummaryPdfContent from './pdfReport';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useRouter } from 'next/router';
import Spinner from 'src/@core/components/spinner';
import CustomTextField from 'src/@core/components/mui/text-field';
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

const CommissionSummary = forwardRef(({ orderPreview, fusionAddress }, ref) => {
    const pdfRef = useRef();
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


    useEffect(() => {
        setLoading(report.loading)
    }, [report.loading])


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };


    useEffect(() => {
        const fetchReport = async () => {
            try {
                setReportLoading(true);

                const jsonFilters = localStorage.getItem('commissionSummaryReportFilters');
                if (!jsonFilters) return;

                const filters = JSON.parse(jsonFilters);

                const res = await report.fetchFilteredSalesCommissionSummaryReportInfo(filters);

                if (res?.messageCode === 200 && res?.messageType === "success") {
                    setResponseData(res.data);
                } else {
                    console.error("Failed to fetch commission summary report", res);
                }
            } catch (err) {
                console.error("Error fetching commission summary report:", err);
            } finally {
                setReportLoading(false);
            }
        };

        if (!responseData) fetchReport();
    }, [responseData]);



    const border = {
        border: '1px solid #ddd',
        padding: '15px 10px',
        minWidth: 75
    };
    const th = {
        padding: '15px 10px', fontSize: '12px',
        minWidth: 75
    };

    const headerbg = {
        background: '#000',
        color: '#fff'

    };

    const verticalAlign = {
        verticalAlign: 'baseline'

    };

    const textOrg = {
        color: ' #fcb63a'
    };

    const heading = {
        fontWeight: 500,
        fontSize: 22,
        textAlign: 'center'
    };

    const headingH4 = {
        fontWeight: 500,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 10
    };

    const headingH5 = {
        fontWeight: 500,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 10
    };


    const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: '0px auto 30px', border: '1px  solid #ddd', textAlign: 'left', fontSize: 12
    };

    const tableContentSec = {
        width: '95%', margin: '0px auto 30px',
    };
    const tableHeader = {
        width: '85%',
        margin: ' 10px auto 30px', paddingBottom: 4

    }

    const p = {
        fontSize: '12px',
        fontWeight: 400,
        margin: 0
    };
    const table = {
        width: '100%',
        maxWidth: '85%',
        margin: 'auto',
    };

    const mainSection = {
        width: '100%', borderCollapse: 'collapse',
    };

    const Icons = { color: 'inherit', marginLeft: '20px' }

    const socialIcons = {
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 0px', textAlign: 'right'
    };

    const reports = responseData?.reports || [];

    const isDisabled = reports.length === 0;


    const rows = reports?.map(report => {
        const quantities = report.products.map(product => product.qty);
        const prices = report.products.map(product => `$${product.unit_price}`);
        const salesItems = report.products.map(product => product.description);

        return {
            soNumber: report.so_num,
            doctor: report.doctor,
            customer: report.customer,
            customerPo: report.customerPo,
            salesPerson: report.salesman,
            salesItems,
            trayNumber: report.tray_number || "-",
            dateCompleted: report.dateCompleted,
            status: "",
            quantities,
            prices,
            totalPrice: `$${report.subtotal.toFixed(2)}`,
            distPercent: report.dist,
            repPercent: report.rep,
        };
    });

    const grandTotal = `$${responseData?.grand_total_subtotal}`;
    const grandTotalDist = `$${responseData?.grand_total_dist}`;
    const grandTotalRep = `$${responseData?.grand_total_rep}`;


    const parseAmount = (value) => {
        if (!value) return 0;
        return parseFloat(value.toString().replace(/,/g, ''));
    };

    const handleExport = (e) => {
        e.preventDefault();

        const reports = responseData?.reports || [];
        const csvRows = [];

        const showDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3;
        const showRep = responseData?.total_rep_status === 'Yes';

        const csvSafe = (text) => {
            if (text == null) return '';
            const str = text.toString();
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const headerRow = [
            'SO #',
            'Doctor',
            'Customer',
            'Customer PO',
            'Sales',
            'Tray Number',
            'Date Completed',
            'Quantity',
            'Total Price',
        ];

        if (showDist) headerRow.push('Dist % 1');
        if (showRep) headerRow.push('Rep % 1');

        csvRows.push(headerRow);

        csvRows.push([]);

        reports.forEach(report => {
            const {
                so_num,
                doctor,
                customer,
                customerPo,
                salesman,
                tray_number,
                dateCompleted,
                products = [],
                subtotal,
                dist,
                rep,
            } = report;

            const row = [
                csvSafe(so_num),
                csvSafe(doctor),
                csvSafe(customer),
                csvSafe(customerPo),
                csvSafe(salesman),
                csvSafe(tray_number),
                csvSafe(dateCompleted),
                'FulFilled',
                `$${parseFloat(subtotal || 0).toFixed(2)}`
            ];

            if (showDist) row.push(`$${parseFloat(dist || 0).toFixed(2)}`);
            if (showRep) row.push(`$${parseFloat(rep || 0).toFixed(2)}`);

            csvRows.push(row);
            csvRows.push([]);

            products.forEach(product => {
                const productRow = [
                    '', '', '', '',
                    csvSafe(product.description),
                    '', '',
                    `${product.qty} - ea`,
                    csvSafe(`$${parseFloat(product.unit_price || 0).toFixed(2)}`)
                ];

                if (showDist) productRow.push('');
                if (showRep) productRow.push(csvSafe(`$${parseFloat(product.item_rep_price || 0).toFixed(2)}`));

                csvRows.push(productRow);
                csvRows.push([]);
            });
        });
        csvRows.push([]);

        const grandTotalRow = [
            'Grand Total:', '', '', '', '', '', '', '',
            `$${parseAmount(responseData?.grand_total_subtotal).toFixed(2)}`
        ];

        if (showDist) {
            grandTotalRow.push(
                `$${parseAmount(responseData?.grand_total_dist).toFixed(2)}`
            );
        }

        if (showRep) {
            grandTotalRow.push(
                `$${parseAmount(responseData?.grand_total_rep).toFixed(2)}`
            );
        }

        csvRows.push(grandTotalRow);

        const commissionTotalRow = [
            'Commission Total:', '', '', '', '', '', '', '',
            showDist
                ? `$${parseAmount(responseData?.grand_total_dist).toFixed(2)}`
                : showRep
                    ? `$${parseAmount(responseData?.grand_total_rep).toFixed(2)}`
                    : ''
        ];

        if (showDist) commissionTotalRow.push('');
        if (showRep) commissionTotalRow.push('');

        csvRows.push(commissionTotalRow);


        const csvContent = csvRows.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'SalesCommissionReport.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        try {
            const headerColor = '#000000';
            const textColor = '#fcb63a';

            const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3;
            const isTotalRepStatus = responseData?.total_rep_status === 'Yes';

            const headers = [
                { text: 'SO#', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'CUSTOMER', style: 'tableHeader' },
                { text: 'CUST. PO', style: 'tableHeader' },
                { text: 'SALES', style: 'tableHeader' },
                { text: 'TRAY NO.', style: 'tableHeader' },
                { text: 'DATE COMPLETED', style: 'tableHeader' },
                { text: 'QUANTITY', style: 'tableHeader' },
                { text: 'TOTAL PRICE', style: 'tableHeader' }
            ];

            if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
            if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

            const tableBody = [headers];

            for (const report of responseData.reports) {
                const salesItems = report.products.map(p => p.description || '-').join('\n');
                // const quantities = report.products.map(p => `${p.qty ?? '-'} ea`).join('\n');
                const quantities = {
                    stack: [
                        { text: 'Fulfilled', style: 'tableCell' },
                        ...report.products.map(p => ({
                            text: `${p.qty ?? '-'} ea`,
                            style: 'tableSubCell'
                        }))
                    ]
                };


                const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

                const row = [
                    { text: report.so_num || '-', style: 'tableCell' },
                    { text: report.doctor || '-', style: 'tableCell' },
                    { text: report.customer || '-', style: 'tableCell' },
                    { text: report.customerPo || '-', style: 'tableCell' },
                    // { text: `${report.salesman || '-'}\n${salesItems}`, style: 'tableCell' },
                    {
                        stack: [
                            { text: report.salesman || '-', style: 'tableCell' },
                            ...(report.products?.length > 0
                                ? report.products.map(p => ({
                                    text: p.description || '-',
                                    style: 'tableSubCell'
                                }))
                                : [{ text: '-', style: 'tableSubCell' }]
                            )
                        ]
                    },

                    { text: report.tray_number || '-', style: 'tableCell' },
                    { text: report.dateCompleted || '-', style: 'tableCell' },
                    { ...quantities },
                    // { text: `$${report.subtotal?.toFixed(2) || '0.00'}\n${prices}`, style: 'tableCell' }
                    {
                        stack: [
                            { text: `$${report.subtotal?.toFixed(2) || '0.00'}`, style: 'tablePriceCell' },
                            ...(report.products?.length > 0
                                ? report.products.map(p => ({
                                    text: `$${p.unit_price ?? '0.00'}`,
                                    style: 'tableSubCell'
                                }))
                                : [{ text: '-', style: 'tableSubCell' }]
                            )
                        ]
                    },

                ];

                if (isDist) {
                    row.push({ text: `${report.dist}`, style: 'distReptableCell' });
                }

                if (isTotalRepStatus) {
                    row.push({ text: `${report.rep}`, style: 'distReptableCell' });
                }

                tableBody.push(row);
            }

            const totalPriceIndex = headers.findIndex(h => h.text === 'TOTAL PRICE');
            const distIndex = headers.findIndex(h => h.text === 'DIST % 1');
            const repIndex = headers.findIndex(h => h.text === 'REP % 1');

            const grandTotalRow = Array(headers.length).fill({ text: '', style: 'tableFooter' });
            grandTotalRow[0] = {
                text: 'Grand Total:',
                style: 'tableFooter',
                alignment: 'left'
            };
            grandTotalRow[totalPriceIndex] = {
                text: `${grandTotal || '0.00'}`,
                style: 'tableFooterContent',
                // alignment: 'right'
            };

            const commissionTotalRow = Array(headers.length).fill({ text: '', style: 'tableFooter' });
            commissionTotalRow[0] = {
                text: 'Commission Total:',
                style: 'tableFooter',
                alignment: 'left'
            };

            if (isDist && distIndex !== -1) {
                commissionTotalRow[distIndex] = {
                    text: `${grandTotalDist || '0.00'}`,
                    style: 'tableFooterContent',
                    // alignment: 'right'
                };
            }

            if (isTotalRepStatus && repIndex !== -1) {
                commissionTotalRow[repIndex] = {
                    text: `${grandTotalRep || '0.00'}`,
                    style: 'tableFooterContent',
                    // alignment: 'right'
                };
            }


            tableBody.push(grandTotalRow);
            tableBody.push(commissionTotalRow);

            const colCount = headers.length;

            const widths = [
                'auto',
                55,
                70,
                50,
                100,
                45,
                60,
                50,
                65,
                ...(isDist ? [55] : []),
                ...(isTotalRepStatus ? [55] : [])
            ];
            setTimeout(() => {
                const docDefinition = {
                    pageSize: 'A4',
                    pageOrientation: 'landscape',
                    pageMargins: [40, 40, 40, 30],
                    content: [
                        { text: 'Fusion Orthopedics', style: 'header' },
                        { text: 'Sales Commission Summary', style: 'subheader' },
                        {
                            text: responseData?.daterange || '',
                            style: 'daterange'
                        },
                        {
                            style: 'tableStyle',
                            table: {
                                headerRows: 0,
                                widths,
                                body: tableBody
                            },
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
                        header: {
                            fontSize: 24,
                            bold: true,
                            alignment: 'center',
                            margin: [0, 0, 0, 10]
                        },
                        subheader: {
                            fontSize: 18,
                            alignment: 'center',
                            margin: [0, 0, 0, 5]
                        },
                        daterange: {
                            fontSize: 12,
                            alignment: 'center',
                            margin: [0, 0, 0, 15]
                        },
                        tableHeader: {
                            fontSize: 10,
                            bold: true,
                            color: '#ffffff',
                            fillColor: '#000000',
                            alignment: 'center'
                        },
                        tableFooter: {
                            fontSize: 10,
                            bold: true,
                            color: textColor,
                            alignment: 'right'
                        },
                        tableFooterContent: {
                            fontSize: 9,
                            bold: true,
                            color: textColor,
                            // alignment: 'right'
                        },
                        tablePriceCell: {
                            fontSize: 9,
                            color: textColor,
                            marginBottom: 5
                        },
                        tableCell: {
                            fontSize: 9,
                            color: textColor
                        },
                        distReptableCell: {
                            fontSize: 9,
                        },
                        tableStyle: {
                            margin: [0, 10, 0, 0]
                        },
                        tableSubCell: {
                            fontSize: 8,
                            // color: textColor,
                            margin: [0, 2, 0, 0]
                        }

                    },
                    defaultStyle: {
                        wordBreak: 'break-word'
                    }
                };
                const randomId = Math.floor(100000 + Math.random() * 900000);

                pdfMake.createPdf(docDefinition).getBlob((blob) => {
                    const blobUrl = URL.createObjectURL(blob);
                    const file = new File([blob], `commission-summary-${randomId}.pdf`, { type: 'application/pdf' });
                    setPdfFile(file);
                    if (isTriggeredFromEmail) {
                        setOpenEmailModal(true);
                    } else {
                        window.open(blobUrl, '_blank');
                    }
                    setPdfLoading(false);
                });
            }, 0);
        } catch (error) {
            console.error('PDF Export Failed:', error);
            setPdfLoading(false);
        }
    };

    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = async () => {
        handlePdfExport(true)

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
            {/* {(pdfLoading || reportLoading) && <Spinner />} */}
            {/* <div
                // ref={scrollContainerRef}
                style={{ maxHeight: '95vh', overflowY: 'auto' }}
                onScroll={handleScroll}
            > */}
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
                    <table style={tableHeader} className="tableHeader">
                        <tbody>
                            <tr>
                                <td >
                                    <h1 style={heading}>Fusion Orthopedics</h1>
                                    <h4 style={headingH4}>Sales Commission Summary</h4>
                                    <h5 style={headingH5}>{responseData?.daterange}</h5>
                                </td>
                            </tr>
                        </tbody>
                    </table>


                    <div style={tableContentSec} className="tableContentSec">
                        {reportLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                <Spinner />
                            </Box>
                        ) : rows?.length > 0 ? (
                            <table style={tableContent} className="tableContent">
                                <thead style={headerbg}>
                                    <tr>
                                        <th style={th}>SO#</th>
                                        <th style={th}>DOCTOR</th>
                                        <th style={th}>CUSTOMER</th>
                                        <th style={th}>CUSTOMER PO</th>
                                        <th style={th}>SALES</th>
                                        <th style={th}>TRAY NUMBER</th>
                                        <th style={th}>DATE COMPLETED</th>
                                        <th style={th}>QUANTITY</th>
                                        <th style={th}>TOTAL PRICE</th>
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3 && (
                                            <th style={th}>DIST % 1</th>
                                        )}
                                        {responseData?.total_rep_status === 'Yes' && (
                                            <th style={th}>REP % 1</th>
                                        )}
                                    </tr>
                                </thead>

                                <tbody>
                                    {rows?.map((row, idx) => (
                                        <tr key={idx}>
                                            <td style={border}><p style={textOrg}>{row.soNumber}</p></td>
                                            <td style={border}><p style={textOrg}>{row.doctor}</p></td>
                                            <td style={border}><p style={textOrg}>{row.customer}</p></td>
                                            <td style={border}><p style={textOrg}>{row.customerPo}</p></td>

                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>{row.salesPerson}</p>
                                                {responseData?.hide_line_items === 'No' &&
                                                    row.salesItems.map((item, i) => (
                                                        <p key={i}>{item}</p>
                                                    ))
                                                }
                                            </td>

                                            <td style={border}><p style={textOrg}>{row.trayNumber}</p></td>
                                            <td style={border}><p style={textOrg}>{row.dateCompleted}</p></td>

                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>Fulfilled</p>
                                                {row.quantities.map((qty, i) => (
                                                    <p key={i}>{qty} ea</p>
                                                ))}
                                            </td>

                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>{row.totalPrice}</p>
                                                {row.prices.map((price, i) => (
                                                    <p key={i}>{price}</p>
                                                ))}
                                            </td>

                                            {responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3 && (
                                                <td style={border}><p>{row.distPercent}</p></td>
                                            )}

                                            {responseData?.total_rep_status === 'Yes' && (
                                                <td style={border}><p>{row.repPercent}</p></td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr>
                                        <td colSpan={8} style={border}><p style={textOrg}><b>Grand Total:</b></p></td>
                                        <td style={border}><p style={textOrg}><b>{grandTotal}</b></p></td>
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3 && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalDist}</b></p></td>
                                        )}
                                        {responseData?.total_rep_status === 'Yes' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalRep}</b></p></td>
                                        )}

                                    </tr>
                                    <tr>
                                        <td colSpan={9} style={border}><p style={textOrg}><b>Commission Total:</b></p></td>
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role_id !== 3 && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalDist}</b></p></td>
                                        )}
                                        {responseData?.total_rep_status === 'Yes' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalRep}</b></p></td>
                                        )}

                                    </tr>
                                </tfoot>
                            </table>
                        ) : (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                <h4>No order available.</h4>
                            </Box>
                        )}
                    </div>


                </Card >

                {responseData && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-9999px',
                            left: '-9999px',
                        }}
                        ref={pdfRef}
                    >
                        <CommissionSummaryPdfContent responseData={responseData} />
                    </Box>
                )}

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

                </Dialog >

                {/* </div > */}
            </div >
        </>

    )
})

CommissionSummary.getLayout = page => page;

CommissionSummary.authGuard = false;
CommissionSummary.guestGuard = false;

export default CommissionSummary