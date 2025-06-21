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

const AddLapiLockItemModal = ({ open, handleClose, productDetails, lapiLockProducts, implantsProducts, allAddOns, isPriceLocked, myRole, selectedFacility, }) => {
    const productsArray = featuredProducts()

    const [searchImplantTerm, setSearchImplantTerm] = useState('');
    const [filteredImplants, setFilteredImplants] = useState([]);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [price, setPrice] = useState('0.00')
    const [invoiceFormat, setInvoiceFormat] = useState('No');
    const llProductDetails = productsArray?.llProductInfo?.products_details || null;


    const [quantity, setQuantity] = useState(1)
    const [lot, setLot] = useState('')
    const [isOverrideRequested, setIsOverrideRequested] = useState(false);

    const [openEditItem, setOpenEditItem] = useState(false)
    const handleClickOpenEditItem = () => setOpenEditItem(true)
    const handleClickCloseEditItem = () => setOpenEditItem(false)

    const handleIncrement = () => setQuantity(prev => prev + 1)
    const handleDecrement = () => {
        if (quantity > 1) setQuantity(prev => prev - 1)
    }


    console.log(llProductDetails, "isOverrideRequested",)

    const wrapperRef = useRef(null);

    const { product } = productDetails || {};


    useEffect(() => {
        if (product?.best_price) {
            setPrice(Number(product.best_price).toFixed(2))
        }
    }, [productDetails])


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

    useEffect(() => {
        setInvoiceFormat('No');
    }, []);


    const {

        control,
        handleSubmit,
        setValue,
        register,
        formState: { errors },
        watch,
        reset
    } = useForm({
        // resolver: yupResolver(schema),
        invoiceFormat: 'No',

    })

    useEffect(() => {
        const current = watch('invoiceFormat');
        if (!current) {
            setValue('invoiceFormat', 'No');
        }
    }, []);


    const handleProductDetail = async (partNumber) => {
        // const selectedCustomer = selectedFacility
        //     ? customers.find((customer) => customer.Number === selectedFacility)
        //     : null;

        const customerName = selectedFacility || '';

        // const cartPartNumbers = cartProducts.map(product => product.product_number);
        // if (cartPartNumbers.includes(partNumber)) {
        //     toast.error(
        //         <>
        //             Duplicate Item Detected
        //             <br />
        //             Item already added into the cart
        //         </>
        //     );
        //     return;
        // }


        // const isPartNumberLapiLock = lapiLockProducts.includes(partNumber);
        // const cartHasItems = cartProducts.length > 0;
        // const cartHasOnlyNonLapiLock = cartProducts.some(
        //     product => !lapiLockProducts.includes(product.product_number)
        // );

        // if (isPartNumberLapiLock && cartHasItems && cartHasOnlyNonLapiLock) {
        //     toast.error(
        //         <>
        //             <strong>Conflicting Items Detected</strong>
        //             <br />
        //             You cannot add a LapiLock item to your Sales Order because it currently contains non-LapiLock items.
        //             <br />
        //             Please clear your cart, add the LapiLock item first, and then proceed to add other parts.
        //         </>,
        //         { duration: 5000 }
        //     );
        //     return;
        // }
        console.log(partNumber, customerName, "partNumber, customerName")


        const res = await productsArray.fetchLapiLockProductDetails({
            productNumber: partNumber,
            customerName: customerName
        });


        if (res?.messageCode === 200 && res?.message === 'success') {
            console.log(res, "res")
            handleClickOpenEditItem()
            // const productNum = res?.data?.product?.num;

            // if (lapiLockProducts.includes(productNum)) {
            //     handleClickOpenAddLapiLockItem();
            // } else {
            //     handleClickOpenAddItem();
            // }


            // setProductDetails(res?.data);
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


    const handleEditCartItem = async () => {
        // const total_price = (Number(price) * Number(quantity)).toFixed(2)

        // const res = await billFacility.updateCartItem({
        //     product_number: productDetails?.product_number,
        //     qty: quantity,
        //     unit_price: price,
        //     lot_num: lot,
        //     note: '',
        //     total_price: total_price,
        //     default_unit_price: productDetails?.default_unit_price || price,
        //     cart_type: 'invoice'
        // })

        // if (res?.messageCode === 200) {
        handleClose()
        // }

    }

    return (
        <div>

            <Dialog
                className="lg-modal-popup"
                open={open}
                onClose={handleClose}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClose}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={10} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo' xs={12} sm={6} lg={6}>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{product?.description}</Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{product?.num}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(product?.best_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ width: '100%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    product?.image
                                        ? `data:image/jpeg;base64,${productDetails?.product?.image}`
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
                                                    onClick={() => {
                                                        setSearchImplantTerm(`${item.product_num} - ${item.description}`);
                                                        setFilteredImplants([]);
                                                        setIsInputFocused(false);

                                                        // const partNumber = item.product_num.split(' - ')[0]?.trim();

                                                        handleProductDetail(item.product_num)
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


                            <Box sx={{ mt: 5, mb: 5, width: '90%', overflow: 'auto' }}>
                                <Box className="product-infoItem" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 2, width: '100%' }}>

                                    {/* Product Image and Icon */}
                                    <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4 }}>
                                        <IconButton sx={{ marginRight: 1 }}>
                                            <Icon icon="mdi:cash" fontSize={25} />
                                        </IconButton>

                                    </Box>

                                    {/* Product Info */}
                                    <Box className="product-content" sx={{ minWidth: 132, wordBreak: 'break-all' }}>
                                        <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>Lorium</Typography>
                                        <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>Lorium123</Typography>
                                        <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                            <Typography variant='div'>QTY: <b>22</b></Typography>
                                            <Typography variant='div'>
                                                Price:<b>$22</b>
                                            </Typography>
                                        </Box>
                                    </Box>

                                    {/* Actions */}
                                    <Box className="action" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{ background: '#FF8510', color: '#fff' }}>
                                            <Icon icon="mdi:square-edit-outline" />
                                        </IconButton>
                                        <IconButton onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')} sx={{ background: '#E42728', color: '#fff' }}>
                                            <Icon icon="mdi:delete-outline" />
                                        </IconButton>
                                    </Box>
                                </Box>
                            </Box>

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
                                {allAddOns?.map((addOn) => (
                                    <FormGroup key={addOn.code} sx={{ mt: 3 }}>
                                        <Controller
                                            name={addOn.code} control={control} defaultValue={false}
                                            render={({ field }) => (
                                                <FormControlLabel
                                                    label={`${addOn.code} - ${addOn.description}`}
                                                    control={
                                                        <Checkbox
                                                            {...field}
                                                            checked={field.value}
                                                            sx={{
                                                                '& .MuiSvgIcon-root': {
                                                                    color: 'black', borderColor:
                                                                        'black'
                                                                }
                                                            }}
                                                        />
                                                    }
                                                />
                                            )}
                                        />
                                    </FormGroup>
                                ))}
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
                    <Button variant='contained' color='warning' type='submit'>Add</Button>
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
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{llProductDetails?.product_number}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(llProductDetails?.unit_price).toFixed(2)}</Typography>

                            <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src={
                                    llProductDetails?.image
                                        ? `data:image/jpeg;base64,${llProductDetails?.image}`
                                        : '/images/products/image-placeholder-icon.png'
                                } alt="Product" width="100%" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:{llProductDetails?.upc}</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F' }}>Availability: {Object.keys(llProductDetails?.total || {}).length > 0 ? productDetails.total.avl_for_sale : 0}
                            </Typography>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Unit Price
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <Icon icon='mdi:currency-usd' fontSize={20} />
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
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start' }}>
                                                <Icon icon='mdi:currency-usd' fontSize={20} color="#673ab7" />
                                            </InputAdornment>
                                        ),
                                        inputMode: 'decimal'
                                    }}
                                    inputProps={{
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
                                >
                                    <Icon icon="mdi:plus-thick" />
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 5 }} >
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
                    <Button variant='contained' color='warning' type='submit' onClick={handleEditCartItem}> Save </Button>
                </DialogActions >
            </Dialog >


        </div>
    )
}

export default AddLapiLockItemModal