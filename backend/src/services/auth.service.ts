import User from '../models/User';
import { AppError } from '../utils/AppError';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';

interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
}

interface LoginInput {
  email?: string;
  password?: string;
}

export const register = async ({ name, email, password }: RegisterInput) => {
  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError('Name, email, and password are required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError('Email already exists', 409);
  }

  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)\S{6,}$/;
  if (!passwordRegex.test(password)) {
    throw new AppError(
      'Password must be at least 6 characters long and contain at least one letter and one number',
      400,
    );
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user',
  });

  const token = generateToken({
    id: user._id.toString(),
    role: user.role,
  });

  return {
    user,
    token,
  };
};

export const login = async ({ email, password }: LoginInput) => {
  if (!email?.trim() || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken({
    id: user._id.toString(),
    role: user.role,
  });

  return {
    user,
    token,
  };
};
