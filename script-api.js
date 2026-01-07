// Task Management using Backend API
class TaskAPI {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    // Make API request with authentication
    async apiRequest(endpoint, method = 'GET', body = null) {
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
        };

        const options = {
            method,
            headers
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${API_URL}${endpoint}`, options);
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    // Token expired, logout
                    this.logout();
                    window.location.href = 'login.html';
                }
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Get all tasks
    async getTasks() {
        try {
            const data = await this.apiRequest('/tasks');
            return data.data || [];
        } catch (error) {
            console.error('Error getting tasks:', error);
            return [];
        }
    }

    // Add new task
    async addTask(title, category = 'Personal', priority = 'medium', dueDate = null) {
        try {
            const data = await this.apiRequest('/tasks', 'POST', {
                title,
                category,
                priority,
                dueDate
            });
            return data.data;
        } catch (error) {
            console.error('Error adding task:', error);
            throw error;
        }
    }

    // Update task
    async updateTask(id, updates) {
        try {
            const data = await this.apiRequest(`/tasks/${id}`, 'PUT', updates);
            return data.data;
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }

    // Toggle task completion
    async toggleTask(id) {
        try {
            const data = await this.apiRequest(`/tasks/${id}/toggle`, 'PATCH');
            return data.data;
        } catch (error) {
            console.error('Error toggling task:', error);
            throw error;
        }
    }

    // Delete task
    async deleteTask(id) {
        try {
            await this.apiRequest(`/tasks/${id}`, 'DELETE');
            return true;
        } catch (error) {
            console.error('Error deleting task:', error);
            throw error;
        }
    }

    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    // Logout
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
    }
}

const taskAPI = new TaskAPI();

// Check authentication
if (!taskAPI.token || !taskAPI.getCurrentUser()) {
    window.location.href = 'login.html';
}

// Global variables
let tasks = [];
let currentFilter = 'all';
let currentSort = 'date-desc';
let editingTaskId = null;

// Initialize the app
async function init() {
    await loadTasks();
    displayUserInfo();
    setupEventListeners();
}

// Load tasks from API
async function loadTasks() {
    try {
        tasks = await taskAPI.getTasks();
        renderTasks();
        updateStats();
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

// Display user info
function displayUserInfo() {
    const user = taskAPI.getCurrentUser();
    if (user) {
        const userDisplay = document.getElementById('userDisplay');
        if (userDisplay) {
            userDisplay.textContent = `👤 ${user.username}`;
        }
    }
}

// Logout handler
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        taskAPI.logout();
        window.location.href = 'login.html';
    }
}

// Add task
async function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const selectedCategory = document.getElementById('categorySelect').value;
    const selectedPriority = document.getElementById('prioritySelect').value;
    const selectedDueDate = document.getElementById('dueDateInput').value || null;

    try {
        const newTask = await taskAPI.addTask(taskText, selectedCategory, selectedPriority, selectedDueDate);
        tasks.push(newTask);
        
        input.value = '';
        document.getElementById('dueDateInput').value = '';
        
        renderTasks();
        updateStats();
    } catch (error) {
        alert('Error adding task: ' + error.message);
    }
}

// Toggle task completion
async function toggleTask(id) {
    try {
        const updatedTask = await taskAPI.toggleTask(id);
        const index = tasks.findIndex(t => t._id === id);
        if (index !== -1) {
            tasks[index] = updatedTask;
            renderTasks();
            updateStats();
        }
    } catch (error) {
        alert('Error updating task: ' + error.message);
    }
}

// Delete task
async function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        try {
            await taskAPI.deleteTask(id);
            tasks = tasks.filter(t => t._id !== id);
            renderTasks();
            updateStats();
        } catch (error) {
            alert('Error deleting task: ' + error.message);
        }
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t._id === id);
    if (!task) return;

    document.getElementById('taskInput').value = task.title;
    document.getElementById('categorySelect').value = task.category;
    document.getElementById('prioritySelect').value = task.priority;
    document.getElementById('dueDateInput').value = task.dueDate ? task.dueDate.split('T')[0] : '';

    editingTaskId = id;
    document.getElementById('addBtn').textContent = 'Update Task';
    document.getElementById('addBtn').style.background = '#f39c12';
}

// Update task
async function updateTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const selectedCategory = document.getElementById('categorySelect').value;
    const selectedPriority = document.getElementById('prioritySelect').value;
    const selectedDueDate = document.getElementById('dueDateInput').value || null;

    try {
        const updatedTask = await taskAPI.updateTask(editingTaskId, {
            title: taskText,
            category: selectedCategory,
            priority: selectedPriority,
            dueDate: selectedDueDate
        });

        const index = tasks.findIndex(t => t._id === editingTaskId);
        if (index !== -1) {
            tasks[index] = updatedTask;
        }

        input.value = '';
        document.getElementById('dueDateInput').value = '';
        editingTaskId = null;
        document.getElementById('addBtn').textContent = 'Add Task';
        document.getElementById('addBtn').style.background = '';

        renderTasks();
        updateStats();
    } catch (error) {
        alert('Error updating task: ' + error.message);
    }
}

// Handle add/update button click
function handleAddTask() {
    if (editingTaskId) {
        updateTask();
    } else {
        addTask();
    }
}

// Render tasks
function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    let filteredTasks = filterTasks(tasks);
    filteredTasks = sortTasks(filteredTasks);

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">No tasks found. Add your first task above! 🎯</div>';
        return;
    }

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

// Create task element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`;
    li.dataset.id = task._id;

    const priorityEmoji = {
        'high': '🔴',
        'medium': '🟡',
        'low': '🟢'
    };

    const categoryEmoji = {
        'Work': '💼',
        'Personal': '👤',
        'Shopping': '🛒',
        'Health': '💪',
        'Other': '📌'
    };

    let dueDateHTML = '';
    if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const isOverdue = dueDate < today && !task.completed;
        const isToday = dueDate.toDateString() === today.toDateString();
        
        dueDateHTML = `
            <span class="task-due-date ${isOverdue ? 'overdue' : ''} ${isToday ? 'today' : ''}">
                📅 ${dueDate.toLocaleDateString()}
            </span>
        `;
    }

    li.innerHTML = `
        <div class="task-content">
            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                   onchange="toggleTask('${task._id}')" class="task-checkbox">
            <span class="task-text">${task.title}</span>
            <div class="task-meta">
                <span class="task-category">${categoryEmoji[task.category] || '📌'} ${task.category}</span>
                <span class="task-priority">${priorityEmoji[task.priority]} ${task.priority}</span>
                ${dueDateHTML}
            </div>
        </div>
        <div class="task-actions">
            <button onclick="editTask('${task._id}')" class="edit-btn" title="Edit">✏️</button>
            <button onclick="deleteTask('${task._id}')" class="delete-btn" title="Delete">🗑️</button>
        </div>
    `;

    return li;
}

// Filter tasks
function filterTasks(tasksArray) {
    switch (currentFilter) {
        case 'active':
            return tasksArray.filter(t => !t.completed);
        case 'completed':
            return tasksArray.filter(t => t.completed);
        case 'work':
        case 'personal':
        case 'shopping':
        case 'health':
        case 'other':
            const category = currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1);
            return tasksArray.filter(t => t.category === category);
        default:
            return tasksArray;
    }
}

// Sort tasks
function sortTasks(tasksArray) {
    const sorted = [...tasksArray];
    
    switch (currentSort) {
        case 'date-asc':
            return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        case 'date-desc':
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        case 'priority':
            const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
            return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        case 'alphabetical':
            return sorted.sort((a, b) => a.title.localeCompare(b.title));
        default:
            return sorted;
    }
}

// Set filter
function setFilter(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Set sort
function setSort(sort) {
    currentSort = sort;
    renderTasks();
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completedTasks').textContent = completed;

    // Update progress bar
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    progressBar.style.width = percentage + '%';
    progressText.textContent = percentage + '%';
}

// Clear completed tasks
async function clearCompleted() {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        const completedTasks = tasks.filter(t => t.completed);
        
        try {
            for (const task of completedTasks) {
                await taskAPI.deleteTask(task._id);
            }
            
            tasks = tasks.filter(t => !t.completed);
            renderTasks();
            updateStats();
        } catch (error) {
            alert('Error clearing completed tasks: ' + error.message);
        }
    }
}

// Clear all tasks
async function clearAll() {
    if (confirm('⚠️ Are you sure you want to delete ALL tasks? This cannot be undone!')) {
        try {
            for (const task of tasks) {
                await taskAPI.deleteTask(task._id);
            }
            
            tasks = [];
            renderTasks();
            updateStats();
        } catch (error) {
            alert('Error clearing all tasks: ' + error.message);
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    // Add task on Enter key
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    });

    // Sort change
    document.getElementById('sortSelect').addEventListener('change', (e) => {
        setSort(e.target.value);
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
