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
    CircularProgress,
    Autocomplete
} from '@mui/material'
import ClearIcon from '@mui/icons-material/Clear'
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
import { logUserActivity } from 'src/@core/layouts/utils'
import NewAddFacility from '../myteam/components/myFacilities/NewAddFacility'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import AddCapCodesModalV2 from './components/AddCapCodesModalV2'
import EditCapCodesModalV2 from './components/EditCapCodesModalV2'
import AddItemSterileModal from './components/AddItemSterileModal'
import EditItemSterileModal from './components/EditItemSterileModal'
import AddPercufixItemModal from './components/AddPercufixItemModal'
import EditPercufixItemModal from './components/EditPercufixItemModal'
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions'

const CustomListbox = React.forwardRef(function CustomListbox(props, ref) {
    const {
        children,
        searchInput,
        setSearchInput,
        fetchFacilities,
        setPage,
        debounceRef,
        listboxRef,
        ...rest
    } = props;

    const searchInputRef = React.useRef(null);

    // Focus inner search after dropdown fully opens
    React.useEffect(() => {
        const timer = setTimeout(() => {
            searchInputRef.current?.focus();
        }, 100); // must be delayed

        return () => clearTimeout(timer);
    }, []);

    return (
        <ul
            {...rest}
            ref={(node) => {
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
                listboxRef.current = node;
            }}
        >
            <li
                onMouseDown={(e) => {
                    // prevent Autocomplete blur
                    e.preventDefault();
                }}
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 2,
                    background: '#fff',
                    padding: '8px',
                    borderBottom: '1px solid #eee'
                }}
            >
                <CustomTextField
                    fullWidth
                    size="small"
                    placeholder="Search facility..."
                    inputRef={searchInputRef}
                    value={searchInput}
                    onChange={(e) => {
                        const value = e.target.value;
                        setSearchInput(value);

                        if (debounceRef.current)
                            clearTimeout(debounceRef.current);

                        debounceRef.current = setTimeout(() => {
                            setPage(1);
                            fetchFacilities(value, 1);
                        }, 500);
                    }}
                />
            </li>

            {children}
        </ul>
    );
});

const createSalesOrder = () => {

    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const myFacilitiesObj = useMyFacilities()
    const [pageLoading, setPageLoading] = useState(false)
    const { removeFromCart } = useCart();
    // const { setLoading } = useSpinner()
    const permissions = useWidgetPermissions()

    const [clearLoading, setClearLoading] = useState(false);
    const [reviewLoading, setReviewLoading] = useState(false);
    const router = useRouter()

    useEffect(() => {
        const loadAll = async () => {
            // setLoading(true);
            setPageLoading(true)

            await Promise.allSettled([
                billFacility.fetchBillFacilities(),
                // billFacility.fetchSalesWithoutPo()
            ]);

            // setLoading(false);
            setPageLoading(false)
        };

        loadAll();
    }, []);


    const handleItemAdded = () => {
        // setSkipPageLoader(true);
        billFacility.fetchBillFacilities();

        // setTimeout(() => {
        //     setSkipPageLoader(false);
        // }, 300);
    }
    const [openAddItem, setOpenAddItem] = useState(false)
    const [openEditItem, setOpenEditItem] = useState(false)
    const [productLoading, setProductLoading] = useState(false);
    const widgetPermissions = permissions?.widgetPermissions || []

    const isSelectDivisionDropdownPermission = widgetPermissions?.some(
        item => item.widgetID === 34 && item.isActive === 1
    );

    const isSelectSalesRepDropdownPermission = widgetPermissions?.some(
        item => item.widgetID === 35 && item.isActive === 1
    );

    // useEffect(() => {
    //     const isModalOpen = openAddItem || openEditItem ||
    //         openAddFacilityModal;

    //     const isLoading =
    //         // || productsArray.loading
    //         billFacility.loading ||
    //         (myFacilitiesObj.loading)
    //         && !isModalOpen;
    //     setPageLoading(isLoading);

    //     // setLoading(isLoading);
    // }, [
    //     billFacility.loading,
    //     // productsArray.loading,
    //     myFacilitiesObj.loading,
    //     openAddItem,
    //     openEditItem
    // ]);
    useEffect(() => {
        const loadAll = async () => {
            setPageLoading(true);

            await Promise.allSettled([
                billFacility.fetchBillFacilities(),
            ]);

            setPageLoading(false);
        };

        loadAll();
    }, []);
    // const productsList = billFacility?.billFacilities?.product_list || []
    // const searchProductList = billFacility?.billFacilities?.product_list || []
    const customers = billFacility?.myFacilities?.searched_facilities || []
    // const salesRep = billFacility?.billFacilities?.sales_reps || []
    const divisions = billFacility?.billFacilities?.user_divisions || []
    const cartProducts = billFacility?.billFacilities?.products || []
    const productBestPrice = billFacility?.productBestPrice?.data || []
    const updatedCartItem = billFacility?.updatedCartItem || null
    const allograftProducts = billFacility?.billFacilities?.fb_allograft_products || []
    // const isPriceLocked = productBestPrice?.is_price_locked || 0
    const lapiLockProducts = billFacility?.billFacilities?.ll_products || []
    const sterileKitProducts = billFacility?.billFacilities?.sterile_skus || []
    const implantsProducts = useMemo(() => {
        const list = billFacility?.billFacilities?.implants || [];

        return [...list].sort((a, b) =>
            a.product_num.localeCompare(b.product_num)
        );
    }, [billFacility?.billFacilities?.implants]);
    const capCodeProducts = billFacility?.billFacilities?.cap_codes || []
    const allAddOns = billFacility?.billFacilities?.all_add_ons || []
    const submissionType = billFacility?.billFacilities?.submission_type || ''
    const selectedFacilityId = billFacility?.billFacilities?.facility || ''
    const isPriceLocked = productBestPrice?.is_price_locked || billFacility?.facilityPricingStatus?.is_price_locked
    const loggedInUserId = billFacility?.billFacilities?.logged_in_sysuser_id || null
    const selectedDivisionId = billFacility?.billFacilities?.division_id || ''
    const conditionalSku = billFacility?.billFacilities?.conditional_skus || []
    const percufixProducts = billFacility?.billFacilities?.percufix_products || []
    const percufixImplants = billFacility?.billFacilities?.percufix_implants || []
    const percufixAddOns = billFacility?.billFacilities?.percufix_add_ons || []

    // const isDivisionLocked = divisions?.length > 1;

    const {
        control: control,
        handleSubmit: onSubmit,
        setValue: setValue,
        reset: reset,
        getValues: getValues,
        formState: { errors },
        register,
        watch
    } = useForm({
        // resolver: yupResolver(userInviteSchema),
    });

    const selectedDivision = watch("division");
    const isDivisionLocked =
        divisions?.length > 1 && !selectedDivision;

    const isDivisionSelected =
        !!selectedDivision || !!selectedDivisionId;

    const searchProductList = useMemo(() => {
        const list = isDivisionSelected
            ? billFacility?.filteredProductsByDivision?.product_list
            : billFacility?.billFacilities?.product_list;

        const data = Array.isArray(list) ? [...list] : [];

        data.sort((a, b) => a.localeCompare(b));

        return data;
    }, [
        isDivisionSelected,
        billFacility?.filteredProductsByDivision,
        billFacility?.billFacilities
    ]);



    const salesRep = useMemo(() => {
        if (isDivisionSelected) {
            return billFacility?.filteredProductsByDivision?.sales_reps || [];
        }
        return billFacility?.billFacilities?.sales_reps || [];
    }, [isDivisionSelected, billFacility?.filteredProductsByDivision, billFacility?.billFacilities]);

    const myRole = billFacility?.billFacilities?.my_role_id || null

    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)
    const [filteredProducts, setFilteredProducts] = useState([])
    const [searchTerm, setSearchTerm] = useState('');
    const [facilitySearchTerm, setFacilitySearchTerm] = useState('');
    const [salesRepSearchTerm, setSalesRepSearchTerm] = useState('');
    const [divisionSearchTerm, setDivisionSearchTerm] = useState('');
    const [selectedCapCodeProducts, setSelectedCapCodeProducts] = useState([])
    const [productDetails, setProductDetails] = useState(null)
    const [disabled, setDisabled] = useState(false)
    const [hideFields, setHideFields] = useState(false)
    const [facilityRefreshState, setFacilityRefreshState] = useState(false)

    const [selectedFacility, setSelectedFacility] = useState("")
    const [selectedSalesRep, setSelectedSalesRep] = useState(null)
    const [selectedDivisionID, setSelectedDivisionID] = useState(null)
    const [changeDivisionId, setChangeDivisionId] = useState(false)
    const [loadingCustomers, setLoadingCustomers] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [myFacilities, setMyFacilities] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [loadingFacilities, setLoadingFacilities] = useState(false);
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const debounceRef = useRef(null);


    const defaultSalesRepSet = React.useRef(false);

    useEffect(() => {
        if (
            billFacility?.billFacilities?.sales_rep_field_visible_status === 1 &&
            salesRep?.length > 0
        ) {
            if (!defaultSalesRepSet.current) {
                const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
                const selectedRep = defaultRep;

                if (selectedRep) {
                    setValue('salesRep', selectedRep.id);
                    setSelectedSalesRep(selectedRep);
                    defaultSalesRepSet.current = true;
                }
            } else {
                const stillValid = salesRep.find(rep => rep?.id === selectedSalesRep?.id);
                if (!stillValid) {
                    const defaultRep = salesRep.find(rep => rep?.id === loggedInUserId);
                    const fallbackRep = defaultRep;
                    setValue('salesRep', fallbackRep?.id);
                    setSelectedSalesRep(fallbackRep);
                }
            }
        } else {
            setValue('salesRep', '');
            setSelectedSalesRep(null);
            defaultSalesRepSet.current = false;
        }
    }, [billFacility, salesRep, loggedInUserId, setValue, selectedSalesRep]);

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


    useEffect(() => {
        if (billFacility?.billFacilities?.sales_rep_field_visible_status === 1) {
            register('salesRep');
        }
    }, [billFacility, register]);


    // const updatedCartProducts = cartProducts
    //     .map((cartProduct, index) => {
    //         const matchedBestPrice = productBestPrice?.best_prices?.find(
    //             (priceItem) => priceItem.product_number === cartProduct.product_number
    //         );

    //         if (
    //             matchedBestPrice &&
    //             parseFloat(cartProduct.unit_price) !== parseFloat(matchedBestPrice.price)
    //         ) {
    //             const updatedUnitPrice = parseFloat(matchedBestPrice.price);
    //             const quantity = parseInt(cartProduct.qnt);
    //             const updatedTotalPrice = updatedUnitPrice * quantity;

    //             return {
    //                 ...cartProduct,
    //                 unit_price: updatedUnitPrice.toFixed(2),
    //                 total_price: updatedTotalPrice.toFixed(2),
    //                 _originalIndex: index,
    //             };
    //         }

    //         return { ...cartProduct, _originalIndex: index };
    //     })
    //     .sort((a, b) => {
    //         if (a.product_type === 'Normal' && a.item_type === 'Normal' &&
    //             !(b.product_type === 'Normal' && b.item_type === 'Normal')) {
    //             return -1;
    //         }
    //         if (b.product_type === 'Normal' && b.item_type === 'Normal' &&
    //             !(a.product_type === 'Normal' && a.item_type === 'Normal')) {
    //             return 1;
    //         }
    //         return b._originalIndex - a._originalIndex;
    //     })
    //     .map(({ _originalIndex, ...rest }) => rest);

    const updatedCartProducts = cartProducts
        .map((cartProduct, index) => {
            const matchedBestPrice = productBestPrice?.best_prices?.find(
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
                a.parentItemId === b.product_number ||
                b.parentItemId === a.product_number ||
                (a.parentItemId && a.parentItemId === b.parentItemId);

            if (isRelated) {
                return a._originalIndex - b._originalIndex;
            }

            if (
                a.product_type === 'Normal' &&
                a.item_type === 'Normal' &&
                !(b.product_type === 'Normal' && b.item_type === 'Normal')
            ) {
                return -1;
            }

            if (
                b.product_type === 'Normal' &&
                b.item_type === 'Normal' &&
                !(a.product_type === 'Normal' && a.item_type === 'Normal')
            ) {
                return 1;
            }

            return b._originalIndex - a._originalIndex;
        })
        .map(({ _originalIndex, ...rest }) => rest);


    useEffect(() => {
        if (cartProducts.length > 0) {
            setSearchTerm('');
        }
    }, [cartProducts]);

    const isFirstRender = useRef(true);
    const initialCartWasEmpty = useRef(true);
    const lastFacility = useRef(null);
    const lastCartProducts = useRef([]);
    const hasUserChangedFacility = useRef(false);
    const specialOptionSelectedRef = useRef(false);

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



    const handleCloseAddFacilityModal = () => {
        setopenAddFacilityModal(false)
        setHideFields(false)
    }


    const handleClickOpenEditItem = async (product) => {
        const prodNumber = String(product?.product_number);
        const isLapiLock = lapiLockProducts.map(String).includes(prodNumber);
        const isCapCode = capCodeProducts.map(String).includes(String(prodNumber));
        const isSterile = sterileKitProducts.map(String).includes(String(prodNumber));
        const isPercuFix = percufixProducts.map(String).includes(String(prodNumber));

        const selectedCustomer = customers.find(customer =>
            String(customer.number) === String(selectedFacility) ||
            String(customer.name) === String(selectedFacility) ||
            String(customer.fusion_facility_id) === String(selectedFacility)
        );
        let divisionIdToSend = selectedDivision;

        if (divisions?.length === 1) {
            divisionIdToSend = divisions[0]?.division_id;
        }
        if (isLapiLock) {
            handleClickOpenEditLapiLockItem();
            const parentItem = updatedCartProducts.filter(p => p.product_number === prodNumber
                && p.product_type === "Normal"
                && p.item_type === "Normal"
            );
            const childItems = updatedCartProducts.filter(p => p.product_type === "LapiLock"
                && ["Implant", "Add-ons"].includes(p.item_type)
            );
            setProductDetails([...parentItem, ...childItems]);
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
                    p.parentItemId === parentItem.product_number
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

            const parentItem = updatedCartProducts.filter(p => p.product_number === prodNumber
                && p.product_type === "Normal"
                && p.item_type === "Normal"
            );
            const childItems = updatedCartProducts.filter(p => p.product_type === "PercuFix"
                && ["Implant", "Add-ons"].includes(p.item_type)
            );
            setProductDetails([...parentItem, ...childItems]);
        }
        else {
            setOpenEditItem(true);
            setProductDetails(product);
        }

    };

    const handleClickCloseEditItem = () => {
        setOpenEditItem(false);
    };


    const handleClickOpenAddItem = () => setOpenAddItem(true)
    const handleClickCloseAddItem = () => {
        setOpenAddItem(false);
    };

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

    // const [openEditLapiLockItem, setOpenEditLapiLockItem] = useState(false)
    // const handleClickOpenEditLapiLockItem = () => setOpenEditLapiLockItem(true)
    // const handleClickCloseEditLapiLockItem = () => setOpenEditLapiLockItem(false)

    const [openStepAdd, setOpenStepAdd] = useState(false)
    const handleClickStepAdd = () => setOpenStepAdd(true)
    const handleClickCloseStepAdd = () => setOpenStepAdd(false)
    const [deletingItem, setDeletingItem] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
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

    const handleUpdateProduct = (updatedProduct) => {
        setProductDetails(updatedProduct);
    };

    const hasInitializedFacility = useRef(false);

    useEffect(() => {
        if (customers.length === 0) return;

        if (!hasUserChangedFacility.current && selectedFacilityId) {
            const matchedCustomer = customers.find(
                (customer) =>
                    String(customer.fusion_facility_id) === String(selectedFacilityId) ||
                    String(customer.name) === String(selectedFacilityId) ||
                    String(customer.number) === String(selectedFacilityId)
            );

            if (matchedCustomer) {
                setValue('facility', {
                    id: matchedCustomer.fusion_facility_id,
                    fullName: matchedCustomer.name,
                    location: matchedCustomer.location || '',
                });
                setSelectedFacility(matchedCustomer.fusion_facility_id);
                setSearchInput(matchedCustomer.name);
            } else {
                setValue('facility', '');
                setSelectedFacility('');
            }
        }
        //  else if (customers.length === 1) {
        //     const onlyCustomer = customers[0];
        //     setValue('facility', {
        //         id: onlyCustomer.fusion_facility_id,
        //         fullName: onlyCustomer.name,
        //         location: onlyCustomer.location || '',
        //     });
        //     setSelectedFacility(onlyCustomer.fusion_facility_id);
        //     setSearchInput(onlyCustomer.name);
        // }
    }, [customers, selectedFacilityId, setValue, setSelectedFacility]);

    const selectedFacilityDetails = customers.find(customer => String(customer.fusion_facility_id) === String(selectedFacility) || String(customer.name) === String(selectedFacility) || String(customer.number) === String(selectedFacility)) || null;

    useEffect(() => {
        if (customers.length > 0 && !getValues('customer')) {
            setValue('customer', customers[0])
        }
        if (salesRep.length > 0 && !getValues('salesRep')) {
            setValue('salesRep', salesRep[0])
        }
    }, [customers, getValues, setValue])

    const handleProductDetail = async (partNumber) => {
        if (productLoading) return;
        setProductLoading(true);
        try {
            const selectedCustomer = customers.find(
                (customer) => String(customer.fusion_facility_id) === String(selectedFacility) || String(customer.number) === String(selectedFacility) ||
                    String(customer.name) === String(selectedFacility)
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

            let res = null;
            let divisionIdToSend = selectedDivision;

            if (divisions?.length === 1) {
                divisionIdToSend = divisions[0]?.division_id;
            }

            // if (capCodeProducts.includes(partNumber)) {
            //     res = await productsArray.fetchCapCodeProductInformation(partNumber, selectedCustomer?.name, divisionIdToSend, selectedCustomer?.fusion_facility_id);

            if (sterileKitProducts.includes(partNumber)) {
                res = await productsArray.fetchSterileProductInformation(partNumber, selectedCustomer?.name, selectedCustomer?.fusion_facility_id);
            }
            else {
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
        } finally {
            setProductLoading(false);
        }
    };


    let isSelectedFacilityPriceLocked = parseInt(isPriceLocked) || 0

    const totalPrice = updatedCartProducts.reduce((sum, item) => {
        return sum + parseFloat(item.total_price || "0");
    }, 0);

    const totalDefaultPrice = updatedCartProducts.reduce((sum, item) => {
        return sum + parseFloat(item.default_unit_price || "0") * item.qnt;
    }, 0);




    const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
        if (deletingItem) return;

        setDeletingItem(partId);
        removeFromCart(partId, numOfItem);
        try {
            const res = await productsArray.removeCartItem(productNumber, null, numOfItem, 'invoice', '')
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                // billFacility.fetchBillFacilities()
                // removeFromCart(partId, numOfItem)
                // setTimeout(() => {
                await billFacility.fetchBillFacilities();
                // removeFromCart(partId, numOfItem);
                // }, 300);
            }
        } finally {
            setDeletingItem(null);
            // setTimeout(() => {
            //     setDeletingItem(null); // 👈 loader end AFTER UI update
            // }, 800);
        }
    }
    const handleClearCart = async () => {
        if (clearLoading) return;

        try {
            setClearLoading(true);

            await handleRemoveCartItem(null, null, 'all');

        } finally {
            setClearLoading(false);
        }
    };
    const handleRemoveLapiLockCartItem = async (productNumber) => {
        const res = await productsArray.removeLapiLockCartItem({
            productNumbers: productNumber,
            submissionType: submissionType,
        });
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchBillFacilities()
        }
    }

    const handleRemoveCapCodeCartItem = async (productNumbers) => {
        try {
            const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

            const partIdsToRemove = cartProducts
                .filter(item => numbersToRemove.includes(item.product_number))
                .map(item => parseInt(item.partId));

            const res = await productsArray.removeCapCodeCartItem({
                productNumbers: productNumbers,
                submissionType: submissionType,
            });
            if (res?.messageCode === 200 && res?.messageType === 'success') {
                await billFacility.fetchBillFacilities();
            }
        } finally {
            setDeletingItem(null);
        }
    }


    const handleRemoveSterileKitCartItem = async (productNumbers) => {
        const numbersToRemove = Array.isArray(productNumbers) ? productNumbers : [productNumbers];

        const res = await productsArray.removeSterileCartItem({
            productNumbers: productNumbers,
            submissionType: submissionType,
        });
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            billFacility.fetchBillFacilities()
        }
    }

    const handleReviewSalesOrder = async () => {
        if (reviewLoading) return;

        setReviewLoading(true);
        try {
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
            const selectedCustomer = customers.find(
                (customer) => String(customer.name) === String(selectedFacility) || String(customer.fusion_facility_id) === String(selectedFacility)
                    || String(customer.number) === String(selectedFacility)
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
                soNum: '',
                salesRepFieldVisibleStatus: billFacility?.billFacilities?.sales_rep_field_visible_status,
                soSalesRepId: selectedSalesRep?.id || '',
                soSalesRepUsername: selectedSalesRep?.username || '',
                items: cartProducts,
                divisionID: selectedDivision || 1,
                fusionFacilityId: selectedCustomer?.fusion_facility_id || '',
            })

            if (res?.messageCode === 200 && res?.messageType === 'success') {
                sessionStorage.setItem('billFacilityData', JSON.stringify(res?.data))
                setDisabled(true)
                // logUserActivity({
                //     url_name: 'TESTING REVIEW PAGE'
                // })
                localStorage.removeItem('addOnNone')
                router.push({
                    pathname: '/sales/billFacilityConfirm/',
                    query: { from: '/sales/bill-facility/' }
                })
            }
        } finally {
            setReviewLoading(false);
        }
    }

    const disableButtons = cartProducts.length < 1
    const [showDropdown, setShowDropdown] = useState(false);
    const selectedSalesRepId = getValues('salesRep');

    useEffect(() => {
        const fetchInitialMyFacilities = async () => {
            const res = await billFacility.fetchSearchMyFacilities(selectedSalesRepId || loggedInUserId, null);
            const searchedMyFacilities = res?.data?.searched_facilities || [];
            if (Array.isArray(searchedMyFacilities)) {
                const grouped = groupMyFacilitiesData(searchedMyFacilities);
                setMyFacilities(grouped);
            } else {
                console.warn("Unexpected response format:", res);
            }
        };
        if (selectedSalesRepId || loggedInUserId) {
            fetchInitialMyFacilities();
        }
    }, [selectedSalesRepId, loggedInUserId]);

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
                {pageLoading && (
                    <Box className="ModuleloaderV2" sx={{ marginTop: "20px" }} >
                        <CircularProgress />
                    </Box>
                )}
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} lg={4} >
                        <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
                            <CardContent>
                                {isSelectDivisionDropdownPermission &&
                                    <Box sx={{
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
                                                        sx={{ mb: 6 }}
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
                                                                    setValue('facility', '');
                                                                    setSelectedFacility('');
                                                                    setSearchTerm('')
                                                                    setFilteredProducts([])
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
                                                                        // ? { backgroundColor: "action.selected" }
                                                                        ? {}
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
                                }
                                <Box component='div' aria-disabled={isDivisionLocked} sx={{ pointerEvents: isDivisionLocked ? 'none' : 'auto', opacity: isDivisionLocked ? 0.4 : 1 }}>
                                    {isSelectSalesRepDropdownPermission &&
                                        <Box
                                            sx={{
                                                display:
                                                    billFacility?.billFacilities?.sales_rep_field_visible_status === 1
                                                        ? 'block'
                                                        : 'none'
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'flex-start',
                                                    flexWrap: 'wrap'
                                                }}
                                            >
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
                                                                    sx={index === highlightIndex ?
                                                                        // {backgroundColor: "action.selected"}
                                                                        {}
                                                                        : {}}
                                                                >
                                                                    {rep.name}
                                                                </MenuItem>
                                                            ))}
                                                        </CustomTextField>
                                                    );
                                                }}
                                            />
                                        </Box>
                                    }
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                        <Typography variant='h4' sx={{ m: '0 !important', pb: 1 }}>
                                            Select Facility
                                        </Typography>

                                    </Box>


                                    <Controller
                                        name="facility"
                                        control={control}
                                        render={({ field }) => {
                                            const listboxRef = useRef(null);
                                            const savedOptionIdRef = useRef(null);
                                            const savedOffsetRef = useRef(0);
                                            // const handleChange = (_, newValue = null) => {
                                            //     hasUserChangedFacility.current = true;

                                            //     if (
                                            //         newValue &&
                                            //         newValue.id &&
                                            //         newValue.isFusionFacility === false
                                            //     ) {
                                            //         specialOptionSelectedRef.current = true;
                                            //         field.onChange(newValue);
                                            //         setSearchInput(newValue.fullName);
                                            //         setSelectedFacility(newValue.id);

                                            //         handleOpenAddFacilityModal();
                                            //         setOpen(false);
                                            //         return;
                                            //     }

                                            //     specialOptionSelectedRef.current = false;

                                            //     field.onChange(newValue || null);

                                            //     if (newValue) {
                                            //         setSearchInput(newValue.fullName);
                                            //         setSelectedFacility(newValue.id);
                                            //     } else {
                                            //         setSearchInput('');
                                            //         setSelectedFacility(null);
                                            //     }
                                            // };

                                            const handleChange = (event, newValue = null, reason) => {
                                                if (reason !== "selectOption" && reason !== "clear") return;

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
                                            // useEffect(() => {
                                            //     if (field.value && !defaultFacilityRef.current) {
                                            //         defaultFacilityRef.current = field.value;
                                            //         setSelectedFacility(field.value.id);
                                            //         setSearchInput(field.value.fullName);
                                            //     }
                                            // }, [field.value]);

                                            return (
                                                <Autocomplete
                                                    autoSelect={false}
                                                    freeSolo
                                                    autoHighlight={false}
                                                    open={open}
                                                    autoComplete={false}
                                                    onOpen={() => {
                                                        setOpen(true);
                                                        setPage(1);
                                                        fetchFacilities(searchInput, 1);
                                                        // fetchFacilities('', 1);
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
                                                    // options={flatOptions}
                                                    options={selectedFacility ? [] : flatOptions}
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
                                                    inputValue={searchInput || ''}
                                                    // onChange={handleChange}
                                                    onChange={(event, newValue, reason) =>
                                                        handleChange(event, newValue, reason)
                                                    }
                                                    // onInputChange={(event, newInputValue, reason) => {
                                                    //     if (reason === "reset") {
                                                    //         if (field.value) {
                                                    //             setSearchInput(field.value.fullName);
                                                    //         }
                                                    //         return;
                                                    //     }

                                                    //     if (reason === "input") {
                                                    //         setSearchInput(newInputValue);

                                                    //         if (newInputValue === "") {
                                                    //             defaultFacilityRef.current = null;
                                                    //             setPage(1);
                                                    //             fetchFacilities("", 1);
                                                    //             return;
                                                    //         }

                                                    //         if (debounceRef.current) clearTimeout(debounceRef.current);

                                                    //         debounceRef.current = setTimeout(() => {
                                                    //             setPage(1);
                                                    //             fetchFacilities(newInputValue, 1);
                                                    //         }, 800);
                                                    //     }

                                                    //     if (reason === "clear") {
                                                    //         setSearchInput('');
                                                    //         setPage(1);
                                                    //         fetchFacilities('', 1);
                                                    //         defaultFacilityRef.current = null;
                                                    //     }
                                                    // }}
                                                    onInputChange={(event, newInputValue, reason) => {
                                                        if (reason !== "input" && reason !== "clear") return;

                                                        if (reason === "input") {
                                                            hasUserChangedFacility.current = true;
                                                            setSearchInput(newInputValue);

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
                                                        }
                                                    }}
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
                                                            onClick={(e) => {
                                                                const input = e.target.closest('input');
                                                                if (input) input.select();
                                                            }}
                                                            InputProps={{
                                                                ...params.InputProps,
                                                                endAdornment: (
                                                                    <>
                                                                        {loadingFacilities ? (
                                                                            <CircularProgress color="primary" size={20} sx={{ mr: 1 }} />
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
                                            onFocus={() => {
                                                setShowDropdown(true);

                                                if (searchTerm) {
                                                    const filtered = searchProductList.filter(item =>
                                                        item.toLowerCase().includes(searchTerm.toLowerCase())
                                                    );
                                                    setFilteredProducts(filtered);
                                                }
                                            }}
                                            // onBlur={() => {
                                            //     setTimeout(() => setShowDropdown(false), 150);
                                            // }}
                                            onClick={(e) => {
                                                const input = e.target.closest('input');
                                                if (input) input.select();
                                            }}
                                            className="fus-search-field"
                                            placeholder="Search by Part # or Description"
                                            variant="outlined"
                                            value={searchTerm}
                                            onChange={handleSearchChange}
                                            InputProps={{
                                                endAdornment: (
                                                    // <InputAdornment position="end">
                                                    //     <IconButton color="inherit">
                                                    //         <Icon icon="mdi:search" />
                                                    //     </IconButton>
                                                    // </InputAdornment>


                                                    <InputAdornment position="end" sx={{ gap: 0.5 }}>
                                                        {productLoading && (
                                                            <CircularProgress size={18} sx={{ mr: 1 }} />
                                                        )}
                                                        {searchTerm && (
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => {
                                                                    setSearchTerm('');
                                                                    setFilteredProducts([]);
                                                                    setShowDropdown(false);
                                                                }}
                                                                sx={{
                                                                    visibility: 'hidden',
                                                                    '.MuiInputBase-root:hover &': {
                                                                        visibility: 'visible',
                                                                    },
                                                                }}
                                                            >
                                                                <ClearIcon fontSize="small" />
                                                                {/* <Icon icon="mdi:close-circle" fontSize={18} /> */}
                                                            </IconButton>
                                                        )}

                                                        {/* 🔍 Search icon */}
                                                        <IconButton size="small">
                                                            <Icon icon="mdi:search" fontSize={20} />
                                                        </IconButton>

                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{
                                                mb: 6,
                                                '& .clear-btn': {
                                                    opacity: 0,
                                                    transition: '0.2s ease',
                                                },

                                                '&:hover .clear-btn': {
                                                    opacity: 1,
                                                }
                                            }}
                                        />
                                        {/* {filteredProducts.length > 0 && ( */}
                                        {showDropdown && filteredProducts.length > 0 && (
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
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            setSearchTerm(item);
                                                            setFilteredProducts([]);
                                                            setShowDropdown(false);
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
                                            console.log("MAP RUN", product.partId, editingItem);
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
                                                            <Box className='product-item-block' sx={{
                                                                width: '100%', overflow: 'auto', mb: 5, borderRadius: 2,
                                                                position: 'relative'
                                                            }}>
                                                                {/* {deletingItem === product.partId && (
                                                                    <Box
                                                                        sx={{
                                                                            position: 'absolute',
                                                                            top: 8,
                                                                            left: '50%',
                                                                            transform: 'translateX(-50%)',
                                                                            zIndex: 999,
                                                                            background: '#fff',
                                                                            borderRadius: '50%',
                                                                            p: 0.5,
                                                                            boxShadow: 2
                                                                        }}
                                                                    >
                                                                        <CircularProgress size={20} />
                                                                    </Box>
                                                                )} */}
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
                                                                    {console.log(editingItem, product?.partId, "cgfvbh")}
                                                                    <Box className="action"
                                                                        sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}
                                                                    >
                                                                        {deletingItem === product.partId ? (
                                                                            <CircularProgress size={22} />
                                                                        ) : (
                                                                            <>
                                                                                <IconButton
                                                                                    onClick={() => {
                                                                                        handleClickOpenEditItem(product);
                                                                                    }}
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
                                                                                                    p.parentItemId === parentItem.product_number
                                                                                                ) {
                                                                                                    productNumbersToRemove.push(p.product_number);
                                                                                                }
                                                                                            });
                                                                                            setDeletingItem(product.partId);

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
                                                                                    }} onClick={() => {
                                                                                        setDeletingItem(product.partId);
                                                                                        handleRemoveCartItem(product?.product_number, product?.partId, 'one')
                                                                                    }}>
                                                                                        <Icon icon="mdi:delete-outline"></Icon>
                                                                                    </IconButton>
                                                                                }
                                                                            </>)}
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
                                                // <Box key={product.product_number} className="product-item-block product-disable" sx={{ width: '100%', overflow: 'auto', mb: 5, borderRadius: 2 }}>
                                                //     <Box className="product-Item" sx={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: 4, p: 4 }}>
                                                //         <Box className="product-image-icon eye-off" sx={{ width: "15%", display: 'flex', justifyContent: 'flex-end' }}>
                                                //             <IconButton sx={{ marginRight: 1 }}>
                                                //                 <Icon className='eye-off' icon="mdi:eye-off-outline" fontSize={25} />
                                                //             </IconButton>
                                                //         </Box>
                                                //         <Box className="product-image-block" sx={{ width: "22%", display: 'flex', justifyContent: 'center' }}>
                                                //             <Box className="product-image" sx={{ width: "70px", height: "70px", borderRadius: 1, overflow: 'hidden' }}>
                                                //                 <img
                                                //                     src={
                                                //                         product?.image
                                                //                             ? product.image
                                                //                                 ? product.image
                                                //                                 : product.image
                                                //                             : '/images/products/image-placeholder-icon.png'
                                                //                     }
                                                //                     alt="Product"
                                                //                     width="100%"
                                                //                 />

                                                //             </Box>
                                                //         </Box>
                                                //         <Box className="product-content" sx={{ width: "35%", wordBreak: 'break-all' }}>
                                                //             <Typography variant='div' component="p" sx={{ color: '#fdb615' }}>{product?.product_name}</Typography>
                                                //             <Typography variant='div' component="p" sx={{ opacity: 0.4 }}>{product?.product_number}</Typography>
                                                //             <Typography variant='div' component="p" sx={{ opacity: 0.5 }}>{subText}</Typography>
                                                //         </Box>
                                                //     </Box>
                                                // </Box>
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
                                                                    {deletingItem === product.partId ? (
                                                                        <CircularProgress size={22} />
                                                                    ) : (
                                                                        <>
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
                                                                                    setDeletingItem(product.partId);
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
                                                                                }} onClick={() => {
                                                                                    setDeletingItem(product.partId); handleRemoveCartItem(product?.product_number, product?.partId, 'one')
                                                                                }}>
                                                                                    <Icon icon="mdi:delete-outline"></Icon>
                                                                                </IconButton>
                                                                            }
                                                                        </>)}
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
                                            else if (product.product_type === 'Normal' && percufixProducts.includes(product.product_number)) {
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
                                                                    {deletingItem === product.partId ? (
                                                                        <CircularProgress size={22} />
                                                                    ) : (
                                                                        <>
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
                                                                                    setDeletingItem(product.partId);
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
                                                                                }} onClick={() => {
                                                                                    setDeletingItem(product.partId); handleRemoveCartItem(product?.product_number, product?.partId, 'one')
                                                                                }}>
                                                                                    <Icon icon="mdi:delete-outline"></Icon>
                                                                                </IconButton>
                                                                            }
                                                                        </>)}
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
                                                    sterileKitProducts.includes(product.product_number)
                                                    ||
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
                                                                        {deletingItem === product.partId ? (
                                                                            <CircularProgress size={22} />
                                                                        ) : (
                                                                            <>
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
                                                                                            setDeletingItem(product.partId);
                                                                                            handleRemoveSterileKitCartItem(productNumbersToRemove);
                                                                                        }}
                                                                                        >
                                                                                            <Icon icon="mdi:delete-outline"></Icon>
                                                                                        </IconButton>

                                                                                    </>)
                                                                                }
                                                                            </>)}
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
                                                                <Box className="action" sx={{ width: "20%", display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                                    {deletingItem === product.partId ? (
                                                                        <CircularProgress size={22} />
                                                                    ) : (
                                                                        <>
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
                                                                            }} onClick={() => {
                                                                                setDeletingItem(product.partId); handleRemoveCartItem(product?.product_number, product?.partId, 'one')
                                                                            }}>
                                                                                <Icon icon="mdi:delete-outline"></Icon>
                                                                            </IconButton>
                                                                        </>)}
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
                                        ${Number(totalPrice).toFixed(2)}
                                    </Typography>

                                </Box>

                                <Box className="full-width-btn" sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'space-between' }}>
                                    {/* <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled={disableButtons || disabled || productLoading}
                                        onClick={() => handleRemoveCartItem(null, null, 'all')}
                                    >
                                        Clear Cart
                                    </Button> */}
                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        onClick={handleClearCart}
                                        disabled={disableButtons || disabled || clearLoading}
                                        startIcon={!clearLoading && <Icon icon="mdi:backspace-outline" />}
                                    >
                                        {clearLoading ? (
                                            <>
                                                <CircularProgress size={20} sx={{ color: "#fdb615", mr: 1 }} />
                                                Clearing...
                                            </>
                                        ) : (
                                            "Clear Cart"
                                        )}
                                    </Button>
                                    {/* <Button variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled={cartProducts.length < 1 || disabled || productLoading}

                                        onClick={() => handleReviewSalesOrder()}
                                    >
                                        {reviewLoading ? <> <CircularProgress size={20} sx={{ color: "#fff" }} /> Reviewing Case </> : 'Review Case'}
                                    </Button> */}
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        color="warning"
                                        disabled={cartProducts.length < 1 || disabled || productLoading || reviewLoading}
                                        onClick={handleReviewSalesOrder}
                                        startIcon={!reviewLoading && <Icon icon="mdi:eye-outline" />}
                                    >
                                        {reviewLoading ? (
                                            <>
                                                <CircularProgress size={20} sx={{ color: "#fff", mr: 1 }} />
                                                Reviewing Case
                                            </>
                                        ) : (
                                            "Review Case"
                                        )}
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>


            {openAddFacilityModal &&
                <NewAddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields}
                    setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} selectedFacilityDetails={selectedFacilityDetails} />
            }

            {openAddItem &&
                <AddItemModal open={openAddItem} handleOpen={handleClickOpenAddItem} handleClose={handleClickCloseAddItem} productDetails={productDetails} onItemAdded={handleItemAdded} allograftProducts={allograftProducts} isPriceLocked={isPriceLocked} myRole={myRole} />
            }

            {openEditItem &&
                <EditItemModal open={openEditItem} handleOpen={handleClickOpenEditItem} handleClose={handleClickCloseEditItem} productDetails={productDetails} onItemAdded={handleItemAdded} allograftProducts={allograftProducts} isPriceLocked={isPriceLocked} myRole={myRole} />
            }

            {openAddLapiLockItem &&
                <AddLapiLockItemModal open={openAddLapiLockItem} handleClose={handleClickCloseAddLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} soNum='' />
            }

            {openEditLapiLockItem &&
                <EditLapiLockItemModal open={openEditLapiLockItem} handleClose={handleClickCloseEditLapiLockItem} productDetails={productDetails} lapiLockProducts={lapiLockProducts} implantsProducts={implantsProducts} allAddOns={allAddOns} isPriceLocked={isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} notHitApi={false} soNum='' />
            }

            {
                openStepAdd &&
                // <AddCapCodesModal open={openStepAdd} handleClose={handleClickCloseStepAdd} productDetails={productDetails} soNum='' />
                <AddCapCodesModalV2 open={openStepAdd} handleClose={handleClickCloseStepAdd} productDetails={productDetails} soNum='' searchProductList={implantsProducts} selectedFacilityDetails={selectedFacilityDetails} cartProducts={cartProducts} />
            }
            {/* <EditCapCodesModal open={openCapCode} handleClose={handleClickEditCloseCapCode} productDetails={productDetails} cartProducts={selectedCapCodeProducts} searchProductList={searchProductList} /> */}
            {openCapCode &&
                <EditCapCodesModalV2 open={openCapCode} handleClose={handleClickEditCloseCapCode} productDetails={productDetails} cartProducts={selectedCapCodeProducts} searchProductList={implantsProducts} selectedFacilityDetails={selectedFacilityDetails} capcodeCartItems={cartProducts} />
            }

            {openSterileAddItem &&
                <AddItemSterileModal open={openSterileAddItem} handleOpen={handleClickOpenSterileAddItem} handleClose={handleClickCloseSterileAddItem} productDetails={productDetails} onItemAdded={handleItemAdded} isPriceLocked={isPriceLocked} myRole={myRole} lapiLockProducts={lapiLockProducts} percufixProducts={percufixProducts} cartProducts={cartProducts} submission={submissionType} capcodeProducts={capCodeProducts} />
            }

            {openSterileEditItem &&
                <EditItemSterileModal open={openSterileEditItem} handleOpen={handleClickOpenSterileEditItem} handleClose={handleClickCloseSterileEditItem} productDetails={productDetails} onItemAdded={handleItemAdded} isPriceLocked={isPriceLocked} myRole={myRole} conditionalSku={conditionalSku} lapiLockProducts={lapiLockProducts} percufixProducts={percufixProducts} cartProducts={cartProducts} submission={submissionType} capcodeProducts={capCodeProducts} />
            }

            {openPercufixAddItem &&
                <AddPercufixItemModal open={openPercufixAddItem} handleOpen={handleClickOpenPercufixAddItem} handleClose={handleClickClosePercufixAddItem} productDetails={productDetails} implantsProducts={percufixImplants} allAddOns={percufixAddOns} isPriceLocked={isPriceLocked} myRole={myRole} percufixProducts={percufixProducts} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} selectedFacility={selectedFacility} notHitApi={false} soNum='' />
            }

            {openPercufixEditItem &&
                <EditPercufixItemModal open={openPercufixEditItem} handleClose={handleClickClosePercufixEditItem} productDetails={productDetails} percufixProducts={percufixProducts} implantsProducts={percufixImplants} allAddOns={percufixAddOns} isPriceLocked={isPriceLocked} myRole={myRole} selectedFacility={selectedFacility} customers={customers} submission={submissionType} cartProducts={cartProducts} onItemUpdated={handleUpdateProduct} notHitApi={false} soNum='' />
            }
        </div>
    )
}

export default createSalesOrder