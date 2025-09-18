import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    MenuItem,
    Autocomplete,
    Chip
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

const EditCapCodesModal = ({ open, handleClose, productDetails, onItemAdded, allograftProducts, isPriceLocked, myRole, cartProducts }) => {

    const wrapperRef = useRef(null);
    const inputRef = useRef(null);
    const { steps, product_info } = productDetails || {};
    const productsArray = featuredProducts()
    const billFacility = useBillFacility()

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedImplants, setSelectedImplants] = useState([]);
    const [filteredImplants, setFilteredImplants] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [activeStep, setActiveStep] = useState(1);
    const [submissionType, setSubmissionType] = useState("capcode")
    const [normalProduct, setNormalProduct] = useState(null)

    // const currentStep = Array.isArray(steps) && steps.length > activeStep ? steps[0] : {};
    const currentStep = Array.isArray(steps) && steps.length >= activeStep
        ? steps[activeStep - 1]
        : {};


    const implantsProducts = currentStep.implants || [];
    const quantityLimit = currentStep.quantity_limited || 1;
    const [quantity, setQuantity] = useState(1)
    const [lot, setLot] = useState('')
    const [price, setPrice] = useState('0.00')


    const totalSteps = steps?.length || 0;

    const handleNext = () => {
        if (activeStep < totalSteps) {
            // const currentStep = Array.isArray(steps) && steps.length > activeStep ? steps[activeStep] : {};
            const currentStep = Array.isArray(steps) && steps.length >= activeStep
                ? steps[activeStep - 1]
                : {};

            const categoryName = currentStep.category_name;

            const hasSelectedItem = cartItems.some(
                item => item.step_number === activeStep
            );

            if (!hasSelectedItem) {
                toast.error(
                    `Please select at least one ${categoryName} to proceed`,
                    {
                        position: 'top-center',
                        autoClose: 3000,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        toastId: `missing-${categoryName}`,
                    }
                );
                return;
            }

            setActiveStep(prev => prev + 1);
        }
    };


    const cartProductsVersion = useMemo(() => {
        return JSON.stringify(cartProducts?.map(item => item?.product_number).sort())
    }, [cartProducts])

    useEffect(() => {
        if (cartProducts && cartProducts.length > 0) {
            setCartItems(prevCartItems => {
                const existingProductNumbers = new Set(prevCartItems.map(item => item.product_number))

                const newUniqueItems = cartProducts.filter(item =>
                    item?.product_type === 'capcode' &&
                    item?.item_type === 'Implant' &&
                    !existingProductNumbers.has(item.product_number)
                )

                return [...prevCartItems, ...newUniqueItems]
            })
        }
    }, [cartProductsVersion])

    useEffect(() => {
        const implantsInStep = cartItems.filter(
            item => item?.item_type === 'Implant' && item?.step_number === activeStep
        );
        setSelectedImplants(implantsInStep);
    }, [cartItems, activeStep]);


    // useEffect(() => {
    //     const stepImplants = cartItems.filter(
    //         (item) => item.item_type === "Implant" && item.step_number === activeStep
    //     );

    //     setSelectedImplants(stepImplants);
    //     // setStepWiseSelectedImplants((prev) => ({
    //     //     ...prev,
    //     //     [activeStep]: stepImplants,
    //     // }));
    // }, [cartItems, activeStep]);



    const handleBack = () => {
        if (activeStep > 0) {
            setActiveStep(prev => prev - 1);
        }
    };




    useEffect(() => {
        if (product_info) {
            setPrice(Number(normalProduct?.unit_price).toFixed(2));
        }
    }, [productDetails]);


    useEffect(() => {
        if (price && normalProduct?.partId) {
            setCartItems(prevItems =>
                prevItems.map(item =>
                    item.partId === product_info?.partId
                        ? { ...item, unit_price: price, total_price: price }
                        : item
                )
            )
        }
    }, [price, normalProduct?.partId, setCartItems])




    // useEffect(() => {
    //     if (product_info) {
    //         const newItem = {
    //             product_type: 'Normal',
    //             item_type: 'Normal',
    //             partId: normalProduct?.partId,
    //             product_number: normalProduct?.num,
    //             product_name: normalProduct?.description,
    //             upc: normalProduct?.upc,
    //             qnt: 1,
    //             image: normalProduct?.image,
    //             unit_price: Number(normalProduct?.unit_price).toFixed(2) || 0,
    //             availability: '',
    //             uom: '',
    //             lot_num: '',
    //             note: '',
    //             total_price: Number(normalProduct?.unit_price).toFixed(2) || 0,
    //             default_unit_price: Number(normalProduct?.unit_price).toFixed(2)
    //         };

    //         setCartItems(prev => [...prev, newItem]);
    //     }


    // }, [product_info])

    useEffect(() => {
        // if (cartProducts?.length > 0) {
        //     const normalProducts = cartProducts
        //         .filter(
        //             (p) => p.product_type === 'Normal' && p.item_type === 'Normal'
        //         )
        //         .map((p) => ({
        //             product_type: 'Normal',
        //             item_type: 'Normal',
        //             partId: p.partId,
        //             product_number: p.num,
        //             product_name: p.description,
        //             upc: p.upc,
        //             qnt: 1,
        //             image: p.image,
        //             unit_price: Number(p.unit_price).toFixed(2) || 0,
        //             availability: '',
        //             uom: '',
        //             lot_num: '',
        //             note: '',
        //             total_price: Number(p.unit_price).toFixed(2) || 0,
        //             default_unit_price: Number(p.unit_price).toFixed(2)
        //         }));

        //     // setCartItems(normalProducts);
        //     setCartItems(prev => [...prev, normalProducts]);
        // }
        if (cartProducts?.length > 0) {
            const normalProducts = cartProducts.filter(
                (p) => p.product_type === 'Normal' && p.item_type === 'Normal'
            );

            if (normalProducts.length > 0) {
                setCartItems((prev) => [...prev, ...normalProducts]);
                setNormalProduct(normalProducts[0])
            }
        }
    }, [cartProducts]);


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


    const handleProductDetail = async (e, productNum) => {
        e.preventDefault();

        const existingCapcodeItems = cartItems.filter(
            item => item.step_number === activeStep && item.product_type === 'capcode'
        );

        const currentTotalQty = existingCapcodeItems.reduce(
            (sum, item) => sum + (parseInt(item.qnt) || 0), 0
        );

        if (currentTotalQty + 1 > quantityLimit) {
            toast.error(
                `Only ${quantityLimit} ${currentStep.category_name} allowed. Limit exceeded!`,
                {
                    position: 'top-center',
                    duration: 4000,
                }
            );
            return false;
        }

        const res = await productsArray.fetchCapCodeImplantInfo(productNum);

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const product_info = res?.data?.product_info;
            const product_image = product_info.image === "" || product_info.image === undefined
                ? '/images/products/image-placeholder-icon.png'
                : `data:;base64,${product_info.image}`;

            const partId = product_info.partId;

            const isAlreadyAdded = cartItems.some(item =>
                item.partId === partId && item.product_type === 'Normal'
            );
            if (isAlreadyAdded) return false;

            const productInfoObj = {
                product_type: 'capcode',
                item_type: 'Implant',
                partId: product_info.partId,
                product_number: product_info.num,
                product_name: product_info.description,
                upc: product_info.upc,
                qnt: 1,
                image: product_image,
                unit_price: parseFloat(0).toFixed(2),
                availability: '',
                uom: '',
                lot_num: '',
                note: '',
                total_price: 0.0,
                default_unit_price: 0.0,
                step_number: activeStep
            };

            setCartItems(prev => [...prev, productInfoObj]);
            return true;
        }

        return false;
    };

    const handleAdd = async () => {
        // const currentStep =
        //     Array.isArray(steps) && steps.length > activeStep ? steps[activeStep] : {};
        const currentStep = Array.isArray(steps) && steps.length >= activeStep
            ? steps[activeStep - 1]
            : {};

        const categoryName = currentStep.category_name;

        const hasSelectedItem = cartItems.some(
            item => item.step_number === activeStep
        );

        if (!hasSelectedItem) {
            toast.error(
                `Please select at least one ${categoryName} to proceed`,
                {
                    position: 'top-center',
                    autoClose: 3000,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    toastId: `missing-${categoryName}`,
                }
            );
            return;
        }

        const uniqueItemsMap = new Map();
        cartItems.forEach(item => {
            const key = `${item.product_number}-${item.step_number}-${item.product_type}`;
            if (!uniqueItemsMap.has(key)) {
                uniqueItemsMap.set(key, item);
            }
        });

        const uniqueCartItems = Array.from(uniqueItemsMap.values());



        const res = await productsArray.addToCartLapiLockProduct(uniqueCartItems, submissionType)
        if (res?.messageCode === 200 && res?.message === 'success') {
            billFacility.fetchBillFacilities()
            handleCloseModal()
            setSelectedImplants([]);
            setFilteredImplants([]);
            setCartItems([]);
        }

    };

    const handleCloseModal = () => {
        handleClose()
        setActiveStep(1);
        // setSelectedImplants([]);
        // setFilteredImplants([]);
        // setCartItems([]);
        setSearchTerm('');
        setPrice('0.00');
    }


    const handleUpdateCartItemQty = (
        product_number,
        newQty,
        quantityLimit,
    ) => {
        const stepItems = cartItems.filter(
            item => item.step_number === activeStep && item.product_type === 'capcode'
        );

        let totalQty = 0;

        stepItems.forEach(item => {
            if (item.product_number === product_number) {
                totalQty += parseInt(newQty || 0);
            } else {
                totalQty += parseInt(item.qnt || 0);
            }
        });

        if (totalQty > quantityLimit) {
            toast.error(
                `Only ${quantityLimit} ${currentStep.category_name} allowed for ${product_number}. Limit exceeded!`,
                {
                    position: 'top-center',
                    duration: 4000,
                }
            );

            const originalQty = stepItems.find(item => item.product_number === product_number)?.qnt || 1;

            const rollbackItems = cartItems.map(item => {
                if (item.product_number === product_number && item.step_number === activeStep) {
                    return {
                        ...item,
                        qnt: originalQty
                    };
                }
                return item;
            });

            setCartItems(rollbackItems);
            return;
        }

        const updatedItems = cartItems.map(item => {
            if (item.product_number === product_number && item.step_number === activeStep) {
                return {
                    ...item,
                    qnt: newQty
                };
            }
            return item;
        });

        setCartItems(updatedItems);
    };

    return (
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleCloseModal}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Step {activeStep}/{totalSteps}
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={7} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{normalProduct?.product_name}</Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{normalProduct?.product_number}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(normalProduct?.unit_price).toFixed(2)}</Typography>

                            <Box className="product-list" sx={{ mb: 5, mt: 5 }}>
                                <label>
                                    Search &{' '}
                                    <span>Add {Array.isArray(steps) && steps[activeStep - 1]?.category_name || ''}</span>
                                </label>
                                <Box ref={wrapperRef} className="fus-search-sec select-wrrpr-dv" sx={{ position: 'relative', mb: 4 }}>

                                    {/* <Autocomplete
                                        multiple
                                        disableCloseOnSelect
                                        options={
                                            selectedImplants.length >= quantityLimit
                                                ? []
                                                : filteredImplants.length
                                                    ? filteredImplants
                                                    : implantsProducts
                                        }
                                        value={selectedImplants}
                                        getOptionLabel={(option) =>
                                            option?.num && option?.description
                                                ? `${option.num} - ${option.description}`
                                                : ''
                                        }
                                        onChange={async (event, newValue) => {
                                            if (newValue.length <= quantityLimit) {
                                                setSelectedImplants(newValue);

                                                const newlyAdded = newValue[newValue.length - 1];

                                                if (newlyAdded?.num) {
                                                    await handleProductDetail(event, newlyAdded.num);
                                                }
                                            }
                                        }}

                                        onInputChange={(event, newInputValue, reason) => {
                                            if (reason === 'input') {
                                                setSearchTerm(newInputValue);
                                                if (!newInputValue.trim()) {
                                                    setFilteredImplants(implantsProducts);
                                                }
                                            }
                                        }}
                                        onFocus={() => {
                                            setIsInputFocused(true);
                                            if (!searchTerm.trim()) {
                                                setFilteredImplants(implantsProducts);
                                            }
                                        }}
                                        onBlur={() => setIsInputFocused(false)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                placeholder="Search by Implant Part # or Description"
                                                variant="outlined"
                                                InputProps={{
                                                    ...params.InputProps,
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton color="inherit">
                                                                <Icon icon="mdi:search" />
                                                            </IconButton>
                                                        </InputAdornment>
                                                    )
                                                }}
                                            />
                                        )}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    {...getTagProps({ index })}
                                                    label={`${option.num} - ${option.description}`}
                                                    sx={{
                                                        backgroundColor: '#f9a825',
                                                        color: '#fff',
                                                        fontWeight: 500
                                                    }}
                                                    onDelete={() => {
                                                        const updatedImplants = selectedImplants.filter(item => item.num !== option.num);
                                                        setSelectedImplants(updatedImplants);

                                                        setCartItems(prev =>
                                                            prev.filter(item => item.product_number !== option.num)
                                                        );
                                                    }}
                                                />
                                            ))
                                        }

                                        ListboxProps={{
                                            style: { maxHeight: 200, overflowY: 'auto' }
                                        }}
                                        noOptionsText={
                                            selectedImplants.length >= quantityLimit
                                                ? `You can only select ${quantityLimit} item${quantityLimit > 1 ? 's' : ''}`
                                                : 'No results found'
                                        }
                                    /> */}
                                    <Autocomplete
                                        multiple
                                        disableCloseOnSelect
                                        options={
                                            selectedImplants?.length >= quantityLimit
                                                ? []
                                                : filteredImplants.length
                                                    ? filteredImplants
                                                    : implantsProducts
                                        }
                                        value={selectedImplants}
                                        getOptionLabel={(option) =>
                                            option?.num && option?.description
                                                ? `${option.num} - ${option.description}`
                                                : ''
                                        }
                                        onChange={async (event, newValue) => {
                                            if (newValue.length <= quantityLimit) {
                                                const oldNums = selectedImplants.map(i => i.num);
                                                const newlyAdded = newValue.find(val => !oldNums.includes(val.num));

                                                if (newlyAdded?.num) {
                                                    const isAdded = await handleProductDetail(event, newlyAdded.num);

                                                    if (isAdded) {
                                                        setSelectedImplants(newValue);
                                                        // setStepWiseSelectedImplants(prev => ({
                                                        //     ...prev,
                                                        //     [activeStep]: newValue
                                                        // }));
                                                    }
                                                }

                                                if (inputRef.current) {
                                                    inputRef.current.blur();
                                                }
                                                setIsInputFocused(false);
                                            }
                                        }}

                                        onInputChange={(event, newInputValue, reason) => {
                                            if (reason === 'input') {
                                                setSearchTerm(newInputValue);
                                                if (!newInputValue.trim()) {
                                                    setFilteredImplants(implantsProducts);
                                                }
                                            }
                                        }}
                                        onFocus={() => {
                                            setIsInputFocused(true);
                                            if (!searchTerm.trim()) {
                                                setFilteredImplants(implantsProducts);
                                            }
                                        }}
                                        onBlur={() => setIsInputFocused(false)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                variant="outlined"
                                                inputRef={inputRef}
                                                InputProps={{
                                                    ...params.InputProps,
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton color="inherit">
                                                                <Icon icon="mdi:search" />
                                                            </IconButton>
                                                        </InputAdornment>
                                                    )
                                                }}
                                            />
                                        )}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => {
                                                const label = `${option.num || option.product_number || ''} - ${option.description || option.product_name || ''}`;
                                                const deletedNum = option.num || option.product_number;

                                                return (
                                                    <Chip
                                                        {...getTagProps({ index })}
                                                        label={label}
                                                        sx={{
                                                            backgroundColor: '#f9a825',
                                                            color: '#fff',
                                                            fontWeight: 500
                                                        }}
                                                        onDelete={() => {
                                                            const updatedImplants = selectedImplants.filter(item =>
                                                                (item.num || item.product_number) !== deletedNum
                                                            );
                                                            setSelectedImplants(updatedImplants);

                                                            setCartItems(prev =>
                                                                prev.filter(
                                                                    item =>
                                                                        item.product_number !== deletedNum || item.step_number !== activeStep + 1
                                                                )
                                                            );
                                                        }}
                                                    />
                                                );
                                            })
                                        }

                                        ListboxProps={{
                                            style: { maxHeight: 200, overflowY: 'auto' }
                                        }}
                                        noOptionsText={
                                            selectedImplants.length >= quantityLimit
                                                ? `You can only select ${quantityLimit} item${quantityLimit > 1 ? 's' : ''}`
                                                : 'No results found'
                                        }
                                    />

                                </Box>
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>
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
                                            variant="body2"
                                            sx={{ cursor: 'pointer', display: 'flex', gap: 3 }}
                                            onClick={handleRequestPriceOverride}
                                        >
                                            <Icon icon="mdi:cash" fontSize={20} /> Request Pricing Override
                                        </Typography>
                                    )} */}

                            </Typography>

                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    id="unit-price"
                                    fullWidth
                                    // value={Number(normalProduct?.unit_price).toFixed(2)}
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
                                        step: '0.01',
                                        min: '0',
                                    }}
                                />
                            </Box>
                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Selected Items
                            </Typography>

                            {cartItems.length > 0 && (
                                <Box className="step-product-list">
                                    {cartItems
                                        .filter(item => item.product_type === 'capcode' && item.item_type === 'Implant')
                                        .map((item, index) => (
                                            <Card
                                                key={index}
                                                className="step-product-item"
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 7,
                                                    mb: 4,
                                                    width: '100% !important',
                                                    border: '1px solid #BABFC7',
                                                    py: 4,
                                                    px: 4
                                                }}
                                            >
                                                <Box
                                                    className="product-image"
                                                    sx={{
                                                        width: '80%',
                                                        maxWidth: '100px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        flexDirection: 'row',
                                                        justifyContent: 'space-around'
                                                    }}
                                                >
                                                    <img
                                                        src={item.image || '/images/products/image-placeholder-icon.png'}
                                                        alt="Product"
                                                        width="100%"
                                                    />
                                                </Box>

                                                <Box className="productInfo">
                                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                                        {item.product_name}
                                                    </Typography>
                                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                                        {item.product_number}
                                                    </Typography>

                                                    <Typography variant="body2" sx={{ mb: 2, mt: 3 }}>
                                                        Quantity
                                                    </Typography>

                                                    <Box
                                                        className="incremen-decrement-block"
                                                        sx={{ display: 'flex', alignItems: 'center', mt: 1 }}
                                                    >
                                                        <IconButton
                                                            className="increment-sign"
                                                            size="small"
                                                            onClick={() => {
                                                                const newQty = Math.max(1, item.qnt - 1);
                                                                handleUpdateCartItemQty(
                                                                    item.product_number,
                                                                    newQty,
                                                                    quantityLimit,
                                                                );
                                                            }}
                                                        >
                                                            <Icon icon="mdi:minus-thick" />
                                                        </IconButton>
                                                        <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                                            {item.qnt}
                                                        </Typography>
                                                        <IconButton
                                                            className="decrement-sign"
                                                            size="small"
                                                            onClick={() => {
                                                                const newQty = item.qnt + 1;
                                                                handleUpdateCartItemQty(
                                                                    item.product_number,
                                                                    newQty,
                                                                    quantityLimit,
                                                                );
                                                            }}
                                                        >
                                                            <Icon icon="mdi:plus-thick" />
                                                        </IconButton>
                                                    </Box>
                                                </Box>

                                                <Box className="delete-btn">
                                                    <IconButton
                                                        className="delete-sign"
                                                        size="medium"
                                                        sx={{ border: '1px solid', width: '60px', borderRadius: 1, color: '#E42728' }}
                                                        onClick={() => {
                                                            const updatedCartItems = cartItems.filter(cartItem => cartItem.product_number !== item.product_number);
                                                            setCartItems(updatedCartItems);
                                                            setSearchTerm('');
                                                            setSelectedImplants(selectedImplants.filter(selected => selected.num !== item.product_number));
                                                            setFilteredImplants([]);
                                                            // setSelectedImplants(selectedImplants.filter(selected => selected.num !== item.product_number));
                                                        }}
                                                    >
                                                        <Icon icon="mdi:delete-outline" />
                                                    </IconButton>
                                                </Box>
                                            </Card>
                                        ))}
                                </Box>
                            )}

                            {/* <Box className="step-product-list">
                                <Card className="step-product-item" sx={{ display: 'flex', alignItems: 'center', gap: 7, mb: 4, width: '100% !important', border: '1px solid #BABFC7 ', py: 4, px: 4 }}>
                                    <Box className="product-image" sx={{ width: '80%', maxWidth: '100px', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around' }}>
                                        <img src='/images/products/image-placeholder-icon.png' alt="Product" width="100%" />
                                    </Box>
                                    <Box className='productInfo'>
                                        <Typography variant='h6' sx={{ mb: 2 }}>FuzeFix Mini x1</Typography>
                                        <Typography variant='h6' sx={{ mb: 2 }}>CP-FX-1001</Typography>
                                        <Typography variant="body2" sx={{ mb: 2, mt: 3 }}>
                                            Quantity
                                        </Typography>
                                        <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                            <IconButton
                                                className="increment-sign"
                                                size="small"
                                            >
                                                <Icon icon="mdi:minus-thick" />
                                            </IconButton>
                                            <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                                1
                                            </Typography>
                                            <IconButton
                                                className="decrement-sign"
                                                size="small"
                                            >
                                                <Icon icon="mdi:plus-thick" />
                                            </IconButton>
                                        </Box>
                                    </Box>
                                </Card>
                            </Box> */}

                        </Grid>
                    </Grid>
                </DialogContent>
                {/* <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5, display: 'flex', justifyContent: 'space-between' }}  >
                    <Button variant='contained' color='warning' type='submit' onClick={handleBack} disabled={activeStep === 0}> Previous</Button>
                    <Button variant='contained' color='warning' type='submit' onClick={handleNext} disabled={activeStep === totalSteps - 1}>Next</Button>
                </DialogActions > */}
                <DialogActions
                    className="cus-secondary-greenbtn"
                    sx={{
                        border: '1px solid rgba(0, 0, 0, 0.05)',
                        pt: 5,
                        display: 'flex',
                        justifyContent: 'space-between'
                    }}
                >
                    <Button
                        variant='contained'
                        color='warning'
                        type='button'
                        onClick={handleBack}
                        disabled={activeStep === 1}
                    >
                        Previous
                    </Button>

                    {activeStep === steps?.length ? (
                        <Button
                            variant='contained'
                            color='warning'
                            type='submit'
                            onClick={handleAdd}
                        >
                            Add
                        </Button>
                    ) : (
                        <Button
                            variant='contained'
                            color='warning'
                            type='button'
                            onClick={handleNext}
                        >
                            Next
                        </Button>
                    )}
                </DialogActions>

            </Dialog >
        </div >
    )
}

export default EditCapCodesModal