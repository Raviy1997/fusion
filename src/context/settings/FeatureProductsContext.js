// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config
import { apiRequest } from 'src/store/apiHelper'

import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';


// ** Defaults
const defaultProvider = {
    featuredProducts: [],
    products: null,
    productsWithPartNumbers: null,
    productInfo: null,
    addedProducts: [],
    loading: true,
    llProductInfo: null,
    fetchFeaturedProducts: () => { },
    saveFeaturedProducts: () => Promise.resolve(),
    fetchProducts: () => Promise.resolve(),
    fetchProductsByPartNumbers: () => Promise.resolve(),
    fetchProductInformation: () => Promise.resolve(),
    addToCartProduct: () => Promise.resolve(),
    removeCartItem: () => Promise.resolve(),
    fetchLapiLockProductDetails: () => Promise.resolve(),
    addToCartLapiLockProduct: () => Promise.resolve(),
    removeLapiLockCartItem: () => Promise.resolve(),
    syncProductTree: () => Promise.resolve(),
    fetchCapCodeProductInformation: () => Promise.resolve(),
    fetchCapCodeImplantInfo: () => Promise.resolve(),
    addToCartCapCodeProduct: () => Promise.resolve(),
    removeCapCodeCartItem: () => Promise.resolve(),
    fetchSterileProductInformation: () => Promise.resolve(),
    addToCartSterileProduct: () => Promise.resolve(),
    removeSterileCartItem: () => Promise.resolve(),
    setLoading: () => Boolean
}

const FeaturedProductsContext = createContext(defaultProvider)

const FeaturedProductsProvider = ({ children }) => {
    const [featuredProducts, setFeaturedProducts] = useState([])
    const [products, setProducts] = useState(null)
    const [productsWithPartNumbers, setProductsWithPartNumbers] = useState(null)
    const [productInfo, setProductInfo] = useState(null)
    const [llProductInfo, setLlProductInfo] = useState(null)
    const [loading, setLoading] = useState(false)
    const [addedProducts, setAddedProducts] = useState([]);


    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchFeaturedProducts = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFeaturedProducts,
                method: 'GET',
                token
            })
            setFeaturedProducts(response.data)
        } catch (error) {
            console.error('Error fetching featured products:', error)
        } finally {
            setLoading(false)
        }
    }


    const saveFeaturedProducts = async (data) => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.saveFeaturedProducts,
                method: 'POST',
                token,
                data: data,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            // setFeaturedProducts(response.data)
            toast.success(response?.message)
            setLoading(false)

            return response
        } catch (error) {
            console.error('Error updating featured products:', error)
            setLoading(false)
            toast.error(error.response?.data?.message)
            throw error
        }
    }

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getProducts,
                method: 'GET',
                token
            })
            setProducts(response?.data)
        } catch (error) {
            console.error('Error fetching featured products:', error)
        }
        setLoading(false)
    }


    const fetchProductsByPartNumbers = async (partNumbers = []) => {
        if (!partNumbers.length) return

        setLoading(true)
        try {
            const encodedPartNumbers = `part_numbers=${encodeURIComponent(JSON.stringify(partNumbers))}`

            const response = await apiRequest({
                url: settingsConfig.getProductsWithPartNumbers,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: encodedPartNumbers
            })

            setProductsWithPartNumbers(response)
            setLoading(false)

            return response
        } catch (error) {
            console.error('Error fetching products by part numbers:', error)
            setLoading(false)
            toast.error(error.response?.data?.message)
            throw error
        }
    }

    const fetchProductInformation = async (partNumber, selectedCustomer, selectedFusionFacilityId) => {

        setLoading(true);
        try {
            const urlEncodedData = new URLSearchParams();
            urlEncodedData.append('product_number', partNumber);
            urlEncodedData.append('customer_name', selectedCustomer || null);
            urlEncodedData.append('fusion_facility_id', selectedFusionFacilityId || null);

            const response = await apiRequest({
                url: settingsConfig.getProductInfo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: urlEncodedData.toString()
            });

            if (response.messageCode === 200 && response.messageType === 'success') {
                setProductInfo(response);
            } else {
                toast.error(response?.message)
            }
            setLoading(false);
            return response;
        } catch (error) {
            console.error('Error fetching products by part numbers:', error);
            setLoading(false);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        }
    };

    const addToCartProduct = async (productData) => {
        setLoading(true);
        try {
            const { cart_type, product_type, item_type, partId, product_number, product_name, upc, qty, unit_price, availability, uom, lot_num, note, total_price, default_unit_price, product_image, description } = productData;

            const formData = new URLSearchParams();

            formData.append('cart_type', cart_type);

            if (cart_type === 'cart') {
                formData.append('product_number', product_number);
                formData.append('product_type', '');
                formData.append('item_type', '');
                formData.append('partId', partId);
                formData.append('product_name', '');
                formData.append('upc', '');
                formData.append('qty', '');
                formData.append('unit_price', '');
                formData.append('availability', '');
                formData.append('uom', '');
                formData.append('lot_num', '');
                formData.append('note', '');
                formData.append('total_price', '');
                formData.append('default_unit_price', '');
                formData.append('product_image', product_image);
                formData.append('description', description);
            } else {
                formData.append('product_type', product_type);
                formData.append('item_type', item_type);
                formData.append('partId', partId);
                formData.append('product_number', product_number);
                formData.append('product_name', product_name);
                formData.append('upc', upc);
                formData.append('qty', qty);
                formData.append('unit_price', unit_price);
                formData.append('availability', availability);
                formData.append('uom', uom);
                formData.append('lot_num', lot_num);
                formData.append('note', note);
                formData.append('total_price', total_price);
                formData.append('default_unit_price', default_unit_price);
                formData.append('product_image', product_image);
            }
            formData.append('order_id', productData?.order_id || productData?.so_num || '');


            const response = await apiRequest({
                url: settingsConfig.addToCartProduct,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                setLoading(false);
                toast.success(response?.message || 'Product added to cart successfully');
                return response;
            } else {
                setLoading(false);
                toast.error(response?.message || 'Failed to add product to cart');
            }
        } catch (error) {
            console.error('Error adding product to cart:', error);
            setLoading(false);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const removeCartItem = async (productNumber, partId, numOfItem, cartType, soNum) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            if (numOfItem === 'all') {
                formData.append('cart_type', cartType)
                formData.append('num_of_item', numOfItem)
            }
            else {
                if (cartType === 'cart') {
                    formData.append('part_number', productNumber)
                    formData.append('cart_type', cartType)
                    formData.append('num_of_item', numOfItem)
                    formData.append('partId', partId)
                } else {
                    formData.append('cart_type', cartType)
                    formData.append('num_of_item', numOfItem)
                    formData.append('product_number', productNumber)
                }
            }
            formData.append('order_id', soNum || '')

            const response = await apiRequest({
                url: settingsConfig.addToCartProduct,
                method: 'DELETE',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                setLoading(false);
                toast.success(response?.message || 'Product added to cart successfully');
            } else {
                setLoading(false);
                toast.error(response?.message || 'Failed to add product to cart');
            }
            setAddedProducts([])
            return response
        } catch (error) {
            console.error('Error removing cart items:', error)
            toast.error(error.response?.data?.message || 'Failed to clear cart')
            throw error
        } finally {
            setLoading(false)
        }

    }

    const fetchLapiLockProductDetails = async (...args) => {
        setLoading(true);

        try {
            let productNumber, customerName, itemLine = 'No', products = null, fusionFacilityId;

            if (typeof args[0] === 'object') {
                ({ productNumber, customerName, itemLine = 'No', products = null, fusionFacilityId } = args[0]);
            } else {
                [productNumber, customerName, itemLine = 'No', products = null, fusionFacilityId] = args;
            }

            let response;

            if (productNumber && !products) {
                const params = new URLSearchParams({
                    product_number: productNumber,
                    customer_name: customerName || '- Select Facility -',
                    item_line: itemLine || 'No',
                    fusion_facility_id: fusionFacilityId
                });

                response = await apiRequest({
                    url: `${settingsConfig.getLapiLockProductDetails}?${params.toString()}`,
                    method: 'GET',
                    token
                });

            } else if (Array.isArray(products)) {
                const formData = new URLSearchParams();
                formData.append('itemLine', itemLine || 'Yes');
                formData.append('customer_name', customerName || '- Select Facility -');
                formData.append('products', JSON.stringify(products));
                formData.append('fusion_facility_id', fusionFacilityId);

                response = await apiRequest({
                    url: settingsConfig.getLapiLockProductDetails,
                    method: 'POST',
                    token,
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    data: formData.toString()
                });
            } else {
                throw new Error('Invalid parameters passed to fetchLapiLockProductDetails.');
            }
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // toast.success(response?.message || 'Product details fetched successfully');
                setLlProductInfo(response?.data)
            } else {
                toast.error(response?.message || 'Failed to fetch product details');
            }
            return response;
        } catch (error) {
            console.error('Error fetching LAPI lock product details:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch product details');
        } finally {
            setLoading(false);
        }
    }


    const addToCartLapiLockProduct = async (cartItems, submissionType, soNum) => {
        setLoading(true);

        const formData = new URLSearchParams();
        formData.append('cart_items', JSON.stringify(cartItems));
        formData.append('submission_type', submissionType);
        formData.append('so_num', soNum || '');

        try {
            const response = await apiRequest({
                url: settingsConfig.addToCartLapiLockProduct,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                toast.success(response?.message || 'Product added to cart successfully');
                return response;
            } else {
                toast.error(response?.message || 'Failed to add product to cart');
            }
        } catch (error) {
            console.error('Error adding product to cart:', error);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const removeLapiLockCartItem = async ({
        productNumbers = [],
        submissionType = '',
        soNum = ''
    }) => {
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('submission_type', submissionType);
            formData.append('so_num', soNum);

            formData.append('product_numbers', JSON.stringify(productNumbers));

            const response = await apiRequest({
                url: settingsConfig.addToCartLapiLockProduct,
                method: 'DELETE',
                data: formData,
                token,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message);
            } else {
                toast.error(response?.message)
            }
            return response;
        } catch (error) {
            console.error('Error updating LapiLock items:', error);
            toast.error(error.response?.data?.message || 'Failed to update items');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const syncProductTree = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.syncProductTree,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
            }
        } catch (error) {
            console.error('Error fetching featured products:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchCapCodeProductInformation = async (partNumber, selectedCustomer, selectedDivision, selectedFusionFacilityId) => {
        setLoading(true)

        try {
            const queryParams = new URLSearchParams({
                sku: partNumber,
                customer_name: selectedCustomer || null,
                division_id: selectedDivision,
                fusion_facility_id: selectedFusionFacilityId || null
            });

            const response = await apiRequest({
                url: `${settingsConfig.getCapCodeProductInfo}?${queryParams.toString()}`,
                method: 'GET',
                token
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                setLoading(false);
                return response;
            } else {
                toast.error(response?.message || 'Failed to fetch product information');
            }
        } catch (error) {
            console.error('Error fetching products by part numbers:', error);
            setLoading(false);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const fetchCapCodeImplantInfo = async (partNumber, facilityId) => {
        setLoading(true);

        try {
            const queryParams = new URLSearchParams({
                product_number: partNumber,
                fusion_facility_id: facilityId
            });

            const response = await apiRequest({
                url: `${settingsConfig.getCapCodeImplantInfo}?${queryParams.toString()}`,
                method: 'GET',
                token
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                setLoading(false);
                return response;
            } else {
                toast.error(response?.message || 'Failed to fetch implant information');
            }

        } catch (error) {
            console.error('Error fetching implant info:', error);
            setLoading(false);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const addToCartCapCodeProduct = async (cartItems, submissionType, soNum) => {
        setLoading(true);

        const formData = new URLSearchParams();
        formData.append('cart_items', JSON.stringify(cartItems));
        formData.append('submission_type', submissionType);
        formData.append('so_num', soNum || '');

        try {
            const response = await apiRequest({
                url: settingsConfig.addToCartCapCodeProduct,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                toast.success(response?.message || 'Product added to cart successfully');
                return response;
            } else {
                toast.error(response?.message || 'Failed to add product to cart');
            }
        } catch (error) {
            console.error('Error adding product to cart:', error);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const removeCapCodeCartItem = async ({
        productNumbers = [],
        submissionType = '',
        soNum = ''
    }) => {
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('submission_type', submissionType);
            formData.append('so_num', soNum);

            formData.append('product_numbers', JSON.stringify(productNumbers));

            const response = await apiRequest({
                url: settingsConfig.addToCartCapCodeProduct,
                method: 'DELETE',
                data: formData,
                token,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message);
            } else {
                toast.error(response?.message)
            }
            return response;
        } catch (error) {
            console.error('Error updating LapiLock items:', error);
            toast.error(error.response?.data?.message || 'Failed to update items');
            throw error;
        } finally {
            setLoading(false);
        }
    };


    const removeSterileCartItem = async ({
        productNumbers = [],
        submissionType = '',
        soNum = ''
    }) => {
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('submission_type', submissionType);
            formData.append('so_num', soNum);

            formData.append('product_numbers', JSON.stringify(productNumbers));

            const response = await apiRequest({
                url: settingsConfig.addToCartSterileProduct,
                method: 'DELETE',
                data: formData,
                token,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message);
            } else {
                toast.error(response?.message)
            }
            return response;
        } catch (error) {
            console.error('Error updating LapiLock items:', error);
            toast.error(error.response?.data?.message || 'Failed to update items');
            throw error;
        } finally {
            setLoading(false);
        }
    };


    const fetchSterileProductInformation = async (partNumber, selectedCustomer, selectedFusionFacilityId) => {
        setLoading(true);
        try {
            const urlEncodedData = new URLSearchParams();
            urlEncodedData.append('sterile_sku', partNumber);
            // urlEncodedData.append('customer_name', selectedCustomer || null);
            urlEncodedData.append('fusion_facility_id', selectedFusionFacilityId || null);

            const response = await apiRequest({
                url: settingsConfig.getSterileProductInfo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: urlEncodedData.toString()
            });

            if (response.messageCode === 200 && response.messageType === 'success') {
                setProductInfo(response);
            } else {
                toast.error(response?.message)
            }
            return response;
        } catch (error) {
            console.error('Error fetching products by part numbers:', error);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const addToCartSterileProduct = async (productData, submissionType, soNum) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();

            formData.append('sterile_items', JSON.stringify(productData));
            formData.append('submission_type', submissionType);
            formData.append('so_num', soNum || '');
            // formData.append('order_id', productData?.order_id || productData?.so_num || '');


            const response = await apiRequest({
                url: settingsConfig.addToCartSterileProduct,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductInfo(response);
                toast.success(response?.message || 'Product added to cart successfully');
            } else {
                toast.error(response?.message || 'Failed to add product to cart');
            }
            return response;
        } catch (error) {
            console.error('Error adding product to cart:', error);
            setLoading(false);
            toast.error(error.response?.data?.message || 'Something went wrong');
            throw error;
        } finally {
            setLoading(false);
        }
    };


    const values = {
        featuredProducts,
        products,
        productsWithPartNumbers,
        productInfo,
        loading,
        llProductInfo,
        fetchFeaturedProducts,
        saveFeaturedProducts,
        fetchProducts,
        fetchProductsByPartNumbers,
        fetchProductInformation,
        addToCartProduct,
        removeCartItem,
        fetchLapiLockProductDetails,
        addToCartLapiLockProduct,
        removeLapiLockCartItem,
        syncProductTree,
        fetchCapCodeProductInformation,
        fetchCapCodeImplantInfo,
        addToCartCapCodeProduct,
        removeCapCodeCartItem,
        fetchSterileProductInformation,
        addToCartSterileProduct,
        removeSterileCartItem,
        setLoading
    }


    return <FeaturedProductsContext.Provider value={values}>{children}</FeaturedProductsContext.Provider>
}

export { FeaturedProductsContext, FeaturedProductsProvider }
