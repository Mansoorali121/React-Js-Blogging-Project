# Use Case Diagram - Daily Blog Platform

## System Overview
This diagram illustrates the interactions between different user roles (Visitor, Writer, Admin) and the system functionalities.

```mermaid
graph LR
    %% Left Side Actors
    Visitor((Visitor))
    Writer((Writer))
    Admin((Admin))
    
    %% System Boundary
    subgraph System["Daily Blog Platform System"]
        direction TB
        
        %% Public Features
        UC1((View Blogs))
        UC2((Search Blogs))
        UC3((Filter by<br/>Category/Tags))
        UC4((Read Blog Posts))
        UC5((View Comments))
        
        %% Authentication
        UC6((Register Account))
        UC7((Login/Logout))
        
        %% Visitor Features
        UC8((Request Role<br/>Upgrade))
        UC9((View User<br/>Profiles))
        UC10((Contact Admin))
        
        %% Writer Content Features
        UC11((Create Blog Post))
        UC12((Edit Own Post))
        UC13((Delete Own Post))
        UC14((Manage My Posts))
        UC15((Upload Images))
        
        %% Writer Interaction Features
        UC16((Add Comments))
        UC17((Like Posts))
        UC18((Bookmark Posts))
        UC19((Follow Users))
        UC20((Update Profile))
        
        %% Admin User Management
        UC21((Manage Users))
        UC22((Change User<br/>Roles))
        UC23((View Analytics))
        UC24((View System<br/>Stats))
        
        %% Admin Content Management
        UC25((Approve/Reject<br/>Posts))
        UC26((View Pending<br/>Posts))
        UC27((Moderate<br/>Comments))
        UC28((Feature Posts))
        UC29((Archive Posts))
        UC30((Manage<br/>Categories))
    end
    
    %% Visitor Connections (Basic Access)
    Visitor --- UC1
    Visitor --- UC2
    Visitor --- UC3
    Visitor --- UC4
    Visitor --- UC5
    Visitor --- UC6
    Visitor --- UC7
    Visitor --- UC8
    Visitor --- UC9
    Visitor --- UC10
    
    %% Writer Connections (Includes Visitor + Writing)
    Writer --- UC1
    Writer --- UC2
    Writer --- UC3
    Writer --- UC4
    Writer --- UC5
    Writer --- UC7
    Writer --- UC9
    Writer --- UC11
    Writer --- UC12
    Writer --- UC13
    Writer --- UC14
    Writer --- UC15
    Writer --- UC16
    Writer --- UC17
    Writer --- UC18
    Writer --- UC19
    Writer --- UC20
    
    %% Admin Connections (Full Access)
    Admin --- UC1
    Admin --- UC2
    Admin --- UC4
    Admin --- UC7
    Admin --- UC11
    Admin --- UC12
    Admin --- UC20
    Admin --- UC21
    Admin --- UC22
    Admin --- UC23
    Admin --- UC24
    Admin --- UC25
    Admin --- UC26
    Admin --- UC27
    Admin --- UC28
    Admin --- UC29
    Admin --- UC30
    
    %% Styling
    style Visitor fill:#764ba2,stroke:#333,stroke-width:3px,color:#fff
    style Writer fill:#667eea,stroke:#333,stroke-width:3px,color:#fff
    style Admin fill:#f093fb,stroke:#333,stroke-width:3px,color:#fff
    style System fill:#f0f0f0,stroke:#333,stroke-width:3px
```

## Actor Descriptions

### 1. Visitor (Default Role)
- **Access Level**: Read-only
- **Capabilities**: Browse and read blogs, search content, view profiles, request account upgrades
- **Restrictions**: Cannot create content, comment, or interact with posts

### 2. Writer (User Role)
- **Access Level**: Content creator
- **Capabilities**: All visitor features + create/edit/delete own blogs, comment, like, bookmark, follow users
- **Restrictions**: Cannot access admin functions or manage other users' content

### 3. Admin (Administrator)
- **Access Level**: Full system access
- **Capabilities**: All writer features + user management, content moderation, system configuration
- **Restrictions**: None

## Use Case Details

| Use Case ID | Name | Actor(s) | Description |
|-------------|------|----------|-------------|
| UC1 | View Blogs | All | Browse published blog posts in list/grid view |
| UC2 | Search Blogs | All | Search blogs by keywords, title, content |
| UC3 | Filter by Category/Tags | All | Filter blogs by categories and tags |
| UC4 | Read Blog Posts | All | View complete blog post with metadata |
| UC5 | View Comments | All | Read comments and replies on blog posts |
| UC6 | Register Account | Visitor | Create new account (default visitor role) |
| UC7 | Login | Visitor | Authenticate and access system |
| UC8 | Request Role Upgrade | Visitor | Request upgrade from visitor to writer |
| UC9 | View User Profiles | All | View public user profiles and their posts |
| UC10 | Contact Admin | Visitor | Send messages to administrators |
| UC11 | Create Blog Post | Writer, Admin | Write and submit new blog posts |
| UC12 | Edit Blog Post | Writer, Admin | Modify existing blog posts |
| UC13 | Delete Blog Post | Writer, Admin | Remove own blog posts |
| UC14 | Manage My Posts | Writer, Admin | View and manage all own posts |
| UC15 | Add Comments | Writer, Admin | Comment on blog posts |
| UC16 | Like Posts | Writer, Admin | Like/unlike blog posts |
| UC17 | Bookmark Posts | Writer, Admin | Save posts for later reading |
| UC18 | Follow Users | Writer, Admin | Follow other users for updates |
| UC19 | Update Profile | Writer, Admin | Edit profile information and avatar |
| UC20 | Upload Images | Writer, Admin | Upload images for blogs and profile |
| UC21 | Manage Users | Admin | View and manage all user accounts |
| UC22 | Change User Roles | Admin | Upgrade/downgrade user roles |
| UC23 | Approve/Reject Posts | Admin | Moderate pending blog posts |
| UC24 | View Pending Posts | Admin | Access queue of posts awaiting approval |
| UC25 | Moderate Comments | Admin | Approve/delete/flag comments |
| UC26 | View Analytics | Admin | Access system analytics and insights |
| UC27 | Manage Categories | Admin | Create/edit/delete blog categories |
| UC28 | Feature Posts | Admin | Mark posts as featured on homepage |
| UC29 | Archive Posts | Admin | Archive old or inactive posts |
| UC30 | View System Stats | Admin | View platform statistics and metrics |

## Access Control Matrix

| Feature | Visitor | Writer | Admin |
|---------|---------|--------|-------|
| View Content | ✅ | ✅ | ✅ |
| Search & Filter | ✅ | ✅ | ✅ |
| Create Account | ✅ | ✅ | ✅ |
| Create Posts | ❌ | ✅ | ✅ |
| Comment & Like | ❌ | ✅ | ✅ |
| Follow Users | ❌ | ✅ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |
| Moderate Content | ❌ | ❌ | ✅ |
| System Config | ❌ | ❌ | ✅ |

