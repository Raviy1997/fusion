import React, { useEffect, useRef, useState } from 'react'
import { Box, Button, Card, CardContent, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import Grid from '@mui/material/Grid';
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders';
import { useSpinner } from 'src/context/SpinnerContext';
import { featuredProducts } from 'src/hooks/settings/featuredProducts';
import { useCart } from 'src/context/CartContext';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast'


const createInventoryOrder = () => {
    const inventory = useinventory()
    const productsArray = featuredProducts()
    const { setLoading } = useSpinner()
    const router = useRouter()
    const { handleAddToCartWithTracking, updateCartCounts, removeFromCart } = useCart();
    const [responseData, setResponseData] = useState(null);
    const [cartProducts, setCartProducts] = useState([])

    const [orderId, setOrderId] = useState(null)
    const [encryptedOrderId, setEncryptedOrderId] = useState(null)

    useEffect(() => {
        if (router.isReady) {
            const queryOrderId = router.query.orderId
            setEncryptedOrderId(queryOrderId ? queryOrderId : '')
        }
    }, [router.isReady, router.query.orderId])

    console.log(encryptedOrderId, "encryptedOrderId")

    const searchProductList = responseData?.product_list || inventory?.requestInventoryData?.product_list || [];
    const allograftProduct = inventory?.requestInventoryData?.fb_allograft_products


    useEffect(() => {
        inventory.fetchRequestInventory()
    }, [])

    useEffect(() => {
        updateCartCounts(inventory?.requestInventoryData?.carts)
    }, [inventory?.requestInventoryData?.carts])


    useEffect(() => {
        setLoading(inventory.loading);
    }, [inventory.loading]);

    // useEffect(() => {

    //     const latestParts = inventory?.requestInventoryData?.part || [];

    //     setCartProducts(prev => {
    //         const partsMap = new Map();

    //         prev.forEach(p => partsMap.set(p.partId, p));

    //         latestParts.forEach(p => partsMap.set(p.partId, p));

    //         return Array.from(partsMap.values());
    //     });
    // }, [inventory]);
    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];
    //     if (latestParts.length > 0) {
    //         setCartProducts(latestParts);
    //     }
    // }, [inventory?.requestInventoryData?.part]);


    // useEffect(() => {
    //     if (!encryptedOrderId) return;

    //     const fetchInventory = async () => {
    //         try {
    //             const res = await inventory.fetchRequestInventory(encryptedOrderId);

    //             if (res?.messageCode === 200) {
    //                 console.log(res?.data, "API response data");
    //                 sessionStorage.setItem("responseData", JSON.stringify(res?.data));
    //                 setCartProducts(res?.data?.part)
    //                 setOrderId(res?.data?.orderId)
    //                 // sessionStorage.setItem("cartProducts", JSON.stringify(res.data.parts));
    //             }
    //         } catch (error) {
    //             console.error("Error fetching inventory:", error);
    //         }
    //     };

    //     fetchInventory();
    // }, [encryptedOrderId]);




    // refs to track initial load state for a specific order
    const initialLoadRef = useRef(false);
    const initialOrderRef = useRef(null);

    // 1) Fetch initial API data for edit-mode (encryptedOrderId)
    useEffect(() => {
        if (!encryptedOrderId) {
            // clearing refs when switching to create/new mode
            initialLoadRef.current = false;
            initialOrderRef.current = null;
            return;
        }

        let cancelled = false;
        const fetchInventory = async () => {
            try {
                const res = await inventory.fetchRequestInventory(encryptedOrderId);
                if (cancelled) return;

                if (res?.messageCode === 200) {
                    const apiParts = res?.data?.part || [];
                    // set local cart to API response (initial snapshot)
                    setCartProducts(apiParts);
                    setOrderId(res?.data?.orderId || '');

                    // mark that we loaded for this order
                    initialLoadRef.current = true;
                    initialOrderRef.current = encryptedOrderId;
                    // (optionally keep a set of ids if you prefer)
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

    // 2) Listen to store updates (inventory.requestInventoryData.part)
    //    - CREATE mode: simply replace with latestParts
    //    - EDIT mode: if initial API load happened => MERGE latestParts INTO existing cartProducts
    //               if initial API load NOT happened (store already has parts), treat store as baseline
    useEffect(() => {
        const latestParts = inventory?.requestInventoryData?.part || [];

        // CREATE mode (no encryptedOrderId): straightforward replace
        if (!encryptedOrderId) {
            setCartProducts(latestParts);
            return;
        }

        // EDIT mode:
        // If store already has parts and we haven't done the initial API load yet,
        // use store as baseline (covers case where store was filled earlier).
        if (!initialLoadRef.current) {
            setCartProducts(latestParts);
            initialLoadRef.current = true;
            initialOrderRef.current = encryptedOrderId;
            return;
        }

        // If we reach here, we already loaded initial API data earlier.
        // Merge latestParts into existing cartProducts (avoid duplicates).
        if (latestParts.length === 0) {
            // nothing to append — keep current local cart
            return;
        }

        setCartProducts(prev => {
            // create map from current local cart to preserve ordering of existing items
            const map = new Map(prev.map(p => [p.part_number, p]));

            // Add/update from latestParts
            latestParts.forEach(p => {
                if (!map.has(p.part_number)) {
                    // new item — append (order: existing items first, then new ones)
                    map.set(p.part_number, p);
                } else {
                    // existing item: optionally merge fields so backend updates are reflected
                    const existing = map.get(p.part_number);
                    map.set(p.part_number, { ...existing, ...p });
                }
            });

            return Array.from(map.values());
        });
    }, [inventory?.requestInventoryData?.part, encryptedOrderId]);


    // useEffect(() => {
    //     const storedData = sessionStorage.getItem('responseData')

    //     if (storedData) {
    //         const parsed = JSON.parse(storedData)

    //         if (
    //             !parsed ||
    //             Object.keys(parsed).length === 0 ||
    //             !parsed.part ||
    //             parsed.part.length === 0
    //         )

    //             setCartProducts(parsed.part || [])
    //     }
    // }, [router])


    console.log(cartProducts, "cartproucts")
    // const cartProducts = responseData?.part || inventory?.requestInventoryData?.data?.part || [];

    // const searchProductList = inventory?.requestInventoryData?.data?.product_list || []
    // const cartProducts = inventory?.requestInventoryData?.data?.part || []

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

        if (res) {
            handleToInventoryOrder(res?.data?.part?.Num, res?.data?.part?.PartID)
        }
    };

    const handleClickSaveProgress = async () => {
        const res = await inventory.saveProgress(cartProducts)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            router.push('/inventory/saved-orders/')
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


    const handleToInventoryOrder = async (partNumber, partID) => {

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
            return; // stop further execution
        }

        const updatedData = {
            cart_type: 'cart',
            product_number: partNumber,
            partId: partID,
        }

        // const canProceedCartTracking = handleAddToCartWithTracking(updatedData);

        // if (!canProceedCartTracking) return;

        const res = await productsArray.addToCartProduct(updatedData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            inventory.fetchRequestInventory()
            setSearchTerm('');
        }
    }

    const disableButtons = cartProducts?.length < 1

    const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
        const res = await productsArray.removeCartItem(productNumber, partId, numOfItem, 'cart')
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            inventory.fetchRequestInventory()
            const res = await inventory.fetchRequestInventory(encryptedOrderId);
            // removeFromCart(partId, numOfItem)
            // const latestParts = inventory?.requestInventoryData?.part || [];

            // setCartProducts(prev => prev.filter(p => p.partId !== partId));
            // if (numOfItem === 'all') {
            //     setCartProducts([])
            // }
        }

    }

    // const handleIncrement = () => setQuantity(prev => prev + 1)

    // const handleDecrement = () => {
    //     if (quantity > 1) setQuantity(prev => prev - 1)
    // }
    const handleIncrement = (partId) => {
        setCartProducts(prev =>
            prev.map(product =>
                product?.partId === partId
                    ? { ...product, qty: Number(product?.qty) + 1 }
                    : product
            )
        );
    };

    const handleDecrement = (partId) => {
        setCartProducts(prev =>
            prev.map(product =>
                product?.partId === partId && product?.qty > 1
                    ? { ...product, qty: product?.qty - 1 }
                    : product
            )
        );
    };


    const handleClickCheckout = async () => {
        const res = await inventory.requestInventoryConfirmation(cartProducts, orderId ?? undefined)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            sessionStorage.setItem('requestInventory', JSON.stringify(res?.data))
            router.push('/inventory/requestInventoryConfirmation/')
        }

    }

    return (
        <div>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Inventory Order <small>Request for inventory items</small>
                </Typography>
            </Box>

            <Box>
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
                                                    <IconButton color="inherit">
                                                        <Icon icon="mdi:search" />
                                                    </IconButton>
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
                                        <Button sx={{ width: '100%' }} variant="outlined" startIcon={<Icon icon="mdi:backspace-outline"></Icon>} disabled={disableButtons} onClick={() => handleRemoveCartItem(null, null, 'all')}>
                                            Clear Cart
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4} className="hidden-btn">
                                        <Button sx={{ width: '100%' }} className="hidden-btn" variant="outlined" onClick={handleClickSaveProgress} startIcon={
                                            <Icon icon="mdi:content-save-outline"></Icon>} disabled={disableButtons}>
                                            Save Progress
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <Button sx={{ width: '100%' }} variant="contained" color="warning" disabled={disableButtons} onClick={handleClickCheckout} startIcon={<Icon icon="mdi:cart-outline"></Icon>}>
                                            Checkout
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
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', fontWeight: '600' }}>{product?.part_number}</Typography>
                                            <Typography variant="body2" sx={{ fontSize: '12.25px', mb: 2, mt: 3 }}>
                                                Quantity
                                            </Typography>
                                            <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                                <IconButton
                                                    className="increment-sign"
                                                    size="small"
                                                    onClick={() => handleDecrement(product?.partId)}
                                                    disabled={product?.qty === 1}
                                                    sx={{ color: product?.qty === 1 ? 'grey.400' : 'error.main' }}
                                                >
                                                    <Icon icon="mdi:minus-thick" />
                                                </IconButton>
                                                {console.log(product, "productproduct")}
                                                <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>
                                                    {product?.qty}
                                                </Typography>

                                                <IconButton
                                                    className="decrement-sign"
                                                    size="small"
                                                    onClick={() => handleIncrement(product?.partId)}
                                                    color="primary"
                                                >
                                                    <Icon icon="mdi:plus-thick" />
                                                </IconButton>
                                            </Box>
                                        </Box>

                                        {/* Remove Button */}
                                        <Box className="product-action" sx={{ padding: 5 }}>
                                            <Button variant="outlined" color="error" onClick={() => handleRemoveCartItem(product?.part_number, product?.partId, 'one')} startIcon={
                                                <Icon icon="mdi:close"></Icon>} sx={{ mt: 3, }}>
                                                Remove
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
            </Box>
        </div >
    )
}

export default createInventoryOrder
