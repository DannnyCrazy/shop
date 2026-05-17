import ProductForm from '@/components/features/ProductForm';
import { createProduct } from '@/api/products';

export default function ProductNewPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">新建商品</h1>
      <ProductForm onSubmit={createProduct} submitLabel="创建" />
    </div>
  );
}
