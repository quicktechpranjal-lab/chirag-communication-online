import ProductCard from './ProductCard.jsx';
import { useLang } from '../../context/LanguageContext.jsx';

export default function ProductGrid({ products, emptyText }) {
  const { t } = useLang();
  if (!products.length) return <div className="card center muted">{emptyText || t('no_products')}</div>;
  return (
    <div className="product-grid">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
