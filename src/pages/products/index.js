import { useEffect, useRef, useState } from 'react'
// ** MUI Imports
import {
    Card,
    CardContent,
    Typography,
    Box,
    List,
    ListItemButton,
    ListItem,
    Collapse,
    ListItemIcon,
    ListItemText,
    Grid,
    Checkbox,
    Button,
    CardActions,
    TextField,
    InputAdornment,
    CircularProgress,
    IconButton
} from '@mui/material'
import { Icon } from '@iconify/react'
import Head from 'next/head'
import themeConfig from 'src/configs/themeConfig'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useSpinner } from 'src/context/SpinnerContext'
import AddItemModal from '../sales/components/AddItemModal'
import DetailItemModal from '../sales/components/DetailItemModal'
import { useCart } from 'src/context/CartContext'
import toast from 'react-hot-toast';
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions'


const index = () => {
    const [openDetailItem, setOpenDetailItem] = useState(false)
    const [openAddItem, setOpenAddItem] = useState(false)
    const productsArray = featuredProducts()
    // const { setLoading } = useSpinner()
    const [pageLoading, setPageLoading] = useState(false)
    const { addedProducts } = useCart();
    const isFirstRun = useRef(true);
    const permissions = useWidgetPermissions()
    const [salesLoading, setSalesLoading] = useState(null);
    const [inventoryLoading, setInventoryLoading] = useState(null);
    // useEffect(() => {
    //     setPageLoading(productsArray.loading)
    //     // setLoading(productsArray.loading)
    // }, [productsArray.loading])
    // useEffect(() => {
    //     const isModalOpen = openAddItem || openDetailItem;

    //     const isLoading = productsArray.loading && !isModalOpen;

    //     setPageLoading(isLoading);
    // }, [productsArray.loading, openAddItem, openDetailItem]);
    useEffect(() => {
        if (
            salesLoading !== null ||
            inventoryLoading !== null ||
            openAddItem ||
            openDetailItem
        ) {
            setPageLoading(false);
            return;
        }

        setPageLoading(productsArray.loading);
    }, [
        productsArray.loading,
        salesLoading,
        inventoryLoading,
        openAddItem,
        openDetailItem
    ]);
    useEffect(() => {
        productsArray.fetchProducts()
    }, [])


    const productsData = productsArray?.products?.product_tree || []
    const productTreeItems = productsArray?.products?.product_tree_items || []
    const searchProductList = productsArray?.products?.product_list || []
    const defaultProductList = productsArray?.products?.default_product_list || []
    const productsListWithPartNumbers = productsArray?.productsWithPartNumbers?.products || []
    const cartAddedProducts = productsArray?.products?.added_items || []
    const lapiLockProducts = productsArray?.products?.ll_products || []

    const widgetPermissions = permissions?.widgetPermissions || []
    const isToSalesOrderActionPermission = widgetPermissions?.some(
        item => item.widgetID === 30 && item.isActive === 1
    );

    const isToInventoryOrderActionPermission = widgetPermissions?.some(
        item => item.widgetID === 31 && item.isActive === 1
    );






    const [expandedMenus, setExpandedMenus] = useState([])
    const [topLevelExpanded, setTopLevelExpanded] = useState([])
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [productDetails, setProductDetails] = useState(null);
    const [flag, setFlag] = useState(false);

    const handleClickOpenAddItem = () => setOpenAddItem(true)
    const handleClickCloseAddItem = () => setOpenAddItem(false)


    const handleClickOpenDetailItem = () => setOpenDetailItem(true)

    const handleClickCloseDetailItem = () => {
        setOpenDetailItem(false)
        setProductDetails(null)
    }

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

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false;
            return;
        }

        if (!flag && defaultProductList.length > 0) {
            productsArray.fetchProductsByPartNumbers(defaultProductList);
        }
    }, [defaultProductList, flag]);


    useEffect(() => {
        if (flag) {
            productsArray.fetchProducts()
        }
    }, [flag])


    const getFullPath = (item, parent = null) => {
        return parent ? `${parent} > ${item}` : `${item} > ${item}`
    }

    const handleTopLevelToggle = (menuItem) => {
        const cleanItem = String(menuItem).trim()
        setTopLevelExpanded(prev => (prev === cleanItem ? null : cleanItem))
    }


    const handleMenuToggle = (key) => {
        setExpandedMenus((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
        )
    }

    const GetProductList = (productNumber) => {
        productsArray.fetchProductsByPartNumbers(productNumber)
    }

    const findProductMatch = (pathArray) => {
        const joinedName = pathArray.join('').replace(/\s/g, '')
        return productTreeItems.find((p) => p.name === joinedName)
    }

    const renderItems = (items, path = []) => {
        return items.map((item) => {
            const hasChildren = item.items && item.items.length > 0
            const newPath = [...path, item.name]
            const matchedProduct = findProductMatch(newPath)

            return (
                <Box key={newPath.join('-')}>
                    <ListItem disablePadding>
                        {hasChildren ? (
                            <ListItemButton
                                onClick={() => handleMenuToggle(newPath.join('-'))}
                                sx={{ pl: path.length * 2, backgroundColor: 'rgba(115, 103, 240, 0.04)' }}
                            >
                                <ListItemText primary={`${item.name} ${matchedProduct ? `(${matchedProduct?.totalItems})` : ''}`} />
                                <Icon icon={expandedMenus.includes(newPath.join('-')) ? 'tabler:chevron-up' : 'tabler:chevron-down'} />
                            </ListItemButton>
                        ) : (
                            <ListItemButton
                                onClick={() => matchedProduct && GetProductList(matchedProduct?.number)}
                                sx={{ pl: path.length * 2 }}
                            >
                                <ListItemText primary={`${item.name} ${matchedProduct ? `(${matchedProduct?.totalItems})` : ''}`} />
                            </ListItemButton>
                        )}
                    </ListItem>

                    {hasChildren && (
                        <Collapse in={expandedMenus.includes(newPath.join('-'))} timeout="auto" unmountOnExit>
                            <List disablePadding>{renderItems(item.items, newPath)}</List>
                        </Collapse>
                    )}
                </Box>
            )
        })
    }


    const handleToSalesOrder = async (partNumber, partId) => {
        try {
            setSalesLoading(partId);
            const isAlreadyAdded = cartAddedProducts.some(p => parseInt(p.partId) === parseInt(partId));

            if (isAlreadyAdded) {
                toast.error(
                    <>
                        Duplicate Item Detected. <br /> Item already added into the cart.
                    </>
                );
                return;
            }


            const isPartNumberLapiLock = lapiLockProducts.includes(partNumber);
            const cartHasItems = cartAddedProducts.length > 0;
            const cartHasOnlyNonLapiLock = cartAddedProducts.some(
                product => !lapiLockProducts.includes(product.product_number)
            );

            if (isPartNumberLapiLock && cartHasItems && cartHasOnlyNonLapiLock) {
                toast.custom((t) => (
                    <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
                        <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
                        <Box className="warning-content">
                            <strong>Conflicting Items Detected</strong>
                            <br />
                            You cannot add a LapiLock item to your Sales Order because it currently contains non-LapiLock items. Please clear your cart, add the LapiLock item first, and then proceed to add other parts.
                        </Box>
                    </Box>
                ), { duration: 3000 });
                return;
            }

            const res = await productsArray.fetchProductInformation(partNumber)
            if (res.messageCode === 200 && res?.messageType === 'success') {
                // const newProduct = res?.data?.product;
                setProductDetails(res?.data)
                setFlag(false)
                handleClickOpenAddItem()
                // if (newProduct) {
                //     handleClickOpenAddItem();
                //     setSelectedProducts((prev) => [...prev, newProduct]);
                // }
            }
        } finally {
            setSalesLoading(null);
        }
    }

    const handleToInventoryOrder = async (partNumber, partID, image, description) => {
        try {
            setInventoryLoading(partID);

            const updatedData = {
                cart_type: 'cart',
                product_number: partNumber,
                partId: partID,
                product_image: image,
                description: description,
            }

            const res = await productsArray.addToCartProduct(updatedData)
            if (res?.messageCode === 200 && res?.messageType === 'success') {

                // handleAddToCartWithTracking(updatedData);
            }
        } finally {
            setInventoryLoading(null);
        }
    }

    const handleProductDetail = async (partNumber) => {
        const res = await productsArray.fetchProductInformation(partNumber)
        if (res.messageCode === 200) {
            handleClickOpenDetailItem()
            setProductDetails(res?.data)
        }
    }

    return (
        <>
            <Head>
                <title>Products - {themeConfig.templateName}</title>

                <meta
                    name="productsPage"
                    content={`Product Listing - ${themeConfig.templateName}`}
                />
            </Head>
            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Products  <small>View product catalog</small>
                </Typography>
            </Box>

            {/* <Grid container spacing={7}>
                <Grid item xs={12} sm={12} md={5} lg={5} sx={{ pb: 6 }}>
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
                                    maxHeight: 420,
                                    overflowY: 'auto',
                                    backgroundColor: '#fff',
                                    border: '1px solid #d4d4d4',
                                    boxShadow: 3,
                                    zIndex: 10,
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

                                            if (partNumber) {
                                                productsArray.fetchProductsByPartNumbers([partNumber]);
                                            } else if (defaultProductList.length > 0) {
                                                productsArray.fetchProductsByPartNumbers(defaultProductList);
                                            }
                                        }}
                                    >
                                        {item}
                                    </Box>))}
                            </Box>
                        )}
                    </Box>
                </Grid>
            </Grid > */}

            {productsData.length > 0 &&
                <Box className="product-grid-sec" sx={{ flexGrow: 1, mt: 4 }}>
                    {pageLoading && !openAddItem && !openDetailItem && (
                        <Box className="ModuleloaderV2"  >
                            <CircularProgress />
                        </Box>
                    )}
                    <Grid container spacing={7} >
                        {/* Left Section - Category List */}
                        <Grid item xs={12} sm={12} md={12} lg={12}>

                            <Card className="sidebar-left" sx={{ mb: 8 }} >
                                <CardContent>
                                    <List className="product-sidebar sidebar-shop-list" component="nav" aria-label="main mailbox">
                                        {productsData?.map((product) => {
                                            const hasChildren = product?.items && product?.items.length > 0
                                            const path = [product?.menu_item]
                                            const matchedProduct = findProductMatch(path)

                                            const key = String(product?.menu_item).trim()
                                            const isExpanded = topLevelExpanded === key

                                            return (
                                                <Box key={key}>
                                                    <ListItem disablePadding>
                                                        {hasChildren ? (
                                                            <ListItemButton
                                                                onClick={() => handleTopLevelToggle(key)}
                                                                sx={{ backgroundColor: 'rgba(115, 103, 240, 0.08)' }}
                                                            >
                                                                <ListItemText
                                                                    primary={`${product?.menu_item} ${matchedProduct ? `(${matchedProduct?.totalItems})` : ''}`}
                                                                />
                                                                <Icon icon={isExpanded ? 'tabler:chevron-up' : 'tabler:chevron-down'} />
                                                            </ListItemButton>
                                                        ) : (
                                                            <ListItemButton
                                                                onClick={() =>
                                                                    matchedProduct && GetProductList(matchedProduct?.number)
                                                                }
                                                            >
                                                                <ListItemText
                                                                    primary={`${product?.menu_item} ${matchedProduct ? `(${matchedProduct?.totalItems})` : ''}`}
                                                                />
                                                            </ListItemButton>
                                                        )}
                                                    </ListItem>

                                                    {hasChildren && (
                                                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                            <List disablePadding>{renderItems(product?.items, path)}</List>
                                                        </Collapse>
                                                    )}
                                                </Box>
                                            )
                                        })}


                                    </List>
                                </CardContent>

                            </Card>
                            {/* Right Section - Product List */}
                            < Box className="product-grid-block">
                                <Box className="fus-search-sec" sx={{ position: 'relative', mb: 6 }}>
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
                                                maxHeight: 420,
                                                overflowY: 'auto',
                                                backgroundColor: '#fff',
                                                border: '1px solid #d4d4d4',
                                                boxShadow: 3,
                                                zIndex: 10,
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

                                                        if (partNumber) {
                                                            productsArray.fetchProductsByPartNumbers([partNumber]);
                                                        } else if (defaultProductList.length > 0) {
                                                            productsArray.fetchProductsByPartNumbers(defaultProductList);
                                                        }
                                                    }}
                                                >
                                                    {item}
                                                </Box>))}
                                        </Box>
                                    )}
                                </Box>
                                <Grid container className="product-grid" spacing={7}>
                                    {productsListWithPartNumbers.map((product) => (
                                        <Grid className="product-item" item key={product?.id}>
                                            <Card
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between',
                                                    height: '100%',
                                                }}
                                            >
                                                <CardContent sx={{ textAlign: 'center' }}>
                                                    <Box display="flex" justifyContent="center" mb={2}>
                                                        <img
                                                            src={
                                                                product?.imageThumbnail
                                                                    ? product?.imageThumbnail
                                                                    : '/images/products/image-placeholder-icon.png'
                                                            }
                                                            alt={product?.name}
                                                            style={{ maxHeight: 180, objectFit: 'contain' }}
                                                        />

                                                    </Box>
                                                    <Box sx={{ textAlign: 'left' }}>
                                                        <Typography className="fus-product-price" variant="div" sx={{ fontWeight: '700', fontSize: 14 }}>
                                                            $ {product?.price}
                                                        </Typography>
                                                        <Typography className="fus-product-title" variant="body1" sx={{ mt: 3, fontWeight: '600', fontSize: 16 }} onClick={() => handleProductDetail(product?.partNum)}>
                                                            {product?.description}
                                                        </Typography>
                                                        <Typography className="fus-product-code" variant="div" sx={{ fontWeight: '400', fontSize: 12 }}>
                                                            {product?.partNum}
                                                        </Typography>
                                                    </Box>
                                                </CardContent>
                                                <CardActions className="poduct-action" sx={{ px: 2, pb: 2, pt: 0, }}>
                                                    {isToSalesOrderActionPermission &&
                                                        <Button className="primary-btn"
                                                            disabled={salesLoading === product?.partId} fullWidth sx={{ backgroundColor: '#fdb615', color: '#fff', fontSize: '10px' }} onClick={() => handleToSalesOrder(product?.partNum, product?.partId)}> {salesLoading === product?.partId ? (
                                                                <CircularProgress size={18} color="inherit" />
                                                            ) : (
                                                                '+ TO SALES ORDER'
                                                            )}</Button>
                                                    }
                                                    {isToInventoryOrderActionPermission &&
                                                        <Button className="secondary-btn" disabled={inventoryLoading === product?.partId} fullWidth sx={{ backgroundColor: '#F6F6F6', color: '#000', fontSize: '10px' }} onClick={() => handleToInventoryOrder(product?.partNum, product?.partId, product?.imageThumbnail, product?.description)}>  {inventoryLoading === product?.partId ? (
                                                            <CircularProgress size={18} color="inherit" />
                                                        ) : (
                                                            '+ TO INVENTORY ORDER'
                                                        )}</Button>
                                                    }
                                                </CardActions>
                                            </Card>
                                        </Grid>
                                    ))}

                                </Grid>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            }

            <AddItemModal open={openAddItem} handleOpen={handleClickOpenAddItem} handleClose={handleClickCloseAddItem} productDetails={productDetails} flag={flag} setFlag={setFlag} />
            <DetailItemModal open={openDetailItem} handleOpen={handleClickOpenDetailItem} handleClose={handleClickCloseDetailItem} productDetails={productDetails} />
        </>
    )
}

export default index
