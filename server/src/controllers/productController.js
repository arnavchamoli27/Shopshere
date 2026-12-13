import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  name: { name: 1 },
};

// GET /api/products?search=&category=&sort=&page=&limit=&minPrice=&maxPrice=&inStock=
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, sort = 'newest', minPrice, maxPrice, inStock } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 100);

  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { category: rx }];
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  res.json({ products, page, pages: Math.max(Math.ceil(total / limit), 1), total });
});

// GET /api/products/categories
export const getCategories = asyncHandler(async (_req, res) => {
  res.json(await Product.distinct('category'));
});

// GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

const pick = (b) => {
  const out = {};
  for (const k of ['name', 'description', 'price', 'category', 'image', 'stock']) {
    if (b[k] !== undefined) out[k] = b[k];
  }
  return out;
};

// POST /api/products (admin)
export const createProduct = asyncHandler(async (req, res) => {
  res.status(201).json(await Product.create(pick(req.body)));
});

// PUT /api/products/:id (admin) - also used for inventory updates
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

// DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ message: 'Product deleted' });
});
