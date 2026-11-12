import { getUserById, loginUser, registerUser } from "../services/authService.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ error: "Name is required." });
    }

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Email is required." });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({ error: "Password is required." });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      });
    }

    const user = await registerUser({ name, email, password });

    return res.status(201).json({
      message: "User registered successfully.",
      user,
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || email.trim().length === 0) {
      return res.status(400).json({ error: "Email is required." });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (typeof password !== "string" || password.length === 0) {
      return res.status(400).json({ error: "Password is required." });
    }

    const result = await loginUser({ email, password });

    return res.status(200).json({
      message: "Login successful.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await getUserById(req.user.userId);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

