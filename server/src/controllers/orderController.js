import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

const round2 = (n) => Math.round(n * 100) / 100;
const FREE_SHIPPING_OVER = 100;
const SHIPPING_FEE = 9.99;

const restoreStock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));

// POST /api/orders  - prices and stock are always verified on the server
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // merge duplicate lines and validate quantities
  const wanted = new Map();
  for (const { product, qty } of items) {
    const q = parseInt(qty);
    if (!product || !Number.isInteger(q) || q < 1) {
      res.status(400);
      throw new Error('Invalid cart item');
    }
    wanted.set(String(product), (wanted.get(String(product)) || 0) + q);
  }

  const products = await Product.find({ _id: { $in: [...wanted.keys()] } });
  if (products.length !== wanted.size) {
    res.status(400);
    throw new Error('One or more products are no longer available');
  }

  // reserve stock atomically (rolls back on failure)
  const reserved = [];
  try {
    for (const p of products) {
      const qty = wanted.get(String(p._id));
      const result = await Product.updateOne({ _id: p._id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (result.modifiedCount !== 1) {
        res.status(409);
        throw new Error(`Not enough stock for "${p.name}"`);
      }
      reserved.push({ product: p._id, qty });
    }

    const orderItems = products.map((p) => ({
      product: p._id,
      name: p.name,
      image: p.image,
      price: p.price,
      qty: wanted.get(String(p._id)),
    }));
    const itemsPrice = round2(orderItems.reduce((s, i) => s + i.price * i.qty, 0));
    const shippingPrice = itemsPrice >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      itemsPrice,
      shippingPrice,
      totalPrice: round2(itemsPrice + shippingPrice),
    });
    res.status(201).json(order);
  } catch (err) {
    await restoreStock(reserved);
    throw err;
  }
});

// GET /api/orders/mine
export const myOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

// GET /api/orders/:id  (owner or admin)
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const ownerId = order.user._id.toString();
  if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You cannot view this order');
  }
  res.json(order);
});

// PUT /api/orders/:id/cancel  (owner, only while Pending)
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending orders can be cancelled');
  }
  order.status = 'Cancelled';
  await order.save();
  await restoreStock(order.items);
  res.json(order);
});

// GET /api/orders (admin)
export const allOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }));
});

// PUT /api/orders/:id/status (admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.status === 'Cancelled') {
    res.status(400);
    throw new Error('Cancelled orders cannot be changed');
  }
  if (status === 'Cancelled') await restoreStock(order.items);
  order.status = status;
  order.deliveredAt = status === 'Delivered' ? new Date() : undefined;
  await order.save();
  res.json(order);
});
