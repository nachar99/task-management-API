const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const taskController = require("../controllers/taskController");

// **GET / (get user's tasks):**
// - Apply authenticateToken middleware
router.get("/", authenticateToken, taskController.getTask);

// **POST / (create task):**
// - Apply authenticateToken middleware
router.post("/", authenticateToken, taskController.createTask);

// **PUT /:id (update task):**
// - Apply authenticateToken middleware
router.put("/:id", authenticateToken, taskController.updateTask);

// **DELETE /:id (delete task):**
// - Apply authenticateToken middleware
router.delete("/:id", authenticateToken, taskController.deleteTask);


module.export = router;
