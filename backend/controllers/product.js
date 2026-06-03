import Product from '../models/Product.js';
import { ErrorResponse } from '../middleware/error.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs';

// Helper to upload image to Cloudinary or fallback to local static serving path
const handleImageUpload = async (file) => {
  if (!file) return null;

  // If Cloudinary keys are present, upload to cloud
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'boutique_products',
        transformation: [{ width: 800, height: 1000, crop: 'limit' }]
      });
      
      // Remove temporary file from local server uploads
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (err) {
      console.error('[Cloudinary Upload Failed]', err.message);
      // If upload fails, fallback to serving locally
    }
  }

  // Return local server URL path
  return `/uploads/${file.filename}`;
};

// @desc    Get all products (with optional filtering)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, size, sort, minPrice, maxPrice } = req.query;
    let query = {};

    // Filter by Category
    if (category) {
      query.category = category;
    }

    // Filter by Size
    if (size) {
      query.sizes = size;
    }

    // Filter by Price Range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by Search Keyword
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Execute query
    let apiQuery = Product.find(query);

    // Sorting
    if (sort) {
      const sortBy = sort.split(',').join(' ');
      apiQuery = apiQuery.sort(sortBy);
    } else {
      apiQuery = apiQuery.sort('-createdAt'); // default to newest
    }

    const products = await apiQuery;

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, discountPrice, category, sizes, colors, sizeStocks, stock, isFeatured } = req.body;
    let imageUrls = [];

    // Process files if uploaded
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await handleImageUpload(file);
        if (url) imageUrls.push(url);
      }
    } else if (req.file) {
      const url = await handleImageUpload(req.file);
      if (url) imageUrls.push(url);
    }

    // Fallback placeholder image if none uploaded
    if (imageUrls.length === 0) {
      imageUrls.push('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600');
    }

    const parsedSizes = sizes ? (Array.isArray(sizes) ? sizes : JSON.parse(sizes)) : ['M'];
    let parsedSizeStocks = {};
    if (sizeStocks) {
      parsedSizeStocks = typeof sizeStocks === 'string' ? JSON.parse(sizeStocks) : sizeStocks;
    } else {
      // Default each selected size to a fallback stock count of 10 if not provided
      parsedSizes.forEach(s => {
        parsedSizeStocks[s] = 10;
      });
    }

    const calculatedTotalStock = Object.values(parsedSizeStocks).reduce((sum, qty) => sum + Number(qty), 0);

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice: discountPrice || 0,
      images: imageUrls,
      category,
      sizes: parsedSizes,
      colors: colors ? (Array.isArray(colors) ? colors : JSON.parse(colors)) : [],
      sizeStocks: parsedSizeStocks,
      stock: calculatedTotalStock,
      isFeatured: isFeatured === 'true' || isFeatured === true
    });

    res.status(201).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
    }

    let imageUrls = [...product.images];

    // If new files are uploaded, process and append/replace
    if (req.files && req.files.length > 0) {
      const newUrls = [];
      for (const file of req.files) {
        const url = await handleImageUpload(file);
        if (url) newUrls.push(url);
      }
      if (newUrls.length > 0) {
        imageUrls = newUrls; // Replace images if new ones uploaded
      }
    }

    // Prepare fields for update
    const updateData = { ...req.body };
    if (req.files && req.files.length > 0) {
      updateData.images = imageUrls;
    }
    
    // Parse arrays if they come as string JSON
    if (updateData.sizes && typeof updateData.sizes === 'string') {
      updateData.sizes = JSON.parse(updateData.sizes);
    }
    if (updateData.colors && typeof updateData.colors === 'string') {
      updateData.colors = JSON.parse(updateData.colors);
    }
    if (updateData.sizeStocks) {
      const parsedSizeStocks = typeof updateData.sizeStocks === 'string' ? JSON.parse(updateData.sizeStocks) : updateData.sizeStocks;
      updateData.sizeStocks = parsedSizeStocks;
      updateData.stock = Object.values(parsedSizeStocks).reduce((sum, qty) => sum + Number(qty), 0);
    }

    // Explicitly parse and assign fields so mongoose validators run correctly on save
    if (updateData.name !== undefined) product.name = updateData.name;
    if (updateData.description !== undefined) product.description = updateData.description;
    if (updateData.price !== undefined) product.price = Number(updateData.price);
    
    // Handle empty discountPrice or missing input
    if (updateData.discountPrice !== undefined) {
      product.discountPrice = updateData.discountPrice === '' ? 0 : Number(updateData.discountPrice);
    }
    
    if (updateData.category !== undefined) product.category = updateData.category;
    if (updateData.sizes !== undefined) product.sizes = updateData.sizes;
    if (updateData.colors !== undefined) product.colors = updateData.colors;
    if (updateData.sizeStocks !== undefined) product.sizeStocks = updateData.sizeStocks;
    if (updateData.stock !== undefined) product.stock = Number(updateData.stock);
    if (updateData.isFeatured !== undefined) {
      product.isFeatured = updateData.isFeatured === 'true' || updateData.isFeatured === true;
    }
    if (updateData.images !== undefined) product.images = updateData.images;

    await product.save();

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
    }

    // Delete product images locally if stored locally
    product.images.forEach(imagePath => {
      if (imagePath.startsWith('/uploads/')) {
        const fullPath = `./backend${imagePath}`;
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
    });

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product removed'
    });
  } catch (error) {
    next(error);
  }
};
