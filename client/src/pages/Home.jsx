import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ products: [], pages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(params.get('search') || '');

  const page = Number(params.get('page') || 1);
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const q = params.get('search') || '';
  const filtering = !!(q || category || page > 1);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(data)).catch(() => {});
    api.get('/products', { params: { limit: 3, inStock: true } }).then(({ data }) => setFeatured(data.products)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/products', { params: { search: q, category, sort, page, limit: 8 } })
      .then(({ data }) => setData(data))
      .catch(() => setError('We could not load products. Check your connection and try again.'))
      .finally(() => setLoading(false));
  }, [q, category, sort, page]);

  return (
    <div>
      {!filtering && (
        <section className="mb-10 grid items-center gap-8 overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">Everyday things, well made.</h1>
            <p className="mt-4 max-w-md text-white/75">
              Electronics, fashion, home and sport essentials, picked for quality and shipped free on orders over $100.
            </p>
            <a href="#products" className="btn mt-6 bg-signal text-ink hover:bg-white">Browse products</a>
          </div>
          <div className="flex items-center justify-center gap-3" aria-hidden="true">
            {featured.map((p, i) => (
              <img
                key={p._id}
                src={p.image}
                alt=""
                className={`aspect-square rounded-full object-cover ring-4 ring-white/15 ${i === 1 ? 'w-40 sm:w-52' : 'w-24 sm:w-36'}`}
              />
            ))}
          </div>
        </section>
      )}

      <section id="products" aria-labelledby="products-title">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="products-title" className="text-2xl font-bold">
            {q ? `Results for “${q}”` : category || 'All products'}
            <span className="ml-2 text-base font-medium text-ink/50">{data.total} items</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                update({ search: search.trim() });
              }}
              role="search"
            >
              <input className="input !w-48" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" />
              <button className="btn-dark">Search</button>
            </form>
            <select className="input !w-auto" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label="Sort by">
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Categories">
          {['', ...categories].map((c) => (
            <button
              key={c || 'all'}
              onClick={() => update({ category: c })}
              aria-pressed={category === c}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold ${category === c ? 'border-cobalt bg-cobalt text-white' : 'border-line bg-white hover:border-ink'}`}
            >
              {c || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <Spinner label="Loading products" />
        ) : error ? (
          <p className="panel text-center text-bad">{error}</p>
        ) : data.products.length === 0 ? (
          <div className="panel py-14 text-center">
            <p className="font-display text-xl font-bold">No products found</p>
            <p className="mt-1 text-ink/60">Try a different search or clear the category filter.</p>
            <button className="btn-primary mt-4" onClick={() => { setSearch(''); setParams({}); }}>Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {data.pages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
            <span className="text-sm font-bold">Page {page} of {data.pages}</span>
            <button className="btn-ghost" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
          </nav>
        )}
      </section>
    </div>
  );
}
