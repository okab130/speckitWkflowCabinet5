# User Guide

## Welcome to Approval Workflow Cabinet

This guide will help you understand how to use the Approval Workflow Cabinet System for managing documents, approvals, and workflows.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [User Roles](#user-roles)
3. [Navigation](#navigation)
4. [Managing Files](#managing-files)
5. [Managing Folders](#managing-folders)
6. [Creating Applications](#creating-applications)
7. [Approval Workflows](#approval-workflows)
8. [Permissions](#permissions)
9. [Contacts](#contacts)
10. [Reports](#reports)

---

## Getting Started

### Login

1. Navigate to the application login page
2. Enter your email and password
3. Click "ログイン" (Login)
4. If you forgot your password, click "パスワードをお忘れですか？" (Forgot password?)

### Dashboard

After login, you'll see the main dashboard showing:
- Recent applications
- Pending approvals
- Quick access folders
- Recent activity

---

## User Roles

### Different user roles with specific permissions:

#### 📋 **Requester**
- Create and submit applications
- Upload and manage own files
- View application history
- Cannot approve applications

#### ✅ **Approver**
- Review and approve applications
- Reject with comments
- View all applications in workflow
- Generate approval reports

#### 👤 **Administrator**
- Manage users and permissions
- Configure approval workflows
- Access all files and applications
- Generate system reports
- Manage contacts and templates

#### 📂 **File Manager**
- Organize files and folders
- Set file permissions
- Manage file versions
- Archive old files

---

## Navigation

### Main Menu

The left sidebar provides access to:

- **📊 Dashboard** - Overview and recent activity
- **📋 Applications** - Application management
- **📁 Files** - File management
- **📂 Folders** - Folder organization
- **👥 Contacts** - Contact management
- **📈 Reports** - Analytics and reports
- **⚙️ Settings** - User preferences

### Top Bar

- **Search** - Quick search for files and applications
- **📬 Notifications** - Pending approvals and alerts
- **👤 Profile** - User menu and settings

---

## Managing Files

### Upload Files

1. Click **Files** in the sidebar
2. Click **アップロード** (Upload) button
3. Select file from computer (Max 10MB)
4. Add file metadata:
   - Title
   - Description
   - Category (Select from list)
5. Click **アップロード** to confirm

### View Files

Files list shows:
- File name with icon
- Upload date (Japanese format)
- File size
- Last modified date
- Owner name

Click on any file to:
- View details
- Download file
- View version history
- Manage permissions
- Add comments

### File Versions

Each file maintains version history:
1. Click on file
2. Select "バージョン履歴" (Version History) tab
3. View previous versions
4. Download any previous version
5. Restore previous version if needed

### Download Files

- Click file → "ダウンロード" (Download)
- Or use download icon in file list

### Delete Files

⚠️ **Caution**: Deletion is permanent

1. Click file → "削除" (Delete)
2. Confirm deletion in dialog
3. File will be removed from system

---

## Managing Folders

### Create Folder

1. Click **Folders** in sidebar
2. Click **新規フォルダ** (New Folder)
3. Enter folder name
4. Select parent folder (optional)
5. Click **作成** (Create)

### Organize Folders

- Drag and drop to reorganize
- Click folder to view contents
- Use breadcrumb navigation to go up levels

### Folder Permissions

1. Right-click folder → **権限設定** (Set Permissions)
2. Select users/groups
3. Choose permission level:
   - **表示のみ** (View only)
   - **ダウンロード可** (Download)
   - **アップロード可** (Upload)
   - **編集可** (Edit)
   - **削除可** (Delete)
4. Click **保存** (Save)

---

## Creating Applications

### Submit New Application

1. Click **Applications** in sidebar
2. Click **新規申請** (New Application)
3. Select application type
4. Fill in required information:
   - Title
   - Description
   - Applicant name
   - Department
   - Amount (if applicable)
5. Attach related files
6. Review and click **申請** (Submit)

### Track Application Status

Application status indicators:

- 🔵 **下書き** (Draft) - Not yet submitted
- 🟡 **保留中** (Pending) - Awaiting approval
- 🟢 **承認済** (Approved) - Fully approved
- 🔴 **却下** (Rejected) - Rejected by approver
- ⚪ **完了** (Completed) - Process finished

### View Application Details

1. Click on application from list
2. See full details including:
   - Current status and approver
   - Timeline of actions
   - All comments
   - Attached files
   - History

---

## Approval Workflows

### Review Pending Approvals

1. Click **Notifications** (🔔) in top bar
2. See pending approvals count
3. Click to view approval request
4. Review details and attachments

### Approve Application

1. Open pending application
2. Review all information
3. Add comments if needed
4. Click **承認** (Approve)
5. Optional: Set conditions or comments
6. Confirm approval

### Reject Application

1. Open pending application
2. Click **却下** (Reject)
3. **Required**: Enter reason for rejection
4. Click **確認** (Confirm)
5. Applicant will be notified

### Request Changes

1. Click **変更要求** (Request Changes)
2. Describe what needs to be changed
3. Set deadline (optional)
4. Applicant will be notified to make changes

---

## Permissions

### View Your Permissions

1. Click user menu (👤) → **権限確認** (View Permissions)
2. See all folders and files you can access
3. See permission level for each resource

### Manage Permissions (Admin only)

1. Click **⚙️ Settings** → **権限管理** (Permission Management)
2. Select user or group
3. View/modify permissions for:
   - Files
   - Folders
   - Applications
4. Click **保存** (Save)

### Permission Levels

- **閲覧のみ** (View) - Read-only access
- **ダウンロード** (Download) - Can download files
- **コメント** (Comment) - Can add comments
- **編集** (Edit) - Can modify content
- **削除** (Delete) - Can delete resources
- **共有** (Share) - Can share with others

---

## Contacts

### Add Contact

1. Click **Contacts** in sidebar
2. Click **新規連絡先** (New Contact)
3. Enter:
   - Name
   - Email
   - Phone (optional)
   - Department
   - Role
4. Click **保存** (Save)

### Search Contacts

1. Use search box in Contacts page
2. Search by name, email, or department
3. Results update automatically

### Manage Contacts

- Click contact to view details
- Click edit icon to modify
- Click delete to remove

---

## Reports

### Available Reports

#### Workflow Statistics
- Total applications submitted
- Approval rate
- Average approval time
- Applications by status

#### Approval Trends
- Time-series approval data
- Approver workload distribution
- Bottleneck identification
- Peak submission times

#### User Activity
- File uploads/downloads
- Application submissions
- Approval activities
- Permission changes

### Generate Report

1. Click **Reports** in sidebar
2. Select report type
3. Choose date range
4. (Optional) Filter by user/department
5. Click **生成** (Generate)
6. View or download as PDF/CSV

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + K` | Quick search |
| `Ctrl + /` | Help |
| `?` | Show shortcuts |
| `Esc` | Close dialog |
| `Enter` | Confirm action |

---

## Tips & Best Practices

✅ **Do:**
- Upload high-quality documents
- Add descriptive titles and comments
- Organize files into logical folders
- Set appropriate permissions
- Review before submitting applications

❌ **Don't:**
- Upload sensitive credentials
- Share admin accounts
- Delete files without backup
- Skip required fields
- Use special characters in file names

---

## Troubleshooting

### Can't log in?
- Check email and password
- Ensure CAPS LOCK is off
- Try resetting password
- Contact administrator

### Upload failed?
- Check file size (<10MB)
- Check file format
- Check internet connection
- Try different browser

### Missing files?
- Check folder permissions
- Search with different keywords
- Contact file owner
- Check deleted files (if available)

### Slow performance?
- Clear browser cache
- Check internet speed
- Try different browser
- Reduce number of open windows

---

## Getting Help

- **Questions**: Contact support@example.com
- **Bug Report**: Use in-app feedback form
- **Documentation**: Access help center (?)
- **Training**: Request training session

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
