import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchCategories, type Category } from '@/api/categories';

interface ProductFormProps {
  initial?: {
    name: string; slug: string; description: string; price: number;
    image_url: string; category_id: number; sku: string; stock: number;
  };
  onSubmit: (data: any) => Promise<void>;
  submitLabel: string;
}

export default function ProductForm({ initial, onSubmit, submitLabel }: ProductFormProps) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    name: initial?.name || '',
    slug: initial?.slug || '',
    description: initial?.description || '',
    price: initial?.price || 0,
    image_url: initial?.image_url || '',
    category_id: initial?.category_id || 0,
    sku: initial?.sku || '',
    stock: initial?.stock || 0,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form);
      navigate('/products');
    } catch (e: any) {
      setError(e.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  const set = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">名称</label>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} required />
        </div>
        <div>
          <label className="text-sm font-medium">Slug</label>
          <Input value={form.slug} onChange={(e) => set('slug', e.target.value)} required />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">描述</label>
        <Input value={form.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium">价格（分）</label>
          <Input type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} required />
        </div>
        <div>
          <label className="text-sm font-medium">SKU</label>
          <Input value={form.sku} onChange={(e) => set('sku', e.target.value)} required />
        </div>
        <div>
          <label className="text-sm font-medium">库存</label>
          <Input type="number" value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} required />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">分类</label>
        <select
          className="w-full border rounded-md px-3 py-2 bg-white"
          value={form.category_id}
          onChange={(e) => set('category_id', Number(e.target.value))}
        >
          <option value={0}>请选择分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">图片 URL</label>
        <Input value={form.image_url} onChange={(e) => set('image_url', e.target.value)} />
      </div>
      <div className="flex gap-4">
        <Button type="submit" disabled={submitting}>{submitting ? '提交中...' : submitLabel}</Button>
        <Button type="button" variant="outline" onClick={() => navigate('/products')}>取消</Button>
      </div>
    </form>
  );
}
