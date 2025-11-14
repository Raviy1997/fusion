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
import MetalogixModal from './components/MetalogixModal';

const createInventoryOrder = () => {
    const inventory = useinventory()
    const productsArray = featuredProducts()
    const { setLoading } = useSpinner()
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


    // const handleUpdateQuantity = () => {
    //     if (pendingQuantity !== null) {
    //         const updatedCart = cartProducts.map(product => {
    //             if (product?.part_number === '100540') {
    //                 return {
    //                     ...product,
    //                     qty: pendingQuantity + 1
    //                 };
    //             }
    //             return product;
    //         });

    //         setCartProducts(updatedCart);
    //     }

    //     setPendingQuantity(null);
    //     setOpenMetalogix(false);

    //     if (proceedCheckoutAfterModal) {
    //         proceedCheckout();
    //         setProceedCheckoutAfterModal(false);
    //     }
    // };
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

            // ✅ Proceed using the updatedCart (not stale cartProducts)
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


    const [orderId, setOrderId] = useState(null)
    const [encryptedOrderId, setEncryptedOrderId] = useState(null)

    useEffect(() => {
        if (router.isReady) {
            const queryOrderId = router.query.orderId
            setEncryptedOrderId(queryOrderId ? queryOrderId : '')
        }
    }, [router.isReady, router.query.orderId])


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

    console.log(inventory?.requestInventoryData?.part, "latestParts")
    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];
    //     if (latestParts.length === 0) {
    //         setCartProducts([]);
    //         return;
    //     }

    //     setCartProducts(prev => {
    //         const latestMap = new Map(latestParts.map(p => [p.part_number, p]));

    //         const updated = prev
    //             .filter(p => latestMap.has(p.part_number))
    //             .map(p => {
    //                 const latest = latestMap.get(p.part_number);
    //                 return {
    //                     ...latest,
    //                     qty: p.qty ?? latest.qty ?? 1
    //                 };
    //             });

    //         const existingPartNumbers = new Set(updated.map(p => p.part_number));
    //         const newParts = latestParts
    //             .filter(p => !existingPartNumbers.has(p.part_number))
    //             .map(p => ({ ...p, qty: Number(p.qty) || 1 }));

    //         return [...updated, ...newParts];
    //     });
    // }, [inventory]);

    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];

    //     if (latestParts.length === 0) {
    //         setCartProducts([]);
    //         return;
    //     }

    //     setCartProducts(prev => {
    //         const prevMap = new Map(prev.map(p => [p.part_number, p]));

    //         latestParts.forEach(p => {
    //             if (!prevMap.has(p.part_number)) {
    //                 prevMap.set(p.part_number, { ...p, qty: Number(p.qty) || 1 });
    //             }
    //         });

    //         return Array.from(prevMap.values());
    //     });
    // }, [inventory]);


    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];

    //     // If inventory is empty, clear cart
    //     if (latestParts.length === 0) {
    //         setCartProducts([]);
    //         return;
    //     }

    //     setCartProducts(prev => {
    //         const latestMap = new Map(latestParts.map(p => [p.part_number, p]));

    //         // 1️⃣ Keep only those still existing in inventory
    //         const updated = prev
    //             .filter(p => latestMap.has(p.part_number))
    //             .map(p => {
    //                 const latest = latestMap.get(p.part_number);
    //                 return {
    //                     ...latest, // update data from inventory
    //                     qty: p.qty ?? latest.qty ?? 1 // keep previous quantity
    //                 };
    //             });

    //         // 2️⃣ Add any new ones not already in cart
    //         const existingPartNumbers = new Set(updated.map(p => p.part_number));
    //         const newParts = latestParts
    //             .filter(p => !existingPartNumbers.has(p.part_number))
    //             .map(p => ({ ...p, qty: Number(p.qty) || 1 }));

    //         return [...updated, ...newParts];
    //     });
    // }, [inventory]);

    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];

    //     if (latestParts.length === 0) return;

    //     setCartProducts(prev => {
    //         const prevMap = new Map(prev.map(p => [p.part_number, p]));

    //         latestParts.forEach(p => {
    //             const existing = prevMap.get(p.part_number);
    //             if (existing) {
    //                 prevMap.set(p.part_number, {
    //                     ...p,
    //                     qty: existing.qty ?? p.qty ?? 1
    //                 });
    //             } else {
    //                 prevMap.set(p.part_number, { ...p, qty: Number(p.qty) || 1 });
    //             }
    //         });

    //         return Array.from(prevMap.values());
    //     });
    // }, [inventory]);



    useEffect(() => {
        const latestParts = inventory?.requestInventoryData?.part || [];

        setCartProducts(prev => {
            if (latestParts.length === 0) {
                return [];
            }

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

    // useEffect(() => {
    //     const latestParts = inventory?.requestInventoryData?.part || [];

    //     if (latestParts.length === 0) return;

    //     setCartProducts(prev => {
    //         const existingPartNumbers = new Set(prev.map(p => p.part_number));

    //         const newParts = latestParts
    //             .filter(p => !existingPartNumbers.has(p.part_number))
    //             .map(p => ({ ...p, qty: Number(p.qty) || 1 }));

    //         return [...prev, ...newParts];
    //     });
    // }, [inventory?.requestInventoryData?.part]);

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
        const res = await inventory.saveProgress(cartProducts, orderId ?? undefined)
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
            return;
        }

        const updatedData = {
            cart_type: 'cart',
            product_number: partNumber,
            partId: partID,
            order_id: router?.query?.orderId || ''
        }

        // const canProceedCartTracking = handleAddToCartWithTracking(updatedData);

        // if (!canProceedCartTracking) return;

        const res = await productsArray.addToCartProduct(updatedData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            if (encryptedOrderId) {
                inventory.fetchRequestInventory(encryptedOrderId)
            } else {
                inventory.fetchRequestInventory()
            }
            setSearchTerm('');
        }
    }

    const disableButtons = cartProducts?.length < 1

    const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
        const res = await productsArray.removeCartItem(productNumber, partId, numOfItem, 'cart', encryptedOrderId)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            if (encryptedOrderId) {
                const res = await inventory.fetchRequestInventory(encryptedOrderId);
            } else {
                await inventory.fetchRequestInventory()
            }
            setCartProducts(prev => prev.filter(p => p.part_number !== productNumber));
        }

    }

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
        const res = await inventory.requestInventoryConfirmation(cart, orderId ?? undefined);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            sessionStorage.setItem('requestInventory', JSON.stringify(res?.data));
            router.push('/inventory/requestInventoryConfirmation/');
        }
    };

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
