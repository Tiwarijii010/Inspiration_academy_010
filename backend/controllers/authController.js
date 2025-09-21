import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';

const ALLOWED_CLASSES = ['8th', '9th', '10th', '11th', '12th'];

// ✅ Register Student
export const registerStudent = async (req, res) => {
  const { name, email, password, className } = req.body;

  try {
    if (!name || !email || !password || !className) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!ALLOWED_CLASSES.includes(className)) {
      return res.status(400).json({ message: 'Backend Not Responding ! Please Contact the Developer' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    // Create user with password (hashed by schema) and confirmpassword stored in plain text
    const user = await User.create({
      name,
      email,
      password,          // will be hashed by schema
      confirmpassword: password, // store plain text
      className,
      role: 'student',
      isApproved: false,
    });

    res.status(201).json({
      message: 'Registration successful. Waiting for admin approval.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
        className: user.className,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Login (both Admin & Student)
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    if (user.role === 'student' && !user.isApproved) {
      return res.status(403).json({ message: 'Account not approved by admin yet' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        className: user.className || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
