# Entity Relationship Diagram - Daily Blog Platform

## Overview
This ERD shows the database schema, relationships between entities, and cardinality constraints for the Daily Blog platform.

```mermaid
erDiagram
    USER ||--o{ BLOG : creates
    USER ||--o{ COMMENT : writes
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ SESSION : has
    USER ||--o{ CONTACT : submits
    USER }o--o{ USER : follows
    USER }o--o{ BLOG : bookmarks
    
    BLOG ||--o{ COMMENT : has
    BLOG }o--|| CATEGORY : "belongs to"
    BLOG }o--o{ TAG : "tagged with"
    BLOG ||--o{ LIKE : receives
    BLOG }o--|| USER : "approved by"
    
    COMMENT ||--o{ COMMENT : replies
    COMMENT ||--o{ LIKE : receives
    COMMENT }o--|| USER : "moderated by"
    
    ANALYTICS ||--|| DATE : "aggregated by"
    
    USER {
        ObjectId _id PK
        string username UK "Unique username"
        string email UK "Unique email"
        string password "Hashed password"
        string firstName
        string lastName
        string bio
        string avatar
        enum role "visitor, user, admin"
        boolean isActive
        datetime lastLogin
        string resetPasswordToken
        datetime resetPasswordExpires
        boolean emailVerified
        string emailVerificationToken
        array bookmarkedPosts "ObjectId[]"
        array followedUsers "ObjectId[]"
        array followers "ObjectId[]"
        datetime createdAt
        datetime updatedAt
    }
    
    BLOG {
        ObjectId _id PK
        string title "Max 200 chars"
        text content "HTML content"
        string excerpt "Max 300 chars"
        ObjectId author FK "References User"
        array tags "String[]"
        string category
        string featuredImage
        enum status "draft, pending, published, rejected, archived"
        datetime publishedAt
        datetime scheduledAt
        integer views "Default 0"
        array likes "Like[]"
        integer shares "Default 0"
        integer readTime "In minutes"
        boolean isFeatured "Default false"
        boolean isVisible "Default true"
        string slug UK "URL-friendly unique identifier"
        string metaDescription "Max 160 chars"
        array seoKeywords "String[]"
        ObjectId approvedBy FK "References User"
        datetime approvedAt
        string rejectionReason
        datetime createdAt
        datetime updatedAt
    }
    
    COMMENT {
        ObjectId _id PK
        text content "Max 1000 chars"
        ObjectId author FK "References User"
        ObjectId blog FK "References Blog"
        ObjectId parentComment FK "References Comment, nullable"
        array replies "ObjectId[]"
        array likes "Like[]"
        boolean isApproved "Default true"
        boolean isFlagged "Default false"
        enum flagReason "spam, inappropriate, harassment, other"
        ObjectId moderatedBy FK "References User"
        datetime moderatedAt
        datetime createdAt
        datetime updatedAt
    }
    
    LIKE {
        ObjectId user FK "References User"
        datetime createdAt
    }
    
    CATEGORY {
        ObjectId _id PK
        string name UK "Category name"
        string slug UK "URL slug"
        string description
        string icon
        integer postCount "Default 0"
        boolean isActive "Default true"
        datetime createdAt
        datetime updatedAt
    }
    
    TAG {
        string name PK "Tag name"
        integer usageCount "Default 0"
    }
    
    CONTACT {
        ObjectId _id PK
        string name
        string email
        string subject
        text message
        enum requestType "general, role-upgrade, technical-support, content-issue, account-issue, feedback"
        ObjectId userId FK "References User, nullable"
        enum currentRole "visitor, user, admin"
        enum status "pending, in-progress, resolved, closed"
        ObjectId respondedBy FK "References User"
        text response
        datetime respondedAt
        datetime createdAt
    }
    
    NOTIFICATION {
        ObjectId _id PK
        ObjectId recipient FK "References User"
        enum type "post-approved, post-rejected, new-comment, new-follower, post-liked, role-changed, system-alert"
        string title
        string message
        json data "Additional metadata"
        boolean isRead "Default false"
        datetime readAt
        datetime createdAt
    }
    
    SESSION {
        ObjectId _id PK
        ObjectId userId FK "References User"
        string token UK "JWT token"
        string refreshToken UK
        string ipAddress
        string userAgent
        datetime expiresAt
        datetime createdAt
    }
    
    ANALYTICS {
        ObjectId _id PK
        date date UK "Analytics date"
        integer totalUsers
        integer activeUsers
        integer newUsers
        integer totalPosts
        integer publishedPosts
        integer pendingPosts
        integer totalViews
        integer totalLikes
        integer totalComments
        integer totalShares
        json trafficSources "Source breakdown"
        json popularPosts "Top posts array"
        json popularCategories "Top categories"
        json userGrowth "Daily growth data"
        datetime createdAt
        datetime updatedAt
    }
    
    FOLLOW {
        ObjectId follower FK "References User"
        ObjectId following FK "References User"
        datetime createdAt
    }
    
    BOOKMARK {
        ObjectId user FK "References User"
        ObjectId blog FK "References Blog"
        datetime createdAt
    }
```

## Detailed Entity Descriptions

### USER Entity
**Purpose**: Stores user account information and authentication details

**Key Attributes**:
- `role`: Three-tier system (visitor, user/writer, admin)
- `bookmarkedPosts`: Array of saved blog post IDs
- `followedUsers`: Array of user IDs this user follows
- `followers`: Array of user IDs following this user

**Indexes**:
- Primary: `_id`
- Unique: `email`, `username`
- Compound: `(email, username)`

**Relationships**:
- Creates many BLOG posts (1:N)
- Writes many COMMENT entries (1:N)
- Follows/followed by many USERS (M:N self-referential)
- Bookmarks many BLOG posts (M:N)
- Approves BLOG posts as admin (1:N)
- Moderates COMMENT entries as admin (1:N)

### BLOG Entity
**Purpose**: Stores blog post content and metadata

**Key Attributes**:
- `status`: Workflow states (draft → pending → published/rejected/archived)
- `slug`: SEO-friendly unique URL identifier
- `likes`: Embedded array of like objects with user references
- `readTime`: Auto-calculated based on content length
- `isFeatured`: Admin-controlled featured status

**Indexes**:
- Primary: `_id`
- Unique: `slug`
- Compound: `(author, status)`, `(category, publishedAt)`
- Text: `(title, content, tags)` for full-text search

**Relationships**:
- Belongs to one USER (author) (N:1)
- Has many COMMENT entries (1:N)
- Belongs to one CATEGORY (N:1)
- Tagged with many TAG entries (M:N)
- Approved by one USER (admin) (N:1)
- Bookmarked by many USERS (M:N)

### COMMENT Entity
**Purpose**: Stores user comments and replies on blog posts

**Key Attributes**:
- `parentComment`: Self-referential for nested replies (nullable)
- `replies`: Array of child comment IDs
- `isFlagged`: Moderation flag for inappropriate content
- `isApproved`: Approval status for moderation

**Indexes**:
- Primary: `_id`
- Compound: `(blog, createdAt)`, `(author)`
- Single: `parentComment`

**Relationships**:
- Belongs to one USER (author) (N:1)
- Belongs to one BLOG (N:1)
- Replies to one COMMENT (parent) (N:1)
- Has many COMMENT (replies) (1:N)
- Moderated by one USER (admin) (N:1)

### CATEGORY Entity
**Purpose**: Organizes blog posts into topics

**Key Attributes**:
- `postCount`: Denormalized count for performance
- `slug`: URL-friendly identifier
- `isActive`: Soft delete flag

**Indexes**:
- Primary: `_id`
- Unique: `name`, `slug`

**Relationships**:
- Has many BLOG posts (1:N)

### TAG Entity
**Purpose**: Flexible tagging system for content classification

**Key Attributes**:
- `name`: Tag identifier (primary key)
- `usageCount`: Tracks popularity

**Indexes**:
- Primary: `name`

**Relationships**:
- Tagged on many BLOG posts (M:N)

### CONTACT Entity
**Purpose**: Handles user inquiries and role upgrade requests

**Key Attributes**:
- `requestType`: Categorizes contact requests
- `status`: Tracks resolution workflow
- `userId`: Optional link to user account

**Indexes**:
- Primary: `_id`
- Single: `userId`, `status`

**Relationships**:
- Submitted by one USER (N:1, optional)
- Responded by one USER (admin) (N:1)

### NOTIFICATION Entity
**Purpose**: In-app notification system

**Key Attributes**:
- `type`: Notification category for filtering
- `data`: JSON field for flexible metadata
- `isRead`: Read status tracking

**Indexes**:
- Primary: `_id`
- Compound: `(recipient, isRead, createdAt)`

**Relationships**:
- Belongs to one USER (recipient) (N:1)

### SESSION Entity
**Purpose**: Manages user authentication sessions

**Key Attributes**:
- `token`: JWT access token
- `refreshToken`: Long-lived refresh token
- `expiresAt`: Session expiration time

**Indexes**:
- Primary: `_id`
- Unique: `token`, `refreshToken`
- Single: `userId`

**Relationships**:
- Belongs to one USER (N:1)

### ANALYTICS Entity
**Purpose**: Aggregates daily platform metrics

**Key Attributes**:
- `date`: Unique date for aggregation
- `trafficSources`: JSON object with source data
- `popularPosts`: Top performing posts
- `popularCategories`: Most viewed categories

**Indexes**:
- Primary: `_id`
- Unique: `date`

**Relationships**:
- One record per DATE (1:1)

### FOLLOW Entity (Junction Table)
**Purpose**: Many-to-many relationship for user following

**Attributes**:
- `follower`: User who follows (FK)
- `following`: User being followed (FK)
- `createdAt`: Follow timestamp

**Indexes**:
- Compound Primary: `(follower, following)`
- Single: `follower`, `following`

### BOOKMARK Entity (Junction Table)
**Purpose**: Many-to-many relationship for bookmarked posts

**Attributes**:
- `user`: User who bookmarked (FK)
- `blog`: Bookmarked blog post (FK)
- `createdAt`: Bookmark timestamp

**Indexes**:
- Compound Primary: `(user, blog)`
- Single: `user`, `blog`

## Cardinality Legend

| Symbol | Meaning |
|--------|---------|
| `||` | Exactly one |
| `|o` | Zero or one |
| `}o` | Zero or many |
| `}|` | One or many |

## Relationship Matrix

| Entity 1 | Relationship | Entity 2 | Type | Notes |
|----------|-------------|----------|------|-------|
| USER | creates | BLOG | 1:N | One author, many posts |
| USER | writes | COMMENT | 1:N | One author, many comments |
| USER | follows | USER | M:N | Self-referential, bidirectional |
| USER | bookmarks | BLOG | M:N | Users save favorite posts |
| USER | approves | BLOG | 1:N | Admin approval workflow |
| USER | moderates | COMMENT | 1:N | Admin moderation |
| USER | receives | NOTIFICATION | 1:N | User notification inbox |
| USER | has | SESSION | 1:N | Multiple active sessions |
| USER | submits | CONTACT | 1:N | User inquiries |
| BLOG | has | COMMENT | 1:N | Post comments |
| BLOG | belongs to | CATEGORY | N:1 | Single category per post |
| BLOG | tagged with | TAG | M:N | Multiple tags per post |
| BLOG | receives | LIKE | 1:N | Embedded likes array |
| COMMENT | replies to | COMMENT | 1:N | Nested comment threads |
| COMMENT | receives | LIKE | 1:N | Embedded likes array |

## Data Integrity Constraints

### Primary Keys
- All entities use MongoDB `ObjectId` as primary key (except TAG uses `name`)
- Auto-generated, indexed, immutable

### Foreign Keys
- Referential integrity enforced at application level
- Mongoose populate() for join operations
- Cascade delete policies implemented in services

### Unique Constraints
- `User.email`: Unique, case-insensitive
- `User.username`: Unique, case-insensitive
- `Blog.slug`: Unique, URL-safe
- `Category.name`: Unique
- `Session.token`: Unique

### Check Constraints
- `User.role`: Enum [visitor, user, admin]
- `Blog.status`: Enum [draft, pending, published, rejected, archived]
- `Comment.flagReason`: Enum [spam, inappropriate, harassment, other]
- `Notification.type`: Enum [multiple notification types]
- `Contact.status`: Enum [pending, in-progress, resolved, closed]

### Default Values
- `User.role`: 'visitor'
- `User.isActive`: true
- `Blog.views`: 0
- `Blog.shares`: 0
- `Blog.isFeatured`: false
- `Blog.isVisible`: true
- `Comment.isApproved`: true
- `Comment.isFlagged`: false
- `Category.postCount`: 0
- `Category.isActive`: true
- `Notification.isRead`: false

## Database Normalization

**Current Form**: 3NF (Third Normal Form)

### Denormalization Decisions
1. **Like Arrays**: Embedded in Blog and Comment for performance
2. **Category.postCount**: Cached count to avoid expensive aggregations
3. **Tag.usageCount**: Cached popularity metric
4. **User.bookmarkedPosts**: Array of IDs for quick access

### Justifications
- Read-heavy workload benefits from embedded data
- Reduced JOIN operations (MongoDB doesn't have native joins)
- Acceptable data redundancy for performance gains
- Application-level consistency maintenance

## Indexing Strategy

### Performance Indexes
```javascript
// User indexes
db.users.createIndex({ email: 1, username: 1 })
db.users.createIndex({ role: 1, isActive: 1 })

// Blog indexes
db.blogs.createIndex({ author: 1, status: 1 })
db.blogs.createIndex({ publishedAt: -1 })
db.blogs.createIndex({ category: 1, publishedAt: -1 })
db.blogs.createIndex({ slug: 1 }, { unique: true })
db.blogs.createIndex({ title: "text", content: "text", tags: "text" })

// Comment indexes
db.comments.createIndex({ blog: 1, createdAt: -1 })
db.comments.createIndex({ author: 1 })
db.comments.createIndex({ parentComment: 1 })

// Notification indexes
db.notifications.createIndex({ recipient: 1, isRead: 1, createdAt: -1 })

// Analytics indexes
db.analytics.createIndex({ date: 1 }, { unique: true })
```

## Data Volume Estimates

| Entity | Expected Growth | Storage Strategy |
|--------|----------------|------------------|
| USER | 10K-100K | Standard indexing |
| BLOG | 1K-50K | Archiving old posts |
| COMMENT | 10K-500K | Pagination, lazy loading |
| NOTIFICATION | 100K-1M | TTL index (auto-delete after 30 days) |
| SESSION | 1K-10K | TTL index (auto-expire) |
| ANALYTICS | 365+ records/year | Aggregate to monthly after 1 year |

## Backup and Recovery Strategy

1. **Daily Full Backups**: Complete database snapshot
2. **Incremental Backups**: Every 6 hours
3. **Point-in-Time Recovery**: Enabled via oplog
4. **Retention**: 30 days of daily backups
5. **Off-site Storage**: Cloud backup replication
