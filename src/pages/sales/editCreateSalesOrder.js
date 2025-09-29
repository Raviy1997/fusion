import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    MenuItem,
    ListSubheader
} from '@mui/material'
import { Icon } from '@iconify/react'
import AddFacility from '../myteam/components/myFacilities/AddFacility'
import CustomTextField from 'src/@core/components/mui/text-field'
import { styled } from '@mui/material/styles'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import { useSpinner } from 'src/context/SpinnerContext'
import { Controller, useForm } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import AddItemModal from './components/AddItemModal'
import { useCart } from 'src/context/CartContext'
import toast from 'react-hot-toast'
import { useRouter } from 'next/router'
import EditItemModal from './components/EditItemModal'
import AddLapiLockItemModal from './components/AddLapiLockItemModal'
import EditLapiLockItemModal from './components/EditLapiLockItemModal'
import AddCapCodesModal from './components/AddCapCodesModal'
import EditCapCodesModal from './components/EditCapCodesModal'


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


const editCreateSalesOrder = () => {

    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const { removeFromCart } = useCart();
    const { setLoading } = useSpinner()

    const router = useRouter()

    const { so_num } = router.query

    useEffect(() => {
        billFacility.fetchBillFacilities()
        // billFacility.fetchSalesWithoutPo()
    }, [])


    const handleItemAdded = () => {
        billFacility.fetchBillFacilities()
    }

    useEffect(() => {
        if (so_num) {
            billFacility.fetchEditItem(so_num)
        }
    }, [so_num])



    useEffect(() => {
        const isLoading = billFacility.loading || productsArray.loading
        setLoading(isLoading)
    }, [billFacility.loading, productsArray.loading, setLoading])



    // const productsList = billFacility?.editBillFacilities?.product_list || []
    const searchProductList = billFacility?.editBillFacilities?.product_list || []
    const customers = billFacility?.editBillFacilities?.customers || []
    const salesRep = billFacility?.editBillFacilities?.sales_reps || []
    const cartProductsArray = billFacility?.editBillFacilities?.products || []
    const productBestPrice = billFacility?.productBestPrice?.data?.best_prices || []
    const updatedCartItem = billFacility?.updatedCartItem || null
    const newlyCartProducts = billFacility?.billFacilities?.products || []

    const allograftProducts = billFacility?.editBillFacilities?.fb_allograft_products || []
    // const isPriceLocked = productBestPrice?.is_price_locked || 0
    const lapiLockProducts = billFacility?.editBillFacilities?.ll_products || []
    const implantsProducts = billFacility?.editBillFacilities?.implants || []
    const capCodeProducts = billFacility?.editBillFacilities?.cap_codes || []
    const allAddOns = billFacility?.editBillFacilities?.all_add_ons || []
    const submissionType = billFacility?.editBillFacilities?.submission_type || ''
    const getIsPriceLocked = billFacility?.editBillFacilities?.is_price_locked || 0
    const isPriceLocked = billFacility?.facilityPricingStatus?.is_price_locked || 0
    const myRole = billFacility?.editBillFacilities?.my_role || null

    let isSelectedFacilityPriceLocked = parseInt(isPriceLocked || getIsPriceLocked) || 0
    const selectedSalesRepId = billFacility?.editBillFacilities?.so_sales_rep_id || ""
    const selectedFacilityId = billFacility?.editBillFacilities?.facility || ""
    const soNum = billFacility?.editBillFacilities?.soNum || ''

    const loggedInUserId = billFacility?.editBillFacilities?.logged_in_sysuser_id || null

    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)
    const [filteredProducts, setFilteredProducts] = useState([])
    const [searchTerm, setSearchTerm] = useState('');
    const [productDetails, setProductDetails] = useState(null)
    const [disabled, setDisabled] = useState(false)
    const [hideFields, setHideFields] = useState(false)
    const [facilitySearchTerm, setFacilitySearchTerm] = useState('');
    const [salesRepSearchTerm, setSalesRepSearchTerm] = useState('');
    const [cartProducts, setCartProducts] = useState([])
    const [facilityRefreshState, setFacilityRefreshState] = useState(false)

    const [selectedFacility, setSelectedFacility] = useState("")
    const [selectedSalesRep, setSelectedSalesRep] = useState(null)
    const [initialFacility, setInitialFacility] = useState(() => {
        return localStorage.getItem('selectedFacility') || ''
    })

    useEffect(() => {
        setCartProducts(cartProductsArray)
    }, [cartProductsArray])

    const handleUpdateProduct = (updatedProduct) => {
        setProductDetails(updatedProduct);
    };

    useEffect(() => {
        billFacility.fetchBillFacilities()
    }, [facilityRefreshState])

    const [removedPartIds, setRemovedPartIds] = useState([]);

    // const updatedCartProducts = useMemo(() => {
    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct) => {
    //             const matchedBestPrice = productBestPrice.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const updatedUnitPrice = parseFloat(matchedBestPrice.price);
    //                 const quantity = parseInt(cartProduct.qnt);
    //                 const updatedTotalPrice = updatedUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     unit_price: updatedUnitPrice.toFixed(2),
    //                     total_price: updatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             return cartProduct;
    //         })
    //         .filter(item => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds]);

    // const updatedCartProducts = useMemo(() => {
    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct, index) => {
    //             const matchedBestPrice = productBestPrice.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (productDetails && cartProduct.product_number === productDetails.product_number) {
    //                 return {
    //                     ...cartProduct,
    //                     ...productDetails,
    //                 };
    //             }

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const updatedUnitPrice = parseFloat(matchedBestPrice.price);
    //                 const quantity = parseInt(cartProduct.qnt);
    //                 const updatedTotalPrice = updatedUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     unit_price: updatedUnitPrice.toFixed(2),
    //                     total_price: updatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             return cartProduct;
    //         })
    //         .filter(item => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);


    // const updatedCartProducts = useMemo(() => {
    //     const detailsArray = Array.isArray(productDetails)
    //         ? productDetails
    //         : productDetails
    //             ? [productDetails]
    //             : [];

    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct) => {
    //             const matchedProductDetail = detailsArray.find(
    //                 (pd) => pd.product_number === cartProduct.product_number
    //             );

    //             if (matchedProductDetail) {
    //                 return {
    //                     ...cartProduct,
    //                     ...matchedProductDetail,
    //                     unit_price: Number(matchedProductDetail.unit_price).toFixed(2),
    //                     total_price: (
    //                         Number(matchedProductDetail.unit_price) * (Number(cartProduct.qnt) || 1)
    //                     ).toFixed(2),
    //                 };
    //             }

    //             const matchedBestPrice = productBestPrice?.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const updatedUnitPrice = parseFloat(matchedBestPrice.price);
    //                 const quantity = parseInt(cartProduct.qnt || 1);
    //                 const updatedTotalPrice = updatedUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     unit_price: updatedUnitPrice.toFixed(2),
    //                     total_price: updatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             return cartProduct;
    //         })
    //         .filter((item) => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);


    // const updatedCartProducts = useMemo(() => {
    //     const processedProducts = [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct, index) => {
    //             const matchedBestPrice = productBestPrice.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (productDetails && cartProduct.product_number === productDetails.product_number) {
    //                 return {
    //                     ...cartProduct,
    //                     ...productDetails,
    //                     _idx: index
    //                 };
    //             }

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const updatedUnitPrice = parseFloat(matchedBestPrice.price);
    //                 const quantity = parseInt(cartProduct.qnt);
    //                 const updatedTotalPrice = updatedUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     unit_price: updatedUnitPrice.toFixed(2),
    //                     total_price: updatedTotalPrice.toFixed(2),
    //                     _idx: index
    //                 };
    //             }

    //             return { ...cartProduct, _idx: index };
    //         })
    //         .filter(item => !removedPartIds.includes(parseInt(item.partId)));

    //     processedProducts.sort((a, b) => b._idx - a._idx);

    //     return processedProducts.map(({ _idx, ...rest }) => rest);
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);



    // const updatedCartProducts = useMemo(() => {
    //     const detailsArray = Array.isArray(productDetails)
    //         ? productDetails
    //         : productDetails
    //             ? [productDetails]
    //             : [];

    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct) => {
    //             const quantity = Number(cartProduct?.qnt);

    //             const matchedProductDetail = detailsArray.find(
    //                 (pd) => pd.product_number === cartProduct.product_number
    //             );

    //             if (matchedProductDetail) {
    //                 const baseUnitPrice = Number(matchedProductDetail.unit_price) || 0;
    //                 const calculatedUnitPrice = baseUnitPrice * quantity;
    //                 console.log(calculatedUnitPrice, baseUnitPrice, matchedProductDetail.unit_price, quantity, cartProduct, productDetails, "calculatedUnitPricecalculatedUnitPricecalculatedUnitPrice")

    //                 return {
    //                     ...cartProduct,
    //                     ...matchedProductDetail,
    //                     unit_price: calculatedUnitPrice.toFixed(2),
    //                     total_price: (calculatedUnitPrice).toFixed(2),
    //                 };
    //             }

    //             const matchedBestPrice = productBestPrice?.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const baseUnitPrice = parseFloat(matchedBestPrice.price) || 0;
    //                 const calculatedUnitPrice = baseUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     unit_price: calculatedUnitPrice.toFixed(2),
    //                     total_price: (calculatedUnitPrice).toFixed(2),
    //                 };
    //             }

    //             return cartProduct;
    //         })
    //         .filter((item) => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);


    // const updatedCartProducts = useMemo(() => {
    //     const detailsArray = Array.isArray(productDetails)
    //         ? productDetails
    //         : productDetails
    //             ? [productDetails]
    //             : [];

    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct) => {
    //             const matchedProductDetail = detailsArray.find(
    //                 (pd) => pd.product_number === cartProduct.product_number
    //             );

    //             // Prefer qnt from matchedProductDetail if available
    //             const quantity = Number(
    //                 matchedProductDetail?.qnt ?? cartProduct?.qnt ?? 1
    //             );

    //             if (matchedProductDetail) {
    //                 const baseUnitPrice = Number(matchedProductDetail.unit_price) || 0;
    //                 const calculatedTotalPrice = baseUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     ...matchedProductDetail,
    //                     qnt: quantity, // ensure qnt comes from detail
    //                     unit_price: baseUnitPrice.toFixed(2), // keep per-unit price
    //                     total_price: calculatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             const matchedBestPrice = productBestPrice?.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const baseUnitPrice = parseFloat(matchedBestPrice.price) || 0;
    //                 const calculatedTotalPrice = baseUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     qnt: quantity,
    //                     unit_price: baseUnitPrice.toFixed(2),
    //                     total_price: calculatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             return { ...cartProduct, qnt: quantity };
    //         })
    //         .filter((item) => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);





    // const updatedCartProducts = useMemo(() => {
    //     return [...cartProducts, ...newlyCartProducts]
    //         .map((cartProduct) => {
    //             // If productDetails exists and matches this cart product
    //             const isMatchingDetail =
    //                 productDetails &&
    //                 productDetails.product_number === cartProduct.product_number;

    //             // Use qnt from productDetails if available, else cartProduct
    //             const quantity = Number(
    //                 (isMatchingDetail ? productDetails.qnt : cartProduct?.qnt) ?? 1
    //             );

    //             if (isMatchingDetail) {
    //                 const baseUnitPrice = Number(productDetails.unit_price) || 0;
    //                 const calculatedTotalPrice = baseUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     ...productDetails, // overwrite with latest details
    //                     qnt: quantity,
    //                     unit_price: baseUnitPrice.toFixed(2),
    //                     total_price: calculatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             // Else check best price
    //             const matchedBestPrice = productBestPrice?.find(
    //                 (priceItem) => priceItem.product_number === cartProduct.product_number
    //             );

    //             if (
    //                 matchedBestPrice &&
    //                 parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //             ) {
    //                 const baseUnitPrice = parseFloat(matchedBestPrice.price) || 0;
    //                 const calculatedTotalPrice = baseUnitPrice * quantity;

    //                 return {
    //                     ...cartProduct,
    //                     qnt: quantity,
    //                     unit_price: baseUnitPrice.toFixed(2),
    //                     total_price: calculatedTotalPrice.toFixed(2),
    //                 };
    //             }

    //             return { ...cartProduct, qnt: quantity };
    //         })
    //         .filter((item) => !removedPartIds.includes(parseInt(item.partId)));
    // }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);

    const detailsMapRef = useRef({});

    const updatedCartProducts = useMemo(() => {
        // const detailsMapRef = useRef({});

        if (productDetails) {
            if (Array.isArray(productDetails)) {
                productDetails.forEach((pd) => {
                    if (pd?.product_number) {
                        detailsMapRef.current[pd.product_number] = {
                            ...(detailsMapRef.current[pd.product_number] || {}),
                            ...pd,
                        };
                    }
                });
            } else if (productDetails.product_number) {
                detailsMapRef.current[productDetails.product_number] = {
                    ...(detailsMapRef.current[productDetails.product_number] || {}),
                    ...productDetails,
                };
            }
        }

        return [...cartProducts, ...newlyCartProducts]
            .map((cartProduct) => {
                const matched = detailsMapRef.current[cartProduct.product_number];

                const quantity = Number(matched?.qnt ?? cartProduct?.qnt ?? 1);

                if (matched) {
                    const baseUnitPrice = Number(matched.unit_price) || 0;
                    const calculatedTotalPrice = baseUnitPrice * quantity;

                    return {
                        ...cartProduct,
                        ...matched,
                        qnt: quantity,
                        unit_price: baseUnitPrice.toFixed(2),
                        total_price: calculatedTotalPrice.toFixed(2),
                    };
                }

                const matchedBestPrice = productBestPrice?.find(
                    (p) => String(p.product_number) === String(cartProduct.product_number)
                );

                if (matchedBestPrice) {
                    const baseUnitPrice = parseFloat(matchedBestPrice.price) || 0;
                    const calculatedTotalPrice = baseUnitPrice * quantity;

                    return {
                        ...cartProduct,
                        qnt: quantity,
                        unit_price: baseUnitPrice.toFixed(2),
                        total_price: calculatedTotalPrice.toFixed(2),
                    };
                }

                return { ...cartProduct, qnt: quantity };
            })
            .filter((item) => !removedPartIds.includes(parseInt(item.partId, 10)));
    }, [cartProducts, newlyCartProducts, productBestPrice, removedPartIds, productDetails]);


    useEffect(() => {
        if (cartProducts?.length > 0) {
            setSearchTerm('');
        }
    }, [cartProducts]);

    const isFirstRender = useRef(true);
    const initialCartWasEmpty = useRef(true);
    const lastFacility = useRef(null);
    const lastCartProducts = useRef([]);
    const hasUserChangedFacility = useRef(false);

    useEffect(() => {
        const activeFacility = selectedFacility || initialFacility;
        if (!activeFacility || customers.length === 0) return;

        const selectedCustomer = customers.find(customer =>
            String(customer?.Number) === String(activeFacility) ||
            String(customer?.Name) === String(activeFacility)
        );

        if (!selectedCustomer) return;

        const sameFacility = lastFacility.current === selectedCustomer?.Name;
        const sameCart = JSON.stringify(cartProducts) === JSON.stringify(lastCartProducts.current);

        if (sameFacility && sameCart) return;

        const productNumbers = cartProducts.map(p => p.product_number).filter(Boolean);
        const payload = {
            customerName: selectedCustomer?.Name,
            productNumbers,
        };

        if (isFirstRender.current) {
            initialCartWasEmpty.current = cartProducts?.length === 0;

            if (initialCartWasEmpty.current) {
                billFacility.fetchFacilityPricingStatus(selectedCustomer?.Name);
            }

            isFirstRender.current = false;
        } else {
            if (hasUserChangedFacility.current) {
                if (cartProducts?.length > 0) {
                    billFacility.fetchProductBestPrice(payload);
                } else {
                    billFacility.fetchFacilityPricingStatus(selectedCustomer?.Name);
                }
            }
        }

        lastFacility.current = selectedCustomer?.Name;
        lastCartProducts.current = cartProducts;
        hasUserChangedFacility.current = false;
    }, [selectedFacility, initialFacility, customers]);



    const {
        control: control,
        handleSubmit: onSubmit,
        setValue: setValue,
        reset: reset,
        getValues: getValues,
        formState: { errors },
        watch
    } = useForm({
        // resolver: yupResolver(userInviteSchema),
        // defaultValues: {
        //     facility: selectedFacilityId,
        //     salesRep: selectedSalesRepId
        // }
    });



    // useEffect(() => {
    //     if (!selectedFacility) return;
    //     const selectedCustomer = customers.find(
    //         (customer) => parseInt(customer.Number) === parseInt(selectedFacility?.Number)
    //     );

    //     const productNumbers = cartProducts.map(product => product.product_number);

    //     const payload = {
    //         customerName: selectedCustomer?.Name,
    //         productNumbers
    //     };

    //     billFacility.fetchProductBestPrice(payload);
    // }, [selectedFacility]);


    const isInitialRender = useRef(true)

    // Called only on user change
    const handleFacilityChange = (event) => {
        const selectedNumber = event.target.value
        const selectedCustomer = customers.find(
            (customer) => parseInt(customer.Number) === parseInt(selectedNumber)
        )
        setSelectedFacility(selectedCustomer)
    }

    const hasUserChanged = useRef(false)
    useEffect(() => {
        if (!watch('facility') || !hasUserChanged.current) return

        const selectedCustomer = customers.find(
            (c) => c.Number === watch('facility')
        )

        const productNumbers = cartProducts.map(product => product.product_number)

        const payload = {
            customerName: selectedCustomer?.Name,
            productNumbers
        }

        billFacility.fetchProductBestPrice(payload)

        hasUserChanged.current = false // reset for next user change
    }, [watch('facility')])


    // const handleOpenAddFacilityModal = () => setopenAddFacilityModal(true)

    const handleCloseAddFacilityModal = () => {
        setopenAddFacilityModal(false)
        setHideFields(false)
    }

    const [openEditItem, setOpenEditItem] = useState(false)
    // const handleClickOpenEditItem = (product) => {
    //     setProductDetails(product)
    //     setOpenEditItem(true)
    // }


    const handleClickOpenEditItem = async (product) => {
        const prodNumber = String(product?.product_number);
        const isLapiLock = lapiLockProducts.map(String).includes(prodNumber);
        const isCapCode = capCodeProducts.map(String).includes(String(prodNumber));
        const selectedCustomer = customers.find(
            (customer) => customer.Number === selectedFacility || initialFacility === customer.Number
        );

        if (isLapiLock) {
            // const res = await productsArray.fetchProductInformation(product?.product_number, selectedCustomer?.Name);
            // if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickOpenEditLapiLockItem();
            setProductDetails(updatedCartProducts)
            // }
        } else if (isCapCode) {
            const res = await productsArray.fetchCapCodeProductInformation(prodNumber, selectedCustomer?.Name)
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                setProductDetails(res?.data);
                handleClickEditOpenCapCode()
            }
        }
        else {
            setOpenEditItem(true);
            setProductDetails(product);
        }

    };


    const handleClickCloseEditItem = () => setOpenEditItem(false)


    const [openAddItem, setOpenAddItem] = useState(false)
    const handleClickOpenAddItem = () => setOpenAddItem(true)
    const handleClickCloseAddItem = () => setOpenAddItem(false)


    const [openAddLapiLockItem, setOpenAddLapiLockItem] = useState(false)
    const handleClickOpenAddLapiLockItem = () => setOpenAddLapiLockItem(true)
    const handleClickCloseAddLapiLockItem = () => setOpenAddLapiLockItem(false)

    const [openEditLapiLockItem, setOpenEditLapiLockItem] = useState(false)
    const handleClickOpenEditLapiLockItem = () => setOpenEditLapiLockItem(true)
    const handleClickCloseEditLapiLockItem = () => setOpenEditLapiLockItem(false)

    const [openStepAdd, setOpenStepAdd] = useState(false)
    const handleClickStepAdd = () => setOpenStepAdd(true)
    const handleClickCloseStepAdd = () => setOpenStepAdd(false)

    const [openCapCode, setOpenCapCode] = useState(false)
    const handleClickEditOpenCapCode = () => setOpenCapCode(true)
    const handleClickEditCloseCapCode = () => setOpenCapCode(false)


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

    const handleOpenAddFacilityModal = (hideFieldsFlag = false) => {
        setHideFields(hideFieldsFlag);
        setopenAddFacilityModal(true);
    };



    // useEffect(() => {
    //     if (customers.length > 0 && !getValues('customer')) {
    //         // setValue('customer', customers[0])
    //     }
    //     if (salesRep.length > 0 && !getValues('salesRep')) {
    //         // setValue('salesRep', salesRep[0])
    //     }
    // }, [customers, getValues, setValue])

    // useEffect(() => {
    //     if (
    //         billFacility?.editBillFacilities?.sales_rep_field_visible_status === 1 &&
    //         salesRep?.length > 0
    //     ) {
    //         if (!selectedSalesRep) {
    //             const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
    //             const selectedRep = defaultRep || salesRep[0];

    //             if (selectedRep) {
    //                 setValue('salesRep', selectedRep);
    //                 setSelectedSalesRep(selectedRep);
    //             }
    //         } else {
    //             // Ensure the selected rep still exists in salesRep list
    //             const stillValid = salesRep.find(rep => rep?.id === selectedSalesRep.id);
    //             if (!stillValid) {
    //                 const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
    //                 const fallbackRep = defaultRep || salesRep[0];
    //                 setValue('salesRep', fallbackRep);
    //                 setSelectedSalesRep(fallbackRep);
    //             }
    //         }
    //     } else {
    //         setValue('salesRep', null);
    //         setSelectedSalesRep(null);
    //     }
    // }, [billFacility, salesRep, loggedInUserId, selectedSalesRepId, setValue]);
    // const defaultSalesRepSet = React.useRef(false);

    // useEffect(() => {
    //     if (
    //         billFacility?.editBillFacilities?.sales_rep_field_visible_status === 1 &&
    //         salesRep?.length > 0
    //     ) {
    //         // Only set default if it hasn't been set yet
    //         if (!defaultSalesRepSet.current) {
    //             const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
    //             const selectedRep = defaultRep;

    //             if (selectedRep) {
    //                 setValue('salesRep', selectedRep.id); // field expects id
    //                 setSelectedSalesRep(selectedRep);    // store full object for your state
    //                 defaultSalesRepSet.current = true;   // mark default as set
    //             }
    //         } else {
    //             // If user has manually selected a sales rep, keep it
    //             const stillValid = salesRep.find(rep => rep?.id === selectedSalesRep?.id);
    //             if (!stillValid) {
    //                 // If previously selected rep is no longer valid, fallback to default
    //                 const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
    //                 const fallbackRep = defaultRep;
    //                 setValue('salesRep', fallbackRep.id);
    //                 setSelectedSalesRep(fallbackRep);
    //             }
    //         }
    //     } else {
    //         setValue('salesRep', '');
    //         setSelectedSalesRep(null);
    //         defaultSalesRepSet.current = false;
    //     }
    // }, [billFacility, salesRep, loggedInUserId, setValue, selectedSalesRep]);


    const userChangedSalesRep = useRef(false);

    useEffect(() => {
        const isVisible = billFacility?.editBillFacilities?.sales_rep_field_visible_status === 1;
        const hasReps = salesRep?.length > 0;

        if (!isVisible || !hasReps) {
            setValue('salesRep', '');
            setSelectedSalesRep(null);
            userChangedSalesRep.current = false;
            return;
        }

        // Step 1: Only use selectedSalesRepId if user hasn't manually changed selection
        if (!userChangedSalesRep.current && selectedSalesRepId) {
            const selectedRepObj = salesRep.find(rep => rep.id === selectedSalesRepId);
            if (selectedRepObj) {
                setValue('salesRep', selectedRepObj.id);
                setSelectedSalesRep(selectedRepObj);
                return;
            }
        }

        // Step 2: Fallback to loggedInUserId if nothing selected yet
        if (!selectedSalesRepId || !userChangedSalesRep.current) {
            const defaultRep = salesRep.find(rep => rep.id === loggedInUserId);
            if (defaultRep) {
                setValue('salesRep', defaultRep.id);
                setSelectedSalesRep(defaultRep);
            } else {
                setValue('salesRep', '');
                setSelectedSalesRep(null);
            }
        }
    }, [billFacility, salesRep, loggedInUserId, setValue, selectedSalesRepId]);




    // useEffect(() => {
    //     if (selectedFacilityId) {
    //         const match = customers?.find(cust => parseInt(cust.Number) === parseInt(selectedFacilityId)) || null;
    //         if (match) {
    //             setSelectedFacility(match)
    //             setValue('facility', selectedFacilityId)
    //         }
    //     }
    // }, [selectedFacilityId, customers, setValue])

    // const hasInitializedFacility = useRef(false);

    // useEffect(() => {
    //     if (!hasInitializedFacility.current && initialFacility && customers.length > 0) {
    //         const activeFacility = selectedFacility || initialFacility;
    //         if (!activeFacility) return;

    //         const matchedCustomer = customers.find(
    //             customer =>
    //                 String(customer.Number) === String(activeFacility) ||
    //                 String(customer.Name) === String(activeFacility)
    //         );

    //         if (matchedCustomer) {
    //             setValue('facility', matchedCustomer.Number);
    //             setSelectedFacility(matchedCustomer.Number);
    //             hasInitializedFacility.current = true;
    //         }
    //     }
    // }, [customers, setValue, initialFacility, selectedFacility]);

    // // Handle updates from selectedFacilityId (always instant)
    // useEffect(() => {
    //     if (selectedFacilityId) {
    //         setValue('facility', selectedFacilityId);
    //         setSelectedFacility(selectedFacilityId);
    //     } else if (selectedFacility) {
    //         setValue('facility', selectedFacility);
    //         setSelectedFacility(selectedFacility);
    //     } else {
    //         setValue('facility', '');
    //         setSelectedFacility('');
    //     }
    // }, [selectedFacilityId, selectedFacility, setValue]);


    const hasInitializedFacility = useRef(false);
    const hasUserChangeFacility = useRef(false);

    useEffect(() => {
        if (!hasInitializedFacility.current && initialFacility && customers.length > 0) {
            const activeFacility = selectedFacility || initialFacility;
            if (!activeFacility) return;

            const matchedCustomer = customers.find(
                customer =>
                    String(customer.Number) === String(activeFacility) ||
                    String(customer.Name) === String(activeFacility)
            );

            if (matchedCustomer) {
                setValue('facility', matchedCustomer.Number);
                setSelectedFacility(matchedCustomer.Number);
                hasInitializedFacility.current = true;
            }
        }
    }, [customers, setValue, initialFacility, selectedFacility]);

    // Sync with backend *only if user hasn't changed manually*
    useEffect(() => {
        if (!hasUserChangeFacility.current) {
            if (selectedFacilityId) {
                setValue('facility', selectedFacilityId);
                setSelectedFacility(selectedFacilityId);
            } else {
                setValue('facility', '');
                setSelectedFacility('');
            }
        }
    }, [selectedFacilityId, setValue]);



    const handleProductDetail = async (partNumber) => {
        // if (!selectedFacility) return;
        const selectedCustomer = customers.find(
            (customer) => customer.Number === selectedFacility || initialFacility === customer.Number
        );

        const cartPartNumbers = cartProducts.map(product => product.product_number);
        if (cartPartNumbers.includes(partNumber)) {
            toast.error(
                <>
                    Duplicate Item Detected
                    <br />
                    Item already added into the cart
                </>
            );
            return;
        }


        const isPartNumberLapiLock = lapiLockProducts.includes(partNumber);
        const cartHasItems = cartProducts.length > 0;
        const cartHasOnlyNonLapiLock = cartProducts.some(
            product => !lapiLockProducts.includes(product.product_number)
        );
        const isCapCode = capCodeProducts.includes(partNumber);
        const cartHasOnlyCapCode = cartProducts.some(
            product => !capCodeProducts.includes(product.product_number)
        );

        if (isPartNumberLapiLock && cartHasItems && cartHasOnlyNonLapiLock) {
            toast.custom((t) => (
                <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
                    <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
                    <Box className="warning-content">
                        <strong>Conflicting Items Detected</strong>
                        <br />
                        You cannot add a LapiLock item to your Case because it currently contains non-LapiLock items. Please clear your cart, add the LapiLock item first, and then proceed to add other parts.
                    </Box>
                </Box>
            ), { duration: 3000 });
            return;
        }

        if (isCapCode && cartHasItems && cartHasOnlyCapCode) {
            toast.custom((t) => (
                <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
                    <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
                    <Box className="warning-content">
                        <strong>Conflicting Items Detected</strong>
                        <br />
                        You cannot add CapCode item to your Case because it currently contains non-CapCode items. Please clear your cart, add the CapCode item first, and then proceed to add other parts as needed. This sequence ensures capatibility and accuracy in processing your order.
                    </Box>
                </Box>
            ), { duration: 3000 });
            return;
        }

        let res = null;

        if (capCodeProducts.includes(partNumber)) {
            res = await productsArray.fetchCapCodeProductInformation(partNumber, selectedCustomer?.Name)
        } else {
            res = await productsArray.fetchProductInformation(partNumber, selectedCustomer?.Name);
        }

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const productNum = res?.data?.product?.num;

            if (lapiLockProducts.includes(productNum)) {
                handleClickOpenAddLapiLockItem();
            } else if (capCodeProducts.includes(partNumber)) {
                handleClickStepAdd()
            }
            else {
                handleClickOpenAddItem();
            }


            setProductDetails(res?.data);
        }
    };

    const total = updatedCartProducts.reduce((sum, item) => {
        const quantity = parseFloat(item.qnt || 0);
        const unitPrice = parseFloat(item.unit_price || 0);
        return sum + quantity * unitPrice;
    }, 0);


    const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
        await removeItem(partId)

        const res = await productsArray.removeCartItem(productNumber, partId, numOfItem, 'invoice')
        if (res.messageCode === 200) {
            billFacility.fetchBillFacilities()
            removeFromCart(partId, numOfItem)
        }
    }

    const handleRemoveLapiLockCartItem = async (productNumbers) => {
        const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

        const partIdsToRemove = cartProducts
            .filter(item => numbersToRemove.includes(item.product_number))
            .map(item => parseInt(item.partId));

        removeItem(partIdsToRemove);

        const res = await productsArray.removeLapiLockCartItem({
            productNumbers: productNumbers,
            submissionType: 'Normal'
        });
        if (res.messageCode === 200 && res.message === 'success') {
            billFacility.fetchBillFacilities()
        }
    }

    // const removeItem = (partId) => {
    //     setRemovedPartIds(prev => [...prev, parseInt(partId)]);
    // };
    const removeItem = (partIdOrIds) => {
        const partIds = Array.isArray(partIdOrIds) ? partIdOrIds.map(id => parseInt(id)) : [parseInt(partIdOrIds)];

        setRemovedPartIds(prev => [...prev, ...partIds]);
        setCartProducts(prevCart =>
            prevCart.filter(item => !partIds.includes(parseInt(item.partId)))
        );
    };



    const handleReviewSalesOrder = async () => {
        if (!selectedFacility) {
            toast.error(<>
                No Facility Selected! <br />
                Please select the facility.
            </>)
        }
        else {
            // const selectedCustomer = customers.find(
            //     (customer) => customer.Name === selectedFacility?.Name || customer.Number === selectedFacility?.Number
            // );

            const selectedCustomer = customers.find(
                (customer) => customer.Name === selectedFacility || customer.Number === selectedFacility
            );

            const res = await billFacility.billFacilityConfirm({
                submissionType: submissionType,
                customerNumber: selectedCustomer?.Number || '',
                soNum: soNum,
                salesRepFieldVisibleStatus: billFacility?.editBillFacilities?.sales_rep_field_visible_status,
                soSalesRepId: selectedSalesRep?.id || '',
                soSalesRepUsername: selectedSalesRep?.username || '',
                items: updatedCartProducts
            })



            if (res?.messageCode === 200 && res?.messageType === 'success') {
                // toast.success('Sales order reviewed successfully')
                sessionStorage.setItem('billFacilityData', JSON.stringify(res.data))
                setDisabled(true)
                router.push({
                    pathname: '/sales/billFacilityConfirm/',
                    query: { from: `/sales/edit-bill-facility/?so_num=${so_num}` }
                })


            }
        }
    }

    const disableButtons = cartProducts.length < 1

    return (
        <div>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Case <small>New case to bill facility</small>
                </Typography>
            </Box>


            <Box className="create-order-data">
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} lg={4} >
                        <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
                            <CardContent>
                                <Box
                                    sx={{
                                        display:
                                            billFacility?.editBillFacilities?.sales_rep_field_visible_status === 1
                                                ? 'block'
                                                : 'none'
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                        <Typography variant='h4' sx={{ pb: 1 }}>
                                            Select Sales Rep
                                        </Typography>
                                    </Box>
                                    {/* <Controller
                                        name='salesRep'
                                        control={control}
                                        defaultValue={salesRep && salesRep[0] || null}
                                        render={({ field }) => {
                                            const handleChange = (_, newValue) => {
                                                field.onChange(newValue)
                                                setSelectedSalesRep(newValue)
                                            }

                                            const value = field.value || null
                                            // const customers = [...(billFacility?.editBillFacilities?.customers || [])]
                                            //     .sort((a, b) => a.Name.localeCompare(b.Name))

                                            return (
                                                <CustomAutocomplete
                                                    options={salesRep}
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 6 }}
                                                    getOptionLabel={(option) =>
                                                        option?.name
                                                            ? option.name.charAt(0).toUpperCase() + option.name.slice(1)
                                                            : ''
                                                    }
                                                    value={value}
                                                    onChange={handleChange}
                                                    isOptionEqualToValue={(option, value) => option?.id === value?.id}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label=''
                                                        // error={!!errorsUserInvite.customer}
                                                        // helperText={errorsUserInvite.customer?.message}
                                                        />
                                                    )}
                                                />
                                            )
                                        }}
                                    /> */}
                                    {/* <Controller
                                        name="salesRep"
                                        control={control}
                                        render={({ field }) => {
                                            const sortedReps = React.useMemo(
                                                () => [...salesRep].sort((a, b) => a.name.localeCompare(b.name)),
                                                [salesRep]
                                            );

                                            const filteredReps = React.useMemo(
                                                () =>
                                                    sortedReps.filter((rep) =>
                                                        rep.name.toLowerCase().includes(salesRepSearchTerm.toLowerCase())
                                                    ),
                                                [sortedReps, salesRepSearchTerm]
                                            );

                                            const handleChange = (event) => {
                                                const selectedId = event.target.value;
                                                const selectedRepObj = salesRep.find(rep => rep.id === selectedId); // full object

                                                userChangedSalesRep.current = true;

                                                setValue('salesRep', selectedId);       // form expects id
                                                setSelectedSalesRep(selectedRepObj);   // store full object
                                                setSalesRepSearchTerm("");
                                            };


                                            const menuProps = React.useMemo(() => ({
                                                PaperProps: { sx: { maxHeight: 300 } },
                                                MenuListProps: {
                                                    subheader: (
                                                        <ListSubheader disableSticky>
                                                            <TextField
                                                                placeholder="Search sales rep..."
                                                                size="small"
                                                                fullWidth
                                                                value={salesRepSearchTerm}
                                                                onChange={(e) => setSalesRepSearchTerm(e.target.value)}
                                                                onClick={(e) => e.stopPropagation()}
                                                                onKeyDown={(e) => e.stopPropagation()}
                                                                inputRef={(input) => {
                                                                    if (input) {
                                                                        setTimeout(() => input.focus(), 0)
                                                                    }
                                                                }}
                                                            />
                                                        </ListSubheader>
                                                    ),
                                                },
                                                disableAutoFocusItem: true,
                                            }), [salesRepSearchTerm]);

                                            return (
                                                <CustomTextField
                                                    select
                                                    fullWidth
                                                    label=""
                                                    SelectProps={{
                                                        displayEmpty: true,
                                                        renderValue: (selected) => {
                                                            if (!selected) return "-- Select Sales Rep --";
                                                            const match = salesRep.find((r) => r.id === selected);
                                                            return match?.name || "-- Select Sales Rep --";
                                                        },
                                                        MenuProps: menuProps,
                                                    }}
                                                    sx={{ mb: 6 }}
                                                    value={field.value || ""}
                                                    onChange={handleChange}
                                                >

                                                    {filteredReps.map((rep) => (
                                                        <MenuItem key={rep.id} value={rep.id}>
                                                            {rep.name}
                                                        </MenuItem>
                                                    ))}
                                                </CustomTextField>
                                            );
                                        }}
                                    /> */}



                                    <Controller
                                        name="salesRep"
                                        control={control}
                                        render={({ field }) => {
                                            const sortedReps = React.useMemo(
                                                () => [...salesRep].sort((a, b) => a.name.localeCompare(b.name)),
                                                [salesRep]
                                            );

                                            const filteredReps = React.useMemo(
                                                () =>
                                                    sortedReps.filter((rep) =>
                                                        rep.name.toLowerCase().includes(salesRepSearchTerm.toLowerCase())
                                                    ),
                                                [sortedReps, salesRepSearchTerm]
                                            );

                                            // keyboard navigation state
                                            const menuItemRefs = React.useRef([]);
                                            const [highlightIndex, setHighlightIndex] = React.useState(-1);
                                            const [menuOpen, setMenuOpen] = React.useState(false);

                                            const chooseItem = (rep) => {
                                                if (!rep) return;
                                                field.onChange(rep.id); // form expects id
                                                userChangedSalesRep.current = true;
                                                setSelectedSalesRep(rep); // keep full object
                                                setSalesRepSearchTerm("");
                                                setMenuOpen(false);
                                                setHighlightIndex(-1);
                                            };

                                            React.useEffect(() => {
                                                if (highlightIndex >= 0 && menuItemRefs.current[highlightIndex]) {
                                                    menuItemRefs.current[highlightIndex].scrollIntoView({ block: "nearest" });
                                                }
                                            }, [highlightIndex, filteredReps]);

                                            React.useEffect(() => {
                                                setHighlightIndex(filteredReps.length > 0 ? 0 : -1);
                                            }, [filteredReps.length]);

                                            const handleSearchKeyDown = (e) => {
                                                e.stopPropagation(); // prevent Select/Menu capturing keys

                                                const max = filteredReps.length - 1;
                                                if (e.key === "ArrowDown") {
                                                    e.preventDefault();
                                                    setMenuOpen(true);
                                                    setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                                } else if (e.key === "ArrowUp") {
                                                    e.preventDefault();
                                                    setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                                } else if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    if (highlightIndex >= 0 && filteredReps[highlightIndex]) {
                                                        chooseItem(filteredReps[highlightIndex]);
                                                    }
                                                } else if (e.key === "Escape") {
                                                    e.preventDefault();
                                                    setMenuOpen(false);
                                                }
                                            };

                                            const handleInputChange = (e) => {
                                                e.stopPropagation();
                                                setSalesRepSearchTerm(e.target.value);
                                                setMenuOpen(true);
                                            };

                                            const handleSelectOpen = () => {
                                                setMenuOpen(true);
                                                setTimeout(() => {
                                                    const input = document.querySelector("#salesrep-search-input");
                                                    if (input) input.focus();
                                                }, 0);
                                            };
                                            const handleSelectClose = () => {
                                                setMenuOpen(false);
                                                setHighlightIndex(-1);
                                            };

                                            const menuProps = React.useMemo(
                                                () => ({
                                                    PaperProps: { sx: { maxHeight: 300 } },
                                                    MenuListProps: {
                                                        onKeyDown: (e) => e.stopPropagation(),
                                                        subheader: (
                                                            <ListSubheader disableSticky>
                                                                <TextField
                                                                    id="salesrep-search-input"
                                                                    placeholder="Search sales rep..."
                                                                    size="small"
                                                                    fullWidth
                                                                    value={salesRepSearchTerm}
                                                                    onChange={handleInputChange}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    onKeyDown={handleSearchKeyDown}
                                                                    onKeyUp={(e) => e.stopPropagation()}
                                                                    onKeyPress={(e) => e.stopPropagation()}
                                                                    inputProps={{ autoComplete: "off" }}
                                                                    inputRef={(input) => {
                                                                        if (input) setTimeout(() => input.focus(), 0);
                                                                    }}
                                                                />
                                                            </ListSubheader>
                                                        ),
                                                    },
                                                    disableAutoFocusItem: true,
                                                    onClose: handleSelectClose,
                                                }),
                                                [salesRepSearchTerm, filteredReps.length, highlightIndex]
                                            );

                                            return (
                                                <CustomTextField
                                                    select
                                                    fullWidth
                                                    label=""
                                                    SelectProps={{
                                                        displayEmpty: true,
                                                        renderValue: (selected) => {
                                                            if (!selected) return "-- Select Sales Rep --";
                                                            const match = salesRep.find((r) => r.id === selected);
                                                            return match?.name || "-- Select Sales Rep --";
                                                        },
                                                        MenuProps: menuProps,
                                                        open: menuOpen,
                                                        onOpen: handleSelectOpen,
                                                        onClose: handleSelectClose,
                                                        onKeyDown: (e) => e.stopPropagation(),
                                                    }}
                                                    sx={{ mb: 6 }}
                                                    value={field.value || ""}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const selectedRepObj = salesRep.find((rep) => rep.id === val);
                                                        field.onChange(val);
                                                        setSelectedSalesRep(selectedRepObj);
                                                        setSalesRepSearchTerm("");
                                                        setMenuOpen(false);
                                                    }}
                                                >
                                                    {filteredReps.map((rep, index) => (
                                                        <MenuItem
                                                            key={rep.id}
                                                            value={rep.id}
                                                            ref={(el) => (menuItemRefs.current[index] = el)}
                                                            selected={index === highlightIndex}
                                                            onMouseEnter={() => setHighlightIndex(index)}
                                                            onClick={() => chooseItem(rep)}
                                                            sx={index === highlightIndex ? { backgroundColor: "action.selected" } : {}}
                                                        >
                                                            {rep.name}
                                                        </MenuItem>
                                                    ))}
                                                </CustomTextField>
                                            );
                                        }}
                                    />
                                </Box>


                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ pb: 1 }}>
                                        Select Facility
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleOpenAddFacilityModal(true)}>
                                        <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                            <Icon icon="mdi:plus-circle-outline"></Icon>
                                        </IconButton>
                                        <Typography variant='div' sx={{ mb: 0 }} >Add Facility</Typography>
                                    </Box>
                                </Box>


                                {/* <Controller
                                    name="facility"
                                    control={control}
                                    render={({ field }) => {
                                        const isSingleCustomer = customers.length === 1;
                                        const showNormalSelect = billFacility?.editBillFacilities?.isFacilityUser === "No";

                                        const sortedCustomers = React.useMemo(
                                            () => [...customers].sort((a, b) => a.Name.localeCompare(b.Name)),
                                            [customers]
                                        );

                                        const filteredCustomers = React.useMemo(
                                            () =>
                                                sortedCustomers.filter((customer) =>
                                                    customer.Name.toLowerCase().includes(facilitySearchTerm.toLowerCase())
                                                ),
                                            [sortedCustomers, facilitySearchTerm]
                                        );

                                        const handleChange = (event) => {
                                            const selectedNumber = event.target.value;
                                            hasUserChangedFacility.current = true;
                                            field.onChange(selectedNumber);
                                            setSelectedFacility(selectedNumber);
                                            setFacilitySearchTerm(""); // reset search after selection
                                        };

                                        // Memoized MenuProps to prevent re-render closing
                                        const menuProps = React.useMemo(() => ({
                                            PaperProps: { sx: { maxHeight: 300 } },
                                            MenuListProps: {
                                                subheader: (
                                                    <ListSubheader disableSticky>
                                                        <TextField
                                                            placeholder="Search facility..."
                                                            size="small"
                                                            fullWidth
                                                            value={facilitySearchTerm}
                                                            onChange={(e) => setFacilitySearchTerm(e.target.value)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                            inputRef={(input) => {
                                                                if (input) {
                                                                    setTimeout(() => input.focus(), 0)
                                                                }
                                                            }}
                                                        />
                                                    </ListSubheader>
                                                )
                                            },
                                            disableAutoFocusItem: true
                                        }), [facilitySearchTerm]);

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label=""
                                                SelectProps={{
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        if (!selected) return "-- Select Facility --";
                                                        const match = customers.find((c) => c.Number === selected);
                                                        return match?.Name || "-- Select Facility --";
                                                    },
                                                    MenuProps: menuProps
                                                }}
                                                sx={{ mb: 6 }}
                                                value={
                                                    showNormalSelect
                                                        ? field.value || ""
                                                        : isSingleCustomer
                                                            ? customers[0].Number
                                                            : field.value || ""
                                                }
                                                onChange={handleChange}
                                                disabled={!showNormalSelect && isSingleCustomer}
                                            >
                                                {(!isSingleCustomer || showNormalSelect) && !facilitySearchTerm && (
                                                    <MenuItem value="">-- Select Facility --</MenuItem>
                                                )}

                                                {filteredCustomers.map((customer) => (
                                                    <MenuItem key={customer.Number} value={customer.Number}>
                                                        {customer.Name}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        );
                                    }}
                                /> */}

                                {/* <Controller
                                    name="facility"
                                    control={control}
                                    render={({ field }) => {
                                        const isSingleCustomer = customers.length === 1;
                                        const showNormalSelect = billFacility?.billFacilities?.isFacilityUser === "No";

                                        const sortedCustomers = React.useMemo(
                                            () => [...customers].sort((a, b) => a.Name.localeCompare(b.Name)),
                                            [customers]
                                        );

                                        const filteredCustomers = React.useMemo(
                                            () =>
                                                sortedCustomers.filter((customer) =>
                                                    customer.Name.toLowerCase().includes(facilitySearchTerm.toLowerCase())
                                                ),
                                            [sortedCustomers, facilitySearchTerm]
                                        );

                                        const menuItemRefs = React.useRef([]);
                                        const [highlightIndex, setHighlightIndex] = React.useState(-1);
                                        const [menuOpen, setMenuOpen] = React.useState(false);

                                        const chooseItem = (item) => {
                                            if (!item) return;
                                            hasUserChangedFacility.current = true;
                                            field.onChange(item.Number);
                                            setSelectedFacility(item.Number);
                                            setFacilitySearchTerm("");
                                            setMenuOpen(false);
                                            setHighlightIndex(-1);
                                        };

                                        React.useEffect(() => {
                                            if (highlightIndex >= 0 && menuItemRefs.current[highlightIndex]) {
                                                menuItemRefs.current[highlightIndex].scrollIntoView({ block: "nearest" });
                                            }
                                        }, [highlightIndex, filteredCustomers]);

                                        React.useEffect(() => {
                                            setHighlightIndex(filteredCustomers.length > 0 ? 0 : -1);
                                        }, [filteredCustomers.length]);

                                        const handleSearchKeyDown = (e) => {
                                            e.stopPropagation();

                                            const max = filteredCustomers.length - 1;
                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setMenuOpen(true);
                                                setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                            } else if (e.key === "ArrowUp") {
                                                e.preventDefault();
                                                setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                            } else if (e.key === "Enter") {
                                                e.preventDefault();
                                                if (highlightIndex >= 0 && filteredCustomers[highlightIndex]) {
                                                    chooseItem(filteredCustomers[highlightIndex]);
                                                }
                                            } else if (e.key === "Escape") {
                                                e.preventDefault();
                                                setMenuOpen(false);
                                            }
                                        };

                                        const handleInputChange = (e) => {
                                            e.stopPropagation();
                                            setFacilitySearchTerm(e.target.value);
                                            setMenuOpen(true);
                                        };

                                        const handleSelectOpen = () => {
                                            setMenuOpen(true);
                                            setTimeout(() => {
                                                const input = document.querySelector("#facility-search-input");
                                                if (input) input.focus();
                                            }, 0);
                                        };
                                        const handleSelectClose = () => {
                                            setMenuOpen(false);
                                            setHighlightIndex(-1);
                                        };

                                        const menuProps = React.useMemo(
                                            () => ({
                                                PaperProps: { sx: { maxHeight: 300 } },
                                                MenuListProps: {
                                                    onKeyDown: (e) => e.stopPropagation(),
                                                    subheader: (
                                                        <ListSubheader disableSticky>
                                                            <TextField
                                                                id="facility-search-input"
                                                                placeholder="Search facility..."
                                                                size="small"
                                                                fullWidth
                                                                value={facilitySearchTerm}
                                                                onChange={handleInputChange}
                                                                onClick={(e) => e.stopPropagation()}
                                                                onKeyDown={handleSearchKeyDown}
                                                                onKeyUp={(e) => e.stopPropagation()}
                                                                onKeyPress={(e) => e.stopPropagation()}
                                                                inputProps={{ autoComplete: "off" }}
                                                                inputRef={(input) => {
                                                                    if (input) {
                                                                        setTimeout(() => input.focus(), 0);
                                                                    }
                                                                }}
                                                            />
                                                        </ListSubheader>
                                                    ),
                                                },
                                                disableAutoFocusItem: true,
                                                onClose: handleSelectClose,
                                            }),
                                            [facilitySearchTerm, filteredCustomers.length, highlightIndex]
                                        );

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label=""
                                                SelectProps={{
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        if (!selected) return "-- Select Facility --";
                                                        const match = customers.find((c) => c.Number === selected);
                                                        return match?.Name || "-- Select Facility --";
                                                    },
                                                    MenuProps: menuProps,
                                                    open: menuOpen,
                                                    onOpen: handleSelectOpen,
                                                    onClose: handleSelectClose,
                                                    onKeyDown: (e) => e.stopPropagation(),
                                                }}
                                                sx={{ mb: 6 }}
                                                value={showNormalSelect ? field.value || "" : isSingleCustomer ? customers[0].Number : field.value || ""}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    hasUserChangedFacility.current = true;
                                                    field.onChange(val);
                                                    setSelectedFacility(val);
                                                    setFacilitySearchTerm("");
                                                    setMenuOpen(false);
                                                }}
                                                disabled={!showNormalSelect && isSingleCustomer}
                                            >
                                                {(!isSingleCustomer || showNormalSelect) && !facilitySearchTerm && (
                                                    <MenuItem value="">-- Select Facility --</MenuItem>
                                                )}

                                                {filteredCustomers.map((customer, index) => (
                                                    <MenuItem
                                                        key={customer.Number}
                                                        value={customer.Number}
                                                        ref={(el) => (menuItemRefs.current[index] = el)}
                                                        selected={index === highlightIndex}
                                                        onMouseEnter={() => setHighlightIndex(index)}
                                                        onClick={() => chooseItem(customer)}
                                                        sx={{
                                                            ...(index === highlightIndex ? { backgroundColor: "action.selected" } : {}),
                                                        }}
                                                    >
                                                        {customer.Name}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        );
                                    }}
                                /> */}


                                <Controller
                                    name="facility"
                                    control={control}
                                    render={({ field }) => {
                                        const isSingleCustomer = customers.length === 1;
                                        const showNormalSelect = billFacility?.billFacilities?.isFacilityUser === "No";

                                        const sortedCustomers = React.useMemo(
                                            () => [...customers].sort((a, b) => a.Name.localeCompare(b.Name)),
                                            [customers]
                                        );

                                        const filteredCustomers = React.useMemo(
                                            () =>
                                                sortedCustomers.filter((customer) =>
                                                    customer.Name.toLowerCase().includes(facilitySearchTerm.toLowerCase())
                                                ),
                                            [sortedCustomers, facilitySearchTerm]
                                        );

                                        const menuItemRefs = React.useRef([]);
                                        const [highlightIndex, setHighlightIndex] = React.useState(-1);
                                        const [menuOpen, setMenuOpen] = React.useState(false);
                                        const menuJustOpened = React.useRef(false);

                                        const chooseItem = (item) => {
                                            if (!item) return;
                                            hasUserChangedFacility.current = true;
                                            field.onChange(item.Number);
                                            setSelectedFacility(item.Number);
                                            setFacilitySearchTerm("");
                                            setMenuOpen(false);
                                            setHighlightIndex(-1);
                                        };

                                        // Scroll highlighted item into view
                                        React.useEffect(() => {
                                            if (highlightIndex >= 0 && menuItemRefs.current[highlightIndex]) {
                                                menuItemRefs.current[highlightIndex].scrollIntoView({ block: "nearest" });
                                            }
                                        }, [highlightIndex, filteredCustomers]);

                                        // Initialize highlight when menu opens
                                        React.useEffect(() => {
                                            if (menuOpen && !menuJustOpened.current) {
                                                // Special case: if no facility selected (default option), don't highlight anything
                                                if (!field.value) {
                                                    setHighlightIndex(-1);
                                                } else {
                                                    const selectedIndex = filteredCustomers.findIndex(c => c.Number === field.value);
                                                    setHighlightIndex(selectedIndex >= 0 ? selectedIndex : -1);
                                                }
                                                menuJustOpened.current = true;
                                            }
                                            if (!menuOpen) {
                                                menuJustOpened.current = false;
                                                setHighlightIndex(-1);
                                            }
                                        }, [menuOpen, filteredCustomers, field.value]);

                                        const handleSearchKeyDown = (e) => {
                                            e.stopPropagation();
                                            const max = filteredCustomers.length - 1;

                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setMenuOpen(true);
                                                setHighlightIndex((prev) => (prev < max ? prev + 1 : max));
                                            } else if (e.key === "ArrowUp") {
                                                e.preventDefault();
                                                setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
                                            } else if (e.key === "Enter") {
                                                e.preventDefault();
                                                if (highlightIndex >= 0 && filteredCustomers[highlightIndex]) {
                                                    chooseItem(filteredCustomers[highlightIndex]);
                                                }
                                            } else if (e.key === "Escape") {
                                                e.preventDefault();
                                                setMenuOpen(false);
                                            }
                                        };

                                        const handleInputChange = (e) => {
                                            e.stopPropagation();
                                            setFacilitySearchTerm(e.target.value);
                                            setMenuOpen(true);
                                        };

                                        const handleSelectOpen = () => {
                                            setMenuOpen(true);
                                            setTimeout(() => {
                                                const input = document.querySelector("#facility-search-input");
                                                if (input) input.focus();
                                            }, 0);
                                        };

                                        const handleSelectClose = () => {
                                            setMenuOpen(false);
                                        };

                                        const menuProps = React.useMemo(
                                            () => ({
                                                PaperProps: { sx: { maxHeight: 300 } },
                                                MenuListProps: {
                                                    onKeyDown: (e) => e.stopPropagation(),
                                                    subheader: (
                                                        <ListSubheader disableSticky>
                                                            <TextField
                                                                id="facility-search-input"
                                                                placeholder="Search facility..."
                                                                size="small"
                                                                fullWidth
                                                                value={facilitySearchTerm}
                                                                onChange={handleInputChange}
                                                                onClick={(e) => e.stopPropagation()}
                                                                onKeyDown={handleSearchKeyDown}
                                                                onKeyUp={(e) => e.stopPropagation()}
                                                                onKeyPress={(e) => e.stopPropagation()}
                                                                inputProps={{ autoComplete: "off" }}
                                                                inputRef={(input) => {
                                                                    if (input) setTimeout(() => input.focus(), 0);
                                                                }}
                                                            />
                                                        </ListSubheader>
                                                    ),
                                                },
                                                disableAutoFocusItem: true,
                                                onClose: handleSelectClose,
                                            }),
                                            [facilitySearchTerm, filteredCustomers.length, highlightIndex]
                                        );

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label=""
                                                SelectProps={{
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        if (!selected) return "-- Select Facility --";
                                                        const match = customers.find((c) => c.Number === selected);
                                                        return match?.Name || "-- Select Facility --";
                                                    },
                                                    MenuProps: menuProps,
                                                    open: menuOpen,
                                                    onOpen: handleSelectOpen,
                                                    onClose: handleSelectClose,
                                                    onKeyDown: (e) => e.stopPropagation(),
                                                }}
                                                sx={{ mb: 6 }}
                                                value={
                                                    showNormalSelect
                                                        ? field.value || ""
                                                        : isSingleCustomer
                                                            ? customers[0].Number
                                                            : field.value || ""
                                                }
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    hasUserChangedFacility.current = true;
                                                    field.onChange(val);
                                                    setSelectedFacility(val);
                                                    setFacilitySearchTerm("");
                                                    setMenuOpen(false);
                                                }}
                                                disabled={!showNormalSelect && isSingleCustomer}
                                            >
                                                {(!isSingleCustomer || showNormalSelect) && !facilitySearchTerm && (
                                                    <MenuItem value="">-- Select Facility --</MenuItem>
                                                )}

                                                {filteredCustomers.map((customer, index) => (
                                                    <MenuItem
                                                        key={customer.Number}
                                                        value={customer.Number}
                                                        ref={(el) => (menuItemRefs.current[index] = el)}
                                                        onMouseEnter={() => setHighlightIndex(index)}
                                                        onClick={() => chooseItem(customer)}
                                                        sx={{
                                                            ...(index === highlightIndex && customer.Number !== field.value
                                                                ? { backgroundColor: "action.selected" }
                                                                : {}),
                                                        }}
                                                    >
                                                        {customer.Name}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        );
                                    }}
                                />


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
                                                maxHeight: 120,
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
                    <Grid item xs={12} sm={8} lg={8}>
                        <Card sx={{ flex: 1.5, padding: 2 }}>
                            <CardContent>
                                <Typography variant='h4' sx={{ pb: 3 }}>
                                    Case Items
                                </Typography>
                                <Box
                                    className="data-table"
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        bgcolor: 'background.paper',
                                        mb: 8,
                                        borderRadius: 2,
                                        minHeight: 50,
                                    }}
                                >



                                    {/* product info */}

                                    {/* {updatedCartProducts.length > 0 ? updatedCartProducts.map((product) =>
                                        <Box className="product-info" sx={{ mb: 5, display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 2, width: '100%' }}>
                                            <Box className="product-image" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, }}>
                                                <IconButton sx={{ marginRight: 1 }}>
                                                    <Icon icon="mdi:cash" fontSize={25}></Icon>
                                                </IconButton>
                                                <img src={
                                                    product?.image
                                                        ? `data:image/jpeg;base64,${product?.image}`
                                                        : '/images/products/image-placeholder-icon.png'
                                                } alt="Product" width="100" height="100" />
                                            </Box>
                                            <Box className="product-content">
                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                    <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                    <Typography variant='div'>Price : <b>${Number(product?.total_price).toFixed(2)}</b></Typography>
                                                </Box>
                                            </Box>
                                            <Box className="action" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{ background: '#FF8510', color: '#fff' }}>
                                                    <Icon icon="mdi:square-edit-outline"></Icon>
                                                </IconButton>
                                                <IconButton sx={{ background: '#E42728', color: '#fff' }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                    <Icon icon="mdi:delete-outline"></Icon>
                                                </IconButton>
                                            </Box>
                                        </Box>
                                    ) :
                                        <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4, p: 4, width: '100%' }}>
                                            <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px' }}>
                                                Items haven't been added yet!
                                            </Typography>
                                        </Box>
                                    } */}




                                    {/* {updatedCartProducts.length > 0 ? updatedCartProducts
                                        // .filter(product => product.product_type === 'Normal')
                                        .filter(product => {
                                            return (
                                                product.product_type === 'Normal' ||
                                                (
                                                    product.product_type === 'capcode' && product.item_type === 'Implant'
                                                ) ||
                                                (
                                                    product.product_type === 'Normal' &&
                                                    product.item_type === 'Normal' &&
                                                    capCodeProducts.includes(product.product_number)
                                                )
                                            );
                                        })
                                        .map((product, index) => {
                                            const roundToTwo = (num) => Math.round(num * 100) / 100;

                                            const defaultUnitPrice = Number(product?.default_unit_price || 0);
                                            const quantity = Number(product?.qnt || 0);
                                            const totalPrice = Number(product?.total_price || 0);
                                            const totalDefaultPrice = defaultUnitPrice * quantity;
                                            const showStrikePrice =
                                                isSelectedFacilityPriceLocked === 1 &&
                                                roundToTwo(totalPrice) !== roundToTwo(totalDefaultPrice);

                                            const relatedSubProducts = updatedCartProducts.filter(sub => {
                                                return (
                                                    sub.product_type === 'LapiLock'
                                                );

                                            });
                                            const llProductNumbers = updatedCartProducts
                                                .filter(p => p.product_type === 'LapiLock')
                                                .map(p => p.product_number);


                                            if (
                                                product.product_type === 'Normal' &&
                                                product.item_type === 'Normal' &&
                                                capCodeProducts.includes(product.product_number)
                                            ) {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className='product-icon-block eye-off' sx={{ width: "15%", display: 'flex' }}>
                                                                    <IconButton sx={{ marginRight: 1 }}>
                                                                        <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                    </IconButton>
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? `data:image/jpeg;base64,${product?.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>

                                                                        <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                                        <Typography variant='div'>

                                                                            Price: {

                                                                                <>
                                                                                    <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                </>
                                                                            }

                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{ background: '#FF8510', color: '#fff' }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    {submissionType === 'capcode' ? (
                                                                        <IconButton sx={{ background: '#E42728', color: '#fff' }}
                                                                            // onClick={() => {
                                                                            //     const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            //     handleRemoveLapiLockCartItem(allProductNumbers);
                                                                            onClick={() => {
                                                                                const productNumbersToRemove = [];

                                                                                updatedCartProducts.forEach(product => {
                                                                                    if (
                                                                                        product.product_type === 'Normal' &&
                                                                                        product.item_type === 'Normal' &&
                                                                                        capCodeProducts.includes(product.product_number)
                                                                                    ) {
                                                                                        productNumbersToRemove.push(product.product_number);
                                                                                    } else if (
                                                                                        product.product_type === 'capcode' &&
                                                                                        product.item_type === 'Implant'
                                                                                    ) {
                                                                                        productNumbersToRemove.push(product.product_number);
                                                                                    }
                                                                                });

                                                                                handleRemoveLapiLockCartItem(productNumbersToRemove);
                                                                            }}
                                                                        >
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    ) :
                                                                        <IconButton sx={{ background: '#E42728', color: '#fff' }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    }
                                                                </Box>
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                )
                                            } else if (
                                                product.product_type === 'capcode' &&
                                                product.item_type === 'Implant'
                                            ) {
                                                const subText =
                                                    submissionType === 'capcode' && 'Only description/QTY will appear on invoice to facility'

                                                return (
                                                    <Box key={product.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                            <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                    <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                </IconButton>
                                                            </Box>
                                                            <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                                    <img
                                                                        src={
                                                                            product?.image
                                                                                ? product.image.startsWith('data:;base64')
                                                                                    ? product.image
                                                                                    : `data:image/jpeg;base64,${product.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        }
                                                                        alt="Product"
                                                                        width="100%"
                                                                    />

                                                                </Box>
                                                            </Box>
                                                            <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}</Typography>
                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                );
                                            } else if (product.product_type === 'Normal') {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className={`product-icon-block ${submissionType !== 'Normal' ? 'eye-off' : ''}`} sx={{ width: "15%", display: 'flex' }}>
                                                                    {
                                                                        submissionType === 'LapiLock_ImplantAddOnOnly' ? (
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:eye-off-outline eye-off" fontSize={25} />
                                                                            </IconButton>
                                                                        ) : submissionType === 'Normal' ? (
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:cash" fontSize={25} />
                                                                            </IconButton>
                                                                        ) : (
                                                                            <Box
                                                                                className="product-image-icon"
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'flex-end',
                                                                                    flexDirection: 'row',
                                                                                    gap: 4,
                                                                                }}
                                                                            >
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon icon="mdi:eye-outline" fontSize={35} />
                                                                                </IconButton>
                                                                            </Box>
                                                                        )
                                                                    }
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? `data:image/jpeg;base64,${product?.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                                        {submissionType === 'LapiLock_ImplantAddOnOnly' ? (<Typography variant='div' component="p" sx={{ opacity: 0.5 }}>Will not appear on invoice to facility</Typography>) :
                                                                            (
                                                                                <>
                                                                                    <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                                                    <Typography variant='div'>

                                                                                        Price: {
                                                                                            isSelectedFacilityPriceLocked == 1 &&
                                                                                                product?.default_unit_price !== undefined &&
                                                                                                Number(product?.default_unit_price || 0) * Number(product?.qnt || 0) !== Number(product?.total_price || 0)
                                                                                                ? (
                                                                                                    <>
                                                                                                        <s>
                                                                                                            ${(
                                                                                                                Number(product?.default_unit_price || 0) *
                                                                                                                Number(product?.qnt || 0)
                                                                                                            ).toFixed(2)}
                                                                                                        </s>{' '}
                                                                                                        <b>${Number(product?.total_price || 0).toFixed(2)}</b>
                                                                                                    </>
                                                                                                )
                                                                                                : (

                                                                                                    <>
                                                                                                        {showStrikePrice ? (
                                                                                                            <>
                                                                                                                <s>${Number(product.default_unit_price).toFixed(2)}</s>{' '}
                                                                                                                <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                                            </>
                                                                                                        ) : (
                                                                                                            <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                                        )}
                                                                                                    </>
                                                                                                )
                                                                                        }

                                                                                    </Typography>
                                                                                </>
                                                                            )}
                                                                    </Box>
                                                                </Box>
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{ background: '#FF8510', color: '#fff' }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    {submissionType === 'LapiLock_ImplantAddOnOnly' || submissionType === 'LapiLock_No' || submissionType === 'Lapilock-CodeOnly-ED' || submissionType === 'LapiLock_Yes' ? (
                                                                        <IconButton sx={{ background: '#E42728', color: '#fff' }} onClick={() => {
                                                                            const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            handleRemoveLapiLockCartItem(allProductNumbers);
                                                                        }}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    ) :
                                                                        <IconButton sx={{ background: '#E42728', color: '#fff' }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    }
                                                                </Box>
                                                            </Box>
                                                        </Box>




                                                        {relatedSubProducts.map(sub => {
                                                            const isSimpleRender =
                                                                (submissionType === 'LapiLock_No' || submissionType === 'Lapilock-CodeOnly-ED') &&
                                                                sub.product_type === 'LapiLock';
                                                            if (isSimpleRender) {
                                                                const subText =
                                                                    submissionType === 'Lapilock-CodeOnly-ED'
                                                                        ? 'Only description/QTY will appear on invoice to facility'
                                                                        : 'Will not appear on invoice to facility';

                                                                return (
                                                                    <Box key={sub.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                                            <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                            <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                                <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                                                    <img
                                                                                        src={
                                                                                            sub?.image
                                                                                                ? sub.image.startsWith('data:;base64')
                                                                                                    ? sub.image
                                                                                                    : `data:image/jpeg;base64,${sub.image}`
                                                                                                : '/images/products/image-placeholder-icon.png'
                                                                                        }
                                                                                        alt="Product"
                                                                                        width="100%"
                                                                                    />

                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{sub?.product_name}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{sub?.product_number}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                                            </Box>
                                                                        </Box>
                                                                    </Box>
                                                                );
                                                            } else if (
                                                                (submissionType === 'LapiLock_Yes' || submissionType === 'LapiLock_ImplantAddOnOnly') &&
                                                                sub.product_type === 'LapiLock') {
                                                                const quantity = Number(sub?.qnt || 0);
                                                                const totalPrice = Number(sub?.total_price || 0);
                                                                const defaultUnitPrice = Number(sub?.default_unit_price || 0);
                                                                const totalDefaultPrice = defaultUnitPrice * quantity;
                                                                const showStrike =
                                                                    isSelectedFacilityPriceLocked === 1 &&
                                                                    Math.round(totalPrice * 100) / 100 !== Math.round(totalDefaultPrice * 100) / 100;

                                                                return (
                                                                    <Box key={sub.product_number} className="product-item-block" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 4 }}>
                                                                            <Box className="product-image-icon" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                            <Box className="product-image-block" sx={{ width: "30%", display: 'flex', justifyContent: 'center' }}>
                                                                                <Box className="product-image" sx={{ width: "100px", height: "100px" }}>
                                                                                    <img
                                                                                        src={sub?.image ? `data:image/jpeg;base64,${sub.image}` : '/images/products/image-placeholder-icon.png'}
                                                                                        alt="Product"
                                                                                        width="100%"
                                                                                    />
                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="product-content" sx={{ width: "30%", wordBreak: 'break-all' }}>
                                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{sub?.product_name}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{sub?.product_number}</Typography>

                                                                                <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                                                    <Typography variant='div'>QTY: <b>{quantity}</b></Typography>
                                                                                    <Typography variant='div'>
                                                                                        Price: {
                                                                                            showStrike ? (
                                                                                                <>
                                                                                                    <s>${totalDefaultPrice.toFixed(2)}</s>{' '}
                                                                                                    <b>${totalPrice.toFixed(2)}</b>
                                                                                                </>
                                                                                            ) : (
                                                                                                <b>${totalPrice.toFixed(2)}</b>
                                                                                            )
                                                                                        }
                                                                                    </Typography>
                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>



                                                                            </Box>
                                                                        </Box>
                                                                    </Box>
                                                                );
                                                            } else {
                                                                return null
                                                            }
                                                        })}
                                                    </Box>

                                                );
                                            } else {
                                                return null
                                            }
                                        }) : (
                                        // <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4, p: 4, width: '100%' }}>
                                        //     <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px' }}>
                                        //         Items haven't been added yet!
                                        //     </Typography>
                                        // </Box>
                                        <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4, p: 4, width: '100%' }}>
                                            <Box className="product-item-block" sx={{ width: '100%', overflow: 'auto', mb: 5, px: 5, py: 8, borderRadius: 2 }}>
                                                <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px', justifyContent: 'center' }}>
                                                    Items haven't been added yet!
                                                </Typography>
                                            </Box>
                                        </Box>

                                    )} */}

                                    {/* product info */}

                                    {updatedCartProducts.length > 0 ? updatedCartProducts
                                        // .filter(product => product.product_type === 'Normal')
                                        .filter(product => {
                                            return (
                                                product.product_type === 'Normal' ||
                                                (
                                                    product.product_type === 'capcode' && product.item_type === 'Implant'
                                                ) ||
                                                (
                                                    product.product_type === 'Normal' &&
                                                    product.item_type === 'Normal' &&
                                                    capCodeProducts.includes(product.product_number)
                                                )
                                            );
                                        })
                                        .map((product, index) => {
                                            const roundToTwo = (num) => Math.round(num * 100) / 100;

                                            const defaultUnitPrice = Number(product?.default_unit_price || 0);
                                            const quantity = Number(product?.qnt || 0);
                                            const totalPrice = Number(product?.total_price || 0);
                                            const totalDefaultPrice = defaultUnitPrice * quantity;
                                            const showStrikePrice =
                                                isSelectedFacilityPriceLocked === 1 &&
                                                roundToTwo(totalPrice) !== roundToTwo(totalDefaultPrice);

                                            const relatedSubProducts = updatedCartProducts.filter(sub => {
                                                return (
                                                    sub.product_type === 'LapiLock'
                                                );

                                            });
                                            const llProductNumbers = updatedCartProducts
                                                .filter(p => p.product_type === 'LapiLock')
                                                .map(p => p.product_number);


                                            if (
                                                product.product_type === 'Normal' &&
                                                product.item_type === 'Normal' &&
                                                capCodeProducts.includes(product.product_number)
                                            ) {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className='product-icon-block eye-off' sx={{ width: "15%", display: 'flex' }}>
                                                                    <IconButton sx={{ marginRight: 1 }}>
                                                                        <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                    </IconButton>
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? `data:image/jpeg;base64,${product?.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>

                                                                        <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                                        <Typography variant='div'>

                                                                            Price: {

                                                                                <>
                                                                                    <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                </>
                                                                            }

                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{
                                                                        background: '#FF8510', color: '#fff', '&:hover': {
                                                                            boxShadow: '0px 4px 18px 0px rgb(255 133 16)',
                                                                            background: '#FF8510'
                                                                        },
                                                                    }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    {submissionType === 'capcode' ? (
                                                                        <IconButton sx={{
                                                                            background: '#E42728', color: '#fff',
                                                                            '&:hover': {
                                                                                boxShadow: '0px 4px 18px 0px rgb(228 39 40)',
                                                                                background: '#E42728'
                                                                            }
                                                                        }}
                                                                            // onClick={() => {
                                                                            //     const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            //     handleRemoveLapiLockCartItem(allProductNumbers);
                                                                            onClick={() => {
                                                                                const productNumbersToRemove = [];

                                                                                updatedCartProducts.forEach(product => {
                                                                                    if (
                                                                                        product.product_type === 'Normal' &&
                                                                                        product.item_type === 'Normal' &&
                                                                                        capCodeProducts.includes(product.product_number)
                                                                                    ) {
                                                                                        productNumbersToRemove.push(product.product_number);
                                                                                    } else if (
                                                                                        product.product_type === 'capcode' &&
                                                                                        product.item_type === 'Implant'
                                                                                    ) {
                                                                                        productNumbersToRemove.push(product.product_number);
                                                                                    }
                                                                                });

                                                                                handleRemoveLapiLockCartItem(productNumbersToRemove);
                                                                            }}
                                                                        >
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    ) :
                                                                        <IconButton sx={{ background: '#E42728', color: '#fff' }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    }
                                                                </Box>
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                )
                                            } else if (
                                                product.product_type === 'capcode' &&
                                                product.item_type === 'Implant'
                                            ) {
                                                const subText =
                                                    submissionType === 'capcode' && 'Only description/QTY will appear on invoice to facility'

                                                return (
                                                    <Box key={product.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                            <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                    <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                </IconButton>
                                                            </Box>
                                                            <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                                    <img
                                                                        src={
                                                                            product?.image
                                                                                ? product.image.startsWith('data:;base64')
                                                                                    ? product.image
                                                                                    : `data:image/jpeg;base64,${product.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        }
                                                                        alt="Product"
                                                                        width="100%"
                                                                    />

                                                                </Box>
                                                            </Box>
                                                            <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}</Typography>
                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                );
                                            } else if (product.product_type === 'Normal' && lapiLockProducts.includes(product.product_number)) {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className={`product-icon-block ${submissionType !== 'Normal' ? 'eye-off' : ''}`} sx={{ width: "15%", display: 'flex' }}>
                                                                    {
                                                                        submissionType === 'LapiLock_ImplantAddOnOnly' ? (
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:eye-off-outline" fontSize={25} />
                                                                            </IconButton>
                                                                        ) : submissionType === 'Normal' ? (
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:cash" fontSize={25} />
                                                                            </IconButton>
                                                                        ) : (
                                                                            <Box
                                                                                className="product-image-icon"
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'flex-end',
                                                                                    flexDirection: 'row',
                                                                                    gap: 4,
                                                                                }}
                                                                            >
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon icon="mdi:eye-outline" fontSize={35} />
                                                                                </IconButton>
                                                                            </Box>
                                                                        )
                                                                    }
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? `data:image/jpeg;base64,${product?.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                                        {submissionType === 'LapiLock_ImplantAddOnOnly' ? (<Typography variant='div' component="p" sx={{ opacity: 0.5 }}>Will not appear on invoice to facility</Typography>) :
                                                                            (
                                                                                <>
                                                                                    <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                                                    <Typography variant='div'>

                                                                                        Price: {
                                                                                            isSelectedFacilityPriceLocked === 1 &&
                                                                                                product?.default_unit_price !== undefined &&
                                                                                                Number(product?.default_unit_price || 0) * Number(product?.qnt || 0) !== Number(product?.total_price || 0)
                                                                                                ? (
                                                                                                    <>
                                                                                                        <s>
                                                                                                            ${(
                                                                                                                Number(product?.default_unit_price || 0) *
                                                                                                                Number(product?.qnt || 0)
                                                                                                            ).toFixed(2)}
                                                                                                        </s>{' '}
                                                                                                        <b>${Number(product?.total_price || 0).toFixed(2)}</b>
                                                                                                    </>
                                                                                                )
                                                                                                : (

                                                                                                    <>
                                                                                                        {showStrikePrice ? (
                                                                                                            <>
                                                                                                                <s>${Number(product.default_unit_price).toFixed(2)}</s>{' '}
                                                                                                                <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                                            </>
                                                                                                        ) : (
                                                                                                            <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                                        )}
                                                                                                    </>
                                                                                                )
                                                                                        }

                                                                                    </Typography>
                                                                                </>
                                                                            )}
                                                                    </Box>
                                                                </Box>
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{
                                                                        background: '#FF8510', color: '#fff', '&:hover': {
                                                                            boxShadow: '0px 4px 18px 0px rgb(255 133 16)',
                                                                            background: '#FF8510'
                                                                        },
                                                                    }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    {submissionType === 'LapiLock_ImplantAddOnOnly' || submissionType === 'LapiLock_No' || submissionType === 'Lapilock-CodeOnly-ED' || submissionType === 'LapiLock_Yes' ? (
                                                                        <IconButton sx={{
                                                                            background: '#E42728', color: '#fff',
                                                                            '&:hover': {
                                                                                boxShadow: '0px 4px 18px 0px rgb(228 39 40)',
                                                                                background: '#E42728'
                                                                            }
                                                                        }} onClick={() => {
                                                                            const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            handleRemoveLapiLockCartItem(allProductNumbers);
                                                                        }}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    ) :
                                                                        <IconButton sx={{
                                                                            background: '#E42728', color: '#fff',
                                                                            '&:hover': {
                                                                                boxShadow: '0px 4px 18px 0px rgb(228 39 40)',
                                                                                background: '#E42728'
                                                                            }
                                                                        }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                        </IconButton>
                                                                    }
                                                                </Box>
                                                            </Box>
                                                        </Box>




                                                        {relatedSubProducts.map(sub => {
                                                            const isSimpleRender =
                                                                (submissionType === 'LapiLock_No' || submissionType === 'Lapilock-CodeOnly-ED') &&
                                                                sub.product_type === 'LapiLock';
                                                            if (isSimpleRender) {
                                                                const subText =
                                                                    submissionType === 'Lapilock-CodeOnly-ED'
                                                                        ? 'Only description/QTY will appear on invoice to facility'
                                                                        : 'Will not appear on invoice to facility';

                                                                return (
                                                                    <Box key={sub.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                                            <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                            <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                                <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                                                    <img
                                                                                        src={
                                                                                            sub?.image
                                                                                                ? sub.image.startsWith('data:;base64')
                                                                                                    ? sub.image
                                                                                                    : `data:image/jpeg;base64,${sub.image}`
                                                                                                : '/images/products/image-placeholder-icon.png'
                                                                                        }
                                                                                        alt="Product"
                                                                                        width="100%"
                                                                                    />

                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{sub?.product_name}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{sub?.product_number}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                                            </Box>
                                                                        </Box>
                                                                    </Box>
                                                                );
                                                            } else if (
                                                                (submissionType === 'LapiLock_Yes' || submissionType === 'LapiLock_ImplantAddOnOnly') &&
                                                                sub.product_type === 'LapiLock') {
                                                                const quantity = Number(sub?.qnt || 0);
                                                                const totalPrice = Number(sub?.total_price || 0);
                                                                const defaultUnitPrice = Number(sub?.default_unit_price || 0);
                                                                const totalDefaultPrice = defaultUnitPrice * quantity;
                                                                const showStrike =
                                                                    isSelectedFacilityPriceLocked === 1 &&
                                                                    Math.round(totalPrice * 100) / 100 !== Math.round(totalDefaultPrice * 100) / 100;

                                                                return (
                                                                    <Box key={sub.product_number} className="product-item-block" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 4 }}>
                                                                            <Box className="product-image-icon" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                            <Box className="product-image-block" sx={{ width: "30%", display: 'flex', justifyContent: 'center' }}>
                                                                                <Box className="product-image" sx={{ width: "100px", height: "100px" }}>
                                                                                    <img
                                                                                        src={sub?.image ? `data:image/jpeg;base64,${sub.image}` : '/images/products/image-placeholder-icon.png'}
                                                                                        alt="Product"
                                                                                        width="100%"
                                                                                    />
                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="product-content" sx={{ width: "30%", wordBreak: 'break-all' }}>
                                                                                <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{sub?.product_name}</Typography>
                                                                                <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{sub?.product_number}</Typography>

                                                                                <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                                                    <Typography variant='div'>QTY: <b>{quantity}</b></Typography>
                                                                                    <Typography variant='div'>
                                                                                        Price: {
                                                                                            showStrike ? (
                                                                                                <>
                                                                                                    <s>${totalDefaultPrice.toFixed(2)}</s>{' '}
                                                                                                    <b>${totalPrice.toFixed(2)}</b>
                                                                                                </>
                                                                                            ) : (
                                                                                                <b>${totalPrice.toFixed(2)}</b>
                                                                                            )
                                                                                        }
                                                                                    </Typography>
                                                                                </Box>
                                                                            </Box>
                                                                            <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>



                                                                            </Box>
                                                                        </Box>
                                                                    </Box>
                                                                );
                                                            } else {
                                                                return null
                                                            }
                                                        })}
                                                    </Box>

                                                );
                                            } else if (product.product_type === 'Normal') {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className={`product-icon-block ${product?.item_type !== 'Normal' ? 'eye-off' : ''}`} sx={{ width: "15%", display: 'flex' }}>
                                                                    {
                                                                        product?.item_type === 'Normal' && (
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:cash" fontSize={25} />
                                                                            </IconButton>
                                                                        )
                                                                    }
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? `data:image/jpeg;base64,${product?.image}`
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>

                                                                        <Typography variant='div'>QTY : <b>{product?.qnt}</b></Typography>
                                                                        <Typography variant='div'>

                                                                            Price: {
                                                                                isSelectedFacilityPriceLocked === 1 &&
                                                                                    product?.default_unit_price !== undefined &&
                                                                                    Number(product?.default_unit_price || 0) * Number(product?.qnt || 0) !== Number(product?.total_price || 0)
                                                                                    ? (
                                                                                        <>
                                                                                            <s>
                                                                                                ${(
                                                                                                    Number(product?.default_unit_price || 0) *
                                                                                                    Number(product?.qnt || 0)
                                                                                                ).toFixed(2)}
                                                                                            </s>{' '}
                                                                                            <b>${Number(product?.total_price || 0).toFixed(2)}</b>
                                                                                        </>
                                                                                    )
                                                                                    : (

                                                                                        <>
                                                                                            {showStrikePrice ? (
                                                                                                <>
                                                                                                    <s>${Number(product.default_unit_price).toFixed(2)}</s>{' '}
                                                                                                    <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                                </>
                                                                                            ) : (
                                                                                                <b>${Number(product.total_price).toFixed(2)}</b>
                                                                                            )}
                                                                                        </>
                                                                                    )
                                                                            }

                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{
                                                                        background: '#FF8510', color: '#fff', '&:hover': {
                                                                            boxShadow: '0px 4px 18px 0px rgb(255 133 16)',
                                                                            background: '#FF8510'
                                                                        },
                                                                    }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    <IconButton sx={{
                                                                        background: '#E42728', color: '#fff',
                                                                        '&:hover': {
                                                                            boxShadow: '0px 4px 18px 0px rgb(228 39 40)',
                                                                            background: '#E42728'
                                                                        }
                                                                    }} onClick={() => handleRemoveCartItem(product?.product_number, product?.partId, 'one')}>
                                                                        <Icon icon="mdi:delete-outline"></Icon>
                                                                    </IconButton>
                                                                </Box>
                                                            </Box>
                                                        </Box>
                                                    </Box>

                                                );
                                            } else {
                                                return null
                                            }
                                        }) : (
                                        // <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4, p: 4, width: '100%' }}>
                                        //     <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px' }}>
                                        //         Items haven't been added yet!
                                        //     </Typography>
                                        // </Box>
                                        <Box className="product-info" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4, p: 4, width: '100%' }}>
                                            <Box className="product-item-block" sx={{ width: '100%', overflow: 'auto', mb: 5, px: 5, py: 8, borderRadius: 2 }}>
                                                <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '16px', justifyContent: 'center' }}>
                                                    Items haven't been added yet!
                                                </Typography>
                                            </Box>
                                        </Box>

                                    )}
                                </Box>

                                <Divider />
                                <Box className="price-detail-cart" sx={{ display: 'flex', gap: 2, mt: 4, pt: 2, justifyContent: 'space-between' }}>

                                    <Typography variant="h5" sx={{ mt: 2, fontWeight: 'bold' }}>
                                        Subtotal
                                    </Typography>

                                    <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                                        ${Number(total).toFixed(2)}
                                    </Typography>

                                </Box>

                                <Box className="full-width-btn" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>
                                    <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled={disableButtons || disabled}
                                        onClick={() => handleRemoveCartItem(null, null, 'all')}
                                    >
                                        Clear Cart
                                    </Button>
                                    <Button variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled={cartProducts.length < 1 || disabled}

                                        onClick={() => handleReviewSalesOrder()}
                                    >
                                        Review Case
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>


            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields}
                setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} />


            <AddItemModal open={openAddItem} handleOpen={handleClickOpenAddItem} handleClose={handleClickCloseAddItem} productDetails={productDetails} onItemAdded={handleItemAdded} isPriceLocked={getIsPriceLocked || isPriceLocked} />


            <EditItemModal open={openEditItem} handleOpen={handleClickOpenEditItem} handleClose={handleClickCloseEditItem} productDetails={productDetails} onItemUpdated={handleUpdateProduct} isPriceLocked={getIsPriceLocked || isPriceLocked} />

            <AddLapiLockItemModal open={openAddLapiLockItem} handleClose={handleClickCloseAddLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} />


            <EditLapiLockItemModal open={openEditLapiLockItem} handleClose={handleClickCloseEditLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} notHitApi={false} />


            <AddCapCodesModal open={openStepAdd} handleClose={handleClickCloseStepAdd} productDetails={productDetails} />
            <EditCapCodesModal open={openCapCode} handleClose={handleClickEditCloseCapCode} productDetails={productDetails} cartProducts={cartProducts} />

        </div >
    )
}

export default editCreateSalesOrder