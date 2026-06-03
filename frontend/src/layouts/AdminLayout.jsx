import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ClipboardList, 
  LogOut, 
  User as UserIcon,
  Loader2
} from 'lucide-react';

const AdminLayout = () => {
  const { user, loading, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If session is verifying, show elegant spinner
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-boutique-50 space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-boutique-gold" />
        <p className="text-sm font-medium tracking-widest text-neutral-500 font-playfair uppercase">
          Verifying Credentials...
        </p>
      </div>
    );
  }

  // Guard routing - unauthorized users redirect to login
  if (!isAuthenticated || user?.role !== 'admin') {
    // Navigate immediately to auth page
    setTimeout(() => navigate('/login'), 0);
    return null;
  }

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Manage Products', path: '/admin/products', icon: ShoppingBag },
    { name: 'Manage Orders', path: '/admin/orders', icon: ClipboardList }
  ];

  return (
    <div className="flex h-screen bg-neutral-100 overflow-hidden font-sans">
      
      {/* 1. Sidebar Panel */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-900 text-neutral-300">
        {/* Sidebar Header */}
        <div className="flex items-center justify-center h-20 border-b border-neutral-850">
          <Link to="/" className="text-xl font-playfair font-bold tracking-widest text-white">
            ELEGANCE ADMIN
          </Link>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  isActive 
                    ? 'bg-boutique-gold text-white font-semibold' 
                    : 'hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <Icon className="mr-3 h-5 w-5 stroke-[1.8]" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-neutral-850">
          <button
            onClick={handleLogoutClick}
            className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-400 hover:bg-neutral-800 hover:text-red-300 rounded-lg transition-colors duration-200"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Main Area Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex items-center justify-between h-16 bg-white border-b border-neutral-200 px-6">
          <div className="md:hidden">
            <Link to="/" className="text-lg font-playfair font-bold text-neutral-900">
              ELEGANCE
            </Link>
          </div>
          
          <div className="hidden md:block">
            <h1 className="text-lg font-semibold text-neutral-800 font-playfair">
              {menuItems.find(item => item.path === location.pathname)?.name || 'Admin Area'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Display logged in admin name */}
            <div className="flex items-center space-x-2 text-sm text-neutral-700 font-medium">
              <UserIcon className="h-4 w-4 text-neutral-400" />
              <span>{user?.name || 'Administrator'}</span>
            </div>
            
            {/* Mobile-only Logout button */}
            <button
              onClick={handleLogoutClick}
              className="md:hidden p-2 text-red-500 hover:bg-red-50 rounded"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Content Outlet scroll area */}
        <main className="flex-1 overflow-y-auto bg-neutral-50 p-6 md:p-8">
          {/* Inner content renders here */}
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
