import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProducts, updateProduct, type Product } from '@/api/products';
import ProductForm from '@/components/features/ProductForm';

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchProducts().then((r) => {
      const p = r.items.find((p) => p.id === Number(id));
      setProduct(p || null);
    });
  }, [id]);

  if (!product) return <div className="text-center py-10">加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">编辑商品</h1>
      <ProductForm
        initial={{
          name: product.name, slug: product.slug,
          description: product.description || '', price: product.price,
          image_url: product.image_url || '', category_id: product.category_id,
          sku: product.sku, stock: product.stock,
        }}
        onSubmit={(data) => updateProduct(Number(id), data)}
        submitLabel="保存"
      />
    </div>
  );
}
