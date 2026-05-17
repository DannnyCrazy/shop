import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProducts, deleteProduct, type Product } from '@/api/products';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchProducts().then((r) => setProducts(r.items)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return;
    await deleteProduct(id);
    load();
  };

  if (loading) return <div className="text-center py-10">加载中...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Button onClick={() => navigate('/products/new')}><Plus className="h-4 w-4 mr-2" />新建商品</Button>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">ID</th>
            <th className="py-3">名称</th>
            <th className="py-3">SKU</th>
            <th className="py-3">价格</th>
            <th className="py-3">库存</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-3">{p.id}</td>
              <td className="py-3">{p.name}</td>
              <td className="py-3">{p.sku}</td>
              <td className="py-3">&yen;{(p.price / 100).toFixed(2)}</td>
              <td className="py-3">{p.stock}</td>
              <td className="py-3 flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate(`/products/${p.id}/edit`)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
