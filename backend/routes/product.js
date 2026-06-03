import express from 'express';
import { 
  getProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} from '../controllers/product.js';
import { protect, admin } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin-only protected CRUD routes with image upload support
router.post('/', protect, admin, uploadMultiple, createProduct);
router.put('/:id', protect, admin, uploadMultiple, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
