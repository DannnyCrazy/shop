import { useEffect, useState } from 'react';
import { fetchCategories, type Category } from '@/api/categories';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pencil, Trash2, Plus } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const load = () => {
    setLoading(true);
    fetchCategories().then(setCategories).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) return;
    if (editing) {
      await api.put(`/categories/${editing.id}`, { name, slug });
    } else {
      await api.post('/categories', { name, slug });
    }
    setName(''); setSlug(''); setEditing(null);
    load();
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat); setName(cat.name); setSlug(cat.slug);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return;
    await api.delete(`/categories/${id}`);
    load();
  };

  if (loading) return <div className="text-center py-10">加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">分类管理</h1>
      <form onSubmit={handleSave} className="flex gap-4 mb-6 max-w-xl">
        <Input placeholder="名称" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input placeholder="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        <Button type="submit">
          {editing ? <><Pencil className="h-4 w-4 mr-2" />更新</> : <><Plus className="h-4 w-4 mr-2" />添加</>}
        </Button>
        {editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setName(''); setSlug(''); }}>取消</Button>}
      </form>
      <table className="w-full max-w-xl">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">ID</th>
            <th className="py-3">名称</th>
            <th className="py-3">Slug</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id} className="border-b">
              <td className="py-3">{cat.id}</td>
              <td className="py-3">{cat.name}</td>
              <td className="py-3">{cat.slug}</td>
              <td className="py-3 flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)}>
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
