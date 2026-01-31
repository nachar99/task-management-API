const { tasks } = require("../server");

function getTasks(req, res) {
  // - Return ALL tasks from array (not filtered by user)
  const allTasks = tasks.sort((a, b) => a.taskId - b.taskId);

  // - Include task owner info
  res.json({
    allTasks: allTasks,
  });
}

module.exports = {getTasks};
