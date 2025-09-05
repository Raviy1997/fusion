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
import OrderSummaryPdfContent from './pdf';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Spinner from 'src/@core/components/spinner';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { useSalesReports } from 'src/hooks/reports/sales/useSales';
import { useSpinner } from 'src/context/SpinnerContext';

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


const OrderSummary = forwardRef(({ orderPreview, fusionAddress }, ref) => {
    const pdfRef = useRef();
    const pageRefs = useRef([]);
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
        if (!responseData) {
            const jsondata = localStorage.getItem('orderSummaryReportData');

            if (jsondata) {
                try {
                    const parsedData = JSON.parse(jsondata);
                    setResponseData(parsedData);
                } catch (err) {
                    console.error('Invalid JSON in localStorage:', err);
                }
            }
        }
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

    useEffect(() => {
        const timeout = setTimeout(() => {
            setReportLoading(false)
        }, 100)

        return () => clearTimeout(timeout)
    }, [reports])

    const rows = responseData?.reports?.map(report => {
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
            dateCompleted: report.applied_date,
            status: "",
            quantities,
            prices,
            totalPrice: `$${report.subtotal.toFixed(2)}`,
        };
    });

    const grandTotal = `$${responseData?.grand_total_subtotal}`;

    // const handlePdfExport = async (e) => {

    //     setPdfLoading(true);
    //     try {
    //         const input = pdfRef.current;
    //         if (!input) return;

    //         const canvas = await html2canvas(input, { scale: 2 });
    //         const imgData = canvas.toDataURL("image/png");

    //         const pdf = new jsPDF("p", "mm", "a4");
    //         const pdfWidth = pdf.internal.pageSize.getWidth();
    //         const pdfHeight = pdf.internal.pageSize.getHeight();

    //         const imgProps = pdf.getImageProperties(imgData);
    //         const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    //         let heightLeft = imgHeight;
    //         let position = 0;

    //         var options = {
    //             applyImageFit: true
    //         }
    //         pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight, options);
    //         heightLeft -= pdfHeight;

    //         while (heightLeft > 0) {
    //             position -= pdfHeight;
    //             pdf.addPage();
    //             pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    //             heightLeft -= pdfHeight;
    //         }

    //         const pdfBlob = pdf.output("blob");
    //         const blobUrl = URL.createObjectURL(pdfBlob);
    //         window.open(blobUrl, "_blank");

    //     } catch (error) {
    //         console.error("Error generating PDF:", error);
    //     } finally {
    //         setPdfLoading(false);
    //     }


    // };


    // useEffect(() => {
    //     rowRefs.current = rowRefs.current.slice(0, responseData?.reports?.length);
    // }, [responseData]);


    // const ITEMS_PER_PAGE = 20;

    // const paginatedReports = [];
    // for (let i = 0; i < responseData?.reports?.length; i += ITEMS_PER_PAGE) {
    //     paginatedReports.push(responseData.reports.slice(i, i + ITEMS_PER_PAGE));
    // }

    const rowRefs = useRef([]);
    const hiddenContainerRef = useRef(null);

    // Chunk reports into pages
    const itemsPerPage = 2;
    const pages = [];
    for (let i = 0; i < responseData?.reports?.length; i += itemsPerPage) {
        pages.push(responseData?.reports?.slice(i, i + itemsPerPage));
    }

    // Clear and set refs
    pageRefs.current = [];

    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     setTimeout(async () => {
    //         try {
    //             const pdf = new jsPDF('p', 'px', 'a4');
    //             const pdfWidth = pdf.internal.pageSize.getWidth();

    //             for (let i = 0; i < pageRefs.current.length; i++) {
    //                 const pageElement = pageRefs.current[i];
    //                 if (!pageElement) continue;

    //                 const canvas = await html2canvas(pageElement, {
    //                     scale: 2,
    //                     useCORS: true,
    //                 });

    //                 const imgData = canvas.toDataURL('image/png');
    //                 const imgProps = pdf.getImageProperties(imgData);
    //                 const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    //                 if (i !== 0) pdf.addPage();
    //                 pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
    //             }

    //             const blobUrl = URL.createObjectURL(pdf.output('blob'));
    //             window.open(blobUrl, '_blank');
    //         } catch (error) {
    //             console.error('PDF generation failed', error);
    //         } finally {
    //             setPdfLoading(false);
    //         }
    //     }, 500); // Delay ensures hidden pages are mounted
    // };






    // const handlePdfExport = () => {
    //     const reports = responseData?.reports || [];
    //     const showCustomerPo = responseData?.customerPo === 'Yes';
    //     const dateColumnLabel = responseData?.date_applied_to === 'dateCompleted'
    //         ? 'DATE COMPLETED'
    //         : responseData?.date_applied_to === 'dateCreated'
    //             ? 'Date Created'
    //             : 'Date of Surgery';

    //     const headerRow = [
    //         { text: 'SO#', style: 'tableHeader' },
    //         { text: 'DOCTOR', style: 'tableHeader' },
    //         { text: 'CUSTOMER', style: 'tableHeader' },
    //         ...(showCustomerPo ? [{ text: 'CUSTOMER PO', style: 'tableHeader' }] : []),
    //         { text: 'SALES', style: 'tableHeader' },
    //         { text: 'TRAY NUMBER', style: 'tableHeader' },
    //         { text: dateColumnLabel, style: 'tableHeader' },
    //         { text: 'QUANTITY', style: 'tableHeader' },
    //         { text: 'TOTAL PRICE', style: 'tableHeader' },
    //     ];

    //     const body = [
    //         headerRow,
    //         ...reports.map(report => {
    //             const salesItems = report.products.map(p => p.description).join('\n');
    //             const quantities = report.products.map(p => p.qty).join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num, color: '#fcb63a' },
    //                 { text: report.doctor, color: '#fcb63a' },
    //                 { text: report.customer, color: '#fcb63a' },
    //                 ...(showCustomerPo ? [{ text: report.customerPo, color: '#fcb63a' }] : []),
    //                 { text: `${report.salesman}\n${salesItems}`, color: '#fcb63a' },
    //                 { text: report.tray_number || '-', color: '#fcb63a' },
    //                 { text: report.applied_date, color: '#fcb63a' },
    //                 { text: `${report.status}\n${quantities}`, color: '#fcb63a' },
    //                 { text: `$${report.subtotal.toFixed(2)}\n${prices}`, color: '#fcb63a' },
    //             ];

    //             return row;
    //         }),
    //         [
    //             {
    //                 text: 'Grand Total:',
    //                 colSpan: showCustomerPo ? 8 : 7,
    //                 alignment: 'right',
    //                 bold: true,
    //                 color: '#fcb63a'
    //             },
    //             ...new Array(showCustomerPo ? 7 : 6).fill({}),
    //             { text: `$${responseData?.grand_total_subtotal}`, bold: true, color: '#fcb63a' }
    //         ]
    //     ];

    //     const docDefinition = {
    //         content: [
    //             { text: 'Fusion Orthopedics', style: 'header' },
    //             { text: 'Sales Commission Summary', style: 'subHeader' },
    //             { text: responseData?.daterange || '', style: 'dateRange' },
    //             {
    //                 style: 'tableStyle',
    //                 table: {
    //                     headerRows: 1,
    //                     widths: [
    //                         50,   // SO#
    //                         60,   // Doctor
    //                         70,   // Customer
    //                         ...(showCustomerPo ? [70] : []), // Customer PO
    //                         110,  // Sales + Sales Items
    //                         60,   // Tray Number
    //                         65,   // Date Completed
    //                         60,   // Quantity
    //                         65    // Total Price
    //                     ],
    //                     body
    //                 },
    //                 layout: {
    //                     hLineColor: () => '#ddd',
    //                     vLineColor: () => '#ddd',
    //                     hLineWidth: () => 0.5,
    //                     vLineWidth: () => 0.5
    //                 }
    //             }
    //         ],

    //         styles: {
    //             header: {
    //                 fontSize: 24,
    //                 bold: true,
    //                 alignment: 'center',
    //                 margin: [0, 10]
    //             },
    //             subHeader: {
    //                 fontSize: 18,
    //                 alignment: 'center',
    //                 margin: [0, 5]
    //             },
    //             dateRange: {
    //                 fontSize: 14,
    //                 alignment: 'center',
    //                 margin: [0, 0, 0, 15]
    //             },
    //             tableHeader: {
    //                 bold: true,
    //                 fontSize: 12,
    //                 fillColor: '#000',
    //                 color: '#fff',
    //                 alignment: 'left',
    //                 margin: [0, 4]
    //             },
    //             tableStyle: {
    //                 margin: [0, 0, 0, 0]
    //             }
    //         },
    //         defaultStyle: {
    //             fontSize: 10
    //         },
    //         pageSize: 'A4',
    //         pageMargins: [20, 40, 20, 40]
    //     };

    //     pdfMake.createPdf(docDefinition).download('sales-summary.pdf');
    // };




    // const handlePdfExport = () => {
    //     try {
    //         // Validate data
    //         if (!responseData || !responseData.reports || responseData.reports.length === 0) {
    //             alert("No data available to export.");
    //             return;
    //         }

    //         // Custom colors & styles
    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         // Create rows from responseData
    //         const tableBody = [];

    //         // Header row
    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             ...(responseData?.customerPo === 'Yes' ? [{ text: 'CUSTOMER PO', style: 'tableHeader' }] : []),
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NUMBER', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' },
    //         ];
    //         tableBody.push(headers);

    //         // Rows
    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description).join('\n');
    //             const quantities = report.products.map(p => p.qty ?? '-').join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num || '', color: textColor },
    //                 { text: report.doctor || '', color: textColor },
    //                 { text: report.customer || '', color: textColor },
    //                 ...(responseData?.customerPo === 'Yes' ? [{ text: report.customerPo || '', color: textColor }] : []),
    //                 { text: `${report.salesman}\n${salesItems}`, color: textColor },
    //                 { text: report.tray_number || '-', color: textColor },
    //                 { text: report.applied_date || '-', color: textColor },
    //                 { text: quantities, color: textColor },
    //                 { text: `$${report.subtotal.toFixed(2)}\n${prices}`, color: textColor }
    //             ];
    //             tableBody.push(row);
    //         }

    //         // Document definition
    //         const docDefinition = {
    //             content: [
    //                 {
    //                     text: 'Fusion Orthopedics',
    //                     style: 'header'
    //                 },
    //                 {
    //                     text: 'Sales Commission Summary',
    //                     style: 'subheader'
    //                 },
    //                 {
    //                     text: responseData?.daterange || '',
    //                     style: 'daterange'
    //                 },
    //                 {
    //                     table: {
    //                         headerRows: 1,
    //                         widths: ['auto', 'auto', 'auto', ...(responseData?.customerPo === 'Yes' ? ['auto'] : []), 'auto', 'auto', 'auto', 'auto', 'auto'],
    //                         body: tableBody
    //                     },
    //                     layout: {
    //                         fillColor: function (rowIndex) {
    //                             return rowIndex === 0 ? headerColor : null;
    //                         },
    //                         hLineWidth: () => 0.5,
    //                         vLineWidth: () => 0.5,
    //                         hLineColor: () => '#ccc',
    //                         vLineColor: () => '#ccc'
    //                     }
    //                 },
    //                 {
    //                     text: `Grand Total: $${responseData?.grand_total_subtotal || '0.00'}`,
    //                     style: 'total'
    //                 }
    //             ],
    //             styles: {
    //                 header: {
    //                     fontSize: 20,
    //                     bold: true,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 10]
    //                 },
    //                 subheader: {
    //                     fontSize: 16,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 5]
    //                 },
    //                 daterange: {
    //                     fontSize: 12,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 15]
    //                 },
    //                 tableHeader: {
    //                     bold: true,
    //                     color: '#fff',
    //                     fillColor: '#000',
    //                     fontSize: 10,
    //                     alignment: 'center'
    //                 },
    //                 total: {
    //                     bold: true,
    //                     fontSize: 14,
    //                     margin: [0, 20, 0, 0]
    //                 }
    //             },
    //             pageOrientation: 'landscape',
    //             pageMargins: [30, 40, 30, 30]
    //         };

    //         // Generate and download
    //         pdfMake.createPdf(docDefinition).download('order-summary.pdf');
    //         // or use `.open()` to view in new tab
    //         // pdfMake.createPdf(docDefinition).open();

    //     } catch (error) {
    //         console.error("PDF Export Failed:", error);
    //         alert("Failed to generate PDF. See console for details.");
    //     }
    // };









    // const handlePdfExport = () => {
    //     // if (!responseData || !responseData.reports || responseData.reports.length === 0) {
    //     //     alert("No data available to export.");
    //     //     return;
    //     // }

    //     setPdfLoading(true);

    //     try {

    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isCustomerPoEnabled = responseData?.customerPo === 'Yes';

    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             ...(isCustomerPoEnabled ? [{ text: 'CUSTOMER PO', style: 'tableHeader' }] : []),
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NUMBER', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' },
    //         ];

    //         const tableBody = [headers];

    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description || '-').join('\n');
    //             const quantities = report.products.map(p => p.qty ?? '-').join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num || '-', color: textColor },
    //                 { text: report.doctor || '-', color: textColor },
    //                 { text: report.customer || '-', color: textColor },
    //                 ...(isCustomerPoEnabled ? [{ text: report.customerPo || '-', color: textColor }] : []),
    //                 { text: `${report.salesman || '-'}\n${salesItems}`, color: textColor },
    //                 { text: report.tray_number || '-', color: textColor },
    //                 { text: report.applied_date || '-', color: textColor },
    //                 { text: quantities, color: textColor },
    //                 { text: `$${report.subtotal.toFixed(2)}\n${prices}`, color: textColor }
    //             ];

    //             tableBody.push(row);
    //         }

    //         const colCount = isCustomerPoEnabled ? 8 : 7;

    //         tableBody.push([
    //             {
    //                 text: 'Grand Total:',
    //                 colSpan: colCount,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //                 border: [true, true, false, true]
    //             },
    //             ...Array(colCount - 1).fill(''),
    //             {
    //                 text: `$${responseData?.grand_total_subtotal || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [false, true, true, true]
    //             }
    //         ]);

    //         setTimeout(() => {
    //             const docDefinition = {
    //                 pageSize: 'A4',
    //                 pageOrientation: 'landscape',
    //                 pageMargins: [30, 40, 30, 30],
    //                 content: [
    //                     { text: 'Fusion Orthopedics', style: 'header' },
    //                     { text: 'Sales Commission Summary', style: 'subheader' },
    //                     { text: responseData?.daterange || '', style: 'daterange' },
    //                     {
    //                         style: 'tableStyle',
    //                         table: {
    //                             headerRows: 0,
    //                             widths: ['auto', 'auto', 'auto', ...(isCustomerPoEnabled ? ['auto'] : []), '*', 'auto', 'auto', 'auto', 'auto'],
    //                             body: tableBody
    //                         },
    //                         layout: {
    //                             fillColor: (rowIndex) => rowIndex === 0 ? headerColor : null,
    //                             hLineColor: () => '#ccc',
    //                             vLineColor: () => '#ccc',
    //                             hLineWidth: () => 0.5,
    //                             vLineWidth: () => 0.5,
    //                             paddingLeft: () => 5,
    //                             paddingRight: () => 5,
    //                             paddingTop: () => 4,
    //                             paddingBottom: () => 4
    //                         }
    //                     }
    //                 ],
    //                 styles: {
    //                     header: {
    //                         fontSize: 24,
    //                         bold: true,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 10]
    //                     },
    //                     subheader: {
    //                         fontSize: 18,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 5]
    //                     },
    //                     daterange: {
    //                         fontSize: 12,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 15]
    //                     },
    //                     tableHeader: {
    //                         fontSize: 10,
    //                         bold: true,
    //                         color: '#ffffff',
    //                         fillColor: '#000000',
    //                         alignment: 'center'
    //                     },
    //                     tableFooter: {
    //                         fontSize: 12,
    //                         bold: true,
    //                         color: textColor
    //                     },
    //                     tableStyle: {
    //                         margin: [0, 10, 0, 0]
    //                     }
    //                 }
    //             };

    //             // for download
    //             // pdfMake.createPdf(docDefinition).download('order-summary.pdf');

    //             // pdfMake.createPdf(docDefinition).open();

    //             pdfMake.createPdf(docDefinition).getBlob((blob) => {
    //                 const blobUrl = URL.createObjectURL(blob);
    //                 window.open(blobUrl, '_blank');
    //                 setPdfLoading(false);
    //             });

    //         }, 0);
    //     } catch (error) {
    //         console.error("PDF Export Failed:", error);
    //         // alert("Failed to generate PDF. See console for details.");
    //         setPdfLoading(false);
    //     }
    // };


    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        try {
            const headerColor = '#000000';
            const textColor = '#fcb63a';

            // const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
            // const isTotalRepStatus = responseData?.total_rep_status === 'Yes';
            const showCustomerPo = responseData?.customerPo === 'Yes'

            const headers = [
                { text: 'SO#', style: 'tableHeader' },
                { text: 'DOCTOR', style: 'tableHeader' },
                { text: 'CUSTOMER', style: 'tableHeader' },
                // { text: 'CUST. PO', style: 'tableHeader' },
                ...(showCustomerPo ? [{ text: 'CUST. PO', style: 'tableHeader' }] : []),
                { text: 'SALES', style: 'tableHeader' },
                { text: 'TRAY NO.', style: 'tableHeader' },
                { text: 'DATE COMPLETED', style: 'tableHeader' },
                { text: 'QUANTITY', style: 'tableHeader' },
                { text: 'TOTAL PRICE', style: 'tableHeader' }
            ];

            // if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
            // if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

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
                    // { text: report.customerPo || '-', style: 'tableCell' },
                    ...(showCustomerPo ? [{ text: report.customerPo || '-', style: 'tableCell' }] : []),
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
                    { text: report.applied_date || '-', style: 'tableCell' },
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

                // if (isDist) {
                //     row.push({ text: `${report.dist}`, style: 'distReptableCell' });
                // }

                // if (isTotalRepStatus) {
                //     row.push({ text: `${report.rep}`, style: 'distReptableCell' });
                // }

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

            // const commissionTotalRow = Array(headers.length).fill({ text: '', style: 'tableFooter' });
            // commissionTotalRow[0] = {
            //     text: 'Commission Total:',
            //     style: 'tableFooter',
            //     alignment: 'left'
            // };

            // if (isDist && distIndex !== -1) {
            //     commissionTotalRow[distIndex] = {
            //         text: `${grandTotalDist || '0.00'}`,
            //         style: 'tableFooterContent',
            //         // alignment: 'right'
            //     };
            // }

            // if (isTotalRepStatus && repIndex !== -1) {
            //     commissionTotalRow[repIndex] = {
            //         text: `${grandTotalRep || '0.00'}`,
            //         style: 'tableFooterContent',
            //         // alignment: 'right'
            //     };
            // }


            tableBody.push(grandTotalRow);
            // tableBody.push(commissionTotalRow);

            const colCount = headers.length;

            const widths = [
                'auto',
                65,
                100,
                ...(showCustomerPo ? [50] : []),
                // 50,
                150,
                50,
                100,
                50,
                65,
                // ...(isDist ? [55] : []),
                // ...(isTotalRepStatus ? [55] : [])
            ];
            setTimeout(() => {
                const docDefinition = {
                    pageSize: 'A4',
                    pageOrientation: 'landscape',
                    pageMargins: [40, 40, 40, 30],
                    content: [
                        { text: 'Fusion Orthopedics', style: 'header' },
                        { text: 'Sales Order Summary', style: 'subheader' },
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
                    const file = new File([blob], `order-summary-${randomId}.pdf`, { type: 'application/pdf' });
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

    // const handlePdfExport = async () => {
    //     setPdfLoading(true);

    //     try {
    //         const input = pdfRef.current;
    //         if (!input) return;

    //         const pdf = new jsPDF("p", "mm", "a4");
    //         const pdfWidth = pdf.internal.pageSize.getWidth();
    //         const pdfHeight = pdf.internal.pageSize.getHeight();

    //         const pageHeightPx = 1122;
    //         const buffer = 30;
    //         const scale = 2;

    //         const totalHeight = input.scrollHeight;
    //         let position = 0;
    //         let pageIndex = 0;

    //         while (position < totalHeight) {
    //             const canvas = await html2canvas(input, {
    //                 scale: scale,
    //                 y: position,
    //                 height: pageHeightPx,
    //                 windowHeight: pageHeightPx,
    //                 scrollY: -window.scrollY,
    //             });

    //             const imgData = canvas.toDataURL("image/png");
    //             const imgProps = pdf.getImageProperties(imgData);
    //             const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    //             if (pageIndex !== 0) pdf.addPage();
    //             pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, imgHeight);
    //             position += pageHeightPx + buffer;
    //             pageIndex++;
    //         }

    //         const pdfBlob = pdf.output("blob");
    //         const blobUrl = URL.createObjectURL(pdfBlob);
    //         window.open(blobUrl, "_blank");

    //     } catch (error) {
    //         console.error("Error generating PDF:", error);
    //     } finally {
    //         setPdfLoading(false);
    //     }
    // };


    const handleExport = (e) => {
        e.preventDefault();

        const reports = responseData?.reports || [];
        const csvRows = [];

        const showDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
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
                applied_date,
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
                csvSafe(applied_date),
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

                    {/* <div style={tableContentSec} className='tableContentSec'>
                    <table style={tableContent} className="tableContent">
                        <thead style={headerbg}>
                            <tr>
                                <th style={th}>SO#</th>
                                <th style={th}>DOCTOR</th>
                                <th style={th}>CUSTOMER</th>
                                <th style={th}>CUSTOMER PO </th>
                                <th style={th}>SALES</th>
                                <th style={th}>TRAY NUMBER</th>
                                <th style={th}>DATE COMPLETED</th>
                                <th style={th}>QUANTITY</th>
                                <th style={th}>TOTAL PRICE</th>
                                {responseData?.data?.total_dist_status == 'Yes' && responseData?.data?.my_role != 'Sales Rep' && (
                                    <th>DIST % 1</th>
                                )}

                                {responseData?.data?.total_rep_status == 'Yes' && (
                                    <th>Rep % 1</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={border}><p style={textOrg}>P-15828 </p></td>
                                <td style={border}><p style={textOrg}>PAUL GOODMAN</p></td>
                                <td style={border}><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                <td style={border}><p style={textOrg}>42425-Fusion-24609 </p></td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Joe Long </p>
                                    <p>CD-FT-3025 - Driver Torx FT 2.5mm </p>
                                    <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p>
                                    <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p>
                                    <p>CD-FT-3035 - Driver Torx FT 3.5mm</p>
                                    <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p>
                                    <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p>
                                    <p>CD-FX-0011 - K-wire 1.1mm</p>

                                </td>
                                <td style={border}><p style={textOrg}>FT-35-48 </p></td>
                                <td style={border}><p style={textOrg}>2025-05-01 </p></td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Fulfilled </p>
                                    <p>1 ea</p>
                                    <p>1 ea </p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>

                                </td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>$$1,160.00</p>
                                    <p>$150.00</p>
                                    <p>$250.00</p>
                                    <p>$30.00</p>
                                    <p>$150.00</p>
                                    <p>$150.00 </p>
                                    <p>$250.00</p>
                                    <p> $150.00</p>
                                    <p>$30.00</p>

                                </td>
                            </tr>
                            <tr>
                                <td style={border}><p style={textOrg}>P-15828 </p></td>
                                <td style={border}><p style={textOrg}>PAUL GOODMAN</p></td>
                                <td style={border}><p style={textOrg}>Ravine Way Surgery Center</p></td>
                                <td style={border}><p style={textOrg}>42425-Fusion-24609 </p></td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Joe Long </p>
                                    <p>CD-FT-3025 - Driver Torx FT 2.5mm </p>
                                    <p> FX-FT-3530 - Fully Threaded Compression Screw FT 3.5mm x 30mm</p>
                                    <p>CD-FX-0409 - K-Wire Double Ended 0.9mm</p>
                                    <p>CD-FT-3035 - Driver Torx FT 3.5mm</p>
                                    <p> CD-FT-1021 - Calibrated Drill FT Cannulated 2.1mm</p>
                                    <p>  CD-FT-1017 - Calibrated Drill FT Cannulated 1.7mm</p>
                                    <p>CD-FX-0011 - K-wire 1.1mm</p>

                                </td>
                                <td style={border}><p style={textOrg}>FT-35-48 </p></td>
                                <td style={border}><p style={textOrg}>2025-05-01 </p></td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>Fulfilled </p>
                                    <p>1 ea</p>
                                    <p>1 ea </p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>
                                    <p>1 ea</p>

                                </td>
                                <td style={{ ...border, ...verticalAlign }}><p style={textOrg}>$$1,160.00</p>
                                    <p>$150.00</p>
                                    <p>$250.00</p>
                                    <p>$30.00</p>
                                    <p>$150.00</p>
                                    <p>$150.00 </p>
                                    <p>$250.00</p>
                                    <p> $150.00</p>
                                    <p>$30.00</p>

                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={8} style={border}><p style={textOrg}><b>Grand Total :</b> </p> </td>
                                <td style={border}><p style={textOrg}><b> $616,485.10</b> </p> </td>
                            </tr>
                            <tr>
                                <td colSpan={9} style={border}><p style={textOrg}><b>Commission Total: </b></p> </td>
                            </tr>

                        </tfoot>

                    </table>
                </div> */}
                    <div style={tableContentSec} className="tableContentSec">
                        {rows?.length > 0 ? (

                            <table style={tableContent} className="tableContent">
                                <thead style={headerbg}>
                                    <tr>
                                        <th style={th}>SO#</th>
                                        <th style={th}>DOCTOR</th>
                                        <th style={th}>CUSTOMER</th>
                                        {responseData?.customerPo === 'Yes' &&
                                            <th style={th}>CUSTOMER PO</th>
                                        }
                                        <th style={th}>SALES</th>
                                        <th style={th}>TRAY NUMBER</th>
                                        {responseData?.date_applied_to === 'dateCompleted'
                                            ? <th style={th}>DATE COMPLETED</th>
                                            : responseData?.date_applied_to === 'dateCreated'
                                                ? <th style={th}>Date Created</th>
                                                : <th style={th}>Date of Surgery</th>
                                        }

                                        {/* <th style={th}>DATE COMPLETED</th> */}
                                        <th style={th}>QUANTITY</th>
                                        <th style={th}>TOTAL PRICE</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {rows?.map((row, idx) => (
                                        <tr key={idx}>
                                            <td style={border}><p style={textOrg}>{row.soNumber}</p></td>
                                            <td style={border}><p style={textOrg}>{row.doctor}</p></td>
                                            <td style={border}><p style={textOrg}>{row.customer}</p></td>
                                            {responseData?.customerPo === 'Yes' &&
                                                <td style={border}><p style={textOrg}>{row.customerPo}</p></td>
                                            }
                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>{row.salesPerson}</p>
                                                {row.salesItems.map((item, i) => (
                                                    <p key={i}>{item}</p>
                                                ))}
                                            </td>

                                            <td style={border}><p style={textOrg}>{row.trayNumber}</p></td>
                                            <td style={border}><p style={textOrg}>{row.dateCompleted}</p></td>

                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>FulFilled</p>
                                                {row.quantities.map((qty, i) => (
                                                    <p key={i}>{qty}</p>
                                                ))}
                                            </td>

                                            <td style={{ ...border, ...verticalAlign }}>
                                                <p style={textOrg}>{row.totalPrice}</p>
                                                {row.prices.map((price, i) => (
                                                    <p key={i}>{price}</p>
                                                ))}
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr>
                                        <td colSpan={responseData?.customerPo === 'Yes' ? 8 : 7} style={border}><p style={textOrg}><b>Grand Total:</b></p></td>
                                        <td style={border}><p style={textOrg}><b>{grandTotal}</b></p></td>
                                    </tr>
                                </tfoot>
                            </table>
                        ) :
                            (

                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                    <h4>
                                        No order available.
                                    </h4>
                                </Box>

                            )}
                    </div>


                </Card >


                {/* {responseData && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-9999px',
                            left: '-9999px',
                        }}
                        ref={pdfRef}
                    >
                        <OrderSummaryPdfContent responseData={responseData} />
                    </Box>
                )} */}
                {/* <Box sx={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
                    {paginatedReports.map((chunk, index) => (
                        <div
                            key={index}
                            ref={el => pageRefs.current[index] = el}
                            style={{ width: '210mm', minHeight: '297mm' }}
                        >
                            <OrderSummaryPdfContent
                                responseData={{
                                    ...responseData,
                                    reports: chunk,
                                    isFirstPage: index === 0,
                                }}
                            />
                        </div>
                    ))}
                </Box> */}

                <div ref={hiddenContainerRef} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                    {pages.map((page, i) => (
                        <div
                            key={i}
                            ref={(el) => (pageRefs.current[i] = el)}
                            style={{ width: '794px', minHeight: '1122px', background: '#fff' }}
                        >
                            <OrderSummaryPdfContent
                                responseData={{ ...responseData, reports: page }}
                                isFirstPage={i === 0} />
                        </div>
                    ))}
                </div>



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
            </div >
        </>
    )
})

OrderSummary.getLayout = page => page;

OrderSummary.authGuard = false;
OrderSummary.guestGuard = false;

export default OrderSummary