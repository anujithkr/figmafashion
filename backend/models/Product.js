import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true,
    maxlength: [100, 'Product name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please add a product price'],
    min: [0, 'Price must be a positive number']
  },
  discountPrice: {
    type: Number,
    default: 0,
    validate: {
      validator: function(value) {
        // Only validate if discountPrice is greater than 0
        return value === 0 || value < this.price;
      },
      message: 'Discount price must be less than regular price'
    }
  },
  images: {
    type: [String],
    required: [true, 'Please upload at least one image'],
    default: []
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Dresses', 'Tops', 'Bottoms', 'Outerwear', 'Accessories', 'New Arrivals'],
    trim: true
  },
  sizes: {
    type: [String],
    enum: ['XS', 'S', 'M', 'L', 'XL', 'One Size'],
    default: ['M']
  },
  colors: {
    type: [String],
    default: []
  },
  sizeStocks: {
    type: Map,
    of: Number,
    default: {}
  },
  stock: {
    type: Number,
    required: [true, 'Please add stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 10
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Product = mongoose.model('Product', productSchema);
export default Product;
