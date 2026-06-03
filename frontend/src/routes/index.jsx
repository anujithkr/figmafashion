import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import ShopLayout from '../layouts/ShopLayout';
import AdminLayout from '../layouts/AdminLayout';

// Shop Pages
import Home from '../pages/Home';
import Products from '../pages/Products';
import ProductDetails from '../pages/ProductDetails';

// Admin Auth Pages
import Login from '../pages/Auth/Login';

// Admin Core Pages
import Dashboard from '../pages/Admin/Dashboard';
import ProductManage from '../pages/Admin/ProductManage';
import OrderManage from '../pages/Admin/OrderManage';

const AppRoutes = () => {
  return (
    <Routes>
      
      {/* 1. Public Shopping Routes */}
      <Route path="/" element={<ShopLayout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />
      </Route>

      {/* 2. Admin Authentication Route */}
      <Route path="/login" element={<Login />} />

      {/* 3. Protected Admin Panel Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductManage />} />
        <Route path="orders" element={<OrderManage />} />
      </Route>

      {/* 4. Global Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
};

export default AppRoutes;
