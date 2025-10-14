# Sequence Diagram - Daily Blog Platform

## Overview
This document contains multiple sequence diagrams showing the interaction flow between different components of the system for various use cases.

## 1. User Registration & Authentication Sequence

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Frontend
    participant AuthAPI
    participant AuthService
    participant Database
    participant EmailService
    
    User->>Browser: Navigate to Register Page
    Browser->>Frontend: Load Registration Form
    Frontend->>Browser: Display Form
    
    User->>Browser: Fill Registration Details
    User->>Browser: Submit Form
    Browser->>Frontend: POST Registration Data
    
    Frontend->>Frontend: Validate Input
    Frontend->>AuthAPI: POST /api/auth/register
    
    AuthAPI->>AuthAPI: Validate Request
    AuthAPI->>AuthService: register(userData)
    
    AuthService->>Database: Check if User Exists
    Database-->>AuthService: User Not Found
    
    AuthService->>AuthService: Hash Password
    AuthService->>Database: Create User (role: visitor)
    Database-->>AuthService: User Created
    
    AuthService->>AuthService: Generate JWT Token
    AuthService->>EmailService: sendWelcomeEmail(user)
    EmailService-->>AuthService: Email Queued
    
    AuthService-->>AuthAPI: Return User & Token
    AuthAPI-->>Frontend: 201 Created {user, token}
    
    Frontend->>Frontend: Store Token in localStorage
    Frontend->>Browser: Redirect to Home
    Browser->>User: Display Success Message
```

## 2. Blog Creation & Submission Sequence

```mermaid
sequenceDiagram
    actor Writer
    participant Browser
    participant Frontend
    participant BlogAPI
    participant AuthMiddleware
    participant BlogService
    participant Database
    participant NotificationService
    
    Writer->>Browser: Navigate to Blog Editor
    Browser->>Frontend: Load Editor Page
    Frontend->>Frontend: Check User Role
    
    alt User is Visitor
        Frontend->>Browser: Show RoleGuard Component
        Browser->>Writer: Display Upgrade Message
    else User is Writer/Admin
        Frontend->>Browser: Display Blog Editor
        
        Writer->>Browser: Write Blog Content
        Writer->>Browser: Add Title, Tags, Category
        Writer->>Browser: Upload Featured Image
        
        Browser->>Frontend: Upload Image
        Frontend->>BlogAPI: POST /api/upload/image
        BlogAPI-->>Frontend: Return Image URL
        
        Writer->>Browser: Click Submit
        Browser->>Frontend: POST Blog Data
        
        Frontend->>BlogAPI: POST /api/blogs
        BlogAPI->>AuthMiddleware: Verify JWT Token
        AuthMiddleware->>AuthMiddleware: Decode Token
        AuthMiddleware->>Database: Verify User
        Database-->>AuthMiddleware: User Valid
        
        AuthMiddleware->>BlogAPI: User Authenticated
        BlogAPI->>AuthMiddleware: Check Writer Permission
        AuthMiddleware-->>BlogAPI: Permission Granted
        
        BlogAPI->>BlogService: createBlog(blogData, userId)
        BlogService->>BlogService: Generate Slug
        BlogService->>BlogService: Calculate Read Time
        BlogService->>BlogService: Set Status (pending)
        
        BlogService->>Database: Save Blog
        Database-->>BlogService: Blog Saved
        
        BlogService->>NotificationService: Notify Admins
        NotificationService->>Database: Create Notifications
        
        BlogService-->>BlogAPI: Return Blog
        BlogAPI-->>Frontend: 201 Created {blog}
        
        Frontend->>Browser: Redirect to My Posts
        Browser->>Writer: Display Success Message
    end
```

## 3. Admin Post Approval Sequence

```mermaid
sequenceDiagram
    actor Admin
    participant Browser
    participant AdminPanel
    participant AdminAPI
    participant AuthMiddleware
    participant AdminService
    participant BlogService
    participant Database
    participant NotificationService
    participant EmailService
    
    Admin->>Browser: Navigate to Admin Dashboard
    Browser->>AdminPanel: Load Dashboard
    AdminPanel->>AdminAPI: GET /api/admin/pending-posts
    
    AdminAPI->>AuthMiddleware: Verify Admin Token
    AuthMiddleware->>Database: Verify Admin Role
    Database-->>AuthMiddleware: Role Verified
    AuthMiddleware-->>AdminAPI: Admin Authenticated
    
    AdminAPI->>AdminService: getPendingPosts()
    AdminService->>Database: Query Pending Blogs
    Database-->>AdminService: Return Pending Posts
    AdminService-->>AdminAPI: Return Posts
    AdminAPI-->>AdminPanel: 200 OK {posts}
    
    AdminPanel->>Browser: Display Pending Posts List
    
    Admin->>Browser: Click Review Post
    Browser->>AdminPanel: Load Review Modal
    AdminPanel->>AdminAPI: GET /api/blogs/:id/full
    AdminAPI->>Database: Fetch Full Blog
    Database-->>AdminAPI: Return Blog Data
    AdminAPI-->>AdminPanel: 200 OK {blog}
    
    AdminPanel->>Browser: Display Full Post Content
    
    Admin->>Browser: Click Approve & Feature
    Browser->>AdminPanel: Confirm Approval
    AdminPanel->>AdminAPI: PUT /api/admin/approve-post/:id
    
    AdminAPI->>AuthMiddleware: Verify Admin
    AuthMiddleware-->>AdminAPI: Verified
    
    AdminAPI->>AdminService: approvePost(postId, adminId)
    AdminService->>BlogService: updateBlogStatus()
    
    BlogService->>Database: Update Blog
    Note over Database: status: published<br/>publishedAt: now<br/>isFeatured: true<br/>approvedBy: adminId
    Database-->>BlogService: Blog Updated
    
    BlogService->>NotificationService: notifyAuthor()
    NotificationService->>Database: Create Notification
    NotificationService->>EmailService: sendPostApprovedEmail()
    EmailService-->>NotificationService: Email Sent
    
    BlogService-->>AdminService: Blog Approved
    AdminService-->>AdminAPI: Success
    AdminAPI-->>AdminPanel: 200 OK {blog}
    
    AdminPanel->>Browser: Update UI
    Browser->>Admin: Display Success Toast
```

## 4. User Role Upgrade Request Sequence

```mermaid
sequenceDiagram
    actor Visitor
    participant Browser
    participant Frontend
    participant ContactAPI
    participant Database
    participant NotificationService
    participant EmailService
    actor Admin
    
    Visitor->>Browser: Try to Create Blog
    Browser->>Frontend: Check canWrite()
    Frontend->>Frontend: User role = visitor
    Frontend->>Browser: Show RoleGuard
    
    Visitor->>Browser: Click Contact Admin
    Browser->>Frontend: Navigate to /contact
    Frontend->>Browser: Load Contact Form
    Note over Browser: Form pre-filled with<br/>upgrade request template
    
    Visitor->>Browser: Fill/Edit Message
    Visitor->>Browser: Submit Form
    Browser->>Frontend: POST Form Data
    
    Frontend->>ContactAPI: POST /api/contact
    ContactAPI->>Database: Save Contact Request
    Note over Database: type: role-upgrade<br/>currentRole: visitor<br/>status: pending
    
    Database-->>ContactAPI: Request Saved
    
    ContactAPI->>NotificationService: notifyAdmins()
    NotificationService->>Database: Create Admin Notifications
    NotificationService->>EmailService: emailAdmins()
    EmailService-->>Admin: Send Email Alert
    
    ContactAPI-->>Frontend: 200 OK {success}
    Frontend->>Browser: Show Success Message
    Browser->>Visitor: Display Confirmation
    
    Note over Visitor,Admin: Admin Reviews Request
    
    Admin->>Browser: Open Admin Panel
    Browser->>Frontend: Load User Management
    Frontend->>ContactAPI: GET /api/admin/users/:id
    ContactAPI-->>Frontend: Return User Data
    
    Admin->>Browser: Change Role to Writer
    Browser->>Frontend: PUT Role Change
    Frontend->>ContactAPI: PUT /api/admin/users/:id/role
    
    ContactAPI->>Database: Update User Role
    Note over Database: role: visitor → user
    Database-->>ContactAPI: Role Updated
    
    ContactAPI->>NotificationService: notifyUser()
    NotificationService->>EmailService: sendRoleChangeEmail()
    EmailService-->>Visitor: Send Upgrade Confirmation
    
    ContactAPI-->>Frontend: 200 OK {user}
    Frontend->>Browser: Update UI
    Browser->>Admin: Show Success
    
    Note over Visitor: Next Login
    Visitor->>Browser: Login Again
    Browser->>Frontend: Refresh Token
    Frontend->>Frontend: Update User Context
    Frontend->>Browser: Now has Writer Access
```

## 5. Blog Interaction Sequence (Like & Comment)

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Frontend
    participant BlogAPI
    participant CommentAPI
    participant AuthMiddleware
    participant BlogService
    participant CommentService
    participant Database
    participant NotificationService
    
    User->>Browser: Read Blog Post
    Browser->>Frontend: Load Blog Detail Page
    Frontend->>BlogAPI: GET /api/blogs/:slug
    BlogAPI->>BlogService: getBlogBySlug()
    BlogService->>Database: Query Blog & Comments
    Database-->>BlogService: Return Blog Data
    BlogService->>BlogService: Increment View Count
    BlogService->>Database: Update Views
    BlogService-->>BlogAPI: Return Blog
    BlogAPI-->>Frontend: 200 OK {blog, comments}
    Frontend->>Browser: Display Blog & Comments
    
    alt User is Writer/Admin
        User->>Browser: Click Like Button
        Browser->>Frontend: Toggle Like
        Frontend->>BlogAPI: POST /api/blogs/:id/like
        
        BlogAPI->>AuthMiddleware: Verify Token
        AuthMiddleware-->>BlogAPI: User Authenticated
        
        BlogAPI->>BlogService: toggleLike(blogId, userId)
        BlogService->>Database: Add/Remove Like
        Database-->>BlogService: Like Updated
        
        BlogService->>NotificationService: notifyAuthor()
        NotificationService->>Database: Create Notification
        
        BlogService-->>BlogAPI: Return Updated Likes
        BlogAPI-->>Frontend: 200 OK {likes}
        Frontend->>Browser: Update Like Count & Icon
        
        User->>Browser: Write Comment
        User->>Browser: Submit Comment
        Browser->>Frontend: POST Comment Data
        Frontend->>CommentAPI: POST /api/comments
        
        CommentAPI->>AuthMiddleware: Verify Token
        AuthMiddleware-->>CommentAPI: User Authenticated
        
        CommentAPI->>CommentService: createComment()
        CommentService->>Database: Save Comment
        Database-->>CommentService: Comment Saved
        
        CommentService->>NotificationService: notifyPostAuthor()
        NotificationService->>Database: Create Notification
        
        CommentService-->>CommentAPI: Return Comment
        CommentAPI-->>Frontend: 201 Created {comment}
        Frontend->>Browser: Add Comment to List
        Browser->>User: Show New Comment
        
    else User is Visitor
        User->>Browser: Click Like/Comment
        Browser->>Frontend: Check canWrite()
        Frontend->>Browser: Show Login/Upgrade Prompt
        Browser->>User: Display "Writers Only" Message
    end
```

## 6. Search & Filter Sequence

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Frontend
    participant BlogAPI
    participant BlogService
    participant Database
    
    User->>Browser: Enter Search Query
    Browser->>Frontend: Input Change Event
    Frontend->>Frontend: Debounce Input (500ms)
    
    Frontend->>BlogAPI: GET /api/blogs?search=query&page=1
    BlogAPI->>BlogService: searchBlogs(query, filters)
    
    BlogService->>Database: Text Search Query
    Note over Database: Search in:<br/>- title<br/>- content<br/>- tags<br/>- metaDescription
    
    Database-->>BlogService: Matching Results
    BlogService->>BlogService: Apply Filters & Sort
    BlogService-->>BlogAPI: Return Results
    BlogAPI-->>Frontend: 200 OK {blogs, pagination}
    
    Frontend->>Browser: Display Search Results
    
    User->>Browser: Select Category Filter
    Browser->>Frontend: Update Filter State
    Frontend->>BlogAPI: GET /api/blogs?category=tech&search=query
    
    BlogAPI->>BlogService: getBlogs(filters)
    BlogService->>Database: Query with Category
    Database-->>BlogService: Filtered Results
    BlogService-->>BlogAPI: Return Results
    BlogAPI-->>Frontend: 200 OK {blogs}
    
    Frontend->>Browser: Update Results
    
    User->>Browser: Change Sort Order
    Browser->>Frontend: Update Sort State
    Frontend->>BlogAPI: GET /api/blogs?...&sortBy=popular
    BlogAPI->>BlogService: sortBlogs()
    BlogService->>Database: Query with Sort
    Database-->>BlogService: Sorted Results
    BlogService-->>BlogAPI: Return Results
    BlogAPI-->>Frontend: 200 OK {blogs}
    Frontend->>Browser: Display Sorted Results
```

## Key Sequence Insights

### Authentication Flow
- JWT tokens stored in localStorage
- Middleware validates token on every protected request
- Role-based access control at API level

### Content Workflow
- Blog submissions go to "pending" status
- Admins review and approve/reject
- Authors receive notifications on decisions

### Real-time Updates
- NotificationService creates instant notifications
- EmailService handles async email delivery
- Frontend polls for notification count

### Permission Checks
- Frontend checks `canWrite()` before showing features
- Backend validates roles via middleware
- RoleGuard component provides UX for restrictions

### Database Interactions
- Services abstract database operations
- Atomic updates for critical operations
- Optimistic UI updates with rollback on error
