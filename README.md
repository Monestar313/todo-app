# 📝 My To-Do List App

A beautiful, feature-rich to-do list web application with user authentication and multi-user support.

![To-Do List App](https://img.shields.io/badge/Status-Complete-success)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## ✨ Features

### 🔐 Authentication System
- **Login & Signup** - Secure user authentication
- **Multi-User Support** - Each user has their own task list
- **Session Persistence** - Stay logged in across browser sessions
- **Form Validation** - Username (min 3 chars) and password (min 6 chars) validation

### ✅ Task Management
- **Add Tasks** - Create new tasks with categories
- **Edit Tasks** - Modify existing tasks (text and category)
- **Complete Tasks** - Mark tasks as done with checkbox
- **Delete Tasks** - Remove tasks individually
- **Filter by Status** - View All, Active, or Completed tasks
- **Filter by Category** - Filter tasks by 6 different categories
- **Statistics** - Real-time task count (Total, Active, Completed)

### 🏷️ Categories
- 📋 **General** - Default category
- 💼 **Work** - Work-related tasks
- 👤 **Personal** - Personal tasks
- 🛒 **Shopping** - Shopping lists
- ❤️ **Health** - Health and fitness
- 📚 **Study** - Learning and education

### 🎨 UI/UX Features
- **Beautiful Gradient Design** - Modern purple gradient background
- **Smooth Animations** - SlideIn, fadeIn, and shake effects
- **Color-Coded Categories** - Each category has unique color and icon
- **Responsive Design** - Works perfectly on mobile and desktop
- **User Profile Display** - Shows logged-in username
- **Hover Effects** - Interactive button animations

### 💾 Data Storage
- **LocalStorage Backend** - No server required, all data stored locally
- **User-Specific Storage** - Each user's tasks are isolated
- **Persistent Data** - Tasks survive page refreshes

## 🚀 Live Demo

[View Live Demo](https://yourusername.github.io/todo-app/)

## 📁 Project Structure

\\\
todo-app/
├── login.html          # Authentication page
├── auth-style.css      # Authentication styling
├── auth.js             # Authentication logic
├── index.html          # Main application
├── style.css           # App styling
├── script.js           # App logic
└── README.md           # Documentation
\\\

## 🛠️ Installation

### Option 1: Direct Use
1. Download or clone this repository
2. Open \login.html\ in your browser
3. Create an account and start using!

### Option 2: Run Locally
\\\ash
# Clone the repository
git clone https://github.com/yourusername/todo-app.git

# Navigate to directory
cd todo-app

# Open in browser (or use a local server)
open login.html
# or
python -m http.server 8000
\\\

## 📖 How to Use

### Getting Started
1. **Create Account**: Click "Sign up here" and fill in your details
2. **Login**: Enter your username and password
3. **Add Tasks**: Type a task, select a category, and click "Add Task"

### Managing Tasks
- **Complete**: Check the checkbox to mark as done
- **Edit**: Click the "✏️ Edit" button, modify, and click "Update Task"
- **Delete**: Click "Delete" to remove a task
- **Filter**: Use status filters (All/Active/Completed) and category filters

### Categories
Each task can be assigned to one of 6 categories:
- Select category from dropdown when adding/editing
- Click category emoji buttons to filter
- Each task displays a colored badge with its category

## 🎯 Features in Detail

### Task Editing
- Click Edit button on any task
- Task appears in input field for modification
- Button changes to "Update Task"
- Cannot edit completed tasks (uncheck first)

### Category System
- 6 predefined categories with unique colors
- Color-coded left border on each task
- Category badge displayed on task
- Quick filter by category with emoji buttons

### Multi-User System
- Each user has completely separate task lists
- User profile displayed in header
- Logout button to switch accounts
- Auto-redirect to login if not authenticated

## 🔒 Security Notes

⚠️ **Important**: This app uses LocalStorage for authentication and is intended for educational purposes or single-user scenarios. For production use:
- Implement proper backend authentication
- Use password hashing (bcrypt, argon2)
- Add HTTPS/SSL encryption
- Implement JWT or session tokens
- Add CSRF protection

## 🌐 Deployment

### GitHub Pages
1. Push code to GitHub repository
2. Go to Settings → Pages
3. Select branch (main) and folder (root)
4. Click Save
5. Access at: \https://yourusername.github.io/todo-app/login.html\

### Netlify
1. Drag and drop the folder to Netlify
2. Or connect GitHub repository
3. Deploy automatically

### Vercel
1. Import from GitHub
2. Deploy with one click
3. Automatic HTTPS included

## 🛡️ Browser Compatibility

- ✅ Chrome (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Edge (Latest)
- ✅ Mobile Browsers

## 📱 Mobile Responsive

Fully responsive design that works on:
- 📱 Smartphones
- 📱 Tablets
- 💻 Laptops
- 🖥️ Desktops

## 🐛 Known Issues

- LocalStorage has 5-10MB limit (sufficient for ~10,000 tasks)
- Data is device-specific (doesn't sync across devices)
- Clearing browser data will delete all tasks

## 🔮 Future Enhancements

- [ ] Password reset functionality
- [ ] Task priorities (High/Medium/Low)
- [ ] Due dates and reminders
- [ ] Task search functionality
- [ ] Export/Import tasks (JSON/CSV)
- [ ] Dark mode theme
- [ ] Recurring tasks
- [ ] Task notes/description
- [ ] Backend API integration
- [ ] Cloud sync across devices

## 👨‍💻 Author

Created with ❤️ by [Abdullah-AlQaisi]

## 📄 License

MIT License - feel free to use this project for learning and personal use!

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Show Your Support

Give a ⭐️ if you like this project!

---

**Built with HTML, CSS, and JavaScript** | **No frameworks, pure vanilla JS!**
