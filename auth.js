// Authentication Backend using LocalStorage
class AuthBackend {
    constructor() {
        this.usersKey = 'todoApp_users';
        this.currentUserKey = 'todoApp_currentUser';
    }

    // Get all users
    getUsers() {
        const users = localStorage.getItem(this.usersKey);
        return users ? JSON.parse(users) : [];
    }

    // Save users
    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }

    // Check if username exists
    userExists(username) {
        const users = this.getUsers();
        return users.some(user => user.username.toLowerCase() === username.toLowerCase());
    }

    // Register new user
    register(username, email, password) {
        if (this.userExists(username)) {
            return { success: false, message: 'Username already exists!' };
        }

        const users = this.getUsers();
        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: password, // In production, this should be hashed!
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);

        return { success: true, message: 'Account created successfully!' };
    }

    // Login user
    login(username, password) {
        const users = this.getUsers();
        const user = users.find(u => 
            u.username.toLowerCase() === username.toLowerCase() && 
            u.password === password
        );

        if (user) {
            // Save current user (without password for security)
            const currentUser = {
                id: user.id,
                username: user.username,
                email: user.email
            };
            localStorage.setItem(this.currentUserKey, JSON.stringify(currentUser));
            return { success: true, message: 'Login successful!', user: currentUser };
        }

        return { success: false, message: 'Invalid username or password!' };
    }

    // Get current logged-in user
    getCurrentUser() {
        const user = localStorage.getItem(this.currentUserKey);
        return user ? JSON.parse(user) : null;
    }

    // Logout
    logout() {
        localStorage.removeItem(this.currentUserKey);
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    }
}

const authBackend = new AuthBackend();

// Check if already logged in
if (authBackend.isLoggedIn()) {
    window.location.href = 'index.html';
}

// Toggle between login and signup forms
function toggleForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.classList.toggle('active');
    signupForm.classList.toggle('active');
    errorMessage.classList.remove('show');
}

// Show error/success message
function showMessage(message, isError = true) {
    const messageDiv = document.getElementById('errorMessage');
    messageDiv.textContent = message;
    messageDiv.className = 'error-message show ' + (isError ? 'error' : 'success');

    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 4000);
}

// Handle login
function login(event) {
    event.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    const result = authBackend.login(username, password);

    if (result.success) {
        showMessage(result.message, false);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        showMessage(result.message, true);
    }
}

// Handle signup
function signup(event) {
    event.preventDefault();

    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    // Validation
    if (username.length < 3) {
        showMessage('Username must be at least 3 characters long!', true);
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long!', true);
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', true);
        return;
    }

    const result = authBackend.register(username, email, password);

    if (result.success) {
        showMessage(result.message, false);
        setTimeout(() => {
            // Auto login after signup
            authBackend.login(username, password);
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showMessage(result.message, true);
    }
}
