import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Filter, Grid, SlidersHorizontal, Loader2 } from 'lucide-react';
import api from '../../api/axios';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Local Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');

  // Trigger effect when search URL params change
  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSearch(searchParams.get('search') || '');
    setSize(searchParams.get('size') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const queryParams = {};
        if (category) queryParams.category = category;
        if (search) queryParams.search = search;
        if (size) queryParams.size = size;
        if (sort) queryParams.sort = sort;

        const { data } = await api.get('/products', { params: queryParams });
        if (data.success && data.products.length > 0) {
          setProducts(data.products);
        } else {
          // Mock data fallback if nothing in DB
          const allMocks = [
            {
              _id: 'mock-1',
              name: 'Aurelia Silk Slip Dress',
              price: 180,
              discountPrice: 150,
              images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'],
              category: 'Dresses',
              sizes: ['S', 'M', 'L']
            },
            {
              _id: 'mock-2',
              name: 'Linen Belted Jumpsuit',
              price: 145,
              discountPrice: 0,
              images: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'],
              category: 'Dresses',
              sizes: ['M', 'L']
            },
            {
              _id: 'mock-3',
              name: 'Victorian Lace Blouse',
              price: 95,
              discountPrice: 75,
              images: ['https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600'],
              category: 'Tops',
              sizes: ['XS', 'S', 'M']
            },
            {
              _id: 'mock-4',
              name: 'Pearl Drop Hoop Earrings',
              price: 45,
              discountPrice: 0,
              images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600'],
              category: 'Accessories',
              sizes: ['One Size']
            },
            {
              _id: 'mock-5',
              name: 'Tailored Ivory Trousers',
              price: 110,
              discountPrice: 0,
              images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600'],
              category: 'Bottoms',
              sizes: ['S', 'M', 'L']
            },
            {
              _id: 'mock-6',
              name: 'Classic Oversized Wool Coat',
              price: 290,
              discountPrice: 240,
              images: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600'],
              category: 'Outerwear',
              sizes: ['M', 'L', 'XL']
            }
          ];

          // Filter mocks locally based on inputs for realistic feel
          let filtered = allMocks;
          if (category) filtered = filtered.filter(item => item.category === category);
          if (search) filtered = filtered.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
          if (size) filtered = filtered.filter(item => item.sizes.includes(size));
          
          if (sort === 'price') filtered.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
          if (sort === '-price') filtered.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));

          setProducts(filtered);
        }
      } catch (err) {
        console.error('API catalog error, using mocks', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [category, search, size, sort]);

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setSearch('');
    setCategory('');
    setSize('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <div className="flex flex-col md:flex-row gap-10">
        
        {/* 1. Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-8 bg-white border border-boutique-100 p-6 rounded">
          <div className="flex items-center justify-between border-b border-boutique-50 pb-4">
            <h2 className="text-lg font-playfair font-semibold flex items-center space-x-2 text-neutral-900">
              <SlidersHorizontal className="h-5 w-5 text-neutral-500" />
              <span>Filters</span>
            </h2>
            <button 
              onClick={clearAllFilters}
              className="text-xs font-semibold text-boutique-gold hover:text-boutique-gold-dark uppercase tracking-wider"
            >
              Clear All
            </button>
          </div>

          {/* Search bar */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Search</label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                handleFilterChange('search', e.target.value);
              }}
              placeholder="Search garments..."
              className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
            />
          </div>

          {/* Category filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Category</label>
            <select
              value={category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
            >
              <option value="">All Categories</option>
              <option value="Dresses">Dresses</option>
              <option value="Tops">Tops & Blouses</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>

          {/* Size filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Size</label>
            <select
              value={size}
              onChange={(e) => handleFilterChange('size', e.target.value)}
              className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
            >
              <option value="">All Sizes</option>
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="One Size">One Size</option>
            </select>
          </div>

          {/* Sort selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-500">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full bg-boutique-50 border border-boutique-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-boutique-gold text-neutral-800"
            >
              <option value="-createdAt">Newest Arrivals</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>
        </aside>

        {/* 2. Products grid section */}
        <div className="flex-1 space-y-6">
          <div className="flex justify-between items-center text-sm text-neutral-500">
            <p>Showing {products.length} designs</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-96">
              <Loader2 className="h-8 w-8 animate-spin text-boutique-gold" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-boutique-100 rounded space-y-4">
              <p className="text-neutral-500 font-playfair font-medium text-lg">No garments match your filters.</p>
              <button 
                onClick={clearAllFilters}
                className="px-6 py-3 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-boutique-gold transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <div key={product._id} className="group flex flex-col space-y-4">
                  <Link to={`/products/${product._id}`} className="relative h-[400px] overflow-hidden rounded bg-white shadow-sm border border-boutique-50">
                    <img
                      src={product.images[0].startsWith('/uploads/') ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${product.images[0]}` : product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    {product.discountPrice > 0 && (
                      <span className="absolute top-4 left-4 bg-neutral-900 text-white text-[10px] font-semibold tracking-widest uppercase px-3 py-1 rounded-full">
                        Sale
                      </span>
                    )}
                  </Link>
                  <div className="flex justify-between items-start">
                    <div>
                      <Link to={`/products/${product._id}`} className="text-sm font-medium text-neutral-900 hover:text-boutique-gold transition-colors block">
                        {product.name}
                      </Link>
                      <p className="text-xs text-neutral-400 mt-1">{product.category}</p>
                    </div>
                    <div className="text-right">
                      {product.discountPrice > 0 ? (
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-neutral-900">${product.discountPrice.toFixed(2)}</p>
                          <p className="text-xs line-through text-neutral-400">${product.price.toFixed(2)}</p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold text-neutral-900">${product.price.toFixed(2)}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Products;
