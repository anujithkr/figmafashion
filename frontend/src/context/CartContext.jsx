import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('boutique_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('boutique_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Add an item to the cart
  const addToCart = (product, quantity, selectedSize, selectedColor = '') => {
    // Generate a unique ID representing the item config (so size variants don't overlap)
    const cartItemId = `${product._id}-${selectedSize}-${selectedColor}`;
    
    // Get size-specific stock limit
    let stockLimit = 999;
    if (product) {
      if (product.sizeStocks) {
        const val = typeof product.sizeStocks.get === 'function'
          ? product.sizeStocks.get(selectedSize)
          : product.sizeStocks[selectedSize];
        if (val !== undefined && val !== null) {
          stockLimit = Number(val);
        } else {
          stockLimit = product.stock !== undefined ? Number(product.stock) : 999;
        }
      } else {
        stockLimit = product.stock !== undefined ? Number(product.stock) : 999;
      }
    }

    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item.cartItemId === cartItemId);

      if (existingItemIndex > -1) {
        // Update quantity, cap at product stock limit
        const newItems = [...prevItems];
        const newQty = newItems[existingItemIndex].quantity + quantity;
        newItems[existingItemIndex].quantity = Math.min(newQty, stockLimit);
        return newItems;
      } else {
        // Add new item config, cap at product stock limit
        return [
          ...prevItems,
          {
            cartItemId,
            product: product._id,
            name: product.name,
            price: product.discountPrice > 0 ? product.discountPrice : product.price,
            image: product.images[0],
            selectedSize,
            selectedColor,
            quantity: Math.min(quantity, stockLimit),
            stock: stockLimit // Persist stock limit
          }
        ];
      }
    });
  };

  // Remove an item by cartItemId
  const removeFromCart = (cartItemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.cartItemId !== cartItemId));
  };

  // Update item quantity
  const updateQuantity = (cartItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.cartItemId === cartItemId) {
          const maxStock = item.stock !== undefined ? item.stock : 999;
          return { ...item, quantity: Math.min(Number(quantity), maxStock) };
        }
        return item;
      })
    );
  };

  // Clear all cart items
  const clearCart = () => {
    setCartItems([]);
  };

  // Derived states
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
export default CartContext;
