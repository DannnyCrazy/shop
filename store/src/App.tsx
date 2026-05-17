import { BrowserRouter, Routes, Route } from 'react-router-dom';

function HomePage() {
  return <div className="p-8 text-center text-xl">零部件商城</div>;
}
function LoginPage() {
  return <div className="p-8 text-center text-xl">登录页面</div>;
}
function RegisterPage() {
  return <div className="p-8 text-center text-xl">注册页面</div>;
}
function CartPage() {
  return <div className="p-8 text-center text-xl">购物车</div>;
}
function OrdersPage() {
  return <div className="p-8 text-center text-xl">订单列表</div>;
}
function OrderDetailPage() {
  return <div className="p-8 text-center text-xl">订单详情</div>;
}
function ProductDetailPage() {
  return <div className="p-8 text-center text-xl">商品详情</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}
