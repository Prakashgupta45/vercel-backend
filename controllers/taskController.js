const Task = require('../models/Task');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Public
exports.getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Public
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    // Explicit validation rules
    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!priority) {
      return res.status(400).json({ message: 'Priority is required' });
    }
    if (dueDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const inputDate = new Date(dueDate);
      // If valid date check
      if (isNaN(inputDate.getTime())) {
        return res.status(400).json({ message: 'Invalid due date format' });
      }
      if (inputDate < today) {
        return res.status(400).json({ message: 'Due date cannot be in the past' });
      }
    }

    const task = new Task({
      title,
      description,
      priority,
      status: status || 'Pending',
      dueDate: dueDate || null
    });

    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    // Catch Mongoose schema errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Public
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    // Validation if field is updated
    if (title !== undefined && (!title || title.trim() === '')) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (priority !== undefined && !priority) {
      return res.status(400).json({ message: 'Priority is required' });
    }
    if (dueDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const inputDate = new Date(dueDate);
      if (isNaN(inputDate.getTime())) {
        return res.status(400).json({ message: 'Invalid due date format' });
      }
      if (inputDate < today) {
        return res.status(400).json({ message: 'Due date cannot be in the past' });
      }
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    // Set dueDate or null (if cleared)
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
