import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {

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

    const removeFromCart = (partId, numOfItem) => {
        if (numOfItem === 'one') {
            const updated = addedProducts.filter(item => parseInt(item.partId) !== parseInt(partId));
            setAddedProducts(updated);
            localStorage.setItem('addedProducts', JSON.stringify(updated));
        } else {
            setAddedProducts([]);
            localStorage.setItem('addedProducts', JSON.stringify([]));
        }
        // toast.success("Item removed from Sales Order");
    };


    const values = {
        addedProducts,
        handleAddToCartWithTracking,
        removeFromCart
    }
    return (
        <CartContext.Provider value={values}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
