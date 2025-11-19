# Admin Functionality Guide

## 🔐 Admin Login

### Default Credentials
- **Email**: `admin@pixelperfect.com`
- **Password**: `admin123`

### Access
- Navigate to `/admin/login` to access the admin login page
- Admin cannot sign up - only fixed credentials are allowed
- Admin has a separate authentication system from regular users

## 📊 Admin Dashboard Features

### 1. User Analytics

#### View All Users
- See list of all registered users
- View each user's:
  - Total XP and Level
  - Games Played
  - Average Score
  - Badges Earned

#### Detailed User Analytics
Click on any user to see:
- **Scores**: Individual game scores and highest scores
- **Improvement Graphs**: Visual representation of score improvement over time
- **Playtime**: Total time spent playing games (in minutes)
- **Number of Attempts**: Total attempts per game
- **Assessment Results**: All game session results with timestamps
- **Game Progress**: Detailed progress for each game (XP, level, times played)

### 2. Content Management

#### Upload Content Types

1. **YouTube Videos**
   - Add YouTube video URLs
   - Automatically categorized under selected category
   - Videos appear in Content Module for users

2. **Articles**
   - Upload text files (.txt, .md, .html)
   - Or provide URL to article
   - Organized by category

3. **PDFs**
   - Upload PDF files
   - Maximum file size: 10MB
   - Stored in `/uploads` directory

4. **Text Content**
   - Upload plain text files
   - Or provide URL to text content

#### Content Categories
- **Cybersecurity**: Content related to cybersecurity
- **Cyber Ethics**: Content about cyber ethics
- **IT Laws**: Content about IT and cyber laws

#### Content Management Actions
- **Add**: Create new content items
- **Edit**: Update existing content
- **Delete**: Remove content items
- **View**: Preview content details

## 🛠️ Technical Details

### Admin Authentication
- Uses separate JWT tokens (stored as `adminToken` in localStorage)
- Admin tokens expire after 24 hours
- Admin routes are protected with `authenticateAdmin` middleware

### Database Tables
- **content**: Stores all admin-managed content
  - Fields: id, title, description, type, url, file_path, category, thumbnail_url, created_at, updated_at

### API Endpoints

#### Admin Authentication
- `POST /api/auth/admin/login` - Admin login

#### User Analytics
- `GET /api/admin/users` - Get all users with analytics
- `GET /api/admin/users/:userId` - Get detailed analytics for specific user

#### Content Management
- `GET /api/admin/content` - Get all content (optional category filter)
- `POST /api/admin/content` - Create new content
- `PUT /api/admin/content/:id` - Update content
- `DELETE /api/admin/content/:id` - Delete content

### File Uploads
- Files are stored in `/server/uploads` directory
- Maximum file size: 10MB
- Supported formats:
  - PDFs: `.pdf`
  - Articles: `.txt`, `.md`, `.html`
  - Text: `.txt`

## 🔒 Security

### Environment Variables
Set these in `.env` for production:
```env
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=your-secure-password
ADMIN_SECRET=your-admin-jwt-secret
```

### Best Practices
1. **Change default credentials** in production
2. **Use strong passwords** for admin account
3. **Keep admin secret** secure and unique
4. **Limit admin access** to trusted personnel only

## 📝 Usage Examples

### Adding a YouTube Video
1. Go to Content Management tab
2. Click "Add Content"
3. Select type: "Video (YouTube)"
4. Enter YouTube URL
5. Select category
6. Add title and description
7. Save

### Uploading a PDF
1. Go to Content Management tab
2. Click "Add Content"
3. Select type: "PDF"
4. Select category
5. Upload PDF file
6. Add title and description
7. Save

### Viewing User Analytics
1. Go to User Analytics tab
2. Click on any user from the list
3. View detailed analytics including:
   - Score improvement graph
   - Game progress
   - Total playtime
   - Assessment results

## 🚀 Getting Started

1. **Access Admin Login**: Navigate to `/admin/login`
2. **Login**: Use default credentials (change in production!)
3. **View Analytics**: Check user performance and engagement
4. **Manage Content**: Add educational content for users
5. **Monitor**: Track user progress and content usage

