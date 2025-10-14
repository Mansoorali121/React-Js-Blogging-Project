# Class Diagram - Daily Blog Platform

## Overview
This diagram illustrates the object-oriented structure of the Daily Blog system, showing all classes, their attributes, methods, and relationships.

```mermaid
classDiagram
    class User {
        -String _id
        -String username
        -String email
        -String password
        -String firstName
        -String lastName
        -String bio
        -String avatar
        -UserRole role
        -Boolean isActive
        -Date lastLogin
        -String resetPasswordToken
        -Date resetPasswordExpires
        -Boolean emailVerified
        -String emailVerificationToken
        -ObjectId[] bookmarkedPosts
        -ObjectId[] followedUsers
        -ObjectId[] followers
        -Date createdAt
        -Date updatedAt
        +comparePassword(candidatePassword) Boolean
        +toJSON() Object
        +hashPassword() void
        +generateResetToken() String
        +verifyEmail() Boolean
        +followUser(userId) void
        +unfollowUser(userId) void
        +bookmarkPost(postId) void
        +updateProfile(data) void
    }
    
    class Blog {
        -String _id
        -String title
        -String content
        -String excerpt
        -ObjectId author
        -String[] tags
        -String category
        -String featuredImage
        -BlogStatus status
        -Date publishedAt
        -Date scheduledAt
        -Number views
        -Like[] likes
        -Number shares
        -Number readTime
        -Boolean isFeatured
        -Boolean isVisible
        -String slug
        -String metaDescription
        -String[] seoKeywords
        -ObjectId approvedBy
        -Date approvedAt
        -String rejectionReason
        -Date createdAt
        -Date updatedAt
        +generateSlug() String
        +calculateReadTime() Number
        +incrementViews() void
        +addLike(userId) void
        +removeLike(userId) void
        +publish() void
        +approve(adminId) void
        +reject(adminId, reason) void
        +feature() void
        +archive() void
        +getLikeCount() Number
        +getCommentCount() Number
    }
    
    class Comment {
        -String _id
        -String content
        -ObjectId author
        -ObjectId blog
        -ObjectId parentComment
        -ObjectId[] replies
        -Like[] likes
        -Boolean isApproved
        -Boolean isFlagged
        -FlagReason flagReason
        -ObjectId moderatedBy
        -Date moderatedAt
        -Date createdAt
        -Date updatedAt
        +addReply(commentId) void
        +addLike(userId) void
        +removeLike(userId) void
        +flag(reason) void
        +approve(moderatorId) void
        +delete() void
        +getLikeCount() Number
        +getReplyCount() Number
    }
    
    class Like {
        -ObjectId user
        -Date createdAt
        +isLikedBy(userId) Boolean
    }
    
    class Follow {
        -ObjectId follower
        -ObjectId following
        -Date createdAt
        +unfollow() void
    }
    
    class Category {
        -String _id
        -String name
        -String slug
        -String description
        -String icon
        -Number postCount
        -Boolean isActive
        -Date createdAt
        -Date updatedAt
        +incrementPostCount() void
        +decrementPostCount() void
    }
    
    class Tag {
        -String name
        -Number usageCount
        +incrementUsage() void
        +decrementUsage() void
    }
    
    class Contact {
        -String _id
        -String name
        -String email
        -String subject
        -String message
        -ContactType requestType
        -ObjectId userId
        -UserRole currentRole
        -ContactStatus status
        -ObjectId respondedBy
        -String response
        -Date respondedAt
        -Date createdAt
        +markAsRead() void
        +respond(adminId, response) void
        +resolve() void
    }
    
    class Analytics {
        -String _id
        -Date date
        -Number totalUsers
        -Number activeUsers
        -Number totalPosts
        -Number publishedPosts
        -Number totalViews
        -Number totalLikes
        -Number totalComments
        -Number totalShares
        -Object trafficSources
        -Object popularPosts
        -Object popularCategories
        +calculateMetrics() Object
        +generateReport(startDate, endDate) Object
    }
    
    class Notification {
        -String _id
        -ObjectId recipient
        -NotificationType type
        -String title
        -String message
        -Object data
        -Boolean isRead
        -Date readAt
        -Date createdAt
        +markAsRead() void
        +delete() void
    }
    
    class Session {
        -String _id
        -ObjectId userId
        -String token
        -String refreshToken
        -String ipAddress
        -String userAgent
        -Date expiresAt
        -Date createdAt
        +isValid() Boolean
        +refresh() String
        +revoke() void
    }
    
    class AuthService {
        +register(userData) User
        +login(email, password) Session
        +logout(token) void
        +forgotPassword(email) String
        +resetPassword(token, newPassword) Boolean
        +verifyEmail(token) Boolean
        +refreshToken(refreshToken) Session
        +validateToken(token) User
    }
    
    class BlogService {
        +createBlog(blogData, authorId) Blog
        +updateBlog(blogId, updateData) Blog
        +deleteBlog(blogId) Boolean
        +publishBlog(blogId) Blog
        +getBlogById(blogId) Blog
        +getAllBlogs(filters) Blog[]
        +searchBlogs(query) Blog[]
        +incrementViews(blogId) void
        +likeBlog(blogId, userId) void
        +bookmarkBlog(blogId, userId) void
    }
    
    class UserService {
        +getUserById(userId) User
        +getUserByUsername(username) User
        +updateUser(userId, updateData) User
        +deleteUser(userId) Boolean
        +followUser(followerId, followingId) void
        +unfollowUser(followerId, followingId) void
        +getFollowers(userId) User[]
        +getFollowing(userId) User[]
        +changeUserRole(userId, newRole) User
        +deactivateUser(userId) Boolean
    }
    
    class CommentService {
        +createComment(commentData) Comment
        +updateComment(commentId, content) Comment
        +deleteComment(commentId) Boolean
        +getCommentsByBlog(blogId) Comment[]
        +replyToComment(parentId, replyData) Comment
        +likeComment(commentId, userId) void
        +flagComment(commentId, reason) void
        +approveComment(commentId, moderatorId) void
    }
    
    class AdminService {
        +getPendingPosts() Blog[]
        +approvePost(postId, adminId) Blog
        +rejectPost(postId, adminId, reason) Blog
        +featurePost(postId) Blog
        +getUsers(filters) User[]
        +changeUserRole(userId, role) User
        +getFlaggedComments() Comment[]
        +moderateComment(commentId, action) Comment
        +getAnalytics(dateRange) Analytics
        +manageCategories(action, data) Category
    }
    
    class NotificationService {
        +sendNotification(userId, type, data) Notification
        +markAsRead(notificationId) void
        +getUnreadCount(userId) Number
        +getUserNotifications(userId) Notification[]
    }
    
    class EmailService {
        +sendWelcomeEmail(user) void
        +sendPasswordResetEmail(user, token) void
        +sendPostApprovedEmail(author, post) void
        +sendPostRejectedEmail(author, post, reason) void
        +sendRoleChangeEmail(user, oldRole, newRole) void
        +sendCommentNotification(postAuthor, comment) void
    }
    
    class UploadService {
        +uploadImage(file) String
        +deleteImage(url) Boolean
        +validateImageFormat(file) Boolean
        +compressImage(file) File
    }
    
    %% Relationships
    User "1" -- "0..*" Blog : writes
    User "1" -- "0..*" Comment : creates
    User "0..*" -- "0..*" User : follows/followers
    User "0..*" -- "0..*" Blog : bookmarks
    
    Blog "1" -- "0..*" Comment : has
    Blog "0..*" -- "1" Category : belongs to
    Blog "0..*" -- "0..*" Tag : tagged with
    Blog "1" -- "0..*" Like : receives
    
    Comment "1" -- "0..*" Comment : replies
    Comment "1" -- "0..*" Like : receives
    Comment "0..*" -- "1" User : moderated by
    
    User "1" -- "0..*" Notification : receives
    User "1" -- "0..*" Session : has
    User "1" -- "0..*" Contact : submits
    
    Blog "1" -- "1" User : approved by
    
    AuthService ..> User : manages
    AuthService ..> Session : creates
    
    BlogService ..> Blog : manages
    BlogService ..> User : reads
    BlogService ..> Category : reads
    
    UserService ..> User : manages
    UserService ..> Follow : manages
    
    CommentService ..> Comment : manages
    CommentService ..> Blog : reads
    
    AdminService ..> Blog : moderates
    AdminService ..> User : manages
    AdminService ..> Comment : moderates
    AdminService ..> Analytics : generates
    
    NotificationService ..> Notification : creates
    NotificationService ..> User : notifies
    
    EmailService ..> User : emails
    EmailService ..> Blog : references
    
    UploadService ..> Blog : uploads to
    UploadService ..> User : uploads to
    
    %% Enumerations
    class UserRole {
        <<enumeration>>
        VISITOR
        USER
        ADMIN
    }
    
    class BlogStatus {
        <<enumeration>>
        DRAFT
        PENDING
        PUBLISHED
        REJECTED
        ARCHIVED
    }
    
    class NotificationType {
        <<enumeration>>
        POST_APPROVED
        POST_REJECTED
        NEW_COMMENT
        NEW_FOLLOWER
        POST_LIKED
        ROLE_CHANGED
        SYSTEM_ALERT
    }
    
    class FlagReason {
        <<enumeration>>
        SPAM
        INAPPROPRIATE
        HARASSMENT
        OTHER
    }
    
    class ContactType {
        <<enumeration>>
        GENERAL
        ROLE_UPGRADE
        TECHNICAL_SUPPORT
        CONTENT_ISSUE
        ACCOUNT_ISSUE
        FEEDBACK
    }
    
    class ContactStatus {
        <<enumeration>>
        PENDING
        IN_PROGRESS
        RESOLVED
        CLOSED
    }
    
    User --> UserRole
    Blog --> BlogStatus
    Notification --> NotificationType
    Comment --> FlagReason
    Contact --> ContactType
    Contact --> ContactStatus
```

## Class Descriptions

### Core Domain Classes

#### User
Represents registered users with three role levels (Visitor, Writer, Admin). Manages authentication, profile, and social features.

#### Blog
Central content entity representing blog posts. Supports draft/published states, moderation workflow, and engagement metrics.

#### Comment
User feedback on blog posts. Supports nested replies, moderation, and flagging system.

#### Like
Represents user engagement through likes on blogs and comments.

### Supporting Classes

#### Category
Organizes blogs into topics for better content discovery.

#### Tag
Flexible tagging system for content classification and search.

#### Contact
Handles user inquiries and role upgrade requests.

#### Analytics
Aggregates platform metrics for admin dashboard.

#### Notification
Real-time user notifications for system events.

#### Session
Manages user authentication sessions and JWT tokens.

### Service Layer Classes

#### AuthService
Handles all authentication operations including registration, login, password reset, and token management.

#### BlogService
Business logic for blog CRUD operations, publishing, and engagement features.

#### UserService
User management including profile updates, following system, and role changes.

#### CommentService
Comment CRUD operations, replies, and moderation workflows.

#### AdminService
Admin-specific operations including content moderation, user management, and analytics.

#### NotificationService
Creates and delivers notifications to users based on system events.

#### EmailService
Sends transactional emails for various system events.

#### UploadService
Handles file uploads, validation, and storage for images.

## Key Relationships

1. **User-Blog**: One-to-many (author relationship)
2. **User-User**: Many-to-many (follower/following)
3. **Blog-Comment**: One-to-many (comments on post)
4. **Comment-Comment**: Self-referential (nested replies)
5. **User-Blog**: Many-to-many (bookmarking)
6. **Blog-Category**: Many-to-one (categorization)
7. **Blog-Tag**: Many-to-many (tagging)

## Design Patterns Used

- **Repository Pattern**: Service layer abstracts data access
- **Factory Pattern**: Object creation in services
- **Observer Pattern**: Notification system
- **Singleton Pattern**: Database connection
- **Strategy Pattern**: Different moderation strategies
- **Decorator Pattern**: Middleware for authentication
