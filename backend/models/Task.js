const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true
    },
    completed: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    text: {
        type: String,
        required: [true, 'Task text is required'],
        trim: true,
        maxlength: [500, 'Task text cannot exceed 500 characters']
    },
    notes: {
        type: String,
        trim: true,
        maxlength: [2000, 'Notes cannot exceed 2000 characters']
    },
    completed: {
        type: Boolean,
        default: false,
        index: true
    },
    category: {
        type: String,
        enum: ['General', 'Work', 'Personal', 'Shopping', 'Health', 'Study'],
        default: 'General',
        index: true
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
        index: true
    },
    dueDate: {
        type: Date,
        index: true
    },
    recurring: {
        type: String,
        enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
        default: 'none'
    },
    tags: [{
        type: String,
        trim: true
    }],
    subtasks: [subtaskSchema],
    order: {
        type: Number,
        default: 0
    },
    completedAt: Date
}, {
    timestamps: true
});

// Index for efficient queries
taskSchema.index({ user: 1, completed: 1, dueDate: 1 });
taskSchema.index({ user: 1, category: 1 });
taskSchema.index({ user: 1, priority: 1 });

// Virtual for checking if task is overdue
taskSchema.virtual('isOverdue').get(function() {
    if (!this.dueDate || this.completed) return false;
    return this.dueDate < new Date();
});

// Method to mark task as complete
taskSchema.methods.markComplete = function() {
    this.completed = true;
    this.completedAt = new Date();
    return this.save();
};

// Method to get subtask progress
taskSchema.methods.getSubtaskProgress = function() {
    if (!this.subtasks || this.subtasks.length === 0) {
        return { completed: 0, total: 0, percentage: 0 };
    }
    
    const completed = this.subtasks.filter(st => st.completed).length;
    const total = this.subtasks.length;
    const percentage = Math.round((completed / total) * 100);
    
    return { completed, total, percentage };
};

module.exports = mongoose.model('Task', taskSchema);
