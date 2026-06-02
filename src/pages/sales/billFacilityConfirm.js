import React, { useEffect, useRef, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, IconButton, InputAdornment, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox,
    Switch,
    FormControl,
    FormLabel,
    RadioGroup,
    Radio,
    CircularProgress
} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { DatePicker } from 'rsuite';
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import SignatureCanvas from 'react-signature-canvas'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import format from 'date-fns/format'
import { useSpinner } from 'src/context/SpinnerContext'
import LMRFeedbackModal from './components/LMRFeedbackModal'
import { useCart } from 'src/context/CartContext'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { C } from 'node_modules/@fullcalendar/core/internal-common'


const SaveProgressButton = styled(Button)(({ theme }) => ({
    textTransform: 'none',
    borderRadius: '8px',
    padding: '6px 20px',
    fontWeight: 500,
    '&.before': {
        backgroundColor: '#FDB615',
        color: '#fff',
        '&:hover': {
            backgroundColor: '#FDB615',
            boxShadow: '0px 0px 12px rgba(253, 182, 21, 0.7)',
        },
    },
    '&.after': {
        border: '2px solid #FDB615',
        color: '#FDB615',
        backgroundColor: '#fff',
        '&:hover': {
            boxShadow: '0px 0px 12px rgba(253, 182, 21, 0.7)',
        },
    },
}));

const SubmitOrderButton = styled(Button)(({ theme }) => ({
    textTransform: 'none',
    borderRadius: '8px',
    padding: '6px 20px',
    fontWeight: 500,
    '&.before': {
        backgroundColor: '#efefef',
        color: '#adadad',
        fontWeight: 500,
        '&:hover': {
            backgroundColor: '#efefef',
        },
    },
    '&.after': {
        backgroundColor: '#FDB615',
        color: '#fff',
        '&:hover': {
            backgroundColor: '#FDB615',
            boxShadow: '0px 0px 12px rgba(253, 182, 21, 0.7)',
        },
    },
}));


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





const billFacilityConfirm = () => {
    const route = useRouter()
    const billFacility = useBillFacility()
    useEffect(() => {
        const styleId = 'hide-number-spinners'
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style')
            style.id = styleId
            style.textContent = [
                'input[type=number]::-webkit-inner-spin-button,',
                'input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }',
                'input[type=number] { -moz-appearance: textfield; }',
                '@media (max-width: 668px) {',
                '  .fpm-table thead { display: none !important; }',
                '  .fpm-table tbody tr { display: grid !important; grid-template-columns: 1fr 1fr !important; border: 1px solid #e0e0e0 !important; border-radius: 8px !important; margin-bottom: 10px !important; padding: 10px !important; background: #fff !important; row-gap: 8px !important; }',
                '  .fpm-table td { display: flex !important; flex-direction: column !important; padding: 0 !important; border: none !important; font-size: 12px !important; white-space: normal !important; }',
                '  .fpm-table td::before { content: attr(data-label) !important; font-size: 10px !important; color: #888 !important; text-transform: uppercase !important; font-weight: 600 !important; margin-bottom: 3px !important; letter-spacing: 0.3px !important; }',
                '  .fpm-td-product { grid-column: 1 / -1 !important; border-bottom: 1px solid #f0f0f0 !important; padding-bottom: 8px !important; }',
                '  .fpm-totals { grid-template-columns: 1fr 1fr !important; }',
                '  .fpm-content { padding: 12px 14px !important; }',
                '  .fpm-actions { padding: 10px 14px !important; }',
                '}'
            ].join('\n')
            document.head.appendChild(style)
        }
    }, [])
    const { setLoading } = useSpinner()
    const { updateCartCounts } = useCart();
    const inventory = useinventory()
    const listboxRef = useRef(null);
    const prevScrollTopRef = useRef(0);
    const prevScrollHeightRef = useRef(0);
    const { from } = route.query



    const [openAddItem, setOpenAddItem] = useState(false);
    const [openCustomerSignature, setOpenCustomerSignature] = useState(false);
    const [openLmrFeedback, setOpenLmrFeedback] = useState(false);
    const [saveProgressClicked, setSaveProgressClicked] = useState(false);

    const [lmrProduct, setLmrProduct] = useState(null);
    const [actionType, setActionType] = useState(null)
    const [lmrFeedback, setLmrFeedback] = useState(null)
    const [openMetalogixWarningModal, setOpenMetalogixWarningModal] = useState(false);
    const [openOverrideWarningModal, setOpenOverrideWarningModal] = useState(false);
    const [physicians, setPhysicians] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [pendingOverride, setPendingOverride] = useState(false);
    const [selectedScheduleOption, setSelectedScheduleOption] = useState('facilityFusion');
    const [pendingMetalogixSelect, setPendingMetalogixSelect] = useState(false);
    const [loadingDoctors, setLoadingDoctors] = useState(false);
    const [noResults, setNoResults] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [openTopLockWarningModal, setOpenTopLockWarningModal] = useState(false);
    const [pendingRes, setPendingRes] = useState(null)
    const [toplockSource, setToplockSource] = useState(null)

    const [openFloorPriceModal, setOpenFloorPriceModal] = useState(false)
    const [floorOverrideReason, setFloorOverrideReason] = useState('')
    const [floorOverrideReasonError, setFloorOverrideReasonError] = useState(false)
    const [showFloorOverrideInput, setShowFloorOverrideInput] = useState(false)
    const [editedFloorPrices, setEditedFloorPrices] = useState({})
    const [pendingFloorOverride, setPendingFloorOverride] = useState(false)
    const [pendingFloorOverrideReason, setPendingFloorOverrideReason] = useState('')
    const pendingFloorOverrideRef = useRef(false)

    const [signatureData, setSignatureData] = useState('');

    const [disabledButton, setDisabledButton] = useState(false);

    const [checkedOption, setCheckedOption] = useState(null);
    const [price, setPrice] = useState('');

    const [shippingPrice, setShippingPrice] = useState(0);
    const [processingPrice, setProcessingPrice] = useState(0);

    const sigCanvas = useRef(null);
    const [responseData, setResponseData] = useState(null)
    const [isSwitchOn, setIsSwitchOn] = useState(false);
    const debounceRef = useRef(null);

    const isOverride = responseData?.is_item_has_override_price_request === 'Yes';
    const submissionType = responseData?.submission_type || ''
    const lapiLockProducts = responseData?.ll_products || []
    const llImplantsAddOnsDescriptionWithQty = responseData?.ll_implants_addOns_description_with_qty || ''
    const isItemHasOverridePriceRequest = responseData?.is_item_has_override_price_request || []
    const submissionTypeEd = responseData?.submission_type_ed;
    const lapilockWithCapCodes = responseData?.lapilock_with_cap_codes;
    const allSurgeryTypes = responseData?.all_surgery_types || [];
    const selectSurgeryType = responseData?.sales_order?.surgery_type || []
    const isBillingChecked = responseData?.sales_order?.is_bill_processing
    const isShippingChecked = responseData?.sales_order?.is_bill_shipping_handling
    const resSignature = responseData?.sales_order?.signature || ''
    const isItemHasToplockProduct = responseData?.is_item_has_toplock_product || ''
    const toplockSkus = responseData?.toplock_skus || ''
    const isItemsHasOnlyToplockProduct = responseData?.is_items_has_only_toplock_product || ''
    const floorPriceItems = responseData?.floor_price_items || []
    const percufixProducts = responseData?.percufix_products;

    const mappedSurgeryTypes = (selectSurgeryType || []).map(item => ({
        id: item.surgery_type_id,
        name: item.surgery_type_name
    }))

    const handleSearchInputChange = (event, inputValue, reason) => {
        if (reason === 'input') {
            setSearchInput(inputValue);
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }

            debounceRef.current = setTimeout(async () => {
                const data = await billFacility.fetchSearchAcuityDoctor(responseData?.so_sales_rep_id, inputValue);
                if (data?.data?.searched_doctors) {
                    const grouped = groupPhysiciansData(data.data.searched_doctors);
                    setPhysicians(grouped);
                }
            }, 500);
        }
    };

    const {
        control,
        handleSubmit,
        register,
        setValue,
        formState: { errors },
        reset
    } = useForm({
        // resolver: yupResolver(schema),
    })

    useEffect(() => {
        const poNumber = responseData?.sales_order?.po_num || '';
        if (poNumber) {
            setFormData(prev => ({ ...prev, facilityPoNumber: poNumber }));
        }
    }, [responseData]);

    useEffect(() => {
        const patientNumber = responseData?.sales_order?.cf_PatientInitials_PatientNumber || '';
        if (patientNumber) {
            setFormData(prev => ({ ...prev, patientDetails: patientNumber }));
        }
    }, [responseData]);

    useEffect(() => {
        if (resSignature) {
            setSignatureData(resSignature);
        }
    }, [resSignature]);

    useEffect(() => {
        if (selectSurgeryType?.length > 0) {
            const mapped = selectSurgeryType.map(item => ({
                id: item.surgery_type_id,
                name: item.surgery_type_name
            }));
            setValue("surgeryType", mapped);
            setFormData(prev => ({ ...prev, surgeryTypes: mapped }));
        }
    }, [selectSurgeryType, setValue]);


    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            is_bill_shipping_handling: isShippingChecked === 'Yes' ? 'Yes' : '',
            is_bill_processing: isBillingChecked === 'Yes' ? 'Yes' : '',
        }));
    }, [isShippingChecked, isBillingChecked]);


    useEffect(() => {
        const internalNote = responseData?.sales_order?.cf_InternalNote || '';
        const externalNote = responseData?.sales_order?.cf_ExternalNote || '';

        setFormData(prev => ({
            ...prev,
            noteToBilling: internalNote,
            noteToFacility: externalNote
        }));
    }, [responseData]);


    useEffect(() => {
        const surgeryDate = responseData?.sales_order?.date || '';
        if (surgeryDate) {
            setFormData(prev => ({ ...prev, dateOfSurgery: new Date(surgeryDate) }));
        }
    }, [responseData]);

    useEffect(() => {
        const trayNumber = responseData?.sales_order?.cf_TrayNumber || [];
        if (trayNumber.length > 0) {

            setValue('trayNumber', trayNumber);
            setFormData(prev => ({ ...prev, trayNumber }));
        }
    }, [responseData, setValue]);


    useEffect(() => {
        if (!physicians.length) return;
        const doctorName = responseData?.sales_order?.cf_PhysicianName || '';
        if (!doctorName) return;
        const allDoctors = physicians.flatMap(group => group.options || []);
        const matchedDoctor = allDoctors.find(doc => doc.full_name === doctorName);
        if (matchedDoctor) {
            setValue('doctor', matchedDoctor);
            setFormData(prev => ({ ...prev, doctor: matchedDoctor }));
            setSearchInput(matchedDoctor.full_name);
        }
    }, [physicians, responseData, setValue]);


    // useEffect(() => {
    //     if (responseData?.so_sales_rep_id) {
    //         billFacility.fetchSearchAcuityDoctor(responseData?.so_sales_rep_id, null)
    //     }
    // }, [responseData?.so_sales_rep_id])

    const handleCloseWarningModal = () => {
        if (pendingMetalogixSelect) {
            setSelectedScheduleOption('facilityFusion');
            setValue('scheduleOption', 'facilityFusion');
            setFormData(prev => ({
                ...prev,
                is_this_metalogix_sales_order: 'No',
            }));
        }
        setOpenMetalogixWarningModal(false);
        setPendingMetalogixSelect(false);
    };


    const handleClickOpenAddItem = (option) => {
        if (option === 'shipping') {
            setFormData(prev => ({
                ...prev,
                is_bill_shipping_handling: 'Yes',
            }));
            setPrice(shippingPrice !== 0 ? shippingPrice.toString() : '');
        } else if (option === 'processing') {
            setFormData(prev => ({
                ...prev,
                is_bill_processing: 'Yes',
            }));
            setPrice(processingPrice !== 0 ? processingPrice.toString() : '');
        }

        setCheckedOption(option);
        setOpenAddItem(true);
    };


    const handleClickCloseAddItem = () => {
        setCheckedOption(null);
        setOpenAddItem(false);
        setPrice('');
    };

    const handleClickOpenOpenCustomerSignature = () => {
        setOpenCustomerSignature(true);
    };

    const handleClickCloseCustomerSignature = () => {
        if (sigCanvas.current) {
            sigCanvas.current.clear();
        }
        setOpenCustomerSignature(false);
    };

    const handleClickOpenOpenLmrFeedback = () => {
        setOpenLmrFeedback(true);
    };

    const handleClickCloseLmrFeedback = () => {
        setOpenLmrFeedback(false);
    };

    const handleClickOpenOverriderRequest = () => {
        setOpenOverrideWarningModal(true);
    };

    const handleClickCloseOverriderRequest = () => {
        setOpenOverrideWarningModal(false);
    };

    const handleClickOpenTopLockWarningModal = () => {
        setOpenTopLockWarningModal(true);
    };

    const handleClickCloseTopLockWarningModal = async () => {
        setOpenTopLockWarningModal(false)

        // await billFacility.fetchBillFacilities()
        // localStorage.setItem('addedProducts', JSON.stringify([]))
        // sessionStorage.removeItem('billFacilityData');
        // updateCartCounts()
        // localStorage.removeItem("selectedFacility");

        // if (toplockSource === 'submitOrder') {
        //     route.push('/sales/orders-with-po/')
        // } else {
        //     route.push('/sales/orders-without-po/')
        // }

        // setPendingRes(null)
        // setToplockSource(null)
    }

    const handleToplockConfirm = async () => {
        setOpenTopLockWarningModal(false)

        // await billFacility.fetchBillFacilities()
        // localStorage.setItem('addedProducts', JSON.stringify([]))
        // sessionStorage.removeItem('billFacilityData');
        // updateCartCounts()
        // localStorage.removeItem("selectedFacility");

        // if (!isItemsHasOnlyToplockProduct && pendingRes?.data?.is_restock_needed === 1) {
        //     const stockRes = await inventory.fetchRestockRequestInventoryDetails(
        //         pendingRes?.data?.sales_order_id,
        //         cartItems,
        //         responseData?.so_sales_rep_username,
        //         responseData?.so_sales_rep_id
        //     )

        //     if (stockRes?.messageCode === 200 && stockRes?.messageType === 'success') {
        //         sessionStorage.setItem('restockRequestInventory', JSON.stringify(stockRes))
        //         route.push('/inventory/restockRequestInventoryConfirmation/')
        //     }
        // } else {
        //     // route.push('/sales/orders-without-po/')
        //     if (toplockSource === 'submitOrder') {
        //         route.push('/sales/orders-with-po/')
        //     } else {
        //         route.push('/sales/orders-without-po/')
        //     }
        // }

        // setPendingRes(null)
        // setToplockSource(null)

        if (actionType === 'save') {
            handleSaveProgress(lmrFeedback, false, false)
        } else {
            handleSubmitOrder(lmrFeedback)
        }
    }
    const [saveLoading, setSaveLoading] = useState(false)
    const [overrideLoading, setOverrideLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false)
    const handleUnderstandClick = () => {
        setFormData(prev => ({
            ...prev,
            is_this_metalogix_sales_order: selectedScheduleOption === 'facilityMetalogix' ? 'Yes' : 'No'
        }));
        setOpenMetalogixWarningModal(false);
    };


    useEffect(() => {
        if (openCustomerSignature) {
            setTimeout(() => {
                if (sigCanvas.current) {
                    sigCanvas.current.clear();
                    if (signatureData) {
                        sigCanvas.current.fromDataURL(signatureData, {
                            width: 500,
                            height: 200
                        });
                    }
                }
            }, 100);
        }
    }, [openCustomerSignature, signatureData]);


    // useEffect(() => {
    //     const isLoading = billFacility.loading || inventory.loading
    //     setLoading(isLoading)
    // }, [billFacility.loading, inventory.loading, setLoading])
    // useEffect(() => {
    //     if (!saveProgressClicked) {
    //         const isLoading = billFacility.loading || inventory.loading
    //         setLoading(isLoading)
    //     }
    // }, [billFacility.loading, inventory.loading, setLoading, saveProgressClicked])
    useEffect(() => {
        const data = sessionStorage.getItem('billFacilityData')
        if (data) {
            setResponseData(JSON.parse(data))
        } else {
            route.push('/sales/bill-facility/')
        }
    }, [])


    useEffect(() => {
        const fetchInitialDoctors = async () => {
            const data = await billFacility.fetchSearchAcuityDoctor(responseData?.so_sales_rep_id, null);
            const searchedDoctors = data?.data?.searched_doctors || [];

            if (Array.isArray(searchedDoctors)) {
                const grouped = groupPhysiciansData(searchedDoctors);
                setPhysicians(grouped);
            } else {
                console.warn("Unexpected response format:", data);
            }
        };
        if (responseData?.so_sales_rep_id) {
            fetchInitialDoctors();
        }
    }, [responseData]);



    // const groupPhysiciansData = (data) => {
    //     const grouped = [];
    //     let currentGroup = null;

    //     data.forEach(item => {
    //         if (item.disabled) {
    //             currentGroup = {
    //                 group: item.text,
    //                 options: []
    //             };
    //             grouped.push(currentGroup);
    //         } else if (currentGroup) {
    //             currentGroup.options.push({
    //                 id: item.id,
    //                 full_name: item.text,
    //                 primary_soc_name: item.custom?.primary_soc_name || '',
    //                 location: item.custom?.location || ''
    //             });
    //         }
    //     });

    //     return grouped;
    // };

    const groupPhysiciansData = (data) => {
        const grouped = [];
        let currentGroup = null;

        data.forEach(item => {
            if (item.disabled) {
                currentGroup = {
                    group: item.text,
                    options: []
                };
                grouped.push(currentGroup);
            } else {
                if (!currentGroup && !data.some(d => d.disabled)) {
                    grouped.push({
                        group: null,
                        options: []
                    });
                    currentGroup = grouped[grouped.length - 1];
                }

                currentGroup.options.push({
                    id: item.id,
                    full_name: item.text,
                    primary_soc_name: item.custom?.primary_soc_name || '',
                    location: item.custom?.location || ''
                });
            }
        });

        return grouped;
    };

    const address = responseData?.address || []
    const cartItems = responseData?.items || []
    const trayNumbers = responseData?.serial_numbers || []

    // const physicians = billFacility?.acuityDoctors?.data?.searched_doctors || []

    const floorModalShownRef = useRef(false)

    useEffect(() => {
        if (responseData && floorPriceItems.length > 0 && !floorModalShownRef.current) {
            floorModalShownRef.current = true
            const initialPrices = {}
            floorPriceItems.forEach(item => {
                initialPrices[item.product_number] = item.unit_price.toString()
            })
            setEditedFloorPrices(initialPrices)

            // setOpenFloorPriceModal(true)
        }
    }, [responseData, floorPriceItems.length])

    const handleSwitchChange = (event) => {
        setIsSwitchOn(event.target.checked);
    };


    useEffect(() => {
        if (cartItems && cartItems.length > 0) {
            const lmrItem = cartItems.filter(item =>
                item.product_name && item.product_name.toUpperCase().endsWith("(LMR)")
            );
            if (lmrItem) {
                setLmrProduct(lmrItem);
            }
        }
    }, [cartItems]);





    const handleBackRoute = () => {
        if (from) {
            route.push(from)
        } else {
            route.push('/sales/bill-facility/')
        }
    }


    const handleClearSignature = () => {
        if (sigCanvas.current) {
            sigCanvas.current.clear();
        }
        setSignatureData(null);
    };

    const handleAcceptSignature = () => {
        if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
            const dataUrl = sigCanvas.current.getCanvas().toDataURL('image/png');
            setSignatureData(dataUrl);
        }
        handleClickCloseCustomerSignature();
    };


    const total = cartItems.reduce((sum, item) => {
        return sum + parseFloat(item.total_price || "0");
    }, 0);

    const handlePriceSave = () => {
        const numericPrice = parseFloat(price || '0');

        if (checkedOption === 'shipping') {
            setShippingPrice(numericPrice);
        } else if (checkedOption === 'processing') {
            setProcessingPrice(numericPrice);
        }

        setOpenAddItem(false);
        setCheckedOption(null);
        setPrice('');
    };


    const fees = shippingPrice + processingPrice;
    const subtotal = total;
    const grandTotal = total + fees;

    const billToAddress = address.find(addr => addr.Type === 'Bill To')
    const shipToAddress = address.find(addr => addr.Type === 'Main Office')


    const [formData, setFormData] = useState({
        facilityPoNumber: '',
        trayNumber: [],
        dateOfSurgery: null,
        doctor: null,
        patientDetails: '',
        noteToBilling: '',
        noteToFacility: '',
        is_bill_shipping_handling: "No",
        is_bill_processing: "No",
        is_this_metalogix_sales_order: "No",
        is_item_has_override_price_request: responseData?.is_item_has_override_price_request || 'No',
        is_so_items_has_LMR_implant: '0',
        surgeryTypes: []
    })


    useEffect(() => {
        if (responseData) {
            setPendingOverride(responseData?.is_item_has_override_price_request === 'Yes');
            setFormData(prev => ({
                ...prev,
                is_so_items_has_LMR_implant: responseData?.is_so_items_has_LMR_implant || '0',
                is_item_has_override_price_request: responseData?.is_item_has_override_price_request
            }));
        }
    }, [responseData])

    const handleClickSaveProgress = (override = false, isSaveProgress = false) => {

        if (responseData?.is_so_items_has_LMR_implant === 1) {
            const lmrItem = cartItems.filter(item =>
                item.product_name?.toUpperCase().endsWith("(LMR)")
            )
            if (lmrItem) {
                setLmrProduct(lmrItem)

                // setActionType('save')
                setOpenLmrFeedback(true)

                // setPendingOverride(true)
                return
            }
        }

        if (isItemHasToplockProduct) {
            setToplockSource('saveProgress')
            handleClickOpenTopLockWarningModal()

            return
        }

        handleSaveProgress(lmrFeedback, override, isSaveProgress)
    }

    const handleFeedbackSubmit = (feedback, override = false, isSaveProgress = false) => {
        setLmrFeedback(feedback)
        setOpenLmrFeedback(false)

        if (actionType === 'save') {
            handleSaveProgress(feedback, override, true)
        } else if (actionType === 'submit' && responseData.is_so_items_has_LMR_implant === 1 && responseData?.is_item_has_override_price_request !== 'Yes') {
            handleSubmitOrder(feedback)

            // handleSaveProgress(feedback, override, false)
        } else {
            handleSaveProgress(feedback, override, false)
        }

        setActionType(null)
        setPendingOverride(false);
    }


    const handleFloorOverrideConfirm = () => {
        if (!floorOverrideReason.trim()) {
            setFloorOverrideReasonError(true);

            return
        }
        setResponseData(prev => {
            if (!prev) return prev

            const updatedItems = (prev.items || []).map(item => {
                const editedPrice = editedFloorPrices[item.product_number]
                if (editedPrice !== undefined) {
                    const newUnitPrice = parseFloat(editedPrice) || parseFloat(item.unit_price)
                    const qty = parseFloat(item.qnt) || 1

                    return { ...item, unit_price: newUnitPrice, total_price: (newUnitPrice * qty).toFixed(2) }
                }

                return item
            })

            return { ...prev, items: updatedItems }
        })
        sessionStorage.setItem('floorOverrideReason', floorOverrideReason)
        pendingFloorOverrideRef.current = true
        setPendingFloorOverride(true)
        setPendingFloorOverrideReason(floorOverrideReason)
        setOpenFloorPriceModal(false)
        setShowFloorOverrideInput(false)
    }

    const handleFloorAdjustPrice = () => {
        setResponseData(prev => {
            if (!prev) return prev

            const updatedItems = (prev.items || []).map(item => {
                const editedPrice = editedFloorPrices[item.product_number]
                if (editedPrice !== undefined) {
                    const newUnitPrice = parseFloat(editedPrice) || parseFloat(item.unit_price)
                    const qty = parseFloat(item.qnt) || 1

                    return { ...item, unit_price: newUnitPrice, total_price: (newUnitPrice * qty).toFixed(2) }
                }

                return item
            })

            const remainingFloorItems = (prev.floor_price_items || []).filter(fi => {
                const editedPrice = parseFloat(editedFloorPrices[fi.product_number] || fi.unit_price)

                return editedPrice < parseFloat(fi.full_commission_price)
            })

            return { ...prev, items: updatedItems, floor_price_items: remainingFloorItems }
        })
        setOpenFloorPriceModal(false)
        setShowFloorOverrideInput(false)
        setFloorOverrideReason('')
        setFloorOverrideReasonError(false)
    }

    const handleClickSubmit = () => {

        if (responseData.is_so_items_has_LMR_implant === 1) {
            const lmrItem = cartItems.filter(item =>
                item.product_name?.toUpperCase().endsWith("(LMR)")
            )
            if (lmrItem) {
                setLmrProduct(lmrItem)
                setActionType('submit')
                setOpenLmrFeedback(true)

                return
            }
        }


        if (isItemHasToplockProduct) {
            setToplockSource('saveProgress')
            handleClickOpenTopLockWarningModal()

            return
        }

        if (pendingFloorOverride || pendingFloorOverrideRef.current) {
            setOpenOverrideWarningModal(true)

            return
        }

        handleSubmitOrder(lmrFeedback)

    }

    const handleSaveProgress = async (feedback = {}, override = false, isSaveProgress = false) => {
        setSaveLoading(true)
        try {
            setDisabledButton(true)
            const res = await billFacility.saveOrderInBillFacilityConfirm({
                customer_number: responseData?.customer_number,
                submission_type: responseData?.submission_type,
                so_sales_rep_id: responseData?.so_sales_rep_id,
                so_sales_rep_username: responseData?.so_sales_rep_username,
                is_this_metalogix_sales_order: formData?.is_this_metalogix_sales_order,
                is_item_has_override_price_request: responseData?.is_item_has_override_price_request || 'No',
                is_so_items_has_LMR_implant: formData?.is_so_items_has_LMR_implant,
                facility_po: formData?.facilityPoNumber || '',
                tray_number: formData?.trayNumber || '',
                date_of_surgery: formData?.dateOfSurgery && format(formData?.dateOfSurgery, 'MM/dd/yyyy') || '',
                physician_name: formData?.doctor?.id || '',
                patient_number: formData?.patientDetails || '',
                internal_note: formData?.noteToBilling || '',
                signature: signatureData || '',
                external_note: formData?.noteToFacility || '',
                billTo: {
                    name: billToAddress?.Attn || '',
                    address: billToAddress?.Street || '',
                    city: billToAddress?.City || '',
                    state: billToAddress?.State || '',
                    zipcode: billToAddress?.Zip || '',
                    country: billToAddress?.Country || ''
                },
                shipTo: {
                    name: shipToAddress?.Attn || '',
                    address: shipToAddress?.Street || '',
                    city: shipToAddress?.City || '',
                    state: shipToAddress?.State || '',
                    zipcode: shipToAddress?.Zip || '',
                    country: shipToAddress?.Country || ''
                },
                order_items: cartItems,
                is_bill_shipping_handling: formData?.is_bill_shipping_handling,
                bill_shipping_handling_price: shippingPrice || '',
                is_bill_processing: formData?.is_bill_processing,
                bill_processing_price: processingPrice || '',
                so_num: responseData?.so_num || '',
                doctor_satisfaction: feedback?.satisfaction || '',
                lmr_comments: feedback?.comments || '',
                invoice_facility: formData?.is_this_metalogix_sales_order === 'Yes' ? 'Invoice facility from Metalogix' : 'Invoice facility from Fusion Orthopedics',
                ...(pendingFloorOverride || pendingFloorOverrideRef.current ? {
                    btn_type: 'Submit-Floor-Override-Request',
                    floor_override_reason: sessionStorage.getItem('floorOverrideReason') || floorOverrideReason || pendingFloorOverrideReason,
                } : {
                    btn_type: isSaveProgress ? 'Save-Progress' : 'Submit-Override-Request',
                }),
                surgeryTypes: formData?.surgeryTypes,
                division_id: responseData?.division_id || '',
                fusion_facility_id: responseData?.fusion_facility_id || '',
            })

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                // if (isItemHasToplockProduct) {
                //     setPendingRes(res)
                //     setToplockSource('saveProgress')
                //     handleClickOpenTopLockWarningModal()
                //     return
                // }

                await billFacility.fetchBillFacilities()
                localStorage.setItem('addedProducts', JSON.stringify([]))
                sessionStorage.removeItem('billFacilityData');
                updateCartCounts()
                localStorage.removeItem("selectedFacility");
                if (!isItemsHasOnlyToplockProduct && res?.data?.is_restock_needed === 1) {
                    const stockRes = await inventory.fetchRestockRequestInventoryDetails(res?.data?.sales_order_id, cartItems, responseData?.so_sales_rep_username, responseData?.so_sales_rep_id)
                    if (stockRes?.messageCode === 200 && stockRes?.messageType === 'success') {
                        sessionStorage.setItem('restockRequestInventory', JSON.stringify(stockRes))
                        route.push('/inventory/restockRequestInventoryConfirmation/')
                        setDisabledButton(false)
                    }
                } else {
                    if (formData?.is_item_has_override_price_request === 'Yes' && !isSaveProgress) {
                        route.push('/sales/orders-without-po/')
                    } else {
                        route.push('/sales/orders-without-po/')
                    }
                    setDisabledButton(false)
                }

            }
        } finally {

            setSaveLoading(false)
        }
    }

    const handleSubmitOrder = async (feedback = {}) => {
        setSubmitLoading(true)
        try {
            if (pendingFloorOverride || pendingFloorOverrideRef.current) {
                await handleSaveProgress(feedback, false, false)

                return
            }
            setDisabledButton(true)
            const res = await billFacility.createOrderInBillFacilityConfirm({
                customer_number: responseData?.customer_number,
                submission_type: responseData?.submission_type,
                so_sales_rep_id: responseData?.so_sales_rep_id,
                so_sales_rep_username: responseData.so_sales_rep_username,
                is_this_metalogix_sales_order: formData?.is_this_metalogix_sales_order,
                is_item_has_override_price_request: responseData?.is_item_has_override_price_request || 'No',
                is_so_items_has_LMR_implant: formData?.is_so_items_has_LMR_implant,
                facility_po: formData?.facilityPoNumber || '',
                tray_number: formData?.trayNumber || '',
                date_of_surgery: formData?.dateOfSurgery
                    ? format(new Date(formData.dateOfSurgery), 'MM/dd/yyyy')
                    : '',
                physician_name: formData?.doctor?.id || '',
                patient_number: formData?.patientDetails || '',
                internal_note: formData?.noteToBilling || '',
                signature: signatureData || '',
                external_note: formData?.noteToFacility || '',
                billTo: {
                    name: billToAddress?.Attn || '',
                    address: billToAddress?.Street || '',
                    city: billToAddress?.City || '',
                    state: billToAddress?.State || '',
                    zipcode: billToAddress?.Zip || '',
                    country: billToAddress?.Country || ''
                },
                shipTo: {
                    name: shipToAddress?.Attn || '',
                    address: shipToAddress?.Street || '',
                    city: shipToAddress?.City || '',
                    state: shipToAddress?.State || '',
                    zipcode: shipToAddress?.Zip || '',
                    country: shipToAddress?.Country || ''
                },
                order_items: cartItems,
                is_bill_shipping_handling: formData?.is_bill_shipping_handling,
                bill_shipping_handling_price: shippingPrice || '',
                is_bill_processing: formData?.is_bill_processing,
                bill_processing_price: processingPrice || '',
                so_num: responseData?.so_num || '',
                doctor_satisfaction: feedback?.satisfaction || '',
                lmr_comments: feedback?.comments || '',
                invoice_facility: formData?.is_this_metalogix_sales_order === 'Yes' ? 'Invoice facility from Metalogix' : 'Invoice facility from Fusion Orthopedics',
                surgeryTypes: formData?.surgeryTypes,
                division_id: responseData?.division_id || '',
                fusion_facility_id: responseData?.fusion_facility_id || '',

                // btn_type: 'Save-Progress'
            })

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                // if (isItemHasToplockProduct) {
                //     setPendingRes(res)
                //     setToplockSource('submitOrder')
                //     handleClickOpenTopLockWarningModal()
                //     return
                // }

                await billFacility.fetchBillFacilities()
                localStorage.setItem('addedProducts', JSON.stringify([]))
                sessionStorage.removeItem('billFacilityData');
                localStorage.removeItem("selectedFacility");
                updateCartCounts()
                if (!isItemsHasOnlyToplockProduct && res?.data?.is_restock_needed === 1) {
                    const stockRes = await inventory.fetchRestockRequestInventoryDetails(res?.data?.sales_order_id, cartItems, responseData?.so_sales_rep_username, responseData?.so_sales_rep_id)
                    if (stockRes?.messageCode === 200 && stockRes?.messageType === 'success') {
                        sessionStorage.setItem('restockRequestInventory', JSON.stringify(stockRes))
                        setDisabledButton(false)
                        route.push('/inventory/restockRequestInventoryConfirmation/')
                    }
                } else {
                    if (responseData?.is_item_has_override_price_request === 'Yes') {
                        route.push('/sales/orders-without-po')
                    } else {
                        route.push('/sales/orders-with-po')
                    }
                    setDisabledButton(false)
                }
            }
        } finally {

            setSubmitLoading(false)
        }
    }


    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }


    const isValidPoNumber = (po) => {
        if (!po) return false;
        const s = po.trim();

        if (/^\d+$/.test(s)) return true;
        if (/^(?=.*\d)[A-Za-z0-9]+$/.test(s)) return true;
        if (/^(?=.*\d)[A-Za-z0-9-]+$/.test(s)) return true;

        return false;
    };



    // const isFormValid = () => {
    //     const po = formData.facilityPoNumber || '';
    //     const skipPoValidation = responseData?.is_item_has_override_price_request === 'Yes';

    //     if (responseData?.my_role_id === 11) {
    //         // return isValidPoNumber(po);
    //         return skipPoValidation ? true : isValidPoNumber(po);
    //     }

    //     return (
    //         // isValidPoNumber(po) &&
    //         (skipPoValidation ? true : isValidPoNumber(po)) &&
    //         formData.trayNumber.length > 0 &&
    //         formData.dateOfSurgery !== null &&
    //         formData.doctor !== null &&
    //         formData.patientDetails.trim() !== '' &&
    //         formData.surgeryTypes.length > 0
    //         // signatureData
    //     );
    // };

    const isFormValid = () => {
        const po = formData.facilityPoNumber || '';

        const skipAllValidation =
            responseData?.is_item_has_override_price_request === 'Yes';

        const isRole11 = responseData?.my_role_id === 11;

        if (skipAllValidation) {
            if (isRole11) {
                return true;
            }

            return true;
        }

        if (isRole11) {
            return isValidPoNumber(po);
        }

        return (
            isValidPoNumber(po) &&
            formData.trayNumber.length > 0 &&
            formData.dateOfSurgery !== null &&
            formData.doctor !== null &&
            formData.patientDetails.trim() !== '' &&
            formData.surgeryTypes.length > 0
        );
    };

    useEffect(() => {
        if (responseData) {
            const isMetalogix = responseData?.is_this_metalogix_sales_order === "Yes";
            setSelectedScheduleOption(isMetalogix && responseData?.sales_order?.invoice_facility === 'Invoice facility from Metalogix' ? "facilityMetalogix" : "facilityFusion");

            setFormData(prev => ({
                ...prev,
                is_this_metalogix_sales_order: isMetalogix ? "Yes" : "No"
            }));
        }
    }, [responseData]);


    return (
        <div className='billFacility-sec'>

            <Box className="general-header-title" sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 5, flexWrap: 'wrap'
            }}>
                <Typography className="content-header-title" variant='h2' sx={{ pt: 2 }}>
                    Case  <small>Review and confirm case details</small>
                </Typography>
                <Box>
                    <Button variant="outlined" onClick={handleBackRoute}> <Icon icon="mdi:arrow-left"></Icon> Back</Button>
                </Box>
            </Box>

            {/* Banner when floor override is pending */}
            {pendingFloorOverride && (
                <Box sx={{
                    backgroundColor: '#fff3cd',
                    border: '1px solid #ffc107',
                    borderRadius: '8px',
                    px: 4,
                    py: 3,
                    mb: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2
                }}>
                    <Icon icon="mdi:alert-circle-outline" fontSize={22} color="#FDB615" />
                    <Typography variant='body2' sx={{ color: '#856404' }}>
                        <strong>Floor Price Override Pending:</strong> Complete the case details below and submit. Your override request will be sent for review.
                    </Typography>
                </Box>
            )}

            <Grid container spacing={5}>
                <Grid item xs={12} sm={6} md={5} lg={5}>
                    <Card sx={{ padding: 5 }}>
                        <Box display="flex" flexDirection="column">
                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1, pt: 4, color: '#FDB615' }}>{responseData?.customer?.Name}</Typography>
                            <Divider className="spacer" />
                            <Box>
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1, pt: 4 }}>
                                    Billing Address
                                </Typography>

                                {address
                                    ?.filter(addr => addr.Type === 'Bill To')
                                    .map(addr => (
                                        <Typography
                                            key={addr.Type}
                                            variant='body1'
                                            sx={{ mb: 1, whiteSpace: 'pre-line' }}
                                        >
                                            {`${addr.Attn}
                                            ${addr.Street}
                                            ${addr.City}, ${addr.State} ${addr.Zip}
                                            ${addr.Country}`}
                                        </Typography>
                                    ))}
                            </Box>


                            <Divider className="spacer" />
                            {address?.map(addr => {
                                if (addr.Type === 'Main Office') {
                                    return (
                                        <Box key={addr.Type}>
                                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1, pt: 4 }}>
                                                Facility Address
                                            </Typography>
                                            <Typography variant='body1' sx={{ mb: 1, whiteSpace: 'pre-line' }}>
                                                {`${addr.Attn}
                                                ${addr.Street}
                                                ${addr.City}, ${addr.State} ${addr.Zip}
                                                ${addr.Country}`}
                                            </Typography>
                                        </Box>
                                    )
                                } else {
                                    return null
                                }
                            })}
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={7} lg={7}>
                    <Card sx={{ padding: 5 }}>
                        {responseData?.is_this_metalogix_sales_order === "Yes" &&

                            <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>What company should the invoice be sent from?</Typography>
                                <Controller
                                    name="scheduleOption"
                                    control={control}
                                    defaultValue={'facilityFusion'}
                                    render={({ field }) => (
                                        <FormControl>
                                            <RadioGroup
                                                row
                                                {...field}
                                                value={selectedScheduleOption}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    field.onChange(value);
                                                    setSelectedScheduleOption(value);

                                                    if (value === 'facilityMetalogix') {
                                                        const metalogixItems = responseData?.metalogix_products || [];
                                                        const soItems = responseData?.items || [];

                                                        const soProductNumbers = soItems.map(item => item.product_number?.trim());

                                                        const allAreMetalogix = soProductNumbers.some(productNumber =>
                                                            metalogixItems.includes(productNumber)
                                                        );

                                                        if (allAreMetalogix) {
                                                            setPendingMetalogixSelect(true);
                                                            setOpenMetalogixWarningModal(true);

                                                            return;
                                                        }
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            is_this_metalogix_sales_order: 'Yes',
                                                        }));
                                                    } else {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            is_this_metalogix_sales_order: 'No',
                                                        }));
                                                    }
                                                }}
                                            >
                                                <Box className="cus-radiobtn" sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <FormControlLabel
                                                        value="facilityFusion"
                                                        control={<Radio />}
                                                        label="Invoice facility from Fusion Orthopedics"
                                                        sx={{
                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                            '& svg': { height: 20, width: 20 },
                                                        }}
                                                    />
                                                    <FormControlLabel
                                                        value="facilityMetalogix"
                                                        control={<Radio />}
                                                        label="Invoice facility from Metalogix"
                                                        sx={{
                                                            '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' },
                                                            '& svg': { height: 20, width: 20 },
                                                        }}
                                                    />
                                                </Box>
                                            </RadioGroup>
                                        </FormControl>
                                    )}
                                />
                            </Box>
                        }
                        <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Facility PO</Typography>
                            <label className='tooltip'>Add Facility PO Number
                                {isOverride ? '' : <span className='astrick-sign'>*</span>}
                                <Tooltip title="If you do not have the PO # yet, do not worry. Complete the other fields and Save Progress for now. You can add the PO # when you receive it."><Icon icon="mdi:information" fontSize={18}></Icon></Tooltip> </label>
                            {/* <CustomTextField
                                fullWidth
                                sx={{ mb: 3 }}
                                value={formData.facilityPoNumber}
                                onChange={(e) => handleChange('facilityPoNumber', e.target.value)}
                            /> */}
                            <CustomTextField
                                fullWidth
                                sx={{
                                    mb: 3,
                                    '& .MuiInputBase-root.Mui-disabled': {
                                        backgroundColor: '#f8f7fa !important',
                                    }
                                }}

                                // value={formData?.facilityPoNumber}
                                value={
                                    (isOverride || pendingFloorOverride)
                                        ? "PO cannot be provided until pricing is approved. Approval may take upto 48 hours."
                                        : formData?.facilityPoNumber
                                }
                                onChange={(e) => handleChange('facilityPoNumber', e.target.value)}
                                error={
                                    formData?.facilityPoNumber &&
                                    /[^A-Za-z0-9-]/.test(formData?.facilityPoNumber)
                                }
                                helperText={
                                    formData?.facilityPoNumber &&
                                        /[^A-Za-z0-9-]/.test(formData?.facilityPoNumber)
                                        ? "Only letters, numbers, and '-' are allowed"
                                        : ''
                                }
                                disabled={isOverride || pendingFloorOverride}
                            />
                        </Box>
                        {responseData?.my_role_id !== 11 &&
                            <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Tray Number</Typography>
                                <label className='tooltip'>Tag ALL base tray and caddy numbers present in the case : {isOverride ? '' : <span className='astrick-sign'>*</span>}
                                    <Tooltip title={
                                        <>
                                            Tag all the serial numbers that were in the case, whether you utilized them or not.
                                            Tag <b>BASE TRAYS</b> and <b>CADDIES</b>.
                                            <br /><br />
                                            <b>Pro tip:</b> Fare on the side of over tagging serial numbers rather than under tagging them.
                                            This will reduce chances of trays being pulled from you.
                                            <br />
                                            However, do not obnoxiously tag trays either as this will negatively impact your efficiency score.
                                        </>
                                    }
                                    >
                                        <Icon icon="mdi:information" fontSize={18}></Icon></Tooltip> </label>

                                <Controller
                                    name="trayNumber"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue = []) => {
                                            field.onChange(newValue);
                                            setFormData(prev => ({ ...prev, trayNumber: newValue }));
                                        };

                                        const value = field.value || [];

                                        return (
                                            <CustomAutocomplete
                                                multiple
                                                options={trayNumbers}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 4 }}
                                                getOptionLabel={(option) => option}
                                                value={value}
                                                onChange={handleChange}
                                                slotProps={{
                                                    popper: {
                                                        sx: {
                                                            zIndex: 1
                                                        }
                                                    }
                                                }}
                                                isOptionEqualToValue={(option, value) => option === value}
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label=""
                                                        error={!!errors.trayNumber}
                                                        helperText={errors.trayNumber?.message}
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                />
                            </Box>
                        }

                        <Box display="flex" flexDirection="column" sx={{ mt: responseData?.my_role_id !== 11 ? 10 : 0, }} >
                            {responseData?.my_role_id !== 11 &&
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Case Details</Typography>
                            }
                            <Grid container spacing={5}>
                                {responseData?.my_role_id !== 11 &&
                                    (
                                        <>
                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column" >
                                                    <label>Date Of Surgery {isOverride ? '' : <span className='astrick-sign'>*</span>}</label>
                                                    {/* <CustomTextField
                                            fullWidth
                                            type="date"
                                        /> */}
                                                    <DatePicker
                                                        format="MM/dd/yyyy"
                                                        placeholder="Select Date"
                                                        showOneCalendar
                                                        oneTap={true}
                                                        value={formData.dateOfSurgery}
                                                        onChange={(value) => handleChange('dateOfSurgery', value)}

                                                    // shouldDisableDate={(date) => {
                                                    //     const today = new Date();
                                                    //     today.setHours(0, 0, 0, 0);
                                                    //     return date < today;
                                                    // }}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column"  >
                                                    <label>Doctor Name {isOverride ? '' : <span className='astrick-sign'>*</span>} </label>
                                                    <Controller
                                                        name="doctor"
                                                        control={control}
                                                        render={({ field }) => {
                                                            const listboxRef = useRef(null);
                                                            const savedOptionIdRef = useRef(null);
                                                            const savedOffsetRef = useRef(0);

                                                            const handleChange = (_, newValue = null) => {
                                                                field.onChange(newValue);
                                                                setFormData(prev => ({ ...prev, doctor: newValue }));
                                                                setSearchInput(newValue ? newValue.full_name : '');
                                                            };

                                                            const fetchDoctors = async (query, pageNum = 1) => {
                                                                if (pageNum > 1) setLoadingMore(true);
                                                                else setLoadingDoctors(true);

                                                                try {
                                                                    const data = await billFacility.fetchSearchAcuityDoctor(
                                                                        responseData?.so_sales_rep_id,
                                                                        query,
                                                                        pageNum
                                                                    );

                                                                    setPhysicians(prev => {
                                                                        if (pageNum === 1) {
                                                                            return groupPhysiciansData(data?.data?.searched_doctors || []);
                                                                        } else {
                                                                            const updated = [...prev];
                                                                            const newGrouped = groupPhysiciansData(data?.data?.searched_doctors || []);

                                                                            newGrouped.forEach(group => {
                                                                                const existing = updated.find(g => g.group === group.group);
                                                                                if (existing) {
                                                                                    existing.options = [...existing.options, ...group.options];
                                                                                } else {
                                                                                    updated.push(group);
                                                                                }
                                                                            });

                                                                            return updated;
                                                                        }
                                                                    });

                                                                    setHasMore(data?.data?.hasMore ?? false);
                                                                    tryRestoreWithRetries();
                                                                } finally {
                                                                    setLoadingDoctors(false);
                                                                    setLoadingMore(false);
                                                                }
                                                            };

                                                            const getLastVisibleOptionElement = (container) => {
                                                                if (!container) return null;
                                                                const optionEls = Array.from(container.querySelectorAll('li[data-option-id]'));
                                                                if (!optionEls.length) return null;

                                                                const containerRect = container.getBoundingClientRect();
                                                                let lastVisible = null;
                                                                for (const el of optionEls) {
                                                                    const r = el.getBoundingClientRect();
                                                                    if (r.top < containerRect.bottom) lastVisible = el;
                                                                    else break;
                                                                }

                                                                return lastVisible;
                                                            };

                                                            const restoreSavedOptionPosition = () => {
                                                                const container = listboxRef.current || document.querySelector('ul[data-acuity-autocomplete="true"]');
                                                                if (!container || !savedOptionIdRef.current) return false;

                                                                const target = container.querySelector(`li[data-option-id="${savedOptionIdRef.current}"]`);
                                                                if (!target) return false;

                                                                const desiredScrollTop = Math.max(0, target.offsetTop - (savedOffsetRef.current || 0));
                                                                container.scrollTop = desiredScrollTop;

                                                                return true;
                                                            };


                                                            const tryRestoreWithRetries = () => {
                                                                let attempts = 0;
                                                                const maxAttempts = 12;

                                                                const interval = setInterval(() => {
                                                                    const ok = restoreSavedOptionPosition();
                                                                    if (ok || attempts >= maxAttempts) {
                                                                        clearInterval(interval);
                                                                        savedOptionIdRef.current = null;
                                                                        savedOffsetRef.current = 0;
                                                                    }
                                                                    attempts++;
                                                                }, 50);
                                                            };
                                                            const value = field.value || null;

                                                            return (
                                                                <CustomAutocomplete
                                                                    multiple={false}
                                                                    options={(physicians || []).flatMap(group =>
                                                                        (group.options || []).map(option => ({
                                                                            ...option,
                                                                            group: group.group
                                                                        }))
                                                                    )}
                                                                    slotProps={{
                                                                        popper: {
                                                                            sx: {
                                                                                zIndex: 1
                                                                            }
                                                                        }
                                                                    }}
                                                                    groupBy={(option) => option.group || null}
                                                                    getOptionLabel={(option) => option.full_name}
                                                                    filterSelectedOptions={false}
                                                                    sx={{ width: '100%', mb: 4 }}
                                                                    value={value}
                                                                    inputValue={searchInput}
                                                                    onChange={handleChange}
                                                                    onInputChange={(event, newInputValue, reason) => {
                                                                        if (reason === 'input') {
                                                                            setSearchInput(newInputValue);

                                                                            if (debounceRef.current) clearTimeout(debounceRef.current);

                                                                            debounceRef.current = setTimeout(() => {
                                                                                setPage(1);
                                                                                fetchDoctors(newInputValue, 1);
                                                                            }, 800);
                                                                        }
                                                                    }}
                                                                    noOptionsText={
                                                                        loadingDoctors
                                                                            ? 'Loading Doctors...'
                                                                            : !hasMore && physicians.length === 0
                                                                                ? 'No doctors found'
                                                                                : 'Type to search'
                                                                    }
                                                                    isOptionEqualToValue={(option, value) => option.id === value.id}
                                                                    renderInput={(params) => (
                                                                        <CustomTextField
                                                                            {...params}
                                                                            label=""
                                                                            error={!!errors.doctor}
                                                                            helperText={errors.doctor?.message}
                                                                            InputProps={{
                                                                                ...params.InputProps,
                                                                                endAdornment: (
                                                                                    <>
                                                                                        {loadingDoctors ? (
                                                                                            <CircularProgress color="inherit" size={20} sx={{ mr: 1 }} />
                                                                                        ) : null}
                                                                                        {params.InputProps.endAdornment}
                                                                                    </>
                                                                                ),
                                                                            }}
                                                                        />
                                                                    )}
                                                                    renderOption={(props, option) => (
                                                                        <li {...props} key={option.id} data-option-id={option.id}>
                                                                            <Box>
                                                                                <Typography variant="subtitle2" fontWeight="bold">
                                                                                    {option.full_name}
                                                                                </Typography>
                                                                                <Typography color="orange">{option.primary_soc_name}</Typography>
                                                                                <Typography variant="body2">NPI: {option.id}</Typography>
                                                                                <Typography variant="body2">{option.location}</Typography>
                                                                            </Box>
                                                                        </li>
                                                                    )}
                                                                    ListboxProps={{
                                                                        ref: listboxRef,
                                                                        'data-acuity-autocomplete': 'true',
                                                                        onScroll: async (event) => {
                                                                            const listboxNode = event.currentTarget;

                                                                            const reachedBottom =
                                                                                listboxNode.scrollTop + listboxNode.clientHeight >=
                                                                                listboxNode.scrollHeight - 5;

                                                                            if (reachedBottom && hasMore && !loadingMore) {
                                                                                const lastVisible = getLastVisibleOptionElement(listboxNode);
                                                                                if (lastVisible && lastVisible.dataset && lastVisible.dataset.optionId) {
                                                                                    savedOptionIdRef.current = lastVisible.dataset.optionId;
                                                                                    savedOffsetRef.current = lastVisible.offsetTop - listboxNode.scrollTop;
                                                                                } else {
                                                                                    savedOptionIdRef.current = null;
                                                                                    savedOffsetRef.current = 0;
                                                                                }

                                                                                const nextPage = page + 1;
                                                                                setPage(nextPage);

                                                                                await fetchDoctors(searchInput, nextPage);

                                                                                tryRestoreWithRetries();
                                                                            }
                                                                        }
                                                                    }}
                                                                    renderGroup={(params) => (
                                                                        <React.Fragment key={params.key}>
                                                                            <Typography component='li'>
                                                                                <Box sx={{ fontWeight: 'bold', px: 2, py: 1 }}>{params.group}</Box>
                                                                            </Typography>
                                                                            {params.children}
                                                                            {loadingMore && (
                                                                                <Typography component='li'>
                                                                                    <Box sx={{ px: 2, py: 1, fontStyle: 'italic', color: 'gray' }}>
                                                                                        Loading more results...
                                                                                    </Box>
                                                                                </Typography>
                                                                            )}
                                                                        </React.Fragment>
                                                                    )}
                                                                />
                                                            );
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column"  >
                                                    <label>Patient Initials and Patient Number {isOverride ? '' : <span className='astrick-sign'>*</span>}</label>
                                                    <CustomTextField
                                                        fullWidth
                                                        value={formData.patientDetails}
                                                        onChange={(e) => handleChange('patientDetails', e.target.value)}

                                                    />
                                                </Box>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column" >
                                                    <label>Surgery Type {isOverride ? '' : <span className='astrick-sign'>*</span>} </label>
                                                    <Controller
                                                        name="surgeryType"
                                                        control={control}
                                                        render={({ field }) => {
                                                            const handleChange = (_, newValue = []) => {
                                                                field.onChange(newValue);
                                                                setFormData(prev => ({ ...prev, surgeryTypes: newValue }));
                                                            };

                                                            const value = field.value || [];

                                                            return (
                                                                <CustomAutocomplete
                                                                    multiple
                                                                    options={allSurgeryTypes}
                                                                    filterSelectedOptions={false}
                                                                    sx={{ width: '100%', mb: 4 }}
                                                                    getOptionLabel={(option) => option?.name || ''}
                                                                    value={value}
                                                                    onChange={handleChange}
                                                                    slotProps={{
                                                                        popper: {
                                                                            sx: {
                                                                                zIndex: 1
                                                                            }
                                                                        }
                                                                    }}
                                                                    isOptionEqualToValue={(option, value) => option.id === value.id}
                                                                    renderInput={(params) => (
                                                                        <CustomTextField
                                                                            {...params}
                                                                            label=""
                                                                            error={!!errors.surgeryType}
                                                                            helperText={errors.surgeryType?.message}
                                                                        />
                                                                    )}
                                                                />
                                                            );
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                        </>
                                    )}
                                <Grid item xs={12} sm={12}>
                                    <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                        <label htmlFor="noteToBilling">Note (To Fusion Billing)</label>
                                        <TextareaAutosize
                                            aria-label="minimum height"
                                            id="noteToBilling"
                                            minRows={5}
                                            value={formData.noteToBilling}
                                            onChange={(e) => handleChange('noteToBilling', e.target.value)}
                                        />
                                    </Box>
                                </Grid>
                                {responseData?.my_role_id !== 11 &&
                                    <Grid item xs={12} sm={12}>
                                        <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                            <label htmlFor="noteToFacility">Note (For Facility's Reference)</label>
                                            <TextareaAutosize
                                                aria-label="minimum height"
                                                id="noteToFacility"
                                                minRows={5}
                                                value={formData.noteToFacility}
                                                onChange={(e) => handleChange('noteToFacility', e.target.value)}
                                            />
                                        </Box>
                                    </Grid>
                                }
                            </Grid>
                        </Box>

                        <Box display="flex" flexDirection="column" sx={{ mt: 5 }} >
                            <Divider className="spacer" />
                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Add Fees to Case</Typography>
                            <Grid container spacing={5}>
                                <Grid item xs={12} sm={6}>
                                    <FormGroup className='fusion_billFacility' row sx={{ mt: 3, width: '100%', alignItems: 'center' }}>
                                        <Typography variant='div' sx={{ fontSize: '16px', width: '82%' }}>Bill Facility for Shipping & Handling</Typography>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.is_bill_shipping_handling === 'Yes'}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            handleClickOpenAddItem('shipping');
                                                        } else {
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                is_bill_shipping_handling: 'No',
                                                            }));
                                                            setShippingPrice(0);
                                                        }
                                                    }}
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black', pt: 0 } }}
                                                />
                                            }
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormGroup className='fusion_billFacility' row sx={{ mt: 3, width: '100%', alignItems: 'center' }} >
                                        <Typography variant='div' sx={{ fontSize: '16px', width: '82%' }}>Bill Facility for Processing/Loaner</Typography>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.is_bill_processing === 'Yes'}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            handleClickOpenAddItem('processing');
                                                        } else {
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                is_bill_processing: 'No',
                                                            }));
                                                            setProcessingPrice(0);
                                                        }
                                                    }}
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black', pt: 0 } }}
                                                />
                                            }
                                        />
                                    </FormGroup>
                                </Grid>
                            </Grid>
                            <Divider className="spacer" />
                        </Box>

                        <Box className="billFacilityTable" sx={{ mb: 4, mt: 4 }}>
                            <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Review Your Order</Typography>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    alignItems: "center",
                                    mb: 5, flexWrap: 'wrap'
                                }}>
                                <Typography variant='div' sx={{ fontSize: '16px', px: 2, pt: 0 }}>Hide Prices</Typography>
                                <Switch
                                    className="cus_switch"
                                    checked={isSwitchOn}
                                    onChange={handleSwitchChange}
                                />
                            </Box>
                            <table className="table table-bordered">
                                <thead className="thead-dark">
                                    <tr>
                                        <th>Product</th>
                                        {!isSwitchOn && <th>Price</th>}
                                        <th>QTY</th>
                                        {!isSwitchOn && <th>Total</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(submissionType !== "LapiLock_No" &&
                                        submissionType !== "Lapilock-CodeOnly-ED" &&
                                        submissionType !== "capcode" &&
                                        submissionType !== 'PBCO' &&
                                        submissionType !== 'PBCD') ? (
                                        cartItems?.map((item, index) => {
                                            const isLapiLocked = lapilockWithCapCodes.includes(item.product_number);

                                            if (submissionType === "LapiLock_Yes" || submissionType === "Normal" || submissionType === "PBCI") {
                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>{item.product_name}</p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>
                                                                    {isItemHasOverridePriceRequest === 'Yes' &&
                                                                        item.unit_price !== item.default_unit_price && (
                                                                            <>
                                                                                <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                            </>
                                                                        )}
                                                                    ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td><strong>{item.qnt}</strong></td>
                                                        {!isSwitchOn && (
                                                            <td><strong>${parseFloat(item.total_price).toFixed(2)}</strong></td>
                                                        )}
                                                    </tr>
                                                );
                                            } else if (submissionType === 'sterile') {
                                                if (item.product_type === "Normal") {
                                                    return (
                                                        <tr key={index}>
                                                            <td>
                                                                <p>
                                                                    {item.product_name}
                                                                </p>
                                                                <span className="text-muted">{item.product_number}</span>
                                                            </td>
                                                            {!isSwitchOn && (
                                                                <td>
                                                                    <strong>
                                                                        {isItemHasOverridePriceRequest === 'Yes' &&
                                                                            item.unit_price !== item.default_unit_price && (
                                                                                <>
                                                                                    <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                                </>
                                                                            )}
                                                                        ${parseFloat(item.unit_price).toFixed(2)}
                                                                    </strong>
                                                                </td>
                                                            )}
                                                            <td><strong>{item.qnt}</strong></td>
                                                            {!isSwitchOn && (
                                                                <td><strong>${parseFloat(item.total_price).toFixed(2)}</strong></td>
                                                            )}
                                                        </tr>
                                                    );
                                                }

                                            } else if (!isLapiLocked) {
                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>{item.product_name}</p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>
                                                                    {isItemHasOverridePriceRequest === 'Yes' &&
                                                                        item.unit_price !== item.default_unit_price && (
                                                                            <>
                                                                                <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                            </>
                                                                        )}
                                                                    ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td><strong>{item.qnt}</strong></td>
                                                        {!isSwitchOn && (
                                                            <td><strong>${parseFloat(item.total_price).toFixed(2)}</strong></td>
                                                        )}
                                                    </tr>
                                                );
                                            }

                                            return null;
                                        })
                                    ) : (
                                        cartItems?.map((item, index) => {
                                            const isLapiLocked = lapilockWithCapCodes.includes(item.product_number);

                                            // const shouldShowAddOns = submissionTypeEd.includes(submissionType)
                                            const isPercuFix = percufixProducts.includes(item.product_number);
                                            const shouldShowAddOns = (submissionTypeEd.includes(submissionType) && isLapiLocked) || (submissionTypeEd.includes(submissionType) && isPercuFix);

                                            // (submissionType === "Lapilock-CodeOnly-ED" || submissionType === "capcode") &&
                                            // isLapiLocked;

                                            if (item.product_type === "Normal") {
                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>
                                                                {item.product_name}
                                                                <br />
                                                                {shouldShowAddOns && (
                                                                    <span
                                                                        dangerouslySetInnerHTML={{ __html: llImplantsAddOnsDescriptionWithQty }}
                                                                    />
                                                                )}
                                                            </p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>
                                                                    {isItemHasOverridePriceRequest === 'Yes' &&
                                                                        item.unit_price !== item.default_unit_price && (
                                                                            <>
                                                                                <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                            </>
                                                                        )}
                                                                    ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td><strong>{item.qnt}</strong></td>
                                                        {!isSwitchOn && (
                                                            <td><strong>${parseFloat(item.total_price).toFixed(2)}</strong></td>
                                                        )}
                                                    </tr>
                                                );
                                            }

                                            return null;
                                        })
                                    )}

                                </tbody>
                            </table>
                        </Box>
                        {!isSwitchOn && (
                            <Box className="billFactoryTotal" display="flex" flexDirection="column" sx={{ textAlign: 'right' }}>
                                <Typography variant="div" sx={{ fontSize: '16px', mb: 4 }}>
                                    Subtotal : <strong>${subtotal.toFixed(2)}</strong>
                                </Typography>
                                <Typography variant="div" sx={{ fontSize: '16px', mb: 4 }}>
                                    Fees : <strong>${fees.toFixed(2)}</strong>
                                </Typography>
                                <Typography className="total" variant="div" sx={{ fontSize: '16px', mb: 4 }}>
                                    Total : <strong>${grandTotal.toFixed(2)}</strong>
                                </Typography>
                            </Box>
                        )}

                        <Box className="billFactoryAction" display="flex" flexDirection="column" >
                            <Grid container spacing={5} sx={{ alignItems: 'center', my: 3 }}>
                                <Grid className="leftSide" item xs={12} sm={12} md={4} lg={4} sx={{ alignItem: 'center' }}>
                                    <Typography variant='div' sx={{ fontSize: '14px', textDecoration: 'underline' }} onClick={handleClickOpenOpenCustomerSignature}>{signatureData ? 'View Customer Signature' : 'Add Customer Signature'}</Typography>
                                </Grid>
                                <Grid className="rightSide" item xs={12} sm={12} md={8} lg={8} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'end', gap: 4 }}>
                                    {/* <Button variant="outlined" onClick={() => handleClickSaveProgress(false)}>Save Progress</Button> */}
                                    <SaveProgressButton
                                        className={isFormValid() ? 'after' : 'before'}
                                        disabled={disabledButton || saveLoading || submitLoading}
                                        onClick={() => {
                                            setSaveProgressClicked(true)

                                            // handleClickSaveProgress(false)
                                            setActionType('save')
                                            handleClickSaveProgress(false, true)
                                        }}
                                    >
                                        {saveLoading ? (
                                            <>  <CircularProgress size={20} color="inherit" /> Saving Progress</>
                                        ) : (
                                            "Save Progress"
                                        )}
                                    </SaveProgressButton>
                                    {responseData?.is_item_has_override_price_request === 'Yes' && !pendingFloorOverride && !pendingFloorOverrideRef.current && responseData?.my_role_id !== 1 && responseData?.my_role_id != 16 ? (
                                        <SubmitOrderButton
                                            className={isFormValid() ? 'after' : 'before'}
                                            disabled={!isFormValid() || disabledButton || saveLoading}
                                            onClick={() => {
                                                // setOverrideLoading(true);
                                                handleClickOpenOverriderRequest();
                                                setActionType('override');
                                                setSaveProgressClicked(false);
                                            }}
                                        >
                                            {overrideLoading ? (
                                                <>
                                                    <CircularProgress size={20} color="inherit" />
                                                    Submitting...
                                                </>
                                            ) : (
                                                'Submit Override Request'
                                            )}
                                        </SubmitOrderButton>
                                    ) : (
                                        <SubmitOrderButton
                                            className={isFormValid() ? 'after' : 'before'}
                                            disabled={!isFormValid() || disabledButton || saveLoading || submitLoading}
                                            onClick={() => {
                                                handleClickSubmit()
                                                setActionType('submit')
                                            }}
                                        >
                                            {submitLoading ? (
                                                <>
                                                    <CircularProgress size={20} color="inherit" />
                                                    Submitting
                                                </>
                                            ) : (
                                                pendingFloorOverride
                                                    ? 'Send for Floor Price Review'
                                                    : 'Submit Order'
                                            )}
                                        </SubmitOrderButton>
                                    )}

                                </Grid>
                            </Grid>
                        </Box>
                    </Card>
                </Grid>

            </Grid>


            <Dialog
                open={openAddItem}
                onClose={handleClickCloseAddItem}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8" }}>
                    <Typography variant='h6' component='span'>
                        Shipping & Processing Fee
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseAddItem}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={5} className="productInfoSec">
                        <Grid item md={12}>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>
                                {checkedOption === 'shipping'
                                    ? 'Bill Facility for Shipping & Handling'
                                    : 'Bill Facility for Processing/Loaner'}
                            </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>
                                {checkedOption === 'shipping' ? 'SH-FN-0001' : 'SH-FN-0002'}
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 7 }}>
                                    Add Price
                                </Typography>
                                <CustomTextField
                                    fullWidth
                                    value={price}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (!isNaN(Number(val))) {
                                            setPrice(val);
                                        }
                                    }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:currency-usd' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                        inputMode: 'decimal',
                                    }}
                                    inputProps={{
                                        step: '0.01',
                                        min: '0',
                                    }}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button variant='contained' color='warning' type='submit' onClick={handlePriceSave}>
                        Add
                    </Button>
                </DialogActions>
            </Dialog>


            <Dialog
                open={openCustomerSignature}
                onClose={handleClickCloseCustomerSignature}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#F8F8F8" }}>
                    <Typography variant='h6' component='span'>
                        Customer Signature
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseCustomerSignature}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={5} className="productInfoSec">
                        <Grid item md={12} >
                            <SignatureCanvas
                                ref={sigCanvas}
                                penColor='black'
                                canvasProps={{
                                    className: 'signatureCanvas',
                                    style: {
                                        width: '100%',
                                        height: '200px',
                                        border: '1px solid black',
                                        background: "#F8F8F8"
                                    }
                                }}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }}>
                    <Button variant='outlined' onClick={handleClearSignature}>Clear</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleAcceptSignature}>
                        Accept
                    </Button>
                </DialogActions>
            </Dialog>


            <LMRFeedbackModal open={openLmrFeedback} handleOpen={handleClickOpenOpenLmrFeedback} handleClose={handleClickCloseLmrFeedback} product={lmrProduct}

                // onSubmitFeedback={() => {
                //     setOpenLmrFeedback(false)
                //     if (pendingSaveProgress) {
                //         handleSaveProgress()
                //         setPendingSaveProgress(false)
                //     }
                // }}
                onSubmitFeedback={handleFeedbackSubmit}
            />



            <Dialog
                open={openMetalogixWarningModal}
                onClose={handleCloseWarningModal}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Alert: Fusion Products Detected

                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCloseWarningModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>

                    <Typography>
                        Only the Metalogix items in this case can be invoiced from Metalogix. We detected that this Case contains Fusion products also. Note, the accounting team will create two invoices for this case. Invoice 1 will be from the Metalogix with the Metalogix items. Invoice 2 will be from Fusion containing the remaining items. No further action necessary from you at this time.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button type='submit' variant='contained' color='warning' onClick={handleUnderstandClick}>
                        I Understand
                    </Button>
                </DialogActions>
            </Dialog>


            <Dialog
                open={openOverrideWarningModal}
                onClose={handleClickCloseOverriderRequest}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Pricing Override Request
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseOverriderRequest}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>

                    <Typography>
                        This Case will remain in your Saved Cases while Fusion’s Pricing Team reviews your pricing override request.
                        <br />
                        <br />
                        If the request is approved, you will receive a notification email and the Case will remain in your Saved Cases. You can then provide the PO number and submit it.
                        <br />
                        <br />
                        If the request is denied, the Case will remain in your Saved Cases and you will receive an email explaining why it was denied. After making the required updates, you can resubmit the request.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    {/* {responseData?.is_so_items_has_LMR_implant === 1 ? ('') : (
                    )} */}
                    <Button variant='contained' color='warning' onClick={() => {
                        handleClickCloseOverriderRequest()
                        if (pendingFloorOverride || pendingFloorOverrideRef.current) {
                            handleSubmitOrder(lmrFeedback)
                        } else {
                            handleClickSaveProgress(true)
                        }
                    }}>
                        I Understand
                    </Button>

                </DialogActions>
            </Dialog>


            <Dialog
                open={openTopLockWarningModal}
                onClose={handleClickCloseTopLockWarningModal}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Alert: TopLock Products Detected
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleClickCloseTopLockWarningModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        {toplockSkus} ships in units of 12 pieces and cannot be restocked individually. You may place a separate inventory order if your stock is depleted.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button variant='contained' color='warning' onClick={handleToplockConfirm}>
                        I Understand
                    </Button>
                </DialogActions>
            </Dialog>



            {/* floor module */}
            <Dialog
                open={openFloorPriceModal}
                onClose={() => { }}
                aria-labelledby='floor-price-dialog-title'
                BackdropProps={{ style: { backgroundColor: 'rgba(255,255,255,0.85)' } }}
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'hidden',
                        minWidth: { xs: '95vw', sm: '720px' },
                        maxWidth: { xs: '95vw', sm: '820px' },
                        maxHeight: { xs: '85vh', sm: '92vh' },
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                {(() => {
                    const caseSummary = floorPriceItems[0]?.case_summary || {}
                    const fullCommissionFloor = parseFloat(caseSummary.full_commission_floor || 0)

                    const floorItemNumbers = new Set(floorPriceItems.map(i => i.product_number))

                    const nonFloorTotal = (responseData?.items || [])
                        .filter(i => !floorItemNumbers.has(i.product_number))
                        .reduce((sum, i) => sum + parseFloat(i.total_price || 0), 0)

                    const floorItemsTotal = floorPriceItems.reduce((sum, item) => {
                        const editedPrice = parseFloat(editedFloorPrices[item.product_number] ?? item.unit_price) || 0

                        return sum + editedPrice * parseFloat(item.quantity || 1)
                    }, 0)

                    const currentTotal = nonFloorTotal + floorItemsTotal
                    const totalDiff = currentTotal - fullCommissionFloor
                    const isTotalMet = currentTotal >= fullCommissionFloor
                    const diffPrefix = totalDiff >= 0 ? '+' : '-'
                    const diffDisplay = `${diffPrefix}$${Math.abs(totalDiff).toFixed(2)}`

                    return (
                        <>
                            <DialogTitle id='floor-price-dialog-title' sx={{ p: 4, background: '#EA5455', borderRadius: '12px 12px 0 0' }}>
                                <Box display="flex" alignItems="center" gap={2}>
                                    <Icon icon="mdi:alert-circle" fontSize={22} color="white" />
                                    <Typography variant='h6' component='span' color='white' fontWeight={600}>
                                        Floor Price Alert
                                    </Typography>
                                </Box>
                            </DialogTitle>

                            <DialogContent sx={{ pt: 1.5, pb: 1.5, px: 2.5, display: 'flex', flexDirection: 'column', overflow: 'auto', flex: 1 }}>
                                {isTotalMet ? (
                                    <Box sx={{ mb: 3, p: 3, backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', flexShrink: 0 }}>
                                        <Typography variant='body2' sx={{ mb: 1, fontWeight: 600, color: '#166534' }}>
                                            <Icon icon="mdi:check-circle-outline" fontSize={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                            Floor Price Met
                                        </Typography>
                                        <Typography variant='caption' sx={{ color: '#166534', display: 'block' }}>
                                            The case total meets the required Floor Price. You can proceed with the case.
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Box sx={{ mb: 1.5, p: '8px 12px', backgroundColor: '#fff8f0', border: '1px solid #ffc107', borderRadius: '8px', flexShrink: 0 }}>
                                        <Typography variant='body2' sx={{ mb: 1, fontWeight: 600, color: '#856404' }}>
                                            <Icon icon="mdi:alert-circle-outline" fontSize={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                            Floor Price Not Met
                                        </Typography>
                                        <Typography variant='caption' sx={{ color: '#856404', display: 'block' }}>
                                            Your Total for this case does not meet the Required Floor total. Raise Your Price(s) below to meet the Required Floor and avoid commission deductions.
                                        </Typography>
                                    </Box>
                                )}

                                {/* Scrollable line items */}
                                <Box className='floor-items-scroll' sx={{ overflowY: 'scroll', minHeight: 0, maxHeight: { xs: '35vh', sm: '40vh', md: '380px' }, '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-track': { background: '#f1f1f1', borderRadius: '3px' }, '&::-webkit-scrollbar-thumb': { background: '#ccc', borderRadius: '3px' }, '&::-webkit-scrollbar-thumb:hover': { background: '#aaa' } }}>
                                    <table className="fpm-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0', tableLayout: 'fixed' }}>
                                        <colgroup>
                                            <col style={{ width: '35%' }} />
                                            <col style={{ width: '18%' }} />
                                            <col style={{ width: '22%' }} />
                                            <col style={{ width: '15%' }} />
                                        </colgroup>
                                        <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                            <tr style={{ backgroundColor: '#f5f5f5' }}>
                                                <th style={{ padding: '4px 6px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontSize: '9px', fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                    <Tooltip title="Individual items can be priced below the floor as long as Your Total price meets the Required Floor total." placement="top" arrow>
                                                        <span style={{ cursor: 'help', borderBottom: '1px dashed #999' }}>Product</span>
                                                    </Tooltip>
                                                </th>
                                                <th style={{ padding: '4px 6px', textAlign: 'right', borderBottom: '2px solid #e0e0e0', fontSize: '9px', fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.3px', textAlign: 'left' }}>Floor Price</th>
                                                <th style={{ padding: '4px 6px', textAlign: 'right', borderBottom: '2px solid #e0e0e0', fontSize: '9px', fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.3px', textAlign: 'left' }}>Your Price</th>
                                                <th style={{ padding: '4px 6px', textAlign: 'right', borderBottom: '2px solid #e0e0e0', fontSize: '9px', fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.3px', whiteSpace: 'nowrap' }}>Item Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {floorPriceItems.map((item, index) => {
                                                const editedPrice = parseFloat(editedFloorPrices[item.product_number] ?? item.unit_price) || 0
                                                const qty = parseFloat(item.quantity || 1)
                                                const lineTotal = editedPrice * qty
                                                const isBelowFloor = editedPrice < parseFloat(item.full_commission_price)

                                                return (
                                                    <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa' }}>
                                                        <td style={{ padding: '3px 6px', borderBottom: '1px solid #eee', maxWidth: 0, overflow: 'hidden' }}>
                                                            <Typography variant='body2' fontWeight={600} sx={{ fontSize: '8px', whiteSpace: 'normal', lineHeight: 1.2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.product_name}</Typography>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                <Typography variant='caption' sx={{ color: '#888', fontSize: '8px', whiteSpace: 'nowrap' }}>{item.product_number}</Typography>
                                                                {isBelowFloor && (
                                                                    <Tooltip title="Individual items can be priced below the floor as long as Your Total price meets the Required Floor total." placement="top" arrow>
                                                                        <Box component='span' sx={{
                                                                            display: 'inline-flex', alignItems: 'center',
                                                                            px: 0.5, py: 0, borderRadius: '3px',
                                                                            backgroundColor: '#fef2f2', border: '1px solid #fca5a5',
                                                                            fontSize: '8px', fontWeight: 700, color: '#dc2626',
                                                                            whiteSpace: 'nowrap', lineHeight: '14px', cursor: 'help'
                                                                        }}>
                                                                            ↓ Below Floor
                                                                        </Box>
                                                                    </Tooltip>
                                                                )}
                                                            </Box>
                                                        </td>
                                                        <td style={{ padding: '3px 6px', textAlign: 'left', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><Typography variant='body2' sx={{ fontSize: '10px', fontWeight: 500 }}>${parseFloat(item.full_commission_price).toFixed(2)}</Typography><Typography variant='caption' sx={{ color: '#999', fontSize: '9px' }}>ea</Typography></Box>
                                                        </td>
                                                        <td style={{ padding: '3px 6px', textAlign: 'left', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                                                                <Typography variant='body2' sx={{ fontSize: '10px', color: '#333' }}>$</Typography>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={editedFloorPrices[item.product_number] ?? item.unit_price}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value
                                                                        setEditedFloorPrices(prev => ({ ...prev, [item.product_number]: val }))
                                                                    }}
                                                                    style={{
                                                                        width: '55px',
                                                                        textAlign: 'right',
                                                                        border: '1px solid #ccc',
                                                                        borderRadius: '4px',
                                                                        padding: '2px 3px',
                                                                        fontSize: '10px',
                                                                        fontWeight: 500,
                                                                        outline: 'none',
                                                                        appearance: 'textfield',
                                                                        MozAppearance: 'textfield',
                                                                        WebkitAppearance: 'none',
                                                                    }}
                                                                />
                                                                <Typography variant='caption' sx={{ color: '#999', fontSize: '9px' }}>ea × {qty}</Typography>
                                                            </Box>
                                                        </td>
                                                        <td style={{ padding: '3px 6px', textAlign: 'right', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}>
                                                            <Typography variant='body2' sx={{ fontSize: '10px', fontWeight: 500 }}>${lineTotal.toFixed(2)}</Typography>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </Box>

                                {/* Static case total — always visible */}
                                <table style={{ width: '100%', borderCollapse: 'collapse', flexShrink: 0, tableLayout: 'fixed' }}>
                                    <colgroup>
                                        <col style={{ width: '35%' }} />
                                        <col style={{ width: '18%' }} />
                                        <col style={{ width: '22%' }} />
                                        <col style={{ width: '15%' }} />
                                    </colgroup>
                                    <tfoot>
                                        <tr style={{ backgroundColor: isTotalMet ? '#f0fdf4' : '#fff5f5', borderTop: '2px solid #e0e0e0' }}>
                                            <td style={{ padding: '5px 6px' }}>
                                                <Typography variant='body2' fontWeight={700} sx={{ fontSize: '11px' }}>Case Totals</Typography>
                                            </td>
                                            <td style={{ padding: '5px 6px', textAlign: 'right' }}>
                                                <Typography variant='body2' fontWeight={700} sx={{ fontSize: '11px' }}>${fullCommissionFloor.toFixed(2)}</Typography>
                                                <Typography variant='caption' sx={{ color: '#999', fontSize: '9px', display: 'block' }}>Required Floor</Typography>
                                            </td>
                                            <td colSpan={1} style={{ padding: '5px 6px', textAlign: 'right' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                                                    {isTotalMet && <Icon icon="mdi:check-circle" fontSize={12} color="#4caf50" />}
                                                    <Typography variant='body2' fontWeight={700} sx={{ fontSize: '11px', color: isTotalMet ? '#4caf50' : '#EA5455' }}>{diffDisplay}</Typography>
                                                </Box>
                                                <Tooltip title="The difference between Your Total and the Required Floor. A negative value means you are below the floor and may be subject to a commission deduction." placement="top" arrow>
                                                    <Typography variant='caption' sx={{ color: '#999', fontSize: '9px', display: 'block', cursor: 'help', borderBottom: '1px dashed #ccc', width: 'fit-content', marginLeft: 'auto' }}>Difference</Typography>
                                                </Tooltip>
                                            </td>
                                            <td style={{ padding: '5px 6px', textAlign: 'right' }}>
                                                <Typography variant='body2' fontWeight={700} sx={{ fontSize: '11px', color: isTotalMet ? '#4caf50' : '#EA5455' }}>${currentTotal.toFixed(2)}</Typography>
                                                <Typography variant='caption' sx={{ color: '#999', fontSize: '9px', display: 'block' }}>Your Total</Typography>
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>


                                {/* Commission range slider */}
                                {(() => {
                                    const noCommissionFloor = floorPriceItems.reduce((sum, item) => {
                                        const qty = parseFloat(item.quantity || 1)

                                        return sum + parseFloat(item.no_commission_price || 0) * qty
                                    }, 0)
                                    const range = fullCommissionFloor - noCommissionFloor
                                    const pct = range > 0 ? Math.min(100, Math.max(0, ((currentTotal - noCommissionFloor) / range) * 100)) : 0
                                    const isAtFull = currentTotal >= fullCommissionFloor
                                    const isAtNone = currentTotal <= noCommissionFloor
                                    const deductionPct = Math.round(100 - pct)
                                    const deductionLabel = isAtFull ? 'No deduction' : isAtNone ? '100% deduction' : `~${deductionPct}% deduction`
                                    const clampedPct = Math.min(85, Math.max(15, pct))

                                    return (
                                        <Box sx={{ px: 1, pb: 1, pt: 0.5, flexShrink: 0, overflow: 'visible' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 3 }}>
                                                <Typography sx={{ fontSize: 11, fontWeight: 600, color: '#555' }}>Commission Impact</Typography>
                                                <Tooltip title="The deduction % applies to your commission rate — not a % of the case total." placement="top" arrow>
                                                    <Box component='span' sx={{ fontSize: 10, color: '#999', borderBottom: '1px dashed #ccc', cursor: 'help' }}>what does this mean?</Box>
                                                </Tooltip>
                                            </Box>
                                            <Box sx={{ position: 'relative', mb: 1 }}>
                                                {/* Bubble */}
                                                <Box sx={{ position: 'absolute', bottom: '16px', left: `${clampedPct}%`, transform: 'translateX(-50%)', zIndex: 2, pointerEvents: 'none', transition: 'left 0.2s ease' }}>
                                                    <Box sx={{
                                                        backgroundColor: '#f5a623', color: '#fff', borderRadius: '4px', px: 0.8, py: '1px', whiteSpace: 'nowrap', fontSize: 10, fontWeight: 700, boxShadow: '0 1px 4px rgba(0,0,0,0.2)', position: 'relative',
                                                        '&::after': { content: '""', position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', borderWidth: '3px', borderStyle: 'solid', borderColor: '#f5a623 transparent transparent transparent' }
                                                    }}>
                                                        ${currentTotal.toFixed(2)} ({deductionLabel})
                                                    </Box>
                                                </Box>
                                                {/* Track */}
                                                <Box sx={{ height: '7px', borderRadius: '4px', backgroundColor: '#f5a623', position: 'relative', mx: '8px' }}>
                                                    <Box sx={{ position: 'absolute', top: '50%', left: `${clampedPct}%`, transform: 'translate(-50%, -50%)', width: '13px', height: '13px', borderRadius: '50%', backgroundColor: '#fff', border: '2px solid #f5a623', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', zIndex: 1, transition: 'left 0.2s ease' }} />
                                                </Box>
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography sx={{ fontSize: 10, color: '#EA5455', fontWeight: 600 }}>No Payout — Below ${noCommissionFloor.toFixed(2)}</Typography>
                                                <Typography sx={{ fontSize: 10, color: '#4caf50', fontWeight: 600 }}>Full Payout — Above ${fullCommissionFloor.toFixed(2)}</Typography>
                                            </Box>
                                        </Box>
                                    )
                                })()}

                                {!isTotalMet && (
                                    <Box sx={{ mt: 4, p: 3, backgroundColor: '#fff8f0', border: '1px solid #ffc107', borderRadius: '8px' }}>
                                        <Typography variant='body2' sx={{ mb: 2, fontWeight: 600, color: '#c0392b' }}>
                                            <Icon icon="mdi:alert-circle-outline" fontSize={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                            Reason for a Floor Override Request <span style={{ color: '#856404' }}>*</span>
                                        </Typography>

                                        <CustomTextField
                                            fullWidth
                                            multiline
                                            rows={3}
                                            placeholder='If an override request is still necessary, explain why here. Approval does not guarantee that your Commission Deduction will be waived.'
                                            value={floorOverrideReason}
                                            onChange={(e) => {
                                                setFloorOverrideReason(e.target.value)
                                                if (floorOverrideReasonError) setFloorOverrideReasonError(false)
                                            }}
                                            error={floorOverrideReasonError}
                                            helperText={floorOverrideReasonError ? 'Please provide a reason for the override request.' : ''}
                                        />
                                    </Box>
                                )}
                            </DialogContent>

                            <DialogActions sx={{ borderTop: '1px solid rgba(0,0,0,0.08)', pt: 1.5, pb: 1.5, px: 2.5, justifyContent: 'space-between', display: 'flex' }}>
                                <Button variant='outlined' size='small' sx={{ color: '#888', borderColor: '#ddd', fontSize: 12 }} onClick={() => { setOpenFloorPriceModal(false); handleBackRoute(); }}><Icon icon='mdi:arrow-left' fontSize={16} style={{ marginRight: 4 }} />Back</Button>
                                {isTotalMet ? (
                                    <Button
                                        variant='contained'
                                        sx={{ backgroundColor: '#4caf50', color: '#fff', '&:hover': { backgroundColor: '#43a047' } }}
                                        onClick={() => {
                                            setResponseData(prev => {
                                                if (!prev) return prev

                                                const updatedItems = (prev.items || []).map(item => {
                                                    const editedPrice = editedFloorPrices[item.product_number]
                                                    if (editedPrice !== undefined) {
                                                        const newUnitPrice = parseFloat(editedPrice) || parseFloat(item.unit_price)
                                                        const qty = parseFloat(item.qnt) || 1

                                                        return { ...item, unit_price: newUnitPrice, total_price: (newUnitPrice * qty).toFixed(2) }
                                                    }

                                                    return item
                                                })

                                                return { ...prev, items: updatedItems, floor_price_items: [] }
                                            })
                                            setOpenFloorPriceModal(false)
                                            setFloorOverrideReason('')
                                            setFloorOverrideReasonError(false)

                                            //the submit button will show
                                            // "Submit Override Request" naturally if is_item_has_override_price_request === 'Yes'
                                        }}
                                    >
                                        <Icon icon="mdi:check-circle" fontSize={18} style={{ marginRight: 6 }} />
                                        Proceed with Case
                                    </Button>
                                ) : (
                                    <Button
                                        variant='contained'
                                        sx={{ backgroundColor: '#EA5455', color: '#fff', '&:hover': { backgroundColor: '#d32f2f' } }}
                                        onClick={handleFloorOverrideConfirm}
                                    >
                                        Review Override Request →
                                    </Button>
                                )}
                            </DialogActions>
                        </>
                    )
                })()}
            </Dialog>
        </div >
    )
}

export default billFacilityConfirm
