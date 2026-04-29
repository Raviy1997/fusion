import React, { useEffect, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    Checkbox,
    FormControlLabel,
    FormControl,
    RadioGroup,
    Radio,
    Tooltip
} from '@mui/material'
import { Icon } from '@iconify/react'
import CustomTextField from 'src/@core/components/mui/text-field'
import { styled } from '@mui/material/styles'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useCart } from 'src/context/CartContext'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import toast from 'react-hot-toast'
import MetalogixModal from './MetalogixModal'
import { useRouter } from 'next/router'
import { Controller, useForm } from 'react-hook-form'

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

const AddItemSterileModal = ({ open, handleClose, productDetails, onItemAdded, isPriceLocked, myRole, flag, setFlag }) => {
    const product = featuredProducts()
    const billFacility = useBillFacility()
    const router = useRouter()

    const { handleAddToCartWithTracking, updateCartCounts } = useCart();
    const products = productDetails?.products || []
    const conditionalSku = products?.filter(
        item => item?.product?.is_conditional_sku === true
    ) || [];

    const [prices, setPrices] = useState({});
    const [quantity, setQuantity] = useState(1)
    const [lots, setLots] = useState({});
    const [isOverrideRequested, setIsOverrideRequested] = useState(false);
    const [openMetalogix, setOpenMetalogix] = useState(false);
    const [pendingQuantity, setPendingQuantity] = useState(null);
    const [showValidation, setShowValidation] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState({});

    const allograftRequriedFieldProducts = billFacility?.billFacilities?.fb_specific_allograft_subbranches_products || []
    const soNum = router?.query?.so_num

    const isLotInvalid = (key) => {
        const lotValue = lots[key];

        return !lotValue || !lotValue.toString().trim();
    };

    const handleOpenMetalogixModal = (newQty) => {
        setPendingQuantity(newQty);
        setOpenMetalogix(true);
    };

    const handleCloseMetalogixModal = () => {
        setOpenMetalogix(false);
        setPendingQuantity(null);

        setTimeout(() => {
            handleAdd(quantity, true);
        }, 100);
    };

    const handleLotChange = (index, value) => {
        if (value.length > 50) return;

        setLots(prev => ({
            ...prev,
            [index]: value
        }));
    };

    const handleIncrement = () => {
        const newQuantity = quantity + 1;

        setQuantity(newQuantity);
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            const newQuantity = quantity - 1;
            setQuantity(newQuantity);
        }
    };

    const handleUpdateQuantity = () => {
        if (pendingQuantity !== null) {
            const newQty = pendingQuantity + 1;
            setQuantity(newQty);

            setPendingQuantity(null);
            setOpenMetalogix(false);

            setTimeout(() => {
                handleAdd(newQty);
            }, 0);
        }
    };

    useEffect(() => {
        updateCartCounts(billFacility?.billFacilities?.carts)
    }, [billFacility?.billFacilities?.carts])

    const {
        control,
        setValue,
        formState: { errors },
        watch,
        getValues
    } = useForm({})

    // useEffect(() => {
    //     if (!products?.length) return;

    //     setPrices(prevPrices => {
    //         const updatedPrices = { ...prevPrices };

    //         products.forEach((product, index) => {
    //             const isChecked = !!selectedProducts[index];

    //             if (!editedPrices[index]) {
    //                 updatedPrices[index] = getPriceByRule(product, isChecked);
    //             }
    //         });

    //         conditionalSku.forEach((item) => {
    //             const key = item.product?.num;
    //             const isChecked = !!selectedProducts[key];

    //             if (!editedPrices[key]) {
    //                 updatedPrices[key] = getPriceByRule(item, isChecked);
    //             }
    //         });

    //         return updatedPrices;
    //     });

    // }, [products, selectedProducts, conditionalSku, editedPrices]);

    // useEffect(() => {
    //     if (!products?.length) return;

    //     setPrices(prevPrices => {
    //         let hasChanged = false;
    //         const updatedPrices = { ...prevPrices };

    //         products.forEach((product, index) => {
    //             const isChecked = !!selectedProducts[index];

    //             if (!editedPrices[index]) {
    //                 const newPrice = getPriceByRule(product, isChecked);

    //                 if (updatedPrices[index] !== newPrice) {
    //                     updatedPrices[index] = newPrice;
    //                     hasChanged = true;
    //                 }
    //             }
    //         });

    //         (conditionalSku || []).forEach(item => {
    //             const key = item.product?.num;
    //             const isChecked = !!selectedProducts[key];

    //             if (!editedPrices[key]) {
    //                 const newPrice = getPriceByRule(item, isChecked);

    //                 if (updatedPrices[key] !== newPrice) {
    //                     updatedPrices[key] = newPrice;
    //                     hasChanged = true;
    //                 }
    //             }
    //         });

    //         return hasChanged ? updatedPrices : prevPrices;
    //     });

    // }, [products, selectedProducts, conditionalSku, editedPrices]);

    // useEffect(() => {
    //     if (!products?.length) return;

    //     setPrices(prev => {
    //         let hasChanged = false;
    //         const updated = { ...prev };

    //         products.forEach((product, index) => {
    //             if (updated[index] === undefined) {
    //                 const isChecked = !!selectedProducts[index];
    //                 updated[index] = getPriceByRule(product, isChecked);
    //                 hasChanged = true;
    //             }
    //         });

    //         (conditionalSku || []).forEach(item => {
    //             const key = item.product?.num;

    //             if (updated[key] === undefined) {
    //                 const isChecked = !!selectedProducts[key];
    //                 updated[key] = getPriceByRule(item, isChecked);
    //                 hasChanged = true;
    //             }
    //         });

    //         return hasChanged ? updated : prev;
    //     });
    // }, [products, conditionalSku, selectedProducts]);

    useEffect(() => {
        if (!products?.length) return;

        setPrices(prev => {
            let hasChanged = false;
            const updated = { ...prev };

            products.forEach((product, index) => {
                if (updated[index] === undefined) {
                    updated[index] = getPriceByRule(product, false);
                    hasChanged = true;
                }
            });

            (conditionalSku || []).forEach(item => {
                const key = item.product?.num;

                if (updated[key] === undefined) {
                    updated[key] = getPriceByRule(item, false);
                    hasChanged = true;
                }
            });

            return hasChanged ? updated : prev;
        });
    }, [products, conditionalSku]);

    const selectedConditionalSku = getValues('selectedConditionalSku');

    const handleAdd = async () => {
        setShowValidation(true);

        const hasSelectedProduct = Object.values(selectedProducts).some(Boolean);


        const hasInvalidLot =
            products?.some((item, index) => {
                const product = item?.product || {};

                if (product?.is_conditional_sku) return false;

                const lotValue = lots[index];

                return !lotValue || !lotValue.toString().trim();
            }) ||

            (selectedConditionalSku
                ? (() => {
                    const lotValue = lots[selectedConditionalSku];
                    return !lotValue || !lotValue.toString().trim();
                })()
                : false);

        if (!hasSelectedProduct || hasInvalidLot) return;

        const productDataList = products?.filter(item => {
            const product = item?.product || {};
            return product.is_conditional_sku === false;
        }).map((product, index) => {
            const productData = product?.product || {};
            const isSelected = !!selectedProducts[index];

            const dynamicType = isSelected ? 'Normal' : 'Sterile';
            const dynamicImplantType = isSelected ? 'Normal' : 'Implant';

            return {
                product_type: dynamicType,
                item_type: dynamicImplantType,

                partId: productData?.partId,
                product_number: productData?.num,
                product_name: productData?.description,
                upc: productData?.upc,

                qty: quantity || 1,
                unit_price: Number(prices[index] || 0),
                total_price: Number(prices[index] || 0) * (quantity || 1),

                availability: product?.total?.avl_for_sale || 0,
                uom: productData?.uom || '',

                lot_num: lots[index] || '',
                note: '',
                default_unit_price: isSelected
                    ? Number(productData?.best_price || 0).toFixed(2)
                    : Number(productData?.static_price || 0).toFixed(2),

                product_image: productData?.image || '',
                so_num: soNum || '',
                parentItemId: productData?.parentItemId || '',
                is_included_on_facility_invoice: isSelected,
                is_conditional_sku: productData?.is_conditional_sku || false,
                is_parent_item: productData?.is_parent_item || false
            };
        });

        const selectedConditional = products.find(
            item => item.product?.num === selectedConditionalSku
        );

        const conditionalDataList = selectedConditional
            ? [selectedConditional].map((item) => {
                const productData = item?.product || {};
                const key = productData?.num;

                const isSelected = !!selectedProducts[key];

                const dynamicType = isSelected ? 'Normal' : 'Sterile';
                const dynamicImplantType = isSelected ? 'Normal' : 'Implant';

                return {
                    product_type: dynamicType,
                    item_type: dynamicImplantType,

                    partId: productData?.partId,
                    product_number: productData?.num,
                    product_name: productData?.description,
                    upc: productData?.upc,

                    qty: quantity || 1,
                    unit_price: Number(prices[key] || 0),
                    total_price: Number(prices[key] || 0) * (quantity || 1),

                    availability: item?.total?.avl_for_sale || 0,
                    uom: productData?.uom || '',

                    lot_num: lots[key] || '',
                    note: '',
                    default_unit_price: isSelected
                        ? Number(productData?.best_price || 0).toFixed(2)
                        : Number(productData?.static_price || 0).toFixed(2),

                    product_image: productData?.image || '',
                    so_num: soNum || '',
                    parentItemId: productData?.parentItemId || '',
                    is_included_on_facility_invoice: isSelected,
                    is_conditional_sku: productData?.is_conditional_sku || false,
                    is_parent_item: productData?.is_parent_item || false
                };
            })
            : [];

        const updatedData = [
            ...productDataList,
            ...conditionalDataList
        ];

        const res = await product.addToCartSterileProduct(updatedData, 'sterile', soNum);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleCloseModal();
            setLots({});
            setShowValidation(false);
            setPrices({});
            setQuantity(1);
            setSelectedProducts({});

            if (setFlag) setFlag(true);

            if (soNum) {
                billFacility.fetchEditItem(soNum);
            } else if (typeof onItemAdded === 'function') {
                onItemAdded();
                billFacility.fetchBillFacilities();
            }
        }
    };

    const hasNoSelection = !Object.values(selectedProducts).some(Boolean);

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
            ), { duration: 3000 });

            return isNowUnlocked;
        });
    };

    const handleCloseModal = () => {
        setQuantity(1)
        setPrices({})
        setIsOverrideRequested(false)
        handleClose()
        setOpenMetalogix(false)
        setPendingQuantity(null);
        setShowValidation(false)
        setSelectedProducts({});
        setValue('selectedConditionalSku', '')
    }

    // useEffect(() => {
    //     if (!products?.length) return;

    //     setSelectedProducts(prev => {
    //         if (Object.keys(prev).length > 0) return prev;

    //         return { 0: true };
    //     });
    // }, [products]);
    useEffect(() => {
        if (!products?.length) return;

        setSelectedProducts(prev => {
            const updated = { ...prev };

            products.forEach((item, index) => {
                const product = item.product || {};

                if (
                    product.is_parent_item ||
                    product.is_included_on_facility_invoice
                ) {
                    if (updated[index] === undefined) {
                        updated[index] = true;
                    }
                }
            });

            return updated;
        });
    }, [products]);

    // const handleProductSelect = (payload, index = null) => {
    //     if (index !== null) {
    //         setSelectedProducts(prev => {
    //             const updated = {
    //                 ...prev,
    //                 [index]: !prev[index]
    //             };

    //             setPrices(prevPrices => {
    //                 const updatedPrices = { ...prevPrices };

    //                 products.forEach((product, i) => {
    //                     const isChecked = updated[i];
    //                     updatedPrices[i] = getPriceByRule(product, isChecked);
    //                 });

    //                 return updatedPrices;
    //             });

    //             return updated;
    //         });
    //         return;
    //     }

    //     const key = payload.product?.num;

    //     setSelectedProducts(prev => {
    //         const updated = {
    //             ...prev,
    //             [key]: !prev[key]
    //         };

    //         setPrices(prevPrices => {
    //             const updatedPrices = { ...prevPrices };

    //             const allConditional = conditionalSku || [];

    //             allConditional.forEach(item => {
    //                 const itemKey = item.product?.num;
    //                 const isChecked = updated[itemKey];

    //                 updatedPrices[itemKey] = getPriceByRule(item, isChecked);
    //             });

    //             return updatedPrices;
    //         });

    //         return updated;
    //     });
    // };

    // const getPriceByRule = (product, isChecked) => {
    //     return isChecked
    //         ? Number(product?.product?.best_price || 0).toFixed(2)
    //         : Number(product?.product?.static_price || 0).toFixed(2);
    // };

    const handleProductSelect = (payload, index = null) => {

        if (index !== null) {
            setSelectedProducts(prev => {
                const isChecked = !prev[index];

                const updated = {
                    ...prev,
                    [index]: isChecked
                };

                setPrices(prevPrices => ({
                    ...prevPrices,
                    [index]: getPriceByRule(products[index], isChecked)
                }));

                return updated;
            });

            return;
        }

        const key = payload.product?.num;

        setSelectedProducts(prev => {
            const isChecked = !prev[key];

            const updated = {
                ...prev,
                [key]: isChecked
            };

            setPrices(prevPrices => ({
                ...prevPrices,
                [key]: getPriceByRule(payload, isChecked)
            }));

            return updated;
        });
    };

    const getPriceByRule = (product, isChecked) => {
        const data = product?.product || {};

        const shouldUseBestPrice =
            isChecked ||
            data.is_parent_item ||
            data.is_included_on_facility_invoice;

        return shouldUseBestPrice
            ? Number(data.best_price || 0).toFixed(2)
            : Number(data.static_price || 0).toFixed(2);
    };


    const isPriceReadOnly = (index) => {
        const isChecked = !!selectedProducts[index];
        if (!isChecked) return true;

        if (isPriceLocked === 1) {
            const isPrivilegedUser = [1, 13, 16].includes(myRole);

            if (isPrivilegedUser) return false;

            return !isOverrideRequested;
        }

        return false;
    };

    const getDisplayPrice = (product, index) => {
        const isChecked = !!selectedProducts[index];

        return isChecked
            ? Number(product.product.best_price || 0)
            : Number(product.product.static_price || 0);
    };


    const hasRequiredSku = products?.some(
        item =>
            item?.product?.is_conditional_sku === true &&
            item?.product?.is_required === true
    );

    const selectedSku = watch('selectedConditionalSku');

    const isAddDisabled =
        hasNoSelection || (hasRequiredSku && !selectedSku);

    return (
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleClose()
                    }
                }}
                disableEscapeKeyDown
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    {products?.filter(item => {
                        const product = item?.product || {};
                        return product.is_conditional_sku === false;
                    })?.map((product, index) =>
                    (
                        <>
                            <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                                <Grid item className='productInfo'>
                                    <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{product?.product?.description}  </Typography>
                                    <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{product?.product?.num}</Typography>

                                    {product?.product?.price_type !== 'List' &&
                                        (
                                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: 'red', mb: 2, textDecoration: 'line-through' }}>${Number(product?.product?.list_price).toFixed(2)}</Typography>
                                        )}

                                    <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>&nbsp;
                                        ${getDisplayPrice(product, index).toFixed(2)}
                                    </Typography>

                                    <Box className="product-image" sx={{ width: '80%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                        <img src={
                                            product?.product?.image
                                                ? product?.product?.image
                                                : '/images/products/image-placeholder-icon.png'
                                        }
                                            alt="Product"
                                            width="100%"
                                            loading="lazy"
                                        />
                                    </Box>
                                </Grid>
                                <Grid item className='productInfo'>
                                    <Typography variant='h4' sx={{ mb: 2 }}>UPC:{product?.product?.upc}</Typography>
                                    <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>  Availability: {Object.keys(product?.total || {}).length > 0 ? product?.total?.avl_for_sale : 0}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontSize: '22px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between'
                                        }}
                                    >  Unit Price  </Typography>


                                    <Box sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center", gap: 2, flexWrap: 'wrap', mb: 2,
                                        width: "100%"
                                    }}>
                                        {product?.product?.is_parent_item ? (
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1,
                                                    fontSize: '14px !important',
                                                    // color: "text.secondary",
                                                    // fontWeight: 500
                                                }}
                                            >
                                                <Icon icon="mdi:information" fontSize={18} />
                                                Will Appear on Facility Invoice
                                            </Typography>
                                        ) : (

                                            <FormControlLabel
                                                label="Include on Facility Invoice"
                                                control={
                                                    <Checkbox
                                                        checked={!!selectedProducts[index]}
                                                        onChange={() => handleProductSelect(product, index)}
                                                    />
                                                }
                                            />
                                        )}
                                        {isPriceLocked === 1 &&
                                            !(myRole === 1 || myRole === 16 || myRole === 13) && !!selectedProducts[index] && (
                                                <Typography
                                                    variant="body2"
                                                    sx={{ cursor: 'pointer', display: 'flex', gap: 3 }}
                                                    onClick={handleRequestPriceOverride}
                                                >
                                                    <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                                </Typography>
                                            )}
                                    </Box>

                                    <Box className="unitPrice" sx={{ mb: 5 }}>
                                        <CustomTextField
                                            id="unit-price"
                                            fullWidth
                                            value={prices[index] || ''}
                                            onFocus={(e) => e.target.select()}
                                            onChange={(e) => {
                                                const val = e.target.value;

                                                if (/^\d*\.?\d*$/.test(val) && val.length <= 10) {
                                                    setPrices(prev => ({
                                                        ...prev,
                                                        [index]: val
                                                    }));
                                                }
                                            }}
                                            onBlur={() => {
                                                const value = prices[index];

                                                if (value !== '' && !isNaN(Number(value))) {
                                                    setPrices(prev => ({
                                                        ...prev,
                                                        [index]: Number(value).toFixed(2)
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
                                                readOnly: isPriceReadOnly(index),
                                                maxLength: 10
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
                                            onClick={handleDecrement}
                                            disabled={quantity === 1}
                                            sx={{ color: quantity === 1 ? 'grey.400' : 'error.main' }}
                                        >
                                            <Icon icon="mdi:minus-thick" />
                                        </IconButton>
                                        <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                            {quantity}
                                        </Typography>
                                        <IconButton
                                            className="decrement-sign"
                                            size="small"
                                            onClick={handleIncrement}
                                            color="primary"
                                        >
                                            <Icon icon="mdi:plus-thick" />
                                        </IconButton>
                                    </Box>
                                    <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                        Lot # <span className='astrick-sign'>*</span>
                                    </Typography>
                                    <Box className="lot" sx={{ mb: 3 }} >
                                        <CustomTextField
                                            value={lots[index] || ''}
                                            onChange={(e) => handleLotChange(index, e.target.value)}
                                            fullWidth
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                        <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                            error={showValidation && isLotInvalid(index)}
                                            helperText={
                                                showValidation && isLotInvalid(index)
                                                    ? 'Lot number is required'
                                                    : ''
                                            }
                                            inputProps={{
                                                min: '0',
                                                maxLength: 50,
                                                style: { paddingLeft: '20px' }
                                            }}
                                        />
                                    </Box>
                                    <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                        For multiple quantities, enter lot #'s in a comma-separated list
                                    </Typography>
                                </Grid>
                            </Grid>
                            {index !== products?.length - 1 && (
                                <Divider sx={{ m: 4, opacity: 0.4 }} />
                            )}
                        </>
                    )
                    )}

                    {conditionalSku?.length > 0 &&
                        (
                            <Grid item xs={12} sx={{ mt: 5 }}>
                                <Typography variant='h5' sx={{ color: '#fdb615', mb: 2 }}>
                                    Select Corresponding Item
                                    {hasRequiredSku && <span className='astrick-sign'>*</span>}
                                </Typography>

                                <Box className='surgery-list' sx={{ mb: 5 }}>
                                    <Controller
                                        name="selectedConditionalSku"
                                        control={control}
                                        render={({ field }) => (
                                            <FormControl component="fieldset" sx={{ width: '100%' }}>
                                                <RadioGroup value={field.value || ''}>
                                                    {conditionalSku?.map((condSku) => {
                                                        const sku = condSku.product?.num;
                                                        const isRequired = condSku.product?.is_required;
                                                        const isSelected = field.value === sku;

                                                        return (
                                                            <FormControlLabel
                                                                key={sku}
                                                                value={sku}
                                                                control={
                                                                    <Radio
                                                                        checked={isSelected}
                                                                        onClick={() => {
                                                                            if (isRequired) {
                                                                                field.onChange(sku);
                                                                                return;
                                                                            }

                                                                            field.onChange(isSelected ? '' : sku);
                                                                        }}
                                                                    />
                                                                }
                                                                label={
                                                                    <Typography variant="h6">
                                                                        {sku} - {condSku?.product?.description}
                                                                    </Typography>
                                                                }
                                                            />
                                                        );
                                                    })}
                                                </RadioGroup>
                                            </FormControl>
                                        )}
                                    />

                                    {selectedConditionalSku && (() => {
                                        const selectedItem = conditionalSku.find(
                                            item => String(item.product?.num) === String(selectedConditionalSku)
                                        );

                                        if (!selectedItem) return null;

                                        const sku = selectedItem.product?.num;

                                        return (
                                            <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap', mt: 2 }}>

                                                <Grid item className='productInfo'>
                                                    <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>
                                                        {selectedItem?.product?.description}
                                                    </Typography>

                                                    <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>
                                                        {selectedItem?.product?.num}
                                                    </Typography>

                                                    {selectedItem?.product?.price_type !== 'List' && (
                                                        <Typography variant='div'
                                                            sx={{
                                                                opacity: 0.5,
                                                                fontSize: '18.2px',
                                                                fontWeight: '700',
                                                                color: 'red',
                                                                mb: 2,
                                                                textDecoration: 'line-through'
                                                            }}
                                                        >
                                                            ${Number(selectedItem?.product?.list_price).toFixed(2)}
                                                        </Typography>
                                                    )}

                                                    <Typography variant='div'
                                                        sx={{
                                                            opacity: 0.5,
                                                            fontSize: '18.2px',
                                                            fontWeight: '700',
                                                            color: '#fdb615',
                                                            mb: 2
                                                        }}
                                                    >
                                                        ${getDisplayPrice(selectedItem, sku).toFixed(2)}
                                                    </Typography>

                                                    <Box className="product-image"
                                                        sx={{
                                                            width: '80%',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-around',
                                                            pt: 5,
                                                            pb: 5
                                                        }}
                                                    >
                                                        <img
                                                            src={
                                                                selectedItem?.product?.image ||
                                                                '/images/products/image-placeholder-icon.png'
                                                            }
                                                            alt="Product"
                                                            width="100%"
                                                            loading="lazy"
                                                        />
                                                    </Box>
                                                </Grid>

                                                <Grid item className='productInfo'>
                                                    <Typography variant='h4' sx={{ mb: 2 }}>
                                                        UPC: {selectedItem?.product?.upc}
                                                    </Typography>

                                                    <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>
                                                        Availability: {selectedItem?.total?.avl_for_sale || 0}
                                                    </Typography>

                                                    <Typography variant="body2"
                                                        sx={{
                                                            fontSize: '22px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between'
                                                        }}
                                                    >
                                                        Unit Price
                                                    </Typography>

                                                    <Box sx={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "center",
                                                        gap: 2,
                                                        flexWrap: 'wrap',
                                                        mb: 2,
                                                        width: "100%"
                                                    }}>
                                                        <FormControlLabel
                                                            label="Include on Facility Invoice"
                                                            control={
                                                                <Checkbox
                                                                    checked={!!selectedProducts[sku]}
                                                                    onChange={() => handleProductSelect(selectedItem)}
                                                                />
                                                            }
                                                        />

                                                        {isPriceLocked === 1 &&
                                                            !(myRole === 1 || myRole === 16 || myRole === 13) &&
                                                            !!selectedProducts[sku] && (
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{ cursor: 'pointer', display: 'flex', gap: 3 }}
                                                                    onClick={handleRequestPriceOverride}
                                                                >
                                                                    <Icon icon="mdi:cash" fontSize={20} />
                                                                    Request Pricing Override
                                                                </Typography>
                                                            )}
                                                    </Box>

                                                    <Box className="unitPrice" sx={{ mb: 5 }}>
                                                        <CustomTextField
                                                            fullWidth
                                                            value={prices[sku] || ''}
                                                            onFocus={(e) => e.target.select()}
                                                            onChange={(e) => {
                                                                const val = e.target.value;

                                                                if (/^\d*\.?\d*$/.test(val) && val.length <= 10) {
                                                                    setPrices(prev => ({
                                                                        ...prev,
                                                                        [sku]: val
                                                                    }));
                                                                }
                                                            }}
                                                            onBlur={() => {
                                                                const value = prices[sku];

                                                                if (value !== '' && !isNaN(Number(value))) {
                                                                    setPrices(prev => ({
                                                                        ...prev,
                                                                        [sku]: Number(value).toFixed(2)
                                                                    }));
                                                                }
                                                            }}
                                                            InputProps={{
                                                                startAdornment: (
                                                                    <InputAdornment position="start">
                                                                        <Icon icon="mdi:currency-usd" fontSize={20} color="#673ab7" />
                                                                    </InputAdornment>
                                                                ),
                                                                inputMode: 'decimal',
                                                                readOnly: isPriceReadOnly(sku),
                                                                maxLength: 10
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
                                                            onClick={handleDecrement}
                                                            disabled={quantity === 1}
                                                            sx={{ color: quantity === 1 ? 'grey.400' : 'error.main' }}
                                                        >
                                                            <Icon icon="mdi:minus-thick" />
                                                        </IconButton>
                                                        <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                                            {quantity}
                                                        </Typography>
                                                        <IconButton
                                                            className="decrement-sign"
                                                            size="small"
                                                            onClick={handleIncrement}
                                                            color="primary"
                                                        >
                                                            <Icon icon="mdi:plus-thick" />
                                                        </IconButton>
                                                    </Box>


                                                    <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                                        Lot # <span className='astrick-sign'>*</span>
                                                    </Typography>

                                                    <Box className="lot" sx={{ mb: 3 }} >
                                                        <CustomTextField
                                                            value={lots[sku] || ''}
                                                            onChange={(e) => handleLotChange(sku, e.target.value)}
                                                            fullWidth
                                                            InputProps={{
                                                                startAdornment: (
                                                                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                                        <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                                                    </InputAdornment>
                                                                ),
                                                            }}
                                                            error={showValidation && isLotInvalid(sku)}
                                                            helperText={
                                                                showValidation && isLotInvalid(sku)
                                                                    ? 'Lot number is required'
                                                                    : ''
                                                            }
                                                            inputProps={{
                                                                min: '0',
                                                                maxLength: 50,
                                                                style: { paddingLeft: '20px' }
                                                            }}
                                                        />
                                                    </Box>
                                                    <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                                        For multiple quantities, enter lot #'s in a comma-separated list
                                                    </Typography>
                                                </Grid>
                                            </Grid>
                                        );
                                    })()}
                                </Box>
                            </Grid>
                        )}
                </DialogContent >
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' color='warning' type='submit' onClick={() => handleAdd()} disabled={isAddDisabled}> Add </Button>
                </DialogActions >
            </Dialog >

            <MetalogixModal openMetalogix={openMetalogix}
                closeMetalogix={handleCloseMetalogixModal}
                quantity={pendingQuantity || quantity}
                onConfirm={handleUpdateQuantity}
            />

        </div >
    )
}

export default AddItemSterileModal