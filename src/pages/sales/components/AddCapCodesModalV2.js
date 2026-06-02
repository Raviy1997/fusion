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
    Chip,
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

const AddCapCodesModalV2 = ({ open, handleClose, productDetails, soNum, searchProductList, selectedFacilityDetails, cartProducts }) => {

    const wrapperRef = useRef(null);
    const inputRef = useRef(null);
    const { product, total, inventoryQtys } = productDetails || {};
    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const router = useRouter()
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedImplants, setSelectedImplants] = useState([]);
    const [filteredImplants, setFilteredImplants] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [submissionType, setSubmissionType] = useState("capcode")
    const [lotErrors, setLotErrors] = useState({});

    const implantsProducts = useMemo(() => {
        return searchProductList.map(item => ({
            product_num: item.product_num,
            description: item.description
        }));
    }, [searchProductList]);

    const bestPrice = Number(product?.best_price || 0).toFixed(2);
    const [adding, setAdding] = useState(false);
    const [quantity, setQuantity] = useState(1)
    const [lot, setLot] = useState('')
    const [price, setPrice] = useState(bestPrice)

    useEffect(() => {
        if (product) {
            const isAlreadyInCart = cartItems.some(item =>
                item.partId === product.partId && item.product_type === 'Normal'
            );
            if (isAlreadyInCart) return;

            const newItem = {
                product_type: 'Normal',
                item_type: 'Normal',
                partId: product?.partId,
                product_number: product?.num,
                product_name: product?.description,
                upc: product?.upc,
                qnt: 1,
                image: product?.image,
                unit_price: Number(product?.best_price || 0).toFixed(2),
                availability: '',
                uom: product?.uom,
                lot_num: '',
                note: '',
                total_price: Number(product?.best_price || 0).toFixed(2),
                default_unit_price: Number(product?.best_price).toFixed(2)
            };

            setCartItems(prev => [...prev, newItem]);
        }

    }, [product])

    useEffect(() => {
        if (!product) return;

        setCartItems((prevItems) =>
            prevItems.map((item) => {
                if (
                    item.partId === product.partId &&
                    item.product_type === 'Normal'
                ) {
                    return {
                        ...item,
                        unit_price: Number(price).toFixed(2),
                        total_price: Number(price) * (item.qnt || 1),
                    };
                }
                return item;
            })
        );
    }, [price]);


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

    const filteredProucts = useMemo(() => {
        if (!searchTerm?.trim()) return implantsProducts;

        const term = searchTerm.toLowerCase();

        return implantsProducts.filter(imp =>
            `${imp.product_num} ${imp.description}`
                .toLowerCase()
                .includes(term)
        );
    }, [implantsProducts, searchTerm]);

    const handleProductDetail = async (e, productNum) => {
        e.preventDefault();

        const res = await productsArray.fetchCapCodeImplantInfo(productNum, selectedFacilityDetails?.fusion_facility_id || '');

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const product = res?.data?.product_info;
            const product_image = product.image === "" || product.image === undefined
                ? '/images/products/image-placeholder-icon.png'
                : product.image

            const partId = product.partId;

            const isAlreadyAdded = cartItems.some(item =>
                item.partId === partId && item.product_type === 'Normal'
            );
            if (isAlreadyAdded) return false;

            const productInfoObj = {
                product_type: 'capcode',
                item_type: 'Implant',
                partId: product?.partId,
                product_number: product?.num,
                product_name: product?.description,
                upc: product?.upc,
                qnt: 1,
                image: product_image,
                unit_price: parseFloat(0).toFixed(2),
                availability: '',
                uom: product?.uom,
                lot_num: '',
                note: '',
                total_price: 0.0,
                default_unit_price: product?.price,
                step_number: 0
            };

            setCartItems(prev => [...prev, productInfoObj]);
            return true;
        }

        return false;
    };

    const handleAdd = async () => {
        if (adding) return;
        setAdding(true);
        try {
            if (!selectedImplants.length) {
                toast.error(
                    `Please select at least one implant to proceed`,
                    {
                        position: 'top-center',
                        autoClose: 3000,
                        closeOnClick: true,
                        pauseOnHover: true,
                    }
                );
                return;
            }

            const sterileErrors = {};

            cartItems.forEach(item => {
                const isSterileProduct =
                    item?.product_name?.toLowerCase()?.includes('sterile');

                if (isSterileProduct && !item?.lot_num?.trim()) {
                    sterileErrors[item.product_name] = true;
                }
            });

            if (Object.keys(sterileErrors).length > 0) {
                setLotErrors(sterileErrors);
                return;
            }
            setLotErrors({});

            const filteredCartItems = cartItems.filter(item => item.product_number !== 'None');
            const uniqueItemsMap = new Map();
            filteredCartItems.forEach(item => {
                const key = `${item.product_number}-${item.step_number}-${item.product_type}`;
                if (!uniqueItemsMap.has(key)) {
                    uniqueItemsMap.set(key, item);
                }
            });

            let uniqueCartItems = Array.from(uniqueItemsMap.values());
            const normalParent = uniqueCartItems.find(
                x =>
                    x.product_type === "Normal" &&
                    x.item_type === "Normal"
            );

            if (normalParent) {
                uniqueCartItems = uniqueCartItems.map(item => {
                    if (item.product_type === "capcode" && item.item_type === "Implant") {
                        return {
                            ...item,
                            parentItemId: normalParent.product_number
                        };
                    }
                    return item;
                });
            }
            const res = await productsArray.addToCartCapCodeProduct(uniqueCartItems, submissionType, soNum)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                if (router?.query?.so_num) {
                    billFacility.fetchEditItem(router?.query?.so_num)
                } else {
                    billFacility.fetchBillFacilities()
                }
                handleCloseModal()
            }
        } finally {
            setAdding(false);
        }
    };

    const handleUpdateCartItemQty = (
        product_number,
        newQty,
    ) => {
        let totalQty = 0;

        cartItems.forEach(item => {
            if (item.product_number === product_number) {
                totalQty += parseInt(newQty || 0);
            } else {
                totalQty += parseInt(item.qnt || 0);
            }
        });

        const updatedItems = cartItems.map(item => {
            if (item.product_number === product_number) {
                return {
                    ...item,
                    qnt: newQty
                };
            }
            return item;
        });

        setCartItems(updatedItems);
    };

    const handleCloseModal = () => {
        handleClose()
        setSelectedImplants([]);
        setFilteredImplants([]);
        setCartItems([]);
        setSearchTerm('');
        setPrice('0.00');
    }

    return (
        <div>
            <Dialog
                className="lg-modal-popup"
                open={open}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleCloseModal()
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57", }}>
                    <Typography variant='h6' component='span' color="white">
                        Add CAP Code
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleCloseModal}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={7} className="productInfoSec" sx={{ flexWrap: 'wrap' }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>{product?.description}</Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 2 }}>{product?.num}</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: '700', color: '#fdb615', mb: 2 }}>${Number(product?.best_price).toFixed(2)}</Typography>

                            <Box className="product-list" sx={{ mb: 5, mt: 5 }}>
                                <label>
                                    Search &{' '} Add Items
                                </label>
                                <Box ref={wrapperRef} className="fus-search-sec cus-step-search" sx={{ position: 'relative', mb: 4 }}>
                                    <Autocomplete
                                        multiple
                                        disableCloseOnSelect={false}
                                        options={filteredProucts}
                                        value={selectedImplants}

                                        isOptionEqualToValue={(option, value) =>
                                            option?.product_num === value?.product_num
                                        }

                                        getOptionLabel={(option) =>
                                            option?.product_num && option?.description
                                                ? `${option.product_num} - ${option.description}`
                                                : option?.product_num || ""
                                        }

                                        onChange={async (event, newValue) => {
                                            const latestImplant = newValue[newValue.length - 1];
                                            if (!latestImplant) return;

                                            setSearchLoading(true);

                                            try {
                                                const isAlreadyAdded = cartProducts?.some(
                                                    item => item.product_number === latestImplant.product_num
                                                );

                                                if (isAlreadyAdded) {
                                                    toast.error(
                                                        <>
                                                            Duplicate Item Detected
                                                            <br />
                                                            Item already added into the cart
                                                        </>
                                                    );
                                                    return;
                                                }

                                                const isAdded = await handleProductDetail(
                                                    event,
                                                    latestImplant.product_num
                                                );

                                                if (isAdded) {
                                                    setSelectedImplants(prev => [...prev, latestImplant]);
                                                }

                                                if (inputRef.current) {
                                                    inputRef.current.blur();
                                                }

                                                setIsInputFocused(false);
                                            } finally {
                                                setSearchLoading(false);
                                            }
                                        }}
                                        onInputChange={(event, newInputValue, reason) => {
                                            if (reason === "input") {
                                                setSearchTerm(newInputValue);
                                            }

                                            if (reason === "clear" || newInputValue === "") {
                                                setSearchTerm("");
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
                                                            {searchLoading ? (
                                                                <CircularProgress size={18} sx={{ mr: 3 }} />
                                                            ) : (
                                                                <IconButton color="inherit">
                                                                    <Icon icon="mdi:search" />
                                                                </IconButton>
                                                            )}
                                                        </InputAdornment>
                                                    )
                                                }}
                                            />
                                        )}

                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    {...getTagProps({ index })}
                                                    label={`${option.product_num} - ${option.description}`}
                                                    sx={{
                                                        backgroundColor: "#f9a825",
                                                        color: "#fff",
                                                        fontWeight: 500
                                                    }}
                                                    onDelete={() => {

                                                        const deletedNum = option.product_num;

                                                        setSelectedImplants(prev =>
                                                            prev.filter(item => item.product_num !== deletedNum)
                                                        );

                                                        setCartItems(prev =>
                                                            prev.filter(
                                                                item =>
                                                                    !(
                                                                        item.product_number === deletedNum
                                                                    )
                                                            )
                                                        );
                                                    }}
                                                />
                                            ))
                                        }

                                        ListboxProps={{
                                            style: { maxHeight: 200, overflowY: "auto" }
                                        }}

                                        noOptionsText={
                                            isInputFocused
                                                ? "No matching implants"
                                                : "Type to search implants"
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
                            </Typography>

                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <CustomTextField
                                    id="unit-price"
                                    fullWidth
                                    value={price}
                                    onChange={(e) => {
                                        const val = e.target.value;

                                        if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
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
                                    {[...cartItems]
                                        .filter(
                                            item =>
                                                item.product_type === 'capcode' &&
                                                item.item_type === 'Implant' &&
                                                item.product_number !== 'None'
                                        )
                                        .reverse()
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
                                                            disabled={item.qnt === 1}
                                                            sx={{
                                                                color: item.qnt === 1 ? 'grey.400' : 'inherit'
                                                            }}
                                                            onClick={() => {
                                                                const newQty = Math.max(1, item.qnt - 1);
                                                                handleUpdateCartItemQty(
                                                                    item.product_number,
                                                                    newQty,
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
                                                                );
                                                            }}
                                                        >
                                                            <Icon icon="mdi:plus-thick" />
                                                        </IconButton>
                                                    </Box>
                                                    {console.log(item, "itemitem")}
                                                    {item?.product_name?.toLowerCase()?.includes('sterile') && (
                                                        <>
                                                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                                                Lot # {item?.product_name?.toLowerCase()?.includes('sterile') && (
                                                                    <span className='astrick-sign'>*</span>
                                                                )}
                                                            </Typography>
                                                            <Box className="lot" sx={{ mb: 5 }} >
                                                                <CustomTextField
                                                                    value={item?.lot_num || ''}
                                                                    onChange={(e) => {
                                                                        setLotErrors(prev => ({
                                                                            ...prev,
                                                                            [item.product_number]: false
                                                                        }));

                                                                        const updatedCartItems = cartItems.map(cartItem =>
                                                                            cartItem.product_number === item.product_number
                                                                                ? {
                                                                                    ...cartItem,
                                                                                    lot_num: e.target.value
                                                                                }
                                                                                : cartItem
                                                                        );

                                                                        setCartItems(updatedCartItems);
                                                                    }}
                                                                    error={lotErrors[item.product_name]}
                                                                    helperText={
                                                                        lotErrors[item.product_name]
                                                                            ? 'Lot number is required'
                                                                            : ''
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
                                                            {item?.product_name?.toLowerCase()?.includes('sterile') && (
                                                                <Typography variant="body2" sx={{ fontSize: '14px !important', }}>
                                                                    For multiple quantities, enter lot #'s in a comma-separated list
                                                                </Typography>
                                                            )}
                                                        </>
                                                    )}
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
                                                            setSelectedImplants(selectedImplants.filter(selected => selected.product_number !== item.product_num));
                                                            setFilteredImplants([]);
                                                        }}
                                                    >
                                                        <Icon icon="mdi:delete-outline" />
                                                    </IconButton>
                                                </Box>
                                            </Card>
                                        ))}
                                </Box>
                            )}

                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions
                    className="cus-secondary-greenbtn"
                    sx={{
                        border: '1px solid rgba(0, 0, 0, 0.05)',
                        pt: 5,
                        display: 'flex',
                        justifyContent: 'end'
                    }}
                >

                    <Button
                        variant='contained'
                        color='warning'
                        type='submit'
                        onClick={handleAdd}
                        startIcon={
                            adding ? <CircularProgress size={16} /> : <></>
                        }
                    >
                        Add
                    </Button>
                </DialogActions>
            </Dialog >
        </div >
    )
}

export default AddCapCodesModalV2