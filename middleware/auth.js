// **authenticateToken function:**
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

function authenticateToken(req, res, next) {
  // - Check if Authorization header exists
  // - Extract token from "Bearer TOKEN" format
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error:
        "token doesn't exist in authorization header, access token required",
    });
  }

  try {
    // - Verify token with jwt.verify()
    const decoded = jwt.verify(token, JWT_SECRET);
    // - If valid, attach user data to req.user
    req.user = decoded;
    // - If invalid, return 401 Unauthorized
    // - Call next() to continue
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Token expired. Please login again.",
      });
    }

    return res.status(403).json({
      error: "Invalid token",
    });
  }
}

// **requireAdmin function:**
// - Check if req.user.role === "admin"
// - If not, return 403 Forbidden
// - If yes, call next()
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "access denied , admin role required",
    });
  }
  next();
}

module.exports = { authenticateToken, requireAdmin };
