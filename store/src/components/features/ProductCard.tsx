import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { Product } from '@/api/products';

export default function ProductCard({ product }: { product: Product }) {
  const yuan = (product.price / 100).toFixed(2);
  return (
    <Link to={`/products/${product.slug}`}>
      <Card className="hover:shadow-lg transition-shadow h-full">
        <CardContent className="p-4">
          <div className="aspect-square bg-gray-100 rounded mb-4 flex items-center justify-center text-gray-400">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded" />
            ) : (
              <span className="text-4xl">🔩</span>
            )}
          </div>
          <h3 className="font-medium truncate">{product.name}</h3>
          <p className="text-sm text-gray-500 mt-1">{product.sku}</p>
        </CardContent>
        <CardFooter className="px-4 pb-4 pt-0">
          <span className="text-lg font-bold text-red-600">&yen;{yuan}</span>
        </CardFooter>
      </Card>
    </Link>
  );
}
