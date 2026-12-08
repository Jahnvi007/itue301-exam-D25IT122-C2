import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Never send the password hash back
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

export async function register(req, res) {
  const { name, email, password, phone } = req.body; // role from the client is ignored on purpose

  if (!name || !email || !password || !phone) {
    return res.status(400).json({ success: false, message: "name, email, password and phone are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: "Email is already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashedPassword, phone, role: "patient" });

  res.status(201).json({ success: true, message: "Registered successfully", user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  // select("+password") because the schema hides it by default
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  const passwordOk = user && (await bcrypt.compare(password, user.password));

  if (!passwordOk) {
    // Same message for both cases so attackers can't tell which part was wrong
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });

  res.status(200).json({ success: true, token, user: publicUser(user) });
}