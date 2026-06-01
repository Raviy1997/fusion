import React, { forwardRef, memo, useEffect, useRef, useState } from 'react'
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


import AvailableForsalePdfContent from './pdf';
import CustomTextField from 'src/@core/components/mui/text-field';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Spinner from 'src/@core/components/spinner';
// import autoTable from "jspdf-autotable";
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

const ProductRow = memo(({ item }) => (
    <tr>
        <td className="border-cell" style={{
            border: '1px solid #ddd',
            padding: '10px 10px',
            minWidth: 140
        }}><p>{item?.part_number}</p></td>
        <td className="border-cell" style={{
            border: '1px solid #ddd',
            padding: '10px 10px',
            minWidth: 140
        }}><p>{item?.description}</p></td>
        <td className="border-cell" style={{
            border: '1px solid #ddd',
            padding: '10px 10px',
            minWidth: 140
        }}><p>{item?.qty}</p></td>
    </tr >
));


const AvailableForSale = forwardRef(({ orderPreview, fusionAddress }, ref) => {
    const pdfRef = useRef();
    const pageRefs = useRef([]);
    const [pdfLoading, setPdfLoading] = useState(false)

    const [reportLoading, setReportLoading] = useState(true)
    const [pdfFile, setPdfFile] = useState(null);
    const report = useSalesReports()
    const { setLoading } = useSpinner()

    const border = {
        border: '1px solid #ddd',
        padding: '10px 10px',
        minWidth: 140
    };

    const heading = {
        fontWeight: 500,
        fontSize: 22,
        textAlign: 'center'
    };

    const tableContentSec = {
        width: '95%', margin: '0px auto 30px',
    };


    const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: ' 30px auto 30px', border: '1px solid #ddd', textAlign: 'left'
    };

    const address = {
        fontSize: 14,
        fontWeight: 400,
        width: '200px',
        marginLeft: 'auto'
    }
    const tableHeader = {
        width: '85%',
        margin: ' 10px auto 30px', paddingBottom: 4

    }

    const p = {
        fontSize: '14px',
        fontWeight: 400,
        margin: 0
    };
    const table = {
        width: '100%',
        maxWidth: '85%',
        margin: 'auto',
    };


    const Icons = { color: 'inherit', marginLeft: '30px' }

    const socialIcons = {
        width: '90%', borderCollapse: 'collapse', margin: ' 30px auto 0px', textAlign: 'right'
    };

    const [responseData, setResponseData] = useState(null)
    const [visibleRows, setVisibleRows] = useState([]);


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

    const products = responseData?.products || []

    // useEffect(() => {
    //     if (!responseData) {
    //         const jsondata = localStorage.getItem('filteredInventoryAvailableForSaleReportData');

    //         if (jsondata) {
    //             try {
    //                 const parsedData = JSON.parse(jsondata);
    //                 setResponseData(parsedData);
    //             } catch (err) {
    //                 console.error('Invalid JSON in localStorage:', err);
    //             }
    //         }
    //     }
    // }, [responseData]);
    useEffect(() => {
        if (!responseData) {
            const jsondata = localStorage.getItem('filteredInventoryAvailableForSaleReportData');

            if (jsondata) {
                try {
                    const parsedData = JSON.parse(jsondata);
                    setResponseData(parsedData);
                } catch (err) {
                    console.error('Invalid JSON in localStorage:', err);
                }
            }

            setReportLoading(false);
        }
    }, [responseData]);


    // useEffect(() => {
    //     let i = 0;
    //     const batchSize = 50;

    //     const renderBatch = () => {
    //         setVisibleRows(prev => [...prev, ...products.slice(i, i + batchSize)]);
    //         i += batchSize;
    //         if (i < products.length) {
    //             requestAnimationFrame(renderBatch);
    //         }
    //     };

    //     setVisibleRows([]);
    //     requestAnimationFrame(renderBatch);
    // }, [products]);


    // useEffect(() => {
    //     const timeout = setTimeout(() => {
    //         setReportLoading(false)
    //     }, 100)

    //     return () => clearTimeout(timeout)
    // }, [products])


    const isDisabled = products.length === 0;

    const ITEMS_PER_PAGE = 20;
    const paginatedProducts = [];

    for (let i = 0; i < products.length; i += ITEMS_PER_PAGE) {
        paginatedProducts.push(products.slice(i, i + ITEMS_PER_PAGE));
    }

    // const handlePdfExport = async () => {
    //     setPdfLoading(true);

    //     try {
    //         const pdf = new jsPDF("p", "mm", "a4");
    //         const pageElements = pageRefs.current;

    //         for (let i = 0; i < pageElements.length; i++) {
    //             const canvas = await html2canvas(pageElements[i], {
    //                 scale: 1.5,
    //                 useCORS: true,
    //             });

    //             const imgData = canvas.toDataURL("image/png");
    //             const pdfWidth = pdf.internal.pageSize.getWidth();
    //             const pdfHeight = pdf.internal.pageSize.getHeight();

    //             const imgProps = pdf.getImageProperties(imgData);
    //             const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    //             if (i !== 0) pdf.addPage();
    //             pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, imgHeight);
    //         }

    //         const blob = pdf.output("blob");
    //         const blobUrl = URL.createObjectURL(blob);
    //         window.open(blobUrl, "_blank");

    //     } catch (error) {
    //         console.error("Error generating PDF:", error);
    //     } finally {
    //         setPdfLoading(false);
    //     }
    // };



    const handlePdfExport = (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        try {
            const headerColor = '#000000';
            const borderColor = '#dddddd';
            const textColor = '#333333';

            const { loctionGroupName, products = [] } = responseData || {};
            const tableBody = [];

            // Header row
            tableBody.push([
                { text: 'PART #', style: 'tableHeader' },
                { text: 'DESCRIPTION', style: 'tableHeader' },
                { text: 'QTY', style: 'tableHeader' }
            ]);

            // Data rows
            products.forEach(product => {
                tableBody.push([
                    { text: product.part_number || '-', style: 'tableCell' },
                    { text: product.description || '-', style: 'tableCell' },
                    { text: `${product.qty ?? '-'}`, style: 'tableCell' }
                ]);
            });

            const docDefinition = {
                pageSize: 'A4',
                pageMargins: [40, 40, 40, 30],
                content: [
                    {
                        text: 'Fusion Orthopedics',
                        style: 'header'
                    },
                    {
                        text: 'Available For Sale',
                        style: 'subheader'
                    },
                    {
                        text: loctionGroupName || '',
                        style: 'locationHeader'
                    },
                    {
                        style: 'productTable',
                        table: {
                            headerRows: 0,
                            widths: ['30%', '50%', '20%'],
                            body: tableBody
                        },
                        layout: {
                            fillColor: (rowIndex) => (rowIndex === 0 ? headerColor : null),
                            hLineColor: () => borderColor,
                            vLineColor: () => borderColor,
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
                        fontSize: 22,
                        bold: true,
                        alignment: 'center',
                        margin: [0, 0, 0, 5]
                    },
                    subheader: {
                        fontSize: 16,
                        alignment: 'center',
                        margin: [0, 0, 0, 5]
                    },
                    locationHeader: {
                        fontSize: 14,
                        alignment: 'center',
                        margin: [0, 0, 0, 15]
                    },
                    tableHeader: {
                        fontSize: 10,
                        bold: true,
                        color: '#ffffff',
                        alignment: 'left'
                    },
                    tableCell: {
                        fontSize: 9,
                        color: textColor
                    },
                    productTable: {
                        margin: [0, 10, 0, 0]
                    }
                },
                defaultStyle: {
                    fontSize: 10
                }
            };

            const randomId = Math.floor(100000 + Math.random() * 900000);
            pdfMake.createPdf(docDefinition).getBlob((blob) => {
                const blobUrl = URL.createObjectURL(blob);
                const file = new File([blob], `available-for-sale-${randomId}.pdf`, { type: 'application/pdf' });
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

        csvRows.push(['LG', 'PART #', 'DESCRIPTION', 'QUANTITY']);

        csvRows.push([]);

        products.forEach(product => {
            const productRow = [
                csvSafe(responseData.loctionGroupName),
                csvSafe(product.part_number),
                csvSafe(product.description),
                csvSafe(product.qty),
            ];
            csvRows.push(productRow);
            csvRows.push([]);

        });

        const csvContent = csvRows.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'ProductTableExport.csv');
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
            {/* {(pdfLoading || reportLoading) && <Spinner />} */}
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
                                <td>

                                    <div className="logo">
                                        <img src="data:image/png;base64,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" />
                                    </div>

                                </td>
                                <td colSpan="4">
                                    <h1 style={heading}>Available For Sale <br /> {responseData?.loctionGroupName}</h1></td>
                                <td>
                                    <p style={address} className='address'>{responseData?.fusion_address?.address_name} <br />
                                        {responseData?.fusion_address?.address}<br />
                                        {responseData?.fusion_address?.city}, {responseData?.fusion_address?.state} {responseData?.fusion_address?.zip_code}<br />
                                        Fax: {responseData?.fusion_address?.fax}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div style={tableContentSec} className='tableContentSec'>
                        {/* {visibleRows?.length > 0 ? (

                            <table style={tableContent} className="tableContent">
                                <tbody>
                                    <tr>
                                        <th style={border}>PART #</th>
                                        <th style={border}>DESCRIPTION</th>
                                        <th style={border}>QUANTITY</th>
                                    </tr>
                                    {visibleRows.map((item, index) => (
                                        <ProductRow key={index} item={item} />
                                    ))}

                                </tbody>
                            </table> */}
                        {reportLoading ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minHeight: 200
                                }}
                            >
                                <CircularProgress color="warning" />
                            </Box>
                        ) : products?.length > 0 ? (

                            <table style={tableContent} className="tableContent">
                                <tbody>
                                    <tr>
                                        <th style={border}>PART #</th>
                                        <th style={border}>DESCRIPTION</th>
                                        <th style={border}>QUANTITY</th>
                                    </tr>
                                    {products?.map((item, index) => (
                                        <tr>
                                            <td style={border}><p>{item?.part_number}</p></td>
                                            <td style={border}><p>{item?.description}</p></td>
                                            <td style={border}><p>{item?.qty}</p></td>
                                        </tr>
                                    ))}

                                </tbody>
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
                    <Box sx={{ position: 'absolute', top: '-9999px', left: '-9999px', width: '210mm', padding: '20px' }} ref={pdfRef}>
                        {paginatedProducts.map((chunk, index) => (
                            <div key={index} ref={el => pageRefs.current[index] = el}>
                                <AvailableForsalePdfContent
                                    responseData={{ products: chunk }}
                                    isFirstPage={index === 0}
                                    fullResponse={responseData}
                                />
                            </div>
                        ))}
                    </Box>

                )
                }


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
                        <Typography variant='h4' component='span' >Available For Sale - Fusion Orthopedics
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


AvailableForSale.getLayout = page => page;

AvailableForSale.authGuard = false;
AvailableForSale.guestGuard = false;

export default AvailableForSale
