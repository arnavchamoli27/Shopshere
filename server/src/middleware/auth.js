import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Not authorized: please sign in');
  }
  let id;
  try {
    ({ id } = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET));
  } catch {
    res.status(401);
    throw new Error('Session expired: please sign in again');
  }
  const user = await User.findById(id);
  if (!user) {
    res.status(401);
    throw new Error('Account no longer exists');
  }
  req.user = user;
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    res.status(403);
    return next(new Error('Admin access required'));
  }
  next();
};
