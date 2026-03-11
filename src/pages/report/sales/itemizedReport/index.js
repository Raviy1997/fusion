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
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import ItemizedSalesPdfContent from './pdf';
import CustomTextField from 'src/@core/components/mui/text-field';
import Spinner from 'src/@core/components/spinner'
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


const ItemizedSalesReport = forwardRef(({ orderPreview, fusionAddress }, ref) => {
    const pdfRef = useRef();
    const scrollLock = useRef(false);
    const [pdfLoading, setPdfLoading] = useState(false)
    const [responseData, setResponseData] = useState(null)
    const [reportLoading, setReportLoading] = useState(true)
    const [page, setPage] = useState(1);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [hasNext, setHasNext] = useState(true);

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


    const fetchReport = async (pageNo = 1) => {
        try {
            if (pageNo === 1) {
                setReportLoading(true);
            }
            else {
                setReportLoading(true);
                setIsFetchingMore(true);
            }

            const jsonFilters = localStorage.getItem('itemizesSalesReportData');
            if (!jsonFilters) return;

            const filters = JSON.parse(jsonFilters);
            const updatedFilters = { ...filters, page: pageNo };

            const res = await report.fetchFilteredItemizedSales(updatedFilters);

            if (res?.messageCode === 200 && res?.messageType === "success") {
                setResponseData(prev => ({
                    ...res.data,
                    reports: [
                        ...(prev?.reports || []),
                        ...(res.data?.reports || [])
                    ]
                }));

                setHasNext(res.data?.has_next);
            }

        } catch (err) {
            console.error("Error loading report:", err);
        } finally {
            setReportLoading(false);
            setIsFetchingMore(false);
            scrollLock.current = false;
        }
    };

    useEffect(() => {
        if (!responseData) fetchReport(1);
    }, [responseData]);

    const handleScroll = () => {
        if (scrollLock.current || isFetchingMore || reportLoading || !hasNext) return;

        const { scrollTop, scrollHeight, clientHeight } = document.documentElement;

        if (scrollTop + clientHeight >= scrollHeight - 10) {
            scrollLock.current = true;
            setIsFetchingMore(true);

            setPage(prev => prev + 1);

            setTimeout(() => {
                scrollLock.current = false;
            }, 400);
        }
    };

    useEffect(() => {
        const onScroll = () => handleScroll();
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, [isFetchingMore, reportLoading, hasNext]);


    useEffect(() => {
        if (page > 1) {
            fetchReport(page);
        }
    }, [page]);

    useEffect(() => {
        if (!isFetchingMore) {
            scrollLock.current = false;
        }
    }, [isFetchingMore]);


    const border = {
        border: '1px solid #ddd',
        padding: '15px 10px',
        minWidth: 75
    };
    const th = {
        padding: '15px 10px', fontSize: '12px',
        minWidth: 75, textTransform: 'uppercase'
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
        fontWeight: 600,
        fontSize: 22,
        textAlign: 'center'
    };

    const headingH4 = {
        fontWeight: 600,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 10
    };

    const headingH5 = {
        fontWeight: 600,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 10
    };


    const tableContent = {
        width: '100%', borderCollapse: 'collapse', margin: '0px auto 30px', border: '1px solid #ddd', textAlign: 'left', fontSize: 12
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
        width: '100%', margin: '0 auto 0', maxWidth: '85%'

    };

    const center = {
        textAlign: 'center',
    }


    const Icons = { color: 'inherit', marginLeft: '30px' }

    const socialIcons = {
        width: '95%', borderCollapse: 'collapse', margin: ' 30px auto 0px', textAlign: 'right'
    };



    const dateRange = responseData?.daterange || '';
    const reports = responseData?.reports || [];
    const zipCodes = responseData?.zipcodes || '';
    const showZip = zipCodes !== null && zipCodes !== undefined && String(zipCodes).trim() !== '';

    const isDisabled = reports.length === 0;

    // useEffect(() => {
    //     const timeout = setTimeout(() => {
    //         setReportLoading(false)
    //     }, 100)

    //     return () => clearTimeout(timeout)
    // }, [reports])

    const handlePdfExport = async (isTriggeredFromEmail = false) => {
        setPdfLoading(true);

        const jsonFilters = localStorage.getItem('itemizesSalesReportData');
        if (!jsonFilters) return;

        const filters = JSON.parse(jsonFilters);
        const updatedFilters = { ...filters, docType: 'pdf' };
        const res = await report.fetchFilteredItemizedSalesDocuments(updatedFilters);
        try {
            const { daterange = '', reports = [] } = res?.data || {};

            const tableBody = [];

            // Define headers
            const headers = [
                'Region',
                'State',
                ...(showZip ? ['Zip'] : []),
                'Facility',
                'Facility PO #',
                'Type',
                'SO #',
                'Item Number',
                'Description',
                'Date',
                'Qty',
                'Unit Price',
                'Total',
                'Sales Rep',
                'Physician'
            ];

            tableBody.push(headers.map(header => ({
                text: header,
                style: 'tableHeader'
            })));

            if (reports.length > 0) {
                reports.forEach(report => {
                    tableBody.push([
                        { text: report?.na_region || '-', style: 'tableCell' },
                        { text: report.state || '-', style: 'tableCell' },
                        ...(showZip ? [{ text: report.zipcode || '-', style: 'tableCell' }] : []),
                        { text: report.facility || '-', style: 'tableCell' },
                        { text: report.facility_po || '-', style: 'tableCell' },
                        { text: report.type || '-', style: 'tableCell' },
                        { text: report.so_num || '-', style: 'tableCell' },
                        { text: report.part_number || '-', style: 'tableCell' },
                        { text: report.part_description || '-', style: 'tableCell' },
                        { text: report.invoice_date || '-', style: 'tableCell' },
                        { text: report.qty?.toString() || '-', style: 'tableCell' },
                        { text: report.unit_price?.toString() || '-', style: 'tableCell' },
                        { text: report.total?.toString() || '-', style: 'tableCell' },
                        { text: report.sales_rep || '-', style: 'tableCell' },
                        { text: report.physician || '-', style: 'tableCell' }
                    ]);
                });
            } else {
                tableBody.push([
                    { text: 'No data available', colSpan: headers.length, alignment: 'center', style: 'noData' },
                    ...Array(headers.length - 1).fill({})
                ]);
            }

            // const widths = [
            //     50,
            //     ...(showZip ? [20] : []),
            //     80, 50, 40, 20, 65, 90, 55, 20, 50, 40, 60, 60
            // ];

            const widths = [
                45,
                45,
                ...(showZip ? [30] : []),
                75,
                50,
                35,
                20,
                60,
                85,
                50,
                20,
                45,
                35,
                55,
                55
            ];


            const docDefinition = {
                pageSize: 'A4',
                pageOrientation: 'landscape',
                pageMargins: 10,
                content: [
                    {
                        text: 'Fusion Orthopedics',
                        style: 'title'
                    },
                    {
                        text: 'Itemized Sales Report',
                        style: 'subTitle'
                    },
                    {
                        text: daterange,
                        style: 'dateRange'
                    },
                    {
                        style: 'tableWrapper',
                        table: {
                            headerRows: 0,
                            // widths: Array(headers.length).fill('*'),
                            widths: widths,
                            body: tableBody
                        },
                        layout: {
                            fillColor: (rowIndex) => rowIndex === 0 ? '#000000' : null,
                            hLineColor: () => '#ddd',
                            vLineColor: () => '#ddd',
                            hLineWidth: () => 0.5,
                            vLineWidth: () => 0.5,
                            paddingLeft: () => 5,
                            paddingRight: () => 5,
                            paddingTop: () => 6,
                            paddingBottom: () => 6
                        }
                    }
                ],
                styles: {
                    title: {
                        fontSize: 18,
                        bold: true,
                        alignment: 'center',
                        margin: [0, 0, 0, 10]
                    },
                    subTitle: {
                        fontSize: 14,
                        bold: true,
                        alignment: 'center',
                        margin: [0, 0, 0, 10]
                    },
                    dateRange: {
                        fontSize: 10,
                        alignment: 'center',
                        margin: [0, 0, 0, 20]
                    },
                    tableWrapper: {
                        margin: [0, 0, 0, 0]
                    },
                    tableHeader: {
                        bold: true,
                        fontSize: 10,
                        color: '#FFFFFF',
                        fillColor: '#000000',
                        alignment: 'left'
                    },
                    tableCell: {
                        fontSize: 9,
                        color: '#fcb63a'
                    },
                    noData: {
                        fontSize: 11,
                        italics: true,
                        color: '#999999'
                    }
                },
                defaultStyle: {
                    fontSize: 10
                }
            };

            const randomId = Math.floor(100000 + Math.random() * 900000);
            pdfMake.createPdf(docDefinition).getBlob((blob) => {
                const blobUrl = URL.createObjectURL(blob);
                const file = new File([blob], `itemized-report-${randomId}.pdf`, { type: 'application/pdf' });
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

    const handleExport = async (e) => {
        e.preventDefault();
        setPdfLoading(true);
        const jsonFilters = localStorage.getItem('itemizesSalesReportData');
        if (!jsonFilters) return;

        const filters = JSON.parse(jsonFilters);
        const updatedFilters = { ...filters, docType: 'excel' };
        const res = await report.fetchFilteredItemizedSalesDocuments(updatedFilters);

        const fileUrl = res?.data?.file_url;

        if (!fileUrl) {
            console.error("No file URL found");
            return;
        }

        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", "itemized_sales_report.xlsx");
        link.setAttribute("target", "_blank");
        document.body.appendChild(link);

        link.click();
        link.remove();
        setPdfLoading(false);
        // const csvRows = [];

        // const csvSafe = (text) => {
        //     if (text == null) return '';
        //     const str = text.toString();
        //     if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        //         return `"${str.replace(/"/g, '""')}"`;
        //     }
        //     return str;
        // };

        // const headerRow = [
        //     'State',
        //     ...(showZip ? ['Zip'] : []),
        //     'Facility',
        //     'Facility PO #',
        //     'Type',
        //     'SO #',
        //     'Item Number',
        //     'Description',
        //     'Date',
        //     'Qty',
        //     'Unit Price',
        //     'Total',
        //     'Sales Rep',
        //     'Physician',
        // ];
        // csvRows.push(headerRow);

        // csvRows.push([]);

        // reports.forEach((item) => {
        //     const row = [
        //         csvSafe(item?.state),
        //         ...(showZip ? [csvSafe(item?.zipcode)] : []),
        //         csvSafe(item?.facility),
        //         csvSafe(item?.facility_po),
        //         csvSafe(item?.type),
        //         csvSafe(item?.so_num),
        //         csvSafe(item?.part_number),
        //         csvSafe(item?.part_description),
        //         csvSafe(item?.invoice_date),
        //         csvSafe(item?.qty),
        //         csvSafe(item?.unit_price),
        //         csvSafe(item?.total),
        //         csvSafe(item?.sales_rep),
        //         csvSafe(item?.physician),
        //     ];
        //     csvRows.push(row);
        //     csvRows.push([]);

        // });

        // const csvContent = csvRows.map(row => row.join(',')).join('\n');
        // const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        // const url = URL.createObjectURL(blob);

        // const link = document.createElement('a');
        // link.href = url;
        // link.setAttribute('download', 'ItemizedSalesReport.csv');
        // document.body.appendChild(link);
        // link.click();
        // document.body.removeChild(link);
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
                    {!responseData?.is_error_occured ? (
                        <>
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
                                            <h1 style={heading}>Fusion Orthopedddics</h1>
                                            <h4 style={headingH4}>Itemized Sales Report</h4>
                                            <h5 style={headingH5}>{dateRange}</h5>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            <div style={tableContentSec} className='tableContentSec'>
                                {reports?.length > 0 ? (
                                    <table style={tableContent} className="tableContent">
                                        <thead style={headerbg}>
                                            <tr>

                                                <th style={th}>Region</th>
                                                <th style={th}>State</th>
                                                {zipCodes &&
                                                    <th style={th}>Zip</th>
                                                }
                                                <th style={th}>Facility</th>
                                                <th style={th}>Facility PО #</th>
                                                <th style={th}>Type </th>
                                                <th style={th}>SO #</th>
                                                <th style={th}>Item Number</th>
                                                <th style={th}>Description</th>
                                                <th style={th}>DATE</th>
                                                <th style={th}>Qty</th>
                                                <th style={th}>Unit Price</th>
                                                <th style={th}>TOTAL</th>
                                                <th style={th}>Sales Rep</th>
                                                <th style={th}>Physician</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reports?.map((item, index) => (
                                                <tr key={index}>
                                                    <td style={border}><p style={textOrg}>{item?.na_region}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.state}</p></td>
                                                    {zipCodes &&
                                                        <td style={border}><p style={textOrg}>{item?.zipcode}</p></td>
                                                    }
                                                    <td style={border}><p style={textOrg}>{item?.facility}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.facility_po}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.type}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.so_num}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.part_number}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.part_description}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.invoice_date}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.qty}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.unit_price}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.total}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.sales_rep}</p></td>
                                                    <td style={border}><p style={textOrg}>{item?.physician}</p></td>
                                                </tr>
                                            ))}

                                        </tbody>

                                    </table>
                                ) : (
                                    <h4 style={center}>No data available</h4>
                                )}
                            </div>
                        </>
                    ) : (
                        <h4>Something went wrong!</h4>
                    )}
                </Card>


                {responseData && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-9999px',
                            left: '-9999px',
                        }}
                        ref={pdfRef}
                    >
                        <ItemizedSalesPdfContent responseData={responseData} />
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
                        <Typography variant='h4' component='span' >Itemized Sales Report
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


ItemizedSalesReport.getLayout = page => page;

ItemizedSalesReport.authGuard = false;
ItemizedSalesReport.guestGuard = false;

export default ItemizedSalesReport
