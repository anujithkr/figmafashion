import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Loader2, Upload } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const ProductManage = () => {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [category, setCategory] = useState('Dresses');
  const [stock, setStock] = useState(10);
  const [sizes, setSizes] = useState(['M']);
  const [sizeStocks, setSizeStocks] = useState({});
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'One Size'];

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products');
      if (data.success && data.products.length > 0) {
        setProducts(data.products);
      } else {
        // Fallback mock items
        setProducts([
          { _id: 'mock-1', name: 'Aurelia Silk Slip Dress', price: 180, discountPrice: 150, category: 'Dresses', stock: 8, sizes: ['S', 'M', 'L'], images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'] },
          { _id: 'mock-2', name: 'Linen Belted Jumpsuit', price: 145, discountPrice: 0, category: 'Dresses', stock: 5, sizes: ['M', 'L'], images: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'] },
          { _id: 'mock-3', name: 'Victorian Lace Blouse', price: 95, discountPrice: 75, category: 'Tops', stock: 12, sizes: ['XS', 'S', 'M'], images: ['https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600'] }
        ]);
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setEditId(null);
    setName('');
    setDescription('');
    setPrice('');
    setDiscountPrice('');
    setCategory('Dresses');
    setStock(10);
    setSizes(['M']);
    setSizeStocks({ 'M': 10 });
    setIsFeatured(false);
    setImageFiles([]);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product) => {
    setIsEditing(true);
    setEditId(product._id);
    setName(product.name);
    setDescription(product.description || '');
    setPrice(product.price);
    setDiscountPrice(product.discountPrice || '');
    setCategory(product.category);
    setStock(product.stock);
    setSizes(product.sizes || ['M']);
    
    // Handle maps or plain objects for sizeStocks
    const initialSizeStocks = {};
    const productSizes = product.sizes || ['M'];
    if (product.sizeStocks) {
      const isMap = typeof product.sizeStocks.get === 'function';
      productSizes.forEach(s => {
        const val = isMap ? product.sizeStocks.get(s) : product.sizeStocks[s];
        initialSizeStocks[s] = val !== undefined ? val : Math.round(product.stock / productSizes.length);
      });
    } else {
      productSizes.forEach(s => {
        initialSizeStocks[s] = Math.round(product.stock / productSizes.length);
      });
    }
    setSizeStocks(initialSizeStocks);
    
    setIsFeatured(product.isFeatured || false);
    setImageFiles([]); // Keep empty unless editing images
    setIsFormOpen(true);
  };

  const handleSizeToggle = (size) => {
    setSizes((prev) => {
      const nextSizes = prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size];
      setSizeStocks((prevStocks) => {
        const nextStocks = { ...prevStocks };
        if (prev.includes(size)) {
          delete nextStocks[size];
        } else {
          nextStocks[size] = 10;
        }
        return nextStocks;
      });
      return nextSizes;
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        if (!id.startsWith('mock-')) {
          await api.delete(`/products/${id}`);
        }
        setProducts((prev) => prev.filter((p) => p._id !== id));
        toast.success('Product deleted successfully.');
      } catch (err) {
        toast.error('Failed to delete product.');
      }
    }
  };

  const handleFileChange = (e) => {
    setImageFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    try {
      const calculatedTotalStock = Object.values(sizeStocks).reduce((sum, qty) => sum + Number(qty || 0), 0);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('discountPrice', discountPrice || 0);
      formData.append('category', category);
      formData.append('stock', calculatedTotalStock);
      formData.append('sizes', JSON.stringify(sizes));
      formData.append('sizeStocks', JSON.stringify(sizeStocks));
      formData.append('isFeatured', isFeatured);

      // Append image files
      if (imageFiles.length > 0) {
        imageFiles.forEach((file) => {
          formData.append('images', file); // Maps to uploadMultiple array
        });
      }

      const headers = { 'Content-Type': 'multipart/form-data' };

      if (isEditing) {
        if (editId.startsWith('mock-')) {
          // Edit mock locally
          setProducts((prev) =>
            prev.map((p) =>
              p._id === editId
                ? { 
                    ...p, 
                    name, 
                    description, 
                    price: Number(price), 
                    discountPrice: Number(discountPrice || 0), 
                    category, 
                    stock: calculatedTotalStock, 
                    sizes,
                    sizeStocks,
                    isFeatured
                  }
                : p
            )
          );
        } else {
          await api.put(`/products/${editId}`, formData, { headers });
          await fetchInventory();
        }
      } else {
        // Create new item
        if (editId?.startsWith('mock-')) {
          // If we had a mock creation (should not trigger editId)
        } else {
          await api.post('/products', formData, { headers });
          await fetchInventory();
        }
      }

      toast.success(isEditing ? 'Product updated successfully.' : 'Product created successfully.');
      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Failed to submit form.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      product._id.toLowerCase().includes(query) ||
      product.name.toLowerCase().includes(query) ||
      (product.category && product.category.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Header Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-playfair font-bold text-neutral-900">Garment Collections ({filteredProducts.length})</h2>
        <button
          onClick={handleOpenCreate}
          className="flex items-center space-x-2 py-2.5 px-4 bg-neutral-900 text-white hover:bg-boutique-gold text-xs font-semibold uppercase tracking-widest rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Garment</span>
        </button>
      </div>

      {/* Search Filter Bar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm flex items-center">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by ID, Name or Category..."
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

      {/* 2. Product Table */}
      {loading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-boutique-gold" />
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-[10px] uppercase font-bold tracking-widest text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-4">
                      <img
                        src={product.images[0].startsWith('/uploads/') ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${product.images[0]}` : product.images[0]}
                        alt={product.name}
                        className="h-12 w-10 object-cover bg-neutral-100 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-neutral-900">
                      <div>
                        <p className="hover:text-boutique-gold transition-colors">{product.name}</p>
                        <p 
                          className="text-[10px] font-mono text-neutral-400 select-all cursor-pointer mt-0.5 hover:text-neutral-600 transition-colors" 
                          title="Click to copy Product ID" 
                          onClick={() => {
                            navigator.clipboard.writeText(product._id);
                            toast.info('Product ID copied to clipboard!');
                          }}
                        >
                          ID: {product._id}
                        </p>
                        {product.isFeatured && (
                          <span className="inline-block mt-1 text-[8px] font-bold uppercase bg-boutique-gold-light/20 text-boutique-gold-dark px-1.5 py-0.5 rounded">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-500">{product.category}</td>
                    <td className="px-6 py-4 font-semibold text-neutral-900">
                      {product.discountPrice > 0 ? (
                        <div className="text-xs">
                          <p className="text-neutral-900 font-semibold">₹{product.discountPrice}</p>
                          <p className="text-neutral-400 line-through">₹{product.price}</p>
                        </div>
                      ) : (
                        <span>₹{product.price}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        product.stock === 0 ? 'bg-red-100 text-red-800' :
                        product.stock <= 5 ? 'bg-orange-100 text-orange-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {product.stock} left
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 text-neutral-600 hover:text-boutique-gold hover:bg-neutral-100 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="p-1.5 text-neutral-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Sliding Add/Edit Drawer Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          {/* Backdrop */}
          <div 
            onClick={() => setIsFormOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          ></div>

          {/* Form Container */}
          <div className="relative bg-white w-screen max-w-md h-full shadow-2xl flex flex-col z-10 animate-slide-up overflow-y-auto">
            {/* Header */}
            <div className="px-6 py-5 border-b border-neutral-250 flex items-center justify-between">
              <h3 className="text-lg font-playfair font-bold text-neutral-900">
                {isEditing ? 'Edit Garment Details' : 'Add New Garment'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 hover:bg-neutral-100 rounded">
                <X className="h-6 w-6 text-neutral-400 hover:text-neutral-700" />
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aurelia Silk Slip Dress"
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the styling, textile composition, and silhouette cuts..."
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="180"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="150"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800 bg-white"
                  >
                    <option value="Dresses">Dresses</option>
                    <option value="Tops">Tops</option>
                    <option value="Bottoms">Bottoms</option>
                    <option value="Outerwear">Outerwear</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Total Stock (Auto)</label>
                  <input
                    type="number"
                    disabled
                    value={Object.values(sizeStocks).reduce((sum, qty) => sum + Number(qty || 0), 0)}
                    className="w-full border border-neutral-200 bg-neutral-50 rounded px-3 py-2 text-sm text-neutral-500 cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              {/* Sizes Multi-select */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Available Sizes</span>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const isSelected = sizes.includes(size);
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => handleSizeToggle(size)}
                        className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider rounded border transition-colors ${
                          isSelected 
                            ? 'bg-neutral-900 border-neutral-900 text-white' 
                            : 'bg-white border-neutral-300 text-neutral-600 hover:border-neutral-900'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size-specific stock inputs */}
              {sizes.length > 0 && (
                <div className="space-y-3 p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                  <span className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Size Stock Levels</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {sizes.map((size) => (
                      <div key={size} className="space-y-1">
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase">Size {size}</label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={sizeStocks[size] !== undefined ? sizeStocks[size] : 10}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSizeStocks((prev) => ({
                              ...prev,
                              [size]: val === '' ? '' : Math.max(0, Number(val))
                            }));
                          }}
                          className="w-full border border-neutral-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-boutique-gold text-neutral-800 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Image upload */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-1">Product Images</label>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-4 text-center cursor-pointer hover:border-boutique-gold transition-colors relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="mx-auto h-8 w-8 text-neutral-400 mb-2" />
                  <p className="text-xs text-neutral-500 font-medium">Click or drag images to upload</p>
                  <p className="text-[10px] text-neutral-400 mt-1">JPEG, PNG, WEBP (Max 5 files)</p>
                </div>
                {imageFiles.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <p className="text-xs font-semibold text-neutral-600">Selected files:</p>
                    {imageFiles.map((file, idx) => (
                      <p key={idx} className="text-xs text-neutral-500 truncate">{file.name}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Featured toggle */}
              <div className="flex items-center space-x-3 pt-2">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded text-boutique-gold border-neutral-300 focus:ring-boutique-gold"
                />
                <label htmlFor="isFeatured" className="text-xs font-semibold uppercase tracking-widest text-neutral-700 select-none cursor-pointer">
                  Feature in showroom front page
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-neutral-100 flex space-x-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3 text-neutral-700 border border-neutral-300 rounded hover:bg-neutral-50 text-xs font-semibold uppercase tracking-widest transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 py-3 bg-neutral-950 text-white rounded hover:bg-boutique-gold text-xs font-semibold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductManage;
