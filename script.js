// ALUMS - Automated Login & User Management System
// Main JavaScript Application

class ALUMS {
    constructor() {
        this.currentUser = null;
        this.users = [];
        this.logs = [];
        this.init();
    }

    init() {
        this.loadUsers();
        this.setupEventListeners();
        this.checkAuthentication();
    }

    // Load users from localStorage
    loadUsers() {
        const storedUsers = localStorage.getItem('alums_users');
        if (storedUsers) {
            this.users = JSON.parse(storedUsers);
        } else {
            // Initialize with demo users
            this.users = [
                {
                    id: 1,
                    email: 'admin@example.com',
                    username: 'admin',
                    password: 'admin123',
                    role: 'admin',
                    status: 'active',
                    lastLogin: null,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    email: 'user@example.com',
                    username: 'user',
                    password: 'user123',
                    role: 'user',
                    status: 'active',
                    lastLogin: null,
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveUsers();
        }
    }

    // Save users to localStorage
    saveUsers() {
        localStorage.setItem('alums_users', JSON.stringify(this.users));
    }

    // Setup event listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });

        // Logout
        document.querySelector('.logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Mobile menu toggle
        document.getElementById('navToggle').addEventListener('click', () => {
            document.getElementById('navMenu').classList.toggle('active');
        });

        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Password visibility toggles
        document.querySelectorAll('.password-toggle').forEach(toggle => {
            toggle.addEventListener('click', () => {
                this.togglePasswordVisibility(toggle);
            });
        });

        // Password strength checker
        document.getElementById('regPassword').addEventListener('input', (e) => {
            this.checkPasswordStrength(e.target.value);
        });

        // Username availability checker
        document.getElementById('regUsername').addEventListener('input', (e) => {
            this.checkUsernameAvailability(e.target.value);
        });

        // Forgot password
        document.querySelector('.forgot-password').addEventListener('click', (e) => {
            e.preventDefault();
            this.showForgotPasswordModal();
        });

        // Admin tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchAdminTab(btn);
            });
        });

        // Modal close
        document.querySelector('.modal-close').addEventListener('click', () => {
            this.closeModal();
        });

        document.querySelector('.modal-cancel').addEventListener('click', () => {
            this.closeModal();
        });

        // Social login buttons
        document.querySelector('.btn-google').addEventListener('click', () => {
            this.showToast('Google integration coming soon!', 'info');
        });

        document.querySelector('.btn-facebook').addEventListener('click', () => {
            this.showToast('Facebook integration coming soon!', 'info');
        });
    }

    // Check if user is authenticated
    checkAuthentication() {
        const storedUser = localStorage.getItem('alums_currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            this.navigateToPage('dashboard');
        } else {
            this.navigateToPage('login');
        }
    }

    // Navigate to different pages
    navigateToPage(page) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Show selected view
        const viewId = page + 'View';
        const view = document.getElementById(viewId);
        if (view) {
            view.classList.add('active');
        }

        // Update navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') === page) {
                link.classList.add('active');
            }
        });

        // Handle admin link visibility
        const adminLink = document.getElementById('adminLink');
        if (this.currentUser && this.currentUser.role === 'admin') {
            adminLink.style.display = 'block';
        } else {
            adminLink.style.display = 'none';
        }

        // Page-specific actions
        if (page === 'dashboard') {
            this.updateDashboard();
        } else if (page === 'admin') {
            if (this.currentUser && this.currentUser.role !== 'admin') {
                this.showToast('Access denied. Admin privileges required.', 'error');
                this.navigateToPage('dashboard');
            } else {
                this.updateAdminPanel();
            }
        }
    }

    // Handle login
    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        if (!email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        const user = this.users.find(u => 
            (u.email === email || u.username === email) && u.password === password
        );

        if (user) {
            // Update last login
            user.lastLogin = new Date().toISOString();
            this.saveUsers();

            // Store user session
            this.currentUser = user;
            localStorage.setItem('alums_currentUser', JSON.stringify(user));

            // Add activity log
            this.addLog(user.id, 'Login', 'User logged in successfully');

            // Redirect to dashboard
            this.navigateToPage('dashboard');
            this.showToast('Login successful!', 'success');
        } else {
            this.showToast('Invalid email/username or password', 'error');
        }
    }

    // Handle registration
    handleRegister() {
        const email = document.getElementById('regEmail').value;
        const username = document.getElementById('regUsername').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;

        if (!email || !username || !password || !confirmPassword) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }

        if (password.length < 8) {
            this.showToast('Password must be at least 8 characters', 'error');
            return;
        }

        if (!agreeTerms) {
            this.showToast('Please agree to the terms and conditions', 'error');
            return;
        }

        // Check if email or username already exists
        if (this.users.some(u => u.email === email)) {
            this.showToast('Email already exists', 'error');
            return;
        }

        if (this.users.some(u => u.username === username)) {
            this.showToast('Username already exists', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: this.users.length + 1,
            email,
            username,
            password,
            role: 'user',
            status: 'active',
            lastLogin: null,
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveUsers();

        // Add activity log
        this.addLog(newUser.id, 'Registration', 'User registered successfully');

        // Redirect to login
        this.navigateToPage('login');
        this.showToast('Registration successful! Please login.', 'success');
    }

    // Toggle password visibility
    togglePasswordVisibility(toggle) {
        const targetId = toggle.getAttribute('data-target');
        const targetInput = document.getElementById(targetId);
        
        if (targetInput.type === 'password') {
            targetInput.type = 'text';
            toggle.classList.remove('fa-eye');
            toggle.classList.add('fa-eye-slash');
        } else {
            targetInput.type = 'password';
            toggle.classList.remove('fa-eye-slash');
            toggle.classList.add('fa-eye');
        }
    }

    // Check password strength
    checkPasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-bar div');
        const strengthText = document.querySelector('.strength-text span');
        
        let strength = 0;
        let strengthLabel = 'Weak';
        let strengthColor = '#e74c3c';

        if (password.length >= 8) strength++;
        if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
        if (password.match(/[0-9]/)) strength++;
        if (password.match(/[^a-zA-Z0-9]/)) strength++;

        switch (strength) {
            case 0:
            case 1:
                strengthLabel = 'Weak';
                strengthColor = '#e74c3c';
                break;
            case 2:
                strengthLabel = 'Medium';
                strengthColor = '#f39c12';
                break;
            case 3:
                strengthLabel = 'Strong';
                strengthColor = '#2ecc71';
                break;
            case 4:
                strengthLabel = 'Very Strong';
                strengthColor = '#27ae60';
                break;
        }

        strengthBar.style.width = `${strength * 25}%`;
        strengthBar.style.backgroundColor = strengthColor;
        strengthText.textContent = strengthLabel;
        strengthText.style.color = strengthColor;
    }

    // Check username availability
    checkUsernameAvailability(username) {
        const usernameCheck = document.querySelector('.username-check');
        
        if (username.length < 3) {
            usernameCheck.innerHTML = '<i class="fas fa-times" style="color: #e74c3c;"></i>';
            return;
        }

        if (this.users.some(u => u.username === username)) {
            usernameCheck.innerHTML = '<i class="fas fa-times" style="color: #e74c3c;"></i> Username taken';
        } else {
            usernameCheck.innerHTML = '<i class="fas fa-check" style="color: #2ecc71;"></i> Available';
        }
    }

    // Show forgot password modal
    showForgotPasswordModal() {
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        
        modalTitle.textContent = 'Forgot Password';
        modalBody.innerHTML = `
            <p>Enter your email address and we'll send you a link to reset your password.</p>
            <form id="forgotPasswordForm">
                <div class="form-group">
                    <label for="forgotEmail">Email</label>
                    <div class="input-wrapper">
                        <i class="fas fa-envelope"></i>
                        <input type="email" id="forgotEmail" required>
                    </div>
                </div>
                <button type="submit" class="btn btn-primary btn-full">Send Reset Link</button>
            </form>
        `;
        
        this.openModal();
        
        // Handle forgot password form submission
        document.getElementById('forgotPasswordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('forgotEmail').value;
            
            if (this.users.some(u => u.email === email)) {
                this.showToast('Password reset link sent to your email!', 'success');
                this.closeModal();
            } else {
                this.showToast('Email not found', 'error');
            }
        });
    }

    // Switch admin tabs
    switchAdminTab(tab) {
        const tabName = tab.getAttribute('data-tab');
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        tab.classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const tabContent = document.getElementById(tabName + 'Tab');
        if (tabContent) {
            tabContent.classList.add('active');
        }
    }

    // Update dashboard
    updateDashboard() {
        if (!this.currentUser) return;
        
        // Update user info
        const userName = document.querySelector('.user-name');
        const userRole = document.querySelector('.user-role');
        const userAvatar = document.querySelector('.user-avatar');
        
        userName.textContent = this.currentUser.username;
        userRole.textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
        
        // Generate random avatar
        const avatarSeed = this.currentUser.username;
        userAvatar.src = `https://picsum.photos/seed/${avatarSeed}/40/40.jpg`;
    }

    // Update admin panel
    updateAdminPanel() {
        // Update user statistics
        const activeUsers = this.users.filter(u => u.status === 'active').length;
        const totalUsers = this.users.length;
        
        // Update dashboard stats
        document.querySelector('.stat-card:nth-child(1) h3').textContent = totalUsers;
        document.querySelector('.stat-card:nth-child(2) h3').textContent = activeUsers;
        
        // Update user table
        const userTableBody = document.querySelector('.user-table tbody');
        userTableBody.innerHTML = '';
        
        this.users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="checkbox" class="select-user"></td>
                <td>${user.id}</td>
                <td><img src="https://picsum.photos/seed/${user.username}/40/40.jpg" alt="User"></td>
                <td>${user.email}</td>
                <td>${user.username}</td>
                <td><span class="badge badge-${user.role}">${user.role}</span></td>
                <td><span class="badge badge-${user.status}">${user.status}</span></td>
                <td>${user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</td>
                <td>
                    <button class="btn-icon edit-btn" onclick="alums.editUser(${user.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete-btn" onclick="alums.deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            userTableBody.appendChild(row);
        });
        
        // Update activity logs
        this.updateActivityLogs();
    }

    // Update activity logs
    updateActivityLogs() {
        const logTableBody = document.querySelector('.log-table tbody');
        logTableBody.innerHTML = '';
        
        // Show last 10 logs
        const recentLogs = this.logs.slice(-10).reverse();
        
        recentLogs.forEach(log => {
            const user = this.users.find(u => u.id === log.userId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.id}</td>
                <td>${user ? user.email : 'Unknown'}</td>
                <td>${log.action}</td>
                <td>${log.ipAddress}</td>
                <td>${new Date(log.timestamp).toLocaleString()}</td>
                <td>${log.details}</td>
            `;
            logTableBody.appendChild(row);
        });
    }

    // Add activity log
    addLog(userId, action, details, ipAddress = '127.0.0.1') {
        const newLog = {
            id: this.logs.length + 1,
            userId,
            action,
            details,
            ipAddress,
            timestamp: new Date().toISOString()
        };
        
        this.logs.push(newLog);
        localStorage.setItem('alums_logs', JSON.stringify(this.logs));
    }

    // Edit user
    editUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;
        
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        
        modalTitle.textContent = 'Edit User';
        modalBody.innerHTML = `
            <form id="editUserForm">
                <div class="form-group">
                    <label for="editEmail">Email</label>
                    <div class="input-wrapper">
                        <i class="fas fa-envelope"></i>
                        <input type="email" id="editEmail" value="${user.email}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="editUsername">Username</label>
                    <div class="input-wrapper">
                        <i class="fas fa-user"></i>
                        <input type="text" id="editUsername" value="${user.username}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="editRole">Role</label>
                    <select id="editRole" class="form-control">
                        <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="editStatus">Status</label>
                    <select id="editStatus" class="form-control">
                        <option value="active" ${user.status === 'active' ? 'selected' : ''}>Active</option>
                        <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary btn-full">Save Changes</button>
            </form>
        `;
        
        this.openModal();
        
        // Handle edit form submission
        document.getElementById('editUserForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('editEmail').value;
            const username = document.getElementById('editUsername').value;
            const role = document.getElementById('editRole').value;
            const status = document.getElementById('editStatus').value;
            
            // Update user
            user.email = email;
            user.username = username;
            user.role = role;
            user.status = status;
            
            this.saveUsers();
            this.addLog(this.currentUser.id, 'User Update', `Updated user ${username}`);
            
            this.closeModal();
            this.updateAdminPanel();
            this.showToast('User updated successfully!', 'success');
        });
    }

    // Delete user
    deleteUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;
        
        if (confirm(`Are you sure you want to delete ${user.username}?`)) {
            // Remove user
            this.users = this.users.filter(u => u.id !== userId);
            this.saveUsers();
            
            // Remove related logs
            this.logs = this.logs.filter(log => log.userId !== userId);
            localStorage.setItem('alums_logs', JSON.stringify(this.logs));
            
            this.addLog(this.currentUser.id, 'User Deletion', `Deleted user ${user.username}`);
            
            this.updateAdminPanel();
            this.showToast('User deleted successfully!', 'success');
        }
    }

    // Show toast notification
    showToast(message, type = 'info', title = '') {
        const toastContainer = document.getElementById('toastContainer');
        const toastId = 'toast-' + Date.now();
        
        const toastTitle = title || (type.charAt(0).toUpperCase() + type.slice(1));
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.id = toastId;
        toast.innerHTML = `
            <i class="fas toast-icon ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
            <div class="toast-content">
                <div class="toast-title">${toastTitle}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;
        
        toastContainer.appendChild(toast);
        
        // Add close functionality
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toastId);
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            this.removeToast(toastId);
        }, 5000);
    }

    // Remove toast notification
    removeToast(toastId) {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }
    }

    // Open modal
    openModal() {
        document.getElementById('modal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Close modal
    closeModal() {
        document.getElementById('modal').classList.remove('active');
        document.body.style.overflow = '';
    }

    // Logout
    logout() {
        // Add logout log
        if (this.currentUser) {
            this.addLog(this.currentUser.id, 'Logout', 'User logged out');
        }
        
        // Clear session
        this.currentUser = null;
        localStorage.removeItem('alums_currentUser');
        
        // Navigate to login
        this.navigateToPage('login');
        this.showToast('You have been logged out', 'info');
    }
}

// Initialize the application
const alums = new ALUMS();