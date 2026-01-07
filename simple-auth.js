// Simple Authentication - Direct API Calls
const API_BASE = 'http://localhost:5000/api';

// Check if already logged in
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token && window.location.pathname.includes('login.html')) {
        window.location.href = 'index.html';
    }
});

// Toggle between login and signup forms
function toggleForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.classList.toggle('active');
    signupForm.classList.toggle('active');
    if (forgotPasswordForm) {
        forgotPasswordForm.classList.remove('active');
    }
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

// Show forgot password form
function showForgotPassword() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.classList.remove('active');
    signupForm.classList.remove('active');
    forgotPasswordForm.classList.add('active');
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

// Show login form
function showLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    forgotPasswordForm.classList.remove('active');
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

// Handle forgot password
async function handleForgotPassword(event) {
    event.preventDefault();

    const email = document.getElementById('forgotEmail').value.trim();

    if (!email) {
        showMessage('Please enter your email address', true);
        return;
    }

    showMessage('Sending reset link...', false);

    try {
        const response = await fetch(`${API_BASE}/auth/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Password reset link sent! Check your email.', false);
            document.getElementById('forgotEmail').value = '';
            
            // Show success message for longer
            setTimeout(() => {
                showLoginForm();
            }, 3000);
        } else {
            showMessage(data.message || 'Failed to send reset link. Please try again.', true);
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        showMessage('Note: Password reset feature requires email configuration on the server. Contact administrator.', true);
    }
}

// Show message
function showMessage(message, isError = true) {
    const messageDiv = document.getElementById('errorMessage');
    if (!messageDiv) return;
    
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

    if (!username || !password) {
        showMessage('Please enter username and password', true);
        return;
    }

    showMessage('Logging in...', false);

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok && (data.accessToken || data.token)) {
            localStorage.setItem('token', data.accessToken || data.token);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            
            showMessage('Login successful!', false);
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showMessage(data.message || 'Login failed', true);
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Error connecting to server. Make sure the backend is running.', true);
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

    if (!/\d/.test(password)) {
        showMessage('Password must contain at least one number!', true);
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', true);
        return;
    }

    showMessage('Creating account...', false);

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok && (data.accessToken || data.token)) {
            localStorage.setItem('token', data.accessToken || data.token);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            
            showMessage('Account created successfully!', false);
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            showMessage(data.message || 'Registration failed', true);
        }
    } catch (error) {
        console.error('Signup error:', error);
        showMessage('Error connecting to server. Make sure the backend is running.', true);
    }
}
