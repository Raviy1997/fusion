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
    IconButton, Menu, MenuItem, Typography
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import CustomTextField from 'src/@core/components/mui/text-field'
import { TextareaAutosize as BaseTextareaAutosize } from '@mui/base/TextareaAutosize';
import { DataGrid } from '@mui/x-data-grid'
import React, { useEffect, useRef, useState } from 'react'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { styled } from '@mui/material/styles'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder';
import { useSpinner } from 'src/context/SpinnerContext';
import { format } from 'date-fns'
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PdfContent from './pdf';
import { CustomFooter } from 'src/@core/layouts/utils';

// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }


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


const overrideRequest = () => {
    const pdfRef = useRef();
    const billFacility = useBillFacility()
    const { setLoading } = useSpinner()



    useEffect(() => {
        billFacility.fetchOverrideRequestOrders()
    }, [])


    const [anchorEl, setAnchorEl] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null)
    const [pdfLoading, setPdfLoading] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null)
    const [selectedEncryptedOrderId, setSelectedEncryptedOrderId] = useState(null)

    useEffect(() => {
        setLoading(billFacility.loading || pdfLoading);
    }, [billFacility.loading, pdfLoading]);


    const handleClick = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
        setSelectedOrderId(row.order_id)
        setSelectedEncryptedOrderId(row.encrypted_order_id)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    const pendingOrders = billFacility?.overrideRequest?.pending_orders || []
    const sortedPendingOrders = [...pendingOrders].sort((a, b) => {
        const aSo = String(a?.so_num || '');
        const bSo = String(b?.so_num || '');
        return bSo.localeCompare(aSo, undefined, { numeric: true });
    });

    const fusionAddress = billFacility?.overrideRequest?.fusion_address || null
    const orderPreview = billFacility.orderPreview?.data || null
    const orderPreviewSoData = orderPreview?.so;
    const orderPreviewSoFieldsData =
        orderPreviewSoData && Array.isArray(orderPreviewSoData) && orderPreviewSoData.length > 0
            ? orderPreviewSoData[0].fields
            : null;
    const rawResponse = billFacility?.pdfResponse?.data;
    const overrideRequestOrderDetails = billFacility?.overrideRequestOrderDetails?.sales_order_info || null;

    const columns = [
        {
            flex: 0.275,
            minWidth: 290,
            field: 'facility',
            headerName: 'Facility',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                {row.facility} <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.2,
            minWidth: 120,
            headerName: 'Facility PO',
            field: 'facilityPO',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.po_num}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'salesPerson',
            headerName: 'SalesPerson',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.salesman}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'total',
            headerName: 'Total',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary', display: 'flex', alignItems: 'center' }}>
                    <Icon icon="mdi:currency-usd" fontSize={17} />{params.row.total}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'surgeryDate',
            headerName: 'Surgery Date',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.surgery_date}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 110,
            field: 'doctor',
            headerName: 'Doctor',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.doctor}
                </Typography>
            )
        },
        {
            flex: 0.2,
            minWidth: 210,
            field: 'submitted',
            headerName: 'Submitted',
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params?.row?.last_updated ? format(new Date(params.row.last_updated), 'MM/dd/yyyy') : ''}
                </Typography>
            )
        },
        {
            flex: 0.125,
            minWidth: 200,
            headerName: '',
            sortable: false,
            renderCell: params => (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box className="sales-action">
                        <Button className="left-btn" variant='contained' onClick={() => handleClickOpenSalesReview(params.row)} >
                            <Icon icon='mdi:thumb-up' width={20} height={20} />
                            Approve
                        </Button>
                        <Button className="right-btn" variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={(e) => handleClick(e, params.row)}>
                            <Icon icon='mdi:chevron-down' width={20} height={20} />
                        </Button>
                    </Box>

                    <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}>
                        <MenuItem onClick={handleClickOpenPreviewOrder}>
                            <ListItemIcon>
                                <Icon icon='mdi:eye-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Preview' />
                        </MenuItem>
                        {/* {selectedRow?.is_this_metalogix_SO === "Yes"
                            ? [
                                <MenuItem key="pdf-metalogix" onClick={() => handleClickCreateMetalogixPdf('Metalogix')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Metalogix' />
                                </MenuItem>,
                                <MenuItem key="pdf-fusion" onClick={() => handleClickCreateMetalogixPdf('fusion')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Fusion' />
                                </MenuItem>
                            ]
                            : (
                                <MenuItem onClick={handleClickCreatePdf}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='Pdf' />
                                </MenuItem>
                            )
                        } */}

                        {selectedRow?.submission_type === 'LapiLock_No' ? (
                            <>
                                <MenuItem onClick={() => handleClickLapilockPdf('Condensed')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Condensed' />
                                </MenuItem>
                                <MenuItem onClick={() => handleClickLapilockPdf('Itemized')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Itemized' />
                                </MenuItem>
                            </>
                        ) : selectedRow?.is_this_mixed_metalogix_so === 'Yes' ? (
                            <>
                                <MenuItem onClick={() => handleClickCreateMetalogixPdf('Metalogix')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Metalogix' />
                                </MenuItem>
                                <MenuItem onClick={() => handleClickCreateMetalogixPdf('Fusion')}>
                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                    <ListItemText primary='PDF - Fusion' />
                                </MenuItem>
                            </>
                        ) : selectedRow?.submission_type === 'Lapilock-CodeOnly-ED' ? (
                            <MenuItem onClick={() => handleClickLapilockPdf('Lapilock-CodeOnly-ED')}>
                                <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                <ListItemText primary='PDF' />
                            </MenuItem>
                        ) : selectedRow?.submission_type === 'capcode' ? (
                            <MenuItem onClick={() => handleClickLapilockPdf('capcode')}>
                                <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                <ListItemText primary='PDF' />
                            </MenuItem>
                        ) : (
                            <MenuItem onClick={handleClickCreatePdf}>
                                <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                <ListItemText primary='PDF' />
                            </MenuItem>
                        )}


                        <MenuItem onClick={handleClickOpenEmailModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:email-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Email' />
                        </MenuItem>
                        <MenuItem onClick={handleClickOpenDuplicateOrder}>
                            <ListItemIcon>
                                <Icon icon='mdi:content-copy' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Duplicate' />
                        </MenuItem>
                        <MenuItem onClick={handleClickOpenDeleteOrder}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary=' Delete' />
                        </MenuItem>
                    </Menu>

                </Box >
            )
        },

    ]
    const [formData, setFormData] = useState({
        so_num: '',
        is_this_mixed_metalogix_so: '',
        to: '',
        cc: '',
        subject: '',
        messageBody: '',
        attachedFile: null,
    });

    useEffect(() => {
        if (selectedRow) {
            setFormData((prevData) => ({
                ...prevData,
                to: selectedRow?.customer_email || '',
                cc: billFacility?.overrideRequest?.rep_email || '',
                so_num: selectedOrderId || '',
                is_this_mixed_metalogix_so: selectedRow?.is_this_metalogix_SO || '',
                subject: 'Case from Fusion Orthopedics'
            }));
        }
    }, [selectedRow, billFacility?.salesWithoutPo]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData((prevData) => ({
            ...prevData,
            attachedFile: file,
        }));
    };


    const handleClickCreatePdf = async () => {
        const res = await billFacility.fetchSingleProductPdf(selectedEncryptedOrderId)
        setAnchorEl(null)
        // if (res.messageCode === 200) {

        // setTimeout(async () => {
        //     const input = pdfRef.current;
        //     const canvas = await html2canvas(input);
        //     const imgData = canvas.toDataURL('image/png');

        //     const pdf = new jsPDF('p', 'pt', 'a4');
        //     const imgProps = pdf.getImageProperties(imgData);
        //     const pdfWidth = pdf.internal.pageSize.getWidth();
        //     const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        //     pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        //     pdf.save(`Sales_Order_${selectedSoNumber}.pdf`);
        // }, 500);

        pdfCreated()
        // }
    }


    const handleClickCreateMetalogixPdf = async (type) => {
        const res = await billFacility.fetchMetalogixProductsPdf(selectedEncryptedOrderId, type);
        setAnchorEl(null)
        if (res) {

            // setTimeout(async () => {
            //     const input = pdfRef.current;
            //     const canvas = await html2canvas(input);
            //     const imgData = canvas.toDataURL('image/png');

            //     const pdf = new jsPDF('p', 'pt', 'a4');
            //     const imgProps = pdf.getImageProperties(imgData);
            //     const pdfWidth = pdf.internal.pageSize.getWidth();
            //     const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            //     pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            //     pdf.save(`Sales_Order_${selectedSoNumber}.pdf`);
            // }, 500);

            pdfCreated()
        }
    }

    const handleClickLapilockPdf = async (type) => {
        const res = await billFacility.fetchLapilockProductsPdf(selectedEncryptedOrderId, type);
        setAnchorEl(null);
        if (res) {
            pdfCreated();
        }
    }


    // const pdfCreated = async (triggeredFromEmailModal = false) => {
    //     setPdfLoading(true);

    //     const waitForPdfContentToRender = () =>
    //         new Promise((resolve) => {
    //             const interval = setInterval(() => {
    //                 const input = pdfRef.current;
    //                 if (input && input.offsetHeight > 0) {
    //                     clearInterval(interval);
    //                     resolve(input);
    //                 }
    //             }, 100);
    //         });

    //     const waitForImagesToLoad = async (element) => {
    //         const imgs = element.getElementsByTagName('img');
    //         return Promise.all(
    //             [...imgs].map((img) =>
    //                 img.complete
    //                     ? Promise.resolve()
    //                     : new Promise((resolve) => {
    //                         img.onload = img.onerror = resolve;
    //                     })
    //             )
    //         );
    //     };
    //     try {
    //         const input = await waitForPdfContentToRender();
    //         if (input) {
    //             await waitForImagesToLoad(input);

    //             const canvas = await html2canvas(input, {
    //                 scale: 2,
    //                 useCORS: true,
    //                 backgroundColor: "#ffffff",
    //             });

    //             const imgData = canvas.toDataURL('image/png');

    //             if (!imgData.startsWith("data:image/png")) {
    //                 console.error("Corrupt image data", imgData.slice(0, 50));
    //                 return;
    //             }

    //             // const pdf = new jsPDF('p', 'pt', 'a4');
    //             // const pdfWidth = pdf.internal.pageSize.getWidth();
    //             // const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    //             // const horizontalPadding = 15;

    //             // pdf.addImage(imgData, 'PNG', horizontalPadding, 0, pdfWidth, pdfHeight);
    //             const pdf = new jsPDF('p', 'pt', 'a4');
    //             const pdfWidth = pdf.internal.pageSize.getWidth();
    //             const horizontalPadding = 40;

    //             const imgWidth = pdfWidth - horizontalPadding * 2;
    //             const imgHeight = (canvas.height * imgWidth) / canvas.width;

    //             pdf.addImage(imgData, 'PNG', horizontalPadding, 0, imgWidth, imgHeight);

    //             // pdf.save(`sales-order-${selectedSoNumber}.pdf`);

    //             const pdfBlob = pdf.output('blob');
    //             const pdfFileName = `sales-order-${selectedRow?.so_num}.pdf`;
    //             const file = new File([pdfBlob], pdfFileName, { type: 'application/pdf' });

    //             setFormData(prev => ({
    //                 ...prev,
    //                 attachedFile: file
    //             }))

    //             const blobUrl = pdf.output('bloburl');
    //             if (!triggeredFromEmailModal) {
    //                 window.open(blobUrl);
    //             }

    //         }
    //     }
    //     finally {
    //         setPdfLoading(false);
    //     }
    // }

    const pdfCreated = async (triggeredFromEmailModal = false) => {
        setPdfLoading(true);

        // Wait until the PDF content is rendered
        const waitForPdfContentToRender = () =>
            new Promise((resolve) => {
                const interval = setInterval(() => {
                    const input = pdfRef.current;
                    if (input && input.offsetHeight > 0) {
                        clearInterval(interval);
                        resolve(input);
                    }
                }, 100);
            });

        // Wait for all images inside the content to load
        const waitForImagesToLoad = async (element) => {
            const imgs = element.getElementsByTagName("img");
            return Promise.all(
                [...imgs].map(
                    (img) =>
                        img.complete ||
                        new Promise((resolve) => {
                            img.onload = img.onerror = resolve;
                        })
                )
            );
        };

        // Get dynamic padding for a page slice
        const getDynamicPadding = (element, sliceStart, sliceHeight) => {
            const children = Array.from(element.children);

            // Top padding: distance from start of slice to first visible child
            const firstVisibleChild = children.find(
                (child) =>
                    child.offsetTop + child.offsetHeight > sliceStart
            );
            const topPadding = firstVisibleChild
                ? firstVisibleChild.offsetTop - sliceStart
                : 0;

            // Bottom padding: distance from last visible child to end of slice
            const lastVisibleChild = children.reverse().find(
                (child) =>
                    child.offsetTop < sliceStart + sliceHeight
            );
            const bottomPadding = lastVisibleChild
                ? sliceStart + sliceHeight - (lastVisibleChild.offsetTop + lastVisibleChild.offsetHeight)
                : 0;

            return { topPadding, bottomPadding };
        };

        try {
            const input = await waitForPdfContentToRender();
            if (!input) return;

            await waitForImagesToLoad(input);

            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff",
            });

            const pdf = new jsPDF("p", "pt", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            const horizontalPadding = 15;
            const topPadding = 35;
            const bottomPadding = 37;

            const imgWidth = pdfWidth - horizontalPadding * 2;
            const usablePageHeightPts = pdfHeight - topPadding - bottomPadding;
            let renderedHeight = 0;

            while (renderedHeight < canvas.height) {
                const sliceHeightPx = Math.min(
                    (canvas.width * usablePageHeightPts) / imgWidth,
                    canvas.height - renderedHeight
                );

                const pageCanvas = document.createElement("canvas");
                pageCanvas.width = canvas.width;
                pageCanvas.height = sliceHeightPx;

                const ctx = pageCanvas.getContext("2d");
                ctx.drawImage(
                    canvas,
                    0,
                    renderedHeight,
                    canvas.width,
                    sliceHeightPx,
                    0,
                    0,
                    canvas.width,
                    sliceHeightPx
                );

                const imgData = pageCanvas.toDataURL("image/jpeg", 0.7);

                const imgHeightOnPage = (sliceHeightPx * imgWidth) / canvas.width;

                pdf.addImage(
                    imgData,
                    "JPEG",
                    horizontalPadding,
                    topPadding,
                    imgWidth,
                    imgHeightOnPage
                );

                renderedHeight += sliceHeightPx;

                if (renderedHeight < canvas.height) {
                    pdf.addPage();
                }
            }



            const blobUrl = pdf.output("bloburl");
            if (!triggeredFromEmailModal) {
                window.open(blobUrl);
            }
        } finally {
            setPdfLoading(false);
        }
    };


    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [approvedPrices, setApprovedPrices] = useState({})


    const [openDeleteOrderModal, setOpenDeleteOrderModal] = useState(false)
    const [openEditItemsModal, setOpenEditItemsModal] = useState(false)
    const [openEditOrderModal, setOpenEditOrderModal] = useState(false)


    const handleOpenDeleteOrderModal = () => setOpenDeleteOrderModal(true)
    const handleCloseDeleteOrderModal = () => setOpenDeleteOrderModal(false)


    const handleOpenEditItemsModal = () => setOpenEditItemsModal(true)
    const handleCloseEditItemsModal = () => setOpenEditItemsModal(false)

    const handleOpenEditOrderModal = () => setOpenEditOrderModal(true)
    const handleCloseEditOrderModal = () => setOpenEditOrderModal(false)



    const [openSalesReview, setOpenSalesReview] = useState(false)

    const handleClickOpenSalesReview = async (row) => {
        setSelectedRow(row)
        const res = await billFacility.fetchOverrideRequestOrderDetails(row?.so_num)
        if (res.messageCode === 200) {
            setAnchorEl(null)
            setOpenSalesReview(true)
        }
    }
    const handleClickCloseSalesReview = () => {
        setOpenSalesReview(false)
    }

    const [openDeleteOrder, setOpenDeleteOrder] = useState(false)
    const handleClickOpenDeleteOrder = () => {
        setAnchorEl(null)
        setOpenDeleteOrder(true)
    }

    const handleClickCloseDeleteOrder = () => setOpenDeleteOrder(false)

    const [openDeniedOverrideRequest, setOpenDeniedOverrideRequest] = useState(false)
    const handleClickOpenDeniedOverrideRequest = () => {
        setAnchorEl(null)
        handleClickCloseSalesReview()
        setOpenDeniedOverrideRequest(true)
    }

    const handleClickCloseDeniedOverrideRequest = () => {
        setSelectedRow(null)
        setOpenDeniedOverrideRequest(false)
    }


    const [openDuplicateOrder, setOpenDuplicateOrder] = useState(false)
    const handleClickOpenDuplicateOrder = () => {
        setAnchorEl(null)
        setOpenDuplicateOrder(true)
    }
    const handleClickCloseDuplicateOrder = () => setOpenDuplicateOrder(false)

    const [openPreviewOrder, setOpenPreviewOrder] = useState(false)
    const handleClickOpenPreviewOrder = async () => {
        const res = await billFacility.fetchOrderPreview(selectedOrderId)
        if (res.messageCode === 200) {
            setAnchorEl(null)
            setOpenPreviewOrder(true)
        }
    }
    const handleClickClosePreviewOrder = () => setOpenPreviewOrder(false)

    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = () => {
        setAnchorEl(null)
        setOpenEmailModal(true)
    }
    const handleClickCloseEmailModal = () => {
        setSelectedRow(null)
        setOpenEmailModal(false)
        setFormData({
            so_num: '',
            is_this_mixed_metalogix_so: '',
            to: '',
            cc: '',
            subject: '',
            messageBody: '',
            attachedFile: null,
        })
    }

    const handleCreateDuplicateOrder = async () => {
        const res = await billFacility.createDuplicateOrderPo({
            pageName: 'overrider-requests',
            soNum: selectedRow?.order_id
        })
        if (res.messageCode === 200) {
            handleClickCloseDuplicateOrder()
            setSelectedRow(null)
            // billFacility.fetchSalesWithoutPo()
            // route.push('/sales/orders-without-po/')
        }
    }

    const handleDeleteSalesOrder = async () => {
        const res = await billFacility.deleteSalesOrderWithoutPo(selectedRow?.so_num)
        if (res.messageCode === 200) {
            handleClickCloseDeleteOrder()
            setSelectedRow(null)
            billFacility.fetchOverrideRequestOrders()
        }
    }


    const handleSend = async (e) => {
        e.preventDefault();

        const {
            so_num,
            is_this_mixed_metalogix_so,
            to,
            cc,
            subject,
            messageBody,
            attachedFile
        } = formData;

        const res = await billFacility.sendEmailOrder({
            so_num,
            is_this_mixed_metalogix_so,
            to_email: to,
            cc_email: cc,
            subject,
            message: messageBody,
            attachment: attachedFile
        });

        if (res) {
            handleClickCloseEmailModal()
        }
    };

    const handleSearch = value => {
        setSearchText(value)

        if (!value) {
            setFilteredData([])
            return
        }

        const lowercasedValue = value.toLowerCase()

        const filtered = sortedPendingOrders.filter(order =>
            // order.so_num?.toString().toLowerCase().includes(lowercasedValue) ||
            // order.custom_so?.toString().toLowerCase().includes(lowercasedValue) ||
            order.facility?.toLowerCase().includes(lowercasedValue)
            // order.salesman?.toLowerCase().includes(lowercasedValue) ||
            // order.po_num?.toString().toLowerCase().includes(lowercasedValue)
        )

        setFilteredData(filtered)
    }

    const handlePriceChange = (productNumber, value) => {
        setApprovedPrices(prev => ({
            ...prev,
            [productNumber]: value
        }))
    }

    const handleApprove = async () => {
        // Continue with submission logic here

        const res = await billFacility.approvedOverrideRequestOrder(selectedRow?.so_num, approvedPrices)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickCloseSalesReview()
            setApprovedPrices({})
            billFacility.fetchOverrideRequestOrders()
        }
    }

    const handleDenied = async () => {
        // handleClickOpenDeniedOverrideRequest()

        const res = await billFacility.deniedOverrideRequestOrder(selectedRow?.so_num)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickCloseDeniedOverrideRequest()
            billFacility.fetchOverrideRequestOrders()
        }
    }

    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={2} className="general-title"
                    >
                        <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                            Override Requests
                        </Typography>

                    </Box>


                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={filteredData?.length || sortedPendingOrders?.length} />,
                                toolbar: QuickSearchToolbar,
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {searchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={searchText ? filteredData : sortedPendingOrders}
                            getRowId={row => row?.so_num}
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleSearch(''),
                                    onChange: event => handleSearch(event.target.value)
                                }
                            }}
                        />
                    </Box>
                </CardContent>
            </Card>


            <Dialog
                className="lg-modal-popup"
                open={openSalesReview}
                onClose={handleClickCloseSalesReview}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Override Price Request for {overrideRequestOrderDetails?.facility_name}
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseSalesReview}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, mb: 5 }}>
                        <Typography variant='div' component='p'>
                            <b>Facility Name : </b>{overrideRequestOrderDetails?.facility_name} </Typography>
                        <Typography variant='div' component='p'>
                            <b>Rep Name : </b>{overrideRequestOrderDetails?.rep_name}  </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, mb: 5 }}>
                        <Typography variant='div' component='p'>
                            <b>Distributor: </b> {overrideRequestOrderDetails?.distributor}</Typography>
                        <Typography variant='div' component='p'>
                            <b>Rep Phone:</b> {overrideRequestOrderDetails?.rep_phone}</Typography>
                    </Box>

                    <table class="table overrideRequest">
                        <thead>
                            <tr>
                                <th>Part Number </th>
                                <th>Product Description</th>
                                <th>QTY</th>
                                <th>Original Price</th>
                                <th>Requested Price</th>
                                <th>Approved Price</th>
                            </tr>
                        </thead>
                        <tbody id="products-info">
                            {overrideRequestOrderDetails?.products?.map((item, index) => (
                                <tr key={index}>
                                    <td>{item?.productNumber}</td>
                                    <td>{item?.productDescription}</td>
                                    <td>{item?.qty}</td>
                                    <td>{item?.original_price}</td>
                                    <td>{item?.requested_price}</td>
                                    <td>
                                        <div class="input-group">
                                            <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                            <CustomTextField
                                                fullWidth
                                                sx={{ mb: 6 }}
                                                value={approvedPrices[item?.productNumber] || ''}
                                                onChange={(e) => handlePriceChange(item?.productNumber, e.target.value)}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/* <tr>
                                <td>HT-10-1120-S</td>
                                <td>Extra Small PIP Implant (Sterile)</td>
                                <td>1</td>
                                <td>2750.00</td>
                                <td>30.00</td>
                                <td>
                                    <div class="input-group">
                                        <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                        <CustomTextField
                                            fullWidth
                                            sx={{ mb: 6 }}
                                        />
                                    </div>
                                </td>
                            </tr>

                            <tr>
                                <td>CD-LL-9002-SC</td>
                                <td>YOCO Lapidus Single Conmed (sterile)</td>
                                <td>1</td>
                                <td>1450.00</td>
                                <td>20.00</td>
                                <td>
                                    <div class="input-group">
                                        <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                        <CustomTextField
                                            fullWidth
                                            sx={{ mb: 6 }}
                                        />
                                    </div>
                                </td>
                            </tr> */}
                        </tbody>
                    </table>


                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5, display: 'flex', justifyContent: 'center' }}>
                    <Button variant='contained' type='submit' onClick={handleApprove}>Approve</Button>
                    <Button variant='outlined' className='custom-danger-btn' onClick={handleClickOpenDeniedOverrideRequest}>Denied</Button>
                </DialogActions >
            </Dialog >


            {/* ORDER PREVIEW */}
            <Dialog
                className="lg-modal-popup"
                open={openPreviewOrder}
                onClose={handleClickClosePreviewOrder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                        Preview Order
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickClosePreviewOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Box className="pdfSec">
                        <table>
                            <tbody>
                                <tr>
                                    <td>
                                        <table className="innerTable">
                                            <thead></thead>
                                            <tbody>
                                                <tr>
                                                    <td>
                                                        <div className="logo"><img src="/images/pages/fusion-orthopedics-logo.png" /></div>
                                                    </td>
                                                    <td>
                                                        <h1 className='textCenter'>Case</h1></td>
                                                    <td >
                                                        <p className='address'>{fusionAddress?.address_name} <br />
                                                            {fusionAddress?.address}<br />
                                                            {fusionAddress?.city}, {fusionAddress?.state} {fusionAddress?.zip_code}<br />
                                                            Fax: {fusionAddress?.fax}</p>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <table className="tableContent">
                                            <tbody>
                                                <tr>
                                                    <td colSpan="3" className='alignTop'><p><b>Patient Number and Initials : </b> {orderPreviewSoData?.patient_initials_number}</p> </td>
                                                    <td colSpan="3">
                                                        <p><b>PO Number : </b>{orderPreviewSoData && orderPreviewSoData?.po_num}</p>
                                                        <p><b>Doctor : </b>{orderPreviewSoData && orderPreviewSoData?.physician_name}</p>
                                                        <p><b>Surgery Date : </b>{orderPreviewSoData && orderPreviewSoData?.surgery_date}</p>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td colSpan="3"><p><b>Distributor : </b> {orderPreviewSoData && orderPreviewSoData?.location_group_name}</p> </td>
                                                    <td colSpan="3"><p><b>Tray SN : </b>{orderPreviewSoData && orderPreviewSoData?.tray_number}</p> </td>
                                                </tr>
                                                <tr>

                                                    <td colSpan="3"><p><b>Facility Name : </b>{orderPreviewSoData && orderPreviewSoData?.customer_name}</p> </td>
                                                    <td colSpan="3"><p><b>Rep. Name : </b> {orderPreviewSoData && orderPreviewSoData?.salesman_full_name}</p> </td>
                                                </tr>
                                                <tr>

                                                    <td colSpan="3"><p><b>Facility Phone : </b>{orderPreviewSoData && orderPreviewSoData?.customer_contact}</p> </td>
                                                    <td colSpan="3" ><p><b>Rep. Phone : </b>{orderPreviewSoData?.rep_phone}</p> </td>
                                                </tr>
                                                <tr>
                                                    <td colSpan="3"><p><b>Facility Email : </b>{orderPreviewSoData && orderPreviewSoData?.customer_email}</p> </td>
                                                    <td colSpan="3"><p><b>Rep. Email  : </b>  {orderPreviewSoData?.rep_email}</p> </td>

                                                </tr>
                                                <tr>

                                                    <td colSpan="3"><p><b>Facility Bill To Address : </b><br />
                                                        {orderPreviewSoData && orderPreviewSoData?.bill_to_name}<br />
                                                        {orderPreviewSoData && orderPreviewSoData?.bill_to_address}<br />
                                                        {orderPreviewSoData && orderPreviewSoData?.bill_to_city}, {orderPreviewSoData && orderPreviewSoData?.bill_to_state} {orderPreviewSoData && orderPreviewSoData?.bill_to_zip} < br />
                                                        {/* {orderPreviewSoData && orderPreviewSoData?.billToCountry} */}
                                                    </p> </td>
                                                    <td colSpan="3" className='alignTop'><p><b>External Note  : </b>  {orderPreviewSoData && orderPreviewSoData?.external_note}</p> </td>
                                                </tr>
                                                <tr>
                                                    <th className='border textCenter'><p><b>Part Number</b></p></th>
                                                    <th className='border textCenter'><p><b>GTIN Number</b></p></th>
                                                    <th className='border textCenter'><p><b>Product <br />Description</b></p></th>
                                                    <th className='border textCenter'><p><b>Price</b></p></th>
                                                    <th className='border textCenter'><p><b>QTY</b></p></th>
                                                    <th className='border textCenter'><p><b>Extension</b></p></th>
                                                </tr>
                                                {orderPreview?.products?.map((item, index) => (
                                                    <tr key={index}>
                                                        <td className='border textCenter'><p>{item?.part_number}</p></td>
                                                        <td className='border textCenter'><p>{item?.upc}</p></td>
                                                        <td className='border textCenter'><p>{item?.part_description}</p></td>
                                                        <td className='border textCenter'><p>{item?.unit_price}</p></td>
                                                        <td className='border textCenter'><p>{item?.qty}</p></td>
                                                        <td className='border textCenter'><p>{item?.total_price}</p></td>
                                                    </tr>
                                                ))}

                                                <tr>
                                                    <td className='border textLeft' colSpan="4"><p>Standard Day Air or Applicable Fees for 2nd day and Overnight may apply.</p></td>
                                                    <td className='border textCenter'><p>Shipping /Handling</p></td>
                                                    <td className='border textCenter'><p>{orderPreview?.fees}</p></td>
                                                </tr>
                                                <tr>
                                                    <td className='border textCenter' colSpan="4"></td>
                                                    <td className='border textCenter'><p><b>Total</b></p></td>
                                                    <td className='border textCenter'><p><b>{orderPreview?.total}</b></p></td>
                                                </tr>
                                                <tr>
                                                    <td className='border' colSpan="3"><p>Customer Signature:</p>
                                                        <p className='signature'><img src={orderPreviewSoData && orderPreviewSoData?.signature} /></p>
                                                        <p> Signed on {orderPreviewSoData?.signature_time ? new Date(orderPreviewSoData.signature_time).toISOString().split('T')[0] : ''}</p>
                                                    </td>
                                                    <td className='border' colSpan="3"><p>SEND PO: ORDERS@FUSIONORTHOPEDICS.COM</p></td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </Box>
                </DialogContent>
            </Dialog >


            {/* DUPLICATE ORDER */}
            <Dialog
                open={openDuplicateOrder}
                onClose={handleClickCloseDuplicateOrder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Duplicate Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseDuplicateOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}> Are you sure ? This will re-created this case!

                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseDuplicateOrder} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleCreateDuplicateOrder}>Yes</Button>
                </DialogActions >
            </Dialog >


            {/* SEND ORDER IN EMAIL */}
            <Dialog
                open={openEmailModal}
                onClose={handleClickCloseEmailModal}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                        Email Order
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseEmailModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent >
                    <Typography variant='h4' component='span' >Test 215 Surgery Center - 04/25/2025</Typography>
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

                        <FormLabel component="legend">Attached File</FormLabel>
                        <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '16px', mb: 4 }}>
                            <Icon icon="mdi:file-pdf-box" fontSize="30px" /> {formData.attachedFile?.name || 'No file selected'}
                        </Box>
                        <TextField
                            type="file"
                            fullWidth
                            className="custom-file-label"
                            variant="outlined"
                            sx={{ mb: 2 }}
                            onChange={handleFileChange}
                        />
                    </form>




                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseEmailModal} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleSend}> Send</Button>
                </DialogActions >

            </Dialog >


            {/* DELETE ORDER */}
            <Dialog
                open={openDeleteOrder}
                onClose={handleClickCloseDeleteOrder}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Delete Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeleteOrder}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure ? This will permanently delete this case!
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseDeleteOrder} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleDeleteSalesOrder}>Yes</Button>
                </DialogActions >
            </Dialog >


            {/* DENIED PRICING OVERRIDE REQUEST */}
            <Dialog
                open={openDeniedOverrideRequest}
                onClose={handleClickCloseDeniedOverrideRequest}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#EA5455" }}>
                    <Typography variant='h6' component='span' color="white">
                        Denied Pricing Override Request
                    </Typography>
                    <CustomCloseButton className="cus-secondary-redclose" aria-label='close' onClick={handleClickCloseDeniedOverrideRequest}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure to denide this override request ?</Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseDeniedOverrideRequest} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleDenied}>Yes</Button>
                </DialogActions>
            </Dialog>


            {rawResponse && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '-9999px',
                        left: '-9999px',
                    }}
                >
                    <PdfContent ref={pdfRef} orderPreview={rawResponse} fusionAddress={fusionAddress} />
                </Box>
            )}

        </div >
    )
}

export default overrideRequest
