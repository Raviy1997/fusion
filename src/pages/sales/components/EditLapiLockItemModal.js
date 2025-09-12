import React, { useEffect, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    MenuItem,
    FormGroup,
    FormControlLabel,
    Tooltip,
    Radio,
    Checkbox,
    RadioGroup,
    FormControl
} from '@mui/material'
import { Icon } from '@iconify/react'
import CustomTextField from 'src/@core/components/mui/text-field'
import { styled } from '@mui/material/styles'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import { useSpinner } from 'src/context/SpinnerContext'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useCart } from 'src/context/CartContext'
import toast from 'react-hot-toast'
import { useRouter } from 'next/router'
import EditItemModal from './EditItemModal'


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

const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8

const MenuProps = {
    PaperProps: {
        style: {
            width: 250,
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP
        }
    }
}

const EditLapiLockItemModal = ({ open, handleClose, productDetails, lapiLockProducts, implantsProducts, allAddOns, isPriceLocked, myRole, selectedFacility, customers, submission, cartProducts, onItemUpdated, notHitApi }) => {
    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const skipEffectModalRef = useRef(false);

    const [searchImplantTerm, setSearchImplantTerm] = useState('');
    const [filteredImplants, setFilteredImplants] = useState([]);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [quantity, setQuantity] = useState(1)
    const [lot, setLot] = useState('')
    const [price, setPrice] = useState('0.00')
    const [defaultPrice, setDefaultPrice] = useState('0.00')

    // const [invoiceFormat, setInvoiceFormat] = useState('No');
    const [cartItems, setCartItems] = useState([]);

    const [editQuantity, setEditQuantity] = useState(1);
    const [editPrice, setEditPrice] = useState('0.00');
    const [editLot, setEditLot] = useState('');
    const [llProductDetails, setLlProductDetails] = useState(null);
    const [pendingAddOn, setPendingAddOn] = useState(null);
    const [editingItemId, setEditingItemId] = useState(null);
    const [cartTotalWithBestPrice, setCartTotalWithBestPrice] = useState("0.00");
    const [submissionType, setSubmissionType] = useState("LapiLock_No")
    const wrapperRef = useRef(null);
    const skipEffectRef = useRef(false);
    const skipNextCalculationRef = useRef(false);
    // const { product } = productDetails || {};

    const normalProduct = Array.isArray(productDetails)
        ? productDetails.filter(
            item => item.product_type === 'Normal' && item.item_type === 'Normal'
        )
        : [];

    const product = normalProduct?.length > 0 ? normalProduct[0] : null;

    // const llProductDetails = productsArray?.llProductInfo?.products_details || null;

    const [isOverrideRequested, setIsOverrideRequested] = useState(false);
    const [openEditItem, setOpenEditItem] = useState(false)


    const [openLlOnly, setOpenLlOnly] = useState(false);
    const [openLlWithExpanded, setOpenLlWithExpanded] = useState(false);
    const [hiddenModal, setHiddenModal] = useState(null);

    const previousInvoiceFormat = useRef(null);
    const isInitialMount = useRef(true);


    const selectedCustomer = customers.find(customer =>
        String(customer.Number) === String(selectedFacility) ||
        customer.Name === selectedFacility
    );
    const selectedFacilityName = selectedCustomer?.Name || '';

    const mapSubmissionTypeToInvoiceFormat = (type) => {
        switch (type) {
            case 'LapiLock_Yes':
                return 'Yes';
            case 'LapiLock_No':
                return 'No';
            case 'LapiLock_ImplantAddOnOnly':
                return 'ImplantAddOn-Only';
            case 'Lapilock-CodeOnly-ED':
                return 'Lapilock-CodeOnly-ED';
            default:
                return 'No';
        }
    };

    const defaultFormat = mapSubmissionTypeToInvoiceFormat(submission);

    const {

        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch,
        reset,
        getValues
    } = useForm({
        defaultValues: {
            invoiceFormat: defaultFormat,
            none: false,
            ...Object.fromEntries(allAddOns.map(addOn => [addOn.code, false])),
            ...Object.fromEntries(
                cartItems
                    .filter(item => item.product_type === 'LapiLock' && item.item_type === 'Add-ons')
                    .map(item => [item.product_number, true])
            )
        }


    })

    const watchedInvoiceFormat = watch('invoiceFormat')
    const [invoiceFormat, setInvoiceFormat] = useState(defaultFormat);

    useEffect(() => {
        setInvoiceFormat(watchedInvoiceFormat);
    }, [watchedInvoiceFormat]);

    useEffect(() => {
        if (pendingAddOn) {
            const exists = cartItems.some(item => item.product_number === pendingAddOn);

            if (!openEditItem && !exists) {
                setValue(pendingAddOn, false);
            }

            if (!openEditItem) {
                setPendingAddOn(null);
            }
        }
    }, [cartItems, openEditItem]);

    useEffect(() => {
        setCartItems(cartProducts || []);
    }, [cartProducts]);

    const handleClickOpenEditItem = async (partId, externalItem = null, mode = 'edit') => {

        let selectedItem = externalItem || cartItems.find(item => item.partId === partId);

        if (!selectedItem) {
            return;
        }


        const updatedProductDetails = {
            ...selectedItem,
            price: selectedItem.unit_price || selectedItem.price || "0.00",
            product_name: selectedItem.description || selectedItem.product_name,
            num: selectedItem.product_number || selectedItem.num,
            image: selectedItem.image,
            qnt: selectedItem.qnt,
            lot_num: selectedItem.lot_num || '',
        };


        setLlProductDetails(updatedProductDetails);

        if (mode === 'edit') {
            setEditingItemId(partId);
        } else {
            setEditingItemId(null);
        }

        setOpenEditItem(true);
    };

    const handleClickCloseEditItem = () => {
        setOpenEditItem(false)
    }

    const handleClickOpenLlCodeOnly = () => {
        setOpenLlOnly(true)
    }

    const closeLlCodeOnly = () => {
        setOpenLlOnly(false);
        if (hiddenModal === 'LlWithExpanded') {
            setOpenLlWithExpanded(true);
            setHiddenModal(null);
        }
    };

    const closeLlWithExpanded = () => {
        setOpenLlWithExpanded(false);
        if (hiddenModal === 'LlCodeOnly') {
            setOpenLlOnly(true);
            setHiddenModal(null);
        }
    };

    const handleClickOpenLlWithExpanded = () => {
        setOpenLlWithExpanded(true)
    }

    const handleYesClickInLlCodeOnly = () => {
        skipEffectRef.current = true;
        updateCartTotalWithBestPrice(product, cartItems);
        closeLlCodeOnly();
    };

    const handleYesClickInLlWithExpanded = () => {
        skipEffectRef.current = true;
        updateCartTotalWithBestPrice(product, cartItems);
        closeLlWithExpanded();
    };


    const handleCloseLlCodeOnlyWithReset = () => {
        setOpenLlOnly(false);
        skipEffectRef.current = true;
        setCartTotalWithBestPrice(Number(product?.unit_price || 0).toFixed(2));
        if (hiddenModal === 'LlWithExpanded') {
            setOpenLlWithExpanded(true);
            setHiddenModal(null);
        }
    };

    const handleNoClickInLlCodeOnly = () => {
        handleCloseLlCodeOnlyWithReset()
    };

    const handleNoClickInLlWithExpanded = () => {
        handleCloseLlWithExpandedWithReset()
    };


    const handleCloseLlWithExpandedWithReset = () => {
        setOpenLlWithExpanded(false);
        skipEffectRef.current = true;
        setCartTotalWithBestPrice(Number(product?.unit_price || 0).toFixed(2));
        if (hiddenModal === 'LlCodeOnly') {
            setOpenLlOnly(true);
            setHiddenModal(null);
        }
    };


    // useEffect(() => {
    //     if (cartItems.length > 0) {
    //         if (invoiceFormat === 'No') {
    //             if (openLlWithExpanded) {
    //                 setOpenLlWithExpanded(false);
    //                 setHiddenModal('LlWithExpanded');
    //             }
    //             handleClickOpenLlCodeOnly();
    //         } else if (invoiceFormat === 'Lapilock-CodeOnly-ED') {
    //             if (openLlOnly) {
    //                 setOpenLlOnly(false);
    //                 setHiddenModal('LlCodeOnly');
    //             }
    //             handleClickOpenLlWithExpanded();
    //         }
    //     }
    // }, [invoiceFormat]);

    // useEffect(() => {
    //     if (cartItems.length > 0) {
    //         if (watchedInvoiceFormat === 'No') {
    //             if (openLlWithExpanded) {
    //                 setOpenLlWithExpanded(false);
    //                 setHiddenModal('LlWithExpanded');
    //             }
    //             handleClickOpenLlCodeOnly();
    //         } else if (watchedInvoiceFormat === 'Lapilock-CodeOnly-ED') {
    //             if (openLlOnly) {
    //                 setOpenLlOnly(false);
    //                 setHiddenModal('LlCodeOnly');
    //             }
    //             handleClickOpenLlWithExpanded();
    //         }
    //     }
    // }, [watchedInvoiceFormat]);

    const previousInvoiceFormatRef = useRef(null);

    useEffect(() => {

        const prev = previousInvoiceFormatRef.current;
        const current = invoiceFormat;
        if (skipEffectModalRef.current === current) {
            skipEffectModalRef.current = null
            prevInvoiceFormatRef.current = current
            return
        }

        const movedToCodeOnly =
            (prev === 'Yes' || prev === 'ImplantAddOn-Only') &&
            (current === 'No' || current === 'Lapilock-CodeOnly-ED');

        if (movedToCodeOnly && cartItems.length > 0) {
            if (current === 'No') {
                if (openLlWithExpanded) {
                    setOpenLlWithExpanded(false);
                    setHiddenModal('LlWithExpanded');
                }
                handleClickOpenLlCodeOnly();
            } else if (current === 'Lapilock-CodeOnly-ED') {
                if (openLlOnly) {
                    setOpenLlOnly(false);
                    setHiddenModal('LlCodeOnly');
                }
                handleClickOpenLlWithExpanded();
            }
        }

        previousInvoiceFormatRef.current = current;
    }, [invoiceFormat, cartItems]);



    const handleIncrement = () => {
        setQuantity(prev => {
            const updated = prev + 1;
            setEditQuantity(updated);
            return updated;
        });
    };

    const handleDecrement = () => {
        setQuantity(prev => {
            const updated = prev > 1 ? prev - 1 : 1;
            setEditQuantity(updated);
            return updated;
        });
    };


    useEffect(() => {
        if (invoiceFormat === 'ImplantAddOn-Only') {
            setPrice('0.00');
        } else if (Number(cartTotalWithBestPrice) > 0) {
            setPrice(Number(cartTotalWithBestPrice).toFixed(2));
        } else if (product?.unit_price) {
            setPrice(Number(product?.unit_price).toFixed(2));
        }
        setDefaultPrice(product?.unit_price)
    }, [open, cartTotalWithBestPrice, invoiceFormat]);


    useEffect(() => {
        if (notHitApi) {
            if (cartItems.length > 0) {
                const updatedCart = cartItems.map(item => {
                    if (product && item.product_number === product.product_number) {
                        return {
                            ...item,
                            unit_price: price,
                            total_price: price
                        };
                    }
                    return item;
                });
                setCartItems(updatedCart);

            }
        }
    }, [price]);


    useEffect(() => {
        if (product && price && cartItems.length > 0) {
            const updatedCart = cartItems.map(item => {
                if (
                    item.product_number === product.product_number &&
                    item.unit_price !== price
                ) {
                    return {
                        ...item,
                        unit_price: price,
                        total_price: (Number(price) * (item.quantity || 1)).toFixed(2),
                    };
                }
                return item;
            });

            const isCartChanged = updatedCart.some((item, index) => item !== cartItems[index]);
            if (isCartChanged) {
                setCartItems(updatedCart);
                onItemUpdated?.(updatedCart);
            }
        }
    }, [price, product, cartItems]);

    useEffect(() => {
        if (!llProductDetails?.price) return;

        setCartItems(prevCart => {
            let cartChanged = false;

            const updatedCart = prevCart.map(item => {
                if (item.product_number === llProductDetails.product_number && item.unit_price !== llProductDetails.price) {
                    cartChanged = true;
                    const quantity = item.quantity || 1;
                    return {
                        ...item,
                        unit_price: llProductDetails.price,
                        total_price: (Number(llProductDetails.price) * quantity).toFixed(2),
                    };
                }
                return item;
            });

            if (cartChanged) {
                onItemUpdated?.(updatedCart);
                return updatedCart;
            }
            return prevCart; // no change, avoid rerender
        });
    }, [llProductDetails?.price, llProductDetails?.product_number]);



    const updateCartTotalWithBestPrice = (product, cartItems) => {
        if (!product || !Array.isArray(cartItems)) return;

        const validInvoice = invoiceFormat === 'Lapilock-CodeOnly-ED' || invoiceFormat === 'No';

        if (!validInvoice) {
            setCartTotalWithBestPrice("0.00");
            return;
        }

        if (!cartItems.length > 0) return

        const cartTotal = cartItems.reduce((sum, item) => sum + (Number(item.total_price) || 0), 0);
        // const bestPrice = Number(product?.unit_price) || 0;

        const total = (cartTotal).toFixed(2);
        setCartTotalWithBestPrice(total);
    };

    // const prevInvoiceFormatRef = useRef(invoiceFormat);

    // useEffect(() => {
    //     const prevInvoiceFormat = prevInvoiceFormatRef.current;
    //     const validPrevious = prevInvoiceFormat === 'ImplantAddOn-Only' || prevInvoiceFormat === 'Yes';
    //     const validCurrent = invoiceFormat === 'Lapilock-CodeOnly-ED' || invoiceFormat === 'No';

    //     if (validPrevious && validCurrent && !skipEffectRef.current) {
    //         updateCartTotalWithBestPrice(product, cartItems);
    //     }

    //     prevInvoiceFormatRef.current = invoiceFormat;
    // }, [invoiceFormat, product, cartItems]);


    const prevInvoiceFormatRef = useRef(null);
    const initialInvoiceFormatRef = useRef(null);
    const hasEnteredFirstTwoRef = useRef(false);


    useEffect(() => {
        if (!open) return;

        initialInvoiceFormatRef.current = invoiceFormat;
        prevInvoiceFormatRef.current = null;
        hasEnteredFirstTwoRef.current = false;
        skipEffectModalRef.current = true;
    }, [open]);


    useEffect(() => {
        const current = invoiceFormat;
        const prev = prevInvoiceFormatRef.current;
        const initial = initialInvoiceFormatRef.current;

        const isFirstTwo = (val) => val === 'No' || val === 'Lapilock-CodeOnly-ED';
        const isLastTwo = (val) => val === 'Yes' || val === 'ImplantAddOn-Only';

        const cameFromLastTwoInitially = isLastTwo(initial);
        const isNowFirstTwo = isFirstTwo(current);
        const wasPrevAlsoFirstTwo = isFirstTwo(prev);

        const switchingBetweenFirstTwo = wasPrevAlsoFirstTwo && isNowFirstTwo && current !== prev;

        const shouldOpenModal =
            (cameFromLastTwoInitially && isNowFirstTwo && !hasEnteredFirstTwoRef.current) ||
            switchingBetweenFirstTwo;

        if (cartItems.length > 0 && shouldOpenModal && !skipEffectRef.current) {
            if (current === 'No') {
                if (openLlWithExpanded) {
                    setOpenLlWithExpanded(false);
                    setHiddenModal('LlWithExpanded');
                }
                handleClickOpenLlCodeOnly();
            } else if (current === 'Lapilock-CodeOnly-ED') {
                if (openLlOnly) {
                    setOpenLlOnly(false);
                    setHiddenModal('LlCodeOnly');
                }
                handleClickOpenLlWithExpanded();
            }

            // Mark that we've already transitioned into firstTwo
            hasEnteredFirstTwoRef.current = true;
        }

        prevInvoiceFormatRef.current = current;
    }, [invoiceFormat, cartItems]);






    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsInputFocused(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);


    const prevSubmissionRef = useRef(null);

    useEffect(() => {
        if (!open || !submission || submission === prevSubmissionRef.current) return;

        prevSubmissionRef.current = submission;

        const mappedFormat = mapSubmissionTypeToInvoiceFormat(submission);

        const preSelectedAddOns = cartItems.reduce((acc, item) => {
            if (item.product_type === 'LapiLock' && item.item_type === 'Add-ons') {
                acc[item.product_number] = true;
            }
            return acc;
        }, {});

        reset({
            invoiceFormat: mappedFormat,
            none: false,
            ...Object.fromEntries(allAddOns.map(addOn => [addOn.code, false])),
            ...preSelectedAddOns,
        });
    }, [open, submission, cartItems, allAddOns, reset]);


    // useEffect(() => {
    //     const current = watch('invoiceFormat');
    //     if (!current) {
    //         setValue('invoiceFormat', 'No');
    //     }
    // }, []);



    const handleProductDetail = async (e, partNumber) => {
        e.preventDefault();

        const customerName = selectedFacilityName || '';

        const res = await productsArray.fetchLapiLockProductDetails({
            productNumber: partNumber,
            customerName: customerName,
            itemLine: invoiceFormat
        });


        if (res?.messageCode === 200 && res?.message === 'success') {
            const productData = res?.data?.products_details;
            setLlProductDetails(productData);
            setEditingItemId(null);
            handleClickOpenEditItem(productData.partId, productData, 'add');

        }
    };



    const handleRequestPriceOverride = () => {
        setIsOverrideRequested(prev => {
            const isNowUnlocked = !prev;

            toast.custom((t) => (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: '#00CFE8',
                        color: '#fff',
                        px: 3,
                        py: 1.5,
                        borderRadius: 1,
                        boxShadow: 3,
                        minWidth: 250,
                        justifyContent: 'space-between'
                    }}
                    className="override-toast-message"
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Icon icon="mdi:information-outline" width={24} height={24} />
                        <Typography sx={{
                            fontWeight: 500,
                            color: '#fff',
                        }}>
                            {isNowUnlocked ? 'Price Field Unlocked' : 'Price Field Locked'}
                        </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => toast.dismiss(t.id)} sx={{ color: '#fff' }}>
                    </IconButton>
                </Box>
            ), { duration: 2000 });

            return isNowUnlocked;
        });
    };


    // const handleEditCartItem = async () => {
    //     const itemDetails = {
    //         product_type: 'LapiLock',
    //         partId: llProductDetails?.partId,
    //         product_number: llProductDetails?.num,
    //         product_name: llProductDetails?.description,
    //         upc: llProductDetails?.upc,
    //         qnt: llProductDetails?.qnt,
    //         image: llProductDetails?.image,
    //         unit_price: llProductDetails?.price,
    //         availability: llProductDetails?.availability,
    //         uom: llProductDetails?.uom,
    //         note: '',
    //         lot_num: llProductDetails?.lot_num || '',
    //         total_price: Number(llProductDetails?.price) * Number(llProductDetails?.qnt)
    //     }

    //     setCartItems(prevCartItems => {
    //         const index = prevCartItems.findIndex(
    //             item => item.product_number === itemDetails.product_number
    //         );

    //         if (index !== -1) {
    //             const updatedCart = [...prevCartItems];
    //             updatedCart[index] = itemDetails;
    //             return updatedCart;
    //         } else {
    //             return [...prevCartItems, itemDetails];
    //         }
    //     });
    //     setEditQuantity(1)
    //     setEditPrice('0.00');
    //     setEditLot('');
    //     handleClickCloseEditItem();
    //     setSearchImplantTerm('');
    // }


    // const handleEditCartItem = async () => {
    //     const itemDetails = {
    //         product_type: 'LapiLock',
    //         partId: llProductDetails?.partId,
    //         product_number: llProductDetails?.num,
    //         product_name: llProductDetails?.description,
    //         upc: llProductDetails?.upc,
    //         qnt: Number(llProductDetails?.qnt),
    //         image: llProductDetails?.image,
    //         unit_price: Number(llProductDetails?.price),
    //         availability: llProductDetails?.availability,
    //         uom: llProductDetails?.uom,
    //         note: '',
    //         lot_num: llProductDetails?.lot_num || '',
    //         total_price: Number(llProductDetails?.price) * Number(llProductDetails?.qnt)
    //     }

    //     setCartItems(prevCartItems => {
    //         const index = prevCartItems.findIndex(
    //             item => item.product_number === itemDetails.product_number
    //         )

    //         if (index !== -1) {
    //             const existing = prevCartItems[index]
    //             const newQuantity = Number(existing.qnt) + Number(itemDetails.qnt)
    //             const updatedPrice = itemDetails.unit_price

    //             const updatedItem = {
    //                 ...existing,
    //                 qnt: newQuantity,
    //                 unit_price: updatedPrice,
    //                 total_price: newQuantity * updatedPrice,
    //                 lot_num: itemDetails.lot_num || existing.lot_num,
    //                 note: itemDetails.note || existing.note
    //             }

    //             const updatedCart = [...prevCartItems]
    //             updatedCart[index] = updatedItem
    //             return updatedCart
    //         } else {
    //             return [...prevCartItems, itemDetails]
    //         }
    //     })

    //     setEditQuantity(1)
    //     setEditPrice('0.00')
    //     setEditLot('')
    //     handleClickCloseEditItem()
    //     setSearchImplantTerm('')
    // }




    // const handleEditCartItem = async () => {
    //     const isEditMode = true // Set this based on your modal state or source of trigger

    //     const itemDetails = {
    //         product_type: 'LapiLock',
    //         partId: llProductDetails?.partId,
    //         product_number: llProductDetails?.num,
    //         product_name: llProductDetails?.description,
    //         upc: llProductDetails?.upc,
    //         qnt: Number(llProductDetails?.qnt),
    //         image: llProductDetails?.image,
    //         unit_price: Number(llProductDetails?.price),
    //         availability: llProductDetails?.availability,
    //         uom: llProductDetails?.uom,
    //         note: '',
    //         lot_num: llProductDetails?.lot_num || '',
    //         total_price: Number(llProductDetails?.price) * Number(llProductDetails?.qnt)
    //     }

    //     setCartItems(prevCartItems => {
    //         const index = prevCartItems.findIndex(
    //             item => item.product_number === itemDetails.product_number
    //         )

    //         if (index !== -1) {
    //             const existing = prevCartItems[index]

    //             const updatedItem = {
    //                 ...existing,
    //                 ...itemDetails,
    //                 qnt: isEditMode ? itemDetails.qnt : Number(existing.qnt) + Number(itemDetails.qnt),
    //                 total_price: isEditMode
    //                     ? itemDetails.unit_price * itemDetails.qnt
    //                     : itemDetails.unit_price * (Number(existing.qnt) + Number(itemDetails.qnt)),
    //                 lot_num: itemDetails.lot_num || existing.lot_num,
    //                 note: itemDetails.note || existing.note
    //             }

    //             const updatedCart = [...prevCartItems]
    //             updatedCart[index] = updatedItem
    //             return updatedCart
    //         } else {
    //             return [...prevCartItems, itemDetails]
    //         }
    //     })

    //     setEditQuantity(1)
    //     setEditPrice('0.00')
    //     setEditLot('')
    //     handleClickCloseEditItem()
    //     setSearchImplantTerm('')
    // }


    const handleAddOrEditCartItem = async () => {
        const productNum = llProductDetails?.num || '';

        const inImplants = implantsProducts.some(item => item.product_num === productNum);
        const inAddOns = allAddOns.some(item => item.code === productNum);

        let item_type = 'Unknown';
        if (inAddOns) {
            item_type = 'Add-ons';
        } else if (inImplants) {
            item_type = 'Implant';
        }


        const newItem = {
            product_type: 'LapiLock',
            item_type: item_type,
            partId: llProductDetails?.partId,
            product_number: llProductDetails?.num,
            product_name: llProductDetails?.description,
            upc: llProductDetails?.upc,
            qnt: Number(llProductDetails?.qnt),
            image: llProductDetails?.image,
            unit_price: Number(llProductDetails?.price),
            availability: llProductDetails?.availability,
            uom: llProductDetails?.uom,
            note: '',
            lot_num: llProductDetails?.lot_num || '',
            total_price: Number(llProductDetails?.price) * Number(llProductDetails?.qnt)
        };

        setCartItems(prevCartItems => {
            const existingIndex = prevCartItems.findIndex(
                item => item.product_number === newItem.product_number
            );

            if (editingItemId && existingIndex !== -1) {
                const prev = prevCartItems[existingIndex];
                const deltaQty = newItem.qnt - prev.qnt;

                const updatedItem = {
                    ...prev,
                    qnt: newItem.qnt,
                    unit_price: newItem.unit_price,
                    lot_num: newItem.lot_num || prev.lot_num,
                    note: newItem.note || prev.note,
                    total_price: newItem.unit_price * newItem.qnt,
                };

                const updatedCart = [...prevCartItems];
                updatedCart[existingIndex] = updatedItem;
                return updatedCart;
            }

            if (!editingItemId && existingIndex !== -1) {
                const prev = prevCartItems[existingIndex];
                const updatedQty = prev.qnt + newItem.qnt;

                const updatedItem = {
                    ...prev,
                    qnt: updatedQty,
                    total_price: updatedQty * newItem.unit_price,
                };

                const updatedCart = [...prevCartItems];
                updatedCart[existingIndex] = updatedItem;
                return updatedCart;
            }

            return [...prevCartItems, newItem];
        });

        setEditingItemId(null);
        setEditQuantity(1);
        setEditPrice('0.00');
        setEditLot('');
        handleClickCloseEditItem();
        setSearchImplantTerm('');
    };

    const isAnyAddOnSelected = () => {
        const currentValues = getValues();

        const selected = Object.entries(currentValues)
            .filter(([key, val]) => key !== 'none' && val === true);

        return selected.length > 0;
    };

    const handleAdd = async () => {
        const hasImplantItem = cartItems.some(item => item.item_type === "Implant");
        const hasAddOnItem = cartItems.some(item => item.product_type === "Add-ons");

        if (!hasImplantItem && !hasAddOnItem) {
            toast.error("No line item selected. At least one Implant or Add-ons item must be selected to continue.");
            return;
        }


        if (notHitApi) {
            const res = await productsArray.addToCartLapiLockProduct(cartItems, submissionType)
            billFacility.fetchBillFacilities()
        }
        handleCloseWithReset()
        setIsOverrideRequested(false)
        setSearchImplantTerm('')
        lastFetchKey.current = null
        setCartTotalWithBestPrice('0.00')

        prevInvoiceFormatRef.current = null;
        initialInvoiceFormatRef.current = null;
        hasEnteredFirstTwoRef.current = false;
        skipEffectRef.current = true;
        onItemUpdated?.(cartItems);

        reset({
            invoiceFormat: 'No',
            none: false,
            ...(allAddOns?.reduce((acc, curr) => {
                acc[curr.code] = false
                return acc
            }, {}))
        })

    };

    // const handleCheckboxChange = (e, name, value) => {
    //     setValue(name, value);

    //     const currentValues = getValues();
    //     const noneSelected = currentValues.none;

    //     if (name === 'none' && value === true) return;
    //     if (noneSelected && name !== 'none') return;

    //     if (value) {
    //         setPendingAddOn(name);
    //         handleProductDetail(e, name);
    //     } else {
    //         const item = cartItems.find(i => i.product_number === name);
    //         if (item) {
    //             handleRemoveCartItem(item.partId);
    //         }
    //     }
    // };


    const handleCheckboxChange = (e, name, value) => {
        const currentValues = getValues();

        if (name === 'none') {
            setValue('none', value);

            if (value === true) {
                Object.keys(currentValues).forEach(key => {
                    if (key !== 'none' && key !== 'invoiceFormat') setValue(key, false);
                });

                cartItems.forEach(item => {
                    if (item.product_number !== 'none') {
                        handleRemoveCartItem(item.partId);
                    }
                });

                setPendingAddOn('none');
            }

            return;
        }

        if (value === true && currentValues.none === true) {
            setValue('none', false);
        }

        setValue(name, value);

        if (value) {
            setPendingAddOn(name);
            handleProductDetail(e, name);
        } else {
            const item = cartItems.find(i => i.product_number === name);
            if (item) {
                handleRemoveCartItem(item.partId);
            }
        }
    };

    const [addOnState, setAddOnState] = useState({});
    const [noneSelected, setNoneSelected] = useState(false);

    useEffect(() => {
        const hasLapiLockAddOn = cartItems.some(
            item => item.product_type === 'LapiLock' && item.item_type === 'Add-ons'
        );
        setNoneSelected(!hasLapiLockAddOn);

    }, [cartItems]);

    // useEffect(() => {
    //     const vals = getValues ? getValues() : {};
    //     const init = {};
    //     (allAddOns || []).forEach(a => {
    //         init[a.code] = !!vals[a.code];
    //     });
    //     setAddOnState(init);
    //     setNoneSelected(!!vals.none);
    // }, [allAddOns]);

    useEffect(() => {
        const vals = getValues ? getValues() : {};
        const init = {};

        (allAddOns || []).forEach(a => {
            const existsInCart = cartItems.some(
                item => item.product_number === a.code &&
                    item.item_type === 'Add-ons' &&
                    item.product_type === 'LapiLock'
            );
            init[a.code] = !!vals[a.code] || existsInCart;
        });

        setAddOnState(init);

        const hasAnyAddOn = cartItems.some(
            item => item.item_type === 'Add-ons' && item.product_type === 'LapiLock'
        );
        setNoneSelected(!hasAnyAddOn || !!vals.none);

    }, [allAddOns, cartItems]);



    const handleNoneToggle = (checked) => {
        setNoneSelected(checked);
        setValue('none', checked, { shouldDirty: true, shouldValidate: true });

        if (checked) {
            const newState = {};
            (allAddOns || []).forEach(a => {
                newState[a.code] = false;
                setValue(a.code, false, { shouldDirty: true, shouldValidate: true });
            });
            setAddOnState(newState);

            const addOnPartIds = cartItems
                .filter(i => i.item_type === 'Add-ons')
                .map(i => i.partId);
            addOnPartIds.forEach(id => handleRemoveCartItem(id));

            setPendingAddOn('none');
        } else {
            setPendingAddOn(null);
        }
    };

    const handleAddOnToggle = async (code, checked, event) => {
        setAddOnState(prev => ({ ...prev, [code]: checked }));
        setValue(code, checked, { shouldDirty: true, shouldValidate: true });

        if (checked) {
            if (noneSelected) {
                setNoneSelected(false);
                setValue('none', false, { shouldDirty: true, shouldValidate: true });
            }

            setPendingAddOn(code);
            await handleProductDetail(event, code);
        } else {
            const item = cartItems.find(i => i.product_number === code);
            if (item) handleRemoveCartItem(item.partId);
        }
    };

    const handleRemoveCartItem = (partId) => {
        setCartItems(prevItems =>
            prevItems.filter(item => item.partId !== partId)
        );
    };

    const lastFetchKey = useRef(null)


    useEffect(() => {
        switch (watchedInvoiceFormat) {
            case 'Yes':
                setSubmissionType('LapiLock_Yes');
                break;
            case 'No':
                setSubmissionType('LapiLock_No');
                break;
            case 'ImplantAddOn-Only':
                setSubmissionType('LapiLock_ImplantAddOnOnly');
                break;
            case 'Lapilock-CodeOnly-ED':
                setSubmissionType('Lapilock-CodeOnly-ED');
                break;
            default:
                setSubmissionType('Unknown');
        }
    }, [watchedInvoiceFormat]);


    useEffect(() => {
        const triggerLapiLockFetch = async () => {
            const isValidFormat = invoiceFormat === 'Yes' || invoiceFormat === 'ImplantAddOn-Only'
            if (!isValidFormat || cartItems.length === 0 || !selectedFacilityName) return

            const productNumbers = cartItems.map(item => item.product_number).filter(Boolean)
            const currentKey = JSON.stringify({ invoiceFormat, selectedFacilityName, productNumbers })

            if (lastFetchKey.current === currentKey) return
            lastFetchKey.current = currentKey

            try {
                const res = await productsArray.fetchLapiLockProductDetails({
                    products: productNumbers,
                    customerName: selectedFacilityName,
                    itemLine: invoiceFormat
                })


                if (res?.messageCode === 200 && res?.message === 'success') {
                    const productData = res?.data?.products_default_price || {}

                    setCartItems(prevCartItems => {
                        return prevCartItems.map(item => {
                            const newPrice = productData[item.product_number]
                            if (newPrice !== undefined) {
                                const updatedPrice = parseFloat(newPrice)
                                return {
                                    ...item,
                                    unit_price: updatedPrice,
                                    total_price: updatedPrice * Number(item.qnt || 1)
                                }
                            }
                            return item
                        })
                    })
                }
            } catch (error) {
                console.error('Failed to fetch LapiLock product details:', error)
            }
        }

        triggerLapiLockFetch()
    }, [invoiceFormat, selectedFacilityName])



    const handleCloseWithReset = () => {
        skipEffectModalRef.current = defaultFormat;
        // setCartItems([])
        // setIsOverrideRequested(false)
        // setInvoiceFormat(defaultFormat);
        // setSearchImplantTerm('')
        // lastFetchKey.current = null
        // setCartTotalWithBestPrice('0.00')

        // prevInvoiceFormatRef.current = null;
        // initialInvoiceFormatRef.current = null;
        // hasEnteredFirstTwoRef.current = false;
        // skipEffectRef.current = false;

        reset({
            invoiceFormat: defaultFormat,
            // none: false,
            // ...(allAddOns?.reduce((acc, curr) => {
            //     acc[curr.code] = false
            //     return acc
            // }, {}))
        })
        setCartItems(cartProducts || []);

        handleClose()
    }

    return (
        <div>

            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleCloseWithReset}
                aria-labelledby='customized-dialog-title'
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        visibility: hiddenModal ? 'hidden' : 'visible',
                        pointerEvents: hiddenModal ? 'none' : 'auto',
                    }
                }}
                onExited={() => {
                    setCartItems([]);
                }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseWithReset}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={10} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo' xs={12} sm={6} lg={6}>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{product?.product_name}</Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{product?.product_number}</Typography>
                            {/* <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(product?.best_price).toFixed(2)}</Typography> */}
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>
                                {/* ${invoiceFormat === 'ImplantAddOn-Only' ? '0.00' : Number(product?.best_price).toFixed(2)} */}
                                ${
                                    invoiceFormat === 'ImplantAddOn-Only'
                                        ? '0.00'
                                        : (Number(cartTotalWithBestPrice) ? Number(cartTotalWithBestPrice).toFixed(2) : Number(defaultPrice || 0).toFixed(2))
                                }
                            </Typography>


                            <Box className="product-image" sx={{ width: '100%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    product?.image
                                        ? `data:image/jpeg;base64,${product?.image}`
                                        :
                                        '/images/products/image-placeholder-icon.png'
                                } alt="Product" width="100%" />
                            </Box>
                            <Box className='surgery-list' sx={{ mb: 5 }}>
                                <Typography className='required-title' variant="body2" sx={{ fontSize: '16px', mb: 1, mt: 1, fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                    How Does the Facility Require the Invoice To Be Formatted? <Icon icon="mdi:asterisk" fontSize={20}></Icon>
                                </Typography>
                                <Controller
                                    name="invoiceFormat"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl component="fieldset">
                                            <RadioGroup
                                                value={field.value}
                                                onChange={(e) => {
                                                    const selectedValue = e.target.value;
                                                    field.onChange(selectedValue);
                                                    setInvoiceFormat(selectedValue);
                                                }}
                                            >
                                                <FormControlLabel
                                                    value="No"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            LapiLock Code Only
                                                            <Tooltip title='The only line item included will be the LapiLock code.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="Lapilock-CodeOnly-ED"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            LapiLock Code Only w/ Expanded Description
                                                            <Tooltip title='The only line item included will be the LapiLock code. The description will include quantities of all implants/add-ons selected.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="Yes"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            LapiLock Code and Implants/Add-Ons
                                                            <Tooltip title='Each part will appear as a separate line item with individual pricing.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="ImplantAddOn-Only"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            Implants/Add-Ons Only
                                                            <Tooltip title='Each part will appear as a separate line item with individual pricing. The LapiLock code will be hidden.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    )}
                                />


                            </Box>
                            <Box sx={{ mb: 10 }}>
                                <Typography
                                    className='required-title'
                                    variant="body2"
                                    sx={{
                                        fontSize: '16px',
                                        mb: 1,
                                        mt: 1,
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    Search & Add Implants
                                    <Icon icon="mdi:asterisk" fontSize={20} />
                                </Typography>


                                <Box ref={wrapperRef} className="fus-search-sec" sx={{ position: 'relative', mb: 4 }}>
                                    <TextField
                                        fullWidth
                                        placeholder="Search by Implant Part # or Description"
                                        variant="outlined"
                                        value={searchImplantTerm}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setSearchImplantTerm(value);

                                            if (value.trim()) {
                                                const filtered = implantsProducts.filter((item) =>
                                                    `${item.product_num} - ${item.description}`.toLowerCase().includes(value.toLowerCase())
                                                );
                                                setFilteredImplants(filtered);
                                            } else {
                                                setFilteredImplants(implantsProducts)
                                            }
                                        }}
                                        onFocus={() => {
                                            setIsInputFocused(true);
                                            if (!searchImplantTerm.trim()) {
                                                setFilteredImplants(implantsProducts);
                                            }
                                        }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton color="inherit">
                                                        <Icon icon="mdi:search" />
                                                    </IconButton>
                                                </InputAdornment>
                                            )
                                        }}
                                    />

                                    {isInputFocused && filteredImplants.length > 0 && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: '100%',
                                                left: 0,
                                                width: '100%',
                                                maxHeight: 150,
                                                overflowY: 'auto',
                                                backgroundColor: '#fff',
                                                border: '1px solid #d4d4d4',
                                                boxShadow: 3,
                                                zIndex: 99,
                                            }}
                                        >
                                            {filteredImplants.map((item, index) => (
                                                <Box
                                                    key={index}
                                                    sx={{
                                                        px: 3,
                                                        py: 2,
                                                        borderBottom: '1px solid #d4d4d4',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            backgroundColor: '#e9e9e9'
                                                        }
                                                    }}
                                                    onClick={(e) => {
                                                        setSearchImplantTerm(`${item.product_num} - ${item.description}`);
                                                        setFilteredImplants([]);
                                                        setIsInputFocused(false);

                                                        // const partNumber = item.product_num.split(' - ')[0]?.trim();

                                                        handleProductDetail(e, item.product_num)
                                                    }}
                                                >
                                                    {item.product_num} - {item.description}
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                </Box>
                            </Box>

                            <Divider />

                            {cartItems.length > 0 && (
                                cartItems
                                    .filter(
                                        product => !allAddOns.some(addOn => addOn.code === product.product_number)
                                    )
                                    .filter(
                                        product => !(product.product_type === 'Normal' && product.item_type === 'Normal')
                                    )
                                    .map((product, partId) => (
                                        <Box sx={{ mt: 5, mb: 5, width: '90%', overflow: 'auto' }} key={partId}>
                                            <Box className="product-infoItem" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 2, width: '100%' }}>

                                                {/* Product Image and Icon */}
                                                <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4 }}>
                                                    <IconButton sx={{ marginRight: 1 }}>
                                                        <Icon icon="mdi:cash" fontSize={25} />
                                                    </IconButton>

                                                </Box>
                                                {/* Product Info */}
                                                <Box className="product-content" sx={{ minWidth: 132, wordBreak: 'break-all' }}>
                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}</Typography>
                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                        <Typography variant='div'>QTY: <b>{product?.qnt}</b></Typography>
                                                        <Typography variant='div'>
                                                            Price:<b>${Number(product?.total_price).toFixed(2)}</b>
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                {/* Actions */}
                                                <Box className="action" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <IconButton onClick={() => handleClickOpenEditItem(product?.partId, null, 'edit')} sx={{ background: '#FF8510', color: '#fff' }}>
                                                        <Icon icon="mdi:square-edit-outline" />
                                                    </IconButton>
                                                    <IconButton onClick={() => handleRemoveCartItem(product?.partId)} sx={{ background: '#E42728', color: '#fff' }}>
                                                        <Icon icon="mdi:delete-outline" />
                                                    </IconButton>
                                                </Box>
                                            </Box>
                                        </Box>
                                    )))
                            }
                        </Grid>
                        <Grid item className='productInfo' xs={12} sm={6} lg={6} >
                            <Typography
                                variant="body2"
                                sx={{
                                    fontSize: '22px',
                                    mb: 2,
                                    mt: 3,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}
                            >
                                Unit Price

                                {invoiceFormat !== 'ImplantAddOn-Only' &&
                                    isPriceLocked === 1 &&
                                    !(myRole === 'Admin' || myRole === 'Price Specialist') && (
                                        <Typography
                                            variant="body2"
                                            sx={{ cursor: 'pointer', display: 'flex', gap: 3 }}
                                            onClick={handleRequestPriceOverride}
                                        >
                                            <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                        </Typography>
                                    )}
                            </Typography>

                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    id="unit-price"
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
                                                <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                        inputMode: 'decimal',
                                        readOnly: (() => {
                                            if ((invoiceFormat === 'ImplantAddOn-Only')) {
                                                return true;
                                            }

                                            if (isPriceLocked === 1) {
                                                if (myRole === 'Admin' || myRole === 'Price Specialist') return false;
                                                return !isOverrideRequested;
                                            } else {
                                                return false;
                                            }
                                        })(),
                                        step: '0.01',
                                        min: '0',
                                    }}
                                />
                            </Box>
                            <Box className='surgery-list'>
                                <Typography className='required-title' variant="body2" sx={{ fontSize: '16px', mb: 1, mt: 1, fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                    Select all add-ons used in surgery <Icon icon="mdi:asterisk" fontSize={20}></Icon>
                                </Typography>

                                {/* {allAddOns?.map((addOn) => {
                                    const isChecked = control._formValues?.[addOn.code] || false;
                                    const matchingCartItem = cartItems?.length
                                        ? cartItems.find(item =>
                                            String(item.product_number).trim().toLowerCase() === String(addOn.code).trim().toLowerCase()
                                        )
                                        : null;

                                    return (
                                        <FormGroup key={addOn.code} sx={{ mt: 3 }}>
                                            <Controller
                                                name={addOn.code}
                                                control={control}
                                                render={({ field }) => (
                                                    <FormControlLabel
                                                        label={
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    width: '100%',
                                                                }}
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        color: 'black',
                                                                        fontSize: '14px !important',
                                                                        margin: '0px !important',
                                                                    }}
                                                                >
                                                                    {addOn.code} - {addOn.description}
                                                                </Typography>

                                                                {matchingCartItem && (
                                                                    <IconButton
                                                                        onClick={() => handleClickOpenEditItem(matchingCartItem.partId)}
                                                                        sx={{ background: '#FF8510', color: '#fff', ml: 2 }}
                                                                        size="small"
                                                                    >
                                                                        <Icon icon="mdi:square-edit-outline" fontSize={18} />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        }
                                                        control={
                                                            <Checkbox
                                                                {...field}
                                                                checked={Boolean(matchingCartItem)}
                                                                onChange={(e) =>
                                                                    handleCheckboxChange(e, addOn.code, e.target.checked)
                                                                }
                                                                sx={{
                                                                    '& .MuiSvgIcon-root': {
                                                                        color: 'black',
                                                                        borderColor: 'black',
                                                                    },
                                                                }}
                                                            />
                                                        }
                                                    />
                                                )}
                                            />
                                        </FormGroup>
                                    );
                                })}


                                <FormGroup sx={{ mt: 3 }}>
                                    <Controller
                                        name="none" control={control} defaultValue={false}
                                        render={({ field }) => (
                                            <FormControlLabel
                                                label="None"
                                                control={
                                                    <Checkbox
                                                        {...field}
                                                        checked={field.value}
                                                        onChange={e => handleCheckboxChange(e, 'none', e.target.checked)}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                            />
                                        )}
                                    />
                                </FormGroup> */}
                                {allAddOns?.map((addOn) => {
                                    const matchingCartItem = cartItems.find(item => item.product_number === addOn.code);

                                    return (
                                        <FormGroup key={addOn.code} sx={{ mt: 3 }}>
                                            <Controller
                                                name={addOn.code}
                                                control={control}
                                                defaultValue={false}
                                                render={({ field }) => (
                                                    <FormControlLabel
                                                        label={
                                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                                <Typography sx={{ color: 'black', fontSize: '14px !important', margin: '0px !important' }}>
                                                                    {addOn.code} - {addOn.description}
                                                                </Typography>

                                                                {(addOnState[addOn.code]) && matchingCartItem && (
                                                                    <IconButton onClick={() => handleClickOpenEditItem(matchingCartItem.partId)} sx={{ background: '#FF8510', color: '#fff', ml: 2 }} size="small">
                                                                        <Icon icon="mdi:square-edit-outline" fontSize={18} />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        }
                                                        control={
                                                            <Checkbox
                                                                checked={!!addOnState[addOn.code]}
                                                                onChange={(e) => {
                                                                    const checked = e.target.checked;
                                                                    field.onChange(checked);
                                                                    handleAddOnToggle(addOn.code, checked, e);
                                                                }}
                                                                sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                            />
                                                        }
                                                    />
                                                )}
                                            />
                                        </FormGroup>
                                    );
                                })}

                                <FormGroup sx={{ mt: 3 }}>
                                    <Controller
                                        name="none"
                                        control={control}
                                        defaultValue={false}
                                        render={({ field }) => (
                                            <FormControlLabel
                                                label="None"
                                                control={
                                                    <Checkbox
                                                        checked={noneSelected}
                                                        onChange={(e) => {
                                                            const checked = e.target.checked;
                                                            field.onChange(checked); // update RHF
                                                            handleNoneToggle(checked); // update local state + remove add-ons
                                                        }}
                                                        sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                    />
                                                }
                                            />
                                        )}
                                    />
                                </FormGroup>
                            </Box>



                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' color='warning' type='submit' onClick={handleAdd}>Save</Button>
                </DialogActions >
            </Dialog >




            <Dialog
                className="lg-modal-popup"
                open={openEditItem}
                onClose={handleClickCloseEditItem}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseEditItem}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{llProductDetails?.product_name}  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{llProductDetails?.num}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(llProductDetails?.price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    (() => {
                                        const image = llProductDetails?.image
                                        if (!image) return '/images/products/image-placeholder-icon.png'
                                        if (image.startsWith('data:image')) return image
                                        return `data:image/jpeg;base64,${image}`
                                    })()
                                } alt="Product" width="100%" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{llProductDetails?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>Availability: {llProductDetails?.availability}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontSize: '22px',
                                    mb: 2,
                                    mt: 3,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}
                            >
                                Unit Price

                                {invoiceFormat !== 'No' && invoiceFormat !== 'Lapilock-CodeOnly-ED' ? (
                                    <>
                                        {isPriceLocked === 1 &&
                                            !(myRole === 'Admin' || myRole === 'Price Specialist') && (
                                                <Typography
                                                    variant="body2"
                                                    sx={{ cursor: 'pointer', display: 'flex', gap: 3 }}
                                                    onClick={handleRequestPriceOverride}
                                                >
                                                    <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                                </Typography>
                                            )}
                                    </>
                                ) : null}
                            </Typography>

                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    id="unit-price"
                                    fullWidth
                                    value={llProductDetails?.price ?? ''}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '' || !isNaN(Number(val))) {
                                            setLlProductDetails(prev => ({
                                                ...prev,
                                                price: val
                                            }));
                                        }
                                    }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                        inputMode: 'decimal',
                                        readOnly: (() => {
                                            if (invoiceFormat === 'No' || invoiceFormat === 'Lapilock-CodeOnly-ED') {
                                                return true;
                                            }

                                            if (isPriceLocked === 1) {
                                                if (myRole === 'Admin' || myRole === 'Price Specialist') return false;
                                                return !isOverrideRequested;
                                            }
                                            return false;
                                        })(),
                                        step: '0.01',
                                        min: '0'
                                    }}
                                />
                            </Box>



                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Quantity
                            </Typography>
                            <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                <IconButton
                                    className="increment-sign"
                                    size="small"
                                    onClick={() => {
                                        if (llProductDetails?.qnt > 1) {
                                            setLlProductDetails(prev => ({
                                                ...prev,
                                                qnt: prev.qnt - 1
                                            }));
                                        }
                                    }}
                                    disabled={llProductDetails?.qnt === 1}
                                    sx={{ color: llProductDetails?.qnt === 1 ? 'grey.400' : 'error.main' }}
                                >
                                    <Icon icon="mdi:minus-thick" />
                                </IconButton>

                                <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                    {llProductDetails?.qnt}
                                </Typography>

                                <IconButton
                                    className="decrement-sign"
                                    size="small"
                                    onClick={() => {
                                        setLlProductDetails(prev => ({
                                            ...prev,
                                            qnt: prev.qnt + 1
                                        }));
                                    }}
                                    color="primary"
                                >
                                    <Icon icon="mdi:plus-thick" />
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 5 }} >
                                <CustomTextField
                                    value={llProductDetails?.lot_num || ''}
                                    onChange={(e) =>
                                        setLlProductDetails(prev => ({
                                            ...prev,
                                            lot_num: e.target.value
                                        }))
                                    }
                                    fullWidth
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    inputProps={{
                                        min: '0',
                                        style: { paddingLeft: '20px' }
                                    }}
                                />
                            </Box>
                            <Box>
                                <></>
                            </Box>
                        </Grid>
                    </Grid>

                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' color='warning' type='submit' onClick={handleAddOrEditCartItem}> Save </Button>
                </DialogActions >
            </Dialog >



            {/* LAPILOCK CODE ONLY */}
            <Dialog
                className="lg-modal-popup"
                open={openLlOnly}
                onClose={closeLlCodeOnly}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Warning: Implant and Add-On Pricing Adjustment Needed
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={closeLlCodeOnly}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "LapiLock Code Only".
                            This means that individual implants/add-ons will not appear on the facility invoice.<br /><br />
                            Would you like to add the current pricing associated with these implants/add-ons to the  <span id="parent-ll-code"></span> total instead? </Typography>

                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='outlined' type='submit' onClick={handleYesClickInLlCodeOnly}> Yes </Button>
                    <Button variant='contained' color='warning' onClick={handleNoClickInLlCodeOnly}> No </Button>
                </DialogActions >
            </Dialog >



            {/* LAPILOCK WITH EXPANDED DESCRIPTION */}
            <Dialog
                className="lg-modal-popup"
                open={openLlWithExpanded}
                onClose={closeLlWithExpanded}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Action Needed: Implant/Add-On Pricing Adjustment
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={closeLlWithExpanded}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "LapiLock Code Only w/ Expanded Description"<br /><br />
                            This means that individual implants/add-ons will not have associated pricing on the facility invoice.<br /><br />
                            Would you like to add the current pricing associated with these implants/add-ons to the <span id="parent-ll-code-2nd-popup"></span> total instead? </Typography>

                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='outlined' type='submit' onClick={handleYesClickInLlWithExpanded} > Yes </Button>
                    <Button variant='contained' color='warning' onClick={handleNoClickInLlWithExpanded}> No </Button>
                </DialogActions >
            </Dialog >




        </div >
    )
}

export default EditLapiLockItemModal