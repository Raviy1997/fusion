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
    FormControl,
    CircularProgress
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


const AddPercufixItemModal = ({ open, handleClose, productDetails, implantsProducts, allAddOns, isPriceLocked, myRole, selectedFacility, customers, soNum }) => {
    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const router = useRouter()
    const [addOnLoading, setAddOnLoading] = useState('');
    const [searchImplantTerm, setSearchImplantTerm] = useState('');
    const [filteredImplants, setFilteredImplants] = useState([]);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [quantity, setQuantity] = useState(1)
    const [price, setPrice] = useState('0.00')
    const [manualPrice, setManualPrice] = useState('0.00')
    const [invoiceFormat, setInvoiceFormat] = useState('PBCO');
    const [cartItems, setCartItems] = useState([]);
    const [invoiceLoading, setInvoiceLoading] = useState('');
    const [pfProductDetails, setPfProductDetails] = useState(null);
    const [pendingAddOn, setPendingAddOn] = useState(null);
    const [editingItemId, setEditingItemId] = useState(null);
    const [cartTotalWithBestPrice, setCartTotalWithBestPrice] = useState("0.00");
    const [submissionType, setSubmissionType] = useState("PBCO")
    const wrapperRef = useRef(null);
    const skipEffectRef = useRef(false);
    const [priceModified, setPriceModified] = useState(false);

    const [implantLoading, setImplantLoading] = useState(false);
    const [addOnState, setAddOnState] = useState({});
    const [noneSelected, setNoneSelected] = useState(false);

    const { product } = productDetails || {};

    const isSterile = pfProductDetails?.description?.toLowerCase().includes('sterile') || pfProductDetails?.product_name?.toLowerCase().includes('sterile') || false;

    const [isOverrideRequested, setIsOverrideRequested] = useState(false);
    const [openEditItem, setOpenEditItem] = useState(false)
    const [openPfOnly, setOpenPfOnly] = useState(false)
    const [openPfWithExpanded, setOpenPfWithExpanded] = useState(false)
    const [openPfCodeImplantsAddons, setOpenPfCodeImplantsAddons] = useState(false)
    const [openPfImplantsAddons, setOpenPfImplantsAddons] = useState(false)

    const [hiddenModal, setHiddenModal] = useState(null);

    const [lotError, setLotError] = useState(false);

    const handleClosePfCodeImplantsAddons = () => {
        setOpenPfCodeImplantsAddons(false)
    }

    const handleClosePfImplantsAddons = () => {
        setOpenPfImplantsAddons(false)
    }

    const selectedCustomer = customers?.find(customer =>
        String(customer.number) === String(selectedFacility) ||
        String(customer.name) === String(selectedFacility) || String(customer.fusion_facility_id) === String(selectedFacility)
    );

    const selectedFacilityName = selectedCustomer?.name || '';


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


    const handleClickOpenEditItem = async (partId, externalItem = null, mode = 'edit') => {
        let selectedItem = externalItem || cartItems.find(item => item.partId === partId);
        if (!selectedItem) return;

        const getPrice = (primary, fallback) => {
            const validPrimary = Number(primary);
            if (!isNaN(validPrimary) && validPrimary > 0) return validPrimary.toFixed(2);
            const validFallback = Number(fallback);
            return !isNaN(validFallback) ? validFallback.toFixed(2) : '0.00';
        };

        const updatedProductDetails = {
            ...selectedItem,
            price: getPrice(selectedItem?.unit_price, selectedItem?.price),
            default_unit_price: getPrice(selectedItem?.unit_price, selectedItem?.price),
            product_name: selectedItem?.description || selectedItem?.product_name || '',
            num: selectedItem?.product_number || selectedItem?.num || '',
            image: selectedItem?.image || '',
            qnt: selectedItem?.qnt ?? 1,
            lot_num: selectedItem?.lot_num || ''
        };

        if (Number(selectedItem?.total_price) === 0) {
            updatedProductDetails.price = "0.00";
            updatedProductDetails.default_unit_price = "0.00";
        }

        setPfProductDetails(updatedProductDetails);

        if (mode === 'edit') {
            setEditingItemId(partId);
        } else {
            setEditingItemId(null);
        }

        setOpenEditItem(true);
    };


    const handleCloseModal = () => {
        const isExistingAddOn = cartItems.some(
            item => item.product_number === pendingAddOnCode
        );

        if (pendingAddOnCode && !isExistingAddOn) {
            setAddOnState(previousAddOnRef.current);
            Object.entries(previousAddOnRef.current).forEach(([code, value]) => {
                setValue(code, value, { shouldDirty: true, shouldValidate: true });
            });
        }

        setPendingAddOnCode(null);
        setOpenEditItem(false);
    };



    const handleClickCloseEditItem = () => {
        setOpenEditItem(false)
    }

    const handleClickOpenPfCodeOnly = () => {
        setOpenPfOnly(true)
    }

    const closePfCodeOnly = () => {
        setOpenPfOnly(false);
        if (hiddenModal === 'PfWithExpanded') {
            setOpenPfWithExpanded(true);
            setHiddenModal(null);
        }
    };

    const closePfWithExpanded = () => {
        setOpenPfWithExpanded(false);
        if (hiddenModal === 'PfCodeOnly') {
            setOpenPfOnly(true);
            setHiddenModal(null);
        }
    };



    const handleClickOpenPfWithExpanded = () => {
        setOpenPfWithExpanded(true)
    }


    const handleYesClickInPfCodeOnly = () => {
        skipEffectRef.current = true;
        lastValidBaseRef.current = currentSelectionRef.current;

        if (priceModified) {
            let filteredCartTotal = 0;

            if (Array.isArray(cartItems) && cartItems.length > 0) {
                filteredCartTotal = cartItems.reduce((sum, item) => {
                    if (item.product_type !== 'Normal' || item.item_type !== 'Normal') {
                        const itemTotal = Number(item.total_price) || 0;
                        return sum + itemTotal;
                    }
                    return sum;
                }, 0);
            }

            const excludedTotal = cartItems.reduce((sum, item) => {
                if (item.product_type === 'Normal' && item.item_type === 'Normal') {
                    return sum + (Number(item.total_price) || 0);
                }
                return sum;
            }, 0);

            filteredCartTotal = Math.max(filteredCartTotal - excludedTotal, 0);

            const currentPrice = Number(price) || 0;
            const total = (filteredCartTotal + currentPrice).toFixed(2);
            if (manualPrice > 0) {
                const manualTotal = Number(manualPrice) + Number(filteredCartTotal);
                setPrice(manualTotal.toFixed(2));
                setCartTotalWithBestPrice(manualTotal.toFixed(2));

            } else {
                setCartTotalWithBestPrice(total);
                setPrice(total);
            }

            const updatedCartItems = (Array.isArray(cartItems) ? cartItems : []).map(item => ({
                ...item,
                total_price: 0
            }));
            setCartItems(updatedCartItems);
        } else {
            updateCartTotalWithBestPrice(product, cartItems);
        }
        closePfCodeOnly();
    };

    const handleYesClickInPfWithExpanded = () => {
        skipEffectRef.current = true;
        lastValidBaseRef.current = currentSelectionRef.current

        if (priceModified) {

            let filteredCartTotal = 0;

            if (Array.isArray(cartItems) && cartItems.length > 0) {
                filteredCartTotal = cartItems.reduce((sum, item) => {
                    if (item.product_type !== 'Normal' || item.item_type !== 'Normal') {
                        const itemTotal = Number(item.total_price) || 0;
                        return sum + itemTotal;
                    }
                    return sum;
                }, 0);
            }
            const excludedTotal = cartItems.reduce((sum, item) => {
                if (item.product_type === 'Normal' && item.item_type === 'Normal') {
                    return sum + (Number(item.total_price) || 0);
                }
                return sum;
            }, 0);

            filteredCartTotal = Math.max(filteredCartTotal - excludedTotal, 0);

            const currentPrice = Number(price) || 0;
            const total = (filteredCartTotal + currentPrice).toFixed(2);
            if (manualPrice > 0) {
                const manualTotal = Number(manualPrice) + Number(filteredCartTotal);
                setPrice(manualTotal.toFixed(2));
                setCartTotalWithBestPrice(manualTotal.toFixed(2));

            } else {
                setCartTotalWithBestPrice(total);
                setPrice(total);
            }
            const updatedCartItems = (Array.isArray(cartItems) ? cartItems : []).map(item => ({
                ...item,
                total_price: 0
            }));
            setCartItems(updatedCartItems);
        } else {
            updateCartTotalWithBestPrice(product, cartItems);
        }
        closePfWithExpanded();
    };


    const handleClosePfCodeOnlyWithReset = () => {
        setOpenPfOnly(false);
        skipEffectRef.current = true;

        const bestPrice = Number(product?.best_price) || 0;
        const currentPrice = Number(price) || 0;
        const currentCartTotal = Number(cartTotalWithBestPrice) || 0;
        const manual = Number(manualPrice) || 0;

        let basePrice;
        if (priceModified) {
            if (currentPrice === 0 && currentCartTotal === 0) {
                basePrice = manual;
            } else {
                basePrice = currentPrice;
            }
        } else {
            basePrice = bestPrice;
        }
        setCartTotalWithBestPrice(basePrice.toFixed(2));
        setPrice(basePrice.toFixed(2));

        const updatedCartItems = cartItems.map(item => ({
            ...item,
            total_price: 0
        }));

        setCartItems(updatedCartItems);
        if (hiddenModal === 'PfWithExpanded') {
            setOpenPfWithExpanded(true);
            setHiddenModal(null);
        }
    };

    const handleNoClickInPfCodeOnly = () => {
        handleClosePfCodeOnlyWithReset();
    };

    const handleNoClickInPfWithExpanded = () => {
        handleClosePfWithExpandedWithReset();
    };


    const handleClosePfWithExpandedWithReset = () => {

        setOpenPfWithExpanded(false);
        skipEffectRef.current = true;

        const bestPrice = Number(product?.best_price) || 0;
        const currentPrice = Number(price) || 0;
        const currentCartTotal = Number(cartTotalWithBestPrice) || 0;
        const manual = Number(manualPrice) || 0;

        let basePrice;
        if (priceModified) {
            if (currentPrice === 0 && currentCartTotal === 0) {
                basePrice = manual;
            } else {
                basePrice = currentPrice;
            }
        } else {
            basePrice = bestPrice;
        }

        setCartTotalWithBestPrice(basePrice.toFixed(2));
        setPrice(basePrice.toFixed(2));

        const updatedCartItems = cartItems.map(item => ({
            ...item,
            total_price: 0
        }));
        setCartItems(updatedCartItems);
        if (hiddenModal === 'PfCodeOnly') {
            setOpenPfOnly(true);
            setHiddenModal(null);
        }
    };

    const prevInvoiceRef = useRef(invoiceFormat);

    useEffect(() => {
        if (skipInvoiceEffect.current) {
            skipInvoiceEffect.current = false;
            prevInvoiceRef.current = invoiceFormat;
            return;
        }

        if (!Array.isArray(cartItems) || cartItems.length === 0) {
            prevInvoiceRef.current = invoiceFormat;
            return;
        }

        const prev = prevInvoiceRef.current;
        const curr = invoiceFormat;

        const was3rdOr4th = prev === 'PBCI' || prev === 'PIO';
        const is1stOr2nd = curr === 'PBCO' || curr === 'PBCD';

        if (was3rdOr4th && is1stOr2nd) {
            if (curr === 'PBCO') {
                if (openPfWithExpanded) {
                    setOpenPfWithExpanded(false);
                    setHiddenModal('PfWithExpanded');
                }
                handleClickOpenPfCodeOnly();
            } else if (curr === 'PBCD') {
                if (openPfOnly) {
                    setOpenPfOnly(false);
                    setHiddenModal('PfCodeOnly');
                }
                handleClickOpenPfWithExpanded();
            }
        }

        prevInvoiceRef.current = invoiceFormat;
    }, [invoiceFormat]);


    const handleIncrement = () => {
        setQuantity(prev => {
            const updated = prev + 1;
            return updated;
        });
    };

    const handleDecrement = () => {
        setQuantity(prev => {
            const updated = prev > 1 ? prev - 1 : 1;
            return updated;
        });
    };

    useEffect(() => {
        if (priceModified) {
            if (invoiceFormat === 'PIO' && !openPfImplantsAddons) {
                setPrice('0.00');
            } else if (Number(cartTotalWithBestPrice) > 0) {
                setPrice(cartTotalWithBestPrice)
            } else if (cartItems.length === 0) {
                setPrice(manualPrice)
            } else if (invoiceFormat === 'PBCI' && cartItems.length !== 0) {
                setPrice(manualPrice)
            }
            return;
        }
        if (invoiceFormat === 'PIO' && !openPfImplantsAddons) {
            setPrice('0.00');
        } else if (Number(cartTotalWithBestPrice) > 0) {
            setPrice(Number(cartTotalWithBestPrice).toFixed(2));
        } else if (product?.best_price) {
            setPrice(Number(product.best_price).toFixed(2));
        }
    }, [productDetails, cartTotalWithBestPrice, invoiceFormat]);


    const updateCartTotalWithBestPrice = (product, cartItems) => {
        if (!product || !Array.isArray(cartItems) || cartItems.length === 0) {
            setCartTotalWithBestPrice("0.00");
            return;
        }

        const validInvoiceFormats = ['PBCD', 'PBCO'];
        const isValidInvoice = validInvoiceFormats.includes(invoiceFormat);

        if (!isValidInvoice) {
            setCartTotalWithBestPrice("0.00");
            return;
        }

        const cartTotal = cartItems.reduce((sum, item) => sum + (Number(item.total_price) || 0), 0);
        const basePrice = priceModified ? Number(price) : Number(product?.best_price) || 0;
        const total = (cartTotal + basePrice).toFixed(2);
        setCartTotalWithBestPrice(total);
        const updatedCartItems = cartItems.map(item => ({
            ...item,
            total_price: 0
        }));

        setCartItems(updatedCartItems);

    };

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
        invoiceFormat: 'PBCO',

    })

    useEffect(() => {
        const current = watch('invoiceFormat');
        if (!current) {
            setValue('invoiceFormat', 'PBCO');
            setInvoiceFormat('PBCO');
        }
    }, []);


    const handleProductDetail = async (e, partNumber) => {
        e.preventDefault();
        try {
            setImplantLoading(true);

            const customerName = selectedFacilityName || '';

            const res = await productsArray.fetchLapiLockProductDetails({
                productNumber: partNumber,
                customerName: customerName,
                itemLine: invoiceFormat,
                fusionFacilityId: selectedCustomer?.fusion_facility_id || ''
            });


            if (res?.messageCode === 200 && res?.messageType === 'success') {
                let productData = res?.data?.products_details;
                productData = {
                    ...productData,
                    default_unit_price: Number(productData.price).toFixed(2)
                };
                setPfProductDetails(productData);
                setEditingItemId(null);
                handleClickOpenEditItem(productData.partId, productData, 'add');

            }
        } finally {
            setImplantLoading(false);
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

    const [addLoading, setAddLoading] = useState(false);
    const handleAddOrEditCartItem = async () => {
        const productNum = pfProductDetails?.num || '';

        if (isSterile && !pfProductDetails?.lot_num?.trim()) {
            setLotError(true);
            return;
        }

        setLotError(false);

        const inImplants = implantsProducts.some(item => item.product_num === productNum);
        const inAddOns = allAddOns.some(item => item.code === productNum);

        let item_type = 'Unknown';
        if (inAddOns) {
            item_type = 'Add-ons';
        } else if (inImplants) {
            item_type = 'Implant';
        }


        const newItem = {
            product_type: 'PercuFix',
            item_type: item_type,
            partId: pfProductDetails?.partId,
            product_number: pfProductDetails?.num,
            product_name: pfProductDetails?.description,
            upc: pfProductDetails?.upc,
            qnt: Number(pfProductDetails?.qnt),
            image: pfProductDetails?.image,
            unit_price: Number(pfProductDetails?.price),
            availability: pfProductDetails?.availability,
            uom: pfProductDetails?.uom,
            note: '',
            lot_num: pfProductDetails?.lot_num || '',
            total_price: Number(pfProductDetails?.price) * Number(pfProductDetails?.qnt),
            default_unit_price: Number(pfProductDetails?.default_unit_price).toFixed(2) || "0.00"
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
        if (addLoading) return;

        const hasImplantItem = cartItems.some(item => item.item_type === "Implant");
        const hasAddOnItem = cartItems.some(item => item.item_type === "Add-ons");
        if (!(hasImplantItem && (hasAddOnItem || noneSelected))) {
            toast.error("No line item selected. At least one Implant or Add-ons item must be selected to continue.");
            return;
        }
        try {
            setAddLoading(true);

            const productItem = {
                product_type: "Normal",
                item_type: "Normal",
                partId: product?.partId,
                product_number: product?.num,
                product_name: product?.description,
                upc: "",
                qnt: quantity,
                image: product?.image,
                unit_price: price,
                availability: productDetails?.total?.avl_for_sale === undefined ? 0 : productDetails?.total?.avl_for_sale,
                uom: product?.uom,
                lot_num: "",
                note: "",
                total_price: price,
                default_unit_price: Number(product?.best_price).toFixed(2)
            };

            const updatedCartItems = [...cartItems, productItem];

            const res = await productsArray.addToCartLapiLockProduct(updatedCartItems, submissionType, soNum)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                if (router?.query?.so_num) {
                    billFacility.fetchEditItem(router?.query?.so_num)
                }
                billFacility.fetchBillFacilities()
                handleCloseWithReset()
            }
        } finally {
            setAddLoading(false);
        }
    };


    useEffect(() => {
        const vals = getValues ? getValues() : {};
        const init = {};
        (allAddOns || []).forEach(a => {
            init[a.code] = !!vals[a.code];
        });
        setAddOnState(init);
        setNoneSelected(!!vals.none);
    }, [allAddOns]);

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

    const previousAddOnRef = useRef({});
    const [pendingAddOnCode, setPendingAddOnCode] = useState(null);

    const handleAddOnToggle = async (code, checked, event) => {
        previousAddOnRef.current = { ...addOnState };

        setAddOnState(prev => ({ ...prev, [code]: checked }));
        setValue(code, checked, { shouldDirty: true, shouldValidate: true });

        if (checked) {
            try {
                setAddOnLoading(code);
                if (noneSelected) {
                    setNoneSelected(false);
                    setValue('none', false, { shouldDirty: true, shouldValidate: true });
                }

                setPendingAddOnCode(code);

                await handleProductDetail(event, code);

                setOpenEditItem(true);
            } finally {
                setAddOnLoading('');
            }
        } else {
            const item = cartItems.find(i => i.product_number === code);
            if (item) handleRemoveCartItem(item.partId);
        }
    };


    const [llProductResponse, setPfProductResponse] = useState(null)

    const handleRemoveCartItem = (partId) => {
        setCartItems(prevItems =>
            prevItems.filter(item => item.partId !== partId)
        );
    };

    const lastFetchKey = useRef(null)


    useEffect(() => {
        switch (invoiceFormat) {
            case 'PBCI':
                setSubmissionType('PBCI');
                break;
            case 'PBCO':
                setSubmissionType('PBCO');
                break;
            case 'PIO':
                setSubmissionType('PIO');
                break;
            case 'PBCD':
                setSubmissionType('PBCD');
                break;
            default:
                setSubmissionType('Unknown');
        }
    }, [invoiceFormat]);


    const lastValidBaseRef = useRef('PBCO');
    const currentSelectionRef = useRef('PBCO');
    const skipInvoiceEffect = useRef(false);
    const last3rd4thRef = useRef(null);

    useEffect(() => {
        if (skipInvoiceEffect.current) {
            skipInvoiceEffect.current = false;
            return;
        }

        const prev = currentSelectionRef.current;
        const curr = invoiceFormat;

        if (!prev && curr === "PBCO") {
            currentSelectionRef.current = "PBCO";
            lastValidBaseRef.current = null;
            return;
        }

        if (prev && prev !== curr) {
            lastValidBaseRef.current = prev;
            currentSelectionRef.current = curr;
        }
    }, [invoiceFormat]);

    const updateSelectionRefs = (newFormat) => {
        const prev = currentSelectionRef.current;
        if (prev && prev !== newFormat) {
            lastValidBaseRef.current = prev;
        }
        currentSelectionRef.current = newFormat;
    };


    const handleProceedCodeClickImplantsAddOns = () => {
        if (llProductResponse) {
            updateCartItemPrices(llProductResponse)
            const currentPrice = priceModified
                ? Number(price) || 0
                : Number(product?.best_price || 0);

            let filteredCartTotal = 0;

            if (Array.isArray(cartItems) && cartItems.length > 0) {
                filteredCartTotal = cartItems.reduce((sum, item) => {
                    if (item.product_type !== 'Normal' || item.item_type !== 'Normal') {
                        const itemTotal = Number(item.unit_price) || 0;
                        return sum + itemTotal;
                    }
                    return sum;
                }, 0);
            }

            if (priceModified) {
                const excludedTotal = cartItems.reduce((sum, item) => {
                    if (item.product_type === 'Normal' && item.item_type === 'Normal') {
                        return sum + (Number(item.total_price) || 0);
                    }
                    return sum;
                }, 0);

                filteredCartTotal = Math.max(filteredCartTotal - excludedTotal, 0);
                const total = (filteredCartTotal + currentPrice).toFixed(2);
                const difference = (currentPrice - filteredCartTotal).toFixed(2)
                if (difference < 0) {
                    setCartTotalWithBestPrice(currentPrice);
                    setPrice(currentPrice);
                } else {
                    setCartTotalWithBestPrice(difference);
                    setPrice(difference);
                }

            } else {
                const currentPrice = priceModified ? Number(price) : Number(product?.best_price || 0);
                setCartTotalWithBestPrice(currentPrice.toFixed(2));
            }


        }
        updateSelectionRefs(invoiceFormat);

        if (invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD') {
            lastValidBaseRef.current = invoiceFormat;
        }
    }

    const handleCancelCodeClickImplantsAddOns = () => {
        skipInvoiceEffect.current = true;

        const revertTo = lastValidBaseRef.current;
        setInvoiceFormat(revertTo);
        setValue('invoiceFormat', revertTo);

        setOpenPfCodeImplantsAddons(false);
    }

    const handleCancelPercuFixNo = () => {
        skipInvoiceEffect.current = true;

        const is1stOr2nd = invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD';
        const revertTo = is1stOr2nd ? lastValidBaseRef.current : (last3rd4thRef.current || lastValidBaseRef.current);


        setInvoiceFormat(revertTo);
        setValue('invoiceFormat', revertTo);

        setOpenPfOnly(false);
        currentSelectionRef.current = revertTo;

    }

    const handleCancelSecondOption = () => {
        skipInvoiceEffect.current = true;

        const is1stOr2nd = invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD';
        const revertTo = is1stOr2nd ? lastValidBaseRef.current : (last3rd4thRef.current || lastValidBaseRef.current);


        setInvoiceFormat(revertTo);
        setValue('invoiceFormat', revertTo);

        setOpenPfWithExpanded(false);
        currentSelectionRef.current = revertTo;
    }

    const handleProceedClickImplantsAddOns = () => {
        if (llProductResponse) {
            updateCartItemPrices(llProductResponse)
            const currentPrice = priceModified ? Number(price) : Number(product?.best_price || 0);
            setCartTotalWithBestPrice(currentPrice.toFixed(2));
        }
        updateSelectionRefs(invoiceFormat);

        if (invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD') {
            lastValidBaseRef.current = invoiceFormat;
        }
    }

    const handleCancelClickImplantsAddOns = () => {
        skipInvoiceEffect.current = true;


        const revertTo = lastValidBaseRef.current;
        setInvoiceFormat(revertTo);
        setValue('invoiceFormat', revertTo);
        setPrice(manualPrice)
        setOpenPfImplantsAddons(false);
    }


    useEffect(() => {
        if (skipInvoiceEffect.current) {
            skipInvoiceEffect.current = false;
            return;
        }

        const prev = lastValidBaseRef.current;
        const is3rdOr4th = invoiceFormat === 'PBCI' || invoiceFormat === 'PIO';
        const is1stOr2nd = invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD';

        const switchingBetween3rdAnd4th =
            (prev === 'PBCI' && invoiceFormat === 'PIO') ||
            (prev === 'PIO' && invoiceFormat === 'PBCI');

        if (switchingBetween3rdAnd4th) {
            currentSelectionRef.current = invoiceFormat;
            return;
        }

        if (is1stOr2nd) {
            currentSelectionRef.current = invoiceFormat;
            return;
        }

        const fromBaseTo3rdOr4th =
            (prev === 'PBCO' || prev === 'PBCD') && is3rdOr4th;

        if (fromBaseTo3rdOr4th && Array.isArray(cartItems) && cartItems.length > 0) {
            const productNumbers = cartItems.map(item => item.product_number).filter(Boolean);
            const currentKey = JSON.stringify({ invoiceFormat, selectedFacilityName, productNumbers });

            if (lastFetchKey.current === currentKey) {
                lastValidBaseRef.current = invoiceFormat;
                return;
            }

            lastFetchKey.current = currentKey;

            const fetchData = async () => {
                try {
                    setInvoiceLoading(true);
                    const res = await productsArray.fetchLapiLockProductDetails({
                        products: productNumbers,
                        customerName: selectedFacilityName,
                        itemLine: invoiceFormat,
                        customerNumber: selectedCustomer?.number || ''
                    });

                    if (res?.messageCode === 200 && res?.messageType === 'success') {
                        setPfProductResponse(res);

                        if (invoiceFormat === 'PBCI' || invoiceFormat === 'PBCD') {
                            setOpenPfCodeImplantsAddons(true);
                        } else {
                            setOpenPfImplantsAddons(true);
                        }

                        currentSelectionRef.current = invoiceFormat;
                    }
                } catch (err) {
                    console.error('Failed to fetch PercuFix product details:', err);
                }
                finally {
                    setInvoiceLoading(false);
                }
            };

            fetchData();
        } else {
            currentSelectionRef.current = invoiceFormat;
        }
    }, [invoiceFormat, selectedFacilityName]);



    useEffect(() => {
        const is3rdOr4th = invoiceFormat === 'PBCI' || invoiceFormat === 'PIO';
        if (is3rdOr4th) {
            last3rd4thRef.current = invoiceFormat;
        }
    }, [invoiceFormat]);


    useEffect(() => {
        if (invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD') {
            lastFetchKey.current = null;
        }
    }, [invoiceFormat]);


    const updateCartItemPrices = (res) => {
        if (!res?.data?.products_default_price) return

        const productData = res?.data.products_default_price
        setCartItems(prevCartItems =>
            prevCartItems.map(item => {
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
        )
        const currentPrice = priceModified ? Number(price) : Number(product?.best_price || 0);
        setCartTotalWithBestPrice(currentPrice.toFixed(2));
        if (openPfCodeImplantsAddons) {
            handleClosePfCodeImplantsAddons()
        } else {
            handleClosePfImplantsAddons()
            setPrice('0.00');
        }
    }


    const handleCloseWithReset = () => {
        setCartItems([]);
        setIsOverrideRequested(false);
        setSearchImplantTerm('');
        lastFetchKey.current = null;
        setCartTotalWithBestPrice('0.00');
        setPriceModified(false);
        setManualPrice('0.00')
        setInvoiceFormat('PBCO')
        const resetValues = {
            invoiceFormat: 'PBCO',
            none: false,
            ...(allAddOns?.reduce((acc, curr) => {
                acc[curr.code] = false;
                return acc;
            }, {}))
        };

        reset(resetValues);

        setNoneSelected(false);
        const clearedAddOns = (allAddOns || []).reduce((acc, curr) => {
            acc[curr.code] = false;
            return acc;
        }, {});
        setAddOnState(clearedAddOns);
        handleClose();
    };

    return (
        <div>

            <Dialog
                className="lg-modal-popup"
                open={open}
                aria-labelledby='customized-dialog-title'
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'visible',
                        visibility: hiddenModal ? 'hidden' : 'visible',
                        pointerEvents: hiddenModal ? 'none' : 'auto',
                    }
                }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCloseWithReset()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseWithReset}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={10} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo' xs={12} sm={6} lg={6}>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{product?.description}</Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{product?.num}</Typography>

                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>
                                ${
                                    invoiceFormat === 'PIO'
                                        ? '0.00'
                                        : (Number(cartTotalWithBestPrice) ? Number(cartTotalWithBestPrice).toFixed(2) : Number(product?.best_price || 0).toFixed(2))
                                }
                            </Typography>

                            <Box className="product-image" sx={{ width: '100%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    product?.image
                                        ? productDetails?.product?.image
                                        :
                                        '/images/products/image-placeholder-icon.png'
                                } alt="Product" width="100%" />
                            </Box>
                            <Box className='surgery-list' sx={{ mb: 5 }}>
                                <Typography className='required-title' variant="body2" sx={{ fontSize: '16px', mb: 1, mt: 1, fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                    How Does the Facility Require the Invoice To Be Formatted? {invoiceLoading ? (
                                        <CircularProgress
                                            size={18}
                                            sx={{ ml: 1 }}
                                        />
                                    ) : (
                                        <Icon icon="mdi:asterisk" fontSize={20} />
                                    )}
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
                                                }
                                                }
                                            >
                                                <FormControlLabel
                                                    value="PBCO"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'cxenter', gap: 1 }}>
                                                            PercuFix Billing Code Only
                                                            <Tooltip title='The only line item included will be the PercuFix Billing code.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="PBCD"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            PercuFix Billing Code Only w/ Expanded Description
                                                            <Tooltip title='The only line item included will be the PercuFix Billing code. The description will include quantities of all implants/add-ons selected.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="PBCI"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            PercuFix Billing Code and Implants/Add-Ons
                                                            <Tooltip title='Each part will appear as a separate line item with individual pricing.' placement='top'>
                                                                <Icon icon="mdi:information" fontSize={18} />
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />

                                                <FormControlLabel
                                                    value="PIO"
                                                    control={<Radio />}
                                                    label={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            Implants/Add-Ons Only
                                                            <Tooltip title='Each part will appear as a separate line item with individual pricing. The PercuFix Billing code will be hidden.' placement='top'>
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
                                            // endAdornment: (
                                            //     <InputAdornment position="end">
                                            //         <IconButton color="inherit">
                                            //             <Icon icon="mdi:search" />
                                            //         </IconButton>
                                            //     </InputAdornment>
                                            // )
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    {implantLoading ? (
                                                        <CircularProgress size={18} />
                                                    ) : (
                                                        <IconButton color="inherit">
                                                            <Icon icon="mdi:search" />
                                                        </IconButton>
                                                    )}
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
                                                    <IconButton onClick={() => handleClickOpenEditItem(product?.partId, null, 'edit')} sx={{
                                                        background: '#FF8510', color: '#fff', '&:hover': {
                                                            background: '#FF8510'
                                                        }
                                                    }}>
                                                        <Icon icon="mdi:square-edit-outline" />
                                                    </IconButton>
                                                    <IconButton onClick={() => handleRemoveCartItem(product?.partId)} sx={{
                                                        background: '#E42728', color: '#fff', '&:hover': {
                                                            background: '#E42728'
                                                        }
                                                    }}>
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

                                {invoiceFormat !== 'PIO' &&
                                    isPriceLocked === 1 &&
                                    !(myRole === 1 || myRole === 16) && (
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
                                            setPriceModified(true);
                                            setManualPrice(val);
                                        }
                                    }}
                                    onFocus={(e) => e.target.select()}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                        inputMode: 'decimal',
                                        readOnly: (() => {
                                            if ((invoiceFormat === 'PIO')) {
                                                return true;
                                            }
                                            if (isPriceLocked === 1) {
                                                if (myRole === 1 || myRole === 16) return false;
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
                                                                    <IconButton onClick={() => handleClickOpenEditItem(matchingCartItem.partId)} sx={{
                                                                        background: '#FF8510', color: '#fff', ml: 2, '&:hover': {
                                                                            background: '#FF8510'
                                                                        }
                                                                    }} size="small">
                                                                        <Icon icon="mdi:square-edit-outline" fontSize={18} />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        }
                                                        // control={
                                                        //     <Checkbox
                                                        //         checked={!!addOnState[addOn.code]}
                                                        //         onChange={(e) => {
                                                        //             const checked = e.target.checked;
                                                        //             field.onChange(checked);
                                                        //             handleAddOnToggle(addOn.code, checked, e);
                                                        //         }}
                                                        //         sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                        //     />
                                                        // }
                                                        control={
                                                            addOnLoading === addOn.code ? (
                                                                <CircularProgress size={20} />
                                                            ) : (
                                                                <Checkbox
                                                                    checked={!!addOnState[addOn.code]}
                                                                    onChange={(e) => {
                                                                        const checked = e.target.checked;
                                                                        field.onChange(checked);
                                                                        handleAddOnToggle(addOn.code, checked, e);
                                                                    }}
                                                                    sx={{ '& .MuiSvgIcon-root': { color: 'black', borderColor: 'black' } }}
                                                                />
                                                            )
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
                                                            field.onChange(checked);
                                                            handleNoneToggle(checked);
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
                    <Button variant='contained' color='warning' type='submit' onClick={handleAdd} disabled={addLoading}
                    >
                        {addLoading ? (
                            <>
                                <CircularProgress size={20} sx={{ color: "#fff", mr: 1 }} />
                                Adding...
                            </>
                        ) : (
                            "Add"
                        )}</Button>
                </DialogActions >
            </Dialog >



            {/* EDIT ITEM MODAL */}
            <Dialog
                className="lg-modal-popup"
                open={openEditItem}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick' || reason === 'escapeKeyDown') {
                        handleCloseModal()
                    }
                }}
                disableEscapeKeyDown
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton
                        className="cus-secondary-greenclose"
                        aria-label="close"
                        onClick={handleCloseModal}
                    >
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{pfProductDetails?.product_name}  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{pfProductDetails?.num}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(pfProductDetails?.default_unit_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    (() => {
                                        const image = pfProductDetails?.image
                                        if (!image) return '/images/products/image-placeholder-icon.png'
                                        if (image) return image
                                        return image
                                    })()
                                } alt="Product" width="100%" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{pfProductDetails?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>Availability: {pfProductDetails?.availability}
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

                                {invoiceFormat !== 'PBCO' && invoiceFormat !== 'PBCD' ? (
                                    <>
                                        {isPriceLocked === 1 &&
                                            !(myRole === 1 || myRole === 16) && (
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
                                    value={pfProductDetails?.price ?? ''}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '' || !isNaN(Number(val))) {
                                            setPfProductDetails(prev => ({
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
                                            if (invoiceFormat === 'PBCO' || invoiceFormat === 'PBCD') {
                                                return true;
                                            }

                                            if (isPriceLocked === 1) {
                                                if (myRole === 1 || myRole === 16) return false;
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
                                        if (pfProductDetails?.qnt > 1) {
                                            setPfProductDetails(prev => ({
                                                ...prev,
                                                qnt: prev.qnt - 1
                                            }));
                                        }
                                    }}
                                    disabled={pfProductDetails?.qnt === 1}
                                    sx={{ color: pfProductDetails?.qnt === 1 ? 'grey.400' : 'error.main' }}
                                >
                                    <Icon icon="mdi:minus-thick" />
                                </IconButton>

                                <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                    {pfProductDetails?.qnt}
                                </Typography>

                                <IconButton
                                    className="decrement-sign"
                                    size="small"
                                    onClick={() => {
                                        setPfProductDetails(prev => ({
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
                                Lot # {isSterile && <span className='astrick-sign'>*</span>}
                            </Typography>
                            <Box className="lot" sx={{ mb: 5 }} >
                                <CustomTextField
                                    value={pfProductDetails?.lot_num || ''}
                                    onChange={(e) => {
                                        setLotError(false);
                                        setPfProductDetails(prev => ({
                                            ...prev,
                                            lot_num: e.target.value
                                        }))
                                    }}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    error={lotError}
                                    helperText={lotError ? 'Lot number is required' : ''}
                                    inputProps={{
                                        min: '0',
                                        style: { paddingLeft: '20px' }
                                    }}
                                />
                            </Box>
                            {isSterile && (
                                <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                    For multiple quantities, enter lot #'s in a comma-separated list
                                </Typography>
                            )}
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



            {/* PBCO */}
            <Dialog
                className="lg-modal-popup"
                open={openPfOnly}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCancelPercuFixNo()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Warning: Implant and Add-On Pricing Adjustment Needed
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCancelPercuFixNo}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "PercuFix Code Only".
                            This means that individual implants/add-ons will not appear on the facility invoice.<br /><br />
                            Would you like to add the current pricing associated with these implants/add-ons to the  <span id="parent-pf-code"></span> total instead? </Typography>

                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' type='submit' onClick={handleYesClickInPfCodeOnly}> Yes </Button>
                    <Button variant='outlined' color='warning' onClick={handleNoClickInPfCodeOnly}> No </Button>
                </DialogActions >
            </Dialog >


            {/* PBCD */}
            <Dialog
                className="lg-modal-popup"
                open={openPfWithExpanded}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCancelSecondOption()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Action Needed: Implant/Add-On Pricing Adjustment
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCancelSecondOption}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "PercuFix Code Only w/ Expanded Description"<br /><br />
                            This means that individual implants/add-ons will not have associated pricing on the facility invoice.<br /><br />
                            Would you like to add the current pricing associated with these implants/add-ons to the <span id="parent-pf-code-2nd-popup"></span> total instead? </Typography>

                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' type='submit' onClick={handleYesClickInPfWithExpanded} > Yes </Button>
                    <Button variant='outlined' color='warning' onClick={handleNoClickInPfWithExpanded}> No </Button>
                </DialogActions >
            </Dialog >


            {/* PBCI */}
            <Dialog
                className="lg-modal-popup"
                open={openPfCodeImplantsAddons}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCancelCodeClickImplantsAddOns()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Action Needed: Implant/Add-On Pricing Adjustment
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCancelCodeClickImplantsAddOns}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "PercuFix Code and Implants/Add-Ons." This means that individual implants will appear on the facility invoice with their associated pricing.<br /><br />
                            Currently, all selected implants and add-ons are priced at $0. To continue, their prices must be restored to the facility's default pricing. <br /><br />
                            Choose Proceed to update the prices and continue, or Cancel to keep your previous selection. </Typography>

                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='outlined' color='warning' onClick={handleCancelCodeClickImplantsAddOns}> Cancel </Button>
                    <Button variant='contained' type='submit' onClick={handleProceedCodeClickImplantsAddOns} > Proceed </Button>
                </DialogActions >
            </Dialog >


            {/* PIO */}
            <Dialog
                className="lg-modal-popup"
                open={openPfImplantsAddons}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCancelClickImplantsAddOns()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Action Needed: Implant/Add-On Pricing Adjustment
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={handleCancelClickImplantsAddOns}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>

                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Typography variant='h6' >You have selected "Implants/Add-Ons." With this option, only the implants
                            and add-ons will appear on the facility invoice at their standard prices; the<br /><br />
                            PercuFix Code will not be included.
                            All selected implants and add-ons are Currently set to $0. To proceed, their prices must be reset to the facility's default pricing, and the PercuFix Code must be priced at $0. <br /><br />

                            Choose proceed to update the prices and continue, or Cancel to keep your previous selection.</Typography>
                    </Grid>

                </DialogContent>
                <DialogActions sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='outlined' type='submit' onClick={handleCancelClickImplantsAddOns} > Cancel </Button>
                    <Button variant='contained' color='warning' onClick={handleProceedClickImplantsAddOns}> Proceed </Button>
                </DialogActions >
            </Dialog >

        </div >
    )
}

export default AddPercufixItemModal