const express = require("express");
const router = express.Router();
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const adminController = require("../controllers/adminController");

// **GET /tasks (view all tasks):**
// - Apply authenticateToken AND requireAdmin middlewares
router.get("/", authenticateToken, requireAdmin, adminController.getTasks);

module.exports = router;
