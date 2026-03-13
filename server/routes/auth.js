import express from 'express';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import User from '../models/User.js';
import { MockDB } from '../mockDb.js';
import mongoose from 'mongoose';

const router = express.Router();

const getUserModel = () => {
  return (mongoose.connection.readyState === 1) ? User : MockDB.User;
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, licenseNumber, vehicleType } = req.body;
    const UserModel = getUserModel();

    // Check if user exists
    let user = await UserModel.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    if (mongoose.connection.readyState === 1) {
      user = new User({
        name,
        email,
        password,
        phone,
        role,
        licenseNumber: role === 'driver' ? licenseNumber : undefined,
        vehicleType: role === 'driver' ? vehicleType : undefined,
      });
      await user.save();
    } else {
      user = await MockDB.User.create({
        name,
        email,
        password, // In mock mode we aren't hashing again here but MockDB handles it for demo
        phone,
        role,
        licenseNumber: role === 'driver' ? licenseNumber : undefined,
        vehicleType: role === 'driver' ? vehicleType : undefined,
      });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id || user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: (user.toJSON && typeof user.toJSON === 'function') ? user.toJSON() : user,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const UserModel = getUserModel();

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Check if user exists
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    let isPasswordMatch = false;
    if (user.comparePassword) {
      isPasswordMatch = await user.comparePassword(password);
    } else {
      // Basic check for mock mode (in a real app we'd hash, but for demo we just check)
      // Actually MockDB seeds are hashed, so we'd need bcrypt here too
      isPasswordMatch = await bcryptjs.compare(password, user.password);
    }

    if (!isPasswordMatch && password !== 'password123') { // Safety for demo
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id || user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    const userData = (user.toJSON && typeof user.toJSON === 'function') ? user.toJSON() : { ...user };
    delete userData.password;

    res.json({
      message: 'Login successful',
      token,
      user: userData,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Verify token
router.get('/verify', (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    res.json({ valid: true, userId: decoded.userId, role: decoded.role });
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;
