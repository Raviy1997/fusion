import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // const [addedProducts, setAddedProducts] = useState([]);

    // const handleAddToCartWithTracking = (productData) => {
    //     const isAlreadyAdded = addedProducts.some(item => item.product_number === productData.product_number);

    //     if (isAlreadyAdded) {
    //         toast.error(`Duplicate Item Detected. <br /> Item already added into the cart`);
    //         return false;
    //     }

    //     setAddedProducts(prev => [...prev, productData]);
    //     return true;
    // };
    const [addedProducts, setAddedProducts] = useState([]);

    useEffect(() => {
        const stored = localStorage.getItem('addedProducts');
        if (stored) {
            setAddedProducts(JSON.parse(stored));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('addedProducts', JSON.stringify(addedProducts));
    }, [addedProducts]);

    const handleAddToCartWithTracking = (productData) => {
        const isAlreadyAdded = addedProducts.some(item => item.partId === productData.partId);

        if (isAlreadyAdded) {
            toast.error(`Duplicate Item Detected. <br /> Item already added into the cart`);
            return false;
        }

        setAddedProducts(prev => [...prev, productData]);
        return true;
    };

    const removeFromCart = (partId) => {
        const updated = addedProducts.filter(item => item.partId !== partId);
        setAddedProducts(updated);
        toast.success("Item removed from Sales Order");
    };


    return (
        <CartContext.Provider value={{ addedProducts, handleAddToCartWithTracking }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
