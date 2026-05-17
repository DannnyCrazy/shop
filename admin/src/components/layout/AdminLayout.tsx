import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { label: '仪表盘', href: '/' },
  { label: '商品管理', href: '/products' },
  { label: '分类管理', href: '/categories' },
  { label: '订单管理', href: '/orders' },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="flex items-center justify-center h-screen">加载中...</div>;
  if (!user) { navigate('/login'); return null; }

  return (
    <div className="flex h-screen">
      <aside className="w-56 border-r bg-gray-50 flex flex-col">
        <div className="p-4 font-bold text-lg">管理后台</div>
        <Separator />
        <nav className="flex flex-col p-2 gap-1 flex-1">
          {navItems.map((item) => (
            <Link key={item.href} to={item.href}>
              <Button variant="ghost" className="w-full justify-start">{item.label}</Button>
            </Link>
          ))}
        </nav>
        <Separator />
        <div className="p-4">
          <p className="text-sm text-gray-500">{user.name}</p>
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => { logout(); navigate('/login'); }}>
            退出登录
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
