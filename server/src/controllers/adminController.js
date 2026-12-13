import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const LOW_STOCK_THRESHOLD = 5;

// GET /api/admin/stats
export const getStats = asyncHandler(async (_req, res) => {
  const [totalOrders, totalProducts, totalUsers, revenueAgg, byStatus, lowStock, recentOrders] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } }).sort({ stock: 1 }).limit(10),
    Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    totalOrders,
    totalProducts,
    totalUsers,
    revenue: revenueAgg[0]?.total || 0,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    lowStock,
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    recentOrders,
  });
});
