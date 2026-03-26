import React, { useEffect, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography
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

const AddItemSterileModal = ({ open, handleClose, productDetails, onItemAdded, allograftProducts, isPriceLocked, myRole, flag, setFlag }) => {
    const product = featuredProducts()
    const billFacility = useBillFacility()
    const router = useRouter()

    const { handleAddToCartWithTracking, updateCartCounts } = useCart();


    const [price, setPrice] = useState('0.00')
    const [quantity, setQuantity] = useState(1)
    const [lot, setLot] = useState('')
    const [isOverrideRequested, setIsOverrideRequested] = useState(false);
    const [openMetalogix, setOpenMetalogix] = useState(false);
    const [pendingQuantity, setPendingQuantity] = useState(null);
    const [showValidation, setShowValidation] = useState(false);

    const allograftRequriedFieldProducts = billFacility?.billFacilities?.fb_specific_allograft_subbranches_products || []
    const isLotRequired = allograftRequriedFieldProducts.includes(productDetails?.product?.num);
    const soNum = router?.query?.so_num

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


    const isAllograft = Array.isArray(allograftProducts) &&
        allograftProducts.includes(productDetails?.product?.num);

    const maxAvailable = Number(productDetails?.total?.avl_for_sale) || 0;

    // const handleIncrement = () => {
    //     if (newQuantity % 2 !== 0) {
    //         handleOpenMetalogixModal();
    //     }
    //     setQuantity(prev => {
    //         if (isAllograft) {
    //             return prev < maxAvailable ? prev + 1 : prev;
    //         }
    //         return prev + 1;
    //     });
    // };


    // useEffect(() => {
    //     if (productDetails?.product?.num === '100540' && quantity === 1 && open) {
    //         handleOpenMetalogixModal(quantity);
    //     }
    // }, [quantity, productDetails?.product?.num, open]);

    const handleIncrement = () => {
        const newQuantity = isAllograft
            ? quantity < maxAvailable
                ? quantity + 1
                : quantity
            : quantity + 1;


        // if (productDetails?.product?.num === '100540' && newQuantity % 2 !== 0) {
        //     handleOpenMetalogixModal(newQuantity);
        // }
        setQuantity(newQuantity);

        // setQuantity(newQuantity);
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            const newQuantity = quantity - 1;

            // if (productDetails?.product?.num === '100540' && newQuantity % 2 !== 0) {
            //     handleOpenMetalogixModal();
            // }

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


    useEffect(() => {
        if (productDetails?.product?.best_price) {
            setPrice(Number(productDetails?.product?.best_price).toFixed(2))
        }
    }, [productDetails])


    const handleAdd = async (manualQty = null, skipCheck = false) => {
        if (manualQty && manualQty.nativeEvent) {
            manualQty = null;
        }

        const productData = productDetails?.product;
        const availability = productDetails?.total?.avl_for_sale
        const currentQty = manualQty ?? quantity

        const isLotRequired =
            allograftRequriedFieldProducts.includes(productData?.num) &&
            Number(availability) > 0;

        setShowValidation(true);

        if (isLotRequired && !lot.trim()) {
            return;
        }


        if (!skipCheck && productData?.num === '100540' && currentQty % 2 !== 0) {
            handleOpenMetalogixModal(currentQty);
            return;
        }

        const updatedData = {
            cart_type: 'invoice',
            product_type: 'Normal',
            item_type: 'Normal',
            partId: productData?.partId,
            product_number: productData?.num,
            product_name: productData?.description,
            upc: productData?.upc,
            qty: currentQty || 1,
            unit_price: price,
            availability: availability || '',
            uom: productData?.uom || '',
            lot_num: lot || '',
            note: '',
            total_price: price * quantity,
            default_unit_price: Number(productData?.best_price).toFixed(2),
            product_image: productData?.image || '',
            so_num: soNum
        }

        const res = await product.addToCartProduct(updatedData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleCloseModal()
            setLot('')
            setShowValidation(false)
            setPrice('0.00')
            setQuantity(1)
            // handleAddToCartWithTracking(updatedData);
            if (setFlag) setFlag(true);
            if (soNum) {
                billFacility.fetchEditItem(soNum)
            } else if (typeof onItemAdded === 'function') {
                onItemAdded();
                billFacility.fetchBillFacilities()
            }
        }
    };

    const isAvailable = Number(productDetails?.total?.avl_for_sale) > 0;

    const isAddDisabled = isAllograft && !isAvailable;

    // const handleRequestPriceOverride = () => {
    //     setIsOverrideRequested(prev => !prev);
    // };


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
        setPrice('0.00')
        setIsOverrideRequested(false)
        handleClose()
        setOpenMetalogix(false)
        setPendingQuantity(null);
        setShowValidation(false)
    }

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
                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{productDetails?.product?.description}  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{productDetails?.product?.num}</Typography>

                            {productDetails?.product?.price_type !== 'List' &&
                                (
                                    <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: 'red', mb: 2, textDecoration: 'line-through' }}>${Number(productDetails?.product?.list_price).toFixed(2)}</Typography>
                                )}

                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>&nbsp; ${Number(productDetails?.product?.best_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ width: '80%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    productDetails?.product?.image
                                        ? productDetails?.product?.image
                                        : '/images/products/image-placeholder-icon.png'
                                }
                                    alt="Product"
                                    width="100%"
                                    loading="lazy"
                                />
                            </Box>
                        </Grid>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{productDetails?.product?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>  Availability: {Object.keys(productDetails?.total || {}).length > 0 ? productDetails.total.avl_for_sale : 0}
                            </Typography>
                            {/* <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                Unit Price
                                {(myRole == 'Admin' || myRole == 'Price Specialist') &&
                                    <Typography component="span" sx={{ cursor: 'pointer' }} onClick={handleRequestPriceOverride}>
                                        <Icon icon="mdi:cash" fontSize={20} />Request Pricing Override
                                    </Typography>
                                }
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    fullWidth
                                    value={price}
                                    onChange={(e) => {
                                        const val = e.target.value
                                        if (!isNaN(Number(val))) {
                                            setPrice(val)
                                        }
                                    }}
                                    InputProps={{
                                        ...{
                                            startAdornment: (
                                                <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                    <Icon icon='mdi:currency-usd' fontSize={20} color="#673ab7" />
                                                </InputAdornment>
                                            ),
                                            inputMode: 'decimal'
                                        },
                                        readOnly: isPriceLocked === 1 && !isOverrideRequested,
                                        step: '0.01',
                                        min: '0',
                                    }}
                                />
                            </Box> */}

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

                                {/* {isPriceLocked === 1 &&
                                    !(myRole === 'Admin' || myRole === 'Price Specialist') && (
                                        <Typography
                                            component="span"
                                            sx={{ cursor: 'pointer' }}
                                            onClick={handleRequestPriceOverride}
                                        >
                                            <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                        </Typography>
                                    )} */}
                                {isPriceLocked === 1 &&
                                    !(myRole === 1 || myRole === 16 || myRole === 13) && (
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
                                            if (isPriceLocked === 1) {
                                                if (myRole === 1 || myRole === 16 || myRole === 13) return false;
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
                                    disabled={isAddDisabled}
                                >
                                    <Icon icon="mdi:plus-thick" />
                                </IconButton>
                            </Box>
                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 3 }} >
                                <CustomTextField
                                    value={lot}
                                    onChange={(e) => setLot(e.target.value)}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    required={isLotRequired}
                                    error={showValidation && isLotRequired && !lot.trim()}
                                    helperText={
                                        showValidation && isLotRequired && !lot.trim()
                                            ? 'Lot number is required'
                                            : ''
                                    }
                                    inputProps={{
                                        min: '0',
                                        style: { paddingLeft: '20px' }
                                    }}
                                    disabled={isAddDisabled}
                                />
                            </Box>
                            <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                For multiple quantities, enter lot #'s in a comma-separated list
                            </Typography>
                            {isAddDisabled && (
                                <Typography sx={{ mt: 2 }}>
                                    This item's availability is 0 for your distributorship, so it cannot be added to your Sales Order.
                                </Typography>
                            )}
                        </Grid>
                    </Grid>
                    <Grid container spacing={5} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{productDetails?.product?.description}  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{productDetails?.product?.num}</Typography>

                            {productDetails?.product?.price_type !== 'List' &&
                                (
                                    <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: 'red', mb: 2, textDecoration: 'line-through' }}>${Number(productDetails?.product?.list_price).toFixed(2)}</Typography>
                                )}

                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>&nbsp; ${Number(productDetails?.product?.best_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ width: '80%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    productDetails?.product?.image
                                        ? productDetails?.product?.image
                                        : '/images/products/image-placeholder-icon.png'
                                }
                                    alt="Product"
                                    width="100%"
                                    loading="lazy"
                                />
                            </Box>
                        </Grid>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{productDetails?.product?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>  Availability: {Object.keys(productDetails?.total || {}).length > 0 ? productDetails.total.avl_for_sale : 0}
                            </Typography>
                            {/* <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                Unit Price
                                {(myRole == 'Admin' || myRole == 'Price Specialist') &&
                                    <Typography component="span" sx={{ cursor: 'pointer' }} onClick={handleRequestPriceOverride}>
                                        <Icon icon="mdi:cash" fontSize={20} />Request Pricing Override
                                    </Typography>
                                }
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    fullWidth
                                    value={price}
                                    onChange={(e) => {
                                        const val = e.target.value
                                        if (!isNaN(Number(val))) {
                                            setPrice(val)
                                        }
                                    }}
                                    InputProps={{
                                        ...{
                                            startAdornment: (
                                                <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                    <Icon icon='mdi:currency-usd' fontSize={20} color="#673ab7" />
                                                </InputAdornment>
                                            ),
                                            inputMode: 'decimal'
                                        },
                                        readOnly: isPriceLocked === 1 && !isOverrideRequested,
                                        step: '0.01',
                                        min: '0',
                                    }}
                                />
                            </Box> */}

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

                                {/* {isPriceLocked === 1 &&
                                    !(myRole === 'Admin' || myRole === 'Price Specialist') && (
                                        <Typography
                                            component="span"
                                            sx={{ cursor: 'pointer' }}
                                            onClick={handleRequestPriceOverride}
                                        >
                                            <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                        </Typography>
                                    )} */}
                                {isPriceLocked === 1 &&
                                    !(myRole === 1 || myRole === 16 || myRole === 13) && (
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
                                            if (isPriceLocked === 1) {
                                                if (myRole === 1 || myRole === 16 || myRole === 13) return false;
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
                                    disabled={isAddDisabled}
                                >
                                    <Icon icon="mdi:plus-thick" />
                                </IconButton>
                            </Box>
                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 3 }} >
                                <CustomTextField
                                    value={lot}
                                    onChange={(e) => setLot(e.target.value)}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:truck' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    required={isLotRequired}
                                    error={showValidation && isLotRequired && !lot.trim()}
                                    helperText={
                                        showValidation && isLotRequired && !lot.trim()
                                            ? 'Lot number is required'
                                            : ''
                                    }
                                    inputProps={{
                                        min: '0',
                                        style: { paddingLeft: '20px' }
                                    }}
                                    disabled={isAddDisabled}
                                />
                            </Box>
                            {isAddDisabled && (
                                <Typography sx={{ mt: 2 }}>
                                    This item's availability is 0 for your distributorship, so it cannot be added to your Sales Order.
                                </Typography>
                            )}
                            <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                For multiple quantities, enter lot #'s in a comma-separated list
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>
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