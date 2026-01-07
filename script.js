// Backend: LocalStorage Management with Multi-User Support
class TodoBackend {
    constructor() {
        this.currentUserKey = 'todoApp_currentUser';
        this.getCurrentUserStorageKey();
    }

    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem(this.currentUserKey);
        return user ? JSON.parse(user) : null;
    }

    // Get storage key for current user
    getCurrentUserStorageKey() {
        const user = this.getCurrentUser();
        if (!user) {
            // Redirect to login if not logged in
            window.location.href = 'login.html';
            return null;
        }
        this.storageKey = `todoList_${user.id}`;
        return this.storageKey;
    }

    // Get all tasks from localStorage for current user
    getTasks() {
        const key = this.getCurrentUserStorageKey();
        if (!key) return [];
        const tasks = localStorage.getItem(key);
        return tasks ? JSON.parse(tasks) : [];
    }

    // Save tasks to localStorage for current user
    saveTasks(tasks) {
        const key = this.getCurrentUserStorageKey();
        if (key) {
            localStorage.setItem(key, JSON.stringify(tasks));
        }
    }

    // Logout
    logout() {
        localStorage.removeItem(this.currentUserKey);
        window.location.href = 'login.html';
    }

    // Add a new task
    addTask(taskText, category = 'General', priority = 'medium', dueDate = null, notes = '', tags = [], recurring = null) {
        const tasks = this.getTasks();
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            category: category,
            priority: priority,
            dueDate: dueDate,
            notes: notes,
            tags: tags,
            recurring: recurring,
            subtasks: [],
            order: tasks.length,
            createdAt: new Date().toLocaleString(),
            completedAt: null
        };
        tasks.push(newTask);
        this.saveTasks(tasks);
        this.checkRecurringTasks();
        return newTask;
    }

    // Add subtask
    addSubtask(taskId, subtaskText) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            if (!task.subtasks) task.subtasks = [];
            task.subtasks.push({
                id: Date.now(),
                text: subtaskText,
                completed: false
            });
            this.saveTasks(tasks);
        }
    }

    // Toggle subtask
    toggleSubtask(taskId, subtaskId) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task && task.subtasks) {
            const subtask = task.subtasks.find(st => st.id === subtaskId);
            if (subtask) {
                subtask.completed = !subtask.completed;
                this.saveTasks(tasks);
            }
        }
    }

    // Delete subtask
    deleteSubtask(taskId, subtaskId) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task && task.subtasks) {
            task.subtasks = task.subtasks.filter(st => st.id !== subtaskId);
            this.saveTasks(tasks);
        }
    }

    // Check and regenerate recurring tasks
    checkRecurringTasks() {
        const tasks = this.getTasks();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        tasks.forEach(task => {
            if (task.recurring && task.completed && task.completedAt) {
                const completedDate = new Date(task.completedAt);
                const nextDate = this.getNextRecurringDate(completedDate, task.recurring);
                
                if (nextDate <= today) {
                    // Create new instance of recurring task
                    task.completed = false;
                    task.completedAt = null;
                    task.dueDate = nextDate.toISOString().split('T')[0];
                }
            }
        });

        this.saveTasks(tasks);
    }

    // Get next recurring date
    getNextRecurringDate(fromDate, recurringPattern) {
        const next = new Date(fromDate);
        
        switch(recurringPattern) {
            case 'daily':
                next.setDate(next.getDate() + 1);
                break;
            case 'weekly':
                next.setDate(next.getDate() + 7);
                break;
            case 'monthly':
                next.setMonth(next.getMonth() + 1);
                break;
            case 'yearly':
                next.setFullYear(next.getFullYear() + 1);
                break;
        }
        
        return next;
    }

    // Save template
    saveTemplate(name, taskData) {
        const templates = JSON.parse(localStorage.getItem('taskTemplates') || '[]');
        templates.push({
            id: Date.now(),
            name: name,
            taskData: taskData
        });
        localStorage.setItem('taskTemplates', JSON.stringify(templates));
    }

    // Get templates
    getTemplates() {
        return JSON.parse(localStorage.getItem('taskTemplates') || '[]');
    }

    // Delete template
    deleteTemplate(id) {
        let templates = this.getTemplates();
        templates = templates.filter(t => t.id !== id);
        localStorage.setItem('taskTemplates', JSON.stringify(templates));
    }

    // Get statistics
    getStatistics() {
        const tasks = this.getTasks();
        const completed = tasks.filter(t => t.completed);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = {
            total: tasks.length,
            completed: completed.length,
            active: tasks.length - completed.length,
            completedToday: completed.filter(t => {
                if (!t.completedAt) return false;
                const compDate = new Date(t.completedAt);
                compDate.setHours(0, 0, 0, 0);
                return compDate.getTime() === today.getTime();
            }).length,
            overdue: tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < today).length,
            highPriority: tasks.filter(t => !t.completed && t.priority === 'high').length,
            streak: this.calculateStreak(tasks)
        };

        return stats;
    }

    // Calculate completion streak
    calculateStreak(tasks) {
        const completed = tasks.filter(t => t.completed && t.completedAt)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

        if (completed.length === 0) return 0;

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (let task of completed) {
            const taskDate = new Date(task.completedAt);
            taskDate.setHours(0, 0, 0, 0);

            if (taskDate.getTime() === currentDate.getTime()) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (taskDate < currentDate) {
                break;
            }
        }

        return streak;
    }

    // Update/Edit a task
    updateTask(id, newText, newCategory, newPriority, newDueDate, newNotes, newTags, newRecurring) {
        const tasks = this.getTasks();
        const task = tasks.find(task => task.id === id);
        if (task) {
            task.text = newText;
            if (newCategory) task.category = newCategory;
            if (newPriority) task.priority = newPriority;
            if (newDueDate !== undefined) task.dueDate = newDueDate;
            if (newNotes !== undefined) task.notes = newNotes;
            if (newTags !== undefined) task.tags = newTags;
            if (newRecurring !== undefined) task.recurring = newRecurring;
            this.saveTasks(tasks);
        }
    }

    // Update task order
    updateTaskOrder(taskId, newOrder) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.order = newOrder;
            this.saveTasks(tasks);
        }
    }

    // Export tasks to JSON
    exportTasks() {
        const tasks = this.getTasks();
        const user = this.getCurrentUser();
        const exportData = {
            user: user.username,
            exportDate: new Date().toISOString(),
            tasks: tasks
        };
        return JSON.stringify(exportData, null, 2);
    }

    // Import tasks from JSON
    importTasks(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (data.tasks && Array.isArray(data.tasks)) {
                const currentTasks = this.getTasks();
                // Merge with existing tasks, avoiding duplicates
                data.tasks.forEach(importedTask => {
                    if (!currentTasks.find(t => t.id === importedTask.id)) {
                        currentTasks.push(importedTask);
                    }
                });
                this.saveTasks(currentTasks);
                return { success: true, count: data.tasks.length };
            }
            return { success: false, message: 'Invalid format' };
        } catch (e) {
            return { success: false, message: 'Invalid JSON' };
        }
    }

    // Delete a task
    deleteTask(id) {
        let tasks = this.getTasks();
        tasks = tasks.filter(task => task.id !== id);
        this.saveTasks(tasks);
    }

    // Toggle task completion
    toggleTask(id) {
        const tasks = this.getTasks();
        const task = tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks(tasks);
            
            // Check for recurring tasks
            if (task.completed && task.recurring) {
                setTimeout(() => this.checkRecurringTasks(), 100);
            }
        }
    }

    // Clear completed tasks
    clearCompleted() {
        let tasks = this.getTasks();
        tasks = tasks.filter(task => !task.completed);
        this.saveTasks(tasks);
    }

    // Clear all tasks
    clearAll() {
        this.saveTasks([]);
    }
}

// Frontend: UI Management
const backend = new TodoBackend();
let currentFilter = 'all';
let currentCategoryFilter = 'all';
let currentPriorityFilter = 'all';
let editingTaskId = null;
let currentSort = 'date'; // date, priority, category
let searchQuery = '';
let darkMode = localStorage.getItem('darkMode') === 'true';
let showCompleted = true;
let currentView = 'list'; // list, calendar, statistics
let expandedTasks = new Set();
let draggedTask = null;
let notificationsEnabled = 'Notification' in window && Notification.permission === 'granted';

// Available categories
const categories = [
    { name: 'General', color: '#667eea', icon: '📋' },
    { name: 'Work', color: '#f093fb', icon: '💼' },
    { name: 'Personal', color: '#4facfe', icon: '👤' },
    { name: 'Shopping', color: '#43e97b', icon: '🛒' },
    { name: 'Health', color: '#fa709a', icon: '❤️' },
    { name: 'Study', color: '#feca57', icon: '📚' }
];

// Priority levels
const priorities = {
    high: { name: 'High', color: '#ff4757', icon: '🔴', order: 1 },
    medium: { name: 'Medium', color: '#ffa502', icon: '🟡', order: 2 },
    low: { name: 'Low', color: '#1e90ff', icon: '🔵', order: 3 }
};

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    // Display current user
    displayCurrentUser();
    
    // Apply dark mode if enabled
    if (darkMode) {
        document.body.classList.add('dark-mode');
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) toggle.checked = true;
    }
    
    renderTasks();
    updateStats();
    
    // Add event listener for Enter key
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleTaskSubmit();
        }
    });

    // Add event listener for search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderTasks();
        });
    }
});

// Display current user info
function displayCurrentUser() {
    const user = backend.getCurrentUser();
    if (user) {
        const userDisplay = document.getElementById('userDisplay');
        if (userDisplay) {
            userDisplay.innerHTML = `
                <span class="username">👤 ${user.username}</span>
                <button class="logout-btn" onclick="logoutUser()">Logout</button>
            `;
        }
    }
}

// Logout function
function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        backend.logout();
    }
}

// Add a new task
function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();
    const categorySelect = document.getElementById('categorySelect');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDateInput');
    
    const selectedCategory = categorySelect ? categorySelect.value : 'General';
    const selectedPriority = prioritySelect ? prioritySelect.value : 'medium';
    const selectedDueDate = dueDateInput && dueDateInput.value ? dueDateInput.value : null;

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    backend.addTask(taskText, selectedCategory, selectedPriority, selectedDueDate);
    input.value = '';
    if (categorySelect) categorySelect.value = 'General';
    if (prioritySelect) prioritySelect.value = 'medium';
    if (dueDateInput) dueDateInput.value = '';
    renderTasks();
    updateStats();
}

// Edit a task
function editTask(id) {
    const tasks = backend.getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    const input = document.getElementById('taskInput');
    const categorySelect = document.getElementById('categorySelect');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDateInput');
    const addBtn = document.getElementById('addBtn');
    const cancelBtn = document.getElementById('cancelBtn');

    input.value = task.text;
    if (categorySelect) categorySelect.value = task.category || 'General';
    if (prioritySelect) prioritySelect.value = task.priority || 'medium';
    if (dueDateInput) dueDateInput.value = task.dueDate || '';
    
    addBtn.textContent = 'Update Task';
    addBtn.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
    input.focus();
}

// Update task (when editing)
function updateTask() {
    if (!editingTaskId) return;

    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();
    const categorySelect = document.getElementById('categorySelect');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDateInput');
    
    const selectedCategory = categorySelect ? categorySelect.value : 'General';
    const selectedPriority = prioritySelect ? prioritySelect.value : 'medium';
    const selectedDueDate = dueDateInput && dueDateInput.value ? dueDateInput.value : null;

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    backend.updateTask(editingTaskId, taskText, selectedCategory, selectedPriority, selectedDueDate);
    
    // Reset form
    cancelEdit();

    renderTasks();
    updateStats();
}

// Cancel editing
function cancelEdit() {
    editingTaskId = null;
    const input = document.getElementById('taskInput');
    const categorySelect = document.getElementById('categorySelect');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDateInput');
    const addBtn = document.getElementById('addBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    
    input.value = '';
    if (categorySelect) categorySelect.value = 'General';
    if (prioritySelect) prioritySelect.value = 'medium';
    if (dueDateInput) dueDateInput.value = '';
    addBtn.textContent = 'Add Task';
    addBtn.style.background = '';
    if (cancelBtn) cancelBtn.style.display = 'none';
}

// Modify addTask to handle both add and update
function handleTaskSubmit() {
    if (editingTaskId) {
        updateTask();
    } else {
        addTask();
    }
}

// Render tasks based on current filter
function renderTasks() {
    const taskList = document.getElementById('taskList');
    let tasks = backend.getTasks();

    // Apply completion filter
    if (currentFilter === 'active') {
        tasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        tasks = tasks.filter(task => task.completed);
    }

    // Apply category filter
    if (currentCategoryFilter !== 'all') {
        tasks = tasks.filter(task => (task.category || 'General') === currentCategoryFilter);
    }

    // Apply priority filter
    if (currentPriorityFilter !== 'all') {
        tasks = tasks.filter(task => (task.priority || 'medium') === currentPriorityFilter);
    }

    // Apply search filter
    if (searchQuery) {
        tasks = tasks.filter(task => 
            task.text.toLowerCase().includes(searchQuery)
        );
    }

    // Sort tasks
    tasks = sortTasks(tasks, currentSort);

    // Clear current list
    taskList.innerHTML = '';

    // Check if empty
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <p>📭 No tasks to show</p>
                <small>${searchQuery ? 'No tasks match your search' : 'Add a task to get started!'}</small>
            </div>
        `;
        return;
    }

    // Render each task
    tasks.forEach(task => {
        const category = categories.find(c => c.name === (task.category || 'General'));
        const categoryColor = category ? category.color : '#667eea';
        const categoryIcon = category ? category.icon : '📋';

        const priority = priorities[task.priority || 'medium'];
        const priorityColor = priority.color;
        const priorityIcon = priority.icon;
        const priorityName = priority.name;

        // Check if task is overdue
        const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
        const dueDateText = task.dueDate ? formatDueDate(task.dueDate, isOverdue) : '';

        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`;
        li.style.borderLeft = `4px solid ${categoryColor}`;
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" 
                   ${task.completed ? 'checked' : ''} 
                   onchange="toggleTask(${task.id})">
            <div class="task-content">
                <span class="task-text">${task.text}</span>
                <div class="task-meta">
                    <span class="task-category" style="background: ${categoryColor}20; color: ${categoryColor};">
                        ${categoryIcon} ${task.category || 'General'}
                    </span>
                    <span class="task-priority" style="background: ${priorityColor}20; color: ${priorityColor};">
                        ${priorityIcon} ${priorityName}
                    </span>
                    ${dueDateText ? `<span class="task-due-date ${isOverdue ? 'overdue-text' : ''}">${dueDateText}</span>` : ''}
                </div>
            </div>
            <span class="task-date">${task.createdAt}</span>
            <button class="edit-btn" onclick="editTask(${task.id})" ${task.completed ? 'disabled' : ''}>
                ✏️ Edit
            </button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
        `;
        taskList.appendChild(li);
    });
}

// Sort tasks
function sortTasks(tasks, sortBy) {
    const sorted = [...tasks];
    
    switch(sortBy) {
        case 'priority':
            sorted.sort((a, b) => {
                const aPriority = priorities[a.priority || 'medium'].order;
                const bPriority = priorities[b.priority || 'medium'].order;
                return aPriority - bPriority;
            });
            break;
        case 'category':
            sorted.sort((a, b) => {
                const aCategory = a.category || 'General';
                const bCategory = b.category || 'General';
                return aCategory.localeCompare(bCategory);
            });
            break;
        case 'dueDate':
            sorted.sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
            break;
        case 'date':
        default:
            sorted.sort((a, b) => b.id - a.id); // Newest first
            break;
    }
    
    return sorted;
}

// Format due date
function formatDueDate(dueDate, isOverdue) {
    const date = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);
    
    const diffTime = taskDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return '📅 Today';
    if (diffDays === 1) return '📅 Tomorrow';
    if (diffDays === -1) return '⚠️ Yesterday';
    if (diffDays < 0) return `⚠️ ${Math.abs(diffDays)} days overdue`;
    if (diffDays <= 7) return `📅 In ${diffDays} days`;
    
    return `📅 ${date.toLocaleDateString()}`;
}

// Filter by priority
function filterByPriority(priority) {
    currentPriorityFilter = priority;
    
    // Update active button
    document.querySelectorAll('.priority-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Change sort order
function changeSortOrder(sortBy) {
    currentSort = sortBy;
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.value = sortBy;
    renderTasks();
}

// Toggle dark mode
function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode);
    document.body.classList.toggle('dark-mode');
}

// Export tasks
function exportTasks() {
    const jsonData = backend.exportTasks();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo-tasks-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    alert('Tasks exported successfully!');
}

// Import tasks
function importTasks() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = backend.importTasks(event.target.result);
                if (result.success) {
                    alert(`Successfully imported ${result.count} tasks!`);
                    renderTasks();
                    updateStats();
                } else {
                    alert(`Import failed: ${result.message}`);
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Filter by category
function filterByCategory(category) {
    currentCategoryFilter = category;
    
    // Update active button
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
    updateStats();
}

// Toggle task completion
function toggleTask(id) {
    backend.toggleTask(id);
    renderTasks();
    updateStats();
}

// Delete a task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        backend.deleteTask(id);
        renderTasks();
        updateStats();
    }
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Clear completed tasks
function clearCompleted() {
    if (confirm('Clear all completed tasks?')) {
        backend.clearCompleted();
        renderTasks();
        updateStats();
    }
}

// Clear all tasks
function clearAll() {
    if (confirm('Are you sure you want to clear all tasks?')) {
        backend.clearAll();
        renderTasks();
        updateStats();
    }
}

// Update statistics
function updateStats() {
    const tasks = backend.getTasks();
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;

    document.getElementById('totalTasks').textContent = `Total: ${total}`;
    document.getElementById('activeTasks').textContent = `Active: ${active}`;
    document.getElementById('completedTasks').textContent = `Completed: ${completed}`;
}
