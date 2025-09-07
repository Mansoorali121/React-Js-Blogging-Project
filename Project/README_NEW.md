# 📚 Full-Stack Blogging Platform

A comprehensive blogging platform built with modern web technologies, featuring user authentication, blog management, admin panel, and advanced functionality.

## 🚀 Features Implemented

### ✅ **2.2.1 User Registration & Authentication**
- **Secure Registration & Login**: JWT-based authentication with bcrypt password hashing
- **Password Reset**: Complete forgot/reset password flow with crypto tokens
- **Profile Management**: User profile viewing and password change functionality
- **Form Validation**: Client-side and server-side validation with detailed error messages
- **Protected Routes**: Role-based access control for users and admins

### ✅ **2.2.2 Blog Creation & Publishing**
- **Rich Text Editor**: Create and edit blog posts with markdown support
- **Image Support**: File upload functionality for blog images
- **Tags & Categories**: Categorization and tagging system for content organization
- **Draft System**: Save posts as drafts before publishing
- **SEO Optimization**: Meta descriptions and slugs for better search engine visibility

### ✅ **2.2.3 Content Management**
- **User Dashboard**: Personal dashboard for managing posts and profile
- **Blog CRUD Operations**: Create, read, update, delete blog posts
- **Status Management**: Publish, draft, and schedule posts
- **Author Controls**: Full content control for blog authors

### ✅ **2.2.4 Comment System**
- **User Comments**: Registered users can comment on blog posts
- **Comment Moderation**: Authors and admins can moderate comments
- **Flagging System**: Report inappropriate comments for admin review
- **Nested Comments**: Reply functionality for threaded discussions

### ✅ **2.2.5 Search & Browse**
- **Advanced Search**: Search by title, content, category, and tags
- **Filtering**: Filter posts by category, author, and publication status
- **Featured Posts**: Admin-curated featured content on homepage
- **Responsive Design**: Mobile-first responsive layout

### ✅ **2.2.6 Feedback & Reactions**
- **Like System**: Users can like/unlike blog posts
- **Social Sharing**: Share posts on social media platforms
- **Bookmark System**: Save favorite posts for later reading
- **View Counter**: Track post view statistics

### ✅ **2.2.7 User Dashboard**
- **Statistics**: View post views, likes, comments, and engagement metrics
- **Content Management**: Manage all user-created content
- **Profile Settings**: Update profile information and password
- **Bookmarked Posts**: Access saved/bookmarked content

### ✅ **2.2.8 Admin Panel**
- **Complete Admin Dashboard**: Comprehensive admin interface with sidebar navigation
- **User Management**: 
  - View all users with search and pagination
  - Activate/deactivate user accounts
  - Change user roles (user/admin)
  - Delete user accounts (with confirmation)
- **Blog Management**:
  - View all blog posts with filtering
  - Feature/unfeature posts
  - Delete inappropriate content
  - Monitor draft and published content
- **Comment Moderation**:
  - Review flagged comments
  - Approve/reject comments
  - Moderate user-generated content
- **Analytics Dashboard**:
  - User registration trends
  - Blog posting activity
  - Popular categories analysis
  - Most active users
  - Customizable time periods (7, 30, 90 days)
- **System Health Monitoring**:
  - Server uptime and performance metrics
  - Database statistics
  - Memory usage monitoring
  - Real-time system status

## 🛠 Technology Stack

### **Backend**
- **Node.js** v22.19.0 - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** with **Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **multer** - File upload handling
- **helmet** - Security middleware
- **cors** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting
- **compression** - Response compression

### **Frontend**
- **React** v18.2.0 - UI library
- **React Router** v6.15.0 - Client-side routing
- **React Query** - Data fetching and caching
- **styled-components** - CSS-in-JS styling
- **axios** - HTTP client
- **react-toastify** - Notifications
- **react-icons** - Icon library
- **react-hook-form** - Form handling

### **Database**
- **MongoDB Atlas** - Cloud database service
- **Indexes** - Optimized database queries
- **Aggregation** - Complex data analysis for analytics

## 📁 Project Structure

```
Project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # MongoDB connection
│   │   ├── middleware/
│   │   │   ├── auth.js              # Authentication middleware
│   │   │   └── validation.js        # Input validation rules
│   │   ├── models/
│   │   │   ├── User.js              # User schema with auth methods
│   │   │   ├── Blog.js              # Blog post schema
│   │   │   └── Comment.js           # Comment schema
│   │   ├── routes/
│   │   │   ├── auth.js              # Authentication routes
│   │   │   ├── blog.js              # Blog CRUD operations
│   │   │   ├── user.js              # User management
│   │   │   ├── comment.js           # Comment system
│   │   │   └── admin.js             # Admin panel APIs
│   │   └── server.js                # Express server setup
│   ├── package.json                 # Dependencies (442 packages)
│   └── .env                         # Environment variables
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/               # Admin panel components
│   │   │   │   ├── AdminOverview.js
│   │   │   │   ├── UserManagement.js
│   │   │   │   ├── BlogManagement.js
│   │   │   │   ├── CommentModeration.js
│   │   │   │   ├── Analytics.js
│   │   │   │   └── SystemHealth.js
│   │   │   ├── auth/                # Authentication components
│   │   │   ├── layout/              # Layout components
│   │   │   └── ChangePassword.js    # Password change component
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Authentication state
│   │   │   └── ThemeContext.js      # Theme management
│   │   ├── pages/
│   │   │   ├── Home.js              # Homepage with featured posts
│   │   │   ├── Login.js             # Login page
│   │   │   ├── Register.js          # Registration page
│   │   │   ├── ForgotPassword.js    # Password reset request
│   │   │   ├── ResetPassword.js     # Password reset form
│   │   │   ├── Dashboard.js         # User dashboard
│   │   │   ├── Profile.js           # User profile with tabs
│   │   │   ├── AdminDashboard.js    # Admin panel main page
│   │   │   └── ...                  # Other pages
│   │   ├── services/
│   │   │   └── api.js               # Axios configuration
│   │   ├── styles/
│   │   │   └── GlobalStyles.js      # Global CSS styles
│   │   └── App.js                   # Main React component
│   ├── package.json                 # Dependencies (1442 packages)
│   └── .env                         # Frontend environment variables
└── README.md                        # This documentation
```

## 🔒 Security Features

- **JWT Authentication** with 7-day expiration
- **Password Hashing** with bcrypt and salt rounds
- **Input Validation** on both client and server
- **Rate Limiting** (100 requests per 15 minutes)
- **CORS Configuration** for cross-origin security
- **Helmet Middleware** for HTTP security headers
- **SQL Injection Protection** via Mongoose ODM
- **XSS Protection** through input sanitization

## 🚀 Quick Start

### **Prerequisites**
- Node.js v22.19.0 or higher
- MongoDB Atlas account or local MongoDB
- Git

### **Installation**

1. **Clone the repository**
```bash
git clone <repository-url>
cd Project
```

2. **Backend Setup**
```bash
cd backend
npm install
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install
```

4. **Environment Configuration**

Backend `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blog-platform
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
PORT=5000
```

Frontend `.env`:
```env
REACT_APP_API_URL=http://localhost:5000
```

5. **Start the Application**

Backend (Terminal 1):
```bash
cd backend
npm start
```

Frontend (Terminal 2):
```bash
cd frontend
npm start
```

6. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Admin Panel: http://localhost:3000/admin (admin role required)

## 🎯 API Endpoints

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password with token
- `PUT /api/auth/change-password` - Change password (authenticated)
- `GET /api/auth/me` - Get current user

### **Blog Management**
- `GET /api/blogs` - Get all published blogs
- `POST /api/blogs` - Create new blog (authenticated)
- `PUT /api/blogs/:id` - Update blog (author only)
- `DELETE /api/blogs/:id` - Delete blog (author/admin)
- `PUT /api/blogs/:id/like` - Like/unlike blog

### **Admin Routes**
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - User management
- `PUT /api/admin/users/:id/status` - Activate/deactivate user
- `GET /api/admin/blogs` - Blog management
- `PUT /api/admin/blogs/:id/feature` - Feature/unfeature blog
- `GET /api/admin/analytics` - Platform analytics
- `GET /api/admin/system-health` - System monitoring

## 👥 User Roles

### **Regular User**
- Create, edit, delete own blog posts
- Comment on posts
- Like and bookmark posts
- Manage personal profile
- Change password

### **Admin User**
- All user permissions
- Access to admin panel
- User management (activate/deactivate/delete)
- Blog moderation (feature/delete any post)
- Comment moderation
- Platform analytics
- System health monitoring

## 🔧 Development Status

### **Completed Features** ✅
- [x] User authentication and authorization
- [x] Password reset functionality
- [x] Blog CRUD operations
- [x] Comment system with moderation
- [x] Admin panel with full management capabilities
- [x] Analytics and reporting
- [x] System health monitoring
- [x] Responsive UI design
- [x] Form validation and error handling
- [x] File upload system
- [x] Search and filtering

### **Future Enhancements** 📋
- [ ] Email notifications for password reset
- [ ] Advanced rich text editor
- [ ] Image optimization and CDN
- [ ] Advanced analytics charts
- [ ] Social media integration
- [ ] Newsletter system
- [ ] Advanced SEO features
- [ ] Mobile app (React Native)

## 📊 Current Statistics

- **Backend Dependencies**: 442 packages installed
- **Frontend Dependencies**: 1442 packages installed
- **Total Components**: 25+ React components
- **API Endpoints**: 30+ REST endpoints
- **Database Models**: 3 main schemas (User, Blog, Comment)
- **Authentication**: JWT-based with password reset
- **Admin Features**: Complete management dashboard

## 🤝 Contributing

This is a complete full-stack blogging platform with all major functional requirements implemented. The codebase is well-structured, documented, and ready for production deployment with minor environment-specific configurations.

## 📄 License

This project is developed as a comprehensive blogging platform demonstrating modern web development practices and full-stack application architecture.
