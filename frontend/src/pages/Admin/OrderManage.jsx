import React, { useEffect, useState } from 'react';
import { ClipboardList, Phone, MapPin, ExternalLink, Loader2, MessageSquare, X } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const MOCK_PRODUCTS = {
  'mock-1': { _id: 'mock-1', name: 'Aurelia Silk Slip Dress', price: 180, discountPrice: 150, description: 'Elevate your wardrobe with the elegant Aurelia Silk Slip Dress. Handcrafted from lightweight, breathable pure mulberry silk, this dress features a delicate cowl neckline and adjustable criss-cross straps for a customizable fit. Perfect for high-society evenings or casual summer elegance.', images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'], category: 'Dresses', sizes: ['S', 'M', 'L'], colors: ['Blush', 'Champagne', 'Midnight Black'], stock: 8 },
  'mock-2': { _id: 'mock-2', name: 'Linen Belted Jumpsuit', price: 145, discountPrice: 0, description: 'Crafted from premium European organic flax, this linen belted jumpsuit delivers effortless styling. Features double-breasted buttoning, wide-leg flow, and a matching fabric belt to cinch the waist. Perfect for holiday resort settings.', images: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'], category: 'Dresses', sizes: ['M', 'L'], colors: ['Natural Sand', 'Olive'], stock: 5 },
  'mock-3': { _id: 'mock-3', name: 'Victorian Lace Blouse', price: 95, discountPrice: 75, description: 'Featuring intricate crochet trims, a high collar neckline, and billowed balloon sleeves, this romantic blouse is cut from textured cotton dobby. A versatile fashion statement that transitions from boardroom to evening dining.', images: ['https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600'], category: 'Tops', sizes: ['XS', 'S', 'M'], colors: ['Ivory Cream'], stock: 12 },
  'mock-4': { _id: 'mock-4', name: 'Pearl Drop Hoop Earrings', price: 45, discountPrice: 0, description: 'Timeless style encapsulated. Handcrafted sterling silver hoops dipped in 18k gold plate, suspending genuine freshwater Baroque pearls. Since no two pearls are alike, each pair is uniquely yours.', images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600'], category: 'Accessories', sizes: ['One Size'], colors: ['Gold'], stock: 15 },
};

const OrderManage = () => {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(''); // Empty string for all
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productModalLoading, setProductModalLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      if (data.success && data.orders.length > 0) {
        setOrders(data.orders);
      } else {
        // Fallback mock orders list
        setOrders([
          {
            _id: 'ord-1',
            orderNumber: 'ELEG-20260603-1204',
            createdAt: '2026-06-03T09:12:00Z',
            totalPrice: 330.00,
            status: 'pending',
            whatsappSent: true,
            shippingDetails: { name: 'Sarah Miller', phone: '919876543210', address: 'Apartment 4B, 88 Park Avenue', city: 'London', postalCode: 'W1A 1AA' },
            orderItems: [
              { product: 'mock-1', name: 'Aurelia Silk Slip Dress', quantity: 2, price: 150, selectedSize: 'S', selectedColor: 'Blush', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600' },
              { product: 'mock-4', name: 'Pearl Drop Hoop Earrings', quantity: 1, price: 30, selectedSize: 'One Size', selectedColor: 'Gold', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600' }
            ]
          },
          {
            _id: 'ord-2',
            orderNumber: 'ELEG-20260602-5509',
            createdAt: '2026-06-02T14:45:00Z',
            totalPrice: 145.00,
            status: 'confirmed',
            whatsappSent: true,
            shippingDetails: { name: 'Elena Rostova', phone: '7912345678', address: 'Street Griboyedova 12, App 18', city: 'Saint Petersburg', postalCode: '191186' },
            orderItems: [
              { product: 'mock-2', name: 'Linen Belted Jumpsuit', quantity: 1, price: 145, selectedSize: 'M', selectedColor: 'Natural Sand', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600' }
            ]
          },
          {
            _id: 'ord-3',
            orderNumber: 'ELEG-20260601-3829',
            createdAt: '2026-06-01T11:00:00Z',
            totalPrice: 75.00,
            status: 'shipped',
            whatsappSent: false,
            shippingDetails: { name: 'Chloe Laurent', phone: '339876543', address: 'Rue de la Pompe 45', city: 'Paris', postalCode: '75116' },
            orderItems: [
              { product: 'mock-3', name: 'Victorian Lace Blouse', quantity: 1, price: 75, selectedSize: 'M', selectedColor: 'Ivory Cream', image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600' }
            ]
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      if (!id.startsWith('ord-')) {
        await api.put(`/orders/${id}/status`, { status: newStatus });
      }
      setOrders((prev) => 
        prev.map((order) => order._id === id ? { ...order, status: newStatus } : order)
      );
      toast.success(`Order status updated to ${newStatus}.`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status.');
    }
  };

  // Re-creates the custom checkout link to let the admin message the user again on WhatsApp
  const handleContactCustomer = (order) => {
    const shopNumber = order.shippingDetails.phone;
    let message = `Hello ${order.shippingDetails.name}, this is Elegance Boutique styling assistant. We are following up regarding your order: *${order.orderNumber}* totaling *₹${order.totalPrice.toFixed(2)}*.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${shopNumber}?text=${encoded}`, '_blank');
  };

  const handleProductClick = async (e, productId) => {
    e.preventDefault();
    if (!productId) return;
    
    setProductModalLoading(true);
    try {
      if (productId.startsWith('mock-')) {
        const mockDetails = MOCK_PRODUCTS[productId];
        if (mockDetails) {
          setSelectedProduct(mockDetails);
        } else {
          toast.error('Mock product details not found.');
        }
      } else {
        const { data } = await api.get(`/products/${productId}`);
        if (data.success) {
          setSelectedProduct(data.product);
        } else {
          toast.error('Failed to retrieve product details.');
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Failed to load product details.');
    } finally {
      setProductModalLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    // Apply status filter first
    if (filter && order.status !== filter) return false;
    
    // Apply search query filter
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    
    // Match order number
    const matchesOrderNumber = order.orderNumber && order.orderNumber.toLowerCase().includes(query);
    // Match database ID of order
    const matchesOrderId = order._id && order._id.toLowerCase().includes(query);
    // Match customer name or phone
    const matchesCustomerName = order.shippingDetails && order.shippingDetails.name && order.shippingDetails.name.toLowerCase().includes(query);
    const matchesCustomerPhone = order.shippingDetails && order.shippingDetails.phone && order.shippingDetails.phone.toLowerCase().includes(query);
    
    // Match product name or product ID in ordered items
    const matchesProducts = order.orderItems && order.orderItems.some((item) => {
      const matchesItemName = item.name && item.name.toLowerCase().includes(query);
      const matchesProductId = item.product && item.product.toLowerCase().includes(query);
      return matchesItemName || matchesProductId;
    });
    
    return matchesOrderNumber || matchesOrderId || matchesCustomerName || matchesCustomerPhone || matchesProducts;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Header Filter Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-playfair font-bold text-neutral-900">Boutique Orders Desk ({filteredOrders.length})</h2>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Filter status:</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-neutral-300 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-boutique-gold bg-white text-neutral-700"
          >
            <option value="">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm flex items-center">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders by Order # (e.g. ELEG-20260603-1930), Customer, Phone, Product ID or Name..."
            className="w-full pl-4 pr-10 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:border-boutique-gold text-neutral-800 placeholder-neutral-400 bg-white"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Orders list cards */}
      {loading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-boutique-gold" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-neutral-200 rounded-xl shadow-sm">
          <p className="text-neutral-500 font-playfair font-medium text-lg">No orders matching this search.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div key={order._id} className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-4 gap-6 p-6">
              
              {/* Col 1: Order Metadata */}
              <div className="space-y-3 lg:border-r lg:border-neutral-100 lg:pr-6">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-neutral-400 font-mono tracking-tight">{order.orderNumber}</span>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-neutral-900">₹{order.totalPrice.toFixed(2)}</p>
                <p className="text-xs text-neutral-400">{new Date(order.createdAt).toLocaleString()}</p>
                
                {/* Status Switcher */}
                <div className="pt-2">
                  <label className="block text-[9px] font-semibold text-neutral-400 uppercase tracking-widest mb-1">Set Status</label>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="w-full border border-neutral-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-boutique-gold bg-white text-neutral-700 font-medium"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Col 2: Customer Address Card */}
              <div className="space-y-2 lg:col-span-1 lg:border-r lg:border-neutral-100 lg:pr-6">
                <h4 className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Shipping Details</h4>
                <div className="text-xs text-neutral-700 space-y-2">
                  <p className="font-semibold text-neutral-900">{order.shippingDetails.name}</p>
                  <p className="flex items-center space-x-1.5">
                    <Phone className="h-3 w-3 text-neutral-450" />
                    <span>{order.shippingDetails.phone}</span>
                  </p>
                  <p className="flex items-start space-x-1.5 leading-normal">
                    <MapPin className="h-3 w-3 text-neutral-450 mt-0.5" />
                    <span>
                      {order.shippingDetails.address}, <br />
                      {order.shippingDetails.city} - {order.shippingDetails.postalCode}
                    </span>
                  </p>
                </div>
              </div>

              {/* Col 3: Cart items ordered list */}
              <div className="space-y-3 lg:col-span-1">
                <h4 className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Garments List</h4>
                <ul className="space-y-3 text-xs divide-y divide-neutral-100">
                  {order.orderItems.map((item, idx) => {
                    const imageUrl = item.image 
                      ? (item.image.startsWith('/uploads/') 
                          ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${item.image}` 
                          : item.image)
                      : null;
                    return (
                      <li key={idx} className="pt-3 pb-3 flex items-center space-x-3 text-neutral-700 first:pt-0 last:pb-0">
                        {imageUrl ? (
                          <img 
                            src={imageUrl} 
                            alt={item.name} 
                            className="w-12 h-16 object-cover rounded border border-neutral-200 flex-shrink-0 bg-neutral-50"
                          />
                        ) : (
                          <div className="w-12 h-16 bg-neutral-100 border border-neutral-200 rounded flex items-center justify-center flex-shrink-0 text-[10px] text-neutral-400 font-medium">
                            No Img
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <button 
                            type="button"
                            onClick={(e) => handleProductClick(e, item.product)}
                            className="font-semibold text-neutral-900 hover:text-boutique-gold hover:underline block truncate text-left w-full focus:outline-none" 
                            title={item.name}
                          >
                            {item.name}
                          </button>
                          <p 
                            className="text-[9px] font-mono text-neutral-400 mt-0.5 select-all cursor-pointer hover:text-neutral-600 transition-colors" 
                            title="Click to copy Product ID" 
                            onClick={() => {
                              navigator.clipboard.writeText(item.product);
                              toast.info('Product ID copied to clipboard!');
                            }}
                          >
                            ID: {item.product}
                          </p>
                          <p className="text-[10px] text-neutral-500 mt-0.5">
                            Size: <span className="font-semibold text-neutral-750">{item.selectedSize}</span>
                            {item.selectedColor && (
                              <>
                                <span className="mx-1">|</span>
                                Color: <span className="font-semibold text-neutral-750">{item.selectedColor}</span>
                              </>
                            )}
                          </p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            Unit Price: <span className="font-medium text-neutral-600">₹{item.price ? Number(item.price).toFixed(2) : '0.00'}</span>
                          </p>
                        </div>
                        <span className="flex-shrink-0 font-mono font-semibold text-neutral-800 bg-neutral-100 px-2 py-1 rounded text-[10px]">
                          {item.quantity}x
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Col 4: Action button linkouts */}
              <div className="flex flex-col justify-end space-y-2 lg:col-span-1">
                <span className={`text-[10px] font-semibold uppercase tracking-widest text-center ${
                  order.whatsappSent ? 'text-green-600' : 'text-neutral-400'
                }`}>
                  {order.whatsappSent ? 'Checkout Redirection Completed' : 'Skipped WhatsApp Checkout'}
                </span>
                
                <button
                  onClick={() => handleContactCustomer(order)}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-neutral-900 text-white hover:bg-boutique-gold text-xs font-semibold uppercase tracking-widest rounded-lg transition-colors"
                >
                  <MessageSquare className="h-4 w-4 text-green-400 fill-green-400" />
                  <span>Chat Customer</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* 3. Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            onClick={() => setSelectedProduct(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          ></div>

          {/* Modal Container */}
          <div className="relative bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl flex flex-col z-10 max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-boutique-gold">
                  {selectedProduct.category}
                </span>
                <h3 className="text-base font-playfair font-bold text-neutral-900 mt-0.5">
                  Garment Blueprint
                </h3>
              </div>
              <button 
                onClick={() => setSelectedProduct(null)} 
                className="p-1.5 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-neutral-400 hover:text-neutral-700" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Product Images Scroll */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">Design Showroom</span>
                {selectedProduct.images && selectedProduct.images.length > 0 ? (
                  <div className="flex space-x-3 overflow-x-auto pb-2">
                    {selectedProduct.images.map((img, index) => {
                      const imgUrl = img.startsWith('/uploads/') 
                        ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${img}` 
                        : img;
                      return (
                        <img 
                          key={index} 
                          src={imgUrl} 
                          alt={`${selectedProduct.name}-${index}`} 
                          className="w-32 h-44 object-cover rounded-lg border border-neutral-200 flex-shrink-0"
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="w-full h-44 bg-neutral-50 border border-neutral-200 rounded-lg flex items-center justify-center text-xs text-neutral-400">
                    No Images Available
                  </div>
                )}
              </div>

              {/* Product info */}
              <div className="space-y-2">
                <h2 className="text-xl font-playfair font-bold text-neutral-900">
                  {selectedProduct.name}
                </h2>
                <p 
                  className="text-[10px] font-mono text-neutral-400 select-all cursor-pointer hover:text-neutral-600 transition-colors" 
                  title="Click to copy Product ID" 
                  onClick={() => {
                    navigator.clipboard.writeText(selectedProduct._id);
                    toast.info('Product ID copied to clipboard!');
                  }}
                >
                  ID: {selectedProduct._id}
                </p>
                
                {/* Price & Stock */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center space-x-3">
                    {selectedProduct.discountPrice > 0 ? (
                      <>
                        <span className="text-lg font-semibold text-neutral-900">
                          ₹{selectedProduct.discountPrice.toFixed(2)}
                        </span>
                        <span className="text-sm line-through text-neutral-400">
                          ₹{selectedProduct.price.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="text-lg font-semibold text-neutral-900">
                        ₹{selectedProduct.price ? Number(selectedProduct.price).toFixed(2) : '0.00'}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    selectedProduct.stock === 0 ? 'bg-red-100 text-red-800' :
                    selectedProduct.stock <= 5 ? 'bg-orange-100 text-orange-850' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {selectedProduct.stock} in stock
                  </span>
                </div>
              </div>

              <hr className="border-neutral-100" />

              {/* Description */}
              <div className="space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">Silhouette Details</span>
                <p className="text-xs text-neutral-600 leading-relaxed font-light">
                  {selectedProduct.description || 'No description provided.'}
                </p>
              </div>

              {/* Specs: Sizes and Colors */}
              <div className="grid grid-cols-2 gap-4">
                {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">Sizes</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedProduct.sizes.map((s) => (
                        <span key={s} className="bg-neutral-100 text-neutral-800 text-[10px] font-semibold px-2 py-1 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">Colors</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedProduct.colors.map((c) => (
                        <span key={c} className="bg-neutral-100 text-neutral-800 text-[10px] font-semibold px-2 py-1 rounded">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50/50 flex justify-end">
              <button 
                onClick={() => setSelectedProduct(null)}
                className="py-2 px-4 bg-neutral-900 text-white hover:bg-boutique-gold text-xs font-semibold uppercase tracking-widest rounded-lg transition-colors"
              >
                Close blueprints
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product modal loading state spinner overlay */}
      {productModalLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px]">
          <div className="bg-white p-4 rounded-xl shadow-lg flex items-center space-x-3">
            <Loader2 className="h-5 w-5 animate-spin text-boutique-gold" />
            <span className="text-xs font-medium text-neutral-700">Loading specs...</span>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderManage;
