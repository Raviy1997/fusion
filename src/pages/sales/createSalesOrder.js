import React, { useEffect, useState } from 'react'
import {
    Box, Button, Card, CardContent, Divider, IconButton, InputAdornment,
    Dialog,
    DialogTitle,
    Grid,
    DialogContent,
    DialogActions, TextField, Typography,
    MenuItem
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

const createSalesOrder = () => {

    const productsArray = featuredProducts()
    const billFacility = useBillFacility()
    const { removeFromCart } = useCart();
    const { setLoading } = useSpinner()

    const router = useRouter()


    useEffect(() => {
        billFacility.fetchBillFacilities()
        billFacility.fetchSalesWithoutPo()
    }, [])


    const handleItemAdded = () => {
        billFacility.fetchBillFacilities()
    }


    useEffect(() => {
        const isLoading = billFacility.loading || productsArray.loading
        setLoading(isLoading)
    }, [billFacility.loading, productsArray.loading, setLoading])


    // const productsList = billFacility?.billFacilities?.product_list || []
    const searchProductList = billFacility?.billFacilities?.product_list || []
    const customers = billFacility?.billFacilities?.customers || []
    const salesRep = billFacility?.billFacilities?.sales_reps || []
    const cartProducts = billFacility?.billFacilities?.products || []
    const productBestPrice = billFacility?.productBestPrice?.data?.best_prices || []


    const [openAddFacilityModal, setopenAddFacilityModal] = useState(false)
    const [filteredProducts, setFilteredProducts] = useState([])
    const [searchTerm, setSearchTerm] = useState('');
    const [productDetails, setProductDetails] = useState(null)
    const [disabled, setDisabled] = useState(false)
    const [hideFields, setHideFields] = useState(false)

    const [selectedFacility, setSelectedFacility] = useState("")
    const [selectedSalesRep, setSelectedSalesRep] = useState(null)

    useEffect(() => {
        if (salesRep && salesRep.length > 0) {
            setSelectedSalesRep(salesRep[0])
        }
    }, [salesRep])

    const updatedCartProducts = cartProducts.map((cartProduct) => {
        const matchedBestPrice = productBestPrice.find(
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
            };
        }

        return cartProduct;
    });


    useEffect(() => {
        if (cartProducts.length > 0) {
            setSearchTerm('');
        }
    }, [cartProducts]);


    useEffect(() => {
        if (!selectedFacility) return;

        const selectedCustomer = customers.find(
            (customer) => customer.Number === selectedFacility
        );

        const productNumbers = cartProducts.map(product => product.product_number);

        const payload = {
            customerName: selectedCustomer?.Name,
            productNumbers
        };

        billFacility.fetchProductBestPrice(payload);
    }, [selectedFacility]);




    // const handleOpenAddFacilityModal = () => setopenAddFacilityModal(true)

    const handleCloseAddFacilityModal = () => {
        setopenAddFacilityModal(false)
        setHideFields(false)
    }

    const [openEditItem, setOpenEditItem] = useState(false)
    const handleClickOpenEditItem = () => setOpenEditItem(true)
    const handleClickCloseEditItem = () => setOpenEditItem(false)


    const [openAddItem, setOpenAddItem] = useState(false)
    const handleClickOpenAddItem = () => setOpenAddItem(true)
    const handleClickCloseAddItem = () => setOpenAddItem(false)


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

    const {
        control: control,
        handleSubmit: onSubmit,
        setValue: setValue,
        reset: reset,
        getValues: getValues,
        formState: { errors }
    } = useForm({
        // resolver: yupResolver(userInviteSchema),
    });


    useEffect(() => {
        if (customers.length > 0 && !getValues('customer')) {
            setValue('customer', customers[0])
        }
        if (salesRep.length > 0 && !getValues('salesRep')) {
            setValue('salesRep', salesRep[0])
        }
    }, [customers, getValues, setValue])


    const handleProductDetail = async (partNumber) => {

        const selectedCustomer = selectedFacility
            ? customers.find((customer) => customer.Number === selectedFacility)
            : null;

        const customerName = selectedCustomer?.Name || '';

        const res = await productsArray.fetchProductInformation(partNumber, customerName);

        if (res.messageCode === 200) {
            handleClickOpenAddItem();
            setProductDetails(res?.data);
        }
    };


    const total = updatedCartProducts.reduce((sum, item) => {
        return sum + parseFloat(item.total_price || "0");
    }, 0);


    const handleRemoveCartItem = async (productNumber, partId, numOfItem) => {
        const res = await productsArray.removeCartItem(productNumber, numOfItem)
        if (res.messageCode === 200) {
            billFacility.fetchBillFacilities()
            removeFromCart(partId, numOfItem)
        }
    }

    const handleReviewSalesOrder = async () => {
        if (!selectedFacility) {
            toast.error(<>
                No Facility Selected! <br />
                Please select the facility.
            </>)
        } else {
            const selectedCustomer = customers.find(
                (customer) => customer.Number === selectedFacility
            );


            const res = await billFacility.billFacilityConfirm({
                submissionType: 'Normal',
                customerNumber: selectedFacility,
                soNum: '',
                salesRepFieldVisibleStatus: true,
                soSalesRepId: selectedSalesRep.id,
                soSalesRepUsername: selectedSalesRep?.full_name,
                items: cartProducts
            })

            if (res.messageCode === 200) {
                // toast.success('Sales order reviewed successfully')
                sessionStorage.setItem('billFacilityData', JSON.stringify(res.data))
                setDisabled(true)
                router.push('/sales/billFacilityConfirm')

            }
        }




    }

    const disableButtons = cartProducts.length < 1

    return (
        <div>

            <Box className="general-header-title">
                <Typography className="content-header-title" variant='h2' sx={{ pb: 3 }}>
                    Create Sales Order <small>New sales order to bill facility</small>
                </Typography>
            </Box>


            <Box className="create-order-data">
                <Grid container spacing={10}>
                    <Grid item xs={12} sm={4} lg={4} >
                        <Card sx={{ flex: 1, padding: 2, overflow: 'visible' }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ pb: 1 }}>
                                        Select Sales Rep
                                    </Typography>
                                </Box>
                                <Controller
                                    name='salesRep'
                                    control={control}
                                    defaultValue={salesRep && salesRep[0] || null}
                                    render={({ field }) => {
                                        const handleChange = (_, newValue) => {
                                            field.onChange(newValue)
                                            setSelectedSalesRep(newValue)
                                        }

                                        const value = field.value || null
                                        // const customers = [...(billFacility?.billFacilities?.customers || [])]
                                        //     .sort((a, b) => a.Name.localeCompare(b.Name))

                                        return (
                                            <CustomAutocomplete
                                                options={salesRep}
                                                filterSelectedOptions={false}
                                                sx={{ width: '100%', mb: 6 }}
                                                getOptionLabel={(option) =>
                                                    option?.full_name
                                                        ? option.full_name.charAt(0).toUpperCase() + option.full_name.slice(1)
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
                                />


                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                    <Typography variant='h4' sx={{ pb: 1 }}>
                                        Select Facility
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                        <IconButton sx={{ padding: 0, marginRight: 1 }}>
                                            <Icon icon="mdi:plus-circle-outline"></Icon>
                                        </IconButton>
                                        <Typography variant='div' sx={{ mb: 0 }} onClick={() => handleOpenAddFacilityModal(true)}>Add Facility</Typography>
                                    </Box>
                                </Box>

                                <Controller
                                    name="facility"
                                    control={control}
                                    render={({ field }) => {
                                        const handleChange = (event) => {
                                            const selectedNumber = event.target.value

                                            const selectedCustomer = customers.find(
                                                (customer) => customer.Number === selectedNumber
                                            )

                                            field.onChange(selectedNumber)
                                            setSelectedFacility(selectedNumber)
                                        }

                                        const selectedCustomer = customers.find(
                                            (c) => c.Number === field.value
                                        )

                                        return (
                                            <CustomTextField
                                                select
                                                fullWidth
                                                label=""
                                                SelectProps={{
                                                    MenuProps,
                                                    displayEmpty: true,
                                                    renderValue: (selected) => {
                                                        if (!selected) {
                                                            return "-- Select Facility --"
                                                        }
                                                        const match = customers.find((c) => c.Number === selected)
                                                        return match?.Name || "-- Select Facility --"
                                                    }
                                                }}
                                                sx={{ mb: 6 }}
                                                value={field.value || ""}
                                                onChange={handleChange}
                                            >
                                                <MenuItem value="">-- Select Facility --</MenuItem>
                                                {customers?.map((customer) => (
                                                    <MenuItem key={customer?.Number} value={customer?.Number}>
                                                        {customer?.Name}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        )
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
                                    Sales Order Items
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

                                    {updatedCartProducts.length > 0 ? updatedCartProducts.map((product) =>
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
                                                <IconButton onClick={handleClickOpenEditItem} sx={{ background: '#FF8510', color: '#fff' }}>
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
                                    }
                                    {/* product info */}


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
                                    <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:backspace-outline" />} disabled={disableButtons}
                                        onClick={() => handleRemoveCartItem(null, null, 'all')}
                                    >
                                        Clear Cart
                                    </Button>
                                    <Button variant="contained" fullWidth color="warning" startIcon={<Icon icon="mdi:eye-outline" />} disabled={cartProducts.length < 1 || disabled}

                                        onClick={() => handleReviewSalesOrder()}
                                    >
                                        Review Sales Order
                                    </Button>
                                </Box>

                                {/* <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton>
                                <Icon icon="mdi:warning"></Icon>
                            </IconButton>
                            Items haven't been added yet!
                        </Typography>
 */}

                                {/* <Card sx={{ mt: 2, padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width={40} />
                                <Box>
                                    <Typography variant="subtitle1">PEEK Implant System Small</Typography>
                                    <Typography variant="body2" color="text.secondary">HT-10-1130-S</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold', mt: 1 }}>
                                        Quantity
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                        <IconButton size="small" color="red">
                                            <Icon icon="mdi:minus-box-outline"></Icon>

                                        </IconButton>
                                        <Typography variant="body1" sx={{ mx: 1 }}>1</Typography>
                                        <IconButton size="small" color="primary">
                                            <Icon icon="mdi:plus-box-outline"></Icon>

                                        </IconButton>
                                    </Box>
                                </Box>
                            </Box>

                            <Button variant="outlined" color="error" startIcon={
                                <IconButton size="small" color="primary">
                                    <Icon icon="mdi:close"></Icon>
                                </IconButton>}>
                                Remove
                            </Button>
                        </Card> */}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>


            <AddFacility open={openAddFacilityModal} handleOpen={handleOpenAddFacilityModal} handleClose={handleCloseAddFacilityModal} hideFields={hideFields}
            />


            <AddItemModal open={openAddItem} handleOpen={handleClickOpenAddItem} handleClose={handleClickCloseAddItem} productDetails={productDetails} onItemAdded={handleItemAdded} />




            <Dialog
                className="lg-modal-popup"
                open={openEditItem}
                onClose={handleClickCloseEditItem}
                aria-labelledby='customized-dialog-title'
                sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
            >
                <DialogTitle id='customized-dialog-title' sx={{ p: 4, background: "#1f9d57" }}>
                    <Typography variant='h6' component='span' color="white">
                        Edit Item
                    </Typography>
                    <CustomCloseButton className="cus-secondary-greenclose" aria-label='close' onClick={handleClickCloseEditItem}>
                        <Icon icon='tabler:x' fontSize='1.25rem' />
                    </CustomCloseButton>
                </DialogTitle>

                <DialogContent className='p-30' sx={{ width: '95%', my: '20px', mx: 'auto' }}>
                    <Grid container spacing={7} className="productInfoSec" sx={{ flexWrap: 'wrap', mt: 0 }}>
                        <Grid item className='productInfo'>
                            <Typography variant='h4' sx={{ color: '#fdb615', mb: 2 }}>Extra Small PIP Implant (Sterile)  </Typography>
                            <Typography variant='h6' sx={{ opacity: 0.4, mb: 5 }}>HT-10-1120-S</Typography>
                            <Typography variant='div' sx={{ opacity: 0.5, fontSize: '18.2px', fontWeight: 600, color: '#FDB615', mb: 2 }}>$2750.00</Typography>

                            <Box className="product-image" sx={{ width: '80%', display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-around', gap: 4, pt: 5, pb: 5 }}>
                                <img src="https://picsum.photos/200/300" alt="Product" width="40" />
                            </Box>

                        </Grid>
                        <Grid item className='productInfo'>

                            <Typography variant='h4' sx={{ mb: 2 }}>UPC:852164007773</Typography>
                            <Typography variant='h6' sx={{ mb: 7, color: '#28C76F', fontWeight: 500 }}>Availability: 0</Typography>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Unit Price
                            </Typography>
                            <Box className="unitPrice" sx={{ mb: 5 }}>
                                <Icon icon='mdi:currency-usd' fontSize={20} />
                                <CustomTextField
                                    fullWidth

                                >
                                </CustomTextField>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Quantity
                            </Typography>
                            <Box className="incremen-decrement-block" sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                <IconButton className="increment-sign" size="small" color="red">
                                    <Icon icon="mdi:minus-thick"></Icon>
                                </IconButton>
                                <Typography className="inc-dec-valu" variant="body1" sx={{ mx: 1 }}>1</Typography>
                                <IconButton className="decrement-sign" size="small" color="primary">
                                    <Icon icon="mdi:plus-thick"></Icon>

                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{ fontSize: '22px', mb: 2, mt: 3 }}>
                                Lot #
                            </Typography>
                            <Box className="lot" sx={{ mb: 5 }} >
                                <Icon icon='mdi:truck' fontSize={20} />
                                <CustomTextField
                                    fullWidth
                                >
                                </CustomTextField>
                            </Box>
                            <Box>
                                <></>
                            </Box>
                        </Grid>
                    </Grid>

                </DialogContent>
                <DialogActions className="cus-secondary-greenbtn" sx={{ border: '1px solid rgba(0, 0, 0, 0.05)', pt: 5 }} >
                    <Button variant='contained' color='warning' type='submit'> Add </Button>
                </DialogActions >
            </Dialog >


        </div >
    )
}

export default createSalesOrder
