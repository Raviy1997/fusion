import React, { useEffect, useRef, useState } from 'react'
import { Box, Button, Card, CardContent, IconButton, InputAdornment, TextField, Typography, CircularProgress } from '@mui/material'
import { Icon } from '@iconify/react'
import Grid from '@mui/material/Grid';
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders';
import { useSpinner } from 'src/context/SpinnerContext';
import { featuredProducts } from 'src/hooks/settings/featuredProducts';
import { useCart } from 'src/context/CartContext';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast'
import MetalogixModal from './components/MetalogixModal';

const createInventoryOrder = () => {
    const inventory = useinventory()
    const productsArray = featuredProducts()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const router = useRouter()
    const { handleAddToCartWithTracking, updateCartCounts, removeFromCart } = useCart();
    const [responseData, setResponseData] = useState(null);
    const [cartProducts, setCartProducts] = useState([])
    const [openMetalogix, setOpenMetalogix] = useState(false);
    const [pendingQuantity, setPendingQuantity] = useState(null);
    const [proceedCheckoutAfterModal, setProceedCheckoutAfterModal] = useState(false);

    const handleOpenMetalogixModal = (newQty) => {
        setPendingQuantity(newQty);
        setOpenMetalogix(true);
    };

    const handleCloseMetalogixModal = () => {
        setOpenMetalogix(false);
        setPendingQuantity(null);

        if (proceedCheckoutAfterModal) {
            proceedCheckout();
            setProceedCheckoutAfterModal(false);
        }
    };


    const handleUpdateQuantity = () => {
        if (pendingQuantity !== null) {
            const updatedCart = cartProducts.map(product => {
                if (product?.part_number === '100540') {
                    return {
                        ...product,
                        qty: pendingQuantity + 1
                    };
                }
                return product;
            });

            setCartProducts(updatedCart);

            if (proceedCheckoutAfterModal) {
                proceedCheckout(updatedCart);
                setProceedCheckoutAfterModal(false);
            }

        } else {
            if (proceedCheckoutAfterModal) {
                proceedCheckout(cartProducts);
                setProceedCheckoutAfterModal(false);
            }
        }

        setPendingQuantity(null);
        setOpenMetalogix(false);
    };
    const [removeItemLoading, setRemoveItemLoading] = useState(null)
    const [clearCartLoading, setClearCartLoading] = useState(false)
    const [saveProgressLoading, setSaveProgressLoading] = useState(false)
    const [checkoutLoading, setCheckoutLoading] = useState(false)
    const [orderId, setOrderId] = useState(null)
    const [encryptedOrderId, setEncryptedOrderId] = useState(null)
    const [initialPageLoad, setInitialPageLoad] = useState(true)
    const [addItemLoading, setAddItemLoading] = useState(false)
    useEffect(() => {
        if (router.isReady) {
            const queryOrderId = router.query.orderId
            setEncryptedOrderId(queryOrderId ? queryOrderId : '')
        }
    }, [router.isReady, router.query.orderId])


    const searchProductList = (
        responseData?.product_list ||
        inventory?.requestInventoryData?.product_list ||
        []
    ).slice().sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    const allograftProduct = inventory?.requestInventoryData?.fb_allograft_products
    const topLockProducts = inventory?.requestInventoryData?.topLock_suture_tape_products

    useEffect(() => {
        inventory.fetchRequestInventory()
    }, [])

    useEffect(() => {
        updateCartCounts(inventory?.requestInventoryData?.carts)
    }, [inventory?.requestInventoryData?.carts])


    useEffect(() => {

        if (initialPageLoad) {

            setPageLoading(inventory.loading)

            if (!inventory.loading) {
                setInitialPageLoad(false)
                setPageLoading(false)
            }
        }

    }, [inventory.loading, initialPageLoad])

    const initialLoadRef = useRef(false);
    const initialOrderRef = useRef(null);

    useEffect(() => {
        if (!encryptedOrderId) {
            initialLoadRef.current = false;
            initialOrderRef.current = null;
            return;
        }

        let cancelled = false;
        const fetchInventory = async () => {
            try {
                const res = await inventory.fetchRequestInventory(encryptedOrderId);
                if (cancelled) return;

                if (res?.messageCode === 200 && res?.messageType === 'success') {
                    const apiParts = res?.data?.part || [];
                    setCartProducts(apiParts);
                    setOrderId(res?.data?.orderId || '');

                    initialLoadRef.current = true;
                    initialOrderRef.current = encryptedOrderId;
                }
            } catch (err) {
                console.error("Error fetching inventory:", err);
            }
        };

        fetchInventory();
        return () => {
            cancelled = true;
        };
    }, [encryptedOrderId]);

    useEffect(() => {
        const latestParts = inventory?.requestInventoryData?.part || [];

        if (latestParts.length === 0) {
            setCartProducts([])
            return
        }

        setCartProducts(prev => {

            const prevMap = new Map(prev.map(p => [p.part_number, p]));

            latestParts.forEach(p => {
                const existing = prevMap.get(p.part_number);
                if (existing) {
                    prevMap.set(p.part_number, {
                        ...p,
                        qty: existing.qty ?? p.qty ?? 1
                    });
                } else {
                    prevMap.set(p.part_number, { ...p, qty: Number(p.qty) || 1 });
                }
            });

            return Array.from(prevMap.values());
        });
    }, [inventory, router.query.orderId]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([])
    const [quantity, setQuantity] = useState(1)


    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.trim() === '') {
            setFilteredProducts([]);
            return;
        }

        const filtered = searchProductList.filter(item =>
            item.toLowerCase().includes(value.toLowerCase())
        );

        setFilteredProducts(filtered);
    };

    const handleProductDetail = async (partNumber) => {
        const res = await inventory.fetchProductRequestInventory(partNumber)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleToInventoryOrder(res?.data?.part?.Num, res?.data?.part?.Partid, res?.data?.part?.Description, res?.data?.part?.Image)
        }
    };

    const handleClickSaveProgress = async () => {

        try {

            setSaveProgressLoading(true)

            const res = await inventory.saveProgress(
                cartProducts,
                orderId ?? undefined
            )

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                router.push('/inventory/saved-orders/')
            }

        } finally {
            setSaveProgressLoading(false)
        }
    }

    const handleCartValidation = (partNumber) => {
        const cartIsNotEmpty = cartProducts.length > 0;
        const isNewAllograft = allograftProduct?.includes(partNumber);
        const isCartAllograft = allograftProduct?.includes(cartProducts[0]?.part_number);

        if (cartIsNotEmpty) {
            if (isNewAllograft && !isCartAllograft) {
                toast.error(
                    "Unable to add Allograft item: Inventory order cannot mix Allograft items with other products. Please clear your current selections to add Allograft items.",
                    "Conflicting Items Detected."
                );
                return false;
            } else if (!isNewAllograft && isCartAllograft) {
                toast.error(
                    "Unable to add other item: Inventory order cannot mix other items with Allograft products. Please clear your current selections to add other items.",
                    "Conflicting Items Detected."
                );
                return false;
            }
        }

        if (cartProducts.length > 49) {
            toast.error(
                "You have reached the maximum number of items allowed in the cart. If necessary, please place an additional order with the remaining items needed.",
                "OOPS!"
            );
            return false;
        }

        return true;
    };


    const handleToInventoryOrder = async (partNumber, partID, description, image) => {

        const canProceed = handleCartValidation(partNumber);

        if (!canProceed) {
            setSearchTerm('');
            return;
        }

        const isDuplicate = cartProducts.some(
            (item) =>
                item.product_number === partNumber ||
                item.partId === partID
        );

        if (isDuplicate) {
            toast.error(
                <>
                    Duplicate Item Detected
                    <br />
                    Item already added into the cart
                </>
            );
            setSearchTerm('');
            return;
        }

        const updatedData = {
            cart_type: 'cart',
            product_number: partNumber,
            partId: partID,
            description: description,
            product_image: image,
            order_id: router?.query?.orderId || ''
        }

        try {
            setAddItemLoading(true)

            const res = await productsArray.addToCartProduct(updatedData)

            if (res?.messageCode === 200 && res?.messageType === 'success') {

                if (encryptedOrderId) {
                    await inventory.fetchRequestInventory(encryptedOrderId)
                } else {
                    await inventory.fetchRequestInventory()
                }

                setSearchTerm('');
            }
        } finally {
            setAddItemLoading(false)
        }
    }

    const disableButtons = cartProducts?.length < 1

    const handleRemoveCartItem = async (
        productNumber,
        partId,
        numOfItem
    ) => {

        try {

            if (numOfItem === 'all') {
                setClearCartLoading(true)
            } else {
                setRemoveItemLoading(productNumber)
            }

            const res = await productsArray.removeCartItem(
                productNumber,
                partId,
                numOfItem,
                'cart',
                encryptedOrderId
            )

            if (res?.messageCode === 200 && res?.messageType === 'success') {

                if (encryptedOrderId) {
                    await inventory.fetchRequestInventory(encryptedOrderId);
                } else {
                    await inventory.fetchRequestInventory()
                }

                setCartProducts(prev =>
                    numOfItem === 'one'
                        ? prev.filter(p => p.part_number !== productNumber)
                        : []
                );
            }

        } finally {

            setClearCartLoading(false)
            setRemoveItemLoading(null)
        }
    }

    // const handleIncrement = (partId) => {
    //     setCartProducts(prev =>
    //         prev.map(product =>
    //             product?.partId === partId
    //                 ? { ...product, qty: Number(product?.qty) + 1 }
    //                 : product
    //         )
    //     );
    // };

    const handleIncrement = (partId, number) => {
        setCartProducts(prev =>
            prev.map(product => {
                if (product?.partId !== partId) return product;

                const isTopLock = topLockProducts?.includes(number);

                if (!isTopLock) {
                    return { ...product, qty: Number(product?.qty) + 1 };
                }

                const allowedQty = [12, 24, 36, 48];
                const currentQty = Number(product?.qty);

                const nextQty = allowedQty.find(q => q > currentQty);

                return {
                    ...product,
                    qty: nextQty || 48
                };
            })
        );
    };

    // const handleDecrement = (partId, number) => {
    //     setCartProducts(prev =>
    //         prev.map(product =>
    //             product?.partId === partId && product?.qty > 1
    //                 ? { ...product, qty: product?.qty - 1 }
    //                 : product
    //         )
    //     );
    // };

    const handleDecrement = (partId, number) => {
        setCartProducts(prev =>
            prev.map(product => {
                if (product?.partId !== partId) return product;

                const isTopLock = topLockProducts?.includes(number);

                if (!isTopLock) {
                    return product?.qty > 1
                        ? { ...product, qty: product?.qty - 1 }
                        : product;
                }

                const allowedQty = [12, 24, 36, 48];
                const currentQty = Number(product?.qty);

                const prevQty = [...allowedQty]
                    .reverse()
                    .find(q => q < currentQty);

                return {
                    ...product,
                    qty: prevQty || 12
                };
            })
        );
    };


    const handleClickCheckout = () => {
        const oddMetalogixProduct = cartProducts.find(
            product => product?.part_number === '100540' && product?.qty % 2 !== 0
        );

        if (oddMetalogixProduct) {
            setPendingQuantity(oddMetalogixProduct.qty);
            setOpenMetalogix(true);
            setProceedCheckoutAfterModal(true);
        } else {
            proceedCheckout();
        }
    };


    const proceedCheckout = async (cart = cartProducts) => {

        try {

            setCheckoutLoading(true)

            const res = await inventory.requestInventoryConfirmation(
                cart,
                orderId ?? undefined
            );

            if (res?.messageCode === 200 && res?.messageType === 'success') {

                sessionStorage.setItem(
                    'requestInventory',
                    JSON.stringify(res?.data)
                );

                router.push('/inventory/requestInventoryConfirmation/');
            }

        } finally {
            setCheckoutLoading(false)
        }
    };

    return (
        <div>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Inventory Order <small>Request for inventory items</small>
                </Typography>
            </Box>

            <Box sx={{ position: 'relative' }}>

                {pageLoading && !openMetalogix && (
                    <Box className="ModuleloaderV2" sx={{ marginTop: "20px" }}>
                        <CircularProgress />
                    </Box>
                )}

                <Grid container spacing={10}>
                    <Grid item xs={12} sm={5} lg={5}>
                        <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
                            <CardContent>

                                <Typography variant='h4' sx={{ pb: 1 }}>
                                    Search & Add Items
                                </Typography>
                                <Box className="fus-search-sec" sx={{ position: 'relative' }}>
                                    <TextField
                                        fullWidth
                                        className="fus-search-field"
                                        placeholder="Search by Part # or Description"
                                        variant="outlined"
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    {addItemLoading ? (
                                                        <CircularProgress
                                                            size={20}
                                                            sx={{
                                                                color: '#fcbf49'
                                                            }}
                                                        />
                                                    ) : (
                                                        <IconButton color="inherit">
                                                            <Icon icon="mdi:search" />
                                                        </IconButton>
                                                    )}
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    {filteredProducts.length > 0 && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: '100%',
                                                left: 0,
                                                width: '100%',
                                                maxHeight: 220,
                                                overflowY: 'auto',
                                                backgroundColor: '#fff',
                                                border: '1px solid #d4d4d4',
                                                boxShadow: 3,
                                                zIndex: 99,
                                            }}
                                        >
                                            {filteredProducts.map((item, index) => (

                                                <Box
                                                    key={index}
                                                    sx={{
                                                        px: 3,
                                                        py: 3,
                                                        borderBottom: '1px solid #d4d4d4',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            backgroundColor: '#e9e9e9',
                                                        },
                                                    }}
                                                    onClick={() => {
                                                        setSearchTerm(item);
                                                        setFilteredProducts([]);

                                                        const partNumber = item.split(' - ')[0]?.trim();

                                                        handleProductDetail(partNumber)
                                                    }}
                                                >
                                                    {item}
                                                </Box>))}
                                        </Box>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={7} lg={7}>
                        <Card sx={{ flex: 1.5, padding: 2 }}>
                            <CardContent>
                                <Typography variant='h4' sx={{ pb: 3 }}>
                                    Inventory Request Items
                                </Typography>

                                <Grid container spacing={5} className=" InventoryRequest" sx={{ mb: 7 }}>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Button
                                            sx={{ width: '100%' }}
                                            variant="outlined"
                                            disabled={disableButtons || clearCartLoading}
                                            onClick={() => handleRemoveCartItem(null, null, 'all')}
                                        >
                                            {clearCartLoading ? (
                                                <>  <CircularProgress size={20} color="warning" />clearing </>
                                            ) : (
                                                <>
                                                    <Icon icon="mdi:backspace-outline" />
                                                    &nbsp; Clear Cart
                                                </>
                                            )}
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4} className="hidden-btn">
                                        <Button
                                            sx={{ width: '100%' }}
                                            className="hidden-btn"
                                            variant="outlined"
                                            onClick={handleClickSaveProgress}
                                            disabled={disableButtons || saveProgressLoading}
                                        >
                                            {saveProgressLoading ? (
                                                <> <CircularProgress size={20} color="warning" /> saving</>
                                            ) : (
                                                <>
                                                    <Icon icon="mdi:content-save-outline" />
                                                    &nbsp; Save Progress
                                                </>
                                            )}
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Button
                                            sx={{ width: '100%' }}
                                            variant="contained"
                                            color="warning"
                                            disabled={disableButtons || checkoutLoading}
                                            onClick={handleClickCheckout}
                                        >
                                            {checkoutLoading ? (
                                                <>  <CircularProgress size={20} sx={{ color: '#fff' }} /> Checkout </>
                                            ) : (
                                                <>
                                                    <Icon icon="mdi:cart-outline" />
                                                    &nbsp; Checkout
                                                </>
                                            )}
                                        </Button>

                                    </Grid>
                                </Grid>


                                {cartProducts?.length > 0 ? cartProducts?.map((product) =>
                                    <Card className="inventory-product-list" sx={{ mb: 5, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                        {/* Product Image (Placeholder) */}
                                        <Box className="item-img" sx={{ padding: 5, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img src={
                                                product?.image && !product?.image.includes('/static/assets/images/image-placeholder-icon.png')
                                                    ? product?.image
                                                    : '/images/products/image-placeholder-icon.png'
                                            } alt="Product" width="100" height="100" />
                                        </Box>
                                        <Box className="item-content" sx={{ padding: 5 }} >
                                            <Typography variant="body2" sx={{ fontSize: '13px', fontWeight: '600' }}>{product?.part_description}</Typography>
                                            <Typography variant="body2" sx={{ color: '#717273', fontSize: '14px', fontWeight: '600' }}>{product?.part_number}</Typography>
                                            <Typography variant="body2" sx={{ fontSize: '12.25px', mb: 2, mt: 3 }}>
                                                Quantity
                                            </Typography>
                                            <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                                <IconButton
                                                    className="increment-sign"
                                                    size="small"
                                                    onClick={() => handleDecrement(product?.partId, product?.part_number)}
                                                    // disabled={product?.qty === 1}\
                                                    disabled={topLockProducts?.includes(product?.part_number) ? product?.qty === 12 : product?.qty === 1}
                                                    sx={{
                                                        color: topLockProducts?.includes(product?.part_number) && product?.qty === 12 ? 'grey.400' : 'error.main'
                                                    }}
                                                // sx={{ color: product?.qty === 1 ? 'grey.400' : 'error.main' }}
                                                >
                                                    <Icon icon="mdi:minus-thick" />
                                                </IconButton>
                                                <Typography className="inc-dec-valu" variant="body1" sx={{ color: "black", mx: 1 }}>
                                                    {product?.qty}
                                                </Typography>

                                                <IconButton
                                                    className="decrement-sign"
                                                    size="small"
                                                    onClick={() => handleIncrement(product?.partId, product?.part_number)}
                                                    disabled={topLockProducts?.includes(product?.part_number) && product?.qty >= 48}
                                                    sx={{
                                                        color: topLockProducts?.includes(product?.part_number) && product?.qty >= 48 ? 'grey.400' : 'primary.main'
                                                    }}
                                                // color="primary"
                                                >
                                                    <Icon icon="mdi:plus-thick" />
                                                </IconButton>
                                            </Box>
                                            {topLockProducts?.includes(product?.part_number) &&
                                                <Typography variant="body2" sx={{ color: '#717273', fontSize: '12.25px', mb: 2, mt: 5 }}>
                                                    This item ships in a single carton consisting of 12 units.
                                                </Typography>
                                            }
                                        </Box>

                                        {/* Remove Button */}
                                        <Box className="product-action" sx={{ padding: 5 }}>
                                            <Button
                                                variant="outlined"
                                                color="error"
                                                disabled={removeItemLoading === product?.part_number}
                                                onClick={() =>
                                                    handleRemoveCartItem(
                                                        product?.part_number,
                                                        product?.partId,
                                                        'one'
                                                    )
                                                }
                                                startIcon={
                                                    removeItemLoading === product?.part_number ? (
                                                        <CircularProgress
                                                            size={16}
                                                            sx={{ color: 'error.main' }}
                                                        />
                                                    ) : (
                                                        <Icon icon="mdi:close" />
                                                    )
                                                }
                                                sx={{ mt: 3 }}
                                            >
                                                {removeItemLoading === product?.part_number
                                                    ? 'Removing'
                                                    : 'Remove'}
                                            </Button>
                                        </Box>
                                    </Card>
                                ) : (
                                    <Typography variant="h5" sx={{ pb: 3, pt: 3, display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center' }}>
                                        <IconButton>
                                            <Icon icon="mdi:warning"></Icon>
                                        </IconButton>
                                        Items haven't been added yet!
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                <MetalogixModal openMetalogix={openMetalogix}
                    closeMetalogix={handleCloseMetalogixModal}
                    quantity={pendingQuantity || quantity}
                    onConfirm={handleUpdateQuantity}
                />
            </Box>
        </div >
    )
}

export default createInventoryOrder
