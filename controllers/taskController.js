const { tasks, counters } = require("../server");

function isValidTitle(title) {
  return typeof title === "string" && title.length >= 3 && title.length <= 100;
}
function isValidDescription(description) {
  return typeof description === "string" && description.length >= 10;
}
function isValidStatus(status) {
  return (
    status === "todo" || status === "in-progress" || status === "completed"
  );
}

function getTask(req, res) {
  const userId = req.user.userId;
  // - Filter tasks where task.userId === req.user.userId
  const userTasks = tasks.filter((task) => task.userId === userId);

  if (userTasks.length === 0) {
    return res.status(404).json({
      error: "No tasks found for this user",
    });
  }
  // - Return user's tasks only
  res.json({
    tasks: userTasks,
  });
}

function createTask(req, res) {
  const { title, description, status, priority, dueDate } = req.body;
  // - Validate title, description, status provided
  if (!title || !description || !status) {
    return res.status(400).json({
      error: "title, description, status are required",
    });
  }

  // validate title is between 3 and 100 characters
  if (!isValidTitle(title)) {
    return res.status(400).json({
      error: "title has to be between 3 and 100 characters and a string",
    });
  }
  // validate description is at least 10 characters
  if (!isValidDescription(description)) {
    return res.status(400).json({
      error: "description has to be at minimum 10 characters and a string",
    });
  }
  // - Validate status is one of: "todo", "in-progress", "completed"
  if (!isValidStatus(status)) {
    return res.status(400).json({
      error: "status has to be either one of todo, in-progress, completed",
    });
  }
  // - Create task object with unique ID
  const userId = req.user.userId;
  // - Set task.userId = req.user.userId
  const newTask = {
    taskId: counters.tasks++,
    title: title,
    description: description,
    status: status,
    priority: priority,
    dueDate: dueDate,
    userId: userId,
    createdAt: new Date(),
  };
  // - Add to tasks array
  tasks.push(newTask);

  // - Return created task
  res.status(201).json({
    message: "new task created",
    task: newTask,
  });
}

function updateTask(req, res) {
  const { title, description, status, priority, dueDate } = req.body;

  // - Find task by ID
  const taskId = parseInt(req.params.id);

  // - Check if exists (404 if not)
  let targetedTask = tasks.find((task) => task.taskId === taskId);
  if (!targetedTask) {
    return res.status(404).json({
      error: "task with this task id doesnt exist",
    });
  }

  // - Verify task.userId === req.user.userId (403 if not owner)
  const userId = req.user.userId;
  if (targetedTask.userId !== userId) {
    return res.status(403).json({
      error: "this user can't update this task , access denied",
    });
  }

  // - Update allowed fields (title, description, status, priority, dueDate)
  if (title) targetedTask.title = title;
  if (description) targetedTask.description = description;
  if (status) targetedTask.status = status;
  if (priority) targetedTask.priority = priority;
  if (dueDate) targetedTask.dueDate = dueDate;

  // - Return updated task
  res.json({
    message: "task updated successfully",
    task: targetedTask,
  });
}

function deleteTask(req, res) {
  // - Find task by ID
  const taskId = parseInt(req.params.id);
  const targetedTask = tasks.find((task) => task.taskId === taskId);
  if (!targetedTask) {
    return res.status(404).json({
      error: "task wasn't found",
    });
  }

  // - Verify ownership
  const userId = req.user.userId;
  if (targetedTask.userId !== userId) {
    return res.status(403).json({
      error: "this user can't delete this task , access denied",
    });
  }

  // - Remove from tasks array
  const targetedTaskIndex = tasks.findIndex((task) => task.taskId === taskId);
  tasks.splice(targetedTaskIndex, 1);

  // - Return success message
  res.json({
    message: "task deleted successfully",
  });
}

module.exports = { getTask, createTask, updateTask, deleteTask };
