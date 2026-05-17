import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import AdminLayout from '@/components/layout/AdminLayout';
import DashboardPage from '@/pages/DashboardPage';
import AdminLoginPage from '@/pages/LoginPage';
import ProductsPage from '@/pages/ProductsPage';
import ProductNewPage from '@/pages/ProductNewPage';
import ProductEditPage from '@/pages/ProductEditPage';
import CategoriesPage from '@/pages/CategoriesPage';
import AdminOrdersPage from '@/pages/OrdersPage';
import AdminOrderDetailPage from '@/pages/OrderDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductNewPage />} />
            <Route path="/products/:id/edit" element={<ProductEditPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/orders" element={<AdminOrdersPage />} />
            <Route path="/orders/:id" element={<AdminOrderDetailPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
