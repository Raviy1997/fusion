import React, { useEffect, useState, useRef, useMemo } from 'react'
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
    FormControlLabel, Grid,
    IconButton, Menu, MenuItem, Typography,
    Chip,
    InputLabel,
    Select,
    InputAdornment,
    TablePagination
} from '@mui/material'
import { useForm, Controller, useWatch } from 'react-hook-form'
import CustomTextField from 'src/@core/components/mui/text-field'
import { TextareaAutosize as BaseTextareaAutosize } from '@mui/base/TextareaAutosize';
import { DataGrid } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { styled } from '@mui/material/styles'
import { useSpinner } from 'src/context/SpinnerContext';
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PdfContent from './pdf';
import { useRouter } from 'next/router'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useSalesReports } from 'src/hooks/reports/sales/useSales'
import { CustomFooter } from 'src/@core/layouts/utils'
import { MaterialReactTable } from 'material-react-table'

// const dataGridStyles = {
//     '& .MuiDataGrid-columnHeaderTitle': {
//         textTransform: 'uppercase'
//     }
// }

const savedOrders = () => {
    const pdfRef = useRef();
    const billFacility = useBillFacility()
    const { setLoading } = useSpinner()
    const router = useRouter()
    const reports = useSalesReports()
    const prevIdsRef = useRef([]);
    const didMountRef = useRef(false);


    useEffect(() => {
        billFacility.fetchSalesWithoutPo()
        // billFacility.fetchBillFacilities()
    }, [])

    const defaultOrders = [...(billFacility?.salesWithoutPo?.data?.orders || [])].sort(
        (a, b) => Number(b.so_num) - Number(a.so_num)
    )
    const fusionAddress = billFacility?.salesWithoutPo?.data?.fusion_address || []
    const orderPreview = billFacility.orderPreview?.data || null

    const locationGroupsData = billFacility?.salesWithoutPo?.data?.location_groups || [];
    const allLocationGroupIds = billFacility?.salesWithoutPo?.data?.all_location_group_ids

    const isSalesRep = billFacility?.salesWithoutPo?.data?.my_role === 'Sales Rep'
    const myRole = billFacility?.salesWithoutPo?.data?.my_role
    const selectedLgId = billFacility?.salesWithoutPo?.data?.selected_lg_id
    const selectedSalesPersonRaw = billFacility?.salesWithoutPo?.data?.selected_sales_person;
    const filteredSalesPersonData = reports?.salesPerson?.sales_persons || [];
    const salesPersonData = billFacility?.salesWithoutPo?.data?.sales_persons || [];
    const filteredOrders = billFacility?.filteredSalesWithoutPo?.orders || [];

    // const finalOrders = filteredOrders.length > 0
    //     ? [...filteredOrders].sort((a, b) => Number(b.so_num) - Number(a.so_num))
    //     : defaultOrders;


    const selectedLocation = locationGroupsData.find(
        loc => String(loc?.lg_id) === String(selectedLgId)
    );

    const selectedSalesPersonId = selectedSalesPersonRaw?.replace(/[\[\]']+/g, '') || '';


    const orderPreviewSoData = orderPreview?.so;
    const orderPreviewSoFieldsData =
        orderPreviewSoData && Array.isArray(orderPreviewSoData) && orderPreviewSoData.length > 0
            ? orderPreviewSoData[0].fields
            : null;

    const [pdfLoading, setPdfLoading] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null)


    useEffect(() => {
        setLoading(billFacility.loading || pdfLoading || reports.loading);
    }, [billFacility.loading, pdfLoading, reports.loading]);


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

    const handleMenuOpen = (event, row) => {
        setAnchorEl(event.currentTarget)
        setSelectedRow(row)
        setSelectedSoNumber(row.so_num)
        setSelectedEncryptedOrderId(row.encrypted_order_id)
        setSelectedOrderId(row.order_id)
    }

    const handleMenuClose = () => {
        setAnchorEl(null)
        setSelectedRow(null)
        setSelectedSoNumber(null)
    }


    // const columns = [
    //     {
    //         flex: 0.175,
    //         minWidth: 290,
    //         field: 'facility',
    //         headerName: 'Facility',
    //         renderCell: params => {
    //             const { row } = params
    //             return (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     {/* {renderClient(params)} */}
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.facility}
    //                             <Icon className="edit-pencil" icon='mdi:pencil-outline' onClick={() => handleOpenEditModal(row.encrypted_so_num)}
    //                             ></Icon>
    //                             {row.order_status == 'override-request' &&
    //                                 (<Box component="span" title="Override Request">
    //                                     <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
    //                                 </Box>)}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             )
    //         }
    //     },
    //     {
    //         flex: 0.1,
    //         minWidth: 120,
    //         headerName: 'Facility PO',
    //         field: 'facilityPO',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary', display: 'flex', gap: 1, cursor: 'pointer' }} onClick={() => handleClickOpenSalesReview(params.row)}>
    //                 {params.row.po_num ? params.row.po_num : <><Icon icon='mdi:plus-circle-outline' width={18} height={18} />Add PO</>}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.19,
    //         minWidth: 110,
    //         field: 'salesPerson',
    //         headerName: 'SalesPerson',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.salesman}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.2,
    //         minWidth: 110,
    //         field: 'total',
    //         headerName: 'Total',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary', display: 'flex', alignItems: 'flex-start' }}>
    //                 <Icon icon='mdi:currency-usd' fontSize={17}></Icon>{params.row.total}
    //                 <Icon className="edit-pencil" icon='mdi:pencil-outline' onClick={() => handleOpenEditModal(params.row.encrypted_so_num)}
    //                 ></Icon>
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
    //         field: 'doctor',
    //         headerName: 'Doctor',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.doctor}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.35,
    //         minWidth: 210,
    //         field: 'patientInitialAndNumber',
    //         headerName: 'patient details',
    //         renderCell: params => (
    //             <Typography variant='body2' sx={{ color: 'text.primary' }}>
    //                 {params.row.patientInitials_Number}
    //             </Typography>
    //         )
    //     },
    //     {
    //         flex: 0.125,
    //         field: 'actions',
    //         minWidth: 200,
    //         headerName: '',
    //         sortable: false,
    //         // renderCell: params => (
    //         //     <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //         //         <Box className="sales-action">

    //         //             <Button className="left-btn" variant='contained' onClick={handleClickOpenSalesReview} >
    //         //                 <Icon icon='mdi:plus-circle-outline' width={20} height={20} />
    //         //                 Review
    //         //             </Button>

    //         //             <Button className="right-btn" variant='contained' aria-controls='simple-menu' aria-haspopup='true' onClick={(event) => {
    //         //                 setAnchorEl(event.currentTarget)
    //         //                 setSelectedSoNumber(params.row.so_num)
    //         //                 setSelectedRow(params.row)
    //         //             }}>
    //         //                 <Icon icon='mdi:chevron-down' width={20} height={20} />
    //         //             </Button>
    //         //         </Box>

    //         //         <Menu id='simple-menu' anchorEl={anchorEl} onClose={handleClose} open={Boolean(anchorEl)} >
    //         //             <MenuItem onClick={handleClickOpenPreviewOrder}>
    //         //                 <ListItemIcon>
    //         //                     <Icon icon='mdi:eye-outline' fontSize={20} />
    //         //                 </ListItemIcon>
    //         //                 <ListItemText primary='Preview' />
    //         //             </MenuItem>
    //         //             {params.row.is_this_metalogix_SO === "Yes" ? (
    //         //                 <>
    //         //                     <MenuItem onClick={() => handleClickCreateMetalogixPdf('metalogix')}>
    //         //                         <ListItemIcon>
    //         //                             <Icon icon='mdi:file-pdf-box' fontSize={20} />
    //         //                         </ListItemIcon>
    //         //                         <ListItemText primary='PDF - Metalogix' />
    //         //                     </MenuItem>
    //         //                     <MenuItem onClick={() => handleClickCreateMetalogixPdf('fusion')}>
    //         //                         <ListItemIcon>
    //         //                             <Icon icon='mdi:file-pdf-box' fontSize={20} />
    //         //                         </ListItemIcon>
    //         //                         <ListItemText primary='PDF - Fusion' />
    //         //                     </MenuItem>
    //         //                 </>
    //         //             ) : (
    //         //                 <MenuItem onClick={handleClickCreatePdf}>
    //         //                     <ListItemIcon>
    //         //                         <Icon icon='mdi:file-pdf-box' fontSize={20} />
    //         //                     </ListItemIcon>
    //         //                     <ListItemText primary='Pdf' />
    //         //                 </MenuItem>
    //         //             )}

    //         //             <MenuItem onClick={handleClickOpenEmailModal}>
    //         //                 <ListItemIcon>
    //         //                     <Icon icon='mdi:email-outline' fontSize={20} />
    //         //                 </ListItemIcon>
    //         //                 <ListItemText primary=' Email' />
    //         //             </MenuItem>
    //         //             <MenuItem onClick={handleClickOpenDuplicateOrder}>
    //         //                 <ListItemIcon>
    //         //                     <Icon icon='mdi:content-copy' fontSize={20} />
    //         //                 </ListItemIcon>
    //         //                 <ListItemText primary=' Duplicate' />
    //         //             </MenuItem>
    //         //             <MenuItem onClick={handleClickOpenDeleteOrder}>
    //         //                 <ListItemIcon>
    //         //                     <Icon icon='mdi:trash-can-outline' fontSize={20} />
    //         //                 </ListItemIcon>
    //         //                 <ListItemText primary=' Delete' />
    //         //             </MenuItem>
    //         //         </Menu>

    //         //     </Box >
    //         // )
    //         renderCell: params => (
    //             <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //                 <Box className="sales-action">
    //                     <Button className="left-btn" variant='contained' onClick={() => handleClickOpenSalesReview(params.row)}>
    //                         <Icon icon='mdi:plus-circle-outline' width={20} height={20} />
    //                         Review
    //                     </Button>
    //                     <Button
    //                         className="right-btn"
    //                         variant='contained'
    //                         onClick={(event) => handleMenuOpen(event, params.row)}
    //                     >
    //                         <Icon icon='mdi:chevron-down' width={20} height={20} />
    //                     </Button>
    //                 </Box>
    //             </Box>
    //         )

    //     },

    // ]
    // const columns = useMemo(
    //     () => [
    //         {
    //             accessorKey: 'facility',
    //             header: 'Facility',
    //             size: 290,
    //             Cell: ({ row }) => (
    //                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
    //                     <Box sx={{ display: 'flex', flexDirection: 'column' }}>
    //                         <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
    //                             {row.original.facility}
    //                             <Icon
    //                                 className="edit-pencil"
    //                                 icon="mdi:pencil-outline"
    //                                 onClick={() => handleOpenEditModal(row.original.encrypted_so_num)}
    //                             />
    //                             {row.original.order_status === 'override-request' && (
    //                                 <Box component="span" title="Override Request">
    //                                     <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
    //                                 </Box>
    //                             )}
    //                         </Typography>
    //                     </Box>
    //                 </Box>
    //             ),
    //         },
    //         {
    //             accessorKey: 'facilityPO',
    //             header: 'Facility PO',
    //             size: 120,
    //             Cell: ({ row }) => (
    //                 <Typography
    //                     variant="body2"
    //                     sx={{ color: 'text.primary', display: 'flex', gap: 1, cursor: 'pointer' }}
    //                     onClick={() => handleClickOpenSalesReview(row.original)}
    //                 >
    //                     {row.original.po_num ? (
    //                         row.original.po_num
    //                     ) : (
    //                         <>
    //                             <Icon icon="mdi:plus-circle-outline" width={18} height={18} /> Add PO
    //                         </>
    //                     )}
    //                 </Typography>
    //             ),
    //         },
    //         {
    //             accessorKey: 'salesman',
    //             header: 'SalesPerson',
    //             size: 110,
    //             Cell: ({ cell }) => (
    //                 <Typography variant="body2" sx={{ color: 'text.primary' }}>
    //                     {cell.getValue()}
    //                 </Typography>
    //             ),
    //         },
    //         {
    //             accessorKey: 'total',
    //             header: 'Total',
    //             size: 110,
    //             Cell: ({ row }) => (
    // <Typography variant="body2" sx={{ color: 'text.primary', display: 'flex', alignItems: 'flex-start' }}>
    //     <Icon icon="mdi:currency-usd" fontSize={17} />
    //     {row.original.total}
    //     <Icon
    //         className="edit-pencil"
    //         icon="mdi:pencil-outline"
    //         onClick={() => handleOpenEditModal(row.original.encrypted_so_num)}
    //     />
    // </Typography>
    //             ),
    //         },
    //         {
    //             accessorKey: 'surgery_date',
    //             header: 'Surgery Date',
    //             size: 110,
    //         },
    //         {
    //             accessorKey: 'doctor',
    //             header: 'Doctor',
    //             size: 110,
    //         },
    //         {
    //             accessorKey: 'patientInitials_Number',
    //             header: 'Patient Details',
    //             size: 210,
    //         },
    //         {
    //             accessorKey: 'actions',
    //             header: '',
    //             size: 200,
    //             enableSorting: false,
    //             Cell: ({ row }) => (
    //                 <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    //                     <Box className="sales-action">
    //                         <Button
    //                             className="left-btn"
    //                             variant="contained"
    //                             onClick={() => handleClickOpenSalesReview(row.original)}
    //                         >
    //                             <Icon icon="mdi:plus-circle-outline" width={20} height={20} />
    //                             Review
    //                         </Button>
    //                         <Button className="right-btn" variant="contained" onClick={(event) => handleMenuOpen(event, row.original)}>
    //                             <Icon icon="mdi:chevron-down" width={20} height={20} />
    //                         </Button>
    //                     </Box>
    //                 </Box>
    //             ),
    //         },
    //     ],
    //     []
    // )



    const columns = useMemo(
        () => [
            {
                accessorFn: (row) => row.facility,
                id: 'facility',
                header: 'Facility',
                size: 290,
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography noWrap variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                            {row.original.facility}
                            <Icon
                                className="edit-pencil"
                                icon="mdi:pencil-outline"
                                onClick={() => handleOpenEditModal(row.original.encrypted_so_num)}
                            />
                            {row.original.order_status === 'override-request' && (
                                <Box component="span" title="Override Request">
                                    <img src="/images/pages/hand-holding-dollar-solid.svg" width={18} height={18} />
                                </Box>
                            )}
                        </Typography>
                    </Box>
                ),
            },
            {
                accessorFn: (row) => row.po_num || 'Add PO',
                id: 'facilityPO',
                header: 'Facility PO',
                size: 120,
                Cell: ({ row }) => {
                    const hasPO = !!row.original.po_num;

                    return (
                        <Typography
                            variant="body2"
                            sx={{
                                color: 'text.primary',
                                display: 'flex',
                                gap: 1,
                                cursor: hasPO ? 'default' : 'pointer',
                            }}
                            onClick={!hasPO ? () => handleClickOpenSalesReview(row.original) : undefined}
                        >
                            {hasPO ? (
                                row.original.po_num
                            ) : (
                                <>
                                    <Icon icon="mdi:plus-circle-outline" width={18} height={18} /> Add PO
                                </>
                            )}
                        </Typography>
                    );
                },
            },
            {
                accessorFn: (row) => row.salesman,
                id: 'salesman',
                header: 'SalesPerson',
                size: 110,
                Cell: ({ cell }) => <Typography variant="body2">{cell.getValue()}</Typography>,
            },
            {
                accessorFn: (row) => Number(row.total) || 0,
                id: 'total',
                header: 'Total',
                size: 110,
                Cell: ({ row }) => (
                    <Typography
                        variant="body2"
                        sx={{ color: 'text.primary', display: 'flex', alignItems: 'flex-start' }}
                    >
                        <Icon icon="mdi:currency-usd" fontSize={17} />
                        {row.original.total}
                        <Icon
                            className="edit-pencil"
                            icon="mdi:pencil-outline"
                            onClick={() => handleOpenEditModal(row.original.encrypted_so_num)}
                        />
                    </Typography>
                ),
            },
            {
                accessorFn: (row) => row.surgery_date,
                id: 'surgery_date',
                header: 'Surgery Date',
                size: 110,
                Cell: ({ cell }) => <Typography variant="body2">{cell.getValue()}</Typography>,
            },
            {
                accessorFn: (row) => row.doctor,
                id: 'doctor',
                header: 'Doctor',
                size: 110,
                Cell: ({ cell }) => <Typography variant="body2">{cell.getValue()}</Typography>,
            },
            {
                accessorFn: (row) => row.patientInitials_Number,
                id: 'patientInitials_Number',
                header: 'Patient Details',
                size: 210,
                Cell: ({ cell }) => <Typography variant="body2">{cell.getValue()}</Typography>,
            },
            // {
            //     id: 'actions',
            //     header: '',
            //     size: 200,
            //     enableSorting: false,
            //     Cell: ({ row }) => (
            //         <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            //             <Box className="sales-action">
            //                 <Button
            //                     className="left-btn"
            //                     variant="contained"
            //                     onClick={() => handleClickOpenSalesReview(row.original)}
            //                 >
            //                     <Icon icon="mdi:plus-circle-outline" width={20} height={20} />
            //                     Review
            //                 </Button>
            //                 <Button className="right-btn" variant="contained" onClick={(event) => handleMenuOpen(event, row.original)}>
            //                     <Icon icon="mdi:chevron-down" width={20} height={20} />
            //                 </Button>
            //             </Box>
            //         </Box>
            //     ),
            // },
        ],
        []
    );


    const [roleReady, setRoleReady] = useState(false);
    const [searchText, setSearchText] = useState('')
    // const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [selectedSoNumber, setSelectedSoNumber] = useState(null)
    const [selectedOrderId, setSelectedOrderId] = useState(null)
    const [selectedEncryptedOrderId, setSelectedEncryptedOrderId] = useState(null)
    const [selectedEncryptedSoNumber, setSelectedEncryptedSoNumber] = useState(null)
    const [selectedRow, setSelectedRow] = useState(null);
    const [dynamicSalesPersonOptions, setDynamicSalesPersonOptions] = useState([]);
    const [hasFetchedFilteredData, setHasFetchedFilteredData] = useState(false);
    const [isFilteringApplied, setIsFilteringApplied] = useState(false);

    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    });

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
                cc: billFacility?.salesWithoutPo?.data?.rep_email || '',
                so_num: selectedRow?.order_id || '',
                is_this_mixed_metalogix_so: selectedRow?.is_this_metalogix_SO || '',
                subject: 'Case from Fusion Orthopedics'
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
        ? filteredOrders // ✅ no sort applied
        : defaultOrders;

    // const filteredData = useMemo(() => {
    //     const trimmedValue = searchText.trim().toLowerCase();

    //     if (!trimmedValue) return finalOrders;

    //     return finalOrders.filter(row =>
    //         Object.values(row).some(val => {
    //             if (val === null || val === undefined) return false;
    //             return String(val).toLowerCase().includes(trimmedValue);
    //         })
    //     );
    // }, [finalOrders, searchText]);
    // const filteredData = useMemo(() => {
    //     const trimmedValue = searchText.trim().toLowerCase();
    //     if (!trimmedValue) return finalOrders;

    //     const searchWords = trimmedValue.split(' ');

    //     return finalOrders.filter(row =>
    //         searchWords.every(word =>
    //             Object.values(row).some(val => {
    //                 if (val === null || val === undefined) return false;
    //                 return String(val).toLowerCase().includes(word);
    //             })
    //         )
    //     );
    // }, [finalOrders, searchText]);



    const displayOrders = searchText ? filteredData : finalOrders;




    const [openDeleteOrderModal, setOpenDeleteOrderModal] = useState(false)
    const [openEditModal, setOpenEditModal] = useState(false)
    const [openEditOrderModal, setOpenEditOrderModal] = useState(false)
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
    const [updatedPdfResponse, setupdatedPdfResponse] = useState(null);


    const handleOpenDeleteOrderModal = () => setOpenDeleteOrderModal(true)
    const handleCloseDeleteOrderModal = () => setOpenDeleteOrderModal(false)
    const rawResponse = billFacility?.pdfResponse?.data;

    const cleanAndParseResponse = (response) => {
        if (typeof response !== 'string') return response;

        try {
            const cleaned = response
                .replace(/'/g, '"')
                .replace(/\bNone\b/g, 'null')
                .replace(/\bTrue\b/g, 'true')
                .replace(/\bFalse\b/g, 'false')
                .replace(/Decimal\("([\d.]+)"\)/g, '$1')
                .replace(/Decimal\('([\d.]+)'\)/g, '$1')
                .replace(/datetime\.datetime\([^)]+\)/g, '"2025-01-01T00:00:00Z"')
                .replace(/<[^>]*?>/g, '"Unknown"');

            return JSON.parse(cleaned);
        } catch (err) {
            console.error("Error cleaning/parsing pdfResponse JSON:", err);
            return null;
        }
    };

    // const rawResponse = billFacility?.pdfResponse?.data;
    // useEffect(() => {

    //     if (rawResponse) {
    //         const parsed = cleanAndParseResponse(rawResponse);
    //         if (parsed) {
    //             console.log(parsed, "billfacility parsed JSON");
    //             setupdatedPdfResponse(parsed);
    //         }
    //     }
    // }, [billFacility?.pdfResponse]);

    const handleOpenEditModal = (encryptedSoNum) => {
        setSelectedEncryptedSoNumber(encryptedSoNum)
        setOpenEditModal(true)
    }
    const handleCloseEditModal = () => setOpenEditModal(false)

    const handleClickEditItem = () => {
        if (selectedEncryptedSoNumber) {
            router.push(`/sales/edit-bill-facility/?so_num=${selectedEncryptedSoNumber}`)
        }
    }

    const handleOpenEditOrderModal = () => setOpenEditOrderModal(true)
    const handleCloseEditOrderModal = () => setOpenEditOrderModal(false)



    const [openSalesReview, setOpenSalesReview] = useState(false)
    const handleClickOpenSalesReview = (row) => {
        setSelectedRow(row)
        setOpenSalesReview(true)
    }
    const handleClickCloseSalesReview = () => {
        setSelectedRow(null)
        setOpenSalesReview(false)
    }
    const [emailErrors, setEmailErrors] = useState({});

    const [openDeleteOrder, setOpenDeleteOrder] = useState(false)
    const handleClickOpenDeleteOrder = (row) => {
        setOpenDeleteOrder(true)
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setAnchorEl(null)
    }

    const handleClickCloseDeleteOrder = () => {
        setSelectedSoNumber(null)
        setAnchorEl(null)
        setOpenDeleteOrder(false)
    }

    const [openDuplicateOrder, setOpenDuplicateOrder] = useState(false)
    const handleClickOpenDuplicateOrder = () => {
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

    const handleClickClosePreviewOrder = () => {
        setSelectedSoNumber(null)
        setAnchorEl(null)
        setOpenPreviewOrder(false)
        setSelectedOrderId(null)
    }

    const [openEmailModal, setOpenEmailModal] = useState(false)
    const handleClickOpenEmailModal = async (row) => {
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        setAnchorEl(null)
        setOpenEmailModal(true)
        // const res = await billFacility.fetchOrderPreview(selectedSoNumber)
        // if (res.messageCode === 200) {

        //     setAnchorEl(null)
        //     setOpenEmailModal(true)

        //     setTimeout(() => {
        //         pdfCreated(true);
        //     }, 100);
        // }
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

    const handleDeleteSalesOrder = async () => {
        const res = await billFacility.deleteSalesOrderWithoutPo(selectedSoNumber)
        if (res.messageCode === 200) {
            handleClickCloseDeleteOrder()
            setSelectedSoNumber(null)
            billFacility.fetchSalesWithoutPo()
        }
    }



    const handleCreateDuplicateOrder = async () => {
        const res = await billFacility.createDuplicateOrderPo({
            pageName: 'saved-order',
            soNum: selectedOrderId
        })
        if (res.messageCode === 200) {
            handleClickCloseDuplicateOrder()
            setSelectedSoNumber(null)
            billFacility.fetchSalesWithoutPo()
        }
    }


    const handleClickCreatePdf = async (row) => {
        setSelectedRow(row)
        setSelectedSoNumber(row?.so_num)
        setSelectedEncryptedOrderId(row?.encrypted_order_id)
        setSelectedOrderId(row?.order_id)
        const res = await billFacility.fetchSingleProductPdf(row?.encrypted_order_id)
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

        if (res?.messageCode === 200 && res?.message === 'success') {
            pdfCreated()
        }
        // }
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

    //             // const imgData = canvas.toDataURL('image/png');
    //             const imgData = canvas.toDataURL('image/jpeg', 0.7);


    //             // if (!imgData.startsWith("data:image/png")) {
    //             //     console.error("Corrupt image data", imgData.slice(0, 50));
    //             //     return;
    //             // }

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

    //             pdf.addImage(imgData, 'JPEG', horizontalPadding, 0, imgWidth, imgHeight);
    //             // const imgData = canvas.toDataURL('image/jpeg', 0.7);
    //             // const imgHeightOnPage = (sliceHeightPx * imgWidth) / canvas.width;

    //             // pdf.addImage(imgData, "JPEG", horizontalPadding, topPadding, imgWidth, imgHeightOnPage);

    //             // pdf.save(`sales-order-${selectedSoNumber}.pdf`);

    //             const pdfBlob = pdf.output('blob');
    //             const pdfFileName = `sales-order-${selectedSoNumber}.pdf`;
    //             const file = new File([pdfBlob], pdfFileName, { type: 'application/pdf' });

    //             setPdfFile(file);
    //             // setFormData(prev => ({
    //             //     ...prev,
    //             //     attachedFile: file
    //             // }))

    //             const blobUrl = pdf.output('bloburl');
    //             setPdfBlobUrl(blobUrl)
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
    //         const topPadding = 35;
    //         const bottomPadding = 37;

    //         const imgWidth = pdfWidth - horizontalPadding * 2;
    //         const usablePageHeightPts = pdfHeight - topPadding - bottomPadding;

    //         let renderedHeight = 0;

    //         while (renderedHeight < canvas.height) {
    //             let sliceHeightPx = Math.min(
    //                 (canvas.width * usablePageHeightPts) / imgWidth,
    //                 canvas.height - renderedHeight
    //             );

    //             // --- NEW LOGIC: check if remaining content fits on this page ---
    //             const remainingContent = canvas.height - renderedHeight;

    //             // If the remaining content is less than one full page
    //             // BUT not enough space left for it here -> push to next page
    //             if (remainingContent < (canvas.width * usablePageHeightPts) / imgWidth) {
    //                 // If what's left doesn't fit neatly, just move it to a fresh page
    //                 if (sliceHeightPx < remainingContent) {
    //                     sliceHeightPx = remainingContent;
    //                 }
    //             }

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

    //             // const imgData = pageCanvas.toDataURL("image/png");

    //             const imgData = canvas.toDataURL('image/jpeg', 0.7);
    //             const imgHeightOnPage = (sliceHeightPx * imgWidth) / canvas.width;

    //             pdf.addImage(imgData, "JPEG", horizontalPadding, topPadding, imgWidth, imgHeightOnPage);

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


    // 🔍 Search function that checks all fields of the object
    const handleSearch = (value) => {
        setSearchText(value);

        if (!value) {
            setFilteredData([]); // reset
            return;
        }

        const lowercasedValue = value.toLowerCase();

        const filtered = finalOrders.filter((row) =>
            Object.values(row).some((field) =>
                String(field).toLowerCase().includes(lowercasedValue)
            )
        );

        setFilteredData(filtered);
    };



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
        if (!cc?.trim()) newErrors.cc = "CC email is required";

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

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickCloseEmailModal()
        }
    };

    const handlefetchAddPO = async () => {
        const res = await billFacility.fetchAddPo(selectedRow?.so_num)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            setOpenSalesReview(false)

            sessionStorage.setItem('addPoData', JSON.stringify(res?.data))
            // router.push('/sales/orders-without-po/add-po')
            router.replace('/sales/orders-without-po/add-po');
        }
    }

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

    useEffect(() => {
        if (selectedLocation && selectedLocation?.lg_id) {
            setValue('distributors', selectedLocation);
        }
    }, [locationGroupsData, selectedLgId]);

    const watchedDistributors = useWatch({ control, name: 'distributors' }) || [];
    const watchedSalesPerson = useWatch({ control, name: 'salesPerson' }) || [];

    // useEffect(() => {
    //     if (!didMountRef.current) {
    //         didMountRef.current = true;
    //         return;
    //     }

    //     const currentIds = watchedDistributors.lg_id;
    //     const prevIds = prevIdsRef.current;

    //     const areSame =
    //         currentIds.length === prevIds.length &&
    //         currentIds.every((id, idx) => id === prevIds[idx]);

    //     if (!areSame) {
    //         prevIdsRef.current = currentIds;

    //         const isDefaultSelected = currentIds.includes("0");
    //         const idsToSend = isDefaultSelected ? [] : currentIds;

    //         reports.fetchSalesPerson(idsToSend).then(() => {
    //             setHasFetchedFilteredData(true);
    //         });
    //     }
    // }, [watchedDistributors]);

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


        billFacility.fetchFilteredSalesWithoutPo(salesPersonIds, distributorIds);
    };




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
                if (["encrypted_so_num", "encrypted_order_id"].includes(key) || !value) {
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
            <Card sx={{ padding: 0, width: 'auto' }}>
                <CardContent>

                    <Grid container spacing={0} className="general-title">
                        <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', alignItems: 'center' }} >
                            <Box mb={2} >
                                <Typography className="text-orange" variant='h4' sx={{ pb: 2, color: '#fdb615', }}>
                                    Saved Cases
                                </Typography>
                            </Box>
                        </Grid>

                        <Grid item xs={12} sm={12} md={7} sx={{ mx: -0, justifyContent: 'end', alignItems: 'anchor-center' }} >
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
                                                        : selectedLocation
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

                                        <Controller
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
                                                        sx={{ width: '100%', mb: 6 }}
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
                                        />

                                    </Grid>

                                    <Grid item xs={12} sm={4} md={4} lg={4} className="">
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
                                        <Controller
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
                                                        sx={{ width: '100%', mb: 6 }}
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
                                        />


                                    </Grid>
                                    <Grid item xs={12} sm={4} md={4} lg={4} >
                                        <Button sx={{ width: '100%', minWidth: '100%' }} className="left-btn" variant='contained' disabled={isSalesRep} onClick={handleApplyFunction}>
                                            Apply
                                        </Button>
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

                        /> */}



                        {/* <MaterialReactTable
                            columns={columns || []}
                            data={Array.isArray(finalOrders) ? finalOrders : []}
                            enableSorting
                            enablePagination
                            enableGlobalFilter
                            enableToolbarInternalActions
                            enableColumnActions={false}
                            enableDensityToggle={false}
                            enableFullScreenToggle={false}
                            enableColumnFilters={false}
                            initialState={{
                                pagination: { pageSize: 10 },
                                showGlobalFilter: true,
                            }}
                            positionGlobalFilter="left"
                            globalFilterFn="includesString"
                            muiSearchTextFieldProps={{
                                size: 'small',
                                sx: { width: '400px', minWidth: '300px' },
                            }}
                            renderToolbarInternalActions={() => <Box sx={{ flexGrow: 1 }} />}

                            muiTablePaperProps={{
                                sx: { backgroundColor: 'transparent', boxShadow: 'none' },
                            }}
                            muiTableContainerProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}



                            muiPaperProps={{ elevation: 0, sx: { backgroundColor: 'transparent', boxShadow: 'none', p: 0 } }}

                            muiTableProps={{ sx: { backgroundColor: 'transparent' } }}

                            muiTableHeadProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadRowProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableHeadCellProps={{ sx: { backgroundColor: 'transparent', borderBottom: 'none' } }}

                            muiTableBodyProps={{
                                sx: {
                                    backgroundColor: 'transparent',
                                    '& tr': { backgroundColor: 'transparent' },
                                    '& tr:hover': { backgroundColor: 'transparent' },
                                    '& td': { textAlign: 'left', backgroundColor: 'transparent', borderBottom: 'none' },
                                },
                            }}
                            muiTableBodyCellProps={{ sx: { backgroundColor: 'transparent' } }}
                            muiTableRowProps={{
                                sx: { backgroundColor: 'transparent' },
                            }}
                            muiTopToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}
                            muiBottomToolbarProps={{ sx: { backgroundColor: 'transparent', boxShadow: 'none' } }}


                            renderTopToolbarCustomActions={({ table }) => (
                                <Box className="custom_row_page_wrrpr" sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Show</InputLabel>
                                        <Select
                                            value={table.getState().pagination.pageSize}
                                            label=""
                                            onChange={(e) => table.setPageSize(Number(e.target.value))}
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
                            renderBottomToolbarCustomActions={() => (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>
                                    <Typography variant="body2">Total Records: {finalOrders?.length}</Typography>
                                </Box>
                            )}
                            renderEmptyRowsFallback={() => (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                    <Typography className="no-data-table">No data available</Typography>
                                </Box>
                            )}
                        /> */}

                        {/* */}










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
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                                            <Box className="sales-action" sx={{ display: 'flex' }}>
                                                <Button
                                                    className="left-btn"
                                                    variant="contained"
                                                    onClick={() => handleClickOpenSalesReview(row.original)}

                                                >
                                                    <Icon icon="mdi:plus-circle-outline" width={20} height={20} />
                                                    Review
                                                </Button>
                                                <Button className="right-btn" variant="contained" onClick={(event) => handleClick(event, row.original)}>
                                                    <Icon icon="mdi:chevron-down" width={20} height={20} />
                                                </Button>
                                            </Box>
                                        </Box>

                                        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenPreviewOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon><Icon icon='mdi:eye-outline' fontSize={20} /></ListItemIcon>
                                                <ListItemText primary='Preview' />
                                            </MenuItem>

                                            {row?.original?.submission_type === 'LapiLock_No' ? (
                                                <>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Condensed', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                        <ListItemText primary='PDF - Condensed' />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickLapilockPdf('Itemized', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                        <ListItemText primary='PDF - Itemized' />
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
                                                        <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                        <ListItemText primary='PDF - Metalogix' />
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            handleClickCreateMetalogixPdf('Fusion', row.original);
                                                            handleClose();
                                                        }}
                                                    >
                                                        <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                        <ListItemText primary='PDF - Fusion' />
                                                    </MenuItem>
                                                </>
                                            ) : row?.original?.submission_type === 'Lapilock-CodeOnly-ED' ? (
                                                <MenuItem onClick={() => handleClickLapilockPdf('Lapilock-CodeOnly-ED')}>
                                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                    <ListItemText primary='PDF' />
                                                </MenuItem>
                                            ) : row?.original?.submission_type === 'capcode' ? (
                                                <MenuItem onClick={() => handleClickLapilockPdf('capcode')}>
                                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                    <ListItemText primary='PDF' />
                                                </MenuItem>
                                            ) : (
                                                <MenuItem
                                                    onClick={() => {
                                                        handleClickCreatePdf(row?.original);
                                                        handleClose();
                                                    }}
                                                >
                                                    <ListItemIcon><Icon icon='mdi:file-pdf-box' fontSize={20} /></ListItemIcon>
                                                    <ListItemText primary='PDF' />
                                                </MenuItem>
                                            )}

                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenEmailModal(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon><Icon icon='mdi:email-outline' fontSize={20} /></ListItemIcon>
                                                <ListItemText primary=' Email' />
                                            </MenuItem>
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenDuplicateOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon><Icon icon='mdi:content-copy' fontSize={20} /></ListItemIcon>
                                                <ListItemText primary='Duplicate' />
                                            </MenuItem>
                                            <MenuItem
                                                onClick={() => {
                                                    handleClickOpenDeleteOrder(row.original);
                                                    handleClose();
                                                }}
                                            >
                                                <ListItemIcon><Icon icon='mdi:trash-can-outline' fontSize={20} /></ListItemIcon>
                                                <ListItemText primary=' Delete' />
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












                        {/* 
                        <Menu
                            id='simple-menu'
                            anchorEl={anchorEl}
                            onClose={handleMenuClose}
                            open={Boolean(anchorEl)}
                        >
                            <MenuItem onClick={handleClickOpenPreviewOrder}>
                                <ListItemIcon><Icon icon='mdi:eye-outline' fontSize={20} /></ListItemIcon>
                                <ListItemText primary='Preview' />
                            </MenuItem>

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
                                <ListItemIcon><Icon icon='mdi:email-outline' fontSize={20} /></ListItemIcon>
                                <ListItemText primary=' Email' />
                            </MenuItem>
                            <MenuItem onClick={handleClickOpenDuplicateOrder}>
                                <ListItemIcon><Icon icon='mdi:content-copy' fontSize={20} /></ListItemIcon>
                                <ListItemText primary='Duplicate' />
                            </MenuItem>
                            <MenuItem onClick={handleClickOpenDeleteOrder}>
                                <ListItemIcon><Icon icon='mdi:trash-can-outline' fontSize={20} /></ListItemIcon>
                                <ListItemText primary=' Delete' />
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
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>Do you want to open this Case to make changes and/or add PO?
                    </Typography>
                </DialogContent>

                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button onClick={handleClickCloseSalesReview} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handlefetchAddPO}>Yes</Button>
                </DialogActions >
            </Dialog >


            {/* PREVIEW MODAL */}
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
                                                        <h1 className='textCenter'>Case Form</h1></td>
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
                                                        <p className='signature'><img width={200} height={'auto'} src={orderPreviewSoData && orderPreviewSoData?.signature} /></p>
                                                        <p> Signed on {orderPreviewSoData?.signature_time ? new Date(orderPreviewSoData.signature_time).toISOString().split('T')[0] : ''}
                                                        </p>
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


            {/* DUPLICATE ORDER MODAL */}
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


            {/* SEND ORDER IN EMAIL MODAL */}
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
                    <Typography variant='h4' component='span' >{selectedRow?.facility || ''} - {selectedRow?.surgery_date || ''}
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
                            placeholder='Attach additional items for this case (optional)'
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
            </Dialog>


            {/* DELETE ORDER MODAL */}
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


            {/* EDIT ORDER MODAL */}
            <Dialog
                open={openEditModal}
                onClose={handleCloseEditModal}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1F9D57 " }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Order
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseEditModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='div' sx={{ fontSize: '18px', pb: 5, display: 'block' }}>
                        Do you want to open and edit this case ?
                    </Typography>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn">
                    <Button onClick={handleCloseEditModal} variant='outlined'>No</Button>
                    <Button variant='contained' color='warning' type='button' onClick={handleClickEditItem}>
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>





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

export default savedOrders
