// import packages
// - Load dotenv
// - Import express, cors, helmet, express-rate-limit
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
dotenv.config();

//- Create Express app
const app = express();
const PORT = process.env.PORT || 3001;

//- Apply middleware: helmet(), cors(), express.json()
app.use(express.json());
app.use(cors());
app.use(helmet());

// In server.js, add arrays for in-memory storage:
// - users array (start with one admin user with pre-hashed password)

// import routes
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const adminRoutes = require("./routes/adminRoutes");

let users = [
  {
    name: "admin1",
    role: "admin",
    password: process.env.PRE_HASHED_ADMIN_PASSWORD,
  },
];

// - tasks array (start empty)
let tasks = [];

// - ID counter variables
let counters = {
  users: 1,
  tasks: 0,
};

//- Set up rate limiting for auth routes
const limiter = rateLimit({
  windowMs: 1000 * 60 * 720,
  max: 10,
  message: "too many request from this IP , please try again later",
});

// app.use("/api/auth", authRoutes)
// app.use("/api/tasks", taskRoutes)
// app.use("/api/admin", adminRoutes)
app.use("/api/auth", limiter, authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/admin", adminRoutes);

//- Create root route (GET /) returning API info
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Task management API project",
    endpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      get_my_profile_info: "GET /api/auth/me",
      get_user_tasks: "GET /api/tasks",
      create_task: "POST /api/tasks",
      edit_task: "PUT /api/tasks/:id",
      delete_task: "DELETE /api/tasks/:id",
    },
    note: "Create, edit , delete , view tasks using this API",
  });
});

// - Add basic error handling
app.use((req, res) => {
  res.status(404).json({
    error: "route doesn't exist",
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Internal server error",
  });
});

//- Start server listening on PORT
app.listen(PORT, () => {
  console.log("server working on PORT: ", PORT);
});

module.exports = { users, tasks, counters };
