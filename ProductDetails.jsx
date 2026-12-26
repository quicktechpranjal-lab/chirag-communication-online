import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../context/LanguageContext.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from '../components/shop/ProductImage.jsx';
import ProductGrid from '../components/shop/ProductGrid.jsx';
import { Price, Stock } from '../components/shop/PriceStock.jsx';
import Loader from '../components/common/Loader.jsx';
import { whatsappLink } from '../utils/whatsapp.js';
import { productEnquiryMessage } from '../utils/messages.js';

export default function ProductDetails() {
  const { id } = useParams();
  const { t, lang } = useLang();
  const { loading, getProduct, products, catName, productName, business } = useSiteData();
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const product = getProduct(decodeURIComponent(id));

  useEffect(() => { setActive(0); setQty(1); }, [id]);
  useEffect(() => { if (product) document.title = `${product.name} | Chirag Communication Online`; }, [product]);

  if (loading) return <div className="container section"><Loader /></div>;
  if (!product) {
    return (
      <div className="container section">
        <div className="card placeholder-card">
          <h1>{t('product_not_found')}</h1>
          <Link to="/shop" className="btn btn-primary">{t('back_to_shop')}</Link>
        </div>
      </div>
    );
  }

  const name = productName(product);
  const desc = lang === 'hi' ? product.description_hi || product.description_en : product.description_en || product.description_hi;
  const related = products.filter((p) => p.category_slug === product.category_slug && p.id !== product.id).slice(0, 4);
  const onAdd = () => { add(product, qty); setAdded(true); setTimeout(() => setAdded(false), 1500); };

  return (
    <section className="section">
      <div className="container">
        <nav className="breadcrumb" aria-label="breadcrumb">
          <Link to="/shop">{t('nav_shop')}</Link> /{' '}
          <Link to={`/shop?category=${product.category_slug}`}>{catName(product.category_slug)}</Link> / <span>{name}</span>
        </nav>

        <div className="detail-grid">
          <div className="gallery">
            <ProductImage src={product.images[active]} alt={`${name} ${active + 1}`} eager className="gallery-main" />
            {product.images.length > 1 && (
              <div className="thumbs">
                {product.images.map((src, i) => (
                  <button key={src + i} type="button" className={`thumb ${i === active ? 'is-active' : ''}`}
                          onClick={() => setActive(i)} aria-label={`${name} photo ${i + 1}`}>
                    <ProductImage src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info stack">
            {product.is_demo && <span className="badge badge-demo">{t('demo_badge')}</span>}
            <span className="product-cat">{catName(product.category_slug)}</span>
            <h1 className="detail-title">{name}</h1>
            <Price value={product.price} className="price-lg" />
            <div><Stock value={product.availability} /></div>
            {product.brand && <p><strong>{t('brand')}:</strong> {product.brand}</p>}
            {desc && <p className="muted">{desc}</p>}

            <div className="qty-row">
              <span>{t('quantity')}</span>
              <div className="qty">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={t('decrease')}>−</button>
                <span aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label={t('increase')}>+</button>
              </div>
            </div>
            <div className="row">
              <button type="button" className="btn btn-primary" onClick={onAdd} disabled={product.availability === 'out_of_stock'}>
                {added ? '✓ ' + t('added') : t('add_to_cart')}
              </button>
              <a className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer"
                 href={whatsappLink(productEnquiryMessage(product, lang, catName(product.category_slug)), business.whatsappNumber)}>
                💬 {t('ask_price')}
              </a>
            </div>

            {product.specs.length > 0 && (
              <div className="card">
                <h3>{t('specifications')}</h3>
                <table className="spec-table"><tbody>
                  {product.specs.map((s, i) => <tr key={i}><th>{s.label}</th><td>{s.value}</td></tr>)}
                </tbody></table>
              </div>
            )}

            <div className="card">
              <h3>{t('compatibility')}</h3>
              {product.compatibility.length ? (
                <ul className="chip-list">
                  {product.compatibility.map((c) => (
                    <li key={`${c.brand}-${c.model}`}>
                      <Link className="chip" to={`/compatible/${encodeURIComponent(c.brand)}/${encodeURIComponent(c.model)}`}>{c.brand} {c.model}</Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">{t('compat_unknown')}</p>}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-lg">
            <h2>{t('related')}</h2>
            <ProductGrid products={related} />
          </div>
        )}
      </div>
    </section>
  );
}
