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

    const [signatureData, setSignatureData] = useState('');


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
            sigCanvas.current.clear(); // make sure it's blank when closing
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


    useEffect(() => {
        const isLoading = billFacility.loading
        setLoading(isLoading)
    }, [billFacility.loading, setLoading])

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

    const handleSwitchChange = (event) => {
        setIsSwitchOn(event.target.checked);
    };


    useEffect(() => {
        if (cartItems && cartItems.length > 0) {
            const lmrItem = cartItems.find(item =>
                item.product_name && item.product_name.toUpperCase().includes("LMR")
            );
            if (lmrItem) {
                setLmrProduct(lmrItem);
            }
        }
    }, [cartItems]);





    const handleBackRoute = () => {
        if (from) {
            route.push(from) // go back to where it came from
        } else {
            route.push('/sales/bill-facility/') // fallback
        }
    }


    const handleClearSignature = () => {
        if (sigCanvas.current) {
            sigCanvas.current.clear(); // clear the canvas
        }
        setSignatureData(null); // reset state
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
            const lmrItem = cartItems.find(item =>
                item.product_name?.toUpperCase().includes("LMR")
            )
            if (lmrItem) {
                setLmrProduct(lmrItem)
                // setActionType('save')
                setOpenLmrFeedback(true)
                // setPendingOverride(true)
                return
            }
        }
        handleSaveProgress(lmrFeedback, override, isSaveProgress)
    }

    const handleFeedbackSubmit = (feedback, override = false, isSaveProgress = false) => {
        setLmrFeedback(feedback)
        setOpenLmrFeedback(false)

        if (actionType === 'save') {
            handleSaveProgress(feedback, override, true)
        } else if (actionType === 'submit') {
            handleSaveProgress(feedback, override, false)
        }

        setActionType(null)
        setPendingOverride(false);
    }


    const handleClickSubmit = () => {
        if (responseData.is_so_items_has_LMR_implant === 1) {
            const lmrItem = cartItems.find(item =>
                item.product_name?.toUpperCase().includes("LMR")
            )
            if (lmrItem) {
                setLmrProduct(lmrItem)
                setActionType('submit')
                setOpenLmrFeedback(true)
                return
            }
        }

        handleSubmitOrder(lmrFeedback)
    }

    const handleSaveProgress = async (feedback = {}, override = false, isSaveProgress = false) => {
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
            btn_type: isSaveProgress ? 'Save-Progress' : 'Submit-Override-Request',
            surgeryTypes: formData?.surgeryTypes

        })

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            await billFacility.fetchBillFacilities()
            localStorage.setItem('addedProducts', JSON.stringify([]))
            sessionStorage.removeItem('billFacilityData');
            updateCartCounts()
            localStorage.removeItem("selectedFacility");
            if (res?.data?.is_restock_needed === 1) {
                const stockRes = await inventory.fetchRestockRequestInventoryDetails(res?.data?.sales_order_id, cartItems, responseData?.so_sales_rep_username, responseData?.so_sales_rep_id)
                if (stockRes?.messageCode === 200 && stockRes?.messageType === 'success') {
                    sessionStorage.setItem('restockRequestInventory', JSON.stringify(stockRes))
                    route.push('/inventory/restockRequestInventoryConfirmation/')
                }
            } else {
                if (formData?.is_item_has_override_price_request === 'Yes' && !isSaveProgress) {
                    route.push('/sales/orders-with-po/')
                } else {
                    route.push('/sales/orders-without-po/')
                }
            }

        }
    }

    const handleSubmitOrder = async (feedback = {}) => {
        const res = await billFacility.createOrderInBillFacilityConfirm({
            customer_number: responseData?.customer_number,
            submission_type: 'Normal',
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
            surgeryTypes: formData?.surgeryTypes

            // btn_type: 'Save-Progress'
        })

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            await billFacility.fetchBillFacilities()
            localStorage.setItem('addedProducts', JSON.stringify([]))
            sessionStorage.removeItem('billFacilityData');
            localStorage.removeItem("selectedFacility");
            updateCartCounts()
            if (res?.data?.is_restock_needed === 1) {
                const stockRes = await inventory.fetchRestockRequestInventoryDetails(res?.data?.sales_order_id, cartItems, responseData?.so_sales_rep_username, responseData?.so_sales_rep_id)
                if (stockRes?.messageCode === 200 && stockRes?.messageType === 'success') {
                    sessionStorage.setItem('restockRequestInventory', JSON.stringify(stockRes))
                    route.push('/inventory/restockRequestInventoryConfirmation/')
                }
            } else {
                route.push('/sales/orders-with-po')
            }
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



    const isFormValid = () => {
        const po = formData.facilityPoNumber || '';
        const skipPoValidation = responseData?.is_item_has_override_price_request;

        if (responseData?.my_role_id === 11) {
            // return isValidPoNumber(po);
            return skipPoValidation ? true : isValidPoNumber(po);
        }

        return (
            // isValidPoNumber(po) &&
            (skipPoValidation ? true : isValidPoNumber(po)) &&
            formData.trayNumber.length > 0 &&
            formData.dateOfSurgery !== null &&
            formData.doctor !== null &&
            formData.patientDetails.trim() !== '' &&
            formData.surgeryTypes.length > 0
            // signatureData
        );
    };

    useEffect(() => {
        if (responseData) {
            const isMetalogix = responseData?.is_this_metalogix_sales_order === "Yes";
            setSelectedScheduleOption(isMetalogix ? "facilityMetalogix" : "facilityFusion");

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

                                {/* <Controller
                                    name="scheduleOption"
                                    control={control}
                                    defaultValue="facilityFusion"
                                    render={({ field }) => (
                                        <FormControl>
                                            <RadioGroup
                                                row
                                                {...field}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    field.onChange(value);
                                                    setSelectedScheduleOption(value);

                                                    if (value === 'facilityMetalogix') {
                                                        const metalogixItems = responseData?.metalogix_products || [];
                                                        const soItems = responseData?.items || [];

                                                        const soProductNumbers = soItems.map(item => item.product_number?.trim());

                                                        const allAreMetalogix = soProductNumbers.every(productNumber =>
                                                            metalogixItems.includes(productNumber)
                                                        );

                                                        if (!allAreMetalogix) {
                                                            setOpenMetalogixWarningModal(true);
                                                        }
                                                    } else {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            is_this_metalogix_sales_order: 'No'
                                                        }));
                                                    }
                                                }}

                                            >
                                                <Box
                                                    className="cus-radiobtn"
                                                    sx={{ display: 'flex', flexDirection: 'column' }}
                                                >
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
                                /> */}
                                <Controller
                                    name="scheduleOption"
                                    control={control}
                                    defaultValue={
                                        responseData?.is_this_metalogix_sales_order === "Yes"
                                            ? "facilityMetalogix"
                                            : "facilityFusion"
                                    }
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
                                                        const allAreMetalogix = soProductNumbers.every(productNumber =>
                                                            metalogixItems.includes(productNumber)
                                                        );

                                                        if (!allAreMetalogix) {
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
                                    isOverride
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
                                disabled={isOverride}
                            />
                        </Box>
                        {responseData?.my_role_id !== 11 &&
                            <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 2 }}>Tray Number</Typography>
                                <label className='tooltip'>Tag ALL base tray and caddy numbers present in the case : <span className='astrick-sign'>*</span>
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
                                                <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                                    <label>Date Of Surgery <span className='astrick-sign'>*</span> </label>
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
                                                <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                                    <label>Doctor Name<span className='astrick-sign'>*</span> </label>
                                                    {/* <CustomTextField
                                            fullWidth
                                        /> */}
                                                    {/* <Controller
                                            name="doctor"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = []) => {
                                                    field.onChange(newValue);
                                                    setFormData(prev => ({ ...prev, doctor: newValue }));
                                                };

                                                const value = field.value || [];

                                                return (
                                                    // <CustomAutocomplete
                                                    //     multiple
                                                    //     options={physicians.flatMap(group => group.options.map(option => ({
                                                    //         ...option,
                                                    //         group: group.group
                                                    //     })))}
                                                    //     groupBy={(option) => option.group}
                                                    //     getOptionLabel={(option) => option.full_name}
                                                    //     filterSelectedOptions={false}
                                                    //     sx={{ width: '100%', mb: 4 }}
                                                    //     value={value}
                                                    //     onChange={handleChange}
                                                    //     isOptionEqualToValue={(option, value) => option.npi === value.npi}
                                                    //     renderInput={(params) => (
                                                    //         <CustomTextField
                                                    //             {...params}
                                                    //             label=""
                                                    //             error={!!errors.doctor}
                                                    //             helperText={errors.doctor?.message}
                                                    //         />
                                                    //     )}
                                                    //     renderOption={(props, option) => (
                                                    //         <li {...props}>
                                                    //             <Box>
                                                    //                 <Typography variant="subtitle2" fontWeight="bold">{option.full_name}</Typography>
                                                    //                 <Typography color="orange">{option.primary_soc_name}</Typography>
                                                    //                 <Typography variant="body2">{option.location}</Typography>
                                                    //             </Box>
                                                    //         </li>
                                                    //     )}
                                                    // />
                                                    <CustomAutocomplete
                                                        multiple
                                                        options={physicians.flatMap(group => group.options.map(option => ({
                                                            ...option,
                                                            group: group.group
                                                        })))}
                                                        groupBy={(option) => option.group}
                                                        getOptionLabel={(option) => option.full_name}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        value={value}
                                                        onChange={handleChange}
                                                        onInputChange={(event, inputValue, reason) => {
                                                            if (reason === 'input') {
                                                                billFacility.fetchSearchAcuityDoctor(responseData?.so_sales_rep_id, inputValue);
                                                            }
                                                        }}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label=""
                                                                error={!!errors.doctor}
                                                                helperText={errors.doctor?.message}
                                                            />
                                                        )}
                                                        renderOption={(props, option) => (
                                                            <li {...props}>
                                                                <Box>
                                                                    <Typography variant="subtitle2" fontWeight="bold">{option.full_name}</Typography>
                                                                    <Typography color="orange">{option.primary_soc_name}</Typography>
                                                                    <Typography variant="body2">{option.id}</Typography>
                                                                    <Typography variant="body2">{option.location}</Typography>
                                                                </Box>
                                                            </li>
                                                        )}
                                                    />

                                                );
                                            }}
                                        /> */}
                                                    {/* <Controller
                                            name="doctor"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = []) => {
                                                    field.onChange(newValue);
                                                    setFormData(prev => ({ ...prev, doctor: newValue }));
                                                };

                                                const value = field.value || [];

                                                return (
                                                    <CustomAutocomplete
                                                        multiple={false}
                                                        options={(physicians || []).flatMap(group =>
                                                            (group.options || []).map(option => ({
                                                                ...option,
                                                                group: group.group
                                                            }))
                                                        )}
                                                        groupBy={(option) => option.group}
                                                        getOptionLabel={(option) => option.full_name}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        value={value}
                                                        onChange={handleChange}
                                                        inputValue={searchInput}
                                                        onInputChange={handleSearchInputChange}
                                                        noOptionsText={searchInput.length > 0 ? 'Loading Doctors' : 'No options'}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label=""
                                                                error={!!errors.doctor}
                                                                helperText={errors.doctor?.message}
                                                            />
                                                        )}
                                                        renderOption={(props, option) => (
                                                            <li {...props} key={option.id}>
                                                                <Box>
                                                                    <Typography variant="subtitle2" fontWeight="bold">{option.full_name}</Typography>
                                                                    <Typography color="orange">{option.primary_soc_name}</Typography>
                                                                    <Typography variant="body2">NPI:{option.id}</Typography>
                                                                    <Typography variant="body2">{option.location}</Typography>
                                                                </Box>
                                                            </li>
                                                        )}
                                                    />
                                                );
                                            }}
                                        /> */}
                                                    {/* <Controller
                                            name="doctor"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                    setFormData(prev => ({ ...prev, doctor: newValue }));
                                                };

                                                const value = field.value || null;

                                                return (
                                                    <CustomAutocomplete
                                                        multiple={false} // Ensure only one selection
                                                        options={(physicians || []).flatMap(group =>
                                                            (group.options || []).map(option => ({
                                                                ...option,
                                                                group: group.group
                                                            }))
                                                        )}
                                                        groupBy={(option) => option.group}
                                                        getOptionLabel={(option) => option.full_name}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        value={value}
                                                        onChange={handleChange}
                                                        // inputValue={searchInput} // Controlled input value
                                                        onInputChange={(event, newInputValue, reason) => {
                                                            // Allow input to change only if the reason is "input"
                                                            if (reason === 'input') {
                                                                setSearchInput(newInputValue); // Update the input value
                                                                if (debounceRef.current) {
                                                                    clearTimeout(debounceRef.current);
                                                                }
                                                                debounceRef.current = setTimeout(async () => {
                                                                    const data = await billFacility.fetchSearchAcuityDoctor(responseData?.so_sales_rep_id, newInputValue);
                                                                    if (data?.data?.searched_doctors) {
                                                                        const grouped = groupPhysiciansData(data.data.searched_doctors);
                                                                        setPhysicians(grouped);
                                                                    }
                                                                }, 500);
                                                            }
                                                        }}
                                                        noOptionsText={searchInput.length > 0 ? 'Loading Doctors' : 'No options'}
                                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                                        renderInput={(params) => (
                                                            <CustomTextField
                                                                {...params}
                                                                label=""
                                                                error={!!errors.doctor}
                                                                helperText={errors.doctor?.message}
                                                            />
                                                        )}
                                                        renderOption={(props, option) => (
                                                            <li {...props} key={option.id}>
                                                                <Box>
                                                                    <Typography variant="subtitle2" fontWeight="bold">{option.full_name}</Typography>
                                                                    <Typography color="orange">{option.primary_soc_name}</Typography>
                                                                    <Typography variant="body2">NPI: {option.id}</Typography>
                                                                    <Typography variant="body2">{option.location}</Typography>
                                                                </Box>
                                                            </li>
                                                        )}
                                                    />
                                                );
                                            }}
                                        /> */}

                                                    {/* 
                                        <Controller
                                            name="doctor"
                                            control={control}

                                            render={({ field }) => {
                                                const listboxRef = useRef(null);
                                                const savedOptionIdRef = useRef(null);
                                                const savedOffsetRef = useRef(0);

                                                useEffect(() => {
                                                    if (!mounted.current) {
                                                        mounted.current = true;
                                                    } else if (scrollPosition && listboxRef.current) {
                                                        listboxRef.current.scrollTop =
                                                            scrollPosition - listboxRef.current.offsetHeight;
                                                    }
                                                }, [physicians]);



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
                                                        ); */}

                                                    {/* if (pageNum === 1) {
                                            //     setPhysicians(groupPhysiciansData(data?.data?.searched_doctors || []));
                                            // } else {
                                            //     setPhysicians(prev => {
                                            //         const newGrouped = groupPhysiciansData(data?.data?.searched_doctors || []);
                                            //         return mergeGroups(prev, newGrouped);
                                            //     });
                                            // }
                                            // setPhysicians(prev => {
                                            //     if (pageNum === 1) {
                                            // fresh search reset
                                            //     return groupPhysiciansData(data?.data?.searched_doctors || []);
                                            // } else {
                                            // append without resetting scroll
                                            //                 const updated = [...prev];
                                            //                 const newGrouped = groupPhysiciansData(data?.data?.searched_doctors || []);

                                            //                 newGrouped.forEach(group => {
                                            //                     const existing = updated.find(g => g.group === group.group);
                                            //                     if (existing) {
                                            //                         existing.options = [...existing.options, ...group.options];
                                            //                     } else {
                                            //                         updated.push(group);
                                            //                     }
                                            //                 });

                                            //                 return updated;
                                            //             }
                                            //         });



                                            //         setHasMore(data?.data?.hasMore ?? false);
                                            //     } finally {
                                            //         setLoadingDoctors(false);
                                            //         setLoadingMore(false);
                                            //     }
                                            // };


                                            // const value = field.value || null;

                                            // return (
                                            //     <CustomAutocomplete
                                            //         multiple={false}
                                            //         options={(physicians || []).flatMap(group =>
                                            //             (group.options || []).map(option => ({
                                            //                 ...option,
                                            //                 group: group.group
                                            //             }))
                                            //         )}
                                            //         groupBy={(option) => option.group || null}
                                            //         getOptionLabel={(option) => option.full_name}
                                            //         filterSelectedOptions={false}
                                            //         sx={{ width: '100%', mb: 4 }}
                                            //         value={value}
                                            //         inputValue={searchInput}
                                            //         onChange={handleChange}
                                            //         onInputChange={(event, newInputValue, reason) => {
                                            //             if (reason === 'input') {
                                            //                 setSearchInput(newInputValue);

                                            //                 if (debounceRef.current) clearTimeout(debounceRef.current);

                                            //                 debounceRef.current = setTimeout(() => {
                                            //                     setPage(1);
                                            //                     fetchDoctors(newInputValue, 1);
                                            //                 }, 800);
                                            //             }
                                            //         }}
                                            //         noOptionsText={
                                            //             loadingDoctors
                                            //                 ? 'Loading Doctors...'
                                            //                 : !hasMore && physicians.length === 0
                                            //                     ? 'No doctors found'
                                            //                     : 'Type to search'
                                            //         }
                                            //         isOptionEqualToValue={(option, value) => option.id === value.id}
                                            //         renderInput={(params) => (
                                            //             <CustomTextField
                                            //                 {...params}
                                            //                 label=""
                                            //                 error={!!errors.doctor}
                                            //                 helperText={errors.doctor?.message}
                                            //             />
                                            //         )}
                                            //         renderOption={(props, option) => (
                                            //             <li {...props} key={option.id}>
                                            //                 <Box>
                                            //                     <Typography variant="subtitle2" fontWeight="bold">
                                            //                         {option.full_name}
                                            //                     </Typography>
                                            //                     <Typography color="orange">{option.primary_soc_name}</Typography>
                                            //                     <Typography variant="body2">NPI: {option.id}</Typography>
                                            //                     <Typography variant="body2">{option.location}</Typography>
                                            //                 </Box>
                                            //             </li>
                                            //         )}

                                            //         ListboxProps={{
                                            //             ref: listboxRef,
                                            //             onScroll: async event => {
                                            //                 const listboxNode = event.currentTarget;
                                            //                 const scrollBottom =
                                            //                     listboxNode.scrollTop + listboxNode.clientHeight;

                                            //                 if (
                                            //                     listboxNode.scrollHeight - scrollBottom <= 1 &&
                                            //                     hasMore &&
                                            //                     !loadingMore
                                            //                 ) {
                                            //                     setScrollPosition(scrollBottom); // save position
                                            //                     const nextPage = page + 1;
                                            //                     setPage(nextPage);
                                            //                     await fetchDoctors(searchInput, nextPage);
                                            //                 }
                                            //             }
                                            //         }}


                                            //         renderGroup={(params) => (
                                            //             <React.Fragment key={params.key}>
                                            //                 <li>
                                            //                     <Box sx={{ fontWeight: 'bold', px: 2, py: 1 }}>{params.group}</Box>
                                            //                 </li>
                                            //                 {params.children}
                                            {/* Show "Loading more results..." at bottom */ }
                                                    {/* //                         {loadingMore && ( */}
                                                    {/* //                             <li>
                                            //                                 <Box sx={{ px: 2, py: 1, fontStyle: 'italic', color: 'gray' }}>
                                            //                                     Loading more results...
                                            //                                 </Box>
                                            //                             </li>
                                            //                         )}
                                            //                     </React.Fragment>
                                            //                 )}
                                            //             />
                                            //         );
                                            //     }}
                                            // /> */}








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
                                                                            <li>
                                                                                <Box sx={{ fontWeight: 'bold', px: 2, py: 1 }}>{params.group}</Box>
                                                                            </li>
                                                                            {params.children}
                                                                            {loadingMore && (
                                                                                <li>
                                                                                    <Box sx={{ px: 2, py: 1, fontStyle: 'italic', color: 'gray' }}>
                                                                                        Loading more results...
                                                                                    </Box>
                                                                                </li>
                                                                            )}
                                                                        </React.Fragment>
                                                                    )}
                                                                />
                                                            );
                                                        }}
                                                    />






                                                    {/* <Controller
                                            name="doctor"
                                            control={control}
                                            render={({ field }) => {
                                                const handleChange = (_, newValue = null) => {
                                                    field.onChange(newValue);
                                                    setFormData(prev => ({ ...prev, doctor: newValue }));

                                                    setSearchInput(newValue ? newValue.full_name : '');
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
                                                        groupBy={(option) => option.group}
                                                        getOptionLabel={(option) => option.full_name}
                                                        filterSelectedOptions={false}
                                                        sx={{ width: '100%', mb: 4 }}
                                                        value={value}
                                                        inputValue={searchInput}
                                                        onChange={handleChange}
                                                        onInputChange={(event, newInputValue, reason) => {
                                                            if (reason === 'input') {
                                                                setSearchInput(newInputValue);
                                                                if (debounceRef.current) {
                                                                    clearTimeout(debounceRef.current);
                                                                }

                                                                debounceRef.current = setTimeout(async () => {
                                                                    if (!newInputValue) return;

                                                                    setLoadingDoctors(true);
                                                                    setNoResults(false);

                                                                    try {
                                                                        const data = await billFacility.fetchSearchAcuityDoctor(
                                                                            responseData?.so_sales_rep_id,
                                                                            newInputValue,
                                                                            pageNum
                                                                        );

                                                                        if (data?.data?.searched_doctors?.length > 0) {
                                                                            const grouped = groupPhysiciansData(data.data.searched_doctors);
                                                                            console.log(grouped, "grouped physicinas")
                                                                            setPhysicians(grouped);
                                                                            setNoResults(false);
                                                                        } else {
                                                                            setPhysicians([]);
                                                                            setNoResults(true);
                                                                        }
                                                                    } catch (err) {
                                                                        setPhysicians([]);
                                                                        setNoResults(true);
                                                                    } finally {
                                                                        setLoadingDoctors(false);
                                                                    }
                                                                }, 800);

                                                            }
                                                        }}
                                                        noOptionsText={
                                                            loadingDoctors
                                                                ? 'Loading Doctors...'
                                                                : noResults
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
                                                            />
                                                        )}
                                                        renderOption={(props, option) => (
                                                            <li {...props} key={option.id}>
                                                                <Box>
                                                                    <Typography variant="subtitle2" fontWeight="bold">{option.full_name}</Typography>
                                                                    <Typography color="orange">{option.primary_soc_name}</Typography>
                                                                    <Typography variant="body2">NPI: {option.id}</Typography>
                                                                    <Typography variant="body2">{option.location}</Typography>
                                                                </Box>
                                                            </li>
                                                        )}
                                                    />
                                                );
                                            }}
                                        /> */}

                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                                    <label>Patient Initials and Patient Number <span className='astrick-sign'>*</span> </label>
                                                    <CustomTextField
                                                        fullWidth
                                                        value={formData.patientDetails}
                                                        onChange={(e) => handleChange('patientDetails', e.target.value)}

                                                    />
                                                </Box>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <Box display="flex" flexDirection="column" sx={{ mb: 5 }} >
                                                    <label>Surgery Type <span className='astrick-sign'>*</span> </label>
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
                                    <FormGroup row sx={{ mt: 3, width: '100%' }}>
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
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                />
                                            }
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormGroup row sx={{ mt: 3, width: '100%' }} >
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
                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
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
                                <Typography variant='div' sx={{ fontSize: '16px', px: 2, pt: 3 }}>Hide Prices</Typography>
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
                                    {/* {cartItems?.map((item, index) => (
                                        <tr key={index}>
                                            <td>
                                                <p>{item.product_name}</p>
                                                <span className="text-muted">{item.product_number}</span>
                                            </td>
                                            {!isSwitchOn && (
                                                <td>
                                                    <strong>${parseFloat(item.unit_price).toLocaleString()}</strong>
                                                </td>
                                            )}
                                            <td>
                                                <strong>{item.qnt}</strong>
                                            </td>
                                            {!isSwitchOn && (
                                                <td>
                                                    <strong>${parseFloat(item.total_price).toLocaleString()}</strong>
                                                </td>
                                            )}
                                        </tr>
                                    ))} */}
                                    {/* {submissionType !== "LapiLock_No" && submissionType !== "Lapilock-CodeOnly-ED" ? (
                                        cartItems?.map((item, index) => {
                                            const showStrike =
                                                item.default_unit_price !== undefined &&
                                                item.unit_price !== undefined &&
                                                item.is_override_price === true &&
                                                Number(item.unit_price) !== Number(item.default_unit_price);

                                            if (submissionType === "Normal" || submissionType === "LapiLock_Yes") {
                                                return (
                                                    <tr key={index}>
                                                        <td scope="row" className="product-name">
                                                            <p>{item.product_name}</p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        <td className="price-data">
                                                            <div className="series-info">
                                                                <strong>
                                                                    {showStrike && (
                                                                        <>
                                                                            <s>${Number(item.default_unit_price).toFixed(2)}</s>{" "}
                                                                        </>
                                                                    )}
                                                                    ${Number(item.unit_price || 0).toFixed(2)}
                                                                </strong>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="series-info">
                                                                <strong>{item.qnt}</strong>
                                                            </div>
                                                        </td>
                                                        <td className="price-data">
                                                            <div className="series-info">
                                                                <strong>${Number(item.total_price || 0).toFixed(2)}</strong>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            } else {
                                                if (!lapiLockProducts.includes(item.product_number)) {
                                                    return (
                                                        <tr key={index}>
                                                            <td scope="row" className="product-name">
                                                                <p>{item.product_name}</p>
                                                                <span className="text-muted">{item.product_number}</span>
                                                            </td>
                                                            <td className="price-data">
                                                                <div className="series-info">
                                                                    <strong>
                                                                        {showStrike && (
                                                                            <>
                                                                                <s>${Number(item.default_unit_price).toFixed(2)}</s>{" "}
                                                                            </>
                                                                        )}
                                                                        ${Number(item.unit_price || 0).toFixed(2)}
                                                                    </strong>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className="series-info">
                                                                    <strong>{item.qnt}</strong>
                                                                </div>
                                                            </td>
                                                            <td className="price-data">
                                                                <div className="series-info">
                                                                    <strong>${Number(item.total_price || 0).toFixed(2)}</strong>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                } else {
                                                    return null;
                                                }
                                            }
                                        })
                                    ) : (
                                        cartItems
                                            ?.filter((item) => item.product_type === "Normal")
                                            .map((item, index) => {
                                                const showStrike =
                                                    item.default_unit_price !== undefined &&
                                                    item.unit_price !== undefined &&
                                                    item.is_override_price === true &&
                                                    Number(item.unit_price) !== Number(item.default_unit_price);

                                                const isLapiCodeOnlyED =
                                                    submissionType === "Lapilock-CodeOnly-ED" &&
                                                    lapiLockProducts.includes(item.product_number);

                                                return (
                                                    <tr key={index}>
                                                        <td scope="row" className="product-name">
                                                            {console.log(item, "items")}
                                                            <p>
                                                                {item.product_name}
                                                                <br />
                                                                {/* {isLapiCodeOnlyED && llImplantsAddOnsDescriptionWithQty && (
                                                                    <span
                                                                        dangerouslySetInnerHTML={{
                                                                            __html: llImplantsAddOnsDescriptionWithQty,
                                                                        }}
                                                                    />
                                                                )} */}
                                    {/* </p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        <td className="price-data">
                                                            <div className="series-info">
                                                                <strong>
                                                                    {showStrike && (
                                                                        <>
                                                                            <s>${Number(item.default_unit_price).toFixed(2)}</s>{" "}
                                                                        </>
                                                                    )}
                                                                    ${Number(item.unit_price || 0).toFixed(2)}
                                                                </strong>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="series-info">
                                                                <strong>{item.qnt}</strong>
                                                            </div>
                                                        </td>
                                                        <td className="price-data">
                                                            <div className="series-info">
                                                                <strong>${Number(item.total_price || 0).toFixed(2)}</strong>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                    )} */}


                                    {/* {(submissionType !== "LapiLock_No" && submissionType !== "Lapilock-CodeOnly-ED" && submissionType !== 'capcode') ? (
                                        cartItems?.map((item, index) => {
                                            if (submissionType === "LapiLock_Yes" || submissionType === "Normal") {
                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>{item.product_name}</p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong> */}
                                    {/* Override price logic */}
                                    {/* {isItemHasOverridePriceRequest === 'Yes' && item.unit_price !== item.default_unit_price && (
                                                                        <>
                                                                            <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                        </>
                                                                    )}
                                                                    ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td>
                                                            <strong>{item.qnt}</strong>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>${parseFloat(item.total_price).toFixed(2)}</strong>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            } else if (!lapiLockProducts.includes(item.product_number)) {
                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>{item.product_name}</p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>

                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong> */}
                                    {/* {isItemHasOverridePriceRequest === 'Yes' && item.unit_price !== item.default_unit_price && (
                                                                        <>
                                                                            <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                        </>
                                                                    )} */}
                                    {/* ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td>
                                                            <strong>{item.qnt}</strong>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>${parseFloat(item.total_price).toFixed(2)}</strong>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            } else if (!lapiLockProducts.includes(item.product_number)) {

                                            }
                                            else {
                                                return null;
                                            }
                                        })
                                    ) : (
                                        cartItems?.map((item, index) => {
                                            if (item.product_type === "Normal") {

                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <p>
                                                                {item.product_name}
                                                                <br />
                                                                {submissionType === "Lapilock-CodeOnly-ED" && lapiLockProducts.includes(item.product_number) || submissionType === 'capcode' && (
                                                                    <span dangerouslySetInnerHTML={{ __html: llImplantsAddOnsDescriptionWithQty }} />
                                                                )}
                                                            </p>
                                                            <span className="text-muted">{item.product_number}</span>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>
                                                                    {isItemHasOverridePriceRequest === 'Yes' && item.unit_price !== item.default_unit_price && (
                                                                        <>
                                                                            <s>${parseFloat(item.default_unit_price).toFixed(2)}</s>{' '}
                                                                        </>
                                                                    )}
                                                                    ${parseFloat(item.unit_price).toFixed(2)}
                                                                </strong>
                                                            </td>
                                                        )}
                                                        <td>
                                                            <strong>{item.qnt}</strong>
                                                        </td>
                                                        {!isSwitchOn && (
                                                            <td>
                                                                <strong>${parseFloat(item.total_price).toFixed(2)}</strong>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            } else {
                                                return null;
                                            }
                                        })
                                    )} */}


                                    {(submissionType !== "LapiLock_No" &&
                                        submissionType !== "Lapilock-CodeOnly-ED" &&
                                        submissionType !== "capcode") ? (
                                        cartItems?.map((item, index) => {
                                            const isLapiLocked = lapilockWithCapCodes.includes(item.product_number);

                                            if (submissionType === "LapiLock_Yes" || submissionType === "Normal") {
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
                                            const shouldShowAddOns = submissionTypeEd.includes(submissionType) && isLapiLocked;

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
                                        onClick={() => {
                                            setSaveProgressClicked(true)
                                            // handleClickSaveProgress(false)
                                            setActionType('save')
                                            handleClickSaveProgress(false, true)
                                        }}
                                    >
                                        Save Progress
                                    </SaveProgressButton>
                                    {responseData?.is_item_has_override_price_request === 'Yes' && responseData?.my_role_id !== 1 && responseData?.my_role_id != 16 ?
                                        (
                                            // <Button variant="contained" disabled={!isFormValid()} onClick={handleClickOpenOverriderRequest}>Submit Override Request</Button>
                                            <SubmitOrderButton
                                                className={isFormValid() ? 'after' : 'before'}
                                                disabled={!isFormValid()}
                                                onClick={() => {
                                                    handleClickOpenOverriderRequest()
                                                    setActionType('submit')
                                                    setSaveProgressClicked(false)
                                                }}
                                            >
                                                Submit Override Request
                                            </SubmitOrderButton>
                                        )
                                        :
                                        (
                                            // <Button variant="contained" disabled={!isFormValid()} onClick={handleClickSubmit}>Submit Order</Button>
                                            <SubmitOrderButton
                                                className={isFormValid() ? 'after' : 'before'}
                                                disabled={!isFormValid()}
                                                onClick={handleClickSubmit}
                                            >
                                                Submit Order
                                            </SubmitOrderButton>
                                        )
                                    }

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
                        This Case will remain pending until the pricing override request is reviewed
                        by Fusion's Pricing Team. No further action is required from you at this time.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    {/* {responseData?.is_so_items_has_LMR_implant === 1 ? ('') : (
                    )} */}
                    <Button variant='contained' color='warning' onClick={() => {
                        handleClickSaveProgress(true)
                        handleClickCloseOverriderRequest()
                    }}>
                        I Understand
                    </Button>

                </DialogActions>
            </Dialog>

        </div >
    )
}

export default billFacilityConfirm
