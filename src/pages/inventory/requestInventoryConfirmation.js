import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Box, Button, Card, Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, IconButton, InputAdornment, Switch, Typography, Divider, Tooltip, TextareaAutosize, FormControlLabel, FormGroup, Checkbox,
    ListItemIcon,
    Menu,
    MenuItem,
    ListItemText,
    Autocomplete,
    CircularProgress
} from '@mui/material'
import Head from 'next/head'
import CustomTextField from 'src/@core/components/mui/text-field'
import { Icon } from '@iconify/react'
import { styled } from '@mui/material/styles'
import { DataGrid } from '@mui/x-data-grid'
import { rows } from 'src/@fake-db/table/static-data'
import QuickSearchToolbar from 'src/views/table/data-grid/QuickSearchToolbar'
import { featuredProducts } from 'src/hooks/settings/featuredProducts'
import { useCart } from 'src/context/CartContext'
import { useinventory } from 'src/hooks/orders/inventoryOrders/inventoryOrders'
import { useRouter } from 'next/router'
import { CustomFooter } from 'src/@core/layouts/utils'
import { Controller, useForm, useWatch } from 'react-hook-form'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { useMyFacilities } from 'src/hooks/myTeam/myFacilities'
import { useSpinner } from 'src/context/SpinnerContext'
import { DatePicker } from 'rsuite'
import AddFacility from '../myteam/components/myFacilities/AddFacility'
import toast from 'react-hot-toast'
import { useBillFacility } from 'src/hooks/orders/salesOrders/salesOrder'
import NewAddFacility from '../myteam/components/myFacilities/NewAddFacility'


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



const requestInventoryConfirmation = () => {
    const productsArray = featuredProducts()
    const { removeFromCart } = useCart();
    const inventory = useinventory()
    const route = useRouter()
    const myFacility = useMyFacilities()
    // const { setLoading } = useSpinner()
    const billFacility = useBillFacility()
    const [pageLoading, setPageLoading] = useState(true)
    const [cancelLoading, setCancelLoading] = useState(false)
    const [saveProgressLoading, setSaveProgressLoading] = useState(false)
    const [requestInventoryLoading, setRequestInventoryLoading] = useState(false)
    const listboxRef = useRef(null);
    const savedOptionIdRef = useRef(null);
    const savedOffsetRef = useRef(0);
    useEffect(() => {

        if (!inventory.loading && !myFacility.loading) {
            setPageLoading(false)
        }

    }, [inventory.loading, myFacility.loading])
    // useEffect(() => {
    //     setLoading(inventory.loading || myFacility.loading);
    // }, [inventory.loading, myFacility.loading]);


    const columns = [
        {
            flex: 1,
            minWidth: 290,
            field: 'product',
            headerName: 'Product',
            renderCell: params => {
                const { row } = params

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {/* {renderClient(params)} */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography noWrap variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                {row.part_number} - {row.part_description} - {row.partId}
                            </Typography>
                        </Box>
                    </Box>
                )
            }
        },
        {
            flex: 0.1,
            minWidth: 120,
            headerName: 'Quantity',
            field: 'quantity',
            valueGetter: params => new Date(params.value),
            renderCell: params => (
                <Typography variant='body2' sx={{ color: 'text.primary' }}>
                    {params.row.qty} {params.row.uom}
                </Typography>
            )
        },
        {
            flex: 0.1,
            minWidth: 200,
            sortable: false,
            renderCell: params => (
                <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Button aria-haspopup='true' aria-controls='customized-menu' onClick={() => handleRemoveCartItem(params?.row?.part_number, params?.row?.partId, 'one')}
                        >
                            <Icon icon='mdi:delete-outline' fontSize={20} />
                        </Button>
                    </Box>
                    <Menu
                        keepMounted
                        elevation={0}
                        anchorEl={anchorEl}
                        onClose={handleClose}
                        id='customized-menu'
                        open={Boolean(anchorEl)}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'center'
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'center'
                        }}
                    >
                        <MenuItem onClick={handleOpenEditFacilityModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:pencil-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='View / Edit' />
                        </MenuItem>
                        <MenuItem onClick={handleOpenReportModal}>
                            <ListItemIcon>
                                <Icon icon='mdi:trash-can-outline' fontSize={20} />
                            </ListItemIcon>
                            <ListItemText primary='Report Location Closed' />
                        </MenuItem>

                    </Menu>
                </>
            )
        },

    ]

    // const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
    //     const res = await productsArray.removeCartItem(productNumber, partId, numOfItem, 'cart')
    //     if (res.messageCode === 200) {
    //         removeFromCart(partId, numOfItem)
    //         inventory.fetchRequestInventory()
    //     }
    // }
    // const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
    //     const orderId = route?.query?.orderId || orderData?.orderId || responseData?.orderId

    //     const res = await productsArray.removeCartItem(
    //         productNumber,
    //         partId,
    //         numOfItem,
    //         'cart',
    //         orderId
    //     )

    //     if (res.messageCode === 200) {
    //         removeFromCart(partId, numOfItem)
    //         inventory.fetchRequestInventory()
    //     }
    // }
    const handleRemoveCartItem = (productNumber, partId) => {
        setLocalPartsData(prev =>
            prev.filter(item => item.partId !== partId)
        )

        setFilteredData(prev =>
            prev.filter(item => item.partId !== partId)
        )
    }
    const [anchorEl, setAnchorEl] = useState(null)
    const [localPartsData, setLocalPartsData] = useState([]);
    const handleClick = event => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    useEffect(() => {
        const { orderId } = route.query;

        const requestInventoryRaw = sessionStorage.getItem('requestInventory');
        const responseDataRaw = sessionStorage.getItem('responseData');

        const parsedRequestInventory = requestInventoryRaw ? JSON.parse(requestInventoryRaw) : null;
        const parsedResponseData = responseDataRaw ? JSON.parse(responseDataRaw) : null;

        if (orderId && parsedResponseData) {
            setOrderData(parsedResponseData);
            // sessionStorage.removeItem('responseData');
        } else if (parsedRequestInventory) {
            setResponseData(parsedRequestInventory);
        } else {
            route.push('/request-inventory');
        }
    }, [route.query]);



    const [searchText, setSearchText] = useState('')
    const [filteredData, setFilteredData] = useState([])
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
    const [openEditFacilityModal, setOpenEditFacilityModal] = useState(false)
    const [openReportModal, setOpenReportModal] = useState(false)
    const [responseData, setResponseData] = useState(null)
    const [orderData, setOrderData] = useState(null)

    const [open, setOpen] = useState(false);
    const defaultFacilityRef = useRef(null);
    const specialOptionSelectedRef = useRef(false);
    const hasUserChangedFacility = useRef(false);
    const [hasMore, setHasMore] = useState(true);
    const [facilityError, setFacilityError] = useState(null);
    const [myFacilities, setMyFacilities] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [loadingFacilities, setLoadingFacilities] = useState(false);
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const debounceRef = useRef(null);
    const [facilityRefreshState, setFacilityRefreshState] = useState(false)

    // const [selectedCarrier, setSelectedCarrier] = useState(null)
    const [filteredServices, setFilteredServices] = useState([])

    const [selectedAddress, setSelectedAddress] = useState(null)
    const [filteredAddresses, setFilteredAddresses] = useState([])
    const [uniqueCarriers, setUniqueCarriers] = useState([])
    const [selectedFacilityAddress, setSelectedFacilityAddress] = useState(null)
    const [selectedFacility, setSelectedFacility] = useState("")



    // const partsData = responseData?.parts || []
    // const carrier = responseData?.carrier_list || []
    // const addressList = responseData?.address || []

    const partsData = orderData?.parts || responseData?.parts || [];
    const carrier = orderData?.carrier_list || responseData?.carrier_list || [];
    const addressList = orderData?.address || responseData?.address || [];
    const addressSource = orderData?.fusion_address || responseData?.fusion_address || {};
    const uniqueLocationGroups = orderData?.location_group || responseData?.location_group || {};
    const isAlloGraftProduct = responseData?.is_this_allograft_inventory_order || orderData?.is_this_allograft_inventory_order
    const facilities = orderData?.customers || responseData?.customers || []
    const inventoryData = responseData?.inventory || orderData?.inventory
    const isDefaultFrozenDistributor = responseData?.is_default_lg_frozen || orderData?.is_default_lg_frozen
    const salesRepId = responseData?.fo_sysuser_id || orderData?.fo_sysuser_id
    const customers = billFacility?.myFacilities?.searched_facilities || []

    const activeInventory = responseData?.inventory || orderData?.inventory
    useEffect(() => {
        const data = orderData?.parts || responseData?.parts || [];
        setLocalPartsData(data);
    }, [orderData, responseData]);
    // const defaultFacility = facilities.find(
    //     (cust) => cust.number === inventory?.customer_number
    // ) || null;

    const normalizedLocationGroups = Array.isArray(uniqueLocationGroups)
        ? uniqueLocationGroups.map(item => ({
            locationGroupId: item?.LocationGroupID,
            locationGroupName: item?.LocationGroupName,
            isDefault: item?.isdefault,
            isFrozenDistributor: item?.is_frozen_distributor
        }))
        : [];

    const defaultLocationGroup = normalizedLocationGroups.length > 0 ? normalizedLocationGroups[0] : null;
    const {
        control: control,
        handleSubmit,
        setValue,
        reset,
        getValues,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues: {
            locationGroup: defaultLocationGroup,
            addressName: null,
            carrier: null,
            carrierService: null
        }
    });


    const selectedFacilityDetails = customers.find(customer => String(customer.fusion_facility_id) === String(selectedFacility) || String(customer.name) === String(selectedFacility)) || null;

    useEffect(() => {
        if (!facilityRefreshState) return;

        const fetchFacilities = async () => {
            try {
                await billFacility.fetchSearchMyFacilities(
                    salesRepId,
                    searchInput
                );
                handleChangeFacilityAddress(selectedFacilityDetails?.number)
            } finally {
                setFacilityRefreshState(false);
            }
        };

        fetchFacilities();

    }, [
        facilityRefreshState,
        salesRepId,
        searchInput,
        myFacility
    ]);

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

    const selectedLocationGroup = watch('locationGroup')
    const selectedCarrier = watch('carrier')

    const isFrozenDistributor = selectedLocationGroup?.isFrozenDistributor

    useEffect(() => {
        if (normalizedLocationGroups.length === 0) return;

        const currentValue = getValues('locationGroup');
        if (currentValue) return;

        const defaultLocationGroup =
            normalizedLocationGroups.find(lg => Number(lg.isDefault) === 1) ||
            normalizedLocationGroups[0];

        setValue('locationGroup', defaultLocationGroup, { shouldValidate: true });

    }, [normalizedLocationGroups, setValue, getValues]);


    useEffect(() => {
        if (!selectedLocationGroup?.locationGroupId) {
            setFilteredAddresses([]);
            setSelectedAddress(null);
            setValue('addressName', null);
            return;
        }

        const related = addressList.filter(
            item => item.locationGroupId === selectedLocationGroup.locationGroupId
        );

        setFilteredAddresses(related);

        if (related.length === 0) {
            setValue('addressName', null);
            setSelectedAddress(null);
            return;
        }

        const defaultAddress =
            related.find(addr => Number(addr.isdefault) === 1) ||
            related[0];

        setValue('addressName', defaultAddress, { shouldValidate: true });
        setSelectedAddress(defaultAddress);

    }, [selectedLocationGroup, setValue, addressList]);


    useEffect(() => {
        if (!selectedCarrier || !selectedCarrier.carrier_id) return

        const services = carrier.filter(
            item => item.carrier_id === selectedCarrier.carrier_id && item.carrierservice_name
        )

        setFilteredServices(services)

        const defaultService = services.find(s => s.default_flag === 'true');
        const serviceToSet = defaultService || services[0] || null;

        setValue('carrierService', serviceToSet);

    }, [selectedCarrier, carrier, setValue])



    useEffect(() => {
        if (carrier.length === 0) return

        const unique = carrier.reduce((acc, curr) => {
            if (!acc.some(item => item.carrier_name?.toLowerCase() === curr.carrier_name?.toLowerCase())) {
                acc.push(curr)
            }
            return acc
        }, [])

        setUniqueCarriers(unique)

        const defaultCarrier = unique.find(c => c.carrier_name === 'Delivery')

        if (defaultCarrier) {
            setValue('carrier', defaultCarrier)
        }
    }, [carrier, setValue])


    const handleOpenEditFacilityModal = () => setOpenEditFacilityModal(true)
    const handleCloseEditFacilityModal = () => setOpenEditFacilityModal(false)


    const handleOpenReportModal = () => setOpenReportModal(true)
    const handleCloseReportModal = () => setOpenReportModal(false)

    const handleSearch = (value) => {
        setSearchText(value)

        if (value === '') {
            setFilteredData([])
            return
        }

        const lowercasedValue = value.toLowerCase()

        const filtered = partsData.filter(item => {
            return (
                item?.part_number?.toLowerCase().includes(lowercasedValue) ||
                item?.part_description?.toLowerCase().includes(lowercasedValue) ||
                String(item?.partId).includes(lowercasedValue)
            )
        })

        setFilteredData(filtered)
    }


    const handleChangeRoute = async () => {

        try {
            setCancelLoading(true)

            await route.push('/request-inventory')

        } finally {
            setCancelLoading(false)
        }
    }

    const handleSaveProgressOrder = async (formValues) => {

        const address = isAlloGraftProduct ? selectedFacilityAddress : selectedAddress;
        const formattedArriveByDate = formValues.arriveByDate
            ? new Date(formValues.arriveByDate).toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: 'numeric',
            })
            : null;

        const requestData = {
            locationGroup: formValues?.locationGroup?.locationGroupName,
            addressName: address?.addressName || address?.Name,
            address: address?.address || address?.Street,
            addressId: address?.addressId || address?.AddressID,
            addressCity: address?.city || address?.City,
            addressState: address?.state || address?.State,
            addressZip: address?.zip || address?.Zip,
            addressCode: address?.code || address?.Code,
            addressCountry: address?.country || address?.Country,
            carrier: selectedCarrier?.carrier_name,
            carrierService: formValues?.carrierService?.carrierservice_name,
            parts: partsData,
            salesRepId: responseData?.so_sales_rep_id || inventoryData?.salesmanId || '',
            salesRepUsername: responseData?.so_sales_rep_username || inventoryData?.salesman_fullName || '',
            facility: formValues?.facility?.number,
            noChargePo: formValues?.noChargePo,
            arriveByDate: formattedArriveByDate,
            isAlloGraft: isAlloGraftProduct,
            customerName: formValues?.facility?.name,
            notes: formValues?.noteToFusion,
            orderId: responseData?.orderId || orderData?.orderId || '',
            type: 'Ship',
            locationGroupId: formValues?.locationGroup?.locationGroupId,
        }

        if (isAlloGraftProduct) {
            delete requestData.locationGroup;
        }

        const res = await inventory.saveProgressInventoryOrder(requestData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            sessionStorage.removeItem('requestInventory');
            sessionStorage.removeItem('responseData');
            removeFromCart();
            route.push('/inventory/saved-orders/')
        }
    }

    const handleSubmitPlaceOrder = async (formValues) => {
        const address = selectedAddress || selectedFacilityAddress || {};
        const formattedArriveByDate = formValues.arriveByDate
            ? new Date(formValues.arriveByDate).toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: 'numeric',
            })
            : null;
        const requestData = {
            addressName: selectedAddress?.addressName,
            address: selectedAddress?.address,
            addressId: selectedAddress?.addressId,
            addressCity: selectedAddress?.city,
            addressState: selectedAddress?.state,
            addressZip: selectedAddress?.zip,
            addressCode: selectedAddress?.code,
            addressCountry: selectedAddress?.country,
            locationGroup: formValues?.locationGroup?.locationGroupName,
            locationGroupId: formValues?.locationGroup?.locationGroupId,

            carrier: selectedCarrier?.carrier_name,
            carrierService: formValues?.carrierService?.carrierservice_name,
            parts: partsData,
            salesRepId: responseData?.so_sales_rep_id || inventoryData?.salesmanId || '',
            salesRepUsername: responseData?.so_sales_rep_username || inventoryData?.salesman_fullName || '',
            facility: formValues?.facility?.number,
            noChargePo: formValues?.noChargePo,
            arriveByDate: formattedArriveByDate,
            isAlloGraft: isAlloGraftProduct,
            customerName: formValues?.facility?.name,
            notes: formValues?.noteToFusion,
            orderId: responseData?.orderId || orderData?.orderId || '',
            type: 'Ship',
        }

        const res = await inventory.placeInventoryOrder(requestData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            sessionStorage.removeItem('requestInventory');
            removeFromCart();
            // inventory.fetchRequestInventory()
            route.push('/inventory/submitted-orders/')
        }
    }

    useEffect(() => {
        if (isAlloGraftProduct === true) {
            setSelectedAddress(null)
        }
    }, [isAlloGraftProduct])

    const handleSubmitAllograftPlaceOrder = async (formValues) => {

        const address = selectedFacilityAddress || {};
        const formattedArriveByDate = formValues.arriveByDate
            ? new Date(formValues.arriveByDate).toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: 'numeric',
            })
            : null;
        const requestData = {

            addressName: address?.addressName || address?.Attn,
            address: address?.address || address?.Street,
            addressId: address?.addressId || address?.AddressID,
            addressCity: address?.city || address?.City,
            addressState: address?.state || address?.State,
            addressZip: address?.zip || address?.Zip,
            addressCode: address?.code || address?.Code,
            addressCountry: address?.country || address?.Country,
            carrier: selectedCarrier?.carrier_name,
            carrierService: formValues?.carrierService?.carrierservice_name,
            parts: partsData,
            salesRepId: responseData?.so_sales_rep_id || inventoryData?.salesmanId || '',
            salesRepUsername: responseData?.so_sales_rep_username || inventoryData?.salesman_fullName || '',
            facility: formValues?.facility?.number,
            noChargePo: formValues?.noChargePo,
            arriveByDate: formattedArriveByDate,
            isAlloGraft: isAlloGraftProduct,
            customerName: formValues?.facility?.name,
            notes: formValues?.noteToFusion,
            orderId: responseData?.orderId || orderData?.orderId || '',

        }

        const res = await inventory.placeInventoryOrder(requestData)
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            sessionStorage.removeItem('requestInventory');
            sessionStorage.removeItem('responseData');
            removeFromCart();
            route.push('/inventory/submitted-orders/')
        }
    }

    const isFormValid = () => {
        const addressName = getValues('addressName');

        return (
            !!addressName &&
            selectedAddress &&
            Object.keys(selectedAddress).length > 0
        );
    };

    const facility = watch('facility');
    const noChargePo = watch('noChargePo');
    const arriveByDate = watch('arriveByDate');

    const isFormAllograftValid = !!facility && !!noChargePo && !!arriveByDate &&
        selectedFacilityAddress &&
        Object.keys(selectedFacilityAddress).length > 0;


    const handleChangeFacilityAddress = async (facilityNumber) => {
        const res = await myFacility.getFacilityAddress(facilityNumber);
        if (res?.messageCode === 200 && res?.messageType === 'success') {
            const address = res?.data?.facility_shipTo_address;

            if (address && Object.keys(address).length > 0) {
                setSelectedFacilityAddress(address);
            } else {
                toast.error('Ship To address does not exist for this facility.');
                setSelectedFacilityAddress(null);
            }
        } else {
            toast.error('Failed to fetch facility address.');
            setSelectedFacilityAddress(null);
        }

    };

    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)
    const [hideFields, setHideFields] = useState(false)

    const handleOpenAddFacilityModal = (hideFieldsFlag = false) => {
        setHideFields(hideFieldsFlag);
        setopenAddFacilityModal(true);
    };

    const handleCloseAddFacilityModal = () => {
        setopenAddFacilityModal(false)
        setHideFields(false)
    }

    useEffect(() => {
        if (!activeInventory?.customer_name || !activeInventory?.customer_number) return;

        const matchedFacility = facilities.find(
            f =>
                f.name === activeInventory.customer_name &&
                f.number === activeInventory.customer_number
        );

        if (matchedFacility) {
            setValue("facility", matchedFacility);
            // handleChangeFacilityAddress(matchedFacility.number);
        }
    }, [activeInventory?.customer_name, activeInventory?.customer_number, facilities, setValue]);

    // Carrier preselect
    useEffect(() => {
        if (!activeInventory?.carrier) return;
        if (!uniqueCarriers || uniqueCarriers.length === 0) return;

        const carrierName = activeInventory.carrier;
        const matchedCarrier = uniqueCarriers.find(
            c => c.carrier_name?.toLowerCase() === carrierName.toLowerCase()
        );

        if (matchedCarrier && getValues("carrier")?.carrier_id !== matchedCarrier.carrier_id) {
            setValue("carrier", matchedCarrier);
        }
    }, [activeInventory?.carrier, uniqueCarriers, setValue, getValues]);

    // Carrier Service preselect
    useEffect(() => {
        if (!activeInventory?.carrier_service) return;
        if (!filteredServices || filteredServices.length === 0) return;

        const serviceName = activeInventory.carrier_service;
        const matchedService = filteredServices.find(
            s => s.carrierservice_name?.toLowerCase() === serviceName.toLowerCase()
        );

        if (
            matchedService &&
            getValues("carrierService")?.carrierservice_name !== matchedService.carrierservice_name
        ) {
            setValue("carrierService", matchedService);
        }
    }, [activeInventory?.carrier_service, filteredServices, setValue, getValues]);

    useEffect(() => {
        if (!activeInventory) return;

        const { no_charge_po, note, date_needed_by } = activeInventory;

        if (no_charge_po && !getValues("noChargePo")) {
            setValue("noChargePo", no_charge_po);
        }

        if (note && !getValues("noteToFusion")) {
            setValue("noteToFusion", note);
        }

        if (date_needed_by && !getValues("arriveByDate")) {
            const parsedDate = new Date(date_needed_by);
            if (!isNaN(parsedDate)) {
                setValue("arriveByDate", parsedDate);
            }
        }
    }, [activeInventory, setValue, getValues]);


    const initializedRef = useRef(false);

    useEffect(() => {
        if (!activeInventory?.toLocationGroupName) return;
        if (!normalizedLocationGroups || normalizedLocationGroups.length === 0) return;

        if (!initializedRef.current) {
            const matchedGroup = normalizedLocationGroups.find(
                g =>
                    g.locationGroupName?.toLowerCase() ===
                    activeInventory.toLocationGroupName?.toLowerCase()
            );

            if (matchedGroup) {
                setValue("locationGroup", matchedGroup);
            }
        }
    }, [activeInventory?.toLocationGroupName, normalizedLocationGroups, setValue]);


    useEffect(() => {
        if (!activeInventory?.toAddress_Id && !activeInventory?.toAddressName) return;
        if (!filteredAddresses || filteredAddresses.length === 0) return;

        if (!initializedRef.current) {
            const matchedAddress = filteredAddresses.find(
                a =>
                    a.addressId?.toString() === activeInventory.toAddress_Id?.toString() ||
                    a.addressName?.toLowerCase() === activeInventory.toAddressName?.toLowerCase()
            );

            if (matchedAddress) {
                setValue("addressName", matchedAddress);
                setSelectedAddress(matchedAddress);
            }
        }
    }, [activeInventory?.toAddress_Id, activeInventory?.toAddressName, filteredAddresses, setValue]);
    const isTableEmpty = !localPartsData || localPartsData.length === 0;
    useEffect(() => {
        if (activeInventory) {
            initializedRef.current = true;
        }
    }, [activeInventory]);

    useEffect(() => {
        if (!selectedAddress && activeInventory?.toAddressName) {
            setSelectedAddress({
                addressId: activeInventory.toAddress_Id,
                addressName: activeInventory.toAddressName,
                address: activeInventory.toAddress,
                city: activeInventory.toCity,
                code: activeInventory.to_state_code,
                zip: activeInventory.toZip,
                country: activeInventory.toCountry
            });
        }
    }, [activeInventory, selectedAddress]);

    const [openWarningModal, setOpenWarningModal] = useState(false)
    const [actionType, setActionType] = useState(null)

    const handleRequestInventoryClick = async () => {

        try {

            setRequestInventoryLoading(true)

            const isFrozen = isAlloGraftProduct
                ? isDefaultFrozenDistributor
                : isFrozenDistributor;

            if (isFrozen) {

                setActionType('submit');
                setOpenWarningModal(true);

            } else {

                if (isAlloGraftProduct) {
                    await handleSubmit(handleSubmitAllograftPlaceOrder)();
                } else {
                    await handleSubmit(handleSubmitPlaceOrder)();
                }
            }

        } finally {

            setRequestInventoryLoading(false)
        }
    }

    const handleSaveProgressClick = async () => {

        try {

            setSaveProgressLoading(true)

            await handleSubmit(handleSaveProgressOrder)()

        } finally {

            setSaveProgressLoading(false)
        }
    }

    const handleModalConfirm = () => {
        setOpenWarningModal(false)

        if (actionType === 'save') {
            handleSubmit(handleSaveProgressOrder)();
        } else if (actionType === 'submit') {
            if (isAlloGraftProduct) {
                handleSubmit(handleSubmitAllograftPlaceOrder)();
            } else {
                handleSubmit(handleSubmitPlaceOrder)();
            }
        }
    }

    return (
        <div>
            {pageLoading && (
                <Box className="ModuleloaderV2">
                    <CircularProgress />
                </Box>
            )}
            <Box className="general-header-title" >
                <Typography
                    className="content-header-title"
                    variant="h2"
                    sx={{ pt: 2 }}
                >
                    Request Inventory{' '}

                    <Box
                        component="small"
                        sx={{
                            display: { xs: 'block', sm: 'inline' },
                            width: { xs: '100%', sm: 'auto' },
                            maxWidth: { xs: '174px', sm: 'none' }
                        }}
                    >
                        Review and confirm your request
                    </Box>
                </Typography>
            </Box>
            <Card sx={{ padding: 10 }}>
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} md={4} lg={4}>
                        <Box display="flex" flexDirection="column">
                            <Typography variant='h4' sx={{ fontSize: '18.48px' }}>From</Typography>
                            <Typography variant='h5' sx={{ fontSize: '16px' }}>{addressSource?.location_group} </Typography>
                            <Typography variant='h5' sx={{ fontSize: '16px' }}>{addressSource?.address_name}</Typography>
                            <Typography variant='body1' sx={{ mt: 1 }}>
                                {addressSource?.address} <br />
                                {addressSource?.city}{addressSource?.state}{addressSource?.zip_code}<br />
                                {addressSource?.country}
                            </Typography>
                        </Box>
                    </Grid>

                    {isAlloGraftProduct ? (
                        <Grid item xs={12} sm={4} md={4} lg={4}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1 }}>Ship To Facility</Typography>
                                    {/* {responseData?.is_facility_user === 'No' && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => handleOpenAddFacilityModal(true)}>
                                            <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                                <Icon icon="mdi:plus-circle-outline"></Icon>
                                            </IconButton>
                                            <Typography variant='div' sx={{ mb: 0 }} >Add Facility</Typography>
                                        </Box>
                                    )} */}
                                </Box>
                            </Box>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                {/* <Controller
                                    name="facility"
                                    control={control}
                                    // defaultValue={defaultFacility}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue);

                                            if (newValue?.number) {
                                                handleChangeFacilityAddress(newValue.number);
                                            }

                                        };

                                        return (
                                            <CustomAutocomplete
                                                options={facilities}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%' }}
                                                getOptionLabel={(option) => option?.name || ''}
                                                value={field.value || null}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.number === value?.number
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField
                                                        {...params}
                                                        label=""
                                                        placeholder="Select Facility"
                                                    />
                                                )}
                                            />
                                        );
                                    }}
                                /> */}
                                <Controller
                                    name="facility"
                                    control={control}
                                    render={({ field }) => {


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
                                                handleChangeFacilityAddress(newValue.number)
                                            } else {
                                                setSearchInput('');
                                                setSelectedFacility(null);
                                            }
                                        };

                                        const fetchFacilities = async (query, pageNum = 1) => {
                                            if (pageNum > 1) setLoadingMore(true);
                                            else setLoadingFacilities(true);

                                            let errorMessage = null;

                                            try {
                                                const res = await billFacility.fetchSearchMyFacilities(
                                                    salesRepId,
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
                                                slotProps={{
                                                    popper: {
                                                        sx: {
                                                            zIndex: 1
                                                        }
                                                    }
                                                }}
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
                            </Box>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2, mt: 4 }} >
                                <Typography variant='h5' sx={{ fontSize: '16px' }}>{selectedFacilityAddress?.Name}</Typography>
                                <Typography variant='body1' sx={{ mb: 1 }}>
                                    {selectedFacilityAddress ? (
                                        <>
                                            {selectedFacilityAddress.Street} <br />
                                            {selectedFacilityAddress.City}, {selectedFacilityAddress.State} {selectedFacilityAddress.Zip} <br />
                                            {selectedFacilityAddress.Country}
                                        </>
                                    ) : (
                                        ''
                                    )}
                                </Typography>
                            </Box>
                        </Grid>

                    ) : (
                        <Grid item xs={12} sm={4} md={4} lg={4}>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                <Typography variant='h4' sx={{ fontSize: '18.48px', mb: 1 }}>To</Typography>
                                <Controller
                                    name='locationGroup'
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue)
                                        }

                                        return (
                                            <CustomAutocomplete
                                                options={normalizedLocationGroups}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%' }}
                                                getOptionLabel={(option) =>
                                                    option?.locationGroupName
                                                        ? option.locationGroupName.charAt(0).toUpperCase() + option.locationGroupName.slice(1)
                                                        : ''
                                                }
                                                value={field.value || null}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.locationGroupId === value?.locationGroupId
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField {...params} label='Location Group' />
                                                )}
                                            />
                                        )
                                    }}
                                />


                            </Box>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                <Controller
                                    name='addressName'
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue)
                                            setSelectedAddress(newValue)
                                        }

                                        return (
                                            <CustomAutocomplete
                                                options={filteredAddresses}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%' }}
                                                getOptionLabel={(option) => option?.addressName || ''}
                                                value={field.value || null}
                                                onChange={handleChange}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.addressId === value?.addressId
                                                }
                                                renderInput={(params) => (
                                                    <CustomTextField {...params} label='Address Name' />
                                                )}
                                            />
                                        )
                                    }}
                                />
                            </Box>
                            <Box display="flex" flexDirection="column" sx={{ mb: 2, mt: 4 }} >
                                <Typography variant='h5' sx={{ fontSize: '16px' }}>{selectedAddress?.addressName}</Typography>
                                <Typography variant='body1' sx={{ mb: 1 }}>
                                    {selectedAddress ? (
                                        <>
                                            {selectedAddress.address} <br />
                                            {selectedAddress.city}, {selectedAddress.code} {selectedAddress.zip} <br />
                                            {selectedAddress.country}
                                        </>
                                    ) : ('')}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                    <Grid item xs={12} sm={4} md={4} lg={4}>
                        <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                            <Typography variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Carrier</Typography>
                            <Controller
                                name='carrier'
                                control={control}
                                render={({ field }) => {
                                    const handleChange = (_, newValue) => {
                                        field.onChange(newValue)
                                        // setSelectedCarrier(newValue)
                                    }

                                    return (
                                        <CustomAutocomplete
                                            options={uniqueCarriers}
                                            filterSelectedOptions={false}
                                            sx={{ width: '100%', mb: 3 }}
                                            getOptionLabel={(option) =>
                                                option?.carrier_name
                                                    ? option.carrier_name.charAt(0).toUpperCase() + option.carrier_name.slice(1)
                                                    : ''
                                            }
                                            value={field.value || null}
                                            onChange={handleChange}
                                            isOptionEqualToValue={(option, value) =>
                                                option?.carrier_id === value?.carrier_id
                                            }
                                            renderInput={(params) => (
                                                <CustomTextField {...params} label='' />
                                            )}
                                        />
                                    )
                                }}
                            />

                        </Box>
                        <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                            <Typography className="tooltip" variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Service <Tooltip title="Next day delivery may be subject to additional fees. Please list a purpose for 'next day' in the notes field below. A member from the fulfillment team will call to confirm, before releasing the order.">
                                <Icon icon="mdi:information" fontSize={18}></Icon></Tooltip> </Typography>
                            <Controller
                                name='carrierService'
                                control={control}
                                render={({ field }) => {
                                    const handleChange = (_, newValue) => {
                                        field.onChange(newValue)
                                    }

                                    return (
                                        <CustomAutocomplete
                                            options={filteredServices}
                                            filterSelectedOptions={false}
                                            sx={{ width: '100%', mb: 3 }}
                                            getOptionLabel={(option) => option?.carrierservice_name || ''}
                                            value={field.value || null}
                                            onChange={handleChange}
                                            isOptionEqualToValue={(option, value) =>
                                                option?.carrierservice_name === value?.carrierservice_name
                                            }
                                            renderInput={(params) => (
                                                <CustomTextField {...params} label='' />
                                            )}
                                        />
                                    )
                                }}
                            />

                        </Box>
                        {isAlloGraftProduct && (
                            <>
                                <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                    <Typography className="tooltip" variant='h5' sx={{ fontSize: '16px', mb: 1 }}>No Charge PO <span className='astrick-sign'>*</span>  </Typography>
                                    <Controller
                                        name="noChargePo"
                                        control={control}
                                        rules={{ required: 'Carrier PO is required' }}
                                        fullWidth
                                        render={({ field, fieldState: { error } }) => (
                                            <CustomTextField
                                                {...field}
                                                sx={{ mb: 3 }}
                                                label=""
                                                fullWidth
                                                placeholder="Enter Carrier PO"
                                                error={!!error}
                                                helperText={error ? error.message : ''}
                                            />
                                        )}
                                    />

                                </Box>
                                <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                                    <Typography className="tooltip" variant='h5' sx={{ fontSize: '16px', mb: 1 }}>Arrive By Date <span className='astrick-sign'>*</span>  <Tooltip title="Please enter the date that you need the Allograft Biologics to arrive by. Cut off times are 12 noon Arizona time.">
                                        <Icon icon="mdi:information" fontSize={18}></Icon></Tooltip> </Typography>

                                    <Controller
                                        name="arriveByDate"
                                        control={control}
                                        rules={{ required: 'Date is required' }}
                                        render={({ field, fieldState: { error } }) => (
                                            <div style={{ marginBottom: 16 }}>
                                                <DatePicker
                                                    {...field}
                                                    format="MM/dd/yyyy"
                                                    style={{
                                                        width: '100%',
                                                        border: error ? '1px solid red' : '',
                                                        borderRadius: '6px'
                                                    }}
                                                    placeholder="Select Date"
                                                    onChange={(date) => field.onChange(date)}
                                                    shouldDisableDate={(date) => {
                                                        const today = new Date();
                                                        today.setHours(0, 0, 0, 0);

                                                        if (date < today) return true;

                                                        const day = date.getDay();
                                                        if (day === 0 || day === 1) return true;

                                                        return false;
                                                    }}
                                                />
                                                {error && <span style={{ color: 'red', fontSize: 12 }}>{error.message}</span>}
                                            </div>
                                        )}
                                    />
                                </Box>
                            </>
                        )}
                        <Box display="flex" flexDirection="column" sx={{ mb: 2 }} >
                            {/* <TextareaAutosize
                                aria-label="minimum height"
                                minRows={4}
                            /> */}
                            <Controller
                                name="noteToFusion"
                                control={control}
                                render={({ field }) => (
                                    <Box display="flex" flexDirection="column" sx={{ mb: 5 }}>
                                        <Typography variant='h5' sx={{ fontSize: '16px', mb: 1 }}>
                                            Note (To Fusion Fulfillment)
                                        </Typography>
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            multiline
                                            minRows={4}
                                            error={!!errors.noteToFusion}
                                            helperText={errors.noteToFusion?.message}
                                        />
                                    </Box>
                                )}
                            />
                        </Box>

                    </Grid>
                </Grid>

                <Divider className="spacer" />

                <Box className="general-header-title" >
                    <Typography className="content-header-title" variant='h4' sx={{ pt: 2 }}>
                        Review Your Order
                    </Typography>
                    <Box className="cus-tabel-data">
                        <DataGrid
                            autoHeight
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            paginationModel={paginationModel}
                            slots={{
                                footer: () => <CustomFooter totalRecords={filteredData?.length || partsData?.length} />,
                                toolbar: QuickSearchToolbar,
                                noRowsOverlay: () => (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            color: 'text.secondary',
                                            padding: '5px'
                                        }}
                                    >
                                        {searchText ? <Typography className='no-data-table'>No data available</Typography> : <Typography className='no-data-table'>No data available</Typography>}
                                    </Box>
                                )
                            }}
                            onPaginationModelChange={setPaginationModel}
                            // rows={searchText ? filteredData : partsData}
                            rows={searchText ? filteredData : localPartsData}
                            getRowId={(row, index) =>
                                row.partId ||
                                row.part_number ||
                                `${index}-${row.uom || ''}`
                            }
                            slotProps={{
                                baseButton: {
                                    variant: 'outlined'
                                },
                                toolbar: {
                                    value: searchText,
                                    clearSearch: () => handleSearch(''),
                                    onChange: event => handleSearch(event.target.value)
                                }
                            }}
                        />
                    </Box>
                </Box>

                <Box className="requestInvenAction" display="flex" flexDirection="column" >
                    <Grid container sx={{ alignItems: 'center' }}>
                        {(isAlloGraftProduct
                            ? isDefaultFrozenDistributor
                            : isFrozenDistributor) && (
                                <Grid item xs={12} sm={12} md={12} lg={12}>
                                    <Typography variant='div' sx={{ fontSize: '14px', color: 'red' }}>Inventory ordering is temporarily paused while your distributorship completes a cycle count. Any orders <br /> placed will remain pending and will be submitted once the cycle count is finished.</Typography>
                                </Grid>
                            )}
                        <Grid className="leftSide" item xs={12} sm={12} md={6} lg={6}>
                            <Typography variant='div' sx={{ fontSize: '16px' }}>Requests submitted after 4pm EST are processed the following business day.</Typography>
                        </Grid>
                        <Grid className="rightSide" item xs={12} sm={12} md={6} lg={6} sx={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'end', gap: 4 }}>
                            <Button
                                variant="outlined"
                                onClick={handleChangeRoute}
                                disabled={cancelLoading}
                            >
                                {cancelLoading ? (
                                    <><CircularProgress size={20} /> Cancel</>
                                ) : (
                                    'Cancel'
                                )}
                            </Button>

                            <Button
                                variant="outlined"
                                disabled={isTableEmpty || saveProgressLoading}
                                onClick={handleSaveProgressClick}
                            >
                                {saveProgressLoading ? (
                                    <> <CircularProgress size={20} />Saving </>
                                ) : (
                                    'Save Progress'
                                )}
                            </Button>

                            {isAlloGraftProduct ? (
                                <Button
                                    variant="contained"
                                    onClick={handleRequestInventoryClick}
                                    disabled={
                                        isTableEmpty ||
                                        !isFormAllograftValid ||
                                        requestInventoryLoading
                                    }
                                >
                                    {requestInventoryLoading ? (
                                        <>   <CircularProgress
                                            size={20}
                                            sx={{ color: '#fff' }}
                                        /> Request Inventory</>
                                    ) : (
                                        'Request Inventory'
                                    )}
                                </Button>
                            ) : (
                                <Button
                                    variant="contained"
                                    onClick={handleRequestInventoryClick}
                                    disabled={
                                        isTableEmpty ||
                                        !isFormValid() ||
                                        requestInventoryLoading
                                    }
                                >
                                    {requestInventoryLoading ? (
                                        <> <CircularProgress
                                            size={20}
                                            sx={{ color: '#fff' }}
                                        />
                                            Request Inventory
                                        </>
                                    ) : (
                                        'Request Inventory'
                                    )}
                                </Button>
                            )}
                        </Grid>
                    </Grid>

                </Box>

            </Card >

            <Dialog
                open={openWarningModal}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        setOpenWarningModal(false)
                    }
                }}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "orange", }}>
                    <Typography variant='h6' component='span' color="white">
                        Warning: Inventory Request Pending
                    </Typography>
                    <CustomCloseButton aria-label='close' onClick={() => setOpenWarningModal(false)}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        Inventory ordering is temporarily paused while your <br />distributorship completes a cycle count. This order has been <br /> queued and will remain pending until the cycle count is <br />complete. Once finished, the order will be automatically
                        <br />submitted.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button variant='contained' color='warning' onClick={handleModalConfirm}>
                        Queue Request
                    </Button>
                </DialogActions>
            </Dialog>

            {openAddFacilityModal &&
                <NewAddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields} setFacilityRefreshState={setFacilityRefreshState} facilityRefreshState={facilityRefreshState} selectedFacilityDetails={selectedFacilityDetails} />
            }
        </div >
    )
}

export default requestInventoryConfirmation
