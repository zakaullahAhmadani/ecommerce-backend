import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { AppError } from "../utils/appError.js";
import { generateToken } from "../utils/generateToken.js";
import { pickUserFields } from "../utils/pickUserFields.js";

export async function registerUser(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new AppError("All fields are required", 400);
  }

  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw new AppError("User already exists", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password: hashedPassword
  });

  return res.status(201).json({
    token: generateToken(user._id),
    user: pickUserFields(user)
  });
}

export async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return res.json({
    token: generateToken(user._id),
    user: pickUserFields(user)
  });
}
