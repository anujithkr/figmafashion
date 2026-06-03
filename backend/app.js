import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

// Import custom middleware
import { errorHandler } from './middleware/error.js';

// Import routes
import authRoutes from './routes/auth.js';
import productRoutes from './routes/product.js';
import orderRoutes from './routes/order.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. HTTP Request Security (Helmet)
// Adjust Content Security Policy to allow loading images from Unsplash or local
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 2. Enable CORS with credentials support
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

// 3. Logger Middleware for development
if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  app.use(morgan('dev'));
}

// 4. Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 5. Serve static upload folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 6. API Route Registrations
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Base routing check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Boutique API is healthy' });
});

// 7. Global Centralized Error Middleware (must be registered last)
app.use(errorHandler);

export default app;
