import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

const sendAuth = (res, user, statusCode = 200) =>
  res.status(statusCode).json({ success: true, token: signToken(user._id), user });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, college, phone } = req.body;
  // role is never read from the body, so nobody can self-register as admin
  const user = await User.create({ name, email, password, college, phone: phone || undefined });
  sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // Same message for "no such user" and "wrong password" so attackers cannot probe for registered emails
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  sendAuth(res, user);
});

export const getMe = (req, res) => res.json({ success: true, user: req.user });

export const updateMe = asyncHandler(async (req, res) => {
  const { name, college, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (college !== undefined) req.user.college = college;
  if (phone !== undefined) req.user.phone = phone || undefined;
  await req.user.save();
  res.json({ success: true, user: req.user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password is incorrect', 400);
  user.password = newPassword;
  await user.save();
  sendAuth(res, user); // fresh token, since older ones are now invalid
});
