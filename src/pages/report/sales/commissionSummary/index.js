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
        if (!responseData) {
            const jsondata = localStorage.getItem('commissionSummaryReportData');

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

    // const responseData = {
    //     "data": {
    //         "reports": [
    //             {
    //                 "so_num": "P-13766",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A172446",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-01-31",
    //                 "tray_number": "",
    //                 "subtotal": 547.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "FX-HL-2012 - HL 2.0mm x 12mm",
    //                         "unit_price": "305.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-3020 - Driver Torx 2.0mm",
    //                         "unit_price": "227.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0009 - K-Wire Standard 0.9mm",
    //                         "unit_price": "15.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     }
    //                 ]
    //             },
    //             {
    //                 "so_num": "P-13739",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A172447",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-01-31",
    //                 "tray_number": "",
    //                 "subtotal": 1674.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "CD-FX-3020 - Driver Torx 2.0mm",
    //                         "unit_price": "227.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "FX-HL-2010 - HL 2.0mm x 10mm",
    //                         "unit_price": "305.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0009 - K-Wire Standard 0.9mm",
    //                         "unit_price": "15.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },

    //                 ]
    //             },
    //             {
    //                 "so_num": "P-13761",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A172448",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-01-31",
    //                 "tray_number": "",
    //                 "subtotal": 1581.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "FX-FT-3540 - FT 3.5mm x 40mm",
    //                         "unit_price": "435.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0011 - K-wire 1.1mm",
    //                         "unit_price": "15.00",
    //                         "qty": "2",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "FX-FT-3532 - FT 3.5mm x 32mm",
    //                         "unit_price": "435.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },

    //                 ]
    //             },
    //             {
    //                 "so_num": "P-13742",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A172449",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-01-31",
    //                 "tray_number": "",
    //                 "subtotal": 1290.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "30-100-02 - GAIT Flexible 1st MPJ Implant Medium",
    //                         "unit_price": "1,290.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     }
    //                 ]
    //             },
    //             {
    //                 "so_num": "P-12953",
    //                 "doctor": "RANDALL BECKMAN",
    //                 "customer": "Methodist West",
    //                 "customerPo": "M003994928",
    //                 "salesman": "Kylie Walker",
    //                 "dateCompleted": "2025-01-09",
    //                 "tray_number": "",
    //                 "subtotal": 790.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "FX-TW-2012 - TW 2.0mm x 12mm",
    //                         "unit_price": "380.00",
    //                         "qty": "2",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0009 - K-Wire Standard 0.9mm",
    //                         "unit_price": "30.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     }
    //                 ]
    //             },
    //             {
    //                 "so_num": "P-14489",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A176030",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-02-28",
    //                 "tray_number": "",
    //                 "subtotal": 1142.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "FX-FT-3545 - FT 3.5mm x 45mm",
    //                         "unit_price": "435.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0011 - K-wire 1.1mm",
    //                         "unit_price": "15.00",
    //                         "qty": "3",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FT-3035 - Driver Torx FT 3.5mm",
    //                         "unit_price": "227.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },

    //                 ]
    //             },
    //             {
    //                 "so_num": "P-15784",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A183849",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-04-25",
    //                 "tray_number": "",
    //                 "subtotal": 1933.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "CD-FT-3045 - Driver Torx FT 4.5mm",
    //                         "unit_price": "227.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0011 - K-wire 1.1mm",
    //                         "unit_price": "15.00",
    //                         "qty": "2",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },

    //                 ]
    //             },
    //             {
    //                 "so_num": "P-15789",
    //                 "doctor": "SPENCER NIEMANN",
    //                 "customer": "Banner Surgery Center Chandler",
    //                 "customerPo": "A183850",
    //                 "salesman": "Vanessa Calderon",
    //                 "dateCompleted": "2025-04-25",
    //                 "tray_number": "",
    //                 "subtotal": 677.0,
    //                 "dist": 0,
    //                 "rep": 0,
    //                 "products": [
    //                     {
    //                         "description": "CD-FT-3025 - Driver Torx FT 2.5mm",
    //                         "unit_price": "227.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "FX-FT-2528 - FT 2.5mm x 28mm",
    //                         "unit_price": "435.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     },
    //                     {
    //                         "description": "CD-FX-0009 - K-Wire Standard 0.9mm",
    //                         "unit_price": "15.00",
    //                         "qty": "1",
    //                         "item_discount_price": 0,
    //                         "item_rep_price": 0
    //                     }
    //                 ]
    //             }
    //         ],
    //         "grand_total_dist": "0.00",
    //         "grand_total_rep": "0.00",
    //         "grand_total_subtotal": "9,634.00",
    //         "total_dist_status": "No",
    //         "total_rep_status": "No",
    //         "distributors_id": "",
    //         "facilities_name": "",
    //         "physicians_name": "BEN WEHRLI;BEN WEHRLI;BEN WEHRLI;SPENCER NIEMANN;RANDALL BECKMAN;THOMAS PHAM;TOMIKA FUKUDA;KEVIN VARNER;MARK HENRY;MIKE LACEY",
    //         "daterange": "01-01-2025 to 05-31-2025",
    //         "hide_line_items": "No",
    //         "my_role": "Admin"
    //     },
    //     "messageType": "success",
    //     "messageCode": 200,
    //     "message": "success"
    // }

    const reports = responseData?.reports || [];

    useEffect(() => {
        const timeout = setTimeout(() => {
            setReportLoading(false)
        }, 100)

        return () => clearTimeout(timeout)
    }, [reports])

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


    // Working fine
    // const handleExport = () => {
    //     const reports = responseData?.reports || [];
    //     const csvRows = [];

    //     const showDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
    //     const showRep = responseData?.total_rep_status === 'Yes';

    //     const headerRow = [
    //         'SO #',
    //         'Doctor',
    //         'Customer',
    //         'Customer PO',
    //         'Sales',
    //         'Tray Number',
    //         'Date Completed',
    //         'Quantity',
    //         'Total Price',
    //     ];

    //     if (showDist) headerRow.push('Dist % 1');
    //     if (showRep) headerRow.push('Rep % 1');

    //     csvRows.push(headerRow);

    //     csvRows.push([]);

    //     reports.forEach(report => {
    //         const {
    //             so_num,
    //             doctor,
    //             customer,
    //             customerPo,
    //             salesman,
    //             tray_number,
    //             dateCompleted,
    //             products = [],
    //             subtotal,
    //             dist,
    //             rep,
    //         } = report;

    //         const row = [
    //             so_num || '',
    //             doctor || '',
    //             customer || '',
    //             customerPo || '',
    //             salesman || '',
    //             tray_number || '',
    //             dateCompleted || '',
    //             'FulFilled',
    //             `$${parseFloat(subtotal || 0).toFixed(2)}`
    //         ];

    //         if (showDist) row.push(`$${parseFloat(dist || 0).toFixed(2)}`);
    //         if (showRep) row.push(`$${parseFloat(rep || 0).toFixed(2)}`);

    //         csvRows.push(row);

    //         csvRows.push([]);

    //         products.forEach(product => {
    //             const productRow = [
    //                 '', '', '', '',
    //                 product.description || '',
    //                 '', '',
    //                 `${product.qty} - ea`,
    //                 `$${product.unit_price || '0.00'}`
    //             ];

    //             if (showDist) productRow.push('');
    //             if (showRep) productRow.push(`$${product.item_rep_price?.toFixed(2) || '0.00'}`);

    //             csvRows.push(productRow);
    //             csvRows.push([]);
    //         });

    //         // // Blank row between reports
    //         // csvRows.push([]);
    //     });

    //     const csvContent = csvRows.map(row => row.join(',')).join('\n');
    //     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    //     const url = URL.createObjectURL(blob);

    //     const link = document.createElement('a');
    //     link.href = url;
    //     link.setAttribute('download', 'reports_export.csv');
    //     document.body.appendChild(link);
    //     link.click();
    //     document.body.removeChild(link);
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

    // if (!pdfRef.current) return;

    // await new Promise((resolve) => setTimeout(resolve, 500));
    // const element = pdfRef.current;

    // html2canvas(element, { scale: 2 }).then(canvas => {
    //     const imgWidth = 210;
    //     const pageHeight = 297;

    //     const imgHeight = (canvas.height * imgWidth) / canvas.width;
    //     const heightLeft = imgHeight;

    //     const pdf = new jsPDF('p', 'mm', 'a4');
    //     const canvasDataURL = canvas.toDataURL('image/png');

    //     let position = 0;
    //     let pageCanvasHeight = (pageHeight * canvas.width) / imgWidth;

    //     let pageCount = Math.ceil(canvas.height / pageCanvasHeight);

    //     for (let page = 0; page < pageCount; page++) {
    //         let canvasPage = document.createElement('canvas');
    //         canvasPage.width = canvas.width;
    //         canvasPage.height = pageCanvasHeight;

    //         const ctx = canvasPage.getContext('2d');
    //         ctx.drawImage(
    //             canvas,
    //             0,
    //             page * pageCanvasHeight,
    //             canvas.width,
    //             pageCanvasHeight,
    //             0,
    //             0,
    //             canvas.width,
    //             pageCanvasHeight
    //         );

    //         const imgData = canvasPage.toDataURL('image/png');
    //         if (page > 0) pdf.addPage();
    //         pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, pageHeight);
    //     }

    //     pdf.save('commission_summary.pdf');
    // });

    // const input = pdfRef.current;
    // if (!input) return;

    // const canvas = await html2canvas(input, { scale: 2 });
    // const imgData = canvas.toDataURL("image/png");

    // const pdf = new jsPDF("p", "mm", "a4");
    // const pdfWidth = pdf.internal.pageSize.getWidth();
    // const pdfHeight = pdf.internal.pageSize.getHeight();

    // const imgProps = pdf.getImageProperties(imgData);
    // const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // let heightLeft = imgHeight;
    // let position = 0;

    // pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    // heightLeft -= pdfHeight;

    // while (heightLeft > 0) {
    //     position -= pdfHeight;
    //     pdf.addPage();
    //     pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    //     heightLeft -= pdfHeight;
    // }

    // const pdfBlob = pdf.output("blob");
    // const reader = new FileReader();

    // reader.onloadend = function () {
    //     const base64data = reader.result;
    //     localStorage.setItem("commission_pdf", base64data);
    //     window.open("/report/sales/commissionSummary/pdfReport/", "_blank");
    // };

    // reader.readAsDataURL(pdfBlob);


    // working code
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

    //         pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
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




    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     try {

    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isCustomerPoEnabled = responseData?.customerPo === 'Yes';
    //         const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep'
    //         const isTotalRepStatus = responseData?.total_rep_status

    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             { text: 'CUST. PO', style: 'tableHeader' },
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NUMBER', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' },
    //             { text: 'DIST % 1', style: 'tableHeader' },
    //             { text: 'REP % 1', style: 'tableHeader' },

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
    //                 { text: report.customerPo || '-', color: textColor },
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



    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     try {
    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
    //         const isTotalRepStatus = responseData?.total_rep_status;

    //         // Header Row Setup
    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             { text: 'CUST. PO', style: 'tableHeader' },
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NUMBER', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' }
    //         ];

    //         if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
    //         if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

    //         const tableBody = [headers];

    //         // Rows
    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description || '-').join('\n');
    //             const quantities = report.products.map(p => p.qty ?? '-').join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}` || '-').join('\n');

    //             const row = [
    //                 { text: report.so_num || '-', color: textColor },
    //                 { text: report.doctor || '-', color: textColor },
    //                 { text: report.customer || '-', color: textColor },
    //                 { text: report.customerPo || '-', color: textColor },
    //                 { text: `${report.salesman || '-'}\n${salesItems}`, color: textColor },
    //                 { text: report.tray_number || '-', color: textColor },
    //                 { text: report.applied_date || '-', color: textColor },
    //                 { text: quantities, color: textColor },
    //                 { text: `$${report.subtotal?.toFixed(2) || '0.00'}\n${prices}`, color: textColor }
    //             ];

    //             if (isDist) row.push({ text: `$${report.total_dist || '0.00'}`, color: textColor });
    //             if (isTotalRepStatus) row.push({ text: `$${report.total_rep || '0.00'}`, color: textColor });

    //             tableBody.push(row);
    //         }

    //         // Dynamic width array (must match number of columns in each row!)
    //         const widths = [
    //             'auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto', 'auto'
    //         ];
    //         if (isDist) widths.push('auto');
    //         if (isTotalRepStatus) widths.push('auto');

    //         // Grand Total Footer Row
    //         const totalCols = widths.length;

    //         const footerRow = [
    //             {
    //                 text: 'Grand Total:',
    //                 colSpan: totalCols - 1,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //                 border: [true, true, false, true]
    //             },
    //             ...Array(totalCols - 2).fill(''),
    //             {
    //                 text: `$${responseData?.grand_total_subtotal || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [false, true, true, true]
    //             }
    //         ];

    //         if (isDist) {
    //             footerRow.push({
    //                 text: `$${responseData?.grand_total_dist || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [false, true, true, true]
    //             });
    //         }

    //         if (isTotalRepStatus) {
    //             footerRow.push({
    //                 text: `$${responseData?.grand_total_rep || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [false, true, true, true]
    //             });
    //         }

    //         // Ensure footer row has exact number of columns
    //         tableBody.push(footerRow.slice(0, widths.length));

    //         // PDF generation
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
    //                             headerRows: 1,
    //                             widths: widths,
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

    //             pdfMake.createPdf(docDefinition).getBlob((blob) => {
    //                 const blobUrl = URL.createObjectURL(blob);
    //                 window.open(blobUrl, '_blank');
    //                 setPdfLoading(false);
    //             });
    //         }, 0);
    //     } catch (error) {
    //         console.error("PDF Export Failed:", error);
    //         setPdfLoading(false);
    //     }
    // };


    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     try {
    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isDist =
    //             responseData?.total_dist_status === 'Yes' &&
    //             responseData?.my_role !== 'Sales Rep';

    //         const isTotalRepStatus = responseData?.total_rep_status === 'Yes';

    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             { text: 'CUST. PO', style: 'tableHeader' },
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NO.', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' },
    //         ];

    //         if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
    //         if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

    //         const tableBody = [headers];

    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description || '-').join('\n');
    //             const quantities = report.products.map(p => `${p.qty ?? '-'} ea`).join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num || '-', style: 'tableCell' },
    //                 { text: report.doctor || '-', style: 'tableCell' },
    //                 { text: report.customer || '-', style: 'tableCell' },
    //                 { text: report.customerPo || '-', style: 'tableCell' },
    //                 { text: `${report.salesman || '-'}\n${salesItems}`, style: 'tableCell' },
    //                 { text: report.tray_number || '-', style: 'tableCell' },
    //                 { text: report.dateCompleted || '-', style: 'tableCell' },
    //                 { text: quantities, style: 'tableCell' },
    //                 { text: `$${report.subtotal?.toFixed(2) || '0.00'}\n${prices}`, style: 'tableCell' },
    //             ];

    //             if (isDist) {
    //                 row.push({
    //                     text: `$${report.total_dist || '0.00'}`,
    //                     style: 'tableCell',
    //                 });
    //             }

    //             if (isTotalRepStatus) {
    //                 row.push({
    //                     text: `$${report.total_rep || '0.00'}`,
    //                     style: 'tableCell',
    //                 });
    //             }

    //             tableBody.push(row);
    //         }

    //         const colCount = headers.length;

    //         const footerRow = [
    //             {
    //                 text: 'Grand Total:',
    //                 colSpan: colCount - (isDist ? 2 : isTotalRepStatus ? 1 : 0),
    //                 alignment: 'right',
    //                 style: 'tableFooter',
    //                 border: [true, true, false, true],
    //             },
    //             ...Array(colCount - (isDist ? 2 : isTotalRepStatus ? 1 : 0) - 1).fill(''),
    //             {
    //                 text: `$${responseData?.grand_total_subtotal || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [false, true, true, true],
    //             },
    //         ];

    //         if (isDist) {
    //             footerRow.push({
    //                 text: `$${responseData?.grand_total_dist || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [true, true, true, true],
    //             });
    //         }

    //         if (isTotalRepStatus) {
    //             footerRow.push({
    //                 text: `$${responseData?.grand_total_rep || '0.00'}`,
    //                 style: 'tableFooter',
    //                 border: [true, true, true, true],
    //             });
    //         }

    //         tableBody.push(footerRow);

    //         setTimeout(() => {
    //             const docDefinition = {
    //                 pageSize: 'A4',
    //                 pageOrientation: 'landscape',
    //                 pageMargins: [40, 40, 40, 30],
    //                 content: [
    //                     { text: 'Fusion Orthopedics', style: 'header' },
    //                     { text: 'Sales Commission Summary', style: 'subheader' },
    //                     {
    //                         text: responseData?.daterange || '',
    //                         style: 'daterange',
    //                     },
    //                     {
    //                         style: 'tableStyle',
    //                         table: {
    //                             headerRows: 1,
    //                             widths: Array(colCount).fill('*'),
    //                             body: tableBody,
    //                         },
    //                         layout: {
    //                             fillColor: (rowIndex) => (rowIndex === 0 ? headerColor : null),
    //                             hLineColor: () => '#ccc',
    //                             vLineColor: () => '#ccc',
    //                             hLineWidth: () => 0.5,
    //                             vLineWidth: () => 0.5,
    //                             paddingLeft: () => 6,
    //                             paddingRight: () => 6,
    //                             paddingTop: () => 4,
    //                             paddingBottom: () => 4,
    //                         },
    //                     },
    //                 ],
    //                 styles: {
    //                     header: {
    //                         fontSize: 24,
    //                         bold: true,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 10],
    //                     },
    //                     subheader: {
    //                         fontSize: 18,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 5],
    //                     },
    //                     daterange: {
    //                         fontSize: 12,
    //                         alignment: 'center',
    //                         margin: [0, 0, 0, 15],
    //                     },
    //                     tableHeader: {
    //                         fontSize: 10,
    //                         bold: true,
    //                         color: '#ffffff',
    //                         fillColor: '#000000',
    //                         alignment: 'center',
    //                     },
    //                     tableFooter: {
    //                         fontSize: 11,
    //                         bold: true,
    //                         color: textColor,
    //                         alignment: 'right',
    //                     },
    //                     tableCell: {
    //                         fontSize: 9,
    //                         color: textColor,
    //                     },
    //                     tableStyle: {
    //                         margin: [0, 10, 0, 0],
    //                     },
    //                 },
    //                 defaultStyle: {
    //                     wordBreak: 'break-word',
    //                 },
    //             };

    //             pdfMake.createPdf(docDefinition).getBlob((blob) => {
    //                 const blobUrl = URL.createObjectURL(blob);
    //                 window.open(blobUrl, '_blank');
    //                 setPdfLoading(false);
    //             });
    //         }, 0);
    //     } catch (error) {
    //         console.error('PDF Export Failed:', error);
    //         setPdfLoading(false);
    //     }
    // };



    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     try {
    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
    //         const isTotalRepStatus = responseData?.total_rep_status === 'Yes';

    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             { text: 'CUST. PO', style: 'tableHeader' },
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NO.', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' }
    //         ];

    //         if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
    //         if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

    //         const tableBody = [headers];

    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description || '-').join('\n');
    //             const quantities = report.products.map(p => `${p.qty ?? '-'} ea`).join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num || '-', style: 'tableCell' },
    //                 { text: report.doctor || '-', style: 'tableCell' },
    //                 { text: report.customer || '-', style: 'tableCell' },
    //                 { text: report.customerPo || '-', style: 'tableCell' },
    //                 { text: `${report.salesman || '-'}\n${salesItems}`, style: 'tableCell' },
    //                 { text: report.tray_number || '-', style: 'tableCell' },
    //                 { text: report.dateCompleted || '-', style: 'tableCell' },
    //                 { text: quantities, style: 'tableCell' },
    //                 { text: `$${report.subtotal?.toFixed(2) || '0.00'}\n${prices}`, style: 'tableCell' }
    //             ];

    //             if (isDist) {
    //                 row.push({ text: `$${report.total_dist || '0.00'}`, style: 'tableCell' });
    //             }

    //             if (isTotalRepStatus) {
    //                 row.push({ text: `$${report.total_rep || '0.00'}`, style: 'tableCell' });
    //             }

    //             tableBody.push(row);
    //         }

    //         // Construct Footer Rows
    //         const colCount = headers.length;
    //         const footerRow1 = new Array(colCount).fill('');
    //         const footerRow2 = new Array(colCount).fill('');

    //         // Grand Total
    //         footerRow1[0] = {
    //             text: 'Grand Total:',
    //             style: 'tableFooter',
    //             alignment: 'left',
    //             border: [true, true, false, true]
    //         };
    //         footerRow1[8] = {
    //             text: `$${responseData?.grand_total_subtotal || '0.00'}`,
    //             style: 'tableFooter',
    //             alignment: 'right',
    //             border: [false, true, true, true]
    //         };

    //         // Commission Total
    //         footerRow2[0] = {
    //             text: 'Commission Total:',
    //             style: 'tableFooter',
    //             alignment: 'left',
    //             border: [true, true, false, true]
    //         };

    //         if (isDist) {
    //             const distIndex = 9;
    //             footerRow2[distIndex] = {
    //                 text: `$${responseData?.grand_total_dist || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //                 border: [false, true, true, true]
    //             };
    //         }

    //         if (isTotalRepStatus) {
    //             const repIndex = isDist ? 10 : 9;
    //             footerRow2[repIndex] = {
    //                 text: `$${responseData?.grand_total_rep || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //                 border: [false, true, true, true]
    //             };
    //         }

    //         tableBody.push(footerRow1);
    //         tableBody.push(footerRow2);

    //         setTimeout(() => {
    //             const docDefinition = {
    //                 pageSize: 'A4',
    //                 pageOrientation: 'landscape',
    //                 pageMargins: [40, 40, 40, 30],
    //                 content: [
    //                     { text: 'Fusion Orthopedics', style: 'header' },
    //                     { text: 'Sales Commission Summary', style: 'subheader' },
    //                     {
    //                         text: responseData?.daterange || '',
    //                         style: 'daterange'
    //                     },
    //                     {
    //                         style: 'tableStyle',
    //                         table: {
    //                             headerRows: 1,
    //                             widths: Array(colCount).fill('*'),
    //                             body: tableBody
    //                         },
    //                         layout: {
    //                             fillColor: (rowIndex) => rowIndex === 0 ? headerColor : null,
    //                             hLineColor: () => '#ccc',
    //                             vLineColor: () => '#ccc',
    //                             hLineWidth: () => 0.5,
    //                             vLineWidth: () => 0.5,
    //                             paddingLeft: () => 6,
    //                             paddingRight: () => 6,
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
    //                         fontSize: 11,
    //                         bold: true,
    //                         color: textColor
    //                     },
    //                     tableCell: {
    //                         fontSize: 9,
    //                         color: textColor
    //                     },
    //                     tableStyle: {
    //                         margin: [0, 10, 0, 0]
    //                     }
    //                 },
    //                 defaultStyle: {
    //                     wordBreak: 'break-word'
    //                 }
    //             };

    //             pdfMake.createPdf(docDefinition).getBlob((blob) => {
    //                 const blobUrl = URL.createObjectURL(blob);
    //                 window.open(blobUrl, '_blank');
    //                 setPdfLoading(false);
    //             });
    //         }, 0);
    //     } catch (error) {
    //         console.error('PDF Export Failed:', error);
    //         setPdfLoading(false);
    //     }
    // };


    // const handlePdfExport = () => {
    //     setPdfLoading(true);

    //     try {
    //         const headerColor = '#000000';
    //         const textColor = '#fcb63a';

    //         const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
    //         const isTotalRepStatus = responseData?.total_rep_status === 'Yes';

    //         const headers = [
    //             { text: 'SO#', style: 'tableHeader' },
    //             { text: 'DOCTOR', style: 'tableHeader' },
    //             { text: 'CUSTOMER', style: 'tableHeader' },
    //             { text: 'CUST. PO', style: 'tableHeader' },
    //             { text: 'SALES', style: 'tableHeader' },
    //             { text: 'TRAY NO.', style: 'tableHeader' },
    //             { text: 'DATE COMPLETED', style: 'tableHeader' },
    //             { text: 'QUANTITY', style: 'tableHeader' },
    //             { text: 'TOTAL PRICE', style: 'tableHeader' },
    //         ];

    //         if (isDist) headers.push({ text: 'DIST % 1', style: 'tableHeader' });
    //         if (isTotalRepStatus) headers.push({ text: 'REP % 1', style: 'tableHeader' });

    //         const tableBody = [headers];

    //         for (const report of responseData.reports) {
    //             const salesItems = report.products.map(p => p.description || '-').join('\n');
    //             const quantities = report.products.map(p => `${p.qty ?? '-'} ea`).join('\n');
    //             const prices = report.products.map(p => `$${p.unit_price}`).join('\n');

    //             const row = [
    //                 { text: report.so_num || '-', style: 'tableCell' },
    //                 { text: report.doctor || '-', style: 'tableCell' },
    //                 { text: report.customer || '-', style: 'tableCell' },
    //                 { text: report.customerPo || '-', style: 'tableCell' },
    //                 { text: `${report.salesman || '-'}\n${salesItems}`, style: 'tableCell' },
    //                 { text: report.tray_number || '-', style: 'tableCell' },
    //                 { text: report.dateCompleted || '-', style: 'tableCell' },
    //                 { text: quantities, style: 'tableCell' },
    //                 { text: `$${report.subtotal?.toFixed(2) || '0.00'}\n${prices}`, style: 'tableCell' },
    //             ];

    //             if (isDist) {
    //                 row.push({
    //                     text: `$${report.total_dist || '0.00'}`,
    //                     style: 'tableCell',
    //                 });
    //             }

    //             if (isTotalRepStatus) {
    //                 row.push({
    //                     text: `$${report.total_rep || '0.00'}`,
    //                     style: 'tableCell',
    //                 });
    //             }

    //             tableBody.push(row);
    //         }

    //         const colCount = headers.length;

    //         const totalRow = Array(colCount).fill('');
    //         totalRow[8] = {
    //             text: `Grand Total:\n$${responseData?.grand_total_subtotal || '0.00'}`,
    //             style: 'tableFooter',
    //             alignment: 'right',
    //         };
    //         if (isDist) {
    //             totalRow[9] = {
    //                 text: `$${responseData?.grand_total_dist || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //             };
    //         }
    //         if (isTotalRepStatus) {
    //             totalRow[10] = {
    //                 text: `$${responseData?.grand_total_rep || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //             };
    //         }

    //         const commissionRow = Array(colCount).fill('');
    //         if (isDist) {
    //             commissionRow[9] = {
    //                 text: `Commission Total:\n$${responseData?.grand_total_dist || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //             };
    //         }
    //         if (isTotalRepStatus) {
    //             commissionRow[10] = {
    //                 text: `$${responseData?.grand_total_rep || '0.00'}`,
    //                 style: 'tableFooter',
    //                 alignment: 'right',
    //             };
    //         }

    //         tableBody.push(totalRow);
    //         tableBody.push(commissionRow);

    // const widths = [
    //     'auto', // SO#
    //     55,     // Doctor
    //     70,     // Customer
    //     50,     // Cust. PO
    //     100,    // Sales
    //     45,     // Tray No.
    //     60,     // Date Completed
    //     50,     // Quantity
    //     65,     // Total Price
    //     ...(isDist ? [55] : []),
    //     ...(isTotalRepStatus ? [55] : [])
    // ];

    //         const docDefinition = {
    //             pageSize: 'A4',
    //             pageOrientation: 'landscape',
    //             pageMargins: [40, 40, 40, 30],
    //             content: [
    //                 { text: 'Fusion Orthopedics', style: 'header' },
    //                 { text: 'Sales Commission Summary', style: 'subheader' },
    //                 { text: responseData?.daterange || '', style: 'daterange' },
    //                 {
    //                     style: 'tableStyle',
    //                     table: {
    //                         headerRows: 0,
    //                         widths,
    //                         body: tableBody,
    //                     },
    //                     layout: {
    //                         fillColor: (rowIndex) => rowIndex === 0 ? headerColor : null,
    //                         hLineColor: () => '#ccc',
    //                         vLineColor: () => '#ccc',
    //                         hLineWidth: () => 0.5,
    //                         vLineWidth: () => 0.5,
    //                         paddingLeft: () => 6,
    //                         paddingRight: () => 6,
    //                         paddingTop: () => 4,
    //                         paddingBottom: () => 4,
    //                     },
    //                 },
    //             ],
    //             styles: {
    //                 header: {
    //                     fontSize: 24,
    //                     bold: true,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 10],
    //                 },
    //                 subheader: {
    //                     fontSize: 18,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 5],
    //                 },
    //                 daterange: {
    //                     fontSize: 12,
    //                     alignment: 'center',
    //                     margin: [0, 0, 0, 15],
    //                 },
    //                 tableHeader: {
    //                     fontSize: 10,
    //                     bold: true,
    //                     color: '#ffffff',
    //                     fillColor: '#000000',
    //                     alignment: 'center',
    //                 },
    //                 tableFooter: {
    //                     fontSize: 11,
    //                     bold: true,
    //                     color: textColor,
    //                 },
    //                 tableCell: {
    //                     fontSize: 9,
    //                     color: textColor,
    //                 },
    //                 tableStyle: {
    //                     margin: [0, 10, 0, 0],
    //                 },
    //             },
    //             defaultStyle: {
    //                 wordBreak: 'break-word',
    //             },
    //         };

    //         pdfMake.createPdf(docDefinition).getBlob((blob) => {
    //             const blobUrl = URL.createObjectURL(blob);
    //             window.open(blobUrl, '_blank');
    //             setPdfLoading(false);
    //         });
    //     } catch (error) {
    //         console.error('PDF Export Failed:', error);
    //         setPdfLoading(false);
    //     }
    // };



    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        try {
            const headerColor = '#000000';
            const textColor = '#fcb63a';

            const isDist = responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep';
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
            {(pdfLoading || reportLoading) && <Spinner />}
            <div className='cusPdfBlock' ref={ref}>
                <Card style={table}>
                    <table style={socialIcons} className="socialIcons pdf">
                        <tbody>
                            <tr>
                                <td>
                                    {/* <a style={Icons} className='Icons' href="#" onClick={handlePdfExport}><Icon icon='mdi:printer-outline' width={20} height={20}></Icon> </a>
                                    <a style={Icons} className='Icons' href="#" onClick={handlePdfExport}><Icon icon='mdi:file-pdf-box' width={20} height={20}></Icon> </a>
                                    <a style={Icons} className='Icons' href="#" onClick={handleExport}><Icon icon='mdi:file-excel' width={20} height={20}></Icon> </a>
                                    <a style={Icons} className='Icons' href="#" onClick={handleClickOpenEmailModal}><Icon icon='mdi:email' width={20} height={20}></Icon> </a> */}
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
                        {rows?.length > 0 ? (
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
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep' && (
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

                                            {responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep' && (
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
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalDist}</b></p></td>
                                        )}
                                        {responseData?.total_rep_status === 'Yes' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalRep}</b></p></td>
                                        )}

                                    </tr>
                                    <tr>
                                        <td colSpan={9} style={border}><p style={textOrg}><b>Commission Total:</b></p></td>
                                        {responseData?.total_dist_status === 'Yes' && responseData?.my_role !== 'Sales Rep' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalDist}</b></p></td>
                                        )}
                                        {responseData?.total_rep_status === 'Yes' && (
                                            <td style={border}><p style={textOrg}><b>{grandTotalRep}</b></p></td>
                                        )}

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

            </div >
        </>

    )
})

CommissionSummary.getLayout = page => page;

CommissionSummary.authGuard = false;
CommissionSummary.guestGuard = false;

export default CommissionSummary

