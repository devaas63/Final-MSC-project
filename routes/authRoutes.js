const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

/**
 * ===============================
 * POST: Login
 * ===============================
 */
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.firstLogin) {
      return res.status(200).json({
        firstLogin: true,
        userId: user._id,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * ===============================
 * POST: First-time password setup
 * ===============================
 */
router.post("/set-password", async (req, res) => {
  const { userId, password } = req.body;

  try {
    const user = await User.findById(userId);

    if (!user || !user.firstLogin) {
      return res.status(400).json({ message: "Invalid request" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.firstLogin = false;
    await user.save();

    res.json({ message: "Password set successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * ===============================
 * POST: Admin creates user
 * ===============================
 * Admin only
 */
router.post("/create-user", auth(["admin"]), async (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ message: "Username is required" });
  }

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const newUser = new User({
      username,
      role: "user",
      password: null,
      firstLogin: true,
    });

    await newUser.save();

    res.status(201).json({
      message: "User created successfully",
      userId: newUser._id,
      username: newUser.username,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
