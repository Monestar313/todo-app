const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask,
    addSubtask,
    getStatistics,
    toggleTask
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { createLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validator');

// Validation rules
const taskValidation = [
    body('text')
        .trim()
        .isLength({ min: 1, max: 500 })
        .withMessage('Task text must be between 1 and 500 characters'),
    body('category')
        .optional()
        .isIn(['General', 'Work', 'Personal', 'Shopping', 'Health', 'Study'])
        .withMessage('Invalid category'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Invalid priority'),
    validate
];

// All routes require authentication
router.use(protect);

// Statistics route (must be before /:id)
router.get('/stats', getStatistics);

// Main routes
router.route('/')
    .get(getTasks)
    .post(createLimiter, taskValidation, createTask);

router.route('/:id')
    .get(getTask)
    .put(updateTask)
    .delete(deleteTask);

// Toggle task completion
router.patch('/:id/toggle', toggleTask);

// Subtask routes
router.post('/:id/subtasks', addSubtask);

module.exports = router;
