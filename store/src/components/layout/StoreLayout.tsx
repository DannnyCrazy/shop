import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `/?q=${encodeURIComponent(search)}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/" className="text-xl font-bold shrink-0">零部件商城</Link>
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <Input
              placeholder="搜索零部件..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <Link to="/cart">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
          </Link>
          {user ? (
            <>
              <Link to="/orders"><Button variant="ghost" size="sm">我的订单</Button></Link>
              <Button variant="outline" size="sm" onClick={logout}>退出</Button>
            </>
          ) : (
            <Link to="/login"><Button size="sm">登录</Button></Link>
          )}
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        <Outlet />
      </main>
      <footer className="border-t py-8 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} 零部件商城
      </footer>
    </div>
  );
}
