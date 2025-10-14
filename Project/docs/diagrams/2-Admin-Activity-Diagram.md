# Admin Activity Diagram - Daily Blog Platform

## Overview
This diagram shows the complete workflow and activities that an administrator can perform in the Daily Blog system.

```mermaid
flowchart TD
    Start([Admin Logs In]) --> Dashboard{Admin Dashboard}
    
    Dashboard --> UserMgmt[User Management]
    Dashboard --> ContentMod[Content Moderation]
    Dashboard --> Analytics[View Analytics]
    Dashboard --> SysConfig[System Configuration]
    Dashboard --> Logout([Logout])
    
    %% User Management Flow
    UserMgmt --> ViewUsers[View All Users]
    ViewUsers --> UserActions{Select Action}
    UserActions --> ChangeRole[Change User Role]
    UserActions --> DeactivateUser[Deactivate/Activate User]
    UserActions --> ViewUserStats[View User Statistics]
    
    ChangeRole --> SelectRole{Select New Role}
    SelectRole --> |Visitor| SetVisitor[Set Role to Visitor]
    SelectRole --> |Writer| SetWriter[Set Role to Writer]
    SelectRole --> |Admin| SetAdmin[Set Role to Admin]
    
    SetVisitor --> UpdateDB1[(Update Database)]
    SetWriter --> UpdateDB1
    SetAdmin --> UpdateDB1
    UpdateDB1 --> NotifyUser[Send Notification]
    NotifyUser --> UserMgmt
    
    DeactivateUser --> ConfirmDeactivate{Confirm?}
    ConfirmDeactivate --> |Yes| UpdateUserStatus[(Update Status)]
    ConfirmDeactivate --> |No| UserMgmt
    UpdateUserStatus --> UserMgmt
    
    ViewUserStats --> DisplayStats[Display User Activity]
    DisplayStats --> UserMgmt
    
    %% Content Moderation Flow
    ContentMod --> ViewPending[View Pending Posts]
    ViewPending --> PostList[List of Pending Posts]
    PostList --> SelectPost{Select Post}
    
    SelectPost --> ReviewPost[Review Post Content]
    ReviewPost --> Decision{Decision?}
    
    Decision --> |Approve| ApprovePost[Approve Post]
    Decision --> |Reject| RejectPost[Reject Post]
    Decision --> |Request Edit| RequestEdit[Request Edits]
    
    ApprovePost --> SetPublished[Set Status: Published]
    SetPublished --> SetPublishDate[Set Published Date]
    SetPublishDate --> NotifyAuthor1[Notify Author]
    NotifyAuthor1 --> FeatureOption{Feature Post?}
    FeatureOption --> |Yes| SetFeatured[Mark as Featured]
    FeatureOption --> |No| UpdateBlogDB[(Update Blog Database)]
    SetFeatured --> UpdateBlogDB
    
    RejectPost --> EnterReason[Enter Rejection Reason]
    EnterReason --> SetRejected[Set Status: Rejected]
    SetRejected --> NotifyAuthor2[Notify Author with Reason]
    NotifyAuthor2 --> UpdateBlogDB
    
    RequestEdit --> SendFeedback[Send Feedback to Author]
    SendFeedback --> SetDraft[Set Status: Draft]
    SetDraft --> UpdateBlogDB
    
    UpdateBlogDB --> ContentMod
    
    ContentMod --> ModerateComments[Moderate Comments]
    ModerateComments --> ViewComments[View Flagged Comments]
    ViewComments --> CommentAction{Select Action}
    CommentAction --> ApproveComment[Approve Comment]
    CommentAction --> DeleteComment[Delete Comment]
    CommentAction --> WarnUser[Warn User]
    
    ApproveComment --> UpdateCommentDB[(Update Comment DB)]
    DeleteComment --> UpdateCommentDB
    WarnUser --> UpdateCommentDB
    UpdateCommentDB --> ContentMod
    
    ContentMod --> ManageCategories[Manage Categories]
    ManageCategories --> CategoryAction{Category Action}
    CategoryAction --> AddCategory[Add New Category]
    CategoryAction --> EditCategory[Edit Category]
    CategoryAction --> DeleteCategory[Delete Category]
    AddCategory --> UpdateCatDB[(Update Categories)]
    EditCategory --> UpdateCatDB
    DeleteCategory --> UpdateCatDB
    UpdateCatDB --> ContentMod
    
    %% Analytics Flow
    Analytics --> ViewMetrics[View System Metrics]
    ViewMetrics --> MetricType{Select Metric Type}
    
    MetricType --> UserStats[User Statistics]
    MetricType --> BlogStats[Blog Statistics]
    MetricType --> EngagementStats[Engagement Metrics]
    MetricType --> TrafficStats[Traffic Analytics]
    
    UserStats --> DisplayUserMetrics[
        - Total Users
        - Active Users
        - Role Distribution
        - Growth Rate
    ]
    DisplayUserMetrics --> ExportData{Export Data?}
    
    BlogStats --> DisplayBlogMetrics[
        - Total Posts
        - Published Posts
        - Pending Posts
        - Popular Posts
    ]
    DisplayBlogMetrics --> ExportData
    
    EngagementStats --> DisplayEngagement[
        - Comments Count
        - Likes Count
        - Shares Count
        - Top Authors
    ]
    DisplayEngagement --> ExportData
    
    TrafficStats --> DisplayTraffic[
        - Page Views
        - Unique Visitors
        - Peak Hours
        - Popular Categories
    ]
    DisplayTraffic --> ExportData
    
    ExportData --> |Yes| GenerateReport[Generate Report]
    ExportData --> |No| Analytics
    GenerateReport --> DownloadReport[Download Report]
    DownloadReport --> Analytics
    
    %% System Configuration Flow
    SysConfig --> ConfigOptions{Configuration Options}
    
    ConfigOptions --> SiteSettings[Site Settings]
    ConfigOptions --> EmailSettings[Email Settings]
    ConfigOptions --> SecuritySettings[Security Settings]
    ConfigOptions --> BackupData[Backup & Restore]
    
    SiteSettings --> UpdateSite[
        - Site Name
        - Logo
        - Theme
        - SEO Settings
    ]
    UpdateSite --> SaveConfig[(Save Configuration)]
    
    EmailSettings --> UpdateEmail[
        - SMTP Settings
        - Email Templates
        - Notification Settings
    ]
    UpdateEmail --> SaveConfig
    
    SecuritySettings --> UpdateSecurity[
        - Password Policy
        - Session Timeout
        - 2FA Settings
        - API Keys
    ]
    UpdateSecurity --> SaveConfig
    
    BackupData --> BackupOptions{Backup Options}
    BackupOptions --> CreateBackup[Create Backup]
    BackupOptions --> RestoreBackup[Restore from Backup]
    BackupOptions --> ScheduleBackup[Schedule Automatic Backup]
    
    CreateBackup --> GenerateBackup[Generate Backup File]
    GenerateBackup --> DownloadBackup[Download Backup]
    DownloadBackup --> SaveConfig
    
    RestoreBackup --> SelectBackupFile[Select Backup File]
    SelectBackupFile --> ConfirmRestore{Confirm Restore?}
    ConfirmRestore --> |Yes| RestoreDB[(Restore Database)]
    ConfirmRestore --> |No| SysConfig
    RestoreDB --> RestartServer[Restart Server]
    RestartServer --> SaveConfig
    
    ScheduleBackup --> SetSchedule[Set Backup Schedule]
    SetSchedule --> SaveConfig
    
    SaveConfig --> ConfirmSaved[Configuration Saved]
    ConfirmSaved --> SysConfig
    
    SysConfig --> Dashboard
    
    %% Styles
    style Start fill:#667eea,color:#fff
    style Dashboard fill:#764ba2,color:#fff
    style Logout fill:#f093fb,color:#fff
    style UpdateDB1 fill:#4ade80,color:#fff
    style UpdateBlogDB fill:#4ade80,color:#fff
    style UpdateCommentDB fill:#4ade80,color:#fff
    style UpdateCatDB fill:#4ade80,color:#fff
    style SaveConfig fill:#4ade80,color:#fff
    style RestoreDB fill:#f87171,color:#fff
```

## Activity Descriptions

### 1. User Management Activities
- **View All Users**: Display paginated list of all registered users
- **Change User Role**: Upgrade/downgrade user roles (Visitor ↔ Writer ↔ Admin)
- **Deactivate/Activate User**: Temporarily disable or enable user accounts
- **View User Statistics**: Access detailed user activity and engagement metrics

### 2. Content Moderation Activities
- **Review Pending Posts**: Examine newly submitted blog posts
- **Approve Posts**: Publish approved content and optionally feature it
- **Reject Posts**: Decline posts with detailed rejection reasons
- **Request Edits**: Send posts back to authors for modifications
- **Moderate Comments**: Review flagged comments and take appropriate action
- **Manage Categories**: Create, edit, or delete blog categories

### 3. Analytics Activities
- **View System Metrics**: Access comprehensive platform analytics
- **User Statistics**: Monitor user growth and activity patterns
- **Blog Statistics**: Track content creation and publication trends
- **Engagement Metrics**: Measure user interaction (likes, comments, shares)
- **Traffic Analytics**: Analyze visitor behavior and popular content
- **Export Reports**: Generate downloadable analytics reports

### 4. System Configuration Activities
- **Site Settings**: Configure branding, theme, and SEO parameters
- **Email Settings**: Manage SMTP configuration and email templates
- **Security Settings**: Configure authentication and security policies
- **Backup & Restore**: Manage data backups and disaster recovery

## Key Decision Points

1. **Role Change Decision**: Admin must select appropriate role based on user request
2. **Content Approval Decision**: Approve, reject, or request edits for pending posts
3. **Comment Moderation Decision**: Approve, delete, or warn users for flagged comments
4. **Feature Post Decision**: Determine if approved posts should be featured
5. **Backup Restore Confirmation**: Critical decision requiring confirmation before execution

## Workflow Highlights

- **Circular Flow**: Most activities return to their respective main menus
- **Database Updates**: Critical actions trigger immediate database updates
- **Notifications**: System sends automatic notifications for major actions
- **Confirmation Steps**: Destructive actions require explicit confirmation
- **Export Capability**: Analytics can be exported for external analysis
