import express from 'express';
import { 
  createOrder, 
  getOrderById, 
  updateOrderToSent, 
  getOrders, 
  updateOrderStatus, 
  getOrderStats 
} from '../controllers/order.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Public routes for checkout
router.post('/', createOrder);
router.get('/:id', getOrderById);
router.put('/:id/whatsapp', updateOrderToSent); // Toggles WhatsApp redirect flag

// Admin-only order monitoring routes
router.get('/', protect, admin, getOrders);
router.get('/dashboard/stats', protect, admin, getOrderStats);
router.put('/:id/status', protect, admin, updateOrderStatus);

export default router;
