import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ShopLayout = () => {
  const { cartItems, cartCount, cartTotal, removeFromCart, updateQuantity } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('/products?checkout=true'); // Redirects to product catalog/details, or directly to a checkout page. Let's make it go to products where details are. Better, if they click checkout, let's open details or create a quick order modal.
    // For now, let's direct to checkout page if we create one, or we can handle checkout right in the cart drawer!
    // Yes! Let's allow checkout (entering shipping info) right inside a dedicated section, or direct them to products. Let's navigate to '/checkout' if they have items.
    navigate('/products');
  };

  return (
    <div className="flex flex-col min-h-screen bg-boutique-50 text-neutral-800 font-sans">
      
      {/* 1. Header/Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-boutique-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-2xl sm:text-3xl font-playfair font-bold tracking-wider text-neutral-900 hover:text-boutique-gold-dark transition-colors">
                E L E G A N C E
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-sm font-medium tracking-widest uppercase hover:text-boutique-gold transition-colors py-2">
                Home
              </Link>
              <Link to="/products" className="text-sm font-medium tracking-widest uppercase hover:text-boutique-gold transition-colors py-2">
                Collection
              </Link>
              <Link to="/products?category=Dresses" className="text-sm font-medium tracking-widest uppercase hover:text-boutique-gold transition-colors py-2">
                Dresses
              </Link>
              <Link to="/products?category=Accessories" className="text-sm font-medium tracking-widest uppercase hover:text-boutique-gold transition-colors py-2">
                Accessories
              </Link>
            </nav>

            {/* Utility Actions */}
            <div className="flex items-center space-x-4 sm:space-x-6">
              {/* Bag / Cart Icon */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-neutral-700 hover:text-boutique-gold transition-colors focus:outline-none"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="h-6 sm:h-7 w-6 sm:w-7 stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-semibold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-neutral-900 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-neutral-700 hover:text-boutique-gold transition-colors focus:outline-none"
                aria-label="Toggle Menu"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-boutique-100 animate-fade-in">
            <div className="px-4 pt-2 pb-6 space-y-3">
              <Link 
                to="/" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium tracking-widest uppercase text-neutral-800 hover:text-boutique-gold hover:bg-boutique-50 rounded"
              >
                Home
              </Link>
              <Link 
                to="/products" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium tracking-widest uppercase text-neutral-800 hover:text-boutique-gold hover:bg-boutique-50 rounded"
              >
                Collection
              </Link>
              <Link 
                to="/products?category=Dresses" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium tracking-widest uppercase text-neutral-800 hover:text-boutique-gold hover:bg-boutique-50 rounded"
              >
                Dresses
              </Link>
              <Link 
                to="/products?category=Accessories" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium tracking-widest uppercase text-neutral-800 hover:text-boutique-gold hover:bg-boutique-50 rounded"
              >
                Accessories
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* 3. Footer */}
      <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-900 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="space-y-4">
            <h3 className="text-xl font-playfair font-semibold tracking-wider text-white">ELEGANCE</h3>
            <p className="text-sm leading-relaxed max-w-xs text-neutral-500">
              A curated boutique offering premium quality fashion garments and accessories designed for modern sophistication.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-widest uppercase text-white mb-6">Collections</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/products?category=Dresses" className="hover:text-white transition-colors">Dresses</Link></li>
              <li><Link to="/products?category=Tops" className="hover:text-white transition-colors">Tops & Blouses</Link></li>
              <li><Link to="/products?category=Bottoms" className="hover:text-white transition-colors">Bottoms</Link></li>
              <li><Link to="/products?category=Accessories" className="hover:text-white transition-colors">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-widest uppercase text-white mb-6">Customer Care</h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">WhatsApp Order Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-widest uppercase text-white mb-6">Contact</h4>
            <p className="text-sm leading-relaxed text-neutral-500 mb-2">
              Questions? Chat with our stylist on WhatsApp.
            </p>
            <p className="text-sm font-medium text-boutique-gold hover:underline">
              <a href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_PHONE_NUMBER || '919876543210'}`} target="_blank" rel="noopener noreferrer">
                WhatsApp Live Styling
              </a>
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-neutral-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-600">
          <p>&copy; {new Date().getFullYear()} Elegance Boutique. All Rights Reserved.</p>
          <div className="mt-4 sm:mt-0 flex space-x-6">
            <Link to="/admin" className="hover:text-neutral-400 transition-colors">Admin Dashboard</Link>
          </div>
        </div>
      </footer>

      {/* 4. Sliding Cart Drawer Overlay */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <div 
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
          ></div>

          <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
            {/* Drawer Content */}
            <div className="w-screen max-w-md bg-white flex flex-col shadow-2xl h-full animate-slide-up">
              
              {/* Drawer Header */}
              <div className="px-6 py-6 border-b border-boutique-100 flex items-center justify-between">
                <h2 className="text-xl font-playfair font-semibold text-neutral-900">Shopping Bag ({cartCount})</h2>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-950 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Drawer Scrollable Items */}
              <div className="flex-grow overflow-y-auto px-6 py-4 space-y-6">
                {cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
                    <ShoppingBag className="h-12 w-12 stroke-[1] text-neutral-300" />
                    <p className="text-neutral-500 font-medium font-playfair">Your shopping bag is empty.</p>
                    <Link 
                      to="/products"
                      onClick={() => setIsCartOpen(false)}
                      className="text-xs font-semibold uppercase tracking-widest text-boutique-gold hover:text-boutique-gold-dark"
                    >
                      Shop the Collection
                    </Link>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.cartItemId} className="flex space-x-4 border-b border-boutique-50 pb-6">
                      <img 
                        src={item.image.startsWith('/uploads/') ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${item.image}` : item.image}
                        alt={item.name} 
                        className="h-24 w-20 object-cover bg-boutique-50 rounded"
                      />
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between text-sm font-medium text-neutral-900">
                            <h3>{item.name}</h3>
                            <p className="ml-4 font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                          </div>
                          <p className="mt-1 text-xs text-neutral-500">
                            Size: {item.selectedSize} {item.selectedColor && `| Color: ${item.selectedColor}`}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          {/* Quantity Counter */}
                          <div className="flex items-center border border-boutique-200 rounded">
                            <button 
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="px-2 py-1 text-neutral-500 hover:text-neutral-950 font-bold"
                            >
                              -
                            </button>
                            <span className="px-2 text-neutral-900 font-medium">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="px-2 py-1 text-neutral-500 hover:text-neutral-950 font-bold"
                            >
                              +
                            </button>
                          </div>

                          {/* Delete Item */}
                          <button 
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-red-500 hover:text-red-700 flex items-center space-x-1"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Sticky Footer Checkout */}
              {cartItems.length > 0 && (
                <div className="border-t border-boutique-100 px-6 py-6 space-y-6 bg-boutique-50">
                  <div className="flex justify-between text-base font-semibold text-neutral-900 font-playfair">
                    <p>Subtotal</p>
                    <p>₹{cartTotal.toFixed(2)}</p>
                  </div>
                  <p className="text-xs text-neutral-500 leading-normal">
                    Shipping is calculated at checkout. Click checkout to fill details and place your order securely on WhatsApp.
                  </p>
                  <button 
                    onClick={handleCheckoutClick}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-neutral-900 text-white font-medium text-sm uppercase tracking-widest hover:bg-boutique-gold-dark transition-colors duration-300 rounded"
                  >
                    <span>Checkout Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ShopLayout;
