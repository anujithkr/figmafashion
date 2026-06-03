import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, MessageCircle, Truck, RefreshCw } from 'lucide-react';
import api from '../../api/axios';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/products?isFeatured=true');
        if (data.success && data.products.length > 0) {
          setFeaturedProducts(data.products.slice(0, 4));
        } else {
          // If no products seeded, load mock data for immediate visual wow factor
          setFeaturedProducts([
            {
              _id: 'mock-1',
              name: 'Aurelia Silk Slip Dress',
              price: 180,
              discountPrice: 150,
              images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'],
              category: 'Dresses'
            },
            {
              _id: 'mock-2',
              name: 'Linen Belted Jumpsuit',
              price: 145,
              discountPrice: 0,
              images: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'],
              category: 'Dresses'
            },
            {
              _id: 'mock-3',
              name: 'Victorian Lace Blouse',
              price: 95,
              discountPrice: 75,
              images: ['https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=600'],
              category: 'Tops'
            },
            {
              _id: 'mock-4',
              name: 'Pearl Drop Hoop Earrings',
              price: 45,
              discountPrice: 0,
              images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600'],
              category: 'Accessories'
            }
          ]);
        }
      } catch (err) {
        console.error('Failed to load products, using mocks', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    { name: 'Dresses', image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=600', path: '/products?category=Dresses' },
    { name: 'Tops & Blouses', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600', path: '/products?category=Tops' },
    { name: 'Bottoms', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600', path: '/products?category=Bottoms' },
    { name: 'Accessories', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600', path: '/products?category=Accessories' }
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. Hero Editorial Section */}
      <section className="relative h-[80vh] md:h-[90vh] flex items-center justify-center bg-neutral-950 overflow-hidden">
        {/* Editorial Background Image */}
        <div className="absolute inset-0 z-0 opacity-60">
          <img 
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1920" 
            alt="Boutique Banner" 
            className="w-full h-full object-cover object-center scale-105 animate-pulse-subtle"
          />
        </div>
        {/* Soft dark overlay */}
        <div className="absolute inset-0 bg-neutral-950/40 z-0"></div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl text-center px-4 sm:px-6 space-y-6 md:space-y-8 animate-slide-up">
          <span className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-boutique-gold font-semibold">
            <Sparkles className="h-4 w-4" />
            <span>High Fashion Editorial</span>
          </span>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-playfair font-bold text-white tracking-wide leading-tight">
            Curated Elegance <br />
            <span className="font-playfair italic font-normal text-boutique-gold-light">For the Modern Woman</span>
          </h1>
          <p className="text-sm sm:text-lg text-neutral-200 max-w-2xl mx-auto font-light leading-relaxed">
            Discover a sophisticated range of limited-edition clothing and accessories. Order directly through a conversation with our style advisor on WhatsApp.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              to="/products" 
              className="w-full sm:w-auto px-8 py-4 bg-white text-neutral-950 hover:bg-boutique-gold hover:text-white transition-colors duration-300 font-semibold text-xs tracking-widest uppercase rounded shadow-lg"
            >
              Explore Collection
            </Link>
            <a 
              href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_PHONE_NUMBER || '919876543210'}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 border border-white text-white hover:bg-white/10 transition-colors duration-300 font-semibold text-xs tracking-widest uppercase rounded inline-flex items-center justify-center space-x-2"
            >
              <MessageCircle className="h-4 w-4 text-green-400 fill-green-400" />
              <span>Chat with Stylist</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Style Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-playfair font-semibold text-neutral-900 tracking-wide">Shop by Category</h2>
          <p className="text-sm text-neutral-500 max-w-md mx-auto">Explore carefully tailored silhouettes sorted by style class.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link 
              key={cat.name} 
              to={cat.path}
              className="group relative h-96 overflow-hidden rounded shadow-sm bg-neutral-200 flex items-end p-6"
            >
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
              <div className="relative z-10 w-full flex items-center justify-between text-white">
                <h3 className="text-lg font-playfair font-medium tracking-wider">{cat.name}</h3>
                <ArrowRight className="h-5 w-5 transform group-hover:translate-x-2 transition-transform duration-300" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Showcase */}
      <section className="bg-boutique-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-boutique-200 pb-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-playfair font-semibold text-neutral-900 tracking-wide">Featured Pieces</h2>
              <p className="text-sm text-neutral-500">Selected seasonal designs currently trending in our showroom.</p>
            </div>
            <Link 
              to="/products"
              className="inline-flex items-center space-x-2 text-xs font-semibold tracking-widest uppercase text-boutique-gold hover:text-boutique-gold-dark"
            >
              <span>View All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((id) => (
                <div key={id} className="h-96 rounded bg-neutral-200 animate-shimmer"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <Link 
                  key={product._id} 
                  to={`/products/${product._id}`} 
                  className="group flex flex-col space-y-4"
                >
                  <div className="relative h-96 overflow-hidden rounded bg-white">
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
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-medium text-neutral-900 hover:text-boutique-gold transition-colors">{product.name}</h3>
                      <p className="text-xs text-neutral-400 mt-1">{product.category}</p>
                    </div>
                    <div className="text-right">
                      {product.discountPrice > 0 ? (
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-neutral-900">${product.discountPrice}</p>
                          <p className="text-xs line-through text-neutral-400">${product.price}</p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold text-neutral-900">${product.price}</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* 4. Value Propositions (WhatsApp Ordering flow) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          
          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-white rounded-full border border-boutique-100 shadow-sm">
              <MessageCircle className="h-8 w-8 text-boutique-gold" />
            </div>
            <h3 className="text-lg font-playfair font-semibold text-neutral-900">1. Instant WhatsApp Order</h3>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">
              Fill your bag, add your address details, and checkout. It generates a pre-formatted message routing you instantly to WhatsApp to finalize.
            </p>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-white rounded-full border border-boutique-100 shadow-sm">
              <Truck className="h-8 w-8 text-boutique-gold" />
            </div>
            <h3 className="text-lg font-playfair font-semibold text-neutral-900">2. Free Boutique Delivery</h3>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">
              Once payments are coordinated via chat, we prepare our signature paper box packaging and ship your apparel within 24 hours.
            </p>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-white rounded-full border border-boutique-100 shadow-sm">
              <RefreshCw className="h-8 w-8 text-boutique-gold" />
            </div>
            <h3 className="text-lg font-playfair font-semibold text-neutral-900">3. Perfect Fit Guarantee</h3>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">
              Unsure about sizes? Our live advisor assists you with exact measurements before dispatching items to guarantee a perfect styling experience.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
