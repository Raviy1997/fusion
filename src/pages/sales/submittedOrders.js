import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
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
    IconButton, Menu, MenuItem, Typography, Grid,
    Chip,
    InputLabel,
    Select,
    Divider,
    TablePagination,
    InputAdornment,
    ListSubheader
} from '@mui/material'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { DataGrid } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { format, startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays, addMonths } from 'date-fns'
import addDays from 'date-fns/addDays'
import { DateRangePicker } from 'rsuite';
import CustomTextField from 'src/@core/components/mui/text-field'
import "react-datepicker/dist/react-datepicker.css";
import { styled } from '@mui/material/styles'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import { useSpinner } from 'src/context/SpinnerContext'
import { useRouter } from 'next/router'
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PdfContent from './pdf'
import { CustomFooter } from 'src/@core/layouts/utils'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { MaterialReactTable } from 'material-react-table'

const dataGridStyles = {
    '& .MuiDataGrid-columnHeaderTitle': {

    }
}



const submittedOrders = () => {
    const billFacility = useBillFacility()
    const { setLoading } = useSpinner()
    const route = useRouter()
    const pdfRef = useRef();
    const containerRef = useRef(null)


    const reports = useSalesReports()
    const prevIdsRef = useRef([]);
    const didMountRef = useRef(false);



    useEffect(() => {
        billFacility.fetchSalesWithPo()
        // billFacility.fetchBillFacilities()
    }, [])

    const defaultOrders = [...(billFacility?.salesWithPo?.data?.orders || [])].sort(
        (a, b) => Number(b.so_num) - Number(a.so_num)
    )

    const fusionAddress = billFacility?.salesWithPo?.data?.fusion_address || null
    const orderPreview = billFacility.orderPreview?.data || null
    const orderPreviewSoData = orderPreview?.so || null;

    const locationGroupsData = billFacility?.salesWithPo?.data?.location_groups || [];
    const allLocationGroupIds = billFacility?.salesWithPo?.data?.all_location_group_ids

    const isSalesRep = billFacility?.salesWithPo?.data?.my_role === 'Sales Rep'
    const myRole = billFacility?.salesWithPo?.data?.my_role
    const selectedLgId = billFacility?.salesWithPo?.data?.selected_lg_id
    const selectedSalesPersonRaw = billFacility?.salesWithPo?.data?.selected_sales_person;
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = billFacility?.salesWithPo?.data?.sales_persons || [];
    const filteredOrders = billFacility?.filteredSalesWithPo?.orders || [];

    // const finalOrders = filteredOrders.length > 0
    //     ? [...filteredOrders].sort((a, b) => Number(b.so_num) - Number(a.so_num))
    //     : defaultOrders;

    const selectedLocation = locationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
    );

    const selectedSalesPersonId = selectedSalesPersonRaw?.replace(/[\[\]']+/g, '') || '';

    const orderPreviewSoFieldsData =
        orderPreviewSoData && Array.isArray(orderPreviewSoData) && orderPreviewSoData.length > 0
            ? orderPreviewSoData[0].fields
            : null;
    const rawResponse = billFacility?.pdfResponse?.data;
    const csvRespone = billFacility?.exportCsvResponse?.data;


    const [anchorEl, setAnchorEl] = useState(null)

    const handleClick = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
        setSelectedSoNumber(row.so_num)
        setSelectedEncryptedOrderId(row.encrypted_order_id)
        setSelectedOrderId(row.order_id)
    }

    const handleClose = () => {
        setAnchorEl(null)
        setSelectedRow(null)
        setSelectedSoNumber(null)
    }
    const [startDate, setStartDate] = useState(startOfMonth(new Date()));
    const [endDate, setEndDate] = useState(endOfMonth(new Date()));
    const [startDateRange, setStartDateRange] = useState(startOfMonth(new Date()));
    const [endDateRange, setEndDateRange] = useState(endOfMonth(new Date()));
    const [pdfLoading, setPdfLoading] = useState(false);
    const [csvLoading, setCsvLoading] = useState(false);
    const [selectedPreset, setSelectedPreset] = useState(null)

    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
    const [isFilteringApplied, setIsFilteringApplied] = useState(false);

    const [distributorSearchTerm, setDistributorSearchTerm] = useState('');
    const [salesPersonSearchTerm, setSalesPersonSearchTerm] = useState('');

    const handleOnChange = dates => {
        const [start, end] = dates
        setStartDate(start)
        setEndDate(end)
    }

    const handleOnChangeRange = dates => {
        const [start, end] = dates
        setStartDateRange(start)
        setEndDateRange(end)
    }


    const CustomInput = forwardRef((props, ref) => {
        const startDate = format(props.start, 'MM/dd/yyyy');
        const endDate = props.end !== null ? format(props.end, 'MM/dd/yyyy') : '';

        const value = `${startDate} ${endDate}`.trim();

        return (
            <CustomTextField
                inputRef={ref}
                label={props.label || ''}
                {...props}
                value={value}
            />
        );
    });


    useEffect(() => {
        setLoading(billFacility.loading || pdfLoading || csvLoading || reports.loading);
    }, [billFacility.loading, pdfLoading, csvLoading, reports.loading]);


    // const columns = [
    //     {
    //         flex: 0.15,
    //         field: 'status',
    //         headerName: 'Status',
    //         renderCell: params => {
    //             const { row } = params
    //             const isPendingApproval = row.status_title === 'Pending Approval'
    //             const isPending = row.order_status === 'Pending'

    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    //                     <Box
    //                         sx={{
    //                             px: 5,
    //                             py: 0.5,
    //                             borderRadius: '8px',
    //                             backgroundColor: isPendingApproval ? 'error.main' : 'primary.main',
    //                             color: 'white',
    //                             fontSize: 14,
    //                             fontWeight: 500,
    //                             display: 'flex',
    //                             alignItems: 'center',
    //                             minHeight: 25,
    //                             borderRadius: '3px',
    //                             minWidth: 20,
    //                             justifyContent: 'center'
    //                         }}
    //                         title={row.status_title}
    //                     >
    //                         {row.status_code}
    //                     </Box>
    //                     {isPending && (
    //                         <Box component="span" title="Override Request">
    //                             <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
    //                         </Box>
    //                     )}
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.10,
    //         type: 'toLocationGroup',
    //         minWidth: 120,
    //         headerName: 'SO #',
    //         field: 'start_date',
    //         valueGetter: params => new Date(params.value),
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.order_id}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.37,
    //         minWidth: 110,
    //         field: 'salesPerson',
    //         headerName: 'Facility',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.facility}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'items',
    //         headerName: 'Salesperson',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.salesman}
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'facilityPO',
    //         headerName: 'Facility PO',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.po_num}
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'physician',
    //         headerName: 'Physician',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.physician_name}
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'total',
    //         headerName: 'Total',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 ${params.row.total}
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'surgeryDate',
    //         headerName: 'Surgery Date',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.surgery_date}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'submitted',
    //         headerName: 'Submitted',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params?.row?.last_updated ? format(new Date(params.row.last_updated), 'MM/dd/yyyy') : ''}
    //             </Typography>
    //         )
    //     },

    //     {
    //         flex: 0.125,
    //         field: 'actions',
    //         minWidth: 200,
    //         headerName: '',
    //         sortable: false,
    //         renderCell: params => (
    //             <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //                 <Button variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={(event) => handleClick(event, params.row)}>
    //                     Actions
    //                     <Icon icon='mdi:chevron-down' width={20} height={20} />
    //                 </Button>
    //             </Box>
    //         )
    //     },

    // ]

    const columns = useMemo(() => [
        {
            accessorFn: row => row.status_title || '',
            id: 'status',
            header: 'Status',
            size: 20,
            Cell: ({ row }) => {
                const isPendingApproval = row.original.status_title === 'Pending Approval';
                const isPending = row.original.order_status === 'Pending';

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                            sx={{
                                px: 5,
                                py: 0.5,
                                borderRadius: '3px',
                                backgroundColor: isPendingApproval ? 'error.main' : 'primary.main',
                                color: 'white',
                                fontSize: 14,
                                fontWeight: 500,
                                display: 'flex',
                                alignItems: 'center',
                                minHeight: 25,
                                minWidth: 20,
                                justifyContent: 'center',
                            }}
                            title={row.original.status_title}
                        >
                            {row.original.status_code}
                        </Box>
                        {isPending && (
                            <Box component="span" title="Override Request">
                                <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
                            </Box>
                        )}
                    </Box>
                );
            },
        },
        {
            accessorFn: row => row.order_id || '',
            id: 'order_id',
            header: 'SO #',
            size: 50,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.order_id}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.facility || '',
            id: 'facility',
            header: 'Facility',
            size: 200,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.facility}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.salesman || '',
            id: 'salesman',
            header: 'Salesperson',
            size: 150,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.salesman}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.po_num || '',
            id: 'po_num',
            header: 'Facility PO',
            size: 150,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.po_num}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.physician_name || '',
            id: 'physician_name',
            header: 'Physician',
            size: 150,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.physician_name}
                </Typography>
            ),
        },
        {
            accessorFn: (row) => Number(row.total) || 0,
            id: 'total',
            header: 'Total',
            size: 120,
            Cell: ({ row }) => (
                <Typography
                    variant="body2"
                    sx={{ color: 'text.primary', display: 'flex', alignItems: 'flex-start' }}
                >
                    <Icon icon="mdi:currency-usd" fontSize={17} />
                    {row.original.total}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.surgery_date || '',
            id: 'surgery_date',
            header: 'Surgery Date',
            size: 130,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.surgery_date}
                </Typography>
            ),
        },
        {
            accessorFn: row => row.last_updated ? format(new Date(row.last_updated), 'MM/dd/yyyy') : '',
            id: 'last_updated',
            header: 'Submitted',
            size: 130,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    {row.original.last_updated ? format(new Date(row.original.last_updated), 'MM/dd/yyyy') : ''}
                </Typography>
            ),
        },
        // {
        //     id: 'actions',
        //     header: '',
        //     size: 200,
        //     enableSorting: false,
        //     Cell: ({ row }) => (
        //         <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        //             <Button
        //                 variant="contained"
        //                 onClick={(event) => handleClick(event, row.original)}
        //                 endIcon={<Icon icon="mdi:chevron-down" width={20} height={20} />}
        //             >
        //                 Actions
        //             </Button>
        //         </Box>
        //     ),
        // },
    ], []);



    const [roleReady, setRoleReady] = useState(false);

    const [data] = useState(rows)
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [selectedSoNumber, setSelectedSoNumber] = useState(null)
    const [selectedOrderId, setSelectedOrderId] = useState(null)
    const [selectedEncryptedOrderId, setSelectedEncryptedOrderId] = useState(null)
    const [selectedEncryptedSoNumber, setSelectedEncryptedSoNumber] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null);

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
            const customSo = selectedRow?.custom_so || ''
            const originalSo = selectedRow?.so_num || ''
            const finalSoNum = customSo.includes('P-') ? customSo : originalSo


            setFormData((prevData) => ({
                ...prevData,
                to: selectedRow?.customer_email || '',
                cc: billFacility?.salesWithPo?.data?.rep_email || '',
                // so_num: finalSoNum || '',
                so_num: selectedRow?.order_id || '',
                is_this_mixed_metalogix_so: selectedRow?.is_this_metalogix_SO || '',
                subject: 'Sales Order from Fusion Orthopedics'
            }));
        }
    }, [selectedRow, billFacility?.salesWithoutPo]);

    useEffect(() => {
        if (myRole && myRole !== 'Admin') {
            setRoleReady(true);
        }
    }, [myRole]);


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

    const finalOrders = isFilteringApplied
        ? [...filteredOrders].sort((a, b) => Number(b.so_num) - Number(a.so_num))
        : defaultOrders;

    const displayOrders = searchText ? filteredData : finalOrders;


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

        const newErrors = {};
        if (!to?.trim()) newErrors.to = "To email is required";

        setEmailErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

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
            handleClickCloseRequestEdit()
        }
    };

    const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false)
    const [emailErrors, setEmailErrors] = useState({});

    const handleOpenViewDetailsModal = () => {
        setOpenViewDetailsModal(true)
        setAnchorEl(null)
    }
    const handleCloseViewDetailsModal = () => setOpenViewDetailsModal(false)


    const [openSalesReview, setOpenSalesReview] = useState(false)
    const handleClickOpenSalesReview = () => setOpenSalesReview(true)
    const handleClickCloseSalesReview = () => setOpenSalesReview(false)

    const [openDeleteOrder, setOpenDeleteOrder] = useState(false)
    const handleClickOpenDeleteOrder = () => setOpenDeleteOrder(true)
    const handleClickCloseDeleteOrder = () => setOpenDeleteOrder(false)

    const [openDuplicateOrder, setOpenDuplicateOrder] = useState(false)
    const handleClickOpenDuplicateOrder = (row) => {
        setAnchorEl(null)
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setOpenDuplicateOrder(true)
    }
    const handleClickCloseDuplicateOrder = () => setOpenDuplicateOrder(false)

    const [openPreviewOrder, setOpenPreviewOrder] = useState(false)
    const handleClickOpenPreviewOrder = async (order) => {
        const res = await billFacility.fetchOrderPreview(order?.order_id)
        if (res.messageCode === 200) {
            setAnchorEl(null)
            setOpenPreviewOrder(true)
        }
    }
    const handleClickClosePreviewOrder = () => setOpenPreviewOrder(false)

    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = (row) => {
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setAnchorEl(null)
        setOpenEmailModal(true)
    }
    const handleClickCloseEmailModal = () => {
        setSelectedRow(null)
        setOpenEmailModal(false)
        setAnchorEl(null)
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

    const [openRequestEdit, setOpenRequestEdit] = useState(false)
    const handleClickOpenRequestEdit = (row) => {
        setAnchorEl(null)
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setOpenRequestEdit(true)
    }
    const handleClickCloseRequestEdit = () => {
        setAnchorEl(null)
        setOpenRequestEdit(false)
    }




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

    // const handleSearch = value => {
    //     setSearchText(value)

    //     if (!value) {
    //         setFilteredData([])
    //         return
    //     }

    //     const lowercasedValue = value.toLowerCase()

    //     const filtered = displayOrders.filter(order =>
    //         // order.so_num?.toString().toLowerCase().includes(lowercasedValue) ||
    //         // order.custom_so?.toString().toLowerCase().includes(lowercasedValue) ||
    //         order.facility?.toLowerCase().includes(lowercasedValue)
    //         // order.salesman?.toLowerCase().includes(lowercasedValue) ||
    //         // order.po_num?.toString().toLowerCase().includes(lowercasedValue)
    //     )

    //     setFilteredData(filtered)
    // }

    const handleCreateDuplicateOrder = async () => {
        const res = await billFacility.createDuplicateOrderPo({
            pageName: 'submitted-order',
            soNum: selectedOrderId
        })
        if (res.messageCode === 200) {
            handleClickCloseDuplicateOrder()
            setSelectedSoNumber(null)
            // billFacility.fetchSalesWithoutPo()
            route.push('/sales/orders-without-po/')
        }
    }


    const handleClickCreatePdf = async (row) => {
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        const res = await billFacility.fetchSingleProductPdf(row?.encrypted_order_id)
        setAnchorEl(null)
        if (res?.messageCode === 200 && res?.messageType === 'success') {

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

    const handleClickCreateMetalogixPdf = async (type, order) => {
        const res = await billFacility.fetchMetalogixProductsPdf(order?.encrypted_order_id, type);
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


    const handleClickLapilockPdf = async (type, order) => {
        const res = await billFacility.fetchLapilockProductsPdf(order?.encrypted_order_id, type);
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
    //             const horizontalPadding = 15;

    //             const imgWidth = pdfWidth - horizontalPadding * 2;
    //             const imgHeight = (canvas.height * imgWidth) / canvas.width;

    //             pdf.addImage(imgData, 'PNG', horizontalPadding, 0, imgWidth, imgHeight);

    //             // pdf.save(`sales-order-${selectedSoNumber}.pdf`);

    //             const pdfBlob = pdf.output('blob');
    //             const pdfFileName = `sales-order-${selectedSoNumber}.pdf`;
    //             const file = new File([pdfBlob], pdfFileName, { type: 'application/pdf' });

    //             // setFormData(prev => ({
    //             //     ...prev,
    //             //     attachedFile: file
    //             // }))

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

    //             const pdf = new jsPDF('p', 'pt', 'a4');
    //             const pdfWidth = pdf.internal.pageSize.getWidth();
    //             const pdfHeight = pdf.internal.pageSize.getHeight();

    //             const horizontalPadding = 15;
    //             const imgWidth = pdfWidth - horizontalPadding * 2;
    //             const imgHeight = (canvas.height * imgWidth) / canvas.width;

    //             const topPadding = 36;           // in PDF points
    //             const bottomPadding = 38;
    //             const usablePageHeightPts = pdfHeight - topPadding - bottomPadding;

    //             const pageHeightPx = canvas.width * (usablePageHeightPts / imgWidth);

    //             let renderedHeight = 0;

    //             while (renderedHeight < canvas.height) {
    //                 const remainingCanvasHeight = canvas.height - renderedHeight;
    //                 const currentSliceHeightPx = Math.min(pageHeightPx, remainingCanvasHeight);

    //                 const pageCanvas = document.createElement('canvas');
    //                 pageCanvas.width = canvas.width;
    //                 pageCanvas.height = currentSliceHeightPx;

    //                 const ctx = pageCanvas.getContext('2d');
    //                 ctx.drawImage(
    //                     canvas,
    //                     0, renderedHeight, canvas.width, currentSliceHeightPx, // source
    //                     0, 0, canvas.width, currentSliceHeightPx               // dest
    //                 );

    //                 const imgData = pageCanvas.toDataURL('image/png');

    //                 // Scale to maintain aspect ratio
    //                 const imgHeightOnPage = (currentSliceHeightPx * imgWidth) / canvas.width;

    //                 // If it's the last page and image is shorter than usable space, align it at the top padding
    //                 pdf.addImage(
    //                     imgData,
    //                     'PNG',
    //                     horizontalPadding,
    //                     topPadding,
    //                     imgWidth,
    //                     imgHeightOnPage
    //                 );

    //                 renderedHeight += currentSliceHeightPx;

    //                 if (renderedHeight < canvas.height) {
    //                     pdf.addPage();
    //                 }
    //             }



    //             const blobUrl = pdf.output('bloburl');
    //             if (!triggeredFromEmailModal) {
    //                 window.open(blobUrl);
    //             }
    //         }
    //     } finally {
    //         setPdfLoading(false);
    //     }
    // };







    const getDynamicPadding = (element, pageHeightPx) => {
        const children = Array.from(element.children);

        // Find the first visible child for topPadding
        const firstVisibleChild = children.find(
            (child) => child.offsetTop + child.offsetHeight > 0
        );
        const topPadding = firstVisibleChild ? firstVisibleChild.offsetTop : 0;

        // Find the last visible child for bottomPadding
        const lastVisibleChild = children.reverse().find(
            (child) => child.offsetTop < pageHeightPx
        );
        const bottomPadding = lastVisibleChild
            ? pageHeightPx - (lastVisibleChild.offsetTop + lastVisibleChild.offsetHeight)
            : 0;

        return { topPadding, bottomPadding };
    };



    const pdfCreated = async (triggeredFromEmailModal = false) => {
        setPdfLoading(true);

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
    //         const imgs = element.getElementsByTagName("img");
    //         return Promise.all(
    //             [...imgs].map(
    //                 (img) =>
    //                     img.complete ||
    //                     new Promise((resolve) => {
    //                         img.onload = img.onerror = resolve;
    //                     })
    //             )
    //         );
    //     };

    //     try {
    //         const input = await waitForPdfContentToRender();
    //         if (!input) return;

    //         await waitForImagesToLoad(input);

    //         const canvas = await html2canvas(input, {
    //             scale: 2,
    //             useCORS: true,
    //             backgroundColor: "#ffffff",
    //         });

    //         const pdf = new jsPDF("p", "pt", "a4");
    //         const pdfWidth = pdf.internal.pageSize.getWidth();
    //         const pdfHeight = pdf.internal.pageSize.getHeight();

    //         const horizontalPadding = 15;
    //         const topPadding = 36;
    //         const bottomPadding = 38;

    //         const imgWidth = pdfWidth - horizontalPadding * 2;
    //         const usablePageHeightPts = pdfHeight - topPadding - bottomPadding;

    //         const bottomBuffer = 20
    //         const pageHeightPx = (canvas.width * usablePageHeightPts) / imgWidth;
    //         let renderedHeight = 0;

    //         while (renderedHeight < canvas.height) {
    //             const sliceHeightPx = Math.min(
    //                 pageHeightPx,
    //                 canvas.height - renderedHeight
    //             );

    //             const pageCanvas = document.createElement("canvas");
    //             pageCanvas.width = canvas.width;
    //             pageCanvas.height = sliceHeightPx;

    //             const ctx = pageCanvas.getContext("2d");
    //             ctx.drawImage(
    //                 canvas,
    //                 0,
    //                 renderedHeight,
    //                 canvas.width,
    //                 sliceHeightPx,
    //                 0,
    //                 0,
    //                 canvas.width,
    //                 sliceHeightPx
    //             );

    //             const imgData = pageCanvas.toDataURL("image/png");
    //             const imgHeightOnPage = (sliceHeightPx * imgWidth) / canvas.width;

    //             pdf.addImage(
    //                 imgData,
    //                 "PNG",
    //                 horizontalPadding,
    //                 topPadding,
    //                 imgWidth,
    //                 imgHeightOnPage
    //             );

    //             renderedHeight += sliceHeightPx;

    //             if (renderedHeight < canvas.height) {
    //                 pdf.addPage();
    //             }
    //         }

    //         const blobUrl = pdf.output("bloburl");
    //         if (!triggeredFromEmailModal) {
    //             window.open(blobUrl);
    //         }
    //     } finally {
    //         setPdfLoading(false);
    //     }
    // };






    // const handleClickExportCsv = async () => {
    //     console.log(selectedRow?.facility, "selectedRow csvresponse")
    //     setAnchorEl(null)
    //     const res = await billFacility.exportCsv(selectedSoNumber)

    //     const salesOrder = res?.sales_order
    //     const products = res?.products
    //     console.log(salesOrder, "salesorder")
    //     console.log(products, "salesorder")
    //     if (res?.messageCode === 200 && salesOrder && Array.isArray(products) && products.length > 0) {
    //         const salesOrderHeader = Object.keys(salesOrder).join(',')
    //         const salesOrderValues = Object.values(salesOrder).map(value =>
    //             `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
    //         ).join(',')
    //         const salesOrderCsv = `${salesOrderHeader}\n${salesOrderValues}`

    //         const productHeader = Object.keys(products[0]).join(',')
    //         const productRows = products.map(product =>
    //             Object.values(product).map(value =>
    //                 `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
    //             ).join(',')
    //         ).join('\n')
    //         const productCsv = `${productHeader}\n${productRows}`

    //         const finalCsv = `Sales Order\n${salesOrderCsv}\n\nProducts\n${productCsv}`
    //         const blob = new Blob([finalCsv], { type: 'text/csv;charset=utf-8;' })
    //         const link = document.createElement('a')
    //         const fileName = `${selectedRow?.facility || 'export'}.csv`

    //         link.href = URL.createObjectURL(blob)
    //         link.setAttribute('download', fileName)
    //         document.body.appendChild(link)
    //         link.click()
    //         document.body.removeChild(link)

    //         setSelectedSoNumber(null)
    //     }


    // }

    const handleClickExportCsv = async (row) => {
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setAnchorEl(null);
        setCsvLoading(true);

        const res = await billFacility.exportCsv(row?.facility, row?.order_id);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const downloadUrl = res?.data?.csv_url
            if (downloadUrl) {
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.setAttribute('download', `${row?.facility || 'export'}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            setCsvLoading(false);

            // setTimeout(() => {
            //     csvCreated(res);
            // }, 2000);
        } else {
            setCsvLoading(false);
        }
    };


    // const csvCreated = async (res) => {
    //     setCsvLoading(true)
    //     try {
    //         const salesOrder = res?.data?.sales_order;
    //         const products = res?.data?.products;
    //         const salesOrderHeader = Object.keys(salesOrder).join(',')
    //         const salesOrderValues = Object.values(salesOrder).map(value =>
    //             `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
    //         ).join(',')
    //         const salesOrderCsv = `${salesOrderHeader}\n${salesOrderValues}`

    //         const productHeader = Object.keys(products[0]).join(',')
    //         const productRows = products.map(product =>
    //             Object.values(product).map(value =>
    //                 `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
    //             ).join(',')
    //         ).join('\n')
    //         const productCsv = `${productHeader}\n${productRows}`

    //         const finalCsv = `Sales Order\n${salesOrderCsv}\n\nProducts\n${productCsv}`
    //         const blob = new Blob([finalCsv], { type: 'text/csv;charset=utf-8;' })
    //         const link = document.createElement('a')
    //         const fileName = `${selectedRow?.facility || 'export'}.csv`

    //         link.href = URL.createObjectURL(blob)
    //         link.setAttribute('download', fileName)
    //         document.body.appendChild(link)
    //         link.click()
    //         document.body.removeChild(link)

    //         setSelectedSoNumber(null)
    //         setSelectedRow(null)
    //     } catch (error) {
    //         console(error)
    //     } finally {
    //         setCsvLoading(false)
    //     }
    // }

    const csvCreated = async (res) => {
        try {
            const salesOrder = res?.data?.sales_order;
            const products = res?.data?.products;

            if (!salesOrder || !Array.isArray(products) || products.length === 0) {
                throw new Error("Missing or invalid CSV data.");
            }

            const salesOrderHeader = Object.keys(salesOrder).join(',');
            const salesOrderValues = Object.values(salesOrder).map(value =>
                `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
            ).join(',');
            const salesOrderCsv = `${salesOrderHeader}\n${salesOrderValues}`;

            const productHeader = Object.keys(products[0]).join(',');
            const productRows = products.map(product =>
                Object.values(product).map(value =>
                    `"${value !== null && value !== undefined ? String(value).replace(/"/g, '""') : ''}"`
                ).join(',')
            ).join('\n');
            const productCsv = `${productHeader}\n${productRows}`;

            const finalCsv = `Sales Order\n${salesOrderCsv}\n\nProducts\n${productCsv}`;
            const blob = new Blob([finalCsv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const fileName = `${selectedRow?.facility || 'export'}.csv`;

            link.href = URL.createObjectURL(blob);
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setSelectedSoNumber(null);
            setSelectedRow(null);
        } catch (error) {
            console.error("CSV creation error:", error);
        } finally {
            setCsvLoading(false);
        }
    };


    const predefinedRanges = [

        {
            label: 'This month',
            value: [startOfMonth(new Date()), new Date()],
            placement: 'left'
        },
        {
            label: 'Last month',
            value: [startOfMonth(addMonths(new Date(), -1)), endOfMonth(addMonths(new Date(), -1))],
            placement: 'left'
        },
        {
            label: 'This year',
            value: [new Date(new Date().getFullYear(), 0, 1), new Date()],
            placement: 'left'
        },
        {
            label: 'Last year',
            value: [new Date(new Date().getFullYear() - 1, 0, 1), new Date(new Date().getFullYear(), 0, 0)],
            placement: 'left'
        },

        {
            label: 'Cancel',
            closeOverlay: false,
            value: null,
            appearance: 'default'
        }
    ];

    const getContainer = () => containerRef.current


    const defaultOption = {
        lg_id: "0",
        lg_name: "All distributors, select one from the list",
        isDefault: true,
    };

    const defaultSalesPersonOption = {
        id: "0",
        name: "All Salespersons, or select one from the list...",
        isDefault: true,
    };

    const updatedLocationGroupsData = [defaultOption, ...locationGroupsData];


    const {
        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch
    } = useForm({
        defaultValues: {
            distributors: selectedLocation,
            salesPerson: []
        },
    })

    // useEffect(() => {
    //     if (selectedLocation) {
    //         setValue('distributors', selectedLocation);
    //     } else {
    //         setValue('distributors', defaultOption);
    //     }
    // }, [locationGroupsData, selectedLgId]);

    useEffect(() => {
        const currentDistributor = watch("distributors");

        if (selectedLocation?.lg_id && currentDistributor?.lg_id !== selectedLocation?.lg_id) {
            setValue("distributors", selectedLocation);
        } else if (!selectedLocation?.lg_id && currentDistributor?.lg_id !== defaultOption.lg_id) {
            setValue("distributors", defaultOption);
        }
    }, [selectedLgId, locationGroupsData, selectedLocation, watch, setValue]);

    const watchedDistributors = useWatch({ control, name: 'distributors' }) || {};
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

    useEffect(() => {
        if (!didMountRef.current) {
            didMountRef.current = true;
            return;
        }

        const currentId = watchedDistributors?.lg_id;
        if (!currentId) return;
        if (locationGroupsData.length === 0) return;

        if (prevIdsRef.current !== currentId) {
            prevIdsRef.current = currentId;

            const idsToSend = String(currentId) === '0'
                ? locationGroupsData?.map((item) => item.lg_id) || []
                : [currentId];

            reports.fetchSalesPerson(idsToSend).then(() => {
                setHasFetchedFilteredData(true);
            });
        }
    }, [watchedDistributors, locationGroupsData]);

    const arraysAreEqual = (arr1 = [], arr2 = []) =>
        arr1.length === arr2.length && arr1.every((item, idx) => String(item.id) === String(arr2[idx].id));

    useEffect(() => {
        const isDefaultSelected = watchedDistributors.lg_id;
        const hasDistributorSelected = Boolean(watchedDistributors?.lg_id);

        // Determine data source: full or filtered
        // const sortedSalesData =
        //     isDefaultSelected || !hasFetchedFilteredData
        //         ? [...salesPersonData]
        //         : [...filteredSalesPersonData];
        const sortedSalesData =
            hasDistributorSelected && hasFetchedFilteredData
                ? [...filteredSalesPersonData]
                : [...salesPersonData];

        // Alphabetically sort
        const sorted = sortedSalesData.sort((a, b) => a.name.localeCompare(b.name));

        const shouldAddDefault = sorted.length > 0 || isSalesRep;

        // Add default option to the beginning
        const finalOptions = shouldAddDefault
            ? [defaultSalesPersonOption, ...sorted]
            : [];

        // Set updated options to state only if changed
        setDynamicSalesPersonOptions(prev => {
            const optionsEqual =
                prev.length === finalOptions.length &&
                prev.every((opt, i) => String(opt.id) === String(finalOptions[i].id));
            return optionsEqual ? prev : finalOptions;
        });

        // Check if all currently selected salesPersons still exist in finalOptions
        const allSelectedValid = watchedSalesPerson.every(sel =>
            finalOptions.some(opt => String(opt.id) === String(sel.id))
        );

        let intended = [];

        if (allSelectedValid && watchedSalesPerson.length > 0) {
            // Keep current selection
            intended = watchedSalesPerson;
        } else {
            // Fallback to assigned sales rep or default
            const fallback =
                isSalesRep && selectedSalesPersonId
                    ? finalOptions.find(opt => String(opt.id) === String(selectedSalesPersonId))
                    : finalOptions.find(opt => opt.isDefault);

            if (fallback) {
                intended = [fallback];
            }
        }

        // Only update if changed
        if (!arraysAreEqual(watchedSalesPerson, intended)) {
            setValue('salesPerson', intended, {
                shouldValidate: false,
                shouldDirty: false,
            });
        }
    }, [
        filteredSalesPersonData,
        salesPersonData,
        hasFetchedFilteredData,
        selectedSalesPersonId,
        isSalesRep,
        watchedDistributors?.lg_id
    ]);



    const handleApplyFunction = () => {
        setIsFilteringApplied(true)

        const selectedDistributor = watch('distributors');
        const selectedSalesPerson = watch('salesPerson');

        const isDistributorArray = Array.isArray(selectedDistributor);
        const isSalesPersonArray = Array.isArray(selectedSalesPerson);

        const isDefaultDistributorSelected = isDistributorArray
            ? selectedDistributor.some(d => d.lg_id === '0')
            : selectedDistributor?.lg_id === '0';

        const isDefaultSalespersonSelected = isSalesPersonArray
            ? selectedSalesPerson.some(s => s.id === '0')
            : selectedSalesPerson?.id === '0';

        const distributorIds = isDefaultDistributorSelected
            ? locationGroupsData.map(d => d.lg_id).join(';')
            : isDistributorArray
                ? selectedDistributor.map(d => d.lg_id).join(';')
                : selectedDistributor?.lg_id || '';

        const salesPersonIds = isDefaultSalespersonSelected
            ? salesPersonData.map(s => s.id).join(';')
            : isSalesPersonArray
                ? selectedSalesPerson.map(s => s.id).join(';')
                : selectedSalesPerson?.id || '';

        const formattedRange = `${format(startDateRange, 'MM-dd-yyyy')} to ${format(endDateRange, 'MM-dd-yyyy')}`

        billFacility.fetchFilteredSalesWithPo(formattedRange, salesPersonIds, distributorIds);
    };


    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const memoizedColumns = useMemo(() => columns || [], [columns])

    const memoizedData = useMemo(
        () => (Array.isArray(finalOrders) ? finalOrders : []),
        [finalOrders]
    )

    const [globalFilter, setGlobalFilter] = useState('');

    // const filteredData = useMemo(() => {
    //     if (!globalFilter) return memoizedData;
    //     const lowercasedFilter = globalFilter.toLowerCase();

    //     return memoizedData.filter((row) =>
    //         Object.values(row).some(
    //             (value) =>
    //                 value &&
    //                 value.toString().toLowerCase().includes(lowercasedFilter)
    //         )
    //     );
    // }, [memoizedData, globalFilter]);

    // const paginatedData = useMemo(() => {
    //     const start = pagination.pageIndex * pagination.pageSize;
    //     const end = start + pagination.pageSize;
    //     return filteredData.slice(start, end);
    // }, [filteredData, pagination]);

    const filteredData = useMemo(() => {
        if (!globalFilter) return memoizedData;

        const filter = globalFilter.toLowerCase();
        const filterNumeric = filter.replace(/[^0-9.-]+/g, "");

        return memoizedData.filter((row) =>
            Object.entries(row).some(([key, value]) => {
                if (["encrypted_so_num", "encrypted_order_id", "customer_email"].includes(key) || !value) {
                    return false;
                }

                const strVal = String(value).toLowerCase();
                const numericVal = strVal.replace(/[^0-9.-]+/g, "");

                return (
                    strVal.includes(filter) ||
                    (filterNumeric && numericVal.includes(filterNumeric))
                );
            })
        );
    }, [memoizedData, globalFilter]);

    const memoizedInitialState = useMemo(
        () => ({
            showGlobalFilter: true,
        }),
        []
    )

    useEffect(() => {
        const maxPageIndex = Math.max(0, Math.ceil(memoizedData.length / pagination.pageSize) - 1);
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((p) => ({ ...p, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageSize]);



    useEffect(() => {
        const maxPageIndex = Math.max(
            0,
            Math.ceil(memoizedData.length / pagination.pageSize) - 1
        );
        if (pagination.pageIndex > maxPageIndex) {
            setPagination((prev) => ({ ...prev, pageIndex: maxPageIndex }));
        }
    }, [memoizedData.length, pagination.pageIndex, pagination.pageSize]);


    const [sorting, setSorting] = useState([]);

    const extractSortableValue = (row, columnId) => {
        // If your data has nested fields for some columns, adapt this to fetch accordingly
        const raw = row[columnId] ?? row[columnId]; // typically row.total for 'total'
        // special-case numeric columns (add more ids if you have more numeric columns)
        if (columnId === "total") {
            // remove anything that's not digit, dot or minus (handles "1,234.56" or "$1,234.56")
            const n = Number(String(row.total ?? "").replace(/[^0-9.-]+/g, ""));
            return Number.isNaN(n) ? 0 : n;
        }

        // generic numeric detection
        if (typeof raw === "number") return raw;
        const numTry = Number(String(raw ?? "").replace(/[^0-9.-]+/g, ""));
        if (!Number.isNaN(numTry)) return numTry;

        // fallback to string compare (lowercase)
        return String(raw ?? "").toLowerCase();
    };

    // 2) paginatedData: apply sorting on filteredData BEFORE slicing to page
    const paginatedData = useMemo(() => {
        let data = Array.isArray(filteredData) ? [...filteredData] : [];

        if (sorting && sorting.length > 0) {
            // use only last sort (enforce single-column sorting)
            const { id, desc } = sorting[sorting.length - 1];

            data.sort((a, b) => {
                const aVal = extractSortableValue(a, id);
                const bVal = extractSortableValue(b, id);

                // numeric compare if both are numbers, else string compare
                const order =
                    typeof aVal === "number" && typeof bVal === "number"
                        ? (aVal === bVal ? 0 : aVal > bVal ? 1 : -1)
                        : (aVal === bVal ? 0 : aVal > bVal ? 1 : -1);

                return desc ? -order : order;
            });
        }

        const start = pagination.pageIndex * pagination.pageSize;
        return data.slice(start, start + pagination.pageSize);
    }, [filteredData, pagination, sorting]);

    return (
        <div>
            <Card sx={{ padding: 0, width: 'auto', overflow: 'visible' }}>
                <CardContent>
                    <Grid container spacing={0} className="general-title">
                        <Grid item xs={12} sm={12} md={3} sx={{ display: 'flex', alignItems: 'center' }}>
                            <Box mb={2}  >
                                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                                    Submitted Cases
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item className="submitted-dateRange" xs={12} sm={12} md={9} sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }} >
                            <Box className="dateRange" ref={containerRef} sx={{
                                position: 'relative', overflow: 'visible',
                                mb: 5, width: 'fit-content'
                            }}>
                                <label htmlFor="date-range-picker">Date Range</label>
                                <DateRangePicker
                                    format="MM/dd/yyyy"
                                    ranges={predefinedRanges}
                                    placeholder="Placement left"
                                    character=" – "
                                    value={[startDateRange, endDateRange]}
                                    // onChange={(range) => {
                                    //     setStartDateRange(range[0])
                                    //     setEndDateRange(range[1])
                                    // }}
                                    onChange={(range) => {
                                        const [start, end] = range

                                        setStartDateRange(start)
                                        setEndDateRange(end)

                                        if (roleReady && myRole !== 'Admin') return;
                                        if (start && end) {
                                            const formattedRange = `${format(start, 'MM-dd-yyyy')} to ${format(end, 'MM-dd-yyyy')}`
                                            billFacility.fetchFilteredOrderWithPoDate(formattedRange)
                                        }
                                    }}

                                    container={getContainer}
                                />
                            </Box>
                            {roleReady && myRole !== 'Admin' && (
                                <Grid container spacing={2} sx={{ justifyContent: 'end', alignItems: 'anchor-center' }}>
                                    <Grid item xs={12} sm={4} md={4} lg={4}>
                                        {/* <Controller
                                            name="distributors"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = []) => {
                                                    const justSelected = newValue.at(-1);

                                                    if (newValue.length === 0) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    if (justSelected?.isDefault) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                                    field.onChange(filtered);
                                                };

                                                const value =
                                                    field.value?.length > 0
                                                        ? field.value
                                                        :  selectedLocation
                                                            ? [selectedLocation]
                                                            : [defaultOption];

                                                return (
                                                    <>
                                                        <CustomAutocomplete
                                                            multiple
                                                            options={updatedLocationGroupsData}
                                                            filterSelectedOptions={false}
                                                            sx={{ width: '100%', mb: 6 }}
                                                            disabled={isSalesRep}
                                                            getOptionLabel={(option) => option?.lg_name || option.label || ''}
                                                            value={value}
                                                            onChange={handleChange}
                                                            isOptionEqualToValue={(option, value) => option.lg_id === value.lg_id}
                                                            disableClearable
                                                            openOnFocus={!isSalesRep}
                                                            readOnly={isSalesRep}
                                                            onOpen={(event) => {
                                                                if (isSalesRep) event.preventDefault();
                                                            }}
                                                            renderInput={(params) => (
                                                                <CustomTextField
                                                                    {...params}
                                                                    label="Distributors"
                                                                    error={!!errors.distributors}
                                                                    helperText={errors.distributors?.message}
                                                                    InputProps={{
                                                                        ...params.InputProps,
                                                                        readOnly: isSalesRep,
                                                                        style: {
                                                                            backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                            pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                        }
                                                                    }}
                                                                />
                                                            )}
                                                            renderTags={(value, getTagProps) =>
                                                                value.map((option, index) => {
                                                                    const isDefault = option?.isDefault;

                                                                    return (
                                                                        <Chip
                                                                            label={option.lg_name}
                                                                            {...getTagProps({ index })}
                                                                            onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                            sx={{
                                                                                backgroundColor: '#fdb615',
                                                                                color: 'white',
                                                                                fontWeight: 'bold',
                                                                                '& .MuiChip-deleteIcon': {
                                                                                    display: isDefault || isSalesRep ? 'none' : 'inline'
                                                                                }
                                                                            }}
                                                                        />
                                                                    );
                                                                })
                                                            }
                                                        />
                                                    </>
                                                );
                                            }}
                                        /> */}
                                        {/* <Controller
                                            name="distributors"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue) => {
                                                    if (!newValue) {
                                                        field.onChange(defaultOption);
                                                        return;
                                                    }

                                                    if (newValue?.isDefault) {
                                                        field.onChange(defaultOption);
                                                        return;
                                                    }

                                                    field.onChange(newValue);
                                                };

                                                const matchedValue =
                                                    updatedLocationGroupsData.find(
                                                        opt => String(opt.lg_id) === String(field.value?.lg_id)
                                                    ) || defaultOption

                                                return (
                                                    <CustomAutocomplete
                                                        options={updatedLocationGroupsData}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 5 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => {
                                                            if (typeof option === 'string') return option;
                                                            if (!option || typeof option !== 'object') return '';
                                                            return option.lg_name || option.label || '';
                                                        }}
                                                        value={matchedValue}
                                                        onChange={handleChange}
                                                        isOptionEqualToValue={(option, value) => option?.lg_id === value?.lg_id}
                                                        disableClearable
                                                        openOnFocus={!isSalesRep}
                                                        readOnly={isSalesRep}
                                                        onOpen={(event) => {
                                                            if (isSalesRep) event.preventDefault();
                                                        }}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Distributors"
                                                                error={!!errors.distributors}
                                                                helperText={errors.distributors?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                    readOnly: isSalesRep,
                                                                    style: {
                                                                        backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                        pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                    />
                                                );
                                            }}
                                        /> */}

                                        <Controller
                                            name="distributors"
                                            control={control}
                                            render={({ field }) => {
                                                const sortedDistributors = useMemo(() => {
                                                    const others = updatedLocationGroupsData
                                                        .filter(d => !d.isDefault)
                                                        .sort((a, b) => a.lg_name.localeCompare(b.lg_name));
                                                    return [defaultOption, ...others];
                                                }, [updatedLocationGroupsData]);

                                                const filteredDistributors = useMemo(
                                                    () =>
                                                        sortedDistributors.filter((d) =>
                                                            d.lg_name.toLowerCase().includes(distributorSearchTerm.toLowerCase())
                                                        ),
                                                    [sortedDistributors, distributorSearchTerm]
                                                );

                                                const [menuOpen, setMenuOpen] = useState(false);
                                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                                const menuItemRefs = useRef([]);

                                                const chooseItem = (dist) => {
                                                    if (!dist) return;
                                                    field.onChange(dist); // update form
                                                    setDistributorSearchTerm('');
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                };

                                                const handleInputChange = (e) => {
                                                    setDistributorSearchTerm(e.target.value);
                                                    setMenuOpen(true);
                                                };

                                                const handleSearchKeyDown = (e) => {
                                                    e.stopPropagation();
                                                    const max = filteredDistributors.length - 1;
                                                    if (e.key === 'ArrowDown') {
                                                        e.preventDefault();
                                                        setMenuOpen(true);
                                                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                    } else if (e.key === 'ArrowUp') {
                                                        e.preventDefault();
                                                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                    } else if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        if (highlightIndex >= 0 && filteredDistributors[highlightIndex]) {
                                                            chooseItem(filteredDistributors[highlightIndex]);
                                                        }
                                                    } else if (e.key === 'Escape') {
                                                        e.preventDefault();
                                                        setMenuOpen(false);
                                                    }
                                                };

                                                const handleSelectOpen = () => setMenuOpen(true);
                                                const handleSelectClose = () => {
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                    setDistributorSearchTerm('');
                                                };

                                                return (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="Distributors"
                                                        value={field.value?.lg_id || ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            const selectedDist = updatedLocationGroupsData.find((d) => String(d.lg_id) === String(val));
                                                            field.onChange(selectedDist);
                                                            setDistributorSearchTerm('');
                                                            setMenuOpen(false);
                                                        }}
                                                        disabled={isSalesRep}
                                                        InputProps={{
                                                            ...field.InputProps,
                                                            readOnly: isSalesRep,
                                                            style: {
                                                                backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                pointerEvents: isSalesRep ? 'none' : 'auto'
                                                            }
                                                        }}
                                                        SelectProps={{
                                                            displayEmpty: true,
                                                            renderValue: (selected) =>
                                                                selected
                                                                    ? updatedLocationGroupsData.find((d) => d.lg_id === selected)?.lg_name || ''
                                                                    : '',
                                                            MenuProps: {
                                                                PaperProps: { sx: { maxHeight: 300 } },
                                                                MenuListProps: {
                                                                    onKeyDown: (e) => e.stopPropagation(),
                                                                    subheader: (
                                                                        <ListSubheader disableSticky>
                                                                            <TextField
                                                                                placeholder="Search distributor..."
                                                                                size="small"
                                                                                fullWidth
                                                                                value={distributorSearchTerm}
                                                                                onChange={handleInputChange}
                                                                                onKeyDown={handleSearchKeyDown}
                                                                                inputProps={{ autoComplete: 'off' }}
                                                                                inputRef={(input) => {
                                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                                }}
                                                                                disabled={isSalesRep}
                                                                            />
                                                                        </ListSubheader>
                                                                    ),
                                                                },
                                                                disableAutoFocusItem: true,
                                                                onClose: handleSelectClose,
                                                            },
                                                            open: menuOpen,
                                                            onOpen: handleSelectOpen,
                                                            onClose: handleSelectClose,
                                                        }}
                                                        sx={{ mb: 6 }}
                                                    >
                                                        {filteredDistributors.map((dist, index) => (
                                                            <MenuItem
                                                                key={dist.lg_id}
                                                                value={dist.lg_id}
                                                                ref={(el) => (menuItemRefs.current[index] = el)}
                                                                selected={index === highlightIndex}
                                                                onMouseEnter={() => setHighlightIndex(index)}
                                                                onClick={() => chooseItem(dist)}
                                                                sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                                            >
                                                                {dist.lg_name}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                );
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4} md={4} lg={4} >
                                        {/* <Controller
                                            name="salesPerson"
                                            control={control}
                                            render={({ field }) => {
                                                const value = field.value || [];

                                                const handleChange = (_, newValue = []) => {
                                                    const defaultOption = dynamicSalesPersonOptions.find(opt => opt.isDefault);

                                                    if (newValue.length === 0) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    const justSelected = newValue.at(-1);
                                                    if (justSelected?.isDefault) {
                                                        field.onChange([defaultOption]);
                                                        return;
                                                    }

                                                    const filtered = newValue.filter(opt => !opt?.isDefault);
                                                    field.onChange(filtered);
                                                };

                                                return (
                                                    <>
                                                        <CustomAutocomplete
                                                            multiple
                                                            disabled={isSalesRep}
                                                            options={dynamicSalesPersonOptions}
                                                            filterSelectedOptions={false}
                                                            value={value}
                                                            onChange={handleChange}
                                                            sx={{ width: '100%', mb: 6 }}
                                                            getOptionLabel={(option) => option?.name || option.label || ''}
                                                            isOptionEqualToValue={(option, value) =>
                                                                parseInt(option.id) === parseInt(value.id)
                                                            }
                                                            noOptionsText={
                                                                dynamicSalesPersonOptions.length === 0 ? "No results found" : "Loading..."
                                                            }
                                                            renderInput={(params) => (
                                                                <CustomTextField
                                                                    {...params}
                                                                    label="Salesperson"
                                                                    error={!!errors.salesPerson}
                                                                    helperText={errors.salesPerson?.message}
                                                                    InputProps={{
                                                                        ...params.InputProps,
                                                                        readOnly: isSalesRep,
                                                                        style: {
                                                                            backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                            pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                        }
                                                                    }}
                                                                />
                                                            )}
                                                            renderTags={(value, getTagProps) =>
                                                                value.map((option, index) => {
                                                                    const isDefault = option?.isDefault;
                                                                    const label = isDefault
                                                                        ? option.name
                                                                        : `${option.name.charAt(0).toUpperCase() + option.name.slice(1)}${option.initials ? ` (${option.initials})` : ''}`;

                                                                    return (
                                                                        <Chip
                                                                            label={label}
                                                                            {...getTagProps({ index })}
                                                                            onDelete={isDefault || isSalesRep ? undefined : getTagProps({ index }).onDelete}
                                                                            sx={{
                                                                                backgroundColor: '#fdb615',
                                                                                color: 'white',
                                                                                fontWeight: 'bold',
                                                                                '& .MuiChip-deleteIcon': {
                                                                                    display: isDefault || isSalesRep ? 'none' : 'inline',
                                                                                },
                                                                            }}
                                                                        />
                                                                    );
                                                                })
                                                            }
                                                        />
                                                    </>
                                                );
                                            }}
                                        /> */}
                                        {/* <Controller
                                            name="salesPerson"
                                            control={control}
                                            render={({ field }) => {
                                                const value = field.value?.[0] || null;

                                                const handleChange = (_, newValue) => {
                                                    if (!newValue) return;

                                                    const selectedOption = newValue?.isDefault
                                                        ? dynamicSalesPersonOptions.find(opt => opt.isDefault)
                                                        : newValue;

                                                    field.onChange(selectedOption ? [selectedOption] : []);
                                                };

                                                return (
                                                    <CustomAutocomplete
                                                        options={dynamicSalesPersonOptions}
                                                        filterSelectedOptions={false}
                                                        value={value}
                                                        onChange={handleChange}
                                                        sx={{ width: '100%', mb: 5 }}
                                                        disabled={isSalesRep}
                                                        getOptionLabel={(option) => option?.name || option?.label || ''}
                                                        isOptionEqualToValue={(option, val) => String(option?.id) === String(val?.id)}
                                                        noOptionsText={
                                                            dynamicSalesPersonOptions.length === 0 ? "No results found" : "Loading..."
                                                        }
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label="Salesperson"
                                                                error={!!errors.salesPerson}
                                                                helperText={errors.salesPerson?.message}
                                                                InputProps={{
                                                                    ...params.InputProps,
                                                                    readOnly: isSalesRep,
                                                                    style: {
                                                                        backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                        pointerEvents: isSalesRep ? 'none' : 'auto'
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                    />
                                                );
                                            }}
                                        /> */}

                                        <Controller
                                            name="salesPerson"
                                            control={control}
                                            render={({ field }) => {
                                                const value = field.value?.[0] || null;

                                                const filteredSalesPersons = useMemo(
                                                    () =>
                                                        dynamicSalesPersonOptions.filter((sp) =>
                                                            sp.name.toLowerCase().includes(salesPersonSearchTerm.toLowerCase())
                                                        ),
                                                    [dynamicSalesPersonOptions, salesPersonSearchTerm]
                                                );
                                                const [menuOpen, setMenuOpen] = useState(false);
                                                const [highlightIndex, setHighlightIndex] = useState(-1);
                                                const menuItemRefs = useRef([]);
                                                const chooseItem = (sp) => {
                                                    if (!sp) return;
                                                    field.onChange([sp]); // store as array
                                                    setSalesPersonSearchTerm('');
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                };

                                                const handleInputChange = (e) => {
                                                    setSalesPersonSearchTerm(e.target.value);
                                                    setMenuOpen(true);
                                                };

                                                const handleSearchKeyDown = (e) => {
                                                    e.stopPropagation();
                                                    const max = filteredSalesPersons.length - 1;
                                                    if (e.key === 'ArrowDown') {
                                                        e.preventDefault();
                                                        setMenuOpen(true);
                                                        setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                    } else if (e.key === 'ArrowUp') {
                                                        e.preventDefault();
                                                        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                    } else if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        if (highlightIndex >= 0 && filteredSalesPersons[highlightIndex]) {
                                                            chooseItem(filteredSalesPersons[highlightIndex]);
                                                        }
                                                    } else if (e.key === 'Escape') {
                                                        e.preventDefault();
                                                        setMenuOpen(false);
                                                    }
                                                };

                                                const handleSelectOpen = () => setMenuOpen(true);
                                                const handleSelectClose = () => {
                                                    setMenuOpen(false);
                                                    setHighlightIndex(-1);
                                                    setSalesPersonSearchTerm('');
                                                };

                                                // Always show default option on top
                                                const displayOptions = dynamicSalesPersonOptions;

                                                return (
                                                    <CustomTextField
                                                        select
                                                        fullWidth
                                                        label="Salesperson"
                                                        value={value?.id || ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            const selectedSP = dynamicSalesPersonOptions.find((sp) => String(sp.id) === String(val));
                                                            field.onChange([selectedSP]);
                                                            setSalesPersonSearchTerm('');
                                                            setMenuOpen(false);
                                                        }}
                                                        disabled={isSalesRep}
                                                        InputProps={{
                                                            ...field.InputProps,
                                                            readOnly: isSalesRep,
                                                            style: {
                                                                backgroundColor: isSalesRep ? '#f5f5f5' : 'inherit',
                                                                pointerEvents: isSalesRep ? 'none' : 'auto'
                                                            }
                                                        }}
                                                        SelectProps={{
                                                            displayEmpty: true,
                                                            renderValue: (selected) =>
                                                                selected
                                                                    ? dynamicSalesPersonOptions.find((sp) => sp.id === selected)?.name || ''
                                                                    : '-- Select Salesperson --',
                                                            MenuProps: {
                                                                PaperProps: { sx: { maxHeight: 300 } },
                                                                MenuListProps: {
                                                                    onKeyDown: (e) => e.stopPropagation(),
                                                                    subheader: (
                                                                        <ListSubheader disableSticky>
                                                                            <TextField
                                                                                placeholder="Search salesperson..."
                                                                                size="small"
                                                                                fullWidth
                                                                                value={salesPersonSearchTerm}
                                                                                onChange={handleInputChange}
                                                                                onKeyDown={handleSearchKeyDown}
                                                                                inputProps={{ autoComplete: 'off' }}
                                                                                inputRef={(input) => {
                                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                                }}
                                                                                disabled={isSalesRep}

                                                                            />
                                                                        </ListSubheader>
                                                                    ),
                                                                },
                                                                disableAutoFocusItem: true,
                                                                onClose: handleSelectClose,
                                                            },
                                                            open: menuOpen,
                                                            onOpen: handleSelectOpen,
                                                            onClose: handleSelectClose,
                                                        }}
                                                        sx={{ mb: 6 }}
                                                    >
                                                        {filteredSalesPersons.map((sp, index) => (
                                                            <MenuItem
                                                                key={sp.id}
                                                                value={sp.id}
                                                                ref={(el) => (menuItemRefs.current[index] = el)}
                                                                selected={index === highlightIndex}
                                                                onMouseEnter={() => setHighlightIndex(index)}
                                                                onClick={() => chooseItem(sp)}
                                                                sx={index === highlightIndex ? { backgroundColor: 'action.selected' } : {}}
                                                            >
                                                                {sp.name}
                                                            </MenuItem>
                                                        ))}
                                                    </CustomTextField>
                                                );
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4} md={4} lg={4} >
                                        <Button sx={{ width: '100%', minWidth: '100%' }} className="left-btn" variant='contained' disabled={isSalesRep} onClick={handleApplyFunction}>
                                            Apply  </Button>
                                    </Grid>
                                </Grid>

                            )
                            }
                        </Grid>
                    </Grid>


                    <Box className="cus-tabel-data cus-fus-table">
                        {/* <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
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
                                ),
                                footer: () => <CustomFooter totalRecords={displayOrders?.length} />,
                            }}
                            onPaginationModelChange={setPaginationModel}
                            rows={displayOrders}
                            getRowId={row => row?.encrypted_order_id}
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
                            sx={dataGridStyles}
                        /> */}

                        {/* <MaterialReactTable
                            columns={memoizedColumns}
                            data={paginatedData}
                            initialState={memoizedInitialState}
                            positionActionsColumn="last"
                            enableSorting
                            enablePagination={false}
                            manualPagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            enableRowActions={true}
                            state={{ pagination, globalFilter }}
                            rowCount={filteredData.length}
                            onPaginationChange={setPagination}
                            onGlobalFilterChange={setGlobalFilter}
                            displayColumnDefOptions={{
                                'mrt-row-actions': {
                                    header: '',
                                    size: 80,
                                },
                            }}
                            renderRowActions={({ row }) => {
                                const [anchorEl, setAnchorEl] = React.useState(null);
                                const open = Boolean(anchorEl);

                                const handleClick = (event) => setAnchorEl(event.currentTarget);
                                const handleClose = () => setAnchorEl(null);

                                return (
                                    <Box>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            endIcon={<Icon icon="mdi:chevron-down" width={18} height={18} />}
                                            onClick={handleClick}
                                        >
                                            Actions
                                        </Button>

                                        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenPreviewOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:eye-outline" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Preview" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenDuplicateOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:content-copy" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Duplicate" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenRequestEdit(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:file-edit-outline" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Request an Edit" />
                                            </MenuItem>

                                            <Divider />

                                            {row?.original?.submission_type === 'LapiLock_No' ? (
                                                <>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Condensed', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Condensed" />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Itemized', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Itemized" />
                                                    </MenuItem>
                                                </>
                                            ) : row?.original?.is_this_mixed_metalogix_so === 'Yes' ? (
                                                <>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickCreateMetalogixPdf('Metalogix', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Metalogix" />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickCreateMetalogixPdf('Fusion', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Fusion" />
                                                    </MenuItem>
                                                </>
                                            ) : row?.original?.submission_type === 'Lapilock-CodeOnly-ED' ? (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickLapilockPdf('Lapilock-CodeOnly-ED', row.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            ) : row?.original?.submission_type === 'capcode' ? (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickLapilockPdf('capcode', row.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            ) : (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickCreatePdf(row?.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            )}
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenEmailModal(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:email-outline" fontSize={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Email" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickExportCsv(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:file-excel" fontSize={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="CSV" />
                                            </MenuItem>
                                        </Menu>
                                    </Box>
                                );
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                                value: globalFilter,
                                onChange: (e) => {
                                    setGlobalFilter(e.target.value);
                                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                                },
                                InputProps: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {globalFilter && (
                                                <IconButton
                                                    onClick={() => {
                                                        setGlobalFilter('');
                                                        setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                    }}
                                                    edge="end"
                                                >
                                                    <Icon icon="mdi:close" fontSize={18} />
                                                </IconButton>
                                            )}
                                        </InputAdornment>
                                    ),
                                },

                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiPaperProps={{
                                elevation: 0,
                                sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                            }}
                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{
                                sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': {
                                        textAlign: 'left',
                                        backgroundColor: 'transparent',
                                        borderBottom: 'none',
                                    },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            renderTopToolbarCustomActions={() => (
                                <Box
                                    className="custom_row_page_wrrpr"
                                    sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                                >
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={pagination.pageSize}
                                            label=""
                                            onChange={(e) =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    pageSize: Number(e.target.value),
                                                    pageIndex: 0,
                                                }))
                                            }
                                        >
                                            {[10, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}

                            renderBottomToolbarCustomActions={() => {
                                const totalRecords = filteredData.length;

                                return (
                                    <Box
                                        className="custom_row_pagination_wrrpr"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            p: 1,
                                            width: '100%'
                                        }}
                                    >
                                        <Typography variant="body2">
                                            Total Records: {totalRecords}
                                        </Typography>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                            <TablePagination
                                                component="div"
                                                count={filteredData.length}
                                                page={pagination.pageIndex}
                                                onPageChange={(_, newPage) =>
                                                    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                                }
                                                rowsPerPage={pagination.pageSize}
                                                rowsPerPageOptions={[]}
                                                onRowsPerPageChange={undefined}
                                                showFirstButton
                                                showLastButton
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}

                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}




                        <MaterialReactTable
                            columns={memoizedColumns}
                            data={paginatedData}
                            enableSorting
                            enableMultiSort={false}
                            initialState={memoizedInitialState}
                            state={{
                                pagination,
                                globalFilter,
                                sorting,
                            }}
                            onSortingChange={(updater) => {
                                setSorting((prev) => {
                                    const next = typeof updater === "function" ? updater(prev) : updater;
                                    if (!next || next.length === 0) return [];
                                    const last = next[next.length - 1];
                                    return last ? [last] : [];
                                });
                            }}
                            positionActionsColumn="last"
                            enableSortingRemoval={false}
                            sortDescFirst={false}
                            enablePagination={false}
                            manualPagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            enableRowActions={true}
                            onPaginationChange={setPagination}
                            onGlobalFilterChange={setGlobalFilter}
                            rowCount={filteredData.length}
                            displayColumnDefOptions={{
                                'mrt-row-actions': {
                                    header: '',
                                    size: 80,
                                },
                            }}
                            renderRowActions={({ row }) => {
                                const [anchorEl, setAnchorEl] = React.useState(null);
                                const open = Boolean(anchorEl);

                                const handleClick = (event) => setAnchorEl(event.currentTarget);
                                const handleClose = () => setAnchorEl(null);

                                return (
                                    <Box>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            endIcon={<Icon icon="mdi:chevron-down" width={18} height={18} />}
                                            onClick={handleClick}
                                        >
                                            Actions
                                        </Button>

                                        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenPreviewOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:eye-outline" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Preview" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenDuplicateOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:content-copy" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Duplicate" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenRequestEdit(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:file-edit-outline" width={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Request an Edit" />
                                            </MenuItem>

                                            <Divider />

                                            {row?.original?.submission_type === 'LapiLock_No' ? (
                                                <>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Condensed', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Condensed" />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Itemized', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Itemized" />
                                                    </MenuItem>
                                                </>
                                            ) : row?.original?.is_this_mixed_metalogix_so === 'Yes' ? (
                                                <>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickCreateMetalogixPdf('Metalogix', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Metalogix" />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickCreateMetalogixPdf('Fusion', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                        </ListItemIcon>
                                                        <ListItemText primary="PDF - Fusion" />
                                                    </MenuItem>
                                                </>
                                            ) : row?.original?.submission_type === 'Lapilock-CodeOnly-ED' ? (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickLapilockPdf('Lapilock-CodeOnly-ED', row.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            ) : row?.original?.submission_type === 'capcode' ? (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickLapilockPdf('capcode', row.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            ) : (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickCreatePdf(row?.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon>
                                                        <Icon icon="mdi:file-pdf-box" fontSize={20} />
                                                    </ListItemIcon>
                                                    <ListItemText primary="PDF" />
                                                </MenuItem>
                                            )}
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenEmailModal(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:email-outline" fontSize={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="Email" />
                                            </MenuItem>

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickExportCsv(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon>
                                                    <Icon icon="mdi:file-excel" fontSize={20} />
                                                </ListItemIcon>
                                                <ListItemText primary="CSV" />
                                            </MenuItem>
                                        </Menu>
                                    </Box>
                                );
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                                value: globalFilter,
                                onChange: (e) => {
                                    setGlobalFilter(e.target.value);
                                    setPagination((p) => ({ ...p, pageIndex: 0 }));
                                },
                                InputProps: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {globalFilter && (
                                                <IconButton
                                                    onClick={() => {
                                                        setGlobalFilter('');
                                                        setPagination((p) => ({ ...p, pageIndex: 0 }));
                                                    }}
                                                    edge="end"
                                                >
                                                    <Icon icon="mdi:close" fontSize={18} />
                                                </IconButton>
                                            )}
                                        </InputAdornment>
                                    ),
                                },

                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}
                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiPaperProps={{
                                elevation: 0,
                                sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 },
                            }}
                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{
                                sx: { backgroundColor: 'transparent', borderBottom: 'none' },
                            }}
                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': {
                                        textAlign: 'left',
                                        backgroundColor: 'transparent',
                                        borderBottom: 'none',
                                    },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            renderTopToolbarCustomActions={() => (
                                <Box
                                    className="custom_row_page_wrrpr"
                                    sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}
                                >
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={pagination.pageSize}
                                            label=""
                                            onChange={(e) =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    pageSize: Number(e.target.value),
                                                    pageIndex: 0,
                                                }))
                                            }
                                        >
                                            {[10, 25, 50, 100].map((pageSize) => (
                                                <MenuItem key={pageSize} value={pageSize}>
                                                    {pageSize}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>
                            )}
                            muiTablePaginationProps={{
                                rowsPerPageOptions: [],
                                showFirstButton: true,
                                showLastButton: true,
                            }}

                            renderBottomToolbarCustomActions={() => {
                                const totalRecords = filteredData.length;

                                return (
                                    <Box
                                        className="custom_row_pagination_wrrpr"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            p: 1,
                                            width: '100%'
                                        }}
                                    >
                                        <Typography variant="body2">
                                            Total Records: {totalRecords}
                                        </Typography>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                                            <TablePagination
                                                component="div"
                                                count={filteredData.length}
                                                page={pagination.pageIndex}
                                                onPageChange={(_, newPage) =>
                                                    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
                                                }
                                                rowsPerPage={pagination.pageSize}
                                                rowsPerPageOptions={[]}
                                                onRowsPerPageChange={undefined}
                                                showFirstButton
                                                showLastButton
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}

                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        />








                        {/* <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)}> */}
                        {/* <Menu
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                            anchorEl={anchorEl}
                            disableEnforceFocus
                            disableAutoFocus
                            disableRestoreFocus
                        >

                            <MenuItem onClick={handleClickOpenPreviewOrder}>
                                <ListItemIcon>
                                    <Icon icon='mdi:eye-outline' fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary='Preview' />
                            </MenuItem>

                            <MenuItem onClick={handleClickOpenDuplicateOrder}>
                                <ListItemIcon>
                                    <Icon icon='mdi:content-copy' fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary=' Duplicate' />
                            </MenuItem>
                           

                            <MenuItem onClick={handleClickOpenRequestEdit}>
                                <ListItemIcon>
                                    <Icon icon='mdi:file-edit-outline' fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary=' Request an Edit' />
                            </MenuItem>
                            <hr />
                           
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

                            <MenuItem onClick={handleClickExportCsv}>
                                <ListItemIcon>
                                    <Icon icon='mdi:file-excel' fontSize={20} />
                                </ListItemIcon>
                                <ListItemText primary='CSV' />
                            </MenuItem>
                        </Menu> */}
                    </Box>
                </CardContent>
            </Card>


            {/* ADD PO MODAL */}
            <Dialog
                open={openSalesReview}
                onClose={handleClickCloseSalesReview}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Add PO Number
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseSalesReview}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent >
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Do you want to open this Sales Order to make changes and/or add PO?
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseSalesReview} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >



            {/* ORDER PREVIEW MODAL */}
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
                                                        <div className="logo"><img src={`/images/pages/fusion-orth.png`} /></div>
                                                    </td>
                                                    <td>
                                                        <h1 className='textCenter'>Sales Order Form</h1></td>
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
                                                    <td colSpan="3" className='alignTop'><p><b>Patient Number and Initials : </b> <br />{orderPreviewSoData?.patient_initials_number}</p> </td>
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
                                                    <td className='border' colSpan="3"><p>SEND PO: ORDERS@@.COM</p></td>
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



            {/*  DUPLICATE ORDER MODAL */}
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
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}> Are you sure ? This will re-created this sales order!

                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseDuplicateOrder} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleCreateDuplicateOrder}>Yes</Button>
                </DialogActions >
            </Dialog >


            {/* REQUEST EDIT MODAL */}
            <Dialog
                open={openRequestEdit}
                onClose={handleClickCloseRequestEdit}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#fdb615" }}>
                    <Typography variant='h6' component='span' color="white">
                        Request an Edit
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseRequestEdit}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent >
                    <Typography variant='h4' component='span' >{selectedRow?.facility || '-'} - {selectedRow?.surgery_date}
                    </Typography>
                    <form>
                        <CustomTextField
                            fullWidth
                            label="To"
                            sx={{ mb: 6, mt: 4 }}
                            name="to"
                            value={formData.to}
                            onChange={handleChange}
                            InputProps={{ readOnly: true }}
                        />
                        <CustomTextField
                            fullWidth
                            label="CC"
                            sx={{ mb: 6 }}
                            name="cc"
                            value={formData.cc}
                            onChange={handleChange}
                            InputProps={{ readOnly: true }}
                        />
                        <CustomTextField
                            fullWidth
                            label="Subject"
                            sx={{ mb: 6 }}
                            name="subject"
                            value='Sales Order Edit Request'
                            onChange={handleChange}
                            InputProps={{ readOnly: true }}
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

                    {/* <FormLabel component="legend">Attached File </FormLabel>
                    <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '16px', mb: 4 }}>
                        <Icon icon='mdi:file-pdf-box' fontSize='30px' /> sales_order_report_468.pdf </Box> */}
                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseRequestEdit} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleSend}>Send</Button>
                </DialogActions >
            </Dialog >



            {/* EMAIL SEND MODAL */}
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
                    <Typography variant='h4' component='span' >{selectedRow?.facility || 'Unknown Facility'} - {selectedRow?.surgery_date || 'Unknown Date'}
                    </Typography>
                    <form>
                        <CustomTextField
                            fullWidth
                            label="To"
                            sx={{ mb: 6, mt: 4 }}
                            name="to"
                            value={formData.to}
                            onChange={handleChange}
                            error={!!emailErrors.to}
                            helperText={emailErrors.to}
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
                            <Icon icon="mdi:file-pdf-box" fontSize="30px" /> {selectedRow?.order_id ? `sales_order_report_${selectedRow.order_id}.pdf` : 'No file selected'}
                        </Box>
                        <TextField
                            type="file"
                            fullWidth
                            className={`custom-file-label ${!formData.attachedFile ? "custom_file_wrrpr" : ""}`}
                            variant="outlined"
                            sx={{ mb: 2 }}
                            onChange={handleFileChange}
                        />
                    </form>



                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseEmailModal} variant='outlined'>Cancel</Button>
                    <Button variant='contained' color='warning' onClick={handleSend}>Send</Button>
                </DialogActions>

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
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Are you sure ? This will permanently delete this sales order!
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-redbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseDeleteOrder} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit'>Yes</Button>
                </DialogActions >
            </Dialog >


            {
                rawResponse && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-9999px',
                            left: '-9999px',
                        }}
                    >
                        <PdfContent ref={pdfRef} orderPreview={rawResponse} fusionAddress={fusionAddress} />
                    </Box>
                )
            }
        </div >
    )
}

export default submittedOrders

