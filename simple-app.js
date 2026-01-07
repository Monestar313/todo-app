// Simple Todo App - Direct API Calls
const API_BASE = 'http://localhost:5000/api';
let tasks = [];
let currentFilter = 'all';

// Check authentication
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// API Request Helper
async function apiRequest(endpoint, method = 'GET', body = null) {
    console.log(`API Request: ${method} ${endpoint}`, body);
    
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        console.log('API Response status:', response.status);
        
        if (response.status === 401) {
            // Unauthorized - redirect to login
            alert('Session expired. Please login again.');
            localStorage.clear();
            window.location.href = 'login.html';
            return null;
        }

        const data = await response.json();
        console.log('API Response data:', data);
        
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        alert('Error connecting to server: ' + error.message);
        return null;
    }
}

// Initialize
async function init() {
    displayUserInfo();
    await loadTasks();
    setupEventListeners();
}

// Display user info
function displayUserInfo() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const userDisplay = document.getElementById('userDisplay');
    if (userDisplay && user.username) {
        userDisplay.innerHTML = `<span>👤 ${user.username}</span> | <button onclick="logout()" style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:14px;">Logout</button>`;
    }
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        window.location.href = 'login.html';
    }
}

// Load tasks
async function loadTasks() {
    const result = await apiRequest('/tasks');
    if (result && (result.tasks || result.data)) {
        tasks = result.tasks || result.data;
        renderTasks();
        updateStats();
    }
}

// Add task
async function handleTaskSubmit() {
    console.log('handleTaskSubmit called');
    
    const input = document.getElementById('taskInput');
    const title = input.value.trim();

    if (!title) {
        alert('Please enter a task!');
        return;
    }

    const category = document.getElementById('categorySelect').value;
    const priority = document.getElementById('prioritySelect').value;
    const dueDate = document.getElementById('dueDateInput').value || null;
    const description = document.getElementById('taskDescription').value.trim();

    console.log('Adding task:', { title, category, priority, dueDate, description });

    try {
        const result = await apiRequest('/tasks', 'POST', {
            text: title,  // Backend expects 'text' not 'title'
            notes: description,  // Backend uses 'notes' for description
            category,
            priority,
            dueDate
        });

        console.log('API result:', result);

        if (result && (result.task || result.data)) {
            tasks.push(result.task || result.data);
            input.value = '';
            document.getElementById('taskDescription').value = '';
            document.getElementById('dueDateInput').value = '';
            renderTasks();
            updateStats();
            alert('Task added successfully! ✅');
        } else {
            alert('Failed to add task. Error: ' + (result?.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Error adding task: ' + error.message);
    }
}

// Toggle task
async function toggleTask(id) {
    const result = await apiRequest(`/tasks/${id}/toggle`, 'PATCH');
    if (result && (result.task || result.data)) {
        const index = tasks.findIndex(t => t._id === id);
        if (index !== -1) {
            tasks[index] = result.task || result.data;
            renderTasks();
            updateStats();
        }
    }
}

// Delete task
async function deleteTask(id) {
    if (!confirm('Delete this task?')) return;

    const result = await apiRequest(`/tasks/${id}`, 'DELETE');
    if (result) {
        tasks = tasks.filter(t => t._id !== id);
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

// Render tasks
function renderTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    taskList.innerHTML = '';

    // Apply all filters
    let filteredTasks = tasks;
    
    // Status filter
    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(t => t.completed);
    }
    
    // Category filter
    if (currentCategoryFilter !== 'all') {
        filteredTasks = filteredTasks.filter(t => t.category === currentCategoryFilter);
    }
    
    // Priority filter
    if (currentPriorityFilter !== 'all') {
        filteredTasks = filteredTasks.filter(t => t.priority === currentPriorityFilter);
    }
    
    // Apply sorting
    filteredTasks = sortTasks(filteredTasks);

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">No tasks found. Add your first task! 🎯</div>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const priorityIcon = { 
            'high': '<i class="fas fa-exclamation-circle" style="color:#d4af37;"></i>', 
            'medium': '<i class="fas fa-minus-circle" style="color:#f59e0b;"></i>', 
            'low': '<i class="fas fa-arrow-circle-down" style="color:#b8860b;"></i>' 
        };
        const categoryIcon = { 
            'Work': '<i class="fas fa-briefcase"></i>', 
            'Personal': '<i class="fas fa-user"></i>', 
            'Shopping': '<i class="fas fa-shopping-cart"></i>', 
            'Health': '<i class="fas fa-heartbeat"></i>', 
            'Study': '<i class="fas fa-graduation-cap"></i>', 
            'General': '<i class="fas fa-folder"></i>' 
        };

        li.innerHTML = `
            <div style="display:flex;align-items:center;gap:15px;flex:1;">
                <input type="checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="toggleTask('${task._id}')" 
                       style="width:20px;height:20px;cursor:pointer;">
                <div style="flex:1;">
                    <div style="font-size:16px;margin-bottom:5px;font-weight:600;${task.completed ? 'text-decoration:line-through;' : ''}">${task.text || task.title}</div>
                    ${task.notes ? `<div style="font-size:13px;color:#555;margin-bottom:8px;font-style:italic;line-height:1.4;">${task.notes}</div>` : ''}
                    <div style="font-size:12px;color:#888;display:flex;gap:12px;align-items:center;">
                        <span>${categoryIcon[task.category] || categoryIcon['General']} ${task.category}</span>
                        <span>${priorityIcon[task.priority]} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                        ${task.dueDate ? `<span><i class="far fa-calendar-alt"></i> ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                    </div>
                </div>
            </div>
            <button onclick="deleteTask('${task._id}')" 
                    style="background:#d4af37;color:white;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-weight:600;transition:all 0.3s;">
                <i class="fas fa-trash-alt"></i> Delete
            </button>
        `;

        taskList.appendChild(li);
    });
}

// Render filtered tasks (for search)
function renderFilteredTasks(filteredTasks) {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">No tasks found matching your search. 🔍</div>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const priorityIcon = { 
            'high': '<i class="fas fa-exclamation-circle" style="color:#d4af37;"></i>', 
            'medium': '<i class="fas fa-minus-circle" style="color:#f59e0b;"></i>', 
            'low': '<i class="fas fa-arrow-circle-down" style="color:#b8860b;"></i>' 
        };
        const categoryIcon = { 
            'Work': '<i class="fas fa-briefcase"></i>', 
            'Personal': '<i class="fas fa-user"></i>', 
            'Shopping': '<i class="fas fa-shopping-cart"></i>', 
            'Health': '<i class="fas fa-heartbeat"></i>', 
            'Study': '<i class="fas fa-graduation-cap"></i>', 
            'General': '<i class="fas fa-folder"></i>' 
        };

        li.innerHTML = `
            <div style="display:flex;align-items:center;gap:15px;flex:1;">
                <input type="checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="toggleTask('${task._id}')" 
                       style="width:20px;height:20px;cursor:pointer;">
                <div style="flex:1;">
                    <div style="font-size:16px;margin-bottom:5px;font-weight:600;${task.completed ? 'text-decoration:line-through;' : ''}">${task.text || task.title}</div>
                    ${task.notes ? `<div style="font-size:13px;color:#555;margin-bottom:8px;font-style:italic;line-height:1.4;">${task.notes}</div>` : ''}
                    <div style="font-size:12px;color:#888;display:flex;gap:12px;align-items:center;">
                        <span>${categoryIcon[task.category] || categoryIcon['General']} ${task.category}</span>
                        <span>${priorityIcon[task.priority]} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                        ${task.dueDate ? `<span><i class="far fa-calendar-alt"></i> ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                    </div>
                </div>
            </div>
            <button onclick="deleteTask('${task._id}')" 
                    style="background:#d4af37;color:white;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-weight:600;transition:all 0.3s;">
                <i class="fas fa-trash-alt"></i> Delete
            </button>
        `;

        taskList.appendChild(li);
    });
}

// Update stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;

    const totalEl = document.getElementById('totalTasks');
    const activeEl = document.getElementById('activeTasks');
    const completedEl = document.getElementById('completedTasks');

    if (totalEl) totalEl.textContent = `Total: ${total}`;
    if (activeEl) activeEl.textContent = `Active: ${active}`;
    if (completedEl) completedEl.textContent = `Completed: ${completed}`;
}

// Clear completed
async function clearCompleted() {
    if (!confirm('Delete all completed tasks?')) return;

    const completedTasks = tasks.filter(t => t.completed);
    for (const task of completedTasks) {
        await apiRequest(`/tasks/${task._id}`, 'DELETE');
    }
    
    tasks = tasks.filter(t => !t.completed);
    renderTasks();
    updateStats();
}

// Clear all
async function clearAll() {
    if (!confirm('⚠️ Delete ALL tasks? This cannot be undone!')) return;

    for (const task of tasks) {
        await apiRequest(`/tasks/${task._id}`, 'DELETE');
    }
    
    tasks = [];
    renderTasks();
    updateStats();
}

// Setup event listeners
function setupEventListeners() {
    const taskInput = document.getElementById('taskInput');
    if (taskInput) {
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleTaskSubmit();
            }
        });
    }
    
    // Setup search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            if (searchTerm === '') {
                renderTasks();
            } else {
                const filteredTasks = tasks.filter(task => 
                    (task.text || task.title || '').toLowerCase().includes(searchTerm)
                );
                renderFilteredTasks(filteredTasks);
            }
        });
    }
}

// Dark mode toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

// Load dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    const toggle = document.getElementById('darkModeToggle');
    if (toggle) toggle.checked = true;
}

// Search tasks
function searchTasks() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredTasks = tasks.filter(task => 
                (task.text || task.title || '').toLowerCase().includes(searchTerm)
            );
            renderFilteredTasks(filteredTasks);
        });
    }
}

// Sort tasks
let currentSort = 'date';
function changeSortOrder(sortType) {
    currentSort = sortType;
    renderTasks();
}

function sortTasks(tasksArray) {
    const sorted = [...tasksArray];
    switch (currentSort) {
        case 'priority':
            const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
            return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        case 'category':
            return sorted.sort((a, b) => a.category.localeCompare(b.category));
        case 'dueDate':
            return sorted.sort((a, b) => {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
        case 'date':
        default:
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
}

// Filter by category
let currentCategoryFilter = 'all';
function filterByCategory(category) {
    currentCategoryFilter = category;
    
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Filter by priority
let currentPriorityFilter = 'all';
function filterByPriority(priority) {
    currentPriorityFilter = priority;
    
    document.querySelectorAll('.priority-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Export tasks
function exportTasks() {
    if (tasks.length === 0) {
        alert('No tasks to export!');
        return;
    }
    
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    alert('Tasks exported successfully!');
}

// Import tasks
function importTasks() {
    alert('Import feature: Click OK, then select a JSON file with tasks');
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const importedTasks = JSON.parse(event.target.result);
                let successCount = 0;
                
                for (const task of importedTasks) {
                    const result = await apiRequest('/tasks', 'POST', {
                        text: task.text || task.title,
                        category: task.category || 'General',
                        priority: task.priority || 'medium',
                        dueDate: task.dueDate || null
                    });
                    if (result && (result.task || result.data)) {
                        tasks.push(result.task || result.data);
                        successCount++;
                    }
                }
                
                renderTasks();
                updateStats();
                alert(`Successfully imported ${successCount} tasks!`);
            } catch (error) {
                alert('Error importing tasks. Make sure the file is a valid JSON format.');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function cancelEdit() {
    // Placeholder for edit functionality
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', init);




