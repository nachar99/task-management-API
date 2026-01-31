// ### Phase 5: Authentication Routes (REQUIRED)
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authenticateToken = require("../middleware/auth");

// **POST /register:**
router.post("/register", authController.register);
// **POST /login:**
router.post("/login", authController.login);
// **GET /me (protected):**
// - Apply authenticateToken middleware
router.get("/me", authenticateToken, authController.getUser);



module.exports = router;
