import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const payload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  token: generateToken(user._id),
});

// POST /api/auth/register  (role is always "customer"; admins are created via seed)
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }
  const user = await User.create({ name, email, password });
  res.status(201).json(payload(user));
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(String(password || '')))) {
    res.status(401);
    throw new Error('Incorrect email or password');
  }
  res.json(payload(user));
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  const { _id, name, email, role } = req.user;
  res.json({ _id, name, email, role });
});
