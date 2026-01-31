const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { users, counters } = require("../server");

const JWT_SECRET = process.env.JWT_SECRET;

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
function isValidPassword(password) {
  return typeof password === "string" && password.length >= 6;
}
function isValidUsername(username) {
  return (
    typeof username === "string" &&
    username.length >= 3 &&
    username.length <= 20
  );
}

async function register(req, res) {
  try {
    // - Validate username, email, password exist
    const { username, email, password, role } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({
        error: "username, email, password, role are all required",
      });
    }
    // - Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }
    // validate password
    if (!isValidPassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long and be a string",
      });
    }
    // validate username is between 3 & 20 characters
    if (!isValidUsername(username)) {
      return res.status(400).json({
        error: "username has to be between 3 & 20 characters in length",
      });
    }
    // - Check if email already exists (return 400 if yes)
    const emailCheck = users.find((user) => user.email === email);
    if (emailCheck) {
      return res.status(400).json({
        error: "email already exists",
      });
    }
    // - Hash password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);
    // - Create user object with unique ID
    const newUser = {
      username: username,
      email: email,
      password: hashedPassword,
      role: role || "user",
      userId: counters.users++,
      createdAt: new Date(),
    };
    // - Add to users array
    users.push(newUser);
    // - Generate JWT token (7 day expiration)
    const token = jwt.sign(
      {
        userId: newUser.userId,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );
    // - Return { token, user } (don't include password)
    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        userId: newUser.userId,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Registering error ", error.message);
    res.status(500).json({
      error: "Registration failed",
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    // - Validate email and password exist in the request body
    if (!email || !password) {
      return res.status(401).json({
        error: "email or password are missing",
      });
    }
    // - Validate email
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }
    // - Find user by email
    // - If not found, return 401 "Invalid credentials"
    const targetedUser = users.find((user) => user.email === email);
    if (!targetedUser) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }
    // - Compare password with bcrypt.compare()
    // - If wrong, return 401
    const validatePassword = await bcrypt.compare(
      password,
      targetedUser.password,
    );
    if (!validatePassword) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }
    // - Generate JWT token
    const token = jwt.sign(
      {
        userId: targetedUser.userId,
        username: targetedUser.username,
        email: targetedUser.email,
        role: targetedUser.role,
      },
      JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );
    // - Return { token, user }
    res.json({
      message: "Login successful",
      token,
      user: {
        username: targetedUser.username,
        email: targetedUser.email,
        role: targetedUser.role,
        userId: targetedUser.userId,
        createdAt: targetedUser.createdAt,
      },
    });
  } catch (error) {
    console.error(`Login error: ${error.message}`);
    res.status(500).json({
      error: "Login failed",
    });
  }
}

// - Find user by req.user.userId
// - Return user info (no password)
function getUser(req, res) {
  const userId = req.user.userId;
  const targetedUser = users.find((user) => user.userId === userId);

  if (!targetedUser) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({
    username: targetedUser.username,
    email: targetedUser.email,
    role: targetedUser.role,
    userId: targetedUser.userId,
    createdAt: targetedUser.createdAt,
  });
}

module.exports = { register, login, getUser };
