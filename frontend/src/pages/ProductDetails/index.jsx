import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { MessageCircle, ShoppingBag, Truck, Info, Check, Loader2 } from 'lucide-react';
import api from '../../api/axios';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Selection states
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  // Checkout modal states
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [shippingForm, setShippingForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        // Handle mock redirects or actual API calls
        if (id.startsWith('mock-')) {
          const mockData = {
            'mock-1': { _id: 'mock-1', name: 'Aurelia Silk Slip Dress', price: 180, discountPrice: 150, description: 'Elevate your wardrobe with the elegant Aurelia Silk Slip Dress. Handcrafted from lightweight, breathable pure mulberry silk, this dress features a delicate cowl neckline and adjustable criss-cross straps for a customizable fit. Perfect for high-society evenings or casual summer elegance.', images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'], category: 'Dresses', sizes: ['S', 'M', 'L'], colors: ['Blush', 'Champagne', 'Midnight Black'], stock: 8 },
            'mock-2': { _id: 'mock-2', name: 'Linen Belted Jumpsuit', price: 145, discountPrice: 0, description: 'Crafted from premium European organic flax, this linen belted jumpsuit delivers effortless styling. Features double-breasted buttoning, wide-leg flow, and a matching fabric belt to cinch the waist. Perfect for holiday resort settings.', images: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'], category: 'Dresses', sizes: ['M', 'L'], colors: ['Natural Sand', 'Olive'], stock: 5 },
            'mock-3': { _id: 'mock-3', name: 'Victorian Lace Blouse', price: 95, discountPrice: 75, description: 'Featuring intricate crochet trims, a high collar neckline, and billowed balloon sleeves, this romantic blouse is cut from textured cotton dobby. A versatile fashion statement that transitions from boardroom to evening dining.', images: ['https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600'], category: 'Tops', sizes: ['XS', 'S', 'M'], colors: ['Ivory Cream'], stock: 12 },
            'mock-4': { _id: 'mock-4', name: 'Pearl Drop Hoop Earrings', price: 45, discountPrice: 0, description: 'Timeless style encapsulated. Handcrafted sterling silver hoops dipped in 18k gold plate, suspending genuine freshwater Baroque pearls. Since no two pearls are alike, each pair is uniquely yours.', images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600'], category: 'Accessories', sizes: ['One Size'], colors: ['Gold'], stock: 15 },
            'mock-5': { _id: 'mock-5', name: 'Tailored Ivory Trousers', price: 110, discountPrice: 0, description: 'Classic trousers cut with a structured high-waist band, pressed front pleats, and straight-leg fit. The perfect foundation for elegant professional wear.', images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600'], category: 'Bottoms', sizes: ['S', 'M', 'L'], colors: ['Ivory', 'Beige'], stock: 6 },
            'mock-6': { _id: 'mock-6', name: 'Classic Oversized Wool Coat', price: 290, discountPrice: 240, description: 'Wrap up in pure warmth. An oversized tailored double-breasted coat made from heavy-weight virgin wool blend. Deep side pockets and notched lapels.', images: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600'], category: 'Outerwear', sizes: ['M', 'L', 'XL'], colors: ['Camel', 'Charcoal'], stock: 4 }
          };
          
          const details = mockData[id];
          if (details) {
            setProduct(details);
            setSelectedSize(details.sizes[0]);
            setSelectedColor(details.colors[0] || '');
            setQuantity(details.stock > 0 ? 1 : 0);
          } else {
            setError('Product not found.');
          }
        } else {
          // Fetch from API
          const { data } = await api.get(`/products/${id}`);
          if (data.success) {
            setProduct(data.product);
            setSelectedSize(data.product.sizes[0]);
            setSelectedColor(data.product.colors[0] || '');
            setQuantity(data.product.stock > 0 ? 1 : 0);
          }
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  // Get stock for currently selected size
  const getSelectedSizeStock = () => {
    if (!product) return 999;
    if (product.sizeStocks) {
      // Check if Map or object
      const val = typeof product.sizeStocks.get === 'function'
        ? product.sizeStocks.get(selectedSize)
        : product.sizeStocks[selectedSize];
      if (val !== undefined && val !== null) {
        return Number(val);
      }
    }
    // Fallback: if sizeStocks is missing but sizes includes this size, fallback to product.stock
    if (product.sizes && product.sizes.includes(selectedSize)) {
      return product.stock !== undefined ? product.stock : 999;
    }
    return 0; // if size not found in product sizes
  };

  // Sync quantity with selected size stock limit changes
  useEffect(() => {
    if (product) {
      const limit = getSelectedSizeStock();
      setQuantity(prev => {
        if (limit === 0) return 0;
        return Math.max(1, Math.min(prev, limit));
      });
    }
  }, [selectedSize, product]);

  const handleAddToBag = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    setMessage('Added to bag successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  // Triggers immediate WhatsApp single product order checkout
  const handleWhatsAppCheckoutSubmit = async (e) => {
    e.preventDefault();
    setCheckoutLoading(true);

    try {
      const orderItems = [
        {
          product: product._id,
          name: product.name,
          quantity: quantity,
          price: product.discountPrice > 0 ? product.discountPrice : product.price,
          selectedSize,
          selectedColor,
          image: product.images[0]
        }
      ];

      const { data } = await api.post('/orders', {
        orderItems,
        shippingDetails: shippingForm
      });

      if (data.success && data.whatsappUrl) {
        // Mark order as sent to whatsapp in database
        await api.put(`/orders/${data.order._id}/whatsapp`);
        
        // Open WhatsApp link in new tab
        window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
        
        setIsCheckoutModalOpen(false);
        navigate('/'); // Redirect back to home
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to process WhatsApp checkout. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader2 className="h-10 w-10 animate-spin text-boutique-gold" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-red-500 font-medium text-lg">{error || 'garment not found.'}</p>
        <button 
          onClick={() => navigate('/products')}
          className="px-6 py-3 bg-neutral-900 text-white font-semibold text-xs tracking-widest uppercase hover:bg-boutique-gold transition-colors"
        >
          Back to Collection
        </button>
      </div>
    );
  }

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const stockLimit = getSelectedSizeStock();
  const isOutOfStock = stockLimit === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-20">
      
      {/* 1. Main product detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        
        {/* Left column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] bg-white rounded overflow-hidden shadow-sm border border-boutique-50">
            <img 
              src={product.images[0].startsWith('/uploads/') ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${product.images[0]}` : product.images[0]} 
              alt={product.name} 
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Right column: Purchase configs */}
        <div className="flex flex-col space-y-8 justify-center">
          
          {/* Header titles */}
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-boutique-gold font-semibold">{product.category}</p>
            <h1 className="text-3xl sm:text-4xl font-playfair font-bold text-neutral-900 tracking-wide">{product.name}</h1>
            
            {/* Price list */}
            <div className="flex items-center space-x-4 pt-2">
              {product.discountPrice > 0 ? (
                <>
                  <span className="text-2xl font-semibold text-neutral-900">₹{product.discountPrice.toFixed(2)}</span>
                  <span className="text-lg line-through text-neutral-400">₹{product.price.toFixed(2)}</span>
                </>
              ) : (
                <span className="text-2xl font-semibold text-neutral-900">₹{product.price.toFixed(2)}</span>
              )}
            </div>
          </div>

          <hr className="border-boutique-100" />

          {/* Description */}
          <p className="text-sm text-neutral-600 leading-relaxed font-light">
            {product.description}
          </p>

          {/* Size Selectors */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">Select Size</span>
            <div className="flex flex-wrap gap-3">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded border transition-all duration-200 ${
                    selectedSize === size
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-boutique-200 hover:border-neutral-900 text-neutral-700'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color selectors (optional) */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">Select Color</span>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-xs font-medium rounded border transition-all duration-200 ${
                      selectedColor === color
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-boutique-200 hover:border-neutral-900 text-neutral-700'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">Quantity</span>
            <div className="flex items-center border border-boutique-200 w-24 rounded">
              <button 
                onClick={() => setQuantity(prev => Math.max(!isOutOfStock ? 1 : 0, prev - 1))}
                disabled={isOutOfStock}
                className="px-3 py-2 text-neutral-500 font-bold hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span className="flex-1 text-center text-sm font-semibold text-neutral-900">{quantity}</span>
              <button 
                onClick={() => setQuantity(prev => Math.min(stockLimit, prev + 1))}
                disabled={isOutOfStock}
                className="px-3 py-2 text-neutral-500 font-bold hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>

          {/* Alert feedback */}
          {message && (
            <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-4 py-3 rounded border border-green-100 text-xs font-medium">
              <Check className="h-4 w-4" />
              <span>{message}</span>
            </div>
          )}

          {/* Purchase Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={handleAddToBag}
              disabled={isOutOfStock}
              className="flex-1 flex items-center justify-center space-x-2 py-4 px-6 border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors duration-300 font-medium text-xs tracking-widest uppercase rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Bag</span>
            </button>
            
            <button
              onClick={() => setIsCheckoutModalOpen(true)}
              disabled={isOutOfStock}
              className="flex-1 flex items-center justify-center space-x-2 py-4 px-6 bg-neutral-900 text-white hover:bg-boutique-gold-dark transition-colors duration-300 font-medium text-xs tracking-widest uppercase rounded shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MessageCircle className="h-4 w-4 fill-green-400 text-green-400" />
              <span>{!isOutOfStock ? 'Buy Via WhatsApp' : 'Sold Out'}</span>
            </button>
          </div>

          {/* Additional details info */}
          <div className="flex space-x-8 text-xs text-neutral-500 pt-4">
            <div className="flex items-center space-x-2">
              <Truck className="h-4 w-4 text-boutique-gold" />
              <span>Fast Worldwide Delivery</span>
            </div>
            <div className="flex items-center space-x-2">
              <Info className="h-4 w-4 text-boutique-gold" />
              <span>Stock Status: {!isOutOfStock ? (product.stock !== undefined && product.stock !== null ? `${product.stock} available` : 'In Stock') : 'Sold Out'}</span>
            </div>
          </div>

        </div>

      </div>

      {/* 2. WhatsApp checkout dialog Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div 
            onClick={() => setIsCheckoutModalOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          ></div>

          {/* Dialog Container */}
          <div className="relative bg-white w-full max-w-lg rounded-xl overflow-hidden shadow-2xl p-6 md:p-8 animate-slide-up z-10 max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-playfair font-bold text-neutral-950">WhatsApp Order Details</h2>
              <p className="text-xs text-neutral-400 mt-1">Provide shipping details to finalize checkout. Click submit to redirect to styling desk.</p>
            </div>

            <form onSubmit={handleWhatsAppCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-neutral-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={shippingForm.name}
                  onChange={(e) => setShippingForm({ ...shippingForm, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-neutral-500 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={shippingForm.phone}
                  onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })}
                  placeholder="+1 234 567 890"
                  className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-neutral-500 mb-1">Shipping Address</label>
                <input
                  type="text"
                  required
                  value={shippingForm.address}
                  onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                  placeholder="123 Fashion Ave, Suite 4B"
                  className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-neutral-500 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={shippingForm.city}
                    onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                    placeholder="New York"
                    className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-neutral-500 mb-1">Postal Code</label>
                  <input
                    type="text"
                    required
                    value={shippingForm.postalCode}
                    onChange={(e) => setShippingForm({ ...shippingForm, postalCode: e.target.value })}
                    placeholder="10001"
                    className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-boutique-100 flex items-center justify-between font-playfair font-semibold text-neutral-900 text-sm">
                <span>Total Amount:</span>
                <span>₹{(finalPrice * quantity).toFixed(2)}</span>
              </div>

              <button
                type="submit"
                disabled={checkoutLoading}
                className="w-full flex items-center justify-center space-x-2 py-3 bg-neutral-950 text-white hover:bg-boutique-gold font-semibold text-xs tracking-widest uppercase rounded shadow-lg transition-colors duration-300 disabled:opacity-50"
              >
                {checkoutLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Processing Redirect...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4 text-green-400 fill-green-400" />
                    <span>Generate WhatsApp Invoice</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;
