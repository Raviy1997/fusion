import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    MenuItem,
    ListSubheader,
    CircularProgress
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
import NewAddFacility from '../myteam/components/myFacilities/NewAddFacility'
import EditCapCodesModalV2 from './components/EditCapCodesModalV2'
import AddCapCodesModalV2 from './components/AddCapCodesModalV2'
import AddItemSterileModal from './components/AddItemSterileModal'
import EditItemSterileModal from './components/EditItemSterileModal'
import AddPercufixItemModal from './components/AddPercufixItemModal'
import EditPercufixItemModal from './components/EditPercufixItemModal'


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
    const [pageLoading, setPageLoading] = useState(false)

    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const { removeFromCart } = useCart();
    // const { setLoading } = useSpinner()

    const router = useRouter()

    const { so_num } = router.query

    useEffect(() => {
        billFacility.fetchBillFacilities()
        // billFacility.fetchSalesWithoutPo()
    }, [])


    const handleItemAdded = () => {
        // billFacility.fetchBillFacilities()
        billFacility.fetchEditItem(so_num)
    }

    useEffect(() => {
        if (so_num) {
            billFacility.fetchEditItem(so_num)
        }
    }, [so_num])



    useEffect(() => {
        const isLoading = billFacility.loading || productsArray.loading
        // setLoading(isLoading)
        setPageLoading(isLoading)
    }, [billFacility.loading, productsArray.loading])
    // }, [billFacility.loading, productsArray.loading, setLoading])



    // const productsList = billFacility?.editBillFacilities?.product_list || []
    // const searchProductList = billFacility?.editBillFacilities?.product_list || []
    const customers = billFacility?.myFacilities?.searched_facilities || []
    // const salesRep = billFacility?.editBillFacilities?.sales_reps || []
    const cartProductsArray = billFacility?.editBillFacilities?.products || []
    const productBestPrice = billFacility?.productBestPrice?.data?.best_prices || []
    const updatedCartItem = billFacility?.updatedCartItem || null
    const newlyCartProducts = billFacility?.billFacilities?.products || []

    const allograftProducts = billFacility?.editBillFacilities?.fb_allograft_products || []
    // const isPriceLocked = productBestPrice?.is_price_locked || 0
    const lapiLockProducts = billFacility?.editBillFacilities?.ll_products || []
    const sterileKitProducts = billFacility?.editBillFacilities?.sterile_skus || []
    const implantsProducts = useMemo(() => {
        const list = billFacility?.editBillFacilities?.implants || [];

        return [...list].sort((a, b) =>
            a.product_num.localeCompare(b.product_num)
        );
    }, [billFacility?.editBillFacilities?.implants]);
    const capCodeProducts = billFacility?.editBillFacilities?.cap_codes || []
    const allAddOns = billFacility?.editBillFacilities?.all_add_ons || []
    const submissionType = billFacility?.editBillFacilities?.submission_type || ''
    const getIsPriceLocked = billFacility?.editBillFacilities?.is_price_locked || 0
    const isPriceLocked = billFacility?.facilityPricingStatus?.is_price_locked || 0
    const myRole = billFacility?.editBillFacilities?.my_role_id || null

    let isSelectedFacilityPriceLocked = parseInt(isPriceLocked || getIsPriceLocked) || 0
    const selectedSalesRepId = billFacility?.editBillFacilities?.so_sales_rep_id || ""
    const selectedFacilityId = billFacility?.editBillFacilities?.facility || ""
    const soNum = billFacility?.editBillFacilities?.soNum || ''
    const divisions = billFacility?.editBillFacilities?.user_divisions || []

    const loggedInUserId = billFacility?.editBillFacilities?.logged_in_sysuser_id || null
    const selectedDivisionId = billFacility?.editBillFacilities?.division_id || ''
    const conditionalSku = billFacility?.editBillFacilities?.conditional_skus || []

    const percufixProducts = billFacility?.editBillFacilities?.percufix_products || []
    const percufixImplants = billFacility?.editBillFacilities?.percufix_implants || []
    const percufixAddOns = billFacility?.editBillFacilities?.percufix_add_ons || []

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
    const [divisionSearchTerm, setDivisionSearchTerm] = useState('');
    const [selectedCapCodeProducts, setSelectedCapCodeProducts] = useState([])

    const [selectedFacility, setSelectedFacility] = useState("")
    const [selectedSalesRep, setSelectedSalesRep] = useState(null)
    const [initialFacility, setInitialFacility] = useState(() => {
        return localStorage.getItem('selectedFacility') || ''
    })
    const [selectedDivisionID, setSelectedDivisionID] = useState(null)
    const [changeDivisionId, setChangeDivisionId] = useState(false)
    const [hasMore, setHasMore] = useState(true);
    const [myFacilities, setMyFacilities] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [loadingFacilities, setLoadingFacilities] = useState(false);
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const debounceRef = useRef(null);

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

    const selectedDivision = watch("division");
    const isDivisionLocked =
        divisions?.length > 1 && !selectedDivision;

    const isDivisionSelected =
        !!selectedDivision || !!selectedDivisionId;

    const searchProductList = useMemo(() => {
        const list = isDivisionSelected
            ? billFacility?.filteredProductsByDivision?.product_list
            : billFacility?.editBillFacilities?.product_list;

        const data = Array.isArray(list) ? [...list] : [];

        data.sort((a, b) => a.localeCompare(b));

        return data;
    }, [
        isDivisionSelected,
        billFacility?.filteredProductsByDivision,
        billFacility?.editBillFacilities
    ]);

    const salesRep = useMemo(() => {
        if (isDivisionSelected) {
            return billFacility?.filteredProductsByDivision?.sales_reps || [];
        }
        return billFacility?.billFacilities?.sales_reps || [];
    }, [isDivisionSelected, billFacility?.filteredProductsByDivision, billFacility?.billFacilities]);


    useEffect(() => {
        setCartProducts(cartProductsArray)
    }, [cartProductsArray])

    const handleUpdateProduct = (updatedProduct) => {
        setProductDetails(prev => ({ ...prev, ...updatedProduct }));
        setCartProducts(prevProducts => {
            const index = prevProducts.findIndex(
                p => p.product_number === updatedProduct.product_number
            );

            if (index === -1) {
                return [...prevProducts, updatedProduct];
            }

            return prevProducts.map(product =>
                product.product_number === updatedProduct.product_number
                    ? { ...product, ...updatedProduct }
                    : product
            );
        });

    };


    const [removedPartIds, setRemovedPartIds] = useState([]);


    const detailsMapRef = useRef({});

    // const updatedCartProducts = [
    //     ...(Array.isArray(newlyCartProducts) ? newlyCartProducts : []),

    //     ...cartProducts
    //         .map((cartProduct, index) => {
    //             const matchedBestPrice = productBestPrice?.find(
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
    //                     _originalIndex: index,
    //                 };
    //             }

    //             return { ...cartProduct, _originalIndex: index };
    //         })
    //         .sort((a, b) => {
    //             if (
    //                 a.product_type === "Normal" &&
    //                 a.item_type === "Normal" &&
    //                 !(b.product_type === "Normal" && b.item_type === "Normal")
    //             ) {
    //                 return -1;
    //             }
    //             if (
    //                 b.product_type === "Normal" &&
    //                 b.item_type === "Normal" &&
    //                 !(a.product_type === "Normal" && a.item_type === "Normal")
    //             ) {
    //                 return 1;
    //             }
    //             return b._originalIndex - a._originalIndex;
    //         })
    //         .map(({ _originalIndex, ...rest }) => rest),
    // ];

    const updatedCartProducts = [
        // ...(Array.isArray(newlyCartProducts) ? newlyCartProducts : []),

        ...cartProducts
            .map((cartProduct, index) => {
                const matchedBestPrice = productBestPrice?.find(
                    (priceItem) => priceItem.product_number === cartProduct.product_number
                );

                if (
                    matchedBestPrice &&
                    parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
                ) {
                    const updatedUnitPrice = parseFloat(matchedBestPrice.price);
                    const quantity = parseInt(cartProduct.qnt);
                    const updatedTotalPrice = updatedUnitPrice * quantity;

                    return {
                        ...cartProduct,
                        unit_price: updatedUnitPrice.toFixed(2),
                        total_price: updatedTotalPrice.toFixed(2),
                        _originalIndex: index,
                    };
                }

                return { ...cartProduct, _originalIndex: index };
            })
            .sort((a, b) => {

                const isRelated =
                    a.parent_item_number === b.product_number ||
                    b.parent_item_number === a.product_number ||
                    (a.parent_item_number && a.parent_item_number === b.parent_item_number);

                if (isRelated) {
                    return a._originalIndex - b._originalIndex;
                }

                if (
                    a.product_type === "Normal" &&
                    a.item_type === "Normal" &&
                    !(b.product_type === "Normal" && b.item_type === "Normal")
                ) {
                    return -1;
                }

                if (
                    b.product_type === "Normal" &&
                    b.item_type === "Normal" &&
                    !(a.product_type === "Normal" && a.item_type === "Normal")
                ) {
                    return 1;
                }

                return a._originalIndex - b._originalIndex;
            })
            .map(({ _originalIndex, ...rest }) => rest),
    ];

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
    const specialOptionSelectedRef = useRef(false);

    const activeFacility = selectedFacility || initialFacility;

    useEffect(() => {
        const activeFacility = selectedFacility;
        if (!activeFacility || customers.length === 0) return;

        const selectedCustomer = customers.find(customer =>
            String(customer.number) === String(activeFacility) ||
            String(customer.name) === String(activeFacility) ||
            String(customer.fusion_facility_id) === String(activeFacility)
        );

        if (!selectedCustomer) return;

        const facilityChanged = lastFacility.current !== selectedCustomer.name;

        if (!facilityChanged) return;

        const productNumbers = cartProducts.map(p => p.product_number).filter(Boolean);

        const payload = {
            customerName: selectedCustomer.name,
            productNumbers,
            fusionFacilityId: selectedCustomer.fusion_facility_id,
        };

        if (isFirstRender.current) {
            isFirstRender.current = false;

            if (cartProducts.length === 0) {
                billFacility.fetchFacilityPricingStatus(
                    selectedCustomer?.name,
                    selectedCustomer?.fusion_facility_id
                );
            }
        } else {
            if (hasUserChangedFacility.current && cartProducts.length > 0) {
                billFacility.fetchProductBestPrice(payload);
            }
        }

        lastFacility.current = selectedCustomer.name;
        hasUserChangedFacility.current = false;

    }, [selectedFacility]);

    const isInitialRender = useRef(true)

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
            (c) => c.number === watch('facility')
        )

        const productNumbers = cartProducts.map(product => product.product_number)

        const payload = {
            customerName: selectedCustomer?.name,
            productNumbers,
            fusionFacilityId: selectedCustomer.fusion_facility_id,
        }

        billFacility.fetchProductBestPrice(payload)

        hasUserChanged.current = false
    }, [watch('facility')])


    const handleCloseAddFacilityModal = () => {
        setopenAddFacilityModal(false)
        setHideFields(false)
    }

    const [openEditItem, setOpenEditItem] = useState(false)

    const handleClickOpenEditItem = async (product) => {
        const prodNumber = String(product?.product_number);
        const isLapiLock = lapiLockProducts.map(String).includes(prodNumber);
        const isCapCode = capCodeProducts.map(String).includes(String(prodNumber));
        const isSterile = sterileKitProducts.map(String).includes(String(prodNumber));
        const isPercuFix = percufixProducts.map(String).includes(String(prodNumber));

        const selectedCustomer = customers.find(customer =>
            String(customer?.number) === String(activeFacility) ||
            String(customer?.name) === String(activeFacility) ||
            String(customer?.fusion_facility_id) === String(activeFacility)
        );

        let divisionIdToSend = selectedDivision;

        if (divisions?.length === 1) {
            divisionIdToSend = divisions[0]?.division_id;
        }
        if (isLapiLock) {
            // const res = await productsArray.fetchProductInformation(product?.product_number, selectedCustomer?.Name);
            // if (res?.messageCode === 200 && res?.messageType === 'success') {
            handleClickOpenEditLapiLockItem();
            setProductDetails(updatedCartProducts)
            // }
        } else if (isCapCode) {
            // const res = await productsArray.fetchCapCodeProductInformation(prodNumber, selectedCustomer?.name, divisionIdToSend, selectedCustomer?.fusion_facility_id)
            // if (res?.messageCode === 200 && res?.messageType === 'success') {
            setProductDetails(product);
            handleClickEditOpenCapCode()
            // }

            const parentItem = updatedCartProducts.find(
                (p) =>
                    p.product_number === prodNumber &&
                    p.product_type === "Normal" &&
                    p.item_type === "Normal"
            );

            if (!parentItem) {
                setSelectedCapCodeProducts([]);
                return;
            }

            const childItems = updatedCartProducts.filter(
                (p) =>
                    p.product_type === "capcode" &&
                    p.item_type === "Implant" &&
                    p.parent_item_number === parentItem.product_number
            );

            setSelectedCapCodeProducts([parentItem, ...childItems]);
        } else if (isSterile) {
            handleClickOpenSterileEditItem()

            const parentProduct = product;

            const children = updatedCartProducts.filter(
                p => p.parentItemId === parentProduct.product_number
            );

            const sterileProductsOnly = [parentProduct, ...children];

            setProductDetails(sterileProductsOnly);
        } else if (isPercuFix) {
            handleClickOpenPercufixEditItem()
            const parentProduct = product;

            setProductDetails(updatedCartProducts);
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

    const [openSterileAddItem, setOpenSterileAddItem] = useState(false)
    const handleClickOpenSterileAddItem = () => setOpenSterileAddItem(true)
    const handleClickCloseSterileAddItem = () => setOpenSterileAddItem(false)

    const [openSterileEditItem, setOpenSterileEditItem] = useState(false)
    const handleClickOpenSterileEditItem = () => setOpenSterileEditItem(true)
    const handleClickCloseSterileEditItem = () => setOpenSterileEditItem(false)

    const [openAddLapiLockItem, setOpenAddLapiLockItem] = useState(false)
    const handleClickOpenAddLapiLockItem = () => setOpenAddLapiLockItem(true)
    const handleClickCloseAddLapiLockItem = () => setOpenAddLapiLockItem(false)

    const [openEditLapiLockItem, setOpenEditLapiLockItem] = useState(false)
    const handleClickOpenEditLapiLockItem = () => setOpenEditLapiLockItem(true)
    const handleClickCloseEditLapiLockItem = () => setOpenEditLapiLockItem(false)

    const [openPercufixAddItem, setOpenPercufixAddItem] = useState(false)
    const handleClickOpenPercufixAddItem = () => setOpenPercufixAddItem(true)
    const handleClickClosePercufixAddItem = () => setOpenPercufixAddItem(false)

    const [openPercufixEditItem, setOpenPercufixEditItem] = useState(false)
    const handleClickOpenPercufixEditItem = () => setOpenPercufixEditItem(true)
    const handleClickClosePercufixEditItem = () => setOpenPercufixEditItem(false)

    const [openStepAdd, setOpenStepAdd] = useState(false)
    const handleClickStepAdd = () => setOpenStepAdd(true)
    const handleClickCloseStepAdd = () => setOpenStepAdd(false)

    const [openCapCode, setOpenCapCode] = useState(false)
    const handleClickEditOpenCapCode = () => setOpenCapCode(true)
    const handleClickEditCloseCapCode = () => {
        setProductDetails(null)
        setOpenCapCode(false)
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

    const handleOpenAddFacilityModal = (hideFieldsFlag = false) => {
        setHideFields(hideFieldsFlag);
        setopenAddFacilityModal(true);
    };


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

        if (!userChangedSalesRep.current && selectedSalesRepId) {
            const selectedRepObj = salesRep.find(rep => rep.id === selectedSalesRepId);
            if (selectedRepObj) {
                setValue('salesRep', selectedRepObj.id);
                setSelectedSalesRep(selectedRepObj);
                return;
            }
        }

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


    useEffect(() => {
        if (selectedDivisionId) {
            try {
                billFacility.fetchProductsByDivision(selectedDivisionId, changeDivisionId);
            } catch (err) {
                console.error("Failed to fetch products:", err);
            }
            setValue('division', selectedDivisionId);
        } else {
            setValue('division', '');
        }
    }, [selectedDivisionId])

    const selectedFacilityDetails = customers.find(customer => String(customer.number) === String(selectedFacility) || String(customer.name) === String(selectedFacility) || String(customer.fusion_facility_id) === String(selectedFacility)) || null;

    const hasInitializedFacility = useRef(false);
    const hasUserChangeFacility = useRef(false);

    useEffect(() => {
        if (!hasInitializedFacility.current && initialFacility && customers.length > 0) {
            const activeFacility = selectedFacility || initialFacility || selectedFacilityId;

            if (!activeFacility) return;
            const matchedCustomer = customers.find(
                customer =>
                    String(customer.number) === String(activeFacility) ||
                    String(customer.name) === String(activeFacility) ||
                    String(customer.number) === String(selectedFacilityId)
            );

            if (matchedCustomer) {
                setValue('facility', {
                    id: matchedCustomer.number,
                    fullName: matchedCustomer.name,
                    location: matchedCustomer.location || '',
                });
                // setSelectedFacility(matchedCustomer.number);
                setSearchInput(matchedCustomer.name);
                hasInitializedFacility.current = true;
            }
        }
    }, [customers, setValue, initialFacility, selectedFacility, selectedFacilityId]);

    useEffect(() => {
        if (hasUserChangedFacility.current) return;

        if (!selectedFacilityId || !customers?.length) {
            setValue('facility', null);
            setSelectedFacility('');
            return;
        }

        const cusDetails = customers.find(
            customer => String(customer.number) === String(selectedFacilityId)
        );

        if (!cusDetails) {
            setValue('facility', null);
            return;
        }

        setValue('facility', {
            id: cusDetails.number,
            fullName: cusDetails.name,
            location: cusDetails.location || '',
        });

        setSelectedFacility(cusDetails.number);
        setSearchInput(cusDetails.name || '');

    }, [selectedFacilityId, customers, setValue]);




    const handleProductDetail = async (partNumber) => {
        // if (!selectedFacility) return;
        const selectedCustomer = customers.find(
            (customer) => String(customer.fusion_facility_id) === String(selectedFacility) || String(initialFacility) === String(customer.fusion_facility_id) || String(customer.number) === String(selectedFacility) || String(initialFacility) === String(customer.number)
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

        const isSterileKit = sterileKitProducts.includes(partNumber);
        const cartHasOnlySterileKit = cartProducts.some(
            product => !sterileKitProducts.includes(product.product_number)
        );

        const isPercufixProducts = percufixProducts.includes(partNumber);
        const cartHasOnlyPercufixProducts = cartProducts.some(
            product => !percufixProducts.includes(product.product_number)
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


        // if (isCapCode && cartHasItems && cartHasOnlyCapCode) {
        //     toast.custom((t) => (
        //         <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
        //             <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
        //             <Box className="warning-content">
        //                 <strong>Conflicting Items Detected</strong>
        //                 <br />
        //                 You cannot add a Cap Code item to your Case because it currently contains non-Cap Code items. Please clear your cart, add the Cap Code item first, and then proceed to add other parts.
        //             </Box>
        //         </Box>
        //     ), { duration: 3000 });
        //     return;
        // }

        if (isPercufixProducts && cartHasItems && cartHasOnlyPercufixProducts) {
            toast.custom((t) => (
                <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
                    <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
                    <Box className="warning-content">
                        <strong>Conflicting Items Detected</strong>
                        <br />
                        You cannot add a Percufix item to your Case because it currently contains non-Percufix items. Please clear your cart, add the Percufix item first, and then proceed to add other parts.
                    </Box>
                </Box>
            ), { duration: 3000 });
            return;
        }

        // if (isSterileKit && cartHasItems && cartHasOnlySterileKit) {
        //     toast.custom((t) => (
        //         <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
        //             <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
        //             <Box className="warning-content">
        //                 <strong>Conflicting Items Detected</strong>
        //                 <br />
        //                 You cannot add a Sterile Kit item to your Case because it currently contains non-Sterile Kit items. Please clear your cart, add the Sterile Kit item first, and then proceed to add other parts.
        //             </Box>
        //         </Box>
        //     ), { duration: 3000 });
        //     return;
        // }

        // if (isCapCode && cartHasItems && cartHasOnlyCapCode) {
        //     toast.custom((t) => (
        //         <Box className="conflicting-warning-message" sx={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 16 }}>
        //             <Icon className="warning-icon" icon="mdi:shield-alert-outline" width={40} height={40} color={'#E42728'} />
        //             <Box className="warning-content">
        //                 <strong>Conflicting Items Detected</strong>
        //                 <br />
        //                 You cannot add CapCode item to your Case because it currently contains non-CapCode items. Please clear your cart, add the CapCode item first, and then proceed to add other parts as needed. This sequence ensures capatibility and accuracy in processing your order.
        //             </Box>
        //         </Box>
        //     ), { duration: 3000 });
        //     return;
        // }

        let res = null;
        let divisionIdToSend = selectedDivision;

        if (divisions?.length === 1) {
            divisionIdToSend = divisions[0]?.division_id;
        }
        // if (capCodeProducts.includes(partNumber)) {
        //     res = await productsArray.fetchCapCodeProductInformation(partNumber, selectedCustomer?.name, divisionIdToSend, selectedCustomer?.fusion_facility_id)
        if (sterileKitProducts.includes(partNumber)) {
            res = await productsArray.fetchSterileProductInformation(partNumber, selectedCustomer?.name, selectedCustomer?.fusion_facility_id);
        } else {
            res = await productsArray.fetchProductInformation(partNumber, selectedCustomer?.name, selectedCustomer?.fusion_facility_id);
        }

        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const productNum = res?.data?.product?.num;

            if (lapiLockProducts.includes(productNum)) {
                handleClickOpenAddLapiLockItem();
            } else if (capCodeProducts.includes(partNumber)) {
                handleClickStepAdd()
            } else if (sterileKitProducts.includes(partNumber)) {
                handleClickOpenSterileAddItem()
            } else if (percufixProducts.includes(partNumber)) {
                handleClickOpenPercufixAddItem()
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
        // if (numOfItem === 'all') {
        //     const allPartIds = cartProducts.map(item => item.partId);
        //     await removeItem(allPartIds);
        // } else {
        //     await removeItem(partId);
        // }
        const res = await productsArray.removeCartItem(productNumber, partId, numOfItem, 'invoice', so_num)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchEditItem(so_num)
            removeFromCart(partId, numOfItem)
        }
    }

    const handleRemoveLapiLockCartItem = async (productNumbers) => {
        const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

        const partIdsToRemove = cartProducts
            .filter(item => numbersToRemove.includes(item.product_number))
            .map(item => parseInt(item.partId));

        // removeItem(partIdsToRemove);

        const res = await productsArray.removeLapiLockCartItem({
            productNumbers: productNumbers,
            submissionType: submissionType,
            soNum: so_num
        });
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchEditItem(so_num)
        }
    }

    const handleRemoveCapCodeCartItem = async (productNumbers) => {
        const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

        const partIdsToRemove = cartProducts
            .filter(item => numbersToRemove.includes(item.product_number))
            .map(item => parseInt(item.partId));

        // removeItem(partIdsToRemove);

        const res = await productsArray.removeCapCodeCartItem({
            productNumbers: productNumbers,
            submissionType: submissionType,
            soNum: so_num
        });
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchEditItem(so_num)
        }
    }

    const handleRemoveSterileKitCartItem = async (productNumbers) => {
        const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

        const res = await productsArray.removeSterileCartItem({
            productNumbers: productNumbers,
            submissionType: submissionType,
            soNum: so_num
        });
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchEditItem(so_num)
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
        if (billFacility?.billFacilities?.sales_rep_field_visible_status === 1 && !selectedSalesRep) {
            toast.error(
                <>
                    No Sales Rep Selected! <br />
                    Please select a sales representative.
                </>
            );
            return;
        }

        if (!selectedFacility) {
            toast.error(
                <>
                    No Facility Selected! <br />
                    Please select a facility.
                </>
            );
            return;
        }
        // const selectedCustomer = customers.find(
        //     (customer) => customer.Name === selectedFacility?.Name || customer.Number === selectedFacility?.Number
        // );

        const selectedCustomer = customers.find(
            (customer) => String(customer.name) === String(selectedFacility) || String(customer.fusion_facility_id) === String(selectedFacility) || String(customer.number) === String(selectedFacility)
        );

        if (!selectedCustomer?.is_fusion_facility) {
            setValue('facility', '');
            setSelectedFacility('');
            defaultFacilityRef.current = null;
            setSearchInput('');
            // toast.error(
            //     <>
            //         Facility Not Eligible! <br />
            //         The selected facility is not eligible for billing. Please select or create an eligible facility.
            //     </>
            // );
            return;
        }

        const res = await billFacility.billFacilityConfirm({
            submissionType: submissionType,
            customerNumber: selectedCustomer?.number || '',
            soNum: soNum,
            salesRepFieldVisibleStatus: billFacility?.editBillFacilities?.sales_rep_field_visible_status,
            soSalesRepId: selectedSalesRep?.id || '',
            soSalesRepUsername: selectedSalesRep?.username || '',
            items: updatedCartProducts,
            divisionID: selectedDivision || 1,
            fusionFacilityId: selectedCustomer?.fusion_facility_id || '',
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

    const disableButtons = cartProducts.length < 1

    const getSelectedSalesRepId = getValues('salesRep');

    useEffect(() => {
        const fetchInitialMyFacilities = async () => {
            const res = await billFacility.fetchSearchMyFacilities(getSelectedSalesRepId || loggedInUserId, null);
            const searchedMyFacilities = res?.data?.searched_facilities || [];
            if (Array.isArray(searchedMyFacilities)) {
                const grouped = groupMyFacilitiesData(searchedMyFacilities);
                setMyFacilities(grouped);
            } else {
                console.warn("Unexpected response format:", res);
            }
        };
        if (getSelectedSalesRepId || loggedInUserId) {
            fetchInitialMyFacilities();
        }
    }, [getSelectedSalesRepId, loggedInUserId]);

    const groupMyFacilitiesData = (data) => {
        const grouped = [];
        let currentGroup = null;

        data.forEach(item => {
            if (item.disabled) {
                currentGroup = {
                    group: item.name,
                    options: []
                };
                grouped.push(currentGroup);
            } else {
                if (!currentGroup && !data.some(d => d.disabled)) {
                    grouped.push({
                        group: null,
                        options: []
                    });
                    currentGroup = grouped[grouped.length - 1];
                }

                currentGroup.options.push({
                    id: item?.fusion_facility_id,
                    fullName: item?.name,
                    location: item?.location || '',
                    isFusionFacility: item?.is_fusion_facility,
                    number: item?.number
                });
            }
        });

        return grouped;
    };
    const [open, setOpen] = useState(false);
    const defaultFacilityRef = useRef(null);

    useEffect(() => {
        if (!facilityRefreshState) return;

        const fetchFacilities = async () => {
            try {
                await billFacility.fetchSearchMyFacilities(
                    selectedSalesRepId || loggedInUserId,
                    searchInput
                );
            } finally {
                setFacilityRefreshState(false);
            }
        };

        fetchFacilities();

    }, [
        facilityRefreshState,
        selectedSalesRepId,
        searchInput,
        billFacility,
        loggedInUserId
    ]);

    return (
        <div>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Case <small>New case to bill facility</small>
                </Typography>
            </Box>


            <Box className="create-order-data" sx={{ position: 'relative' }}>
                {pageLoading && !(
                    openAddItem ||
                    openEditItem ||
                    openAddLapiLockItem ||
                    openEditLapiLockItem ||
                    openSterileAddItem ||
                    openSterileEditItem ||
                    openCapCode
                ) && (
                        <Box className="ModuleloaderV2" sx={{ marginTop: "20px" }}>
                            <CircularProgress />
                        </Box>
                    )}
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} lg={4} >
                        <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
                            <CardContent>
                                <Box
                                    className="division_selection_box"
                                    sx={{
                                        display:
                                            divisions?.length > 1
                                                ? 'block'
                                                : 'none'
                                    }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            flexWrap: 'wrap'
                                        }}
                                    >
                                        <Typography variant='h4' sx={{ pb: 1 }}>
                                            Select Division
                                        </Typography>
                                    </Box>

                                    <Controller
                                        name="division"
                                        control={control}
                                        render={({ field }) => {
                                            const sortedDivisions = React.useMemo(
                                                () =>
                                                    [...divisions].sort((a, b) =>
                                                        a.division_name.localeCompare(b.division_name)
                                                    ),
                                                [divisions]
                                            );

                                            const filteredDivisions = React.useMemo(
                                                () =>
                                                    sortedDivisions.filter((d) =>
                                                        d.division_name
                                                            .toLowerCase()
                                                            .includes(divisionSearchTerm.toLowerCase())
                                                    ),
                                                [sortedDivisions, divisionSearchTerm]
                                            );

                                            const menuItemRefs = React.useRef([]);
                                            const [highlightIndex, setHighlightIndex] = React.useState(-1);
                                            const [menuOpen, setMenuOpen] = React.useState(false);

                                            const chooseItem = (division) => {
                                                if (!division) return;
                                                field.onChange(division.division_id);
                                                setSelectedDivisionID(division);
                                                setDivisionSearchTerm("");
                                                setMenuOpen(false);
                                                setHighlightIndex(-1);
                                            };

                                            React.useEffect(() => {
                                                if (
                                                    highlightIndex >= 0 &&
                                                    menuItemRefs.current[highlightIndex]
                                                ) {
                                                    menuItemRefs.current[highlightIndex].scrollIntoView({
                                                        block: "nearest",
                                                    });
                                                }
                                            }, [highlightIndex, filteredDivisions]);

                                            React.useEffect(() => {
                                                setHighlightIndex(
                                                    filteredDivisions.length > 0 ? 0 : -1
                                                );
                                            }, [filteredDivisions.length]);

                                            const handleSearchKeyDown = (e) => {
                                                e.stopPropagation();
                                                const max = filteredDivisions.length - 1;

                                                if (e.key === "ArrowDown") {
                                                    e.preventDefault();
                                                    setMenuOpen(true);
                                                    setHighlightIndex((prev) =>
                                                        prev < max ? prev + 1 : max
                                                    );
                                                } else if (e.key === "ArrowUp") {
                                                    e.preventDefault();
                                                    setHighlightIndex((prev) =>
                                                        prev > 0 ? prev - 1 : 0
                                                    );
                                                } else if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    if (
                                                        highlightIndex >= 0 &&
                                                        filteredDivisions[highlightIndex]
                                                    ) {
                                                        chooseItem(filteredDivisions[highlightIndex]);
                                                    }
                                                } else if (e.key === "Escape") {
                                                    e.preventDefault();
                                                    setMenuOpen(false);
                                                }
                                            };

                                            const handleInputChange = (e) => {
                                                e.stopPropagation();
                                                setDivisionSearchTerm(e.target.value);
                                                setMenuOpen(true);
                                            };

                                            const handleSelectOpen = () => {
                                                setMenuOpen(true);
                                                setTimeout(() => {
                                                    const input = document.querySelector(
                                                        "#division-search-input"
                                                    );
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
                                                                    id="division-search-input"
                                                                    placeholder="Search division..."
                                                                    size="small"
                                                                    fullWidth
                                                                    value={divisionSearchTerm}
                                                                    onChange={handleInputChange}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    onKeyDown={handleSearchKeyDown}
                                                                    inputProps={{ autoComplete: "off" }}
                                                                    inputRef={(input) => {
                                                                        if (input)
                                                                            setTimeout(() => input.focus(), 0);
                                                                    }}
                                                                />
                                                            </ListSubheader>
                                                        ),
                                                    },
                                                    disableAutoFocusItem: true,
                                                    onClose: handleSelectClose,
                                                }),
                                                [divisionSearchTerm, filteredDivisions.length]
                                            );

                                            return (
                                                <CustomTextField
                                                    select
                                                    fullWidth
                                                    label=""
                                                    SelectProps={{
                                                        displayEmpty: true,
                                                        renderValue: (selected) => {
                                                            if (!selected) return "-- Select Division --";
                                                            const match = divisions.find(
                                                                (d) => d.division_id === selected
                                                            );
                                                            return (
                                                                match?.division_name ||
                                                                "-- Select Division --"
                                                            );
                                                        },
                                                        MenuProps: menuProps,
                                                        open: menuOpen,
                                                        onOpen: handleSelectOpen,
                                                        onClose: handleSelectClose,
                                                    }}
                                                    sx={{
                                                        mb: 6,
                                                        pointerEvents: selectedDivisionId ? 'none' : 'auto',
                                                    }}
                                                    disabled={selectedDivisionId}

                                                    value={field.value || ""}
                                                    onChange={async (e) => {
                                                        const val = e.target.value;
                                                        const selectedObj = divisions.find(
                                                            (d) => d.division_id === val
                                                        );
                                                        field.onChange(val);
                                                        setSelectedDivisionID(selectedObj);
                                                        setDivisionSearchTerm("");
                                                        setMenuOpen(false);
                                                        setChangeDivisionId(true)

                                                        try {
                                                            const res = await billFacility.fetchProductsByDivision(val, true);
                                                            if (res?.messageCode === 200 && res?.messageType === 'success') {
                                                                billFacility.fetchBillFacilities()
                                                            }
                                                        } catch (err) {
                                                            console.error("Failed to fetch products:", err);
                                                        }
                                                    }}
                                                >
                                                    {filteredDivisions.map((rep, index) => (
                                                        <MenuItem
                                                            key={rep.division_id}
                                                            value={rep.division_id}
                                                            ref={(el) => (menuItemRefs.current[index] = el)}
                                                            selected={index === highlightIndex}
                                                            onMouseEnter={() =>
                                                                setHighlightIndex(index)
                                                            }
                                                            onClick={() => chooseItem(rep)}
                                                            sx={
                                                                index === highlightIndex
                                                                    ? { backgroundColor: "action.selected" }
                                                                    : {}
                                                            }
                                                        >
                                                            {rep.division_name}
                                                        </MenuItem>
                                                    ))}
                                                </CustomTextField>
                                            );
                                        }}
                                    />
                                </Box>

                                <Box component='div' aria-disabled={isDivisionLocked} sx={{ pointerEvents: isDivisionLocked ? 'none' : 'auto', opacity: isDivisionLocked ? 0.4 : 1 }}>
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

                                                const menuItemRefs = React.useRef([]);
                                                const [highlightIndex, setHighlightIndex] = React.useState(-1);
                                                const [menuOpen, setMenuOpen] = React.useState(false);

                                                const chooseItem = (rep) => {
                                                    if (!rep) return;
                                                    field.onChange(rep.id);
                                                    userChangedSalesRep.current = true;
                                                    setSelectedSalesRep(rep);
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
                                                    e.stopPropagation();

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


                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                        <Typography variant='h4' sx={{ m: '0 !important', pb: 1 }}>
                                            Select Facility
                                        </Typography>
                                        {/* <Typography variant="body2" sx={{ color: '#717273', fontStyle: 'italic' }}>
                                            If you can't find a facility by name, try searching by its address.
                                        </Typography> */}
                                        {/* <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleOpenAddFacilityModal(true)}>
                                            <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                                <Icon icon="mdi:plus-circle-outline"></Icon>
                                            </IconButton>
                                            <Typography variant='div' sx={{ mb: 0 }} >Add Facility</Typography>
                                        </Box> */}
                                    </Box>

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

                                            React.useEffect(() => {
                                                if (menuJustOpened.current) return;
                                                if (highlightIndex >= 0 && menuItemRefs.current[highlightIndex]) {
                                                    menuItemRefs.current[highlightIndex].scrollIntoView({ block: "nearest" });
                                                }
                                            }, [highlightIndex, filteredCustomers]);

                                            React.useEffect(() => {
                                                if (menuOpen && !menuJustOpened.current) {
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
                                            const menuInputRef = React.useRef(null);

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
                                                                    inputRef={(input) => (menuInputRef.current = input)}

                                                                />
                                                            </ListSubheader>
                                                        ),
                                                    },
                                                    disableAutoFocusItem: true,
                                                    onClose: handleSelectClose,
                                                    onEntering: () => {
                                                        setTimeout(() => {
                                                            menuInputRef.current?.focus();
                                                        }, 0);
                                                    },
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
                                    /> */}

                                    <Controller
                                        name="facility"
                                        control={control}
                                        render={({ field }) => {
                                            const listboxRef = useRef(null);
                                            const savedOptionIdRef = useRef(null);
                                            const savedOffsetRef = useRef(0);
                                            const handleChange = (_, newValue = null) => {
                                                hasUserChangedFacility.current = true;

                                                if (
                                                    newValue &&
                                                    newValue.id &&
                                                    newValue.isFusionFacility === false
                                                ) {
                                                    specialOptionSelectedRef.current = true;
                                                    field.onChange(newValue);
                                                    setSearchInput(newValue.fullName);
                                                    setSelectedFacility(newValue.id);

                                                    handleOpenAddFacilityModal();
                                                    setOpen(false);
                                                    return;
                                                }

                                                specialOptionSelectedRef.current = false;

                                                field.onChange(newValue || null);

                                                if (newValue) {
                                                    setSearchInput(newValue.fullName);
                                                    setSelectedFacility(newValue.id);
                                                } else {
                                                    setSearchInput('');
                                                    setSelectedFacility(null);
                                                }
                                            };


                                            const [facilityError, setFacilityError] = useState(null);
                                            const fetchFacilities = async (query, pageNum = 1) => {
                                                if (pageNum > 1) setLoadingMore(true);
                                                else setLoadingFacilities(true);

                                                let errorMessage = null;

                                                try {
                                                    const res = await billFacility.fetchSearchMyFacilities(
                                                        selectedSalesRepId || loggedInUserId,
                                                        query,
                                                        pageNum
                                                    );

                                                    if (res?.messageType === "error") {
                                                        errorMessage = res?.message || "Failed to load facilities";
                                                        setFacilityError(errorMessage);
                                                        setMyFacilities([]);
                                                    } else {
                                                        setFacilityError(null);
                                                        setMyFacilities(prev => {
                                                            if (pageNum === 1) {
                                                                return groupMyFacilitiesData(res?.data?.searched_facilities || []);
                                                            } else {
                                                                const updated = [...prev];
                                                                const newGrouped = groupMyFacilitiesData(res?.data?.searched_facilities || []);

                                                                newGrouped.forEach(group => {
                                                                    const existing = updated.find(g => g.group === group.group);
                                                                    if (existing) {
                                                                        existing.options = [...existing.options, ...group.options];
                                                                    } else {
                                                                        updated.push(group);
                                                                    }
                                                                });

                                                                return updated;
                                                            }
                                                        });
                                                        setHasMore(res?.data?.hasMore ?? false);
                                                        tryRestoreWithRetries();
                                                    }
                                                } finally {
                                                    if (errorMessage) {
                                                        setFacilityError(errorMessage);
                                                    }
                                                    setLoadingFacilities(false);
                                                    setLoadingMore(false);
                                                }
                                            };

                                            const getLastVisibleOptionElement = (container) => {
                                                if (!container) return null;
                                                const optionEls = Array.from(container.querySelectorAll('li[data-option-id]'));
                                                if (!optionEls.length) return null;

                                                const containerRect = container.getBoundingClientRect();
                                                let lastVisible = null;
                                                for (const el of optionEls) {
                                                    const r = el.getBoundingClientRect();
                                                    if (r.top < containerRect.bottom) lastVisible = el;
                                                    else break;
                                                }
                                                return lastVisible;
                                            };

                                            const restoreSavedOptionPosition = () => {
                                                const container = listboxRef.current || document.querySelector('ul[data-acuity-autocomplete="true"]');
                                                if (!container || !savedOptionIdRef.current) return false;

                                                const target = container.querySelector(`li[data-option-id="${savedOptionIdRef.current}"]`);
                                                if (!target) return false;

                                                const desiredScrollTop = Math.max(0, target.offsetTop - (savedOffsetRef.current || 0));
                                                container.scrollTop = desiredScrollTop;
                                                return true;
                                            };


                                            const tryRestoreWithRetries = () => {
                                                let attempts = 0;
                                                const maxAttempts = 12;
                                                const interval = setInterval(() => {
                                                    const ok = restoreSavedOptionPosition();
                                                    if (ok || attempts >= maxAttempts) {
                                                        clearInterval(interval);
                                                        savedOptionIdRef.current = null;
                                                        savedOffsetRef.current = 0;
                                                    }
                                                    attempts++;
                                                }, 50);
                                            };
                                            const flatOptions = (myFacilities || []).flatMap(group =>
                                                (group.options || []).map(option => ({
                                                    ...option,
                                                    group: group.group
                                                }))
                                            );

                                            const value = field.value || null;
                                            useEffect(() => {
                                                if (field.value && !defaultFacilityRef.current) {
                                                    defaultFacilityRef.current = field.value;
                                                    setSelectedFacility(field.value.id);
                                                    setSearchInput(field.value.fullName);
                                                }
                                            }, [field.value]);

                                            return (
                                                <CustomAutocomplete
                                                    open={open}
                                                    // onOpen={() => {
                                                    //     setOpen(true);

                                                    //     if (!searchInput && myFacilities.length === 0) {
                                                    //         fetchFacilities(selectedSalesRepId, "", 1);
                                                    //     }
                                                    // }}
                                                    onOpen={() => {
                                                        setOpen(true);
                                                        setPage(1);
                                                        fetchFacilities('', 1);
                                                    }}
                                                    onClose={(event, reason) => {
                                                        if (reason === "toggleInput") return;

                                                        if (specialOptionSelectedRef.current) {
                                                            setOpen(false);
                                                            return;
                                                        }

                                                        if (field.value) {
                                                            setSearchInput(field.value.fullName);
                                                        } else if (defaultFacilityRef.current) {
                                                            field.onChange(defaultFacilityRef.current);
                                                            setSearchInput(defaultFacilityRef.current.fullName);
                                                            setSelectedFacility(
                                                                defaultFacilityRef.current.id
                                                            );
                                                        }

                                                        setOpen(false);
                                                    }}
                                                    multiple={false}
                                                    options={flatOptions}
                                                    filterOptions={(options) => options}
                                                    groupBy={(option) => option.group || null}
                                                    getOptionLabel={(option) =>
                                                        typeof option === "string"
                                                            ? option
                                                            : option.fullName || ""
                                                    }
                                                    filterSelectedOptions={false}
                                                    sx={{ width: '100%', mb: 4 }}
                                                    value={value}
                                                    inputValue={searchInput}
                                                    onChange={handleChange}
                                                    onInputChange={(event, newInputValue, reason) => {
                                                        if (reason === "reset") {
                                                            if (field.value) {
                                                                setSearchInput(field.value.fullName);
                                                            }
                                                            return;
                                                        }

                                                        if (reason === "input") {
                                                            setSearchInput(newInputValue);

                                                            if (newInputValue === "") {
                                                                defaultFacilityRef.current = null;
                                                                setPage(1);
                                                                fetchFacilities("", 1);
                                                                return;
                                                            }

                                                            if (debounceRef.current) clearTimeout(debounceRef.current);

                                                            debounceRef.current = setTimeout(() => {
                                                                setPage(1);
                                                                fetchFacilities(newInputValue, 1);
                                                            }, 800);
                                                        }

                                                        if (reason === "clear") {
                                                            setSearchInput('');
                                                            setPage(1);
                                                            fetchFacilities('', 1);
                                                            defaultFacilityRef.current = null;
                                                        }
                                                    }}
                                                    // noOptionsText={
                                                    //     loadingFacilities
                                                    //         ? 'Loading Facilities...'
                                                    //         : !hasMore && myFacilities.length === 0
                                                    //             ? 'No recent facilities'
                                                    //             : 'Type to search'
                                                    // }
                                                    noOptionsText={
                                                        loadingFacilities
                                                            ? 'Loading Facilities...'
                                                            : facilityError
                                                                ? facilityError
                                                                : !hasMore && myFacilities.length === 0
                                                                    ? 'No recent facilities'
                                                                    : 'Type to search'
                                                    }
                                                    isOptionEqualToValue={(option, value) => {
                                                        if (!option || !value) return false;

                                                        return String(option.id) === String(value.id);
                                                    }}
                                                    renderInput={(params) => (
                                                        <CustomTextField
                                                            {...params}
                                                            label=""
                                                            error={!!errors.facility}
                                                            helperText={errors.facility?.message}
                                                            placeholder='Search by name or address'
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                endAdornment: (
                                                                    <>
                                                                        {loadingFacilities ? (
                                                                            <CircularProgress color="inherit" size={20} sx={{ mr: 1 }} />
                                                                        ) : null}
                                                                        {params.InputProps.endAdornment}
                                                                    </>
                                                                ),
                                                            }}
                                                        />
                                                    )}
                                                    renderOption={(props, option) => (
                                                        <li {...props} key={option.id} data-option-id={option.fullName}>
                                                            <Box>
                                                                <Typography variant="subtitle2" fontWeight="bold">
                                                                    {option.fullName}
                                                                </Typography>
                                                                <Typography variant="body2">
                                                                    {option.location}
                                                                </Typography>
                                                            </Box>
                                                        </li>
                                                    )}
                                                    ListboxProps={{
                                                        ref: listboxRef,
                                                        'data-acuity-autocomplete': 'true',
                                                        onScroll: async (event) => {
                                                            const listboxNode = event.currentTarget;

                                                            const reachedBottom =
                                                                listboxNode.scrollTop + listboxNode.clientHeight >=
                                                                listboxNode.scrollHeight - 5;

                                                            if (reachedBottom && hasMore && !loadingMore) {
                                                                const lastVisible = getLastVisibleOptionElement(listboxNode);
                                                                if (lastVisible && lastVisible.dataset && lastVisible.dataset.optionId) {
                                                                    savedOptionIdRef.current = lastVisible.dataset.optionId;
                                                                    savedOffsetRef.current = lastVisible.offsetTop - listboxNode.scrollTop;
                                                                } else {
                                                                    savedOptionIdRef.current = null;
                                                                    savedOffsetRef.current = 0;
                                                                }

                                                                const nextPage = page + 1;
                                                                setPage(nextPage);

                                                                await fetchFacilities(searchInput, nextPage);

                                                                tryRestoreWithRetries();
                                                            }
                                                        }
                                                    }}
                                                    renderGroup={(params) => (
                                                        <React.Fragment key={params.key}>
                                                            <Typography component="li">
                                                                <Box sx={{ fontWeight: 'bold', px: 2, py: 1 }}>
                                                                    {params.group}
                                                                </Box>
                                                            </Typography>
                                                            {params.children}
                                                            {loadingMore && (
                                                                <Typography component="li">
                                                                    <Box sx={{ px: 2, py: 1, fontStyle: 'italic', color: 'gray' }}>
                                                                        Loading more results...
                                                                    </Box>
                                                                </Typography>
                                                            )}
                                                        </React.Fragment>
                                                    )}
                                                />

                                            );
                                        }
                                        }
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

                                            const relatedPercuFixSubProducts = updatedCartProducts.filter(sub => {
                                                return (
                                                    sub.product_type === 'PercuFix'
                                                );

                                            });

                                            const llProductNumbers = updatedCartProducts
                                                .filter(p => p.product_type === 'LapiLock')
                                                .map(p => p.product_number);


                                            const isParent =
                                                product.product_type === 'Normal' &&
                                                product.item_type === 'Normal' &&
                                                capCodeProducts.includes(product.product_number);

                                            const children =
                                                isParent
                                                    ? updatedCartProducts.filter(
                                                        child =>
                                                            child.product_type === 'capcode' &&
                                                            child.item_type === 'Implant' &&
                                                            child.parentItemId === product.product_number
                                                    )
                                                    : [];


                                            if (isParent) {
                                                return (
                                                    <React.Fragment key={product.product_number}>
                                                        <Box className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                            <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                <Box className="product-Item"
                                                                    sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}
                                                                >
                                                                    <Box className='product-icon-block eye-off' sx={{ width: "15%", display: 'flex' }}>
                                                                        <IconButton sx={{ marginRight: 1 }}>
                                                                            <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                        </IconButton>
                                                                    </Box>

                                                                    <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                        <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                            <img src={
                                                                                product?.image
                                                                                    ? product?.image
                                                                                    : '/images/products/image-placeholder-icon.png'
                                                                            } alt="Product" width="100%" />
                                                                        </Box>
                                                                    </Box>

                                                                    <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                        <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>
                                                                            {product?.product_name}
                                                                        </Typography>

                                                                        <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>
                                                                            {product?.product_number}
                                                                        </Typography>

                                                                        <Box className="priceQuantity"
                                                                            sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}
                                                                        >
                                                                            <Typography variant='div'>
                                                                                QTY : <b>{product?.qnt}</b>
                                                                            </Typography>

                                                                            <Typography variant='div'>
                                                                                Price:
                                                                                <b>${Number(product.total_price).toFixed(2)}</b>
                                                                            </Typography>
                                                                        </Box>
                                                                    </Box>

                                                                    <Box className="action"
                                                                        sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}
                                                                    >
                                                                        <IconButton
                                                                            onClick={() => handleClickOpenEditItem(product)}
                                                                            sx={{
                                                                                background: '#FF8510',
                                                                                color: '#fff',
                                                                                '&:hover': {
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
                                                                                onClick={() => {
                                                                                    const parentNumber = product.product_number;

                                                                                    const parentItem = updatedCartProducts.find(
                                                                                        (p) =>
                                                                                            p.product_type === 'Normal' &&
                                                                                            p.item_type === 'Normal' &&
                                                                                            p.product_number === parentNumber
                                                                                    );

                                                                                    if (!parentItem) return;

                                                                                    const productNumbersToRemove = [];

                                                                                    productNumbersToRemove.push(parentItem.product_number);
                                                                                    updatedCartProducts.forEach((p) => {
                                                                                        if (
                                                                                            p.product_type === "capcode" &&
                                                                                            p.item_type === "Implant" &&
                                                                                            p.parent_item_number === parentItem.product_number
                                                                                        ) {
                                                                                            productNumbersToRemove.push(p.product_number);
                                                                                        }
                                                                                    });
                                                                                    handleRemoveCapCodeCartItem(productNumbersToRemove);
                                                                                }}
                                                                            >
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
                                                        </Box>

                                                        {/* ---------- CHILDREN RENDER ---------- */}
                                                        {children.length > 0 &&
                                                            children.map(child => (
                                                                <Box
                                                                    key={child.product_number}
                                                                    className="product-item-block product-disable"
                                                                    sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}
                                                                >
                                                                    <Box className="product-Item"
                                                                        sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}
                                                                    >
                                                                        <Box className="product-image-icon eye-off"
                                                                            sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}
                                                                        >
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                            </IconButton>
                                                                        </Box>

                                                                        <Box className="product-image-block"
                                                                            sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}
                                                                        >
                                                                            <Box className="product-image"
                                                                                sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}
                                                                            >
                                                                                <img
                                                                                    src={
                                                                                        child?.image
                                                                                            ? child?.image
                                                                                            : '/images/products/image-placeholder-icon.png'
                                                                                    }
                                                                                    alt="Product"
                                                                                    width="100%"
                                                                                />
                                                                            </Box>
                                                                        </Box>

                                                                        <Box className="product-content"
                                                                            sx={{ width: "35%", wordBreak: 'break-all' }}
                                                                        >
                                                                            <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>
                                                                                {child?.product_name}
                                                                            </Typography>

                                                                            <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>
                                                                                {child?.product_number}
                                                                            </Typography>

                                                                            <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>
                                                                                {submissionType === 'capcode' &&
                                                                                    'Only description/QTY will appear on invoice to facility'}
                                                                            </Typography>
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                            ))
                                                        }
                                                    </React.Fragment>
                                                );
                                            } else if (
                                                product.product_type === 'capcode' &&
                                                product.item_type === 'Implant'
                                            ) {
                                                const subText =
                                                    submissionType === 'capcode' && 'Only description/QTY will appear on invoice to facility'

                                                return null
                                                // return (
                                                //     <Box key={product.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                //         <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                //             <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                //                 <IconButton sx={{ marginRight: 1 }}>
                                                //                     <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                //                 </IconButton>
                                                //             </Box>
                                                //             <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                //                 <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                //                     <img
                                                //                         src={
                                                //                             product?.image
                                                //                                 ? product.image
                                                //                                     ? product.image
                                                //                                     : product.image
                                                //                                 : '/images/products/image-placeholder-icon.png'
                                                //                         }
                                                //                         alt="Product"
                                                //                         width="100%"
                                                //                     />

                                                //                 </Box>
                                                //             </Box>
                                                //             <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                //                 <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}</Typography>
                                                //                 <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                //                 <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                //             </Box>
                                                //         </Box>
                                                //     </Box>
                                                // );
                                            }
                                            else if (product.product_type === 'Normal' && lapiLockProducts.includes(product.product_number)) {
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
                                                                                ? product?.image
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
                                                                            const isLapiLockProduct = lapiLockProducts.includes(product.product_number);

                                                                            let productNumbersToRemove = [];

                                                                            if (isLapiLockProduct) {
                                                                                productNumbersToRemove.push(product.product_number);

                                                                                const relatedImplants = updatedCartProducts
                                                                                    .filter(p => p.item_type === 'Implant' || p.item_type === 'Add-ons')
                                                                                    .map(p => p.product_number);

                                                                                productNumbersToRemove = [...productNumbersToRemove, ...relatedImplants];
                                                                            } else {
                                                                                productNumbersToRemove.push(product.product_number);
                                                                            }
                                                                            const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            handleRemoveLapiLockCartItem(productNumbersToRemove);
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
                                                                                                ? sub.image
                                                                                                    ? sub.image
                                                                                                    : sub.image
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
                                                                                        src={sub?.image ? sub.image : '/images/products/image-placeholder-icon.png'}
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
                                            } else if (product.product_type === 'Normal' && percufixProducts.includes(product.product_number)) {
                                                return (
                                                    <Box key={index} className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                        <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                            <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}>
                                                                <Box className={`product-icon-block ${submissionType !== 'Normal' ? 'eye-off' : ''}`} sx={{ width: "15%", display: 'flex' }}>
                                                                    {
                                                                        submissionType === 'PIO' ? (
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
                                                                                    <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                        )
                                                                    }
                                                                </Box>
                                                                <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                    <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                        <img src={
                                                                            product?.image
                                                                                ? product?.image
                                                                                : '/images/products/image-placeholder-icon.png'
                                                                        } alt="Product" width="100%" />
                                                                    </Box>
                                                                </Box>

                                                                <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                    <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}  </Typography>
                                                                    <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                                    <Box className="priceQuantity" sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}>
                                                                        {submissionType === 'PIO' ? (<Typography variant='div' component="p" sx={{ opacity: 0.5 }}>Will not appear on invoice to facility</Typography>) :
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
                                                                    <IconButton onClick={() => handleClickOpenEditItem(product)} sx={{
                                                                        background: '#FF8510', color: '#fff', '&:hover': {
                                                                            boxShadow: '0px 4px 18px 0px rgb(255 133 16)',
                                                                            background: '#FF8510'
                                                                        },
                                                                    }}>
                                                                        <Icon icon="mdi:square-edit-outline"></Icon>
                                                                    </IconButton>

                                                                    {submissionType === 'PIO' || submissionType === 'PBCO' || submissionType === 'PBCD' || submissionType === 'PBCI' ? (
                                                                        <IconButton sx={{
                                                                            background: '#E42728', color: '#fff',
                                                                            '&:hover': {
                                                                                boxShadow: '0px 4px 18px 0px rgb(228 39 40)',
                                                                                background: '#E42728'
                                                                            }
                                                                        }} onClick={() => {
                                                                            const isPercuFixProduct = percufixProducts.includes(product.product_number);

                                                                            let productNumbersToRemove = [];

                                                                            if (isPercuFixProduct) {
                                                                                productNumbersToRemove.push(product.product_number);

                                                                                const relatedImplants = updatedCartProducts
                                                                                    .filter(p => p.item_type === 'Implant' || p.item_type === 'Add-ons')
                                                                                    .map(p => p.product_number);

                                                                                productNumbersToRemove = [...productNumbersToRemove, ...relatedImplants];
                                                                            } else {
                                                                                productNumbersToRemove.push(product.product_number);
                                                                            }
                                                                            const allProductNumbers = updatedCartProducts.map(p => p.product_number);
                                                                            handleRemoveLapiLockCartItem(productNumbersToRemove);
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




                                                        {relatedPercuFixSubProducts.map(sub => {
                                                            const isSimpleRender =
                                                                (submissionType === 'PBCO' || submissionType === 'PBCD') &&
                                                                sub.product_type === 'PercuFix';
                                                            if (isSimpleRender) {
                                                                const subText =
                                                                    submissionType === 'PBCD'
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
                                                                                                ? sub.image
                                                                                                    ? sub.image
                                                                                                    : sub.image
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
                                                                (submissionType === 'PBCI' || submissionType === 'PIO') &&
                                                                sub.product_type === 'PercuFix') {
                                                                const quantity = Number(sub?.qnt || 0);
                                                                const totalPrice = Number(sub?.total_price || 0);
                                                                const defaultUnitPrice = Number(sub?.default_unit_price || 0);
                                                                const totalDefaultPrice = defaultUnitPrice * quantity;
                                                                const showStrike =
                                                                    isSelectedFacilityPriceLocked === 1 &&
                                                                    Math.round(totalPrice * 100) / 100 !== Math.round(totalDefaultPrice * 100) / 100;

                                                                return (
                                                                    <Box key={sub.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                        <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', gap: 4, p: 4 }}>
                                                                            <Box className="product-image-icon" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end' }}>
                                                                                <IconButton sx={{ marginRight: 1 }}>
                                                                                    <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                                </IconButton>
                                                                            </Box>
                                                                            <Box className="product-image-block" sx={{ width: "30%", display: 'flex', justifyContent: 'center' }}>
                                                                                <Box className="product-image" sx={{ width: "100px", height: "100px" }}>
                                                                                    <img
                                                                                        src={sub?.image ? sub.image : '/images/products/image-placeholder-icon.png'}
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
                                            }
                                            else if (
                                                product.product_type === 'Normal' &&
                                                (
                                                    sterileKitProducts.includes(product.product_number) ||
                                                    (product.parentItemId && sterileKitProducts.includes(product.parentItemId))
                                                )
                                            ) {
                                                const isParent = product.is_parent_item === true;
                                                if (!isParent) return null;

                                                const children = updatedCartProducts
                                                    .filter(child =>
                                                        child.parentItemId === product.product_number &&
                                                        child.is_included_on_facility_invoice === false
                                                    )
                                                    .sort((a, b) => {
                                                        if (a.is_conditional_sku && !b.is_conditional_sku) return 1;
                                                        if (!a.is_conditional_sku && b.is_conditional_sku) return -1;
                                                        return 0;
                                                    });

                                                const conditionalPromoted = updatedCartProducts.filter(child =>
                                                    child.parentItemId === product.product_number &&
                                                    child.is_included_on_facility_invoice === true
                                                );

                                                const showActions = true;


                                                return (
                                                    <React.Fragment key={product.product_number}>
                                                        <Box className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                            <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                <Box className="product-Item"
                                                                    sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}
                                                                >
                                                                    <Box className='product-icon-block eye-off' sx={{ width: "15%", display: 'flex' }}>
                                                                        <IconButton sx={{ marginRight: 1 }}>
                                                                            <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                        </IconButton>
                                                                    </Box>

                                                                    <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                        <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                            <img src={
                                                                                product?.image
                                                                                    ? product?.image
                                                                                    : '/images/products/image-placeholder-icon.png'
                                                                            } alt="Product" width="100%" />
                                                                        </Box>
                                                                    </Box>

                                                                    <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                        <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>
                                                                            {product?.product_name}
                                                                        </Typography>

                                                                        <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>
                                                                            {product?.product_number}
                                                                        </Typography>

                                                                        <Box className="priceQuantity"
                                                                            sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}
                                                                        >
                                                                            <Typography variant='div'>
                                                                                QTY : <b>{product?.qnt}</b>
                                                                            </Typography>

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
                                                                        </Box>
                                                                    </Box>

                                                                    <Box className="action"
                                                                        sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}
                                                                    >
                                                                        {showActions && (
                                                                            <>
                                                                                <IconButton
                                                                                    onClick={() => handleClickOpenEditItem(product)}
                                                                                    sx={{
                                                                                        background: '#FF8510',
                                                                                        color: '#fff',
                                                                                        '&:hover': {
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
                                                                                }} onClick={() => {
                                                                                    let productNumbersToRemove = [];

                                                                                    const isParent = !product.parentItemId;
                                                                                    const isChild = !!product.parentItemId;

                                                                                    if (isParent) {
                                                                                        const children = updatedCartProducts
                                                                                            .filter(p => p.parentItemId === product.product_number)
                                                                                            .map(p => p.product_number);

                                                                                        productNumbersToRemove = [product.product_number, ...children];
                                                                                    }

                                                                                    if (isChild) {
                                                                                        const parent = updatedCartProducts.find(
                                                                                            p => p.product_number === product.parentItemId
                                                                                        );

                                                                                        productNumbersToRemove = [
                                                                                            product.product_number,
                                                                                            ...(parent ? [parent.product_number] : [])
                                                                                        ];
                                                                                    }


                                                                                    handleRemoveSterileKitCartItem(productNumbersToRemove)
                                                                                }}>
                                                                                    <Icon icon="mdi:delete-outline"></Icon>
                                                                                </IconButton>
                                                                            </>
                                                                        )}
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                        </Box>

                                                        {/* ---------- CHILDREN RENDER ---------- */}
                                                        {children.length > 0 &&
                                                            children.map(child => (
                                                                <Box
                                                                    key={child.product_number}
                                                                    className="product-item-block product-disable"
                                                                    sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}
                                                                >
                                                                    <Box className="product-Item"
                                                                        sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}
                                                                    >
                                                                        <Box className="product-image-icon eye-off"
                                                                            sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}
                                                                        >
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                                            </IconButton>
                                                                        </Box>

                                                                        <Box className="product-image-block"
                                                                            sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}
                                                                        >
                                                                            <Box className="product-image"
                                                                                sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}
                                                                            >
                                                                                <img
                                                                                    src={
                                                                                        child?.image
                                                                                            ? child?.image
                                                                                            : '/images/products/image-placeholder-icon.png'
                                                                                    }
                                                                                    alt="Product"
                                                                                    width="100%"
                                                                                />
                                                                            </Box>
                                                                        </Box>

                                                                        <Box className="product-content"
                                                                            sx={{ width: "35%", wordBreak: 'break-all' }}
                                                                        >
                                                                            <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>
                                                                                {child?.product_name}
                                                                            </Typography>

                                                                            <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>
                                                                                {child?.product_number}
                                                                            </Typography>

                                                                            <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>
                                                                                {'Will not appear on invoice to facility'}
                                                                            </Typography>
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                            ))
                                                        }
                                                        {conditionalPromoted.map(child => (
                                                            <Box className='product-info' sx={{ width: '100%', overflow: 'auto', p: 4 }}>
                                                                <Box className='product-item-block' sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                                    <Box className="product-Item"
                                                                        sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4, width: '100%' }}
                                                                    >
                                                                        <Box className='product-icon-block eye-off' sx={{ width: "15%", display: 'flex' }}>
                                                                            <IconButton sx={{ marginRight: 1 }}>
                                                                                <Icon icon="mdi:eye-outline" fontSize={25} />
                                                                            </IconButton>
                                                                        </Box>

                                                                        <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                                            <Box className="product-image" sx={{ width: "100px", height: "100px", borderRadius: 1, overflow: 'hidden' }}>
                                                                                <img src={
                                                                                    child?.image
                                                                                        ? child?.image
                                                                                        : '/images/products/image-placeholder-icon.png'
                                                                                } alt="Product" width="100%" />
                                                                            </Box>
                                                                        </Box>

                                                                        <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                                            <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>
                                                                                {child?.product_name}
                                                                            </Typography>

                                                                            <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>
                                                                                {child?.product_number}
                                                                            </Typography>

                                                                            <Box className="priceQuantity"
                                                                                sx={{ display: 'flex', alignItems: 'center', gap: 5, mt: 3, opacity: 0.5 }}
                                                                            >
                                                                                <Typography variant='div'>
                                                                                    QTY : <b>{child?.qnt}</b>
                                                                                </Typography>

                                                                                <Typography variant='div'>
                                                                                    Price: {
                                                                                        isSelectedFacilityPriceLocked == 1 &&
                                                                                            child?.default_unit_price !== undefined &&
                                                                                            Number(child?.default_unit_price || 0) * Number(child?.qnt || 0) !== Number(child?.total_price || 0)
                                                                                            ? (
                                                                                                <>
                                                                                                    <s>
                                                                                                        ${(
                                                                                                            Number(child?.default_unit_price || 0) *
                                                                                                            Number(child?.qnt || 0)
                                                                                                        ).toFixed(2)}
                                                                                                    </s>{' '}
                                                                                                    <b>${Number(child?.total_price || 0).toFixed(2)}</b>
                                                                                                </>
                                                                                            )
                                                                                            : (

                                                                                                <>
                                                                                                    {showStrikePrice ? (
                                                                                                        <>
                                                                                                            <s>${Number(child?.default_unit_price).toFixed(2)}</s>{' '}
                                                                                                            <b>${Number(child?.total_price).toFixed(2)}</b>
                                                                                                        </>
                                                                                                    ) : (
                                                                                                        <b>${Number(child?.total_price).toFixed(2)}</b>
                                                                                                    )}
                                                                                                </>
                                                                                            )
                                                                                    }
                                                                                </Typography>
                                                                            </Box>
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                        ))}
                                                    </React.Fragment>
                                                )
                                            }
                                            else if (product.product_type === 'Normal') {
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
                                                                                ? product?.image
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
                                    <Button sx={{ marginTop: '10px !important' }} variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled={disableButtons || disabled}
                                        onClick={() => handleRemoveCartItem(null, null, 'all')}
                                    >
                                        Clear Cart
                                    </Button>
                                    <Button sx={{ marginTop: '10px !important' }} variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled={cartProducts.length < 1 || disabled}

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


            {/* <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields}
                setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} />
                 */}
            <NewAddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields}
                setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} selectedFacilityDetails={selectedFacilityDetails} />

            <AddItemModal open={openAddItem} handleOpen={handleClickOpenAddItem} handleClose={handleClickCloseAddItem} productDetails={productDetails} onItemAdded={handleItemAdded} isPriceLocked={getIsPriceLocked || isPriceLocked} />


            <EditItemModal open={openEditItem} handleOpen={handleClickOpenEditItem} handleClose={handleClickCloseEditItem} productDetails={productDetails} onItemUpdated={handleUpdateProduct} isPriceLocked={getIsPriceLocked || isPriceLocked} />

            <AddLapiLockItemModal open={openAddLapiLockItem} handleClose={handleClickCloseAddLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} soNum={soNum} />

            <EditLapiLockItemModal open={openEditLapiLockItem} handleClose={handleClickCloseEditLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} notHitApi={false} soNum={soNum} />

            {
                openStepAdd &&
                // <AddCapCodesModal open={openStepAdd} handleClose={handleClickCloseStepAdd} productDetails={productDetails} soNum={soNum} />
                <AddCapCodesModalV2 open={openStepAdd} handleClose={handleClickCloseStepAdd} productDetails={productDetails} soNum={soNum} searchProductList={implantsProducts} />
            }
            {/* <EditCapCodesModal open={openCapCode} handleClose={handleClickEditCloseCapCode} productDetails={productDetails} cartProducts={selectedCapCodeProducts} soNum={soNum} /> */}
            <EditCapCodesModalV2 open={openCapCode} handleClose={handleClickEditCloseCapCode} productDetails={productDetails} cartProducts={selectedCapCodeProducts} soNum={soNum} searchProductList={implantsProducts} />

            <AddItemSterileModal open={openSterileAddItem} handleOpen={handleClickOpenSterileAddItem} handleClose={handleClickCloseSterileAddItem} productDetails={productDetails} onItemAdded={handleUpdateProduct} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} />

            {openSterileEditItem &&
                <EditItemSterileModal open={openSterileEditItem} handleOpen={handleClickOpenSterileEditItem} handleClose={handleClickCloseSterileEditItem} productDetails={productDetails} onItemAdded={handleItemAdded} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} conditionalSku={conditionalSku} />
            }


            {openPercufixAddItem &&
                <AddPercufixItemModal open={openPercufixAddItem} handleOpen={handleClickOpenPercufixAddItem} handleClose={handleClickClosePercufixAddItem} productDetails={productDetails} implantsProducts={percufixImplants} allAddOns={percufixAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} percufixProducts={percufixProducts} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} selectedFacility={selectedFacility} notHitApi={false} soNum='' />
            }

            {openPercufixEditItem &&
                <EditPercufixItemModal open={openPercufixEditItem} handleClose={handleClickClosePercufixEditItem} productDetails={productDetails} percufixProducts={percufixProducts} implantsProducts={percufixImplants} allAddOns={percufixAddOns} isPriceLocked={getIsPriceLocked || isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} notHitApi={false} soNum={soNum} />
            }

        </div>
    )
}

export default editCreateSalesOrder