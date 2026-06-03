import React, { useEffect, useState } from 'react';
import { ClipboardList, Phone, MapPin, ExternalLink, Loader2, MessageSquare } from 'lucide-react';
import api from '../../api/axios';

const OrderManage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(''); // Empty string for all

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
              { name: 'Aurelia Silk Slip Dress', quantity: 2, price: 150, selectedSize: 'S', selectedColor: 'Blush' },
              { name: 'Pearl Drop Hoop Earrings', quantity: 1, price: 30, selectedSize: 'One Size', selectedColor: 'Gold' }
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
              { name: 'Linen Belted Jumpsuit', quantity: 1, price: 145, selectedSize: 'M', selectedColor: 'Natural Sand' }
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
              { name: 'Victorian Lace Blouse', quantity: 1, price: 75, selectedSize: 'M', selectedColor: 'Ivory Cream' }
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
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status.');
    }
  };

  // Re-creates the custom checkout link to let the admin message the user again on WhatsApp
  const handleContactCustomer = (order) => {
    const shopNumber = order.shippingDetails.phone;
    let message = `Hello ${order.shippingDetails.name}, this is Elegance Boutique styling assistant. We are following up regarding your order: *${order.orderNumber}* totaling *$${order.totalPrice.toFixed(2)}*.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${shopNumber}?text=${encoded}`, '_blank');
  };

  const filteredOrders = filter 
    ? orders.filter(o => o.status === filter)
    : orders;

  return (
    <div className="space-y-6">
      
      {/* 1. Header Filter Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-playfair font-bold text-neutral-900 font-playfair">Boutique Orders Desk</h2>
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

      {/* 2. Orders list cards */}
      {loading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-boutique-gold" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-neutral-200 rounded-xl shadow-sm">
          <p className="text-neutral-500 font-playfair font-medium text-lg">No orders matching this category.</p>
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
                <p className="text-sm font-semibold text-neutral-900">${order.totalPrice.toFixed(2)}</p>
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
                <ul className="space-y-2 text-xs divide-y divide-neutral-50">
                  {order.orderItems.map((item, idx) => (
                    <li key={idx} className="pt-2 flex justify-between items-start text-neutral-700">
                      <div>
                        <span className="font-medium text-neutral-900">{item.name}</span>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          Size: {item.selectedSize} {item.selectedColor && `| Color: ${item.selectedColor}`}
                        </p>
                      </div>
                      <span className="flex-shrink-0 ml-4 font-mono font-medium">{item.quantity}x</span>
                    </li>
                  ))}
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

    </div>
  );
};

export default OrderManage;
