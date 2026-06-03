import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { generateWhatsAppLink } from '../services/whatsapp.js';
import { ErrorResponse } from '../middleware/error.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
export const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingDetails } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return next(new ErrorResponse('No order items provided', 400));
    }

    let calculatedTotalPrice = 0;
    const finalOrderItems = [];

    // Verify products and calculate price
    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      
      if (!dbProduct) {
        return next(new ErrorResponse(`Product not found: ${item.product}`, 404));
      }

      // Check size-specific stock
      const selectedSize = item.selectedSize || 'M';
      let sizeStock = dbProduct.stock; // fallback to overall stock if sizeStocks is empty
      
      if (dbProduct.sizeStocks && dbProduct.sizeStocks.has(selectedSize)) {
        sizeStock = dbProduct.sizeStocks.get(selectedSize);
      } else {
        if (!dbProduct.sizeStocks) {
          dbProduct.sizeStocks = new Map();
        }
        dbProduct.sizeStocks.set(selectedSize, sizeStock);
      }

      if (sizeStock < item.quantity) {
        return next(new ErrorResponse(`Insufficient stock for ${dbProduct.name} (Size ${selectedSize}). Only ${sizeStock} left.`, 400));
      }

      // Deduct stock
      dbProduct.sizeStocks.set(selectedSize, sizeStock - item.quantity);
      dbProduct.stock = Math.max(0, dbProduct.stock - item.quantity);
      await dbProduct.save();

      const itemPrice = dbProduct.discountPrice > 0 ? dbProduct.discountPrice : dbProduct.price;
      calculatedTotalPrice += itemPrice * item.quantity;

      finalOrderItems.push({
        product: item._id || item.product,
        name: dbProduct.name,
        quantity: item.quantity,
        price: itemPrice,
        selectedSize: item.selectedSize || 'M',
        selectedColor: item.selectedColor || '',
        image: dbProduct.images[0] || ''
      });
    }

    // Create order in DB
    const order = await Order.create({
      orderItems: finalOrderItems,
      shippingDetails,
      totalPrice: calculatedTotalPrice,
      user: req.user ? req.user.id : null // Supports optional logged in customer
    });

    // Generate WhatsApp checkout link
    const whatsappUrl = generateWhatsAppLink(order);

    res.status(201).json({
      success: true,
      order,
      whatsappUrl
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID or orderNumber
// @route   GET /api/orders/:id
// @access  Public
export const getOrderById = async (req, res, next) => {
  try {
    // Can search by MongoDB ObjectId or human-readable orderNumber
    const query = req.params.id.startsWith('ELEG-') 
      ? { orderNumber: req.params.id }
      : { _id: req.params.id };

    const order = await Order.findOne(query).populate('user', 'name email');

    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark order WhatsApp redirect as sent
// @route   PUT /api/orders/:id/whatsapp
// @access  Public
export const updateOrderToSent = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    order.whatsappSent = true;
    await order.save();

    res.status(200).json({
      success: true,
      message: 'WhatsApp redirection marked as sent',
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).sort('-createdAt').populate('user', 'name email');

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'confirmed', 'shipped', 'cancelled'].includes(status)) {
      return next(new ErrorResponse('Invalid status type', 400));
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ErrorResponse('Order not found', 404));
    }

    // Restock items if order cancelled
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          const selectedSize = item.selectedSize || 'M';
          if (product.sizeStocks && product.sizeStocks.has(selectedSize)) {
            const currentSizeStock = product.sizeStocks.get(selectedSize) || 0;
            product.sizeStocks.set(selectedSize, currentSizeStock + item.quantity);
          }
          product.stock += item.quantity;
          await product.save();
        }
      }
    }
    // Re-deduct stock if cancelled order is restored
    else if (order.status === 'cancelled' && status !== 'cancelled') {
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          const selectedSize = item.selectedSize || 'M';
          if (product.sizeStocks && product.sizeStocks.has(selectedSize)) {
            const currentSizeStock = product.sizeStocks.get(selectedSize) || 0;
            product.sizeStocks.set(selectedSize, Math.max(0, currentSizeStock - item.quantity));
          }
          product.stock = Math.max(0, product.stock - item.quantity);
          await product.save();
        }
      }
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard order statistics
// @route   GET /api/orders/dashboard/stats
// @access  Private/Admin
export const getOrderStats = async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const completedOrders = await Order.countDocuments({ status: 'confirmed' });
    const shippedOrders = await Order.countDocuments({ status: 'shipped' });
    
    // Aggregate total sales
    const salesResult = await Order.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } }
    ]);
    
    const totalSales = salesResult.length > 0 ? salesResult[0].totalSales : 0;

    // Monthly sales aggregation for chart
    const monthlySales = await Order.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          sales: { $sum: '$totalPrice' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        shippedOrders,
        totalSales,
        monthlySales
      }
    });
  } catch (error) {
    next(error);
  }
};
