import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const out = product.stock === 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <Link to={`/product/${product._id}`} className="relative block aspect-square overflow-hidden bg-mist">
        <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
        {out && <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Sold out</span>}
        {!out && product.stock <= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-signal px-3 py-1 text-xs font-bold text-ink">Only {product.stock} left</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium text-ink/55">{product.category}</p>
        <h3 className="font-display text-base font-bold leading-snug">
          <Link to={`/product/${product._id}`} className="hover:text-cobalt">{product.name}</Link>
        </h3>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-extrabold">{money(product.price)}</span>
          <button
            className="btn-dark !px-4 !py-2"
            disabled={out}
            onClick={() => {
              add(product);
              toast.success('Added to cart');
            }}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
