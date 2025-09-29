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
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts.vfs;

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
            pdfCreated(res?.data)
        }
    }

    const handleClickCreateMetalogixPdf = async (type, order) => {
        const res = await billFacility.fetchMetalogixProductsPdf(order?.encrypted_order_id, type);
        setAnchorEl(null)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            pdfCreated(res?.data)
        }
    }


    const handleClickLapilockPdf = async (type, order) => {
        const res = await billFacility.fetchLapilockProductsPdf(order?.encrypted_order_id, type);
        setAnchorEl(null);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            pdfCreated(res?.data);
        }
    }

    const pdfCreated = (responseData) => {
        const orderPreviewSoData = responseData?.so || {};
        const products = responseData?.products || [];

        const safe = (value) => value ?? '-';

        const headerText = orderPreviewSoData?.invoice_facility !== 'Invoice facility from Metalogix'
            ? "> Issue PO to 'Fusion Orthopedics USA' not 'Fusion Orthopedics' <"
            : "";

        const logoBase64 = orderPreviewSoData?.is_this_metalogix_SO === 'Yes' &&
            orderPreviewSoData?.invoice_facility === 'Invoice facility from Metalogix'
            ? "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAACq8AAAH8CAYAAABFUKccAAAACXBIWXMAAC4jAAAuIwF4pT92AAAF0WlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgOS4xLWMwMDIgNzkuYTFjZDEyZjQxLCAyMDI0LzExLzA4LTE2OjA5OjIwICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgMjYuMiAoTWFjaW50b3NoKSIgeG1wOkNyZWF0ZURhdGU9IjIwMjUtMDEtMjJUMTM6MjQ6MjYtMDc6MDAiIHhtcDpNb2RpZnlEYXRlPSIyMDI1LTAxLTIyVDEzOjI3OjAzLTA3OjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDI1LTAxLTIyVDEzOjI3OjAzLTA3OjAwIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgcGhvdG9zaG9wOkNvbG9yTW9kZT0iMyIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDo3Nzc0MzI5MC0wNGUwLTRkMDMtOWNkNC00Y2E5MTE5M2Y1YWEiIHhtcE1NOkRvY3VtZW50SUQ9ImFkb2JlOmRvY2lkOnBob3Rvc2hvcDo5NDNiZDI2Yi1lOTkwLWE5NDQtYjhmNC1hYzFlM2RjNzRmNDAiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDo3OGZjMGZiYy04Mjc2LTQ5OGQtODg1NS0wZjJiZjQxMTgyMzAiPiA8eG1wTU06SGlzdG9yeT4gPHJkZjpTZXE+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJjcmVhdGVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjc4ZmMwZmJjLTgyNzYtNDk4ZC04ODU1LTBmMmJmNDExODIzMCIgc3RFdnQ6d2hlbj0iMjAyNS0wMS0yMlQxMzoyNDoyNi0wNzowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDI2LjIgKE1hY2ludG9zaCkiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjc3NzQzMjkwLTA0ZTAtNGQwMy05Y2Q0LTRjYTkxMTkzZjVhYSIgc3RFdnQ6d2hlbj0iMjAyNS0wMS0yMlQxMzoyNzowMy0wNzowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDI2LjIgKE1hY2ludG9zaCkiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDwvcmRmOkRlc2NyaXB0aW9uPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+Jm1ptwAApKpJREFUeJzs3d1xW0fWNuzVU0/Vd0g9Z++ZOBGIEwE5EQgTgbYjEByBoAgMRWAogoEiMBXBkBEMGcFDRtDfwW7ZsizxF8DaP9dVxfKMLQG3LRLA7n336lJrDQAAAAAAxqWUcpad4Rmuaq1X2SEAAAAAgBxFeRUAAAAAYBxKKV1ELCLidW6SnbiOiG1ErBVZAQAAAGBelFcBAAAAAAauTVndRMTL1CD78yEiVrXWm+wgAAAAAMD+/S07AAAAAAAAP1ZKWUXEbzHd4mpExNuIOC+lnGQHAQAAAAD2z+RVAAAAAICBKqVsIuJNdo4Duo2Is1rrRXYQAAAAAGB/TF4FAAAAABigUkoX8yquRkQcRcSmlPIiOwgAAAAAsD/KqwAAAAAAA1NKOY6IdXKMLK8iYpUdAgAAAADYn1Jrzc4AAAAAAMBXSimbmN/U1W/9vdZ6lR0CAAAAANg9k1cBAAAAAAakTV2de3E1wvRVAAAAAJgs5VUAAAAAgGFZZAcYiEV2AAAAAABgP5RXAQAAAACGZZEdYCCOSiln2SEAAAAAgN1TXgUAAAAAGJbj7AADcpIdAAAAAADYPeVVAAAAAIBheZkdYEBeZAcAAAAAAHZPeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBglFcBAAAAAAAAAAAAOBjlVQAAAAAAAAAAAAAORnkVAAAAAAAAAAAAgINRXgUAAAAAAAAAAADgYJRXAQAAAAAAAAAAADgY5VUAAAAAAAAAAAAADkZ5FQAAAAAAAAAAAICDUV4FAAAAAAAAAAAA4GCUVwEAAAAAAAAAAAA4GOVVAAAAAAAAAAAAAA5GeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBglFcBAAAAAAAAAAAAOBjlVQAAAAAAAAAAAAAORnkVAAAAAAAAAAAAgINRXgUAAAAAAAAAAADgYJRXAQAAAAAAAAAAADgY5VUAAAAAAAAAAAAADkZ5FQAAAAAAAAAAAICDUV4FAAAAAAAAAAAA4GCUVwEAAAAAAAAAAAA4GOVVAAAAAAAAAAAAAA5GeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBglFcBAAAAAAAAAAAAOBjlVQAAAAAAAAAAAAAORnkVAAAAAAAAAAAAgINRXgUAAAAAAAAAAADgYJRXAQAAAAAAAAAAADgY5VUAAAAAAAAAAAAADkZ5FQAAAAAAAAAAAICDUV4FAAAAAAAAAAAA4GCUVwEAAAAAAAAAAAA4GOVVAAAAAAAAAAAAAA5GeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBglFcBAAAAAAAAAAAAOBjlVQAAAAAAAAAAAAAORnkVAAAAAAAAAAAAgINRXgUAAAAAAAAAAADgYJRXAQAAAAAAAAAAADgY5VUAAAAAAAAAAAAADkZ5FQAAAAAAAAAAAICDUV4FAAAAAAAAAAAA4GCUVwEAAAAAAAAAAAA4GOVVAAAAAAAAAAAAAA5GeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBglFcBAAAAAAAAAAAAOBjlVQAAAAAAAAAAAAAORnkVAAAAAAAAAAAAgINRXgUAAAAAAAAAAADgYJRXAQAAAAAAAAAAADgY5VUAAAAAAAAAAAAADkZ5FQAAAAAAAAAAAICDUV4FAAAAAAAAAAAA4GCUVwEAAAAAAAAAAAA4GOVVAAAAAAAAAAAAAA5GeRUAAAAAAAAAAACAg1FeBQAAAAAAAAAAAOBg/ic7AAAAAAAAAONRSjl7zu+vtZ7vJAgAAAAwWsqrAAAAAAAAM1ZKOYmIFxFx3L4iIs6++iWnO36+b//WZUTctP990f73Tfvfyq4Ae/LNZoSzb/7xt///qW6ivZ5/5SL+eN2/qrVe7ei5AAAYEeVVAAAAAACAiSulHEdfTD2LP0qqJxFxlJPoT1599b//UpRtZdfb6MtOV+3rIvrC08WeswGM0lev+yfRb1D48tfjiHh54Div7/qHX21q+LKZ4Sb+KLheRMSN13sAgOkptdbsDAAAAAAANKUUi7Z/eF9rXWWHgLFpk/RO2tdx7Hhy6gBdxh+F1vOIuKi13uTFATicVlI9iT+/7r/60a8fuS8bGS6iL7aeh8mtAACjpbwKAAAAADAgyqt/orwK92ilpbP2dRLTLSw91nW0ImtEnJvYB0zBV6/5J+1r6psTHuNz/FFsvfC6DwAwfMqrAAAAAAf0TcHkONxsvI5+Utp59DcYt5lhYAiUV/9EeRW+UUo5iT8+S5xFxFFemtH5HP1njq1SEzAGXvOf7Uuh9Tz6682rzDAAAPzZD8urpZQXEbFoXycR8fJAmZ7j9w+fbnQwB1/9nJ7FeHbUX0b/c7qptZ7nRgGA/fnqiMYXmTlgZs7D8aAMWCutriLiTW6SwbuNiG1ErJVKmCvl1T9RXmX2vlkHPotx3K8Zg9voryHOoy+zXmWGAYhQVj2AL1O5z6PvFFxlhoGhGMn9jHP9AoDp+W55tZSyjP5mypg/DN9GxCb6Gx1XuVFgt9qHxy7Gf8PzMiKWPmQCMBVflZIWMe7P0jB2n6K/FjzPDgJflFJWEfEuO8cIfYqITimduVFe/RPlVWaplZcW7WsMQwum4DL6MtPGBhrgkEopi/hjk4INCof1pcy6jb4Yd5MZBg5pxJusP0bESg8IYBr+Ul4tpWxifG9O93kf/Y3Lm+wg8Bxth/06pvcz+nOtdZ0dgv1rF0GL+ON4VAvvTNVt9FOmt2Fyx2yUUrro36eVVmE4PkS/kHmTHYR5m+hayyHdRsSZEglzorz6J8qrzEYrrHbRr58pL+X6Mgl+66Q/YNe+OQH1dWYW/uIy+gFZ565BmbJSyjoi3mbneCbXijPz1ZC3s5j29ZJTx2dgBt/Pn+OBXYk/lVcnfjPlNvpJHdvsIPAUMyjEfKi1LrNDsB9t4X0dEae5SSDNx+gnTd9kB2E/JrLQA1N1GX3p7SY7CPM08bWWQ1JgZVaUV//EDUkmTWF1FL4UWTdOdwCeSmF1lK7jj9f/i9wosBvttWgb07ln+7HW2mWHYL/a9+0m5vn+eRt9z8LAxglow96WMa/r/9voh8ysf/QLfi+vzuiGuzcvRmXC01a/518K5tPTite/ZueAAVC4mKhSyjIifsnOAdzpstZ6kh2C+fEesXO3EXFiqj1zoLz6J8qrTM5XpxMtYz43rKbiS5Fp7TMJ8BCllEX0r/lzuM83ZYqsTEIpZRvTKwAakjVhrS9zHk50vbcAyHC1NYBNTGfjwFP88LW61Fq/jKL97ZCJkpm8wyjM8I34NiKO/WxOh+Iq/IUC68S0CTn/yc4BPIjiCwfVFqQuYrqnZ2T5XGs9yw4B+6a8+ifew5mMtla2iOkVBubqMvrBE1tr2sDXvpqq1YVrwim6jr6AsrGRgTGZ+CZrQ7ImyqlWf/E5IhauP8ajlLKKiHfZOQbin987zeRLefUq5re7V4GVQZthcfULNyQmws16+CFF/QkppZzHvHfJwZh4/eWgJjrJYii+u8gFU6K8+ifWihi1tkbWRV9isk42TbfRT+NbKTHBvLVNCl1YL5yTz9GXWDfZQeAurXtwFdP9PHpdaz3ODsFutWup/2bnGCDDkkZgxp2vu3x3MMXf2tTVuRVXI/pvjm12CLjDJub5ItZlB2BnVjHdCyB4jqPop3Iwcm3qqoVoGI+j6Kdcwd61hVXF1f1ZZQcAgPuUUs7aZpb/Rj9lxTrZdB1FPw3qv6WU81ZeA2ailHJcSlmVUm6iP4nOeuG8nEbEr6WUm1LKuq0HwBB1Me3Poy9LKYvsEOzcWXaAgTqKiHPvOcOluPpD3/2c/LeY98270zYaHQalfV/O9Ubny1YGYsTam7Hx/fBjb1xQTMIiOwDwaIvsAMzGKjvAxJ36LAXAUJVSulLKRUT8FvNd452zLyWmq1LKsq2TAhNUSjlpRxnbpEBE/+f/Nv7YyLBIzgPfWmQHOIBFdgB27jg7wIAdhYGNg6S4erfv9cH+FhF/+Zszs1KUY0jaDbhVcoxsL7ID8GyL7AAwAsvsADzbWXYA4NGOswMwfW1xapEcYw6W2QEA4ItSyotWVLyKfuqem1S8jIhfIuKqTWR8kZwH2JE2Wfs8Iv4ThnjwfacR8W8bGRiYOUyFPs4OAAf2qpSyyg7BX2zCmsBdbr79G39LCDE0R9F/48BQbMPuzOPsADzbWXYAGIFFdgCAGbJgwCEswjXdIXTZAQCglVZXEXEVfVHxZWoghugo+omMV46ThnH7qrT6W8yjBMbz2cgAh+W1eXousgOMwDsDG4dj5qdsP0it9erbv6e82tNGZxDa96Eb6sqrU3CSHQBG4KXFKgCYpGV2gJk4KqV02SEAmKdvSquOiuYhvj5Oem1NCMZDaZUd+Hojw8ZGBoAHu8gOMBKb7AA4ZfuBPn7vbyqv/kEbnVTt++9ddg7YESVseJiT7AAAwO606zqfhQ+nyw4AwPy0SSpXobTK070NU/hg8JRW2YOjiHgT/UYGJVaAe7QJjZ+zc4zAq3adSq5NWCO4z/p7f1N59c+2FgrI0L7vtskxADi8F9kBAICdWmYHmJlTN/sAOJRSSldKuYr++F83pHiur6fwrZKzAF8ppZworXIAX0qspnED3G2VHWAkVtZJ87TysM+Nd/tQa7343j9QXv2zl+GFjxyr6L//YPRKKWfZGWBETrIDAAC70W42LZJjzNEyOwAA0/bV5L1fwxouu3cU/cmAV6WULjsMzFkp5biUsomI/4TyAYdjGjfAHWqt5xHxITvHCBxFP/mTA2ul4VVyjKG7rLUuf/QPlVf/6q3iFYdUSllEf2ECAADAeC3CFLYMXXYAAKaplZi2YfIeh/EyIn4tpZyXUk6yw8DctAnIF9FPw4RD+3oad5ecBWCIVhFxnR1iBE7bBFAOaxPuC9zlNu4Z+qG8+n1bO5s4hPZ9tkmOAQAAwPMtswPM1JGbewDs2lclpte5SZih04j4j2Ok4TBKKYtSylX0xUGlA7IdRb+R4cKwLYA/1Fpvwgb2h1q1SaAcQCsL2+x6t1Wt9equX6C8+n3GKXMom3AxDAAAMGptOtar7Bwz1mUHAGAaSilnSkwMxJdjpLvsIDBFX03X/nf0k49hSF5FxG+llK0CEkCv1noeER+yc4zAUUSss0PMQbsnsEqOMXSfa63r+36R8uqPvbYowD61Br6d+wAAAOO3zA4wc6du6AHwHKWUF6WUTUT8FkpMDMeXCXznPuvA7rT7cxfhHh3D9zoiLtpEeAD6ouB1dogReF1KWWSHmIFN2PR6l9t44NAJ5dW7rS0IsA/t+2qVHAMAAIBnase5LpJjoEAMwBO1m3pXEfEmNwn80Gn05aVldhAYs1LKSSnlIiJ+CUUDxuMoIt6VUi5KKWfJWQBS1VpvwjrsQ23aujV70DaWOIntbsta69VDfqHy6t2Oom9Kw65tw4UxAP0OfwBg3Bbh+m4IuuwAAIxLm7a6jf7IaO/lDN1RRPxiCis8TSsY/CeUDBivVxHxWyllrYwEzFmt9SIi3mfnGAF9tz0ppZxExLvsHAP3qda6eegvVl6936ndrOySBj4AX7nJDgAAPNsyOwAREXFUSumyQwAwDl9NW3VkNGNjCis8wlfTVhUMmIq30b8PnCXnAEhTa11FxGV2jhF43a592a1NdoCBu41HDppQXn2YX1pzGp5FAx8AAGA62jWezYnD0WUHAGDY2rTVdZi2yrh9mcK6NX0PfqyVvE1bZYpehimsAF12gJHwXrFDhhU+SFdrvXnMb1BefbhNdgDGrb0hbJJjAAAAsDvL7AD8yaljdAH4kbbp5Dz6iWUwBa8j4sr0PfiztlHhPCJ+yc4Ce2YKKzBbtdaLiHifnWMEXkbEKjvEFBhW+CCfaq3bx/4m5dWHe9V2ZMNTrUIDHwAAYBLaBsVFcgz+apkdAIDhMX2PCTuKfvreKjsIDEEr8V1FxGlqEDicL1NYV9lBAA6t1rqKiMvsHCPw1kaHndhkBxi463jiRGTl1cfxA82TtO8bO/oBAACmYxGOGx6iLjsAAMPRpu9tw/Q9pu9dKeXckaDMWRtC9Fu4TmOevrwPHGcHATiwLjvASGxcKzxd+5xpM+zdulrrzVN+o/Lq4/mB5lHa98s2OQYAAAC7tcwOwHcdlVK67BAA5Ptq+t7r1CBwOKcRcdWOs4TZaBsVzsMQGTiNiAvvA8Cc1FovIuLn7Bwj8DKsZz+JYYUP8qHWev7U36y8+ngvI2KdHYJR2YRdngAAAJPRbgTZaT1cXXYAAHK1o3NN32OOjiLiPzbzMBft2uwq+tIe0L8PmMQNzEqtdR0Rn7NzjMA7Gxwep72fbpJjDN11RKye8wDKq0/zppSyyA7B8LUFIjv7AQAApmWZHYA7nToqEWCe2vS9TUS8y84CyX5tPwswWe0e3H/CRgX41lEYxgXMTxcRt9khRmCTHWBkVtEPueTHulrrzXMeQHn16TZ2LHGXdqNsnRwDAACAHWprAYvkGNxvmR0AgMNq67HnEfEmNwkMxptSiul7TFIrZ/+anQMGbJEdAOCQaq1X8czpjzPxqp1Uwj1KKWcR8TY5xtC9r7WeP/dBlFef7igittkhGLRN2O0JAAAwNYtwrTcGXXYAAA6nHX14ERGvcpPA4JxGf3z0cXYQ2IU2Yfs8bFSA+xy10g3AbNRa1xHxOTvHCLxr19D8QNsAuEmOMXSXtdbVLh5IefV5Tkspy+wQDE/bqXCanQMAAICdW2YH4EGO2jGiAExce70/D5tL4EdeRcSFG9SMXSsRnIf7b/BQZ9kBABJ0EXGbHWIE1tkBBm4VES+zQwxct6sHUl59vpUdq3ytLQC9y84BAADAbrXrPRPdxqPLDgDAfrXi6q+huAr3OYp+AutZcg54knYtdhWuxwCAO9Rar8LwgYcwrPEH2jXT2+QYQ/e+1nqxqwdTXn2+o4jYZodgGIyOBgAAmLRldgAe5dSGY4DpKqVsoi+uAg9zFBG/mU7P2LTi6nnYqAAAPECtdRMRn7JzjIBhjd9ona9tcoyhu6y1rnb5gMqru/GqHRMPq7DrEwAAYHLawtUiOQaPt8wOAMDuteLqm+wcMFK/KrAyFu179T+huApPcZ4dACBRFxG32SEG7igM5/vWJnzuvMtt7OEeifLq7rxrO/+YKaOjAQAAJm0RFq7GqMsOAMBuKa7CTiiwMnjte9SEbXi6i+wAAFlqrTdhXfAhTkspy+wQQ1BKWUTE6+wcA7eqtV7t+kGVV3dr0yaxMDNGRwMAAEzeMjsAT3KkmAEwDaWUF6WUi1BchV1RYGWwFFfh2T624hbAbNVatxHxKTvHCKzm3nVr//6b5BhD97nWut7HAyuv7tar6I+NZ342YQIPAADAJLWTVl5l5+DJuuwAADxPu5F0Ht6PYdcUWBkcxVXYiVV2AICB6KI/6pwfOwrFzU3ofN3lNva4xq68untv2/HxzES7iDY6GgAAYLqW2QF4ltNSynF2CACeRnEV9k6BlcFQXIWd+GkfR/oCjFGbQt0lxxiD16WURXaIDO3fW+frbt0+P1sor+7Hdu4jleei3fxaJ8cAAABgT9r1/SI5Bs+3zA4AwOMprsLBKLCSTnEVduJ9rXWTHQJgSGqt24j4mJ1jBDZz67q1f99Ncoyh+9R+hvZGeXU/jFSej00YHQ0AADBli3DdNwVddgAAHkdxFQ5OgZU0iquwEx9rravsEAADtYyI6+wQA3cU8xvetwlr/3e5jQOsqyuv7s9sRyrPRSllFRGn2TkAAADYq2V2AHbiSBkDYHTWobgKh6bAysEprsJOXNZau+wQAENVa70Jm9sf4k0p5Sw7xCGUUpYR8To7x8B17Wdnr5RX92vTjpVnYkopJxHxLjsHAAAA+9Ou/ZRmpqPLDgDAw5RSNhHxJjsHzNSvhrNwKO2aS3EVnuc6Is6yQwAMXa31PCI+ZOcYgU07CWWyWpdvlRxj6D7WWreHeCLl1f06in7EMBPSXqQ3yTEAAADYv2V2AHbq1CZjgOFTXIVB2LRSIexN+x47T44BY3cbEYtDTEUDmIhV9KV/fuxlTL/YuYm+08f3XccB740or+7faRs1zHSswuQdAACASWsbFxfJMdi9ZXYAAH6sraUrrkK+o4g4V2BlX9qmsvNQGoDnWtZaL7JDAIxFK/t3yTHG4G0p5Sw7xD60dYfT7BwD1x1yY4zy6mH84gJ/GtqL89vkGAAAAOzfItxInaJu6sdeAYxVKaWLiF+ycwC/O4oZHBnK4bXvqW243oLn+lBr3WSHABibWut5RHzIzjECm+wAu9Y2UK2SYwzdh/YzcjDKq4ezyQ7A83x1MQ0AAMD0rbIDsBdHYaIuwOC04Q+/ZucA/uJVuC/C7m3DCYfwXJ9rrcvsEABj1V5DL7NzDNzLUsoqO8SObcIGqrtcR8J9EeXVw3k1wR/qudmEFzEAAIDJa6duvEyOwf4sswMA8IdWXD1PjgH82GkpZZMdgmlo30uOaYXnuQ6bMgF2ocsOMALvpnLSeCllGT6H3mdRa7059JMqrx7Wu3YDjJFpR1a9zs4BAADAQXTZAdirV1NZdAUYu3ba1SYMDYChe9Puk8CTte+hN9k5YAJSiiUAU1NrvYiI99k5RmCTHeC52lrwL9k5Bu59+5k4OOXVw9u0BTlGopRyHBHr5BgAAMDz3WYHYPjaNbsbqtO3zA4AQET0N8EcHQ3j8KsNQDxV+975NTsHTMBPWcUSgCmqta4i4jI7x8BN4aTxTXaAgbtsPwsplFcP72VErLJD8CibsPMfgP24yQ7As9xkBwAe7SI7AKPQZQfgIBY2FwPkKqWsw2lXMDbnPkPxWO175jw5BkzBh1rrJjsEwAR12QFG4F0b/Dc6rXhr0+zduswnV17N8baUssgOwf1KKcuIOM3OAcA02SE9etvsAMCjnWcHYBSW2QE4iKOIWGSHAJirtj7+NjsH8GhHYT2ExzsPQ2LguT7XWpfZIQCmqN2vfZ+dYwQ22QEeq03/f5edY+B+zu4s/E/mk8/cppRyXGu9yQ7C97UXsV+ycwAwWZ+yA/Bs23DcGYzNJjsAw1ZKOYv+xBTmYRleFwAOrk1r2STHAJ7utJSyyjxWkvFoU7ZNuhqny+hPnrpqX19cxP0nUp394P+/CN8PT3EdNl8C7FWtddU2WXqf+rHTUsqy1rrODvIIm+wAA/d5CH+eyqt5jqL/IVnkxuAOm+wAAEzaNjsAz1NrvSmlvA879mAsPtZar7JDMHhddgAO6lUp5SR7ZznADG3DBD4Yu3ellPNa63l2EIbLlO3R+Bx9IfWq/fViB8OXzu/6h6WUFxFxEn2Z9aR9HYfC0PfcRsTCQCyAg1hE/17oevXHVqWU7RjutZRSVuGzxV1uYyD3Q5RXc70eYSt9FuwEBWDPLmutm+wQ7MQ6+otZnxtg2G7DUfDco908e5Odg4NbxkAW6QDmwLorTMrWCYP8SLu+2iTH4K9uoy+WnkfEedZGvva6cd7+7/brf9ZOxjyJflrrSfjc0NlwCXAYtdarVnh0QvOPfRnUeJYb427t84ThQ3dbDaWE/LfsAMSqHZPEQLRjIu0EBWBfBrOLiedrC61d9H+uwDDdRsSZG6o8QJcdIMl19JN25mrRbqwDsGcm8MHkfLlxDd+zDVPLhuIyIn6OiH/UWl/UWhe11vVQC5G11ota66bW2tVaTyLifyPiXxHxIfp/lzl5X2vdZocAmJM2fHDOa6UPcdqu7wfJJqoH+TykQZsmr+YbRSt9LryIAXAAy6EuDPI0tdaLtvllGxEvU8MA3/pSXL3IDsIoLLMDJNlEfzzkaW6MNEfRT1Hf5MYAmDbrrqN3G/3xmRF/TMq7+ervPdRZ++uL6KfpRcz3M8hUOGGQv2gTy/xs57qM/n13FMf63qVtRt62ry+fKRbRv6csYrol6Y+11lV2CICZ6qK/1pnqe8wubAZ8CsMqTG6/y230n6EGo0S/0OACIt97H0DzlVK2EfE6Owd+HsasFbh+S44BQ3QdEQsFqulqC6frcOQ0DMWn6I9Wu8kOwvDN/DPs39uRWDcx3wXZyzbRBwajlFKzMwyIdaIJKKWch/sQY/E5+hu1FxFxVWs93/cTttPpjqMvIn35q82h43EbESdjL8ixG+2I1v9k55ip2+gLq+s5/Ty2yW9fvqZyTXsZThFix+ZyjVlrLdkZmIZSyjIifsnOMXCfaq2L7BBfm/k6/0P9a2iT3ZVXh+UfCi152sXNv7NzEBFuSoyaDwTwF7fRFxrXFpvmod10W0Z/s83OPjisy+ivcTeurXiMUsom5rn54HOt9SwiopSyjnkf5WxNhkGZy43FB7JONHJu+g3ep+g/Q18coqj6UG2D6NlXX66vh+33z5XMWynlIvy8Htpl9GvPm+wg2SZSZL2NiKFOsmPE5nKNqbzKLtmE+SCDKUK2a8iLsBHyLoMrHEcorw6NXVRJWsnkIsZ7ITM1bkqMmPIqRET/nn4R/eesrfd2eJx2gblsX3P6fPY5IpbKU3BY7TXn/7JzJPnpyw1OE5LiY621yw4BX8zlxuIDWScaMeuug3Qd/dHL50O5yfgQ7XvpLPpCktPThunnWus6OwR5SimriHiXnWNGPkfEakgbD4aiXecvol9bHFuZ2sZK9mIu15jKq+xSez+5CtezdxnMpgvDGe41mD+rbymvDs+HWusyO8Tc2DExOG5KjNgMy6ufoz+K53xOR/EAHMLM3lMGe9EIUzfjaXB/ed2Z+ZQkr8MMylxuLD6QdaIRs+46GF+Okp7ECQVflZIWocg6JD5PzZjNcAeltPoI7XtzGeM4beUnE3TZl7lcYyqvsmtOcH6Q9J7bzO4nPtVgpuR+62/ZAfiLt+2HigNpNyotoAJPcV1rPau1bhRXAXavLcJfZ+c4kHM3+CDNMjtAku9Nh18n5BiKo+gLMADsiHXXQfgcfRHmRa11Mqc81Fpv2nrcIiL+HhHvYz7XjkN2FH1JmnnaZAeYgc8R8c92T+I8O8xY1Fov2ikb/xv9+8VtbqIf+qC4CjA8rez3KTvHwKX23Nrmxk3W84/Eh6EWVyOUV4dq03642LO2226OE3aA3dhkBwCYgU12gAO5yA4Ac9QW1V4mx8iy/s7f28Zwb+QdwjI7AMBUtCPeV8kx5uo2Ij5GxN+/bLpOzrNXtdarWuuq1nocEf+KvtxFntcGtMxPKWUV8z3B4RBuo9+IoLT6DG3jw6rW+iIifophbXr4mD2xDoA7dTHvNdOHyOy5rWK+a/wPcR0DX59RXh2mlzGfm/TZNtkBAAAASNNlB0hy/b3Ja20S6/bQYQbkVdvkCsDzraOfwsjh3EY/Ue641trN8ZSgWuu21noWEf8MJdZMBrTMSNussEyOMWUfon9d32QHmZI2vfs4hlFivQw/QwCD1tZMu+QYQ/cyEgqSpZRFRLw99POOTDf0kx+VV4frdfshY09KKeuwExQAAGCW2g31N9k5kqzv+GebA2UYqmV2AICxa1MXXyfHmJOvS6urod+UOoRa67kSa6qX4TPVnKzDZoV9uIyIf9Ral17X92cAJdbbiDjzZwwwfO3I9U/ZOQbu7SFPYWjr+5tDPd9IfRjD5H7l1WGzO3VP2gum9j0AAMB8ddkBEm1/9A/aYlb25JlMC2sxAM+2yQ4wIx9DafWHvimxXibHmZtlm8jJhNmssDfva60n3zstg/34qsT6Pg53LLTiKsD4dHG494mxWh/wuTZhE9VdLiNhGu5TKK8O21HM+7i+vdC+BwAAIOY7DerTA44RXh8gx1AdRcQiOwTAWJVSVtFPXWS/Pkc/kW/wx/8NQSuxnkQ/Wc/N5sM4ipHcKOVZNtkBJuY6Iv5Za11lB5mr9t/+OCI+HODpFgrKAOPSrr0WyTGG7lVbF9irdpK5TVR3G816gfLq8J2WUpbZISZmExZQAQAAZqtNCJrrdeH2Ab9ms+cMQ7fMDgAwRm3K4jI5xtTdRsRPtdYzhZfHq7Vu4nClJCLeHPLYUA7LZoWd+xQRJ2M41nXqaq03tdZlRPwj+s0i+/CTP2uAcWqv364n7vaulHKyrwc3sPBB3o9pzUB5dRxW+/zBnhPtewAAAKI/4mmObltp405tR/anvacZrlfWYQCeZBWO7NunTxFx/JD3cn7sq1LSP6Ofcsh+rbIDsHutMLBMjjElP9daF2OZjDUXtdaLWutZRPwrdju1+2fv5QCjtwrXEvfZ7PmxrT382OXYJvkrr47DUWiNP1vb+b9JjgEAAECidqP1TXaOJNtH/NrNnjKMxTI7AMCYtOmKc31/3bfbiPiXYtNutYlJJ2Fq0r6dmr46SetQGNiF24j4Z611nR2EH6u1bmN3U7s/+vMGGL92XdYlxxi6V/s4ZdzAwnvdxgi/N5VXx+NVO4KDp9uEi2kAAIC567IDJFo/9Be2G3RzniCwaEVnAB5mlR1goi6jP0Z6mx1kir6ZwrrLqXr82SY7ALvTBsXYrPB8lxFx5uj4cdjR1O6PtdZuZ6EASNXew22Eu9uqfXbcibZWu9nV403UqtZ6kR3isZRXx+WdY+uepjX6T7NzAAAAkG6ZHSDJ9RMWrjZ7yDEWRxGxyA4BMAZtqqK11937UGs9qbVeZQeZunbj+TgiPucmmayXpZQuOwQ7s8kOMAFfiqsX2UF4nK+mdr+Px216+ElxFWCSVjHvzf/32fUp49swsPAun8c64V15dXy2Jn88Tiv8/pKdAwAAgFytXPMyOUaW9RN+z2bHGcZmmR0AYCRW2QEm5jYi/tUmvHEgbareWfSFJHZvlR2A57NZYSc+Rl9cvckOwtO094tV9Jsefoq+jPwjnyPiH7XWzf6TAXBo7f18kRxj6E7bsMFnMbDwXrcx4hPnlFfH52W4yH+sTXYAAAAABqHLDpBo+9jf0Ca9fdp5kvF45QQcgLu1aYpuIO3OdfSlpm12kLlqhaR/xeMm6nE/01enYZUdYOQ+1lo7xdVpaCXWTa31JCL+Ef3mh0/t6330pVUTdgEmrr3O2wB3t1Up5fipv7n93tWuwkzUasyntiivjtPbUsoiO8QYlFLWEfEqOwcAAAC52ikmb7JzJPn0jMWr7Q5zjNEyOwDAwK2yA0zIZUScKLnka+Xhs3AE6K6tsgPwdKauPttHx8ZPV631ota6qrUu2tfK+znAfLQNcHdN4p67o3jaqWBfbNpj8H2faq3r7BDPobw6Xpt2440faBfSb5NjAAAAMAxddoBEm6f+xna84Zwnjy2svwB8X5ui+DI7x0Q4RnpgWunoJNyE3iXTV8dtlR1gxBRXAWD6uuwAA/f6KUMaSynLsIHqLrcxge895dXxOopn3HyaunZjaZMcAwAAgOFYZgdIcruDo4c3O8gxVkcRscgOATBQq+wAE+EY6YFqfyZnocC6S112AB7P1NVnUVwFgBlom9/eZ+cYuEcNaSylHId1h/tMYi1BeXXcXtul+kObsOsfAACA+P1m61yvETc7eIz1Dh5jzJbZAQCGZubvrbuk1DRwXxVYP+YmmYzT9vrBuKyyA4yU13gAmJFa6ypsfLvLY4c0btrv4fs+7WBoxSAor47furXNadqo6dfZOQAAABiMLjtAos1zH6DWehXzXnh9VUo5yQ4BMDCr7AAToNQ0ErXWm/ZnpcC6G8vsADxcuwdp6urjeY0HgHnqsgMM3OvW6bpTKWUZPoPe5TYm9L2mvDp+j22mT1obMb1JjgEAAMBAtOvEN9k5kly2I6t2Yb2jxxmrZXYAgKFwfPROKDWNkALrzrw2lGVUVtkBRujSazwAzFNbi/05O8fArdua/Xe1IQK/HCzNOC3aKSGToLw6DaetdU7ENoyNBgAA4A9ddoBEmx0+1jb6Hd1ztbhrURVgZpbZAUZOcXXE2p/dnCfS78oyOwD3ayXjuW4EfKrLiDjLDgEA5Km1riPic3aOAXsZd2+Q2hwmxmh9qLWeZ4fYJeXV6fhl7kfYGRsNAADAdyyzAyTa7OqB2k7u7a4eb4SOImKRHQIgWysyvc7OMWKKq9NwFgqsz9XZGDQKXXaAkbmNiG5KU7AAgCfrYt6DAO7ztp3q8iellFVEvDp0mBG5jgmejKC8Oi2b7ABZWnF3lRwDAACAAWkLYC+TY2T5tIebpusdP97YLLMDAAzAMjvAiF2G/36T0D5jnUV/45CnsTFoHJbZAUZm0Y4KBgBmrtZ6FTpM99l8vaGt9b7epaUZh0lulFJenZZXpZR1dogkm+gXOwAAAOCLLjtAos2uH7DdiJ1zSePV3E+9Aeat3VTqkmOM1XVEnE3xJtNctT/LRZim9BzL7AD8WCmlC/fdHuPnqR3fCgA8T611HRGfs3MM2Mv48zXBJifGaHyY6udN5dXp+e5o5SkzNhoAAIBvtYLNm+wcSW5rrds9PfZ6T487FsvsAACJFqHI9BS30U/ju8kOwm61jT2L5BhjZmPQsHXZAUbkUyunAAB8qwsb3u7yrpSyaIMa9b5+7LLWuswOsS/Kq9P0p9HKU9aKusZGAwAA8K0uO0CizUgfewwWc1lzAfiOZXaAkeocIz1dbfLNz9k5RmyZHYC/aqXi0+wcI3Ed8772BADuUGu9Cp957/PviHibHWLguuwA+6S8Ok0vYwaTUNrNok1yDAAAAIZpmR0g0WZfD9ymxn3c1+OPwFGYsAbMUCsymYLyeB/2OA2dgWgTFz9l5xipRXYAvqvLDjAiJmsDAHeqtW7C9QJP937qG2KVV6frTSllkR1iz9bRF3UBAADgd+2UjrleL14eYDFru+fHH7pldgCABMvsACM06WP9+Isu+gmMPM5RKaXLDsFfdNkBRmLyRQIAYGe6iLjNDsHoXNZaV9kh9k15ddo2Uz3KrhVz32TnAAAAYJC67ACJNvt+gjZBbs7ljFdtAiHAnCyyA4zMbfhvNitt8uIiOcZYLbID8Id2/+0oO8cIzKJIAADsRrte6JJjMC6zWVdQXp22o5jgNJRWyN0kxwAAAGCA2jXjnDc7bib2PEO1zA4AcChtKqIi0+Osaq1X2SE4rDaB8X12jhF6PdVBLCPVZQcYiS47AAAwLm0gwKfsHIzGbNYVlFen77SUsswOsWPbsFgKAADA93XZARJ9bLv4D2FzoOcZqoWSBTAji+wAI/O51rrODkGONonxMjvHCC2yA/D7RsDX2TlG4H0rqwMAPFYX/URNuMus1hWUV+dhVUo5zg6xC62Ie5qdAwAAgMFaZgdItD3UE7Vd33OeFHAUShbADCgyPdptzHsjDb0uO8AILbIDEBH+HB7iupXUAQAerQ0e6JJjMGyzW1dQXp2HozjgDax9KaWcRMQqOQYAAAADVUo5i4iXyTGyXLejpw7p0M83NMvsAAAHsMgOMDKzOdaPH2sTGd9n5xiZ16baD8IiO8AIdNkBAIBxa2u4H7NzMFjLua0rKK/Ox6tSyio7xDNtoi/iAgAAwPd02QESbQ/9hLXWTcz7mKtXbaMtwJQtsgOMyOWcjvXjXuuIuM4OMTKL7ABzZtL2g3yqtZ5nhwAAJmEZrhf4q09tzX1WlFfn5d1Yb6q04u2r7BwAAAAMU7vZ+iY7R6J10vNukp53KJbZAQD2RZHp0ZbZARgOx4E+ySI7wMwtsgOMwDI7AAAwDa4X+I7bmOn3hPLq/GzHdvRKO/bxXXIMAAAAhq3LDpDoMvEooXXS8w7FYmzrLACPsMgOMCKm8fEX7Xvic3aOEXntc1WqRXaAgfswt+NbAYD9atcLH7JzMBhdKzXPjvLq/LyMiFV2iIdqCxWb5BgAAAAM3zI7QKJ11hO3G7iXWc8/AEfhRj8wXYvsACOyzA7AYHXZAUbmLDvAjJ1lBxiw2xjRvVUAYFRWEXGdHYJ0n2qt2+wQWZRX5+ltm2Y6BuvoC7cAAADwXe0ad87Xjtvk518nP3+2ZXYAgD15nR1gJD6axsePtO+Nj9k5RmSRHWCOSimL6Ddl8X3ruU7BAgD2q33G6JJjkOs6Zv49MKfy6pyngHzPdujHr7SL5TfZOQAAABi8LjtAoo8DuJG6jX4a0Vy9KqWcZIcA2KW2NsvDrLIDMHjLmPdnpcc4yw4wU2fZAQbsNmzWAwD2qNZ6HhEfsnOQphvA+n6qOZVXV6HA+rWjiNhkh/iRVqzdJMcYms/tCwAAgKZdP8554+M2O0BbXNsmx8i2zA4AsGNn2QFGwtRV7tU+K62TY4zFS5uCUiyyAwyYqasAwN7VWpeh0zZHH1p5edbmVF69iX4Si92tf3g94B3023BEydduw+IBAADA93TZARJd11q32SGadXaAZIuhn3AD8EiL7AAjscoOwGisw/2phzrLDjAnpZTjiHiZnWPA1tkBAIDZ6LIDcFDXYU0hIuZVXo1a60WYhPGtTbswHYxSyjIiTrNzDMzCzk4AAIDvWmYHSLTNDvBFW3O5zs6R6CgUvYCJUGR6sE+mrvJQbX1/kxxjLM6yA8zMWXaAAfvo3hwAcChtffV9dg4ORg+smVV5NSKi1rqJiE/ZOQbkKAa0YNKOg1klxxia98ZEAwAA/FUp5SzmXa5ZZwf4xjo7QLJldgCAHTnLDjAS6+wAjM46O8BInGUHmJmz7AADtsoOAADMS611FRGX2TnYu/etrEzMsLzadDHvaSDfOm3TTodgE32hlt7n9uYEAADAX3XZARJdDnDa2yY7QLJXbVMuwNidZQcYgWsDB3is9tntY3aOETjymeqgzrIDDNTnAV5vAQDz0GUHYK8u9cD+bJbl1TZ2d5EcY2h+yV4MKKWsIuJVZoaBuQ3fpwAAAN9VSnkREW+ycyRaZwf4VltvmXsho8sOALADZ9kBRmCdHYDRWmcHGImz7ABzUEo5jnmfZHGXTXYAAGCe2kTO99k52JsuO8DQzLK8GuGH/Qc2WU/cjnp8l/X8A7VoN/4AAAD4qy47QLJtdoAf2GYHSNZlBwB4DkWmB9tkB2Cc2r0px4De7yw7wEycZAcYqNta6yY7BAAwX20yp+uG6Xnfrgn5ymzLqxG//7B/zs4xIK/a9NODatNyNod+3oF779gpAACAOy2zAyT6ONTNjrXWbURcZ+dIdFRK6bJDADzDWXaAEfg01PdhRmOdHWAETrIDzMRZdoCB2mQHAACI/qTm2+wQ7Mzn1lPkG7MurzaL8MP+tXdtCuohrcJu/q9desECAAD4sXbdOufryG12gHtssgMk67IDADzDSXaAEdhkB2D0tuG+1H1etknQ7NdJdoCB2mQHAACotV5F36di/G7DmvEPzb682nZId8kxhmbTpqHuXSllERFvD/FcI3EbfaEaAACAH+uyAyS6btNNh2yTHSDZqbIFMGIn2QEG7nYE78MMXLsvtU2OMQYn2QFm4DQ7wABdO8oVABiKWus6nCg+BatWRuY7Zl9ejfj9SLsP2TkG5GUc4NiaVpDd7Pt5RqbzggWj8iI7AADA3LRryTfZORJtswPcp13XfsrOkWyZHQDgiRSZ7rbNDsBkbLMDjMBJdoApK6WcZGcYqG12AACAb3Th5IYx+9xKyPyA8mpTa11GxGV2jgF506ai7tMmIo72/Bxj8sGufRidk+wAAAAztMwOkGydHeCBttkBknXZAQAeS5HpQbbZAZiGdi/ADei7nWUHmLiT7AADtckOAADwtTYoYJUcg6e5DevE91Je/bNFWCz42qZNtNm5UsoyIl7v47FH6rIVqIFxOckOAAAwQ112gESXYzmto9a6iXmvsRyVUrrsEACPdJIdYATOswMwKdvsAAN3kh1g4k6yAwzQda31IjsEAMC32uTOz9k5eDSnbz+A8upX2jfMMjnGkBzFHnYYllKOw66Ar91GX5wGxueolfEBADiAdkLIy+wcidbZAR5pkx0gWZcdAOCRTrIDDNznWutNdggmZZsdYOCO9jVghYjwmv892+wAAAB3WMS8hwWMzSenbz/M/2QHGJpa66aUchYRb5KjDMXrUsqytfh3ZRt9MZaepj2M2y/tWL1Ncg5258rrMgAMVpcdINFtjO9m6joi3maHSHRaSjn22RIYkZPsAAO3zQ7AtNRat6WU23C/5C4nYeLxvpxkBxig8+wAAAA/Umu9aSc9/Ts7C/e6jXnfy3gU5dXvW0bEWcx7msvXVqWU7S5utpRSVhHx6tmJpuODpj1Mwpuw6WFSSinX0ReS16aqAMAwtFM8XmfnSLQd2+eSWutVKeUy5r0OsAyn/ADjcZIdYODOswMwSecx78+49zkJP3s71ybaKk1/w/06AGDo2ga4T+EaYui6sa3lZ/pbdoAhat9Ai+QYQ3IUO5go2CYTvnvu40zIZa11mR0CgO96Gf171lU7nhgAyNdlB0i2yQ7wROvsAMm67AAAD6HIdK/bWutFdggm6Tw7wMAdZweYqJPsAAP0KTsAAMADddFP9mSYPtoU9TjKqz/QFqJ+zs4xIKdtauqTtMXP7a7CTMBtKEgDjMFRRPy7HcEAAOTqsgMkuq61nmeHeKJtzHsx9chnSWAkTrIDDNx5dgAm6zw7wMCdZAeYqOPsAAN0nh0AAOAh2kDGLjkG33cdTuF6NOXVO9Ra12Gn3dfetempT7GKfoodva7WepUdAoAH+1XpAADytEnoc76m3GQHeKq2mLpNjpGtyw4A8ADH2QEG7iI7ANPUBqnMeaPPfY6zA0zUcXaAAbrIDgAA8FBtsqc+2/B0bT2cR1BevV8XFg6+tmlTVB+s3WR8u5c04/TBiGiAUfr1GZs4AIDn6bIDJNtkB3imdXaAZKellOPsEAD3OM4OMHDn2QGYtPPsAAM25w1s+3SSHWBoRnzSBQAwX13osw3JB58pn0Z59R6tEb1IjjEkr6Kfovogrei62VOWMbqMR/z3A2Bw1tkBAGBuWunvdXaORJ/HfnJHmyh2nZ0j2TI7AMA9TrIDDJkbUOzZeXaAIbOZfC9eZAcYmM/ZAQAAHkufbVB0wZ5BefUB2sLU++wcA/K2lHL2wF+7iYijvSUZl9swIhpg7E4f8R4IAOxGlx0g2SY7wI6sswMk67IDANzjRXaAAZv7Bgz27yI7wMC9yA4wQSfZAQbmPDsAAMBTtD7bh+wc6II9h/LqA9VaV9E3pelt2lTVHyqlLGPe03G+tWzTZgAYty47AADMTJcdINFtRGyzQ+zIJjtAsqNSSpcdAuAOx9kBBuwqOwDTZrLvvY6zA0yQoTN/dpEdAADgGVZh02Wm97pgz/M/2QFGZhH9BYyLuoiX0d94WnzvH7ZjHVcHSzN8H2utm+wQAOzEWXYAAJiLUsoi+uvPudpOZcd2rfWmlPIp5r3JtQslXmC45vx+e5/z7ADMwnX4OfyR4+wAU9Lu3/FnF9kBpqht3jtOjsHu3UTEhY0XAMPR1l27iPgtO8sMXbZhmDyD8uoj1Fqv2g/8v7OzDMTrUsqi1rr9zj/bhpLvF5cRscwOAcDOvCylvJhKkQQABq7LDpBskx1gxzYx7/LqaSnluNZ6lR0E4Gv3nbCFyascxEUor3IYx9kBhsbn891qm1A34T7xpJVSvpwUs/IzBJCv1npeSvkQEW+zs8xMlx1gCv6WHWBsWlHzY3aOAdl8u0uzlLKKiFcpaYbnNiI6BSeAyTnJDgAAU9euNedcdLye2iSTtqYy9yOsltkBAL7jJDvAwF1lB2AWLrIDDNhZdgAm7XN2gCn5agiU4ur0HUXEm4i4aH/uAORbhbXXQ/q51nqRHWIKlFefZhn9NE36D6abL/+nlHISEe+ywgzQ0osVAADAk3TZAZJtsgPsySY7QLIuOwAAj3aVHYBZuMoOwGycZAdgmkopZxHxa3IMDu8oIn5VYAXI14bqLZJjzMXnWus6O8RUKK8+QfuB76Kfqkl/7N2qXZRsc6MMysda6yY7BAAAwEh12QGSbbID7MkmO0CyIzf1gAE6zg4wZI7C5UCusgMwGy+yAwzMRXaACdlkByDVr23IFQCJ2nC999k5Ju423LvYKeXVJ2o/8KvkGEPyLiJ+i4iX2UEG4jIcBQgAAPAkpZRFzPv68vNUizLt32vuR3N22QEAvnGcHWDADLDgUK6yAwzYaXYAJu0mO8AUtNLinK/h6a2zAwAQUWtdhdPE92k11bX7LMqrz9BGAH/KzsHg3EZE1yb0AgAA8HhddoBkm+wAe7bJDpDstJRynB0CgAe5yA7APLj5yQG9yA4wMFfZASZikR2AQTg1fRVgMLrsABP1uXUF2SHl1efrIuI6OwSDsmyTeQEAAHikVup7nZ0j0W1EbLND7FOtdRMm2S2zAwAAgzP3z0ccxkl2gIG5yg4wEWfZARiMRXYAAH4/Tfx9do6JuQ3vc3uhvPpMbbpmlxyD4fjUbsIBAADwNF12gGTbmZzksc0OkKzLDgDwlZPsAAN2kx2AWbnIDgAAz3SWHQCAXq11FRGX2TkmZD2TdfuDU17dgVrreWis00/g7bJDAAAAjFyXHSDZJjvAgayzAyQ7KqV02SEAmhfZAQbsIjsAEOEYavboIjsAAMAeddkBJmSbHWCqlFd3pDXWP2fnINVCyx4AAODpSimLiHiZnSPRddsgO3nt6Kq57/zvsgMAAIzEi+wATJP7egDAlLU1WHbAf8v9UV7drUVE3GaHIMXPXqgAAACercsOkGyTHeDA1tkBkp2WUo6zQwAAg3GeHQAAAJgcgxgZNOXVHWq787rkGBzep1rrOjsEAADAmLUS3+vsHMk22QEObJsdYACW2QEAAJiV4+wAAAAc1Gl2gCkopZxkZ5gq5dUdq7VuI+JDdg4O5joUlgEAAHahyw6Q7HOt9So7xCG1TcAfs3Mk67IDAHCnm+wAADv2MjvAgFxnBwAA2KdSyiI7w4ScZQeYKuXVPai1LiPiMjsHB7FoN9sAAAB4ni47QLJNdoAkm+wAyY5KKV12CAB+6CI7AAB7c5UdAABgz5bZASZkVUp5kR1iipRX96eLiNvsEOzVz7XWi+wQAAAAY9d2gM95AtBtRGyzQ2SotZ6HiUdddgAAAJihi+wAAAD7Uko5i4jT5BhTchQR6+wQU6S8uiet1LhMjsH+fKq1rrNDAAAATESXHSDZduanemyyAyQ7LaUcZ4cAAICZuckOAACwR+vsABP0ppWC2SHl1T2qtW4i4lN2DnbuOtxYBQAA2IlW2nudnSPZJjtAsk12gAFYZgcAAAAAAMavlNJFxKvsHBO1KaW8yA4xJcqr+9eF4++mZjHziTgAAAC71GUHSHZdaz3PDpGp1noVNv922QEA+K7j7AAAAADwUK1YuU6OMWUvI2KVHWJKlFf3rJUcF8kx2J2fa60X2SEAAAAmpMsOkGybHWAgttkBkh21iQgADMtxdgAAAAB4hFVEHGWHmLi3pZSz7BBTobx6AK3s+HN2Dp7tc611nR0CAABgKkopi+h3Ks/ZOjvAENRaNxFxm50jWZcdAAAAAAAYp1aofJscYy42bcotz6S8eiCt9Pg5OwdPdhsm6AIAAOxalx0g2WWt9So7xIBssgMkOy2lHGeHAABg0tyrBPbpIjsAwMytswPMyMvop9zyTMqrh7UIU0TGalFrvckOAQAAMBWtpPc6O0eydXaAgVlnBxiAZXYAACDNi+wAQ1VrPc/OAMCD3GQHAJirUsoqIl5l55iZt23aLc+gvHpArfy4SI7B4723MAIAALBzXXaAAdhmBxiSNoX2MjtHsi47AAB/cpwdgFk5yQ4AAACMTxsU8S47x0ytswOMnfLqgbUS5IfsHDzY51rrKjsEAADABHXZAZJ9dMLHd62zAyQ7KqV02SEA+N1xdgAAAAC4xyY7wIy9alNveSLl1QS11mWYJDIGt2FSLgAAwM6VUhYR8TI7R7JtdoCB2kZ/PT5ni+wAwOxcZAcAgATH2QEAAJ6rlLKMiNPsHDP3rpRykh1irJRX8yzCzZihW5iCAwAAsBdddoBk17XWbXaIIWrX4dvkGNlet6O+AA7lJjvAgJ1kB2BW3HD+vuvsAEzWcXYAmKCr7AAAc9LWEFfJMehtsgOMlfJqklrrVbhZN2Tva63n2SEAAACmpi2ovc7OkWybHWDgNtkBBqDLDgBAREQcZQcAFKF27CY7ADBpV9kBAGZmE65bh+JVKWWVHWKMlFcTtSkrH7Nz8Befa62r7BAAAAAT1WUHGIB1doAha5tJ5z5hq8sOAEDP0X8cgqnrHNBFdoABOc4OAADwVKWULpzeMDTvrCE8nvJqvmVEXGaH4He3EbHIDgEAADBhXXaAZJftNBbutskOkOxlKWWRHQKYjfPsAAP3IjsAs3CcHWDArrIDMFkvswMAADxFKeVFGJAwVJvsAGOjvJqs1noTbtwNyaL9mQDAXY6zAwDAGLUy3txvEK6zA4zEJjvAAHTZAQCIiIiz7ADMwnF2gAG7yg4AwMO0k1QA2L9NRBxlh+C7XpVSltkhxkR5dQBqrRcR8XN2DuK9D9QAPNBxdgAAGKkuO8AAbLMDjEGbTvspO0ey144QBg7kJjvAwB1nB2AWjrMDMBtX2QGGpJRylp0BAOAx2oCI19k5uNPKuu7DKa8ORK11HW7KZPpca11lhwAAAJiqtlgz90W1T077eJRtdoAB6LIDANPXhivwY8fZAZiFk+wAA3aeHWBirrIDDMyL7AAAAA9VSnkRTqwag6Pw5/RgyqvD0kXEbXaIGboNN4MAAAD2rcsOMACb7ABjUmvdhHWSLjsAAHGaHYBZOM4OADN1kh1gIi6yAzAIn7MDAMzAJvpiJMN3WkpZZocYA+XVAWnTVxbJMeaoa8cRAgAAsD9ddoBkt7XWbXaIEdpkB0j2sh0FBrBvl9kBhqyUcpKdgcl7lR1gqGqt59kZJuYqO8DAHGcHmIhtdgAAmLq2Rjj3k83GZtVOpOMOyqsD0y7C32fnmJEPbh4C8ARX2QEAYEzawtrL7BzJNtkBRmqTHWAAuuwAwCzcZAcYuJPsAExXKeUsOwPzYZjLXxxnB5iCdn/bRhiusgMATFUp5UVYJx2jo/Dndi/l1QGqta7CWP1DuKy1LrNDADBKV9kBAGBkuuwAA7DJDjBGtdaLcBP0tR36wAFcZAcYuLPsAEzaSXaAAXOvjH07zQ4wIV1E3GaHINVVdgCACVtFX4RkfE5LKcvsEEOmvDpcXfiAv0+3EbHIDgHAaF1kBwCAsWilu7kfZ3TZSpg8zTo7wAB02QGAybvJDjBwZ9kBmLST7AADdpMdYKKUgr9SSjnJzjAF7Zp3Ge5vz9lVdgCAKWonNbxNjsHzrNr0XL5DeXWg2rEdXXKMKescjQLAE13WWm+yQwDAiHTZAQZgkx1g5LbZAQagyw4ATN5FdoCBe2kKNnt0lh1gwC6yAzALJ9kBpqLWuon+NW3up2fM1VV2AICpaYXHTXIMnu8o/Dn+kPLqgNVatxHxITvHBH1o/20B4Ck22QEAYGS67AADsM0OMGZt49DH7BzJXpZSFtkhgEm7yQ4wAmfZAZiedjP6ZXaOAbvIDjBRF9kBBuYkO8CU1Fovaq0nEfFTRHwKk1jn5Co7AMAErcL1wlS8tr77fcqrw7cKu9N26bLWuswOAcBo3YbyKgA8WFuMmfvi2icnf+zENjvAACyyAwDTVWs9z84wAmfZAZikRXaAgbvKDjBRN9kBBuYsO8AU1Vo3tdZFrfVFrbVM8Ssi/hU2Wv7O2gfAbpVSziLibXIMdmvTNjDyFeXVgWvTRbqwK20XbsNCEADPs27vzQDAw3TZAQZgmx1gCtoJKtfZOZK9sbgJ7NncX2fvs8gOwCSdZQcYslrrRXaGibrIDjAwr3zO5ilqrdtaaxcR/8jOMgA+RwLsUPtsskmOwe4dhT/Xv1BeHYF2cb5MjjEFnR1fADzDbUSss0MAwFiUUo4j4nV2jmS3tdZNdogJ2WYHGIAuOwAwaVfZAQbuqE2+gV06yw4wYE4l3J+b7AADdJYdgPFq9/LfZ+dIdpUdAGBiVuFEs6l63U6so1FeHYl2s+tTdo4R+9CmtADAU9xGxJmpqwDwKF12gAHYZgeYmHV2gAFYZgcAJu08O8AILLIDMB2llJNwQ/ouF9kBpqrWep6dYYDOsgMweufZAZJdZAcAmIq2afJtcgz2a2Py/x+UV8elCyP3n+Ky1rrMDgHAaF1GX1y9yA4CACPTZQcYgE12gClpp6l8zs6R7KWpf8AeXWQHGIFFdgAm5Sw7wMBdZAeYuNvsAAOzyA7A6J1kB0h2lR0AYApaoXGTHIP9OwqDGn6nvDoibdrbIjnG2NyGG6YAPN5lRHyMiH/VWk8UVwHgcdqxN3OfInVtotFebLIDDECXHQCYrKvsACNgEwG71GUHGLiL7AATd5EdYGBellKOs0MwaifZAZJdZAcAmIhVWFefizfWF3r/kx2Ax6m1XpRS3kfEu+wsI7FUOAIO4HM4EmbMruKPG3Q33jcAYCe67AADsMkOMFHb6HelH+XGSPWmlLJsm5wBdqatPWfHGIMurAPxTK0k9yo7x5DZCLZ3FxFxmh1iYBZhAhZPd5wdINlFdgCAsSulnETE2+wcHNSmlHIy93Ve5dURqrWuWvvaReXdPtZaN9khgMn7WGvtskMAAAxFuxH/OjvHAGyyA0xRrfWmlLKNiDfZWZJ14cY6sB+fw7rzfRallBdzv7nEsy2yAwzc5+wAM3CVHWCAuvAZm6eb8+enW5+LAHZikx2Ag3sZ/bTdZW6MXH/LDsCTLSLiNjvEgF3GzH+4gYNZZgcAABiYLjvAAFzWWq+yQ0zYNjvAACyzAwCTdZ4dYASOQvGQ51tmBxi4i+wAM3CRHWCAXrXNmPAobVLenF1kBwAYu1LKKpzMMFdv2wDL2VJeHam2e6lLjjFUtxHR2eEFHMBnrzUAAH/RZQcYgHV2gCmrtW4j4jo7R7KXc1/UBPbmIjvASCyzAzBereT0MjvHwJ1nB5iBi+wAA7XIDsAonWQHSHaRHQBgzNr1wbvsHKTalFJeZIfIorw6Yu1mzYfsHAO0rLVeZIcAZuE8OwAAwJCUUhbhRnyEyaCHsM0OMADL7ADAJJ1nBxiJV6as8QzL7AAjcJ4dYOraUIa5bwj7nmV2AEbpJDtAsovsAAAjt8kOQLqXEbHKDpFFeXXkaq3LiLjMzjEgH2utm+wQAAAAM9VlBxiAT6bzH8Q6O8AAvHasKbBrykyPsswOwPi0aTqL5BhDd+nz9MFcZAcYoJc2J/AEJ9kBkl1lBwAYq1LKKiJeZedgEN7O9aQt5dVpWETEbXaIAbgMC4YAAAApWonudXaOAdhmB5iDWutV2MwboTAO7Md5doCReGMTAU/QRcRRdoiBO88OMCMX2QEGapkdgNE5zQ6QqdZ6np0BYIzahpl32TkYlHV2gAzKqxPQbtgsk2Nku42Izm5cAACANF12gIHYZgeYkU12gAHosgMAk3SeHWBEVtkBGJ1ldoAROM8OMCPn2QEGatGmJMO9SimL7AzJbCoFeLpNdgAG51WbxjsryqsTUWvdRMTH7ByJlrXWi+wQAAAAM7bMDjAAn2yqPKhtdoABeOlmKbAH59kBRkTBiQcrpXQR8TI7xwicZweYkYvsAAN1FDaJ8XBn2QGSnWcHABijVlB8lZ2DQXrXpvLOhvLqtCwj4jo7RIKPrbwLAABAgnYj3vGnEa9LKdXXYb4i4r/Zf+AD0WUHAKalnfRlitbDHIUNPDzcKjvACHy2Gexw2n9rr/fft8wOwGgssgMku8gOADA2rZj4LjsHg7bJDnBIyqsT0i4yF8kxDu06XEACAABk67IDwIy9LqUcZ4cAJuc8O8CIvPM6zH1MXX2wbXaAGbrIDjBQL9vPLfxQKx/N/bX9IjsAwAhtsgMweK/adN5ZUF6dmFrrRUT8nJ3jgBZ24QIAAORpZY3T7Bwwc112AGByzrMDjMwqOwCDt8oOMBLb7AAzdJ4dYMBW2QEYvC47QLLb1k0A4IFaIfFVdg5G4V3bKDN5yqsTVGtdR8Sn7BwH8LMPxAAAAOmW2QGA2d80BXas1rqNiNvsHCPyZi43lXg8U1cf7LrWepUdYobOswMMmOmr3GeRHSDZeXYAgDFp14zvsnMwKpvsAIegvDpdXUx7cfFTK+kCAACQq8sOAMTLUsoiOwQwOefZAUZmnR2AwVplBxiJbXaAOWqF4evsHAO2yg7AMJVSzsLGhIvsAAAjs8kOwOi8KqUss0Psm/LqRNVab2K6u72uw81RAACAdG0KzVF2DiAirJUAu7fNDjAypzYS8K12LOjcy00PtckOMGPn2QEGzPRVfqTLDjAA59kBAMaiFRBfZedglFallOPsEPukvDphtdbziHifnWMPFq2cCwAAQK4uOwDwu9dTX8gEDm6bHWCE1qWUF9khGIb2vrxMjjEW17XWi+wQM3aeHWDgVl7b+Vr7flgkx0jXuggA3KNdF6ySYzBeRzHxjX7KqxNXa11FxGV2jh362QIGAABAvrbodpqdA/iTLjsAMB1tgMCn7Bwj8zLclOQP63BKwUNtswPM3DY7wMC9DEV0/qwLr++fswMAjMgmvG/wPKdteu8kKa/OwyIibrND7MCnWus6OwQAAAAR4eYdDFGXHQCYnG12gBF6W0o5yw5BrlLKIiJeZ+cYkU12gDlrmxWmNAhnH5ZOOeAry+wAA3CeHQBgDFrh0ACIH7uMiI/ZIUZiNdXPo8qrM1BrvYrx37y4jvH/OwAAAExJlx0A+IuXrSwDsCvb7AAjtXHE9Hy1P/tNcowxuXbi3iBsswMM3FH005SZuXa99TI7xwBsswMADF0rGq6SYwzdsn1NYSDjvh3FRK8zlVdnota6jXG31Rdt5ycAAADJSildOOoIhqrLDsBOXGcHGJDj7ABz1tZkP2XnGKGX4SblnG3CZ+XH2GQHICIU0R7itY1ihKmrERG3Nh0APMgmXBfc5UOt9bytO3TJWcbitE3znRTl1XlZxjiP/fjZB2AAAIBB6bIDAD/0eqpHSM3MeXaAATnODoBC0xO9LaWcZYfgsFqx7XV2jpHZZAcgot2Hs3nmfmuTteerva87+tm1CsC9WsHQe8aPXcdXGz7bQEYbZx9mNbXPo8qrM/JVW31M45Y/1VrX2SEAAADotVKchTcYti47AM+2yQ4AX9RaNzGuNeUh2U7tphI/1j4nb5JjjM3nWutVdgh+d54dYARM1p63VXaAgdhmBwAYsnZdsEqOMXTL75y+3YW1h4c4iolddyqvzkzbOblMjvFQl+FmCwAAwNAsswMA9+qyA/A8tdbziPiYnQO+ss0OMFJH4b/dnGzDsaCPtckOwJ9sswOMhMnaM2Tq6p+cZwcAGLhNuC64y6c2afVPWpl1eegwI/W6nfoxCcqrM9R2yv+UneMelxFx9p2mPQAAALm67ADAvV5OaQFzxpYR8Tk7BDTr7AAjdlpKWWeHYL/an/Gr7Bwjc9vuVzEQrURg2tXDbEzWnp1VdoCBuDQxG+DHSinLsNnhLrdxR0G1XR9YC3uYyXweVV6dqfYD/88Y5kXox1BcBQAAGJxSShd2jcNYLLMD8Dy11pta61lEvI9hruExI+1Er8vsHCP2tn2OYoLan+3b7BwjtMkOwHdtswOMxMvwPTwbpq7+yTY7AMBQlVKOw2aH+6wesAmiC+tgD3EUE/k8+j/ZAchTaz1vL57bGMYH7tuI6L43HhoAAIBB6LIDAA92Wko5NhVn/GqtqzbR7ywiTlLDPN7/iz7zSUT8f098jKsdZeH51hHxa3aIEVuXUi5aEZiJKKWchMnET7XODsB3bSPiTXaIkXhdSlnWWtfZQdi7dXaAAdlmBwAYsE0Y/HCXy4d8bqq1XpVSVhHxy94Tjd/rUspi7D075dWZa9NNz9rO4FX0OwUzfIi+YX+T9PwAAADcoW1+HMLGR+DhlmEC6yS0NbNtjOBmcTuyrGtfuzhC+2oHj8FubKMvb7gZ9zRHEXFeSjmxsWAa2uvdefiZeIrPfg6Gqda6LaVcR979wrH5pZRybmPCdLV76Lv4TDsF177XAb6vlLIMa+f36R76C2ut61LKIvw3fYhNG2Bwkx3kqf6WHYBhqLVuop+A8HNEXB/oaW8j4mNE/L3WuhzzDxIAAMAMLLMDAI/WZQdgPkopi1LKJiL+L/rpGG7yT0xbv90kxxi7o4jYttIjI6a4+myb7ADcaZsdYGS8rk9U+3NdJ8cYkm12AIAhakMfVskxhu79EzZAdHvIMUVHMfLPK8qr/K7WelNrXddajyPiX9FPQ/2846e5jr6w+lNEHNdaO7trAQAARqHLDgA82lGbFAR7UUo5LqWsSylXEfHvcMzwHKyzA0zAq+gnsL7IDsLTfFVcVdJ/mus2UIXh2mQHGJmXodQ3VeuwSeFrm+wAAAO1Ce8Xd7mOJ6wltC7Z+12Hmag3pZSz7BBPpbzKd9Vat20a6lmttezw60thdWPSKgAAwDi08psFOBinLjsA01JKeVFK6UopFxHx34h4G44Wno128+hjdo4JUGAdt3Uorj7HOjsAd2tTsS6zc4zMaZtAz0S0AoiNWX+4fsLEPIDJa+vmjra/W/fUflitdRU+lz7UZqxrDMqrAAAAwH267ADAk52248vgWUopZ62UcRURv4bi1pxtsgNMhALrCLXXQWWmp7sNryFjsc4OMEJvnHowDe29eZMcY2i22QEAhqa9X6yTYwzdp1rr+TMfo9tBjjl4GRGr7BBPobwKAAAA/FArvdk9DuO2zA7AOJVSjkspq1LKVUT8Fn1hyyTumWs3nj5n55gIBdYRUVzdibVT+UZjG33ZmMf5VYF1EtbhZIFvbbIDAAzQJqyR3OU2dlA8bZO/3z/3cWbibZsePyrKqwAAAMBdltkBgGfrsgMwLqWUrpSyjYj/RsS7cPOev1plB5gQBdYRUFzdmXV2AB6mlYy3yTHGal1KOckOwdOUUhbh9f5b1604BEDT3i9eZ+cYuNUON66tI+J6R481dZuxrS8orwIAAAB36bIDAM92ZAIU9ymlnJRSNqWUm4j4NdyE4Q6mr+7clwLrcXYQ/qyU8qKUchGKTLvw0dTV0VllBxipo+hf00+yg/A47X14kxxjiDbZAQCGpBUDN8kxhu5zrXW9qwdr1xHdrh5v4l7GyD7HK68CAAAA39XKbo4+gmnosgMwPK2UtWzFrP9EX87yus9DrbIDTMyriLhQdhqOdlP6PPo/G55vlR2Ax6m1XoWNCk+lwDpO2/BZ+Hs22QEABmYT3i/u0+36Adsm2g+7ftyJeltKOcsO8VDKqwAAAMCPdNkBgJ05NdGPL0opi1LKNiL+LyJ+CcUsnsD01b34UnbqsoPMXSucXYXXx1352IqQjM86O8CIKbCOSCllE17zv+ez12+AP5RSFuGkmvu83+N7xyoirvf02FOzzg7wUMqrAAAAwF+0kttpdg5gp5bZAchTSjkupaxLKVcR8e9ws4XdWGUHmKCjiPi1lLLODjJXrTx8HqYp7cpteK0YrVrrNhQEnkOBdQTa6/6b7BwDtckOADAU7WSGTXKMobuuta729eC11pswcOOhXpVSVtkhHkJ5FQAAAPieZXYAYOe67AAcVinlRSmlK6VcRMR/I+JtRLzMTcWUmL66V29LKeftBikH0krDv4bi6i6tTe0bvVV2gJFTYB2wdqTur8kxhuq21rrJDgEwIJtwnXCfbt9P0NYhPu37eSbi3Rg+gyqvAgAAAN/TZQcAdu7IUdTzUEo5a0ef/l/0N+Mdgco+rbIDTNhpRFy1oynZozad+iL6kj+7cxsjOq6S72vlNdNXn+coIv7js/iwtDLHNjnGkG2yAwAMRbsmc4LN3T62YukhdNFfa3C/TXaA+yivAgAAAH/SbqjZRQ7T1GUHYD9a8WpVSrmKiN/C0accSLs59TE7x4QdRcS/SylrU1j3o332vQhF/31Yt6M9Gb9NdoCJ+LWUsswOwe/F1fOw9nGXdXYAgCFo12Gb5BhDdxsHPMmtXWN0h3q+kXtVSlllh7iL8ioAAADwrS47ALA3p6WU4+wQ7E4ppSulnEfEfyPiXUS8zE30F9cR8T6UG6dulR1gBt5GxEU73pgdKKW8KKVso59Qrby0e9e11lV2CHZmHaZb7covbUI+SRRXH+RTrfUqOwTAQGzCe8Z9ukNvWqu1biPi0yGfc8Tetc8/g6S8CgAAAPyuldpOs3MAe7XMDsDztCmr61LKTfSlq6G9bt9GX1b9Z631uJWXrlITsVet3PA+O8cMvIyI30opG1NYn6dNPrwKR3/u0yo7ALvTygjr5BhT8qaUcuG1/PAUVx9snR0AYAhKKYtwzXCfz61ImqELG6weap0d4EeUVwEAAICvLbMDAHvXZQfgadqUwHX0U1bfxvBuun+OiJ8i4rjW2rXj5JmPdbhpdChvIuLK0dOPV0o5K6VcRMQvMbzX0Cn5XGvdZIdg59bhdX6XXkX/Wn6WnGM2FFcf7NLneIB+DSb6qav82G0krjO2DVarrOcfmdOhriEorwIAAABf67IDAHt3VErpskPwOG3ax1X0pdUhuY5+4ubfa61ntdbNoY+KYxjan/syOcacHEV/9LTi0wO0idXbiPgt+sIY+7XMDsDuKQfsxVH0E7VX2UGmTnH1UdbZAQAGYhPeN+6zbiexpKm1rqPfTM39Vu3kvUFRXgUAAAAiIqKV2SzIwTx02QF4uFZo+HcM5zX6NiI+RsQ/a63HtdZV9s0KhqFNWnTT6LBeRl98Oldi/atWWt1EP7HacZ+H8aHWepEdgv1o5YDr7BwT9K69jh9nB5mitgnsPIbzWXrIrk3OBvj9vcP1w90ua62r7BBNF04IeIijGOA0YeVVAAAA4IsuOwBwMKdujo9DK129y87RfIqIn2qtL2qtneNE+YFldoCZOg0l1t99U1p9kxxnTm7DZM45WGUHmKjTiLgY6nGuY9X+ew5pE9jQrbIDAGQrpbwIU6gfYpkd4Iu2oXqVHGMsTof2eVN5FQAAAIhWYjvNzgEc1DI7AHdrE1ezS1fXEfFzRPy91rowiYn7tImL77NzzNiXEutFm6o/K6WURSnlPJRWs3TtaHkmzJTtvTqKiF9MYX2+UsqLtonhl+wsI2LqKkBvFf0JF/zYh6FtaG4nBPiM+jCrIX3WVF4FgKd7kR0AAGCHltkBgIPrsgPwY21yYtbE1duI+BgR/6i1Htda122KBTzUOhwrne1VRPxaSrkppayHdGNq19qU1XUp5Sr66Xo2ZOX4XGvdZofgYFbZASbuNCL+W0pZtelvPEIp5SQizsMmhsdaZQcAyNbWYt4mxxi66xjue8YyO8BIHEXEJjvEF8qrAPB0Z9kBAAB2qMsOABzc0Ryn8o3IKuE5P0XET7XWF7XWrk3QhEdrkxe75Bj0jqK/+frfNo11OYUiayusLkspF9FPWX0bpiNlug0/87PSJm19zM4xA+8i4qKUssgOMhbtGNzz6Ddx8HCmrgKz1zaMbJJjjMFyqKctOAnmUU6Hsi6svAoAT/eq7b4CABi1tkhxlJ0DSNFlB+Cv2rXmoSYHXkfEzxHx91rrYo83rY/39LgMVCs2fcjOwZ+8iv745K+LrCfJmR6slHLWJqxeRF9Y/SWUk4ZiZUL3LK2iLy6zXy8j4t+llHP3I36sbWo4j/69wfrG462yAwAMwCpsiLvPp6GftlBrXUXEZXaOkVgPYcq/8ioAPM+kj10DAGajyw4ApDl1TTNI3Z4f/zb6UuE/aq3Htdb1PktHbSF8sa/HZ9BW0RekGZ4vRdb/lFJuSinbIZVZSykvSimLdmT2eSmlRsRv0U9YVVgdls+11nV2CA6vfXZYJ8eYk9OI+K29Xh9nhxmSUsoqIi7icJu/psbUVWD22gaRt8kxhu42IpbZIR6oyw4wEkcxgGnD/5MdAABG7lX00youI+ImOQvDchP98USboR6dAAAR/XSScIMH5m4Z41l8nouTPT3up+ivUbZ7evy/aMXV8zABa5ZqrTdtwvtv2Vm401FEvG5fUUqJiPgcfRHo6stf91Vyb4XZk+gnNJ+1v5p4NA634cbwrNVaV+1Ie6Xyw3kdEa9LKR9j5lOPW9FoE94znmuZHQAgU1u32CTHGIPRfO6otV6UUj6EQvJDvC6lLDIn6iqvAsBuWJzje15HxC/tw/FKiRWAgVpmBwDSdeG1YGh2eY15Gf1NmINvrGulxVUoFMxarfXcTaNROo1vNji1Uut19IXWiL7UevOExz5rfz0Orw9j143lBjZ7tQybFDK8iYg3pZTP0a89nyfnOZhWWl2Fjbi78Hnoxz8DHMAqXJfc53KEpy2soj8FyJ/t/TallOOsLoPyKgDA/r2NiEXbtXSRHQYAvtFlBwDSHZVSOkdFTspt/FFYvTjkE7cJil37Mm2ViIiotS5b0cTm3/F7GX/c/FMamrePCk9E2KQwAKcR8Vsp5Tr6ksZ2qkMUlFb3YpUdACBTe2/xGeZ+XXaAx3ISzKMcRb+OuMh48r9lPCkAwAy9jIjzdiMXAAahLd4oFgERI1yE5ocuI+K41ro8VHG1lPKilLIspVxExH+iv/Hj/YVvddEXq4Hxuw5T2/mzVfTfF+R5GRG/RsRVKWUzlXXo9jmza58zfwvF1V36OKeJvQDfKqW8iL6wx93ej3U4U3uf+5CdYyRel1IWGU+svAoAcDhH0RdYj7ODAEDTZQcABuPU59RJuIyIs0NN2yqlLEop24j4v4j4JUzV5A7tZtcyOQawG4upTnbkadr3Q5ccg95RRLyJiP+UUq5KKesxFllLKSellE1EXEVfyvU5c7duw9RVgFU4Uv4+1xGxzg7xTKuwyeqhNq3UfVDKqwAAh/Vl7D4ApGolNRNLgK+tsgPwbKt9l4lakWBdSrmJiH9HxOt9Ph/TUmvdRMTH7BzAs/w81slL7JfJVoP0MvqJ+F8XWRcZpYSHKKWctYxX0U/zfxOm+e/LutZ6lR0CIEsp5Sz690ju1o1901rLv0yOMRZHkbA+/D+HfkIAAOK0lHLmSB4Aki2zA4zEbUScR8SL3Bg8w01EHIdJPQ+xKKW8GPui9JzVWrf7eNy24WER/UQ1P0s81zIiTsL3EozRx1rrOjsEg7aK/jODKWbD86XI+jYiopTyOfpr3YuIOM+4BmjFoZOIOGtfiqqHcVlrXWWHAMjSNnFskmOMwaep3MuutW5LKZ/CBuyHeFtK2R7yz155FQAgRxf94iAAZOmyA4zAhzjAFEMOo90YXYey1F2Ooi8bbHJjMBSllC767wmL++xMrfWmfW+dh5IKjMll2ADHPdpr/CL6qZkM22l8dRpLKeU6Iq6if3+++vK1i+mcpZST6DeEnkW/sfA4nASTaZkdACDZKmy0uc9tTO/+QRf95xvrEPfblFJODnVfRHkVACDHIjsAAPPVCiMWae72UzvamImotZ63Aut5KLDeZRnKq7PWygXL6K9ZvFewF7XWi/Z55N/ZWYAHuY2IhU1dPER7jX8fEe+ys/AoL9vXn0qlpZSI/jXg4ptff/7N/38R/RTVrymoDs+HqUzRA3iKtjb4NjnGGCyn9tn/q4201iHu9zL6kvfyEE+mvAoAkOPIkawAJOqyAwzce8XVaWqLlGfR33g1YeH7XrWd9RfZQTicUspx9GXVZfjZ4EDasX3KTTAOi11MX2Q+aq2r9rlbeXEajuKvf5b+bMfnOvoiCsAslVJehA3bD/F5qmvjbR3iUzhh6CHellK2h9j08rd9PwEAAD90kh0AgPlpBSU3mX7stta6yg7B/rTNQ6vkGEO3zA7AYZRSulLKNiL+GxG/xH6Kq58i4qeIeL+Hx2bk2nvup+wcwJ1+NqWPJ1pEP7ETGIbOMA1g5pZhw+5DdNkB9mwZPqM+1KaVvvdKeRUAAADmZZkdYOC22QE4iG12gIFbHGJhkhyllJNSyqaUchMRv8Z+pk1cR8TPEfH3WutiqhM72JkuIi6zQwDf9bHWus4OwTi1ktxZcgyg98FGBGDOSikn4dSPh3g/9RMX2r/fKjnGWLyMA/y3Ul4FAACAeemyAwzcNjsA+9dupJv092NH0U/KYiJKKcellFUp5Soi/hMRb6L/c96l24j4GBH/rLUe11rXU7/hwW58VW4y+QSG5XOttcsOwbjVWi+i39AC5LkOJR2ATXaAEbiey4lkbYPe5+wcI/G2lb/3RnkVAAAAZqKU0sXuy0pTcltr3WaH4GC22QEGbpkdgOcppbwopXSllPOI+G/0E0b2cTze54j4KSKOa62diU48hQIrDM5l2MjCjrRywMfsHDBji/ZZC2CWSimriHiVnWMEuuwAB9aFNYiH2uzzwZVXAQAAYD667AADt80OwEFtswMM3Kt976pnP0opZ6WUTURcRcSvEXG6h6e5joj3EfH3WutZrXXjhjjP1abzLZJjAP1r/JnXdXapTfG9zM4BM/Rz+4wFMEttbetddo4R+DC3zcjttKBVcoyxeNVK4HuhvAoAAAAzUEo5jv0UmKZkmx2Aw2mFjE/ZOQZumR2AxymlXEXEbxHxJvYzaftjRPyr1npca121hX7YmXaz7KfsHDBjt2FCH/tzFn05GjiMz23yMcCcbbIDjMBtzLTE2d4nbbB6mHf7GnSgvAoAAADzsMwOMHDXtdZtdggObpsdYOAWpZQX2SF4lJd7eMzL6MuE/1tr7bxWsm+11k0osEKG2+gnrl5kB2GaWil6EY5nhUO4DRPtgZlrkyJfZecYgW7mm9e67AAjstnHgyqvAgAAwDx02QEGbpsdgBTb7AADdxRueM7VbUR8iIi/11pPaq2bmd/I4MBagfV9dg6YEcVVDqJ9jy2SY8AcnPn8DsxZmxD5LjvHCHye+ybl9vnU+sPDvGql8J1SXgUAAICJK6V0sZ/jo6dkkx2Aw2s38z5l5xi4ZXYADupTRPyr1vqi1rqstV5lB2K+aq2riPiYnQNmYqm4yqHUWs/DhG3Yp5+8pgNY632A2zDwIiJ+X3+4zM4xEu9aOXxnlFcBAABg+rrsAAN37cbOrG2yAwzcq10vSDI41xHxc0T8b611sceJG8d7elwmrNbahQIr7NtPbdoxHEz7nlNghd376DUdmLs2GfJVdo4RWNu0/CfL7AAjst7lgymvAgAAwISVUo4j4jQ7x8BtswOQpxX1brNzDNwyOwA7dxt9IfAftdbjWut6n8eKllJehCOCeSIFVtgrxVXStO89r++wO5ftcxPAbLUN2O+yc4zAZZs2StNOB/iQnWMkTkspy109mPIqAAAATNsqO8AIbLIDkG6bHWDgFq18yPh9ir6o9KLW2h1i6nT73jmPiKN9PxfTpcAKe6G4Sjqv77Az1xFxlh0CYAA22QFGossOMFCr6N9Tud+qDU55NuVVAAAAmCiT7h7k+hDlLQZvmx1g4I7Ca8mYXUfE+4j4e611cciiUinlLPriquP6eLZWcDIFBZ7vNiL+pbjKUCiwwrPdRsRinycpAIxBKWUV1h8e4oP18O9r76VdcoyxOIodlcWVVwEAAGC6FmHS3X222QHIV2vdRn/Djx9bZgfg0T5GxD9rrce11lWt9eoQT1pKOS6lLEspVxHxW7hxxA7VWpcR8VN2Dhix24g4a599YDAUWOFZzpSQgLkrpZxExLvsHCNwHU5qu1Ot9TxsnH2o01LK8rkPorwKAAAA07XMDjACm+wADMY2O8DAvWo3Ahi+y+inrHZtwf0gSildKWUbEf+NiF8i4uWhnpt5adMiFVjh8b4UVy+yg8D3KLDCk/zkdR0gIqzxPtTSpO4HWYVBBw+1KqUcP+cBlFcBAABgglrJzLS7u127ycNXttkBRqDLDsC9rqMvJl0d4slKKSellE0p5SYifo2I14d4XviqwOpmEjzMZUSc+OzL0CmwwqP81D4TAcxaKWUV1sEf4pMTGB6mFXy75BhjcRTPLI8rrwIAAMA0LbMDjMAmOwDD0RZvlaDu1mUH4F57n6BRSnlRSlmWUi4i4j8R8Sb6hWo4qFbWOAuv3XCfz3HAjQ3wXK3AasI23E1xFSAi2sTHZXKMMbgN/50epa0Vf8rOMRKnpZTuqb9ZeRUAAAAmppTyIiIWyTHGYJMdgMHZZgcYuKPnLESyf/ucoFFKWZRSthHxfxHxS5hqwgC0KZIn0U+VBP7qY631zNGgjM1XE7aBv/qouArwu03YUPsQK5vZnqQLG2Yfat3uSz2a8ioAAABMzyIs2t3n0oId37HNDjACXXYADqeUclxKWZdSriLi3xHxOjkS/EV7Pz+Lfrok8Ief2wRLGKVWzvtXKAzA1z56bQfolVKWEXGanWMEPtda19khxqhtAuySY4zFUTxxWIjyKgAAAEzPMjvACGyyAzA8bWrldXaOgTttR7IxUaWUF6WUrpRyERH/jYi3EfEyNxXcrdZ6U2s9i4gP2VlgAG4j4p9uUDMF7fP5WSiwQoTiKsDv2trUKjnGWCyzA4xZ+zxqs+zDvC6lLB77m5RXAQAAYEJKKSfhKOeH2GYHYLC22QFGYJkdgN0rpZyVUjYR8X8R8Wt4L2GEaq3L6I+ZVnJiri4j4qzWep4dBHal1noREcfRf3/DXH1QXAX4k004eewh3rfPUjxPF9YZHmpTSnnxmN+gvAoAAADTsswOMAKX7Yhh+J5NdoAR6LIDsBullONSyqqUchURv0XEmz08zWX0ZUITMTmIdsz0WZikzfx8jL64epEdBHatHdl6Fv33OczNT22DDgARUUpZRsRpdo4RuI6IdXaIKWj3ElbJMcbiKB65vq68CgAAABPRdrQukmOMwSY7AMPVCh8KT3c7KqV02SF4mlLKi1JKV0o5j4j/RsS7iHi546e5jr6s+vda60krE97s+Dngh9pr+UlEfMpNAgfzU621awU/mKRa602bPPlzdhY4oJ/aZ2kAot+EG0qED+X6YIdqreuI+JydYyRel1IWD/3FyqsAAAAwHYtwXNJDbLMDMHjb7AAj0GUH4HFKKSellE1EXEXEr7GfKSWfIuJftdbjWuvSlGsytZLTIpScmLbLiPiHYhNz0ooD/wxHtzJtt9F/rt5kBwEYmE1Y/36IT7XW8+wQE9SFz6APtWnDVu6lvAoAAADTscwOMAKXylQ8wCY7wAictmkXDFgp5biUsiylXEXEfyLiTez+Js9l9OXA/621Lmqt2x0/PjxLKzn9I0zVZno+RsRZmzQMs9LKGMdh+hXTdBv96/s2OwjAkJRSlrGfjbhTcxs2ne9Fu6+wTo4xFkfxwCnJyqsAAAAwAaWUk4h4lZ1jBDbZARi+VgJRcrrfMjsA31dKWZRSthHx34j4JSJe7vgpbiPiQ/TT/k5qrWtH0TFk7XX9JPqyH4zdl2l8jgFl1tqE7bOIeJ+dBXboMiJObEwA+LO2gXqVHGMslq4T9qfWuor+/Zr7vS2lnN33i5RXAQAAYBqW2QFGYpsdgNHYZgcYgS47AH9WSlmXUm4i4t8R8XoPT/EpIn6qtb6otS7dVGdMWsmpi4h/hWP+GK/PEXFsGh/8oRUITNhmCj5FP3H1KjsIwABtYvcnyUzR51rrJjvEDHTZAUZkU0p5cdcvUF4FAACAkWsX/4vkGGPwyU0gHmGTHWAEjkopXXYI/uRt7P5mznVE/BwRf6+1LtwEYexa6e84+oIIjMVtRPxcaz0zRQn+6qsJ2x9yk8CTvW+ftW+ygwAMTSllGRGn2TlGossOMAfts6fp/w/zMu6Zmqy8CgAAAOO3CDvPH2KbHYDxaIuQpjfdr8sOwF7cRn+8+j9rrce11rXyP1PSprAuwhRWxuFT9EdIr7ODwJC11/ZlRPwzfI5nPG6j/8y9yg4CMESllOO4p/jG795buzmc9t7tM+fDvC2lnP3oHyqvAgAAwPgtswOMxDY7AKOzyQ4wAqftRgLT8Dkifor+SOqu1nqenAf26qsprB9zk8B33UbEv9okvqvsMDAW7fPLSZjCyvB9jv5z93l2EIAB24ShDQ9xbSNEii47wIhs2gmCf6G8CgAAACNWSjmJiFfZOUbgk+P3eIJNdoCRWGYH4Fmuoz/q7O/tOOrNnl4vX+zhMeHZ2qS+LkzqY1g+RF9o2mYHgTH6ZgrrZXIc+J737bP3TXYQgKEqpSwi4jQ7x0h02QHmqG1AsWHqYV7GD6YoK68CAADAuC2zA4zENjsA49OmnLnZfb9FdgCe5GP0E/2Oa62rfU71a5MVun09PuxCrfW81nocfZn7NjkO8/U5Iv5Ra10qNMHztdf2k/DaznBcRv86v8oOAjBkbR1hkxxjLD6Y4p1qFTbCPtTbNozlT5RXAQAAYKTaIt4iOcZYbLMDMFqb7AAj8LJNw2D4LiPip4j431prd8CJfptwzB8j0cokJ9EXvOFQriPipzaF7yI7DEyN13YG4kNEeJ0HeJhNWEd4iNv4wTRLDqNtOuySY4zJ5tu/obwKAAAA47UIi3gP8cnkKp5hmx1gJLrsAPzQbfQ3yv9Raz2ptW4O9ZpYSjkrpVxExOtDPB/sSq31qtbaRX/c9OfkOEzbbfQTIU9qrZvkLDBpXttJdBkR/zRVG+Bh2gZp6wgP03lvydcm39ok9TCvSimrr/+G8ioAAACM1zI7wEhsswMwXu0o9cvsHCPwupRynB2CP/kUEf+qtb5oN8ovDvGkpZQXpZSulVZ/i4hXh3he2Id23PRZ9BOLHQPIrn2MvrS6csMZDsdrOwd0GxHv2way8+wwAGPQThrbJMcYi88HPFGH+y2jf+/nfu9KKSdf/o/yKgAAAIxQu7hXCHqYbXYARm+THWAkuuwARERftv5HrXVxyJsYpZRFKWUTEf8XEb+G9ygmpE0sPo6+6ORmFM/1MSL+Xmvt2iYZIME3r+1KrOzap2gbFLKDAIzMJpw09hC3YR1uUNqGxC45xphsvvwP5VVgiG6yAwAAwAgssgOMxCeTrNiBbXaAkeiyAxDXEXF2wCmrx6WUVSnlKiL+HRFvDvG8kKUd634c/THvSqw81ufoNxcorcKAfFVi/TmUWHm+y4j4Z9tIdpUdBmBMSimLiHidnWMkVt5nhqdtIv+UnWMkXpVSVhHKqzA2N9kBDuQiOwAAAIzASXaAkdhkB2D82mLwZXaOEXhZSjnLDjFzez96upTyopTSlVLOI+K/EfEuIl7u8zlhSGqtN22K2nEosfIwH6MvMh1scwHweLXWtUmsPMN1RPxUaz2ptZ5nh4GZ8to9fqvsACNxWWtdZ4fgh7qwTvBQy4i+vHqTGuNAfEhkIi6yAxzITXYAnuUiOwAAk3KVHQAG7EV2gBG4PeSR2UzeJjvASHTZAeasTYXci1LKWSllE/3ns18j4nRfzwVj8E2J1bQ+vudjRPy9TVo9zw4DPMxXk1iVWHmI2+g3s5zs87M47MAcXs+usgPwdKWU44h4lZ1jJLrsAPxY21S+TI4xFkellLO/RcR5dpIDMBmDqbjIDnAAt3afj1t7M7aTBB7mIjsAjMBFdoADOc8OABO1zQ7ApGyyA4zEcXYAdqeUclxKWZZSriLit4h4ExFHualgWFqJ1bQ+vriNiA/xR2n1KjkP8ERflVj/GRGfk+MwPF9Kq8e11r2ffgA7cJ4d4AC22QF4luPsACPxQZ9m+NqGFp8fH+bsbzGPF/BNdgDYhTYxaOqlwG12AHbiPDsAjMClBS24X7sIn/rnn1tTeGBvVtkBmI722e1jdg44hFJKV0rZRsR/I+KXiHj5zIe8DYv2zMA3RadPyXE4rOvoJ/Ae11qXSqswHbXW81rrWUT8PfrrgamvU3G3r1/vlVYZk212gAPYZgeAPbsM691j0oXPjQ/yt3YBPeWF99tQXmVa1tkB9myVHYCd2GYHgBHYZAeAEVlnB9izdXYARusmO8DAfVAaYA+WYdHxPlfZAXiaUspJKWVdSrmJiF8j4vWOHvpT9BNUznf0eDB4rei0iL7o9CG8d0zZp4j4V631uE3gvckOBOxHrfWq1tpF/7nmp3Dy59xcRsRPXu8ZqzYka8onBHy2DsjE3UZE5/1nPNprUpccYxT+1v66jOkuntjxxNSsY7oXxG4uT0Qbgz7lCyB4ruta6zo7BIzIOqZ7vXJda11lh2C0zrMDDNhlrXWZHYLpaWtMXXKModtmB+DhSikvSinLUspFRPwnIt5GxNGOHv42+hv8C+uzzFUrOi1rrS+iLzqZQDwN19EfFf339hq3Tc4DHFCt9aZN2j6JiH+EaaxT9zEi/llrPWn3vmDMuuwAe3Ib0/13m5Ob7AADt2gnFTIi7Vrxp+wcA3fxt4jfF97PUqPsx0fFEKbmqxtlU7sQdnN5epbZAWDAFtkBYEwmXBS6Da8HPM82O8BAXcY01zgYCIuOd7pU4BmHUsqilLKNiP+LiF8i4tWOn+JzRLjBD19pRaez6Kexvg8bv8foY/wxZXVlEANQa72otXZtk8K/op/GzPhdR8TPEfG/7c/3PDkP7ET7Xn6fnWMPlj6XjV8rZrpG+qvb6DdRnGcH4Wna2pi15O+7rbVuv0xe/fJC8M+YTiHuYzu6ASan/byexXR+Xj+Hm8uT025YTvECCJ7rJzvj4PEmWhTqvB7wHG1R1uetP/sUEWcm/LFvFh2/y6STgSulHJdS1qWUq4j4d0S83tNT/VxrPXPzEL6vTWNd1VqPo5/Y9yGms847RZ+if8//UmDaJucBBqrWuq21LiLif6N/3VBkHZfb6Dcp/KNtUlhbW2CK2ilgH7Jz7NBPNk1OyjI7wMBcR7/WfZ4dhOdpr1P/CAXtb60iIkqt9U9/t5RyHBGbiDg9dKIduY2IlYmrzEEp5UX0P6/7utlwCO8dlTttpZR19McOwtzdRl9U22YHgTErpSyi//yzq+NsM9xGv+BwkR2EaSilbCLiTXaOZLfRT1nYZAdhXkopJ9FPQX6ZmySd97YdK6XU+3/VX9VayzeP8yL6Se/L2P101W9dxh2bc0opq4h494THtXbELLRrnbPof2bn/r6S7VP07+9bxSXgOb76LHbW/jrm9awpuo0/Xu+3uVHgsNpnz3WM93PndfTXn+fZQdgta92/ex8RNlJMTPtsuIynrY9Nze9DSf9SXv2ilHIW/bSERYzjg/R19Dex/fAyO+1m2TL6i98xfMC8jv5icG0KxzxMpGgEz/E5+ovoq+wgMAVtw90qxreAcRv9++HKNQu7Vkrpov+5GMP1wC7dRr/Qbi2AVDP+GYzwWXcvnlte/Wpt91Cfl+4tmCqvwsO19d4u+vXefRfP+aO8dB4Kq8Aetc9oi/D6nuk6/ni93+ZGgVxfFey7GM9wu8vo1wE32UHYn7Z+0MX81tm+3EPSo5m4dp+zi/l+n/9pKOkPy6tfa//RjveVagcuLCZAbwQ/r1feaOepXQB17cuiDHPw5cbHxs5P2I/2uecsIk7a11CdR8RVuAnKAbRNQyft60VilH26iYiLiDj3HsvQtLLRWfQ/g8eJUfbtJvqfw61pq/vx1PJq9JM5ujjcwveDp90or8LTfHXdcxbjGTYyBpfRCqs+UwIZvnl9P4v5FRcO6XP8UVi9yI0Cw9XWNF4kx/ghn9nmp236+PI1VRfR3z869x41T1+tJx/HsO91PtdN9J/HNt/eK31QeRUAdm3oF0DwTIr6AADAkz2jvHpIHyNi+dDNOcqrsBtf3dj68qXM+jCX0d8oO4/+xvBNZhiAb32zSfssDAF5Dq/5AAAjobwKAAAAADAgAy+v3kY/bXX7mN9UStlGxOsnPJ/yKtzhOydSjOXI1326jb6wdBEmqwIj9tXEuZPop3EptP7VdfSv9xfhNR8AYHSUVwEAAAAABmTA5dVP0RdXbx7zm0opLyLi/574nMqr8EhtOutJ9EWns/bXqR5HfRn9MZsX0QqrJuwBU9YKrccxj9f4b32O/jX/KrzmAwBMwv9kBwAAAAAAYNBuI2JVa10/8fdvdhcFuE+t9SL6MueffFN4+vpr6KWny4i4if7f6Sb6wtJN+/cEmJUfTRZtGxdeRF9ofRH9JoaI8U3k/tz+eh5/vPZf1VqvcuIAALBPJq8CAAAAAAxIKeUqhlMmu4yIxVMKA+048008rzTxU61184zfDzxA+3k9bv/3JPri07f/O2I3Zdfr6KfmfXH11f///X87+hlgd+54nf/673+xq8Lrt6/3N/HnzRXnX/6+DQkAAPOkvAoAAAAAMCCllE1EvMnOEX3h4OQpx7GWUpYRsYqIo2dm+LtJWwAAAAAwPX/LDgAAAAAAwJ9sswM0q8cWV0spL0op24j4JZ5fXP2suAoAAAAA02TyKgAAAADAwJRSruL5R3M/1/8+prxaSllExCaeX1r94p+ODQcAAACAaTJ5FQAAAABgeLrsAA8trrZpq+uI+Hfsrrj6QXEVAAAAAKZLeRUAAAAAYGBacfN9do77lFLOIuIiIt7u8GE/1lqXO3w8AAAAAGBglFcBAAAAAAao1rqKiI/ZOX6klLKKiN8i4uUOH/ZjrbXb4eMBAAAAAAOkvAoAAAAAMFCtyDmoCayllJNSykVEvNvxQ/+suAoAAAAA81BqrdkZAAAAAAC4QyllERGbiDg61HPWWst3ciwj4pcdP9VtRCxqrec7flwAAAAAYKCUVwEAAAAARqCUchwR24h4dYjn+7q82p57ExGnO36ay4g4q7Xe7PhxAQAAAIAB+1t2AAAAAAAA7ldrvYqIs4j4eMjnLaV0EXERuy+ufqi1niiuAgAAAMD8mLwKAAAAADAyrVD6656f5n+jn7b6esePexsRy1rrZsePCwAAAACMhPIqAAAAAMAIlVJOImIbES/39BS3EXG048e8jIiu1nqx48cFAAAAAEZEeRUAAAAAYKRKKS+iL7Ce5iZ5kE/RF1dvsoMAAAAAALn+lh0AAAAAAICnqbXe1FrPIuJDdpZ7vK+1LhRXAQAAAIAIk1cBAAAAACahlLKIiE1EHOUm+ZPbiFjUWs+zgwAAAAAAw2HyKgAAAADABNRatxFxFhGXuUl+dxkRJ4qrAAAAAMC3lFcBAAAAACai1noRfYH1Y26S+FhrPam1XiXnAAAAAAAGSHkVAAAAAGBCaq03tdYuIn5OePrbiPipPT8AAAAAwHeVWmt2BgAAAAAA9qCUchIR5xFxdICnu46IRZv+CgAAAADwQyavAgAAAABMVCuSHkfE5Z6f6nNEnCiuAgAAAAAPobwKAAAAADBhtdabWutJRHzY01O8r7We1Vpv9vT4AAAAAMDElFprdgYAAAAAAA6glNJFxDoijnbwcLcR0dVatzt4LAAAAABgRpRXAQAAAABmpJRyEhGbiHj1jIe5jIhFrfVqB5EAAAAAgJn5W3YAAAAAAAAOp9Z6ERFnEfHpiQ/xMSLOFFcBAAAAgKcyeRUAAAAAYKZKKcuI+OURv+WnWutmP2kAAAAAgLlQXgUAAAAAmLFSyvH/397dXreRHAsDrvbxf+qNgHQE1I2AdASCI9A4AmEjEBTBQhEsFMFCEZiMwGQEl4rgkhH0+wOtNZcWKWK6ZwYfz3OOztoSqqcOQcwMeqqrI2IeEbOIOP3BSx4iYh0RC91WAQAAAIAWFK8CAAAAABARESmlNxHx9tFf3eecbyZJBgAAAAA4WIpXAQAAAAAAAAAAABjNX6ZOAAAAAAAAAAAAAIDjoXgVAAAAAAAAAAAAgNEoXgUAAAAAAAAAAABgNIpXAQAAAAAAAAAAABiN4lUAAAAAAAAAAAAARqN4FQAAAAAAAAAAAIDRKF4FAAAAAAAAAAAAYDSKVwEAAAAAAAAAAAAYjeJVAAAAAAAAAAAAAEajeBUAAAAAAAAAAACA0SheBQAAAAAAAAAAAGA0ilcBAAAAAAAAAAAAGI3iVQAAAAAAAAAAAABGo3gVAAAAAAAAAAAAgNEoXgUAAAAAAAAAAABgNIpXAQAAAAAAAAAAABiN4lUAAAAAAAAAAAAARqN4FQAAAAAAAAAAAIDRKF4FAAAAAAAAAAAAYDSKVwEAAAAAAAAAAAAYjeJVAAAAAAAAAAAAAEajeBUAAAAAAAAAAACA0SheBQAAAAAAAAAAAGA0ilcBAAAAAAAAAAAAGI3iVQAAAAAAAAAAAABGo3gVAAAAAAAAAAAAgNEoXgUAAAAAAAAAAABgNIpXAQAAAAAAAAAAABiN4lUAAAAAAAAAAAAARqN4FQAAAAAAAAAAAIDRKF4FAAAAAAAAAAAAYDSKVwEAAAAAAAAAAAAYjeJVAAAAAAAAAAAAAEajeBUAAAAAAAAAAACA0SheBQAAAAAAAAAAAGA0ilcBAAAAAAAAAAAAGI3iVQAAAAAAAAAAAABGo3gVAAAAAAAAAAAAgNEoXgUAAAAAAAAAAABgNIpXAQAAAAAAAAAAABiN4lUAAAAAAAAAAAAARqN4FQAAAAAAAAAAAIDRKF4FAAAAAAAAAAAAYDSKVwEAAAAAAAAAAAAYjeJVAAAAAAAAAAAAAEajeBUAAAAAAAAAAACA0SheBQAAAAAAAAAAAGA0ilcBAAAAAAAAAAAAGI3iVQAAAAAAAAAAAABGo3gVAAAAAAAAAAAAgNEoXgUAAAAAAAAAAABgNIpXAQAAAAAAAAAAABiN4lUAAAAAAAAAAAAARqN4FQAAAAAAAAAAAIDRKF4FAAAAAAAAAAAAYDR/nToBAAAAAAAAdl9K6bJn6E3O+b5dJgAAhyel9DYi3vQIvcs53zVNBjga5Xve2/LnrPz35IWQh4i4iYi78t+rnPPNMNlx6FLOeeocAAAAgB7KhPZl9JvUHsv6WCeuUkpvImIWmwm/bQz+MysTkpdbhh3ze9lFRDdxGrXWOefl1EmMpXz+LmMz2b6r7nLOq6mTGEtK6Swi5jHue3JV/nsTEfc556tnX8kPpZTWsfksvfTQ6rvb2JxrFgOm9EPlM7+MzXX3pVy/RcQ857wePKkDU66Fy3jd78JzbiPiUhFrnfIdYBE//w5wHxFL5z6OwZ7er68jYnXo58Ty3szi5+esm9ics+4GTWhHlZ/T2ZZhV0Of48s9fLdl2NHOHdQo1/erqL/X6vz8n1e+N8xj+zmxXXIfR3SPt+V7tjqmeZYaj+atZ/H67/w/8xCb+5sr78N2UkqL2FxvT1/x8m+xuV7Mp7iPfGWuD7GZP1i+JkfFqwAAALCHUkqziPh96jxe6Z/HOGFVJnI+9gz/knPu2mWzUSYmFxHxoUf4Q0ScHfrD1adKoe+/Jk6jlaP4LJbf87toM/E+tOuc8+XUSYyhFEG+mzqP2DzQvfr+59jOadsoRRS/9QgdvUAxpbSKiPdbhPztWItj+mh8Xr3NOb9tMM7RSindxeseakYc6f0bx2XP79c/TbHoYyylGO/fW4QM8j1411Xcc0UM+DOrnNNwr7WllNJ9uNcaXI/vDbvqaO7xerxnfz+Wwt4+yn1TF8N/Dr4Xsi5cD15WFor8b4/Qh9jMvdw0TegFPe5ZXjUX/Ze+CQEAAACTmk+dwBYWUycwkTcVse/Lg6LWVtGvcDViPwoBhzCfOoGGZlMnMJJZ7M/v60V5qH8MdqFwNSLiPDbnwd8j4v9SSusy+c5/63rGncfmejOm2Zav7wbI4ZB10e68el4emNJD+dm9tnA1YvO+zYbIBXbIfOoEKlxOncDAZlu+/hAKyvp4UxH7PqW0bJTHH8qYfQtX2VL5PtLyXqtrNNYhmk2dQCMnsds7zbQ02/L13QA57L2U0mVK6So2C37GuN6elOP8b0rp6ojmvvroesadRMS6LDYdy2zL13eveZHiVQAAAGBo2zxgPyTLyvh5WXndREppHnXFY5+PoaPDD7yZOoGG3kydwEjOpk5gS2+mTuDIvYuI31JKdx7yNvVuiEKKF+xLwfq+mjcer2s8Hi87mzoBGNibqROASuvYdE/r60PLoqCy00/fRa8REV912dtat+PjHRLfG/bPtu/Z2RBJ7KuU0lnZCedfEXExURoXEfHvlNJq5ELLY3Aam52FxvJmiEEVrwIAAAAMoDys+aViiJNo1LmuFMEuKoa4rYwHnnc2dQJExGbC/7eU0o2OIM18UBC8/3p0+nyN9x5aAsBGmTvoKodZVScSEeX6XDPWQyic3EqZr2ldUHbRcjE0sJ9KI4Ob2J2dcN5HxF1ZJEE75yml1dRJ1FC8CgAAADCQnPMyIq4rhrgoE421VlHXXaI70q6rMIa7qRPgT84j4krRZTNLxcB7r9uzcQFg7+Sc1xHxtWKI85TSokEqq6ibO5iZO9jafM/GBXZcSulN6bb6a+xet+GTiPh934std9D7fZ7HUrwKAAAAMKwu6rYAXNR0zCjFrzVdPD7lnG8q4gH2zUlsurB2UydyAE5iUwz8ZupE2F55394PNPx8oHEBYF91UTd38LFm0VDphFfTne9zzvmqIv5YdXs2LrDDynXgJnan2+pz3pedb95MncgB+a3snLJ3FK8CAAAADKhsAbioGOIkem7bV4pea459m3OuiQfYZwpY2ziJiKupk6CXbsCxT/f1wRoADKF0LO0qh1n1CSrFQ71ii29RN/dwlMp3jaG6Ip74LgPHpRSuXkXE6bSZvNr3nW/eTJ3IAVnXNMGYiuJVAAAAgIHlnJcRcV0xxEXpgrKtVdQ9COkqYgEOwXIfJ/530LltAffSfODxu4HHB4C9knNeR8TXiiHOy+4r21pF5dxBKb5lO/OBx+8GHh/YEY8KV4cqiB+KAta2TmJTwPpm6kS2oXgVAAAAYBxd1G0BuNpm4qk8sLqoON4vOeebiniAQ3ASuki18r5nMQUTKF1Rh+7Y837fHqoBwAi6qJs7WGyz+KoslK3ZXvpTzvmqIv4olUKz84EPc2EhHhy+PS5c/U4Ba1vnUddNfXSKVwEAAABGkHO+i7oCqJN45cRTmbSsOdZ16RZLxP3UCTR0P3UCsKfee+jbzK+2it8b3YEdBwD2Qulg2lUMsc3cwZvXvvYZtznnRUX8MZsf2HGACZTz+FXsb+Hqd+cRsZ46iQPyLqW0nDqJ1/rr1AkAAAAAB+966gR2Rc55WYp2+nY1eZdSmpWtBF+yiv6Tlg+hkOSxZdR1odkl66kT4L88RMTN1EnssC8RcffK176JiLdR13H6JbPYnA+ot04pXeruvbvKA9D3Ix1uHj5bwPFaT50AuynnvE4pfY6IDz2HuEgpzV+xKHUddQVPXUXs0Sr3WrORDteFAtbHvsR497lDMpfAd1ex/4Wr312klBYWRTTzIaV0k3NeTZ3IzyheBQAAAIb0NUySP9XFphir78TiKqV0Vrqx/JeU0iLqtp5blC6xRETO+Sql9M/Y/B4PvaXfUL7F5n1dTZ0If/L9fbmfOpEd9SXn3PUJLIsEutg8EG71EOcyFNi1chKba9ml3/+d1fWMu47tC8hPX7kwB6Cl25h2V4L72NwH3kyYA7tvEZv72dO+8Sml9XPf71NK86hb+PXJ73Bvs+j3PaXPvdZJSqkzH/CHeWzOwV3sb8Hf14hY+i5Fgzng5zzEpij2pvy5f/RvbyPiLDZzJEMc+2NK6SrnfDXA2MdoWQpYb6ZO5CWKVwEAAOB4/N3Ez/RyzvcppS4ifu85xElsHmLNn/5DSultRHzsOW5ExNdXdGY5OuUhz6p2nPK+/7Zl2C/ek1F8zjnPp06CP7nrG1iudVelo9Ei+neseuyswRj8x/ctAS+nTYNnzHvE3Mbm8/avHrFd6D4IjCjn/HbqHOBnHs0d9Lm2RmzmDpbxgw6fKaWz2Fy3+7rVGa/KvEfMtxL37x6xXTSY0zgEpeBzHg0W2qeUrmL7YuL/2fUiMvZDgzngH/kSEaufPD/449/KtaSLzeepZTH4MjZFstQ7ic382LONMHbBX6ZOAAAAABiHwtXdUbqLfa0Y4kPpLPjUqmLMh7Dl39DuesTcNM6BH1tPnQDt5ZzvS1Hy/8TmHFdjXzsv77KLlNJy6iT4s3J/0afD27Lca37rEfuuPPgEAB4p19bPFUO8SynNfvD3q+hfaPQQ4215f3BKwVmf7xarUvR42yP2wr3WblC4SkPLhmNdR8Tfcs7dNs8Pcs53ZSHDWUR8apjPeekOThsn8ajoeBcpXgUAAACYRhd1xVSr0lUwIppsFdXt8gpsgL7KA8LLqC9gpb0PpaMYu6PrGbcu/12NfFwAOHSL6Lc45Luncwfz2L5b5J/yyTnfVcQfu3nPuFX573Lk4wI7pixKqDmPP/ZLzvmy5rxeFg4vYrNwuOZ69dji8bWLaucppdXUSTxH8SoAAADABEqhaFcxxGmUbf4abBX1tXSDBThIpYB1XjNGOdfS3m9+truhdOR63yP0y6MFMKueh+96xgHAQWswd3AS5fpcrvWLirGuc87LivijVgqxZj1Crx8Vlq2j36K8rkcMsJuWDcZ4iIi/tzynl3mXt9GvQ/RTJ+G81dr7Xe1oq3gVAAAAYCKlYPRLxRAfSsHPqmKMhzAZCByBnPMq6rqAvGmTCT9wpavKTuh6xq2//49SWPG1xxinz2xrDABHr2zjXLMl87uU0mVs5g5Oeo5h7qDeLPr9/Fff/0cpZl73GOPEjgew/8q5/LRymIeIuCzXlqbKOeoy2hSwzhuMwZ/9Wn6HdoriVQAAAIBpzaOumOoqIs4r4mePuqUBHLr11AnwQyehgHUXdD1ivv2ge/tqxOMDwFEoWzLXFAP9K+q2mZ7XbCtNRPQrxHqI//4Os+p5/K5nHLA75i3GKF1SB/GogLVmvjvCAsehrHdt9xvFqwAAAAATarQFYF+fh1hlD7DDrqZOgGedR5vtD+mhPBTs08Fn/fQvSjFrn+1s35XtjAGAH+smOu7XsosBPZVCoT4Lj9dPFxyXeZw+RWEX7rVgf5XFnu8qh/k8xvm8wXz3d7MGY/BnJxGx2qXFw4pXAQAAACZWHjx8Hvmw3yJiMfIxAaZ2P3UCvOh9Smk+dRJHqusZt3zm71c9x+t6xgHAwSud8j6NfNiHcH1uYd4zbvXM3y97jjfvGQdMb1YZ/xAjzgU3mu+e1WfCD5xH/+/szSleBQAAANgNi6jfTmkb3dPuHQCwA361NeC4SgeuPh18bl/YPnjZM52uZxwAHIWc8yIibkc8pLmDSqW73axH6LcXdstZ9Uyn6xkHTG9WGb+c4Hy+iH67cnx3klK6bJIJT71LKS2nTiJC8SoAAADATmi4ndJrfH7hAQjAIbusiL1vlAM/typbqzKOrmfc8rl/KEWt1z3GPFW8DAA/1Y10nC855/VIxzpks9hs07yt1XP/UOaQvvQY8ySl1PWIA6Z3WRm/bJDDVsq5alU5zGV1Ijznwy5cE/46dQIAAAAAbOScr1JKnyPiw4CHuc05zwccH/bR2dQJMJpZ38CyTSsve4h+D+afOolNAeulTl+j6HrGrX/y76uIuOgxbveKsQF6K12m7gc+zOqF7tRQJed8k1L6FBEfBzzMt7DFfCvznnGrn/z7OiLe9xi3e8XYwA4piztrvmt/mfC79TLq5rov26RxUFrNvURELFNKN1POeSleBQAAgCORUrqKiKuBD3OjK0e1RWwm5c4HGr8baFzYZ8uybfaQ7mNTxHA/8HF4Rtlqru+59Vu7TA7aZUT8u9FY57F5IH/ZaDx+oHQ5Pe0R+pqHn+vYPKjc9qHau5TSG+dLYEBDLhb87mNK6Zec83KEY3GEcs6Lcn/bZ6HIa3SuxfVKwVmf7yDXPyuAzzmvU0rfYvt7uYuU0pkCe9grbyvjrxrk0EvO+S6ldBv952POGqZzKLrYPENo8fzgJCKuynXhvsF4W1O8CgAAAMfjIoZ7qPGHlNKXnHM39HEOVc75vmzX06r457FPOgfCD53EsF2LvltExJsRjsMTKaU3Uddd6KZJIgeudAH7Z0T81mjIi5TSUsfwQXU941Y/e0G5p1lH/45gyx5xALtkHs5lDKuLzX1qq+5r333OOV81HvNYzXvGrbZ4XZ/vsvPQWRf2yVll/FWDHGqP37fQss9iy0N3H5t7gKtot/vN1VS73/xl7AMCAAAAB282dQL7rhSYfmo87G3OedF4TGA7J6XLISMqhatXUffAY90il2OQc15FxOeGQ34oizporHScftcj9NsWBS3LHuNHKKYADoNiCwZVOmcuGg/7bYAxj1L5HjLrEfpQ7qlf47Wve6rrGQdM46wi9mEHOi1f1QSXLtY8Up4fdA2HPI+JFl0pXgUAAABaa93x4yiVQtPbRsM9hKJi2BVvp07gmJRi4buo30ptXZvLMSmdUq8bDvmbh1WD6HrGrV77wvJArc/9zGnZChkAeEHOeRlt77tmU20bfIBm0W+ObP3aF5aCtD7v/4kFYrBXzipibxrlUOO+Mv5NgxwOTs55HRG/NBzyfUpp3nC8V1G8CgAAALC7Fo3GudqBFfYA23hTE5xSmqWUriLi96hfVPHFA/xeZtFuEUbEZgu7s4bjMULxas/Xf9f1jAOAY7NoNM51WXhCG/OeccstX7/qeZyuZxzAtm6mTuBQlUUsXxoO+evYu0YpXgUAAADYXbNG47wt29UB7IvZaybLU0pvUkqX5c88pbRKKd3Hpmj1olEui0bjHJVS8NvFpvt3CycRsXY9a6N8vvpsZ33dY0HMqsdxIjZdX970jAWAY3LZaBxzB42UXQP67P7wbdsC4pzzKvrdc19YHAaMwYLgwc2j7eLh1Zi73yheBQAAANhB5QHCrNFwp6H4CtgvpxHxe0opv/QnIv4vIv5V/vwaEe+jvtPqY590ru6vPHifNRzyPLbvRMWPdT3jVtsGlAeVfTvBdD3jAOAolGLTeaPhTqL/ohP+bN4zbjVy3LxnHAA7onznvoy2i4dXYy1oUbwKAAAANKdTRxPLaFuA9SGldNlwPIBDd5tzXkydxL7LOV9FxC8Nh3yfUlo0HO/olAUy73qGr0eOm/eMA4BjsYi2cwfvxt4u+NCUObFZz/DVyHFdzziAV9PleXiPClhbOY/+3+O3ongVAAAAGMLbqRPYZ+VBUd+ikpeMtmIaYM99i7aT/kct57yM/p03f+SjoooqXc+4L323e8w5r2PzudrWqcU3APBj5Rr5YYChzR3UmUW/guLrvrs+lB0P+mwZfZJS6vocE9gbZ1MnELuRw8Er14J/NhzyIqW0bDjeDyleBQAAAIZwN3UC+6o8IFoNNPxpbLqyAPC824iY9S3S48dyzl30e6D+nFVK6W3D8Y5J1zNuXXncVc+4rvK4AHBwBp47OBlw7GMw7xm3qjzusmdcV3lcYHg3FbGnO7Ag4awmuOzowivknFcR8bnhkB+GXuSgeBUAAABo7aFvpwgiYvOwouWWf099UOwDk7qaOgFe9DUiLku3Ctq7jIiHRmOdRMR6Bx7C7ZXSsfa0R+i30j21xqpn3HvvM7CnWl3z4EcW0e+a/lrvdD/fXplvOe8R+hD1C4X6xl/Y0ht23n1l/GWDHGq8rYh1P7WlnPM8Iq4bDvnbkM8TFK8CAAAArc2nTmBflYKSdyMcajXCMYD/dht13TIYzm1E/D3nrOPqgMrP9jLaPXw6jfqH/Mem6xm3rj1wWdzU9wFaV3t8gJFdR12hBjyrFJV+GOFQKwtItjbvGbeu/R5S4r/0DJ/XHBsY3E1l/GWDHGrMKmJvGuVwbGbRdvebq4h403C8P/x1iEEBAACAnfQ1+m8h9lp3uq72M/CWf0+dp5QWOefFSMeDXfctRiiMss3ZTrqNiGXZVo0R5JxvUkrziPit0ZAXjcY5eKWjVt9FMstGaayi33s2b5gDwD+ivoPZi9z3MZSR5w5OY9PhdT7S8fZaeW9mPcPXjdJYR8T7HnFdeJ9hl91Uxncx0We8dOys6RR+0yaT45Jzvk8pdbEpOm2xy9tJ9Oss/lOKVwEAAOB4zBWW7rRVtJlIeq2PKaW1rbEhIiIWCgyOznV43yeTc16VB1hjdAzjP7qecbcN7yHXsSlC3fae5zSldOkzC7SQc15PnQNUWERdEdC2PpS5g6sRj7mvZtFvXudbq/NSznmdUvoW2/+OnKSUOov6YDflnO96fra/m/IzPq+Mv2qQw1Eqi4e7iPh96lxe8pepEwAAAADGoXB1d6WUZtG/E1qN1QTHhF10N3UCjO7eA/hp5ZznsekKz3i6nnHnKaXc4k9E/F/0X6zTN38AOAgppcuYZvHPqnQV5WXznnGnre61yv1W3+K2rmccMI6ryvhFgxy2Unb/6NMN+rGr+kyOV1kc8cvUebxE8SoAAADAhEbe8u+p85TSYqJjA0zpXXn4z7S6iLidOoljUBbKjNmlbQjvFc4AcORWEx33NCYoetonZVeBQbZTHtFFKTQDdtNVZfzpBPPAy8r4rznn+wZ5HLWc8zIivkydx3MUrwIAAABMaxH9O5BF1K+c/lgesgDskm8R8Y+I+PtP/tR07lzVpUit8hCqi4iHaTM5Ct3UCTTSTZ0AAEyhFBzVLET5JeruuT5Y/PWi+dQJNDKfOgHgWeuo/+482jxwo53G1vWZUMxjRxcPK14FAAAAmEiDLf8+l5XTnytTWVbGA7S2yjmvc85XL/2JusLHKbqO8ETO+SYiZhOncdBKB63ah4a7Yj51AgAwtlJo9LFiiK9l7mBZmcqqMv4glc7ws4nTaKWbOgHgx8riz3WDoVZD72hRrlurymEeQvFqM+X35zJ2cPGw4lUAAACACZRJwlXFEN/iP9v2Lcr/7+sipTSviAeYRJl8n1cMMbc15vRKIXJtJ3Ge102dQEOnur4BcIRWFbEPUe4Fcs6LqOu6ZvHXj82ibkedXXKSUuqmTgJ41rLBGOcRcTVUAeujOe/a8+KqzPnQyK4WsCpeBQAAAJjGIuq2/Jt/n8B7tO1yVT4KuIB9lHNeRcR1z/CT0H16J5RuYF+mzuNAdVMn0Fg3dQIAMJZSLHpeMcTiSfFPV5NPjLjl9B6ZT51AY93UCQA/VnYu6Tv/8dj3AtazBmP9oVwfbqLuuvXdssEYPFF+h+YTp/EnilcBAAAARlY6hn2oGOJrznn9+C9K17rPFWOehC0Agf01r4h9p5Pjbsg5d1HXDYwnUkqzqFsss4veD73NJQDsglIE9LFiiOuyQOgPpWjlU8WYEeYO/lDeoxZFWrvkwuJm2GmLRuOcR8RN+c5YrezqdRVtvn9+zjnfNRiHHyiLwGueIzSleBUAAABgRI+2TurrIZ4v0lpExLeKsS/KRCMcmzdTJ0Cd8hC+ZuJ91SYTGriMHdvCbs91UycwkG7qBABgBKvK+PmP/jLnvIi6BUPnpSMsO9a9rqH51AkAP1YaGLTateQkIn5PKV31XdSbUrpMKV1FxK9lvFoP0a5Al2fknOcR8XXqPCIi/jp1AgAAAMA4UkpdWVXLtBZRtwJ98dzK85zzfSk+/b1m/JTS2up2jsw8ItYT50C9RWwK2vo8LDlNKS3Kg3wmVK5ll7Hp2NLiwdfRKh2z3k2dx0DmYRvJ15qllMY+5lV5qA5AT6U4tKaj56eywOs584j4V8X4H8vcwUvHOGhlcfJs4jSG0oUCVthl89icf1p9Z76IiH+llG5js3Dixbnh0nX6suTReqePRc75vvGY/FgXm7mXSTuIK14FAACA4/FbSum3kY/5JSKWx/ww47FSjPOhYojbp1v+PZVzXqeUvkb/YpWT2ExSXvaMh310kVLKIx/zNjYT8uuRj3uwStFjF/0L+D+mlFaK96eXc74pizHGvm85NN3UCQzoNKV0qUDyVc5j/IeRH1NKtznntyMfF+AglKKgjxVDfIufLPLIOV+llD5H3RzFKiLeVsTvu1kc7mKrE4vgYXc1mP94znlsOqj+WhbAXT/59zcx7HeL65/NfdPOo9+jq5jweqZ4FQAAABjS+/LfbsokdkHpyLGqHKbb4nV30X/S6cJDChjceUSsUkpnOkq0Uwr4r2PTNaSPVSje3wk551Up3KgpqDh2XWX8l9jcTwzlbdR1hu1i85CN3XSuwBigt1VlfPfK7xiL2BRg9u2ad37kuxfMK+O/RsRNfRrPehv191qrFokA7ZX5jy/xn/n3IfSdW+njIQ63m/XOKouHZ1HXjb2K4lUAAABgaO9D8WrE5qFQzTZKP9vy7w+NVt8vyxaA9xVjAC87ic0Dxatp0zg4XUT8b8/Yi5TSTEfc3ZBznqeUzqLuoftRKg+fau87Fm2yeV5KaR3939/3KaW5e5WddhmucQBbSSktoq6r3ZfXLhx4NHdQU7BylLsXlEVWNe/T55zzvE02z0spLaP/YrCLstjyrl1GQEs5567B+WgXPETEpe920yjd2H+JTdfd0f1lioMCAAAAHJOU0mXUdY776ZZ/T5XCq68VxzwJHTaAPVQern6qGGJZumWzG7qIuJ06iT3UVcavGuQwxnG6BjkAwE4oBUgfK4Z4iC27gZZC188Vx4w4zrmDeWX8qkEOYxxn3iAHYFiXsf/fmeevbdrAMHLOy9jsvjI6xasAAAAAAyoFUKvKYV675d9T89g8vOrrXencBrBvlrEp/O/jNDbdstkB5fo3i7rr2VFp0K32eqwOW2WxTc17O2+TCQDshFVlfN+O5Iuoux5fpJTmFfF7pczzzCqG+DZWkVY5Tt/vRREWCsHOK+f9y9jfAtZ/5pxXUyfBppNvTPB7pHgVAAAAYFiLqNu29+trt/x7qhSeLCqOHRGx0oEQ2Dfl4c2iYogPpfMVO6Bcz2YTp7FPusr4VYMctrGuiD0tHe4BYK+llBZRt+3zdd/in3Lv3FUcOyJiURbQHINZbHar6WvdJo1RjneSUuoa5QEMZE8LWB9C4eouuoyRFw8rXgUAAAAYSCmm+FAxxENUPkAqW/5cVwxxEse5BSCw58oDkJrz37JNJrRQFnL8c+o89kRXGb9ukMOYx+sa5AAAkymLpj5WDNFi7mAdEV8rhjimuYN5ZfyyQQ7bWFXGdw1yAAb2qIC15lw+loeIuFS4unse/R6NVsCqeBUAAABgOKvK+EXPLf+e6qJuwuldSmnWIA+Asc0rYi90Gdot5cHWl6nz2GXlel3b8f2+TTavU4plau5T3usSD8CeW9bGl071tbqouyZfpJTmDfLYWaXQuKZD7m2j9+rVcs43UdeN8eKIuurCXss53+ecZxHxaepcXvA1Is7KuYkdVN6b+VjHU7wKAAAAMICy5V9N8ch16ZparTwYWVQOs1IYAuybMuFeU+y4dO7bLTnnLvZrK8SxdZXx6wY59LGqjO8a5AAAoyvFnhcVQ9zmnBctcikLWLrKYRYHXug4r4xfNchhiuPOG+QAjKRcF/4nduu780NE/JJzno29YJLtlcXDn8c4luJVAAAAgMYabPkX0bgIoxTC1kxYnoQttIH9NI/+HaROor74n/YuI+Lb1EnsmlIo8q5ymHV9Jr2sKuPnDXIAgFGVa/eicph5dSKPlI7o1xVDnMR0BZqDKovaZpXDrKsTmea4XYMcgBHlnG9yzm8j4p8x4hbwz/gSm26ry4nzYAs553lsOuUOSvEqAAAA7Kf7qRPYwtSTY1OYV8Z/Gmgbua4y/n2LJI7YXY+Y+8Y5HIO7qRPgh7a9Fty0OnDp6LGsGOLDgXePes7Nlq+vKXLYSnlPZ9H/HmPdKpcdc1YZ/3WqDjilS3JNQfJpWTx06G5iv+6tV1MnwFFYbfn6mo7sbOduy9cf48KULjbFnn19zjlftUnlT7qou94c6jbzb6Pu/boeaK7np8pxq4qSU0qXTZI5HFdbvv4Yz3EtbPtzuxoiiX1WOmieRcSnGP/38EtE/C3n3Om2+qybbQMGuvY/p4v+DTHWr3mR4lUAAADYT6upE9jCcuoEJnBXEful1ZZ/T5XCkH9E/4dQ+1QssXN6PCy6Lu8ZWyiT8vvyu/pt5AnnKa22fP1V4+MvY7e2y9sHy3h9h43PUd+Faivl/Pg2tusC8hCbBSI3A6S0C+4qYm9j+o5as4rYbwf8vv6hPPBdxH5c5z5PVaDD0VnH6wsxvsVxfj+dyjq2K5JZDpPGTruriL2NgXYIKOfvy6i73ty3yGXH3ET/n8ltjHy//APzqJsPummWyWFYbfn65QA5HIP5Fq99CD/nH8o53+ecFznns9h0Yh2ym+ZtRPwSEf+vFK3eDXisvVc6nn+J152fryPib4Mm9ET5DnoZm3mfba4hX+KV58mUc942LwAAAGAHlO5Ss4nT+JmrIyrM+sOjreTOtgy9KRNWgyodUC5j+/xWJhzrpZRmsSm4eskovwuHqnwGu4h4M2kiL7uPzWfqfuI8RpNS6uLn5537iFgPda555efvKZ9H9ka5xs9iu/PfXWw+d/fNE9pSz3uU+xjwvLGLynXu7cRpvORmF36fOC7l+/Gbl15zjN9Nd8Er7r/u48jO44+98h75qbuyaG9Q5g7+2wHca72J7eer7uOIP6Mv2WLu4WA/E2N45c95lPPiIXl0Prgsf057DvUQmwXIV+FcQQ+KVwEAAAAAAAAAAOAIPVogdxb/KXB/G38uGr568r/vFKtS6/8D2+ijO9pfPboAAAAASUVORK5CYII="
            : "data:image/png;base64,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";

        const tableHeaders = ['Part Number', 'GTIN Number', 'Product Description', 'Price', 'QTY', 'Extension'];

        const productTableBody = [
            tableHeaders.map(h => ({ text: h, style: 'tableHeader' })),
            ...products.map(item => [
                { text: safe(item?.part_number), style: 'tableCell' },
                { text: safe(item?.upc), style: 'tableCell' },
                { text: safe(item?.part_description), style: 'tableCell' },
                { text: safe(item?.unit_price), style: 'tableCell' },
                { text: safe(item?.qty), style: 'tableCell' },
                { text: safe(item?.total_price), style: 'tableCell' },
            ])
        ];

        productTableBody.push([
            { text: 'Standard Day Air or Applicable Fees for 2nd day and Overnight may apply.', colSpan: 4, style: 'tableCell' }, {}, {}, {},
            { text: 'Shipping / Handling', style: 'tableCell' },
            { text: safe(responseData?.fees), style: 'tableCell' }
        ]);
        productTableBody.push([
            { text: '', colSpan: 4, style: 'tableCell' }, {}, {}, {},
            { text: 'Total', style: 'tableCell' },
            { text: safe(responseData?.total), style: 'tableCell' }
        ]);
        productTableBody.push([
            {
                stack: [
                    { text: 'Customer Signature:', style: 'normal' },
                    orderPreviewSoData?.signature && { image: orderPreviewSoData.signature, width: 120 },
                    orderPreviewSoData?.signature_time && { text: `Signed on ${format(new Date(orderPreviewSoData.signature_time), 'yyyy-MM-dd')}`, style: 'normal' }
                ],
                colSpan: 3,
                border: [true, true, true, true],
                margin: [6, 6, 6, 6]
            },
            {},
            {},
            {
                text: 'SEND PO: PO@FUSIONORTHOPEDICS.COM',
                colSpan: 3,
                alignment: 'center',
                style: 'normal',
                border: [true, true, true, true],
                margin: [6, 6, 6, 6]
            },
            {},
            {}
        ]);

        const docDefinition = {
            content: [
                headerText && { text: headerText, style: 'headingh2' },

                {
                    columns: [
                        { image: logoBase64, width: 170 },
                        { text: `Sales Order Form\nP-${safe(orderPreviewSoData?.so_num)}`, style: 'soHeader', margin: [0, 20, 0, 0] },
                        {
                            stack: (orderPreviewSoData?.is_this_metalogix_SO === 'Yes' && orderPreviewSoData?.invoice_facility === 'Invoice facility from Metalogix')
                                ? ['Metalogix']
                                : [
                                    fusionAddress?.address_name,
                                    fusionAddress?.address,
                                    `${fusionAddress?.city}, ${fusionAddress?.state} ${fusionAddress?.zip_code}`
                                ],
                            style: 'address',
                            alignment: 'left', margin: [0, 20, 0, 0]
                        }
                    ],
                    columnGap: 10,
                    margin: [0, 20, 0, 5],
                    alignment: 'center'
                },


                {
                    table: {
                        widths: ['*'],
                        body: [
                            [
                                {
                                    columns: [
                                        {
                                            width: '50%',
                                            stack: [
                                                noBottomBorder(`Patient Number and Initials: ${safe(orderPreviewSoData?.cf_PatientInitials_PatientNumber)}`)
                                            ]
                                        },
                                        {
                                            width: '50%',
                                            stack: [
                                                LeftbottomBorder(`PO Number: ${safe(orderPreviewSoData?.po_num)}`),
                                                LeftbottomBorder(`Doctor: ${safe(orderPreviewSoData?.cf_PhysicianName)}`),
                                                LeftbottomBorder(`Surgery Date: ${safe(orderPreviewSoData?.date)}`)
                                            ]
                                        }
                                    ],
                                    columnGap: 0,
                                    margin: [0, 0, 0, 0]
                                }
                            ]
                        ]
                    },
                    layout: {
                        hLineWidth: (i, node) => (i === node.table.body.length ? 0 : 1),
                        vLineWidth: () => 1,
                        hLineColor: () => '#000',
                        vLineColor: () => '#000',
                        paddingTop: () => 0,
                        paddingBottom: () => 0,
                        paddingLeft: () => 0,
                        paddingRight: () => 0
                    },
                    margin: [0, 0, 0, -1]
                },

                {
                    table: {
                        widths: ['*'],
                        body: [
                            [
                                {
                                    columns: [
                                        {
                                            width: '50%',
                                            stack: [
                                                bottomBorderText(`Distributor: ${safe(orderPreviewSoData?.cf_TrayNumber)}`),
                                                bottomBorderText(`Rep. Name: ${safe(orderPreviewSoData?.salesman_fullName)}`),
                                                bottomBorderText(`Rep. Phone: ${safe(orderPreviewSoData?.phone)}`),
                                                bottomBorderText(`Rep. Email: ${safe(orderPreviewSoData?.email)}`),
                                                noBottomBorder(`External Note: ${safe(orderPreviewSoData?.cf_ExternalNote)}`)
                                            ]
                                        },
                                        {
                                            width: '50%',
                                            stack: [
                                                LeftbottomBorder(`Tray SN: ${safe(orderPreviewSoData?.cf_TrayNumber)}`),
                                                LeftbottomBorder(`Facility Name: ${safe(orderPreviewSoData?.customer_name)}`),
                                                LeftbottomBorder(`Facility Phone: ${safe(orderPreviewSoData?.customer_contact)}`),
                                                LeftbottomBorder(`Facility Email: ${safe(orderPreviewSoData?.customer_email)}`),
                                                LeftbottomBorder(`Facility Bill To Address:\n${safe(orderPreviewSoData?.billToAddress)}, ${safe(orderPreviewSoData?.billToCity)}, ${safe(orderPreviewSoData?.billToState)} ${safe(orderPreviewSoData?.billToZip)}, ${safe(orderPreviewSoData?.billToCountry)}`)
                                            ]
                                        }
                                    ],
                                    columnGap: 0,
                                    margin: [0, 0, 0, 0]
                                }
                            ]
                        ]
                    },
                    layout: {
                        hLineWidth: (i, node) => (i === node.table.body.length ? 0 : 1),
                        vLineWidth: () => 1,
                        hLineColor: () => '#000',
                        vLineColor: () => '#000',
                        paddingTop: () => 0,
                        paddingBottom: () => 0,
                        paddingLeft: () => 0,
                        paddingRight: () => 0
                    },
                    margin: [0, 0, 0, -1]
                },
                {
                    table: {
                        headerRows: 0,
                        widths: ['*', '*', '*', '*', '*', '*'],
                        body: productTableBody
                    },
                    layout: {
                        fillColor: (rowIndex) => rowIndex === 0 ? '#fff' : null,
                        hLineWidth: () => 1,
                        vLineWidth: () => 1,
                        hLineColor: () => '#000',
                        vLineColor: () => '#000',
                        paddingTop: () => 7,
                        paddingBottom: () => 7,
                        paddingLeft: () => 7,
                        paddingRight: () => 7
                    },
                    margin: [0, 0, 0, 10]
                },
            ],
            styles: {
                header: { fontSize: 12, bold: true, alignment: 'center', color: '#000' },
                headingh2: { fontSize: 12, bold: true, alignment: 'center', color: '#000' },
                address: { fontSize: 9, color: '#000', margin: [0, 2, 0, 2], lineHeight: 1.5 },
                soHeader: { fontSize: 16, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
                normal: { fontSize: 9, color: '#000', margin: [0, 2, 0, 2], },
                tableHeader: { fontSize: 9, bold: true, alignment: 'center', color: '#000' },
                tableCell: { fontSize: 9 }
            },
        };

        pdfMake.createPdf(docDefinition).open();
    };
    const bottomBorderText = (text, style = 'normal') => {
        return {
            table: {
                widths: ['*'],
                body: [[{ text, style }]]
            },
            layout: {
                hLineWidth: (i, node) => (i === node.table.body.length ? 1 : 0),
                vLineWidth: () => 0,
                hLineColor: () => '#000',
                paddingTop: () => 7,
                paddingBottom: () => 7,
                paddingLeft: () => 7,
                paddingRight: () => 7
            }
        };
    }

    const LeftbottomBorder = (text, style = 'normal') => {
        return {
            table: {
                widths: ['*'],
                body: [[{ text, style }]]
            },
            layout: {
                hLineWidth: (i, node) => (i === node.table.body.length ? 1 : 0),
                vLineWidth: (i) => (i === 0 ? 1 : 0),
                hLineColor: () => '#000',
                paddingTop: () => 7,
                paddingBottom: () => 7,
                paddingLeft: () => 7,
                paddingRight: () => 7
            }
        };
    }

    const noBottomBorder = (text, style = 'normal') => {
        return {
            table: {
                widths: ['*'],
                body: [[{ text, style }]]
            },
            layout: {
                hLineWidth: () => 0,
                vLineWidth: () => 0,
                hLineColor: () => '#000',
                paddingTop: () => 7,
                paddingBottom: () => 7,
                paddingLeft: () => 7,
                paddingRight: () => 7
            }
        };
    }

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
        } else {
            setCsvLoading(false);
        }
    };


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

