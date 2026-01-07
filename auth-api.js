// Authentication using Backend API
class AuthAPI {
    constructor() {
        this.token = localStorage.getItem('token');
        this.refreshToken = localStorage.getItem('refreshToken');
        this.currentUser = null;
    }

    // Set tokens
    setTokens(token, refreshToken) {
        this.token = token;
        this.refreshToken = refreshToken;
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
    }

    // Clear tokens
    clearTokens() {
        this.token = null;
        this.refreshToken = null;
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
    }

    // Make API request with authentication
    async apiRequest(endpoint, method = 'GET', body = null) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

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
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            throw new Error(error.message);
        }
    }

    // Register new user
    async register(username, email, password) {
        try {
            const data = await this.apiRequest('/auth/register', 'POST', {
                username,
                email,
                password
            });

            if (data.token) {
                this.setTokens(data.token, data.refreshToken);
                this.currentUser = data.user;
                localStorage.setItem('currentUser', JSON.stringify(data.user));
            }

            return { success: true, message: 'Account created successfully!', user: data.user };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    // Login user
    async login(username, password) {
        try {
            const data = await this.apiRequest('/auth/login', 'POST', {
                username,
                password
            });

            if (data.token) {
                this.setTokens(data.token, data.refreshToken);
                this.currentUser = data.user;
                localStorage.setItem('currentUser', JSON.stringify(data.user));
            }

            return { success: true, message: 'Login successful!', user: data.user };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    // Get current logged-in user
    getCurrentUser() {
        if (!this.currentUser) {
            const user = localStorage.getItem('currentUser');
            this.currentUser = user ? JSON.parse(user) : null;
        }
        return this.currentUser;
    }

    // Logout
    logout() {
        this.clearTokens();
        this.currentUser = null;
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.token !== null && this.getCurrentUser() !== null;
    }
}

const authAPI = new AuthAPI();

// Check if already logged in
if (authAPI.isLoggedIn()) {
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
async function login(event) {
    event.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    showMessage('Logging in...', false);

    const result = await authAPI.login(username, password);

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
async function signup(event) {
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

    showMessage('Creating account...', false);

    const result = await authAPI.register(username, email, password);

    if (result.success) {
        showMessage(result.message, false);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showMessage(result.message, true);
    }
}
