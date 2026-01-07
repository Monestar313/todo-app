const Task = require('../models/Task');

// @desc    Get all tasks for logged in user
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res) => {
    try {
        const { completed, category, priority, search } = req.query;
        
        // Build query
        let query = { user: req.user.id };
        
        if (completed !== undefined) {
            query.completed = completed === 'true';
        }
        
        if (category) {
            query.category = category;
        }
        
        if (priority) {
            query.priority = priority;
        }
        
        if (search) {
            query.text = { $regex: search, $options: 'i' };
        }

        const tasks = await Task.find(query).sort({ order: 1, createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tasks',
            error: error.message
        });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Make sure user owns task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this task'
            });
        }

        res.status(200).json({
            success: true,
            task
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching task'
        });
    }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
    try {
        // Add user to req.body
        req.body.user = req.user.id;

        const task = await Task.create(req.body);

        res.status(201).json({
            success: true,
            task
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating task',
            error: error.message
        });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Make sure user owns task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this task'
            });
        }

        // Update completedAt if completing task
        if (req.body.completed === true && !task.completed) {
            req.body.completedAt = new Date();
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            task
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating task',
            error: error.message
        });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Make sure user owns task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this task'
            });
        }

        await task.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting task'
        });
    }
};

// @desc    Add subtask
// @route   POST /api/tasks/:id/subtasks
// @access  Private
exports.addSubtask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized'
            });
        }

        task.subtasks.push(req.body);
        await task.save();

        res.status(201).json({
            success: true,
            task
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error adding subtask'
        });
    }
};

// @desc    Get task statistics
// @route   GET /api/tasks/stats
// @access  Private
exports.getStatistics = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id });
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = {
            total: tasks.length,
            completed: tasks.filter(t => t.completed).length,
            active: tasks.filter(t => !t.completed).length,
            completedToday: tasks.filter(t => {
                if (!t.completedAt) return false;
                const compDate = new Date(t.completedAt);
                compDate.setHours(0, 0, 0, 0);
                return compDate.getTime() === today.getTime();
            }).length,
            overdue: tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < today).length,
            highPriority: tasks.filter(t => !t.completed && t.priority === 'high').length,
            byCategory: {},
            byPriority: {
                high: tasks.filter(t => t.priority === 'high').length,
                medium: tasks.filter(t => t.priority === 'medium').length,
                low: tasks.filter(t => t.priority === 'low').length
            }
        };

        // Count by category
        ['General', 'Work', 'Personal', 'Shopping', 'Health', 'Study'].forEach(cat => {
            stats.byCategory[cat] = tasks.filter(t => t.category === cat).length;
        });

        res.status(200).json({
            success: true,
            stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics'
        });
    }
};


// @desc    Toggle task completion
// @route   PATCH /api/tasks/:id/toggle
// @access  Private
exports.toggleTask = async (req, res) => {
    try {
        const Task = require('../models/Task');
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Check ownership
        if (task.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this task'
            });
        }

        // Toggle completed status
        task.completed = !task.completed;
        await task.save();

        res.status(200).json({
            success: true,
            task
        });
    } catch (error) {
        console.error('Toggle task error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
