# Setup Instructions

## 🚀 Quick Start Guide

### Prerequisites
- MySQL Server 8.0+
- Web Server (Apache/NgingX/Live Server)
- Modern Web Browser

## 📋 Step-by-Step Installation

### 1. Database Setup

#### Option A: Using MySQL Command Line
```bash
# 1. Open MySQL terminal
mysql -u root -p

# 2. Create database (optional, included in script)
CREATE DATABASE placement_system;

# 3. Use the database
USE placement_system;

# 4. Execute the SQL script
SOURCE /path/to/database/placement_system.sql;
```

#### Option B: Using MySQL Workbench
1. Open MySQL Workbench
2. Create new connection to your MySQL server
3. Open SQL editor
4. Copy and paste contents from `database/placement_system.sql`
5. Execute the script (Ctrl+Enter or click Execute)

#### Option C: Using phpMyAdmin
1. Open phpMyAdmin in your browser
2. Click "New" to create database
3. Name it `placement_system`
4. Click "Import" tab
5. Choose `database/placement_system.sql`
6. Click "Go"

### 2. Web Server Setup

#### Option A: Using XAMPP/WAMP/MAMP
1. Install XAMPP (for Windows/Mac/Linux)
2. Start Apache and MySQL services
3. Place project folder in `htdocs` (XAMPP) or `www` (WAMP)
4. Access via: `http://localhost/Smart Internship & Placement Management System/frontend/`

#### Option B: Using Live Server (VS Code)
1. Install VS Code
2. Install "Live Server" extension
3. Open project folder in VS Code
4. Right-click `index.html` → "Open with Live Server"
5. Access via provided URL (usually `http://127.0.0.1:5500`)

#### Option C: Using Python Simple Server
```bash
# Navigate to frontend folder
cd "Smart Internship & Placement Management System/frontend"

# Start Python server
python -m http.server 8000

# Access via: http://localhost:8000
```

### 3. Configuration

#### Database Connection (if using backend)
Update connection details in JavaScript files:
```javascript
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_mysql_password',
    database: 'placement_system'
};
```

#### File Permissions
Ensure web server has permission to write to necessary folders if implementing file uploads.

## 🔧 Verification Steps

### 1. Database Verification
```sql
-- Check if tables were created
SHOW TABLES;

-- Verify sample data
SELECT COUNT(*) FROM students;
SELECT COUNT(*) FROM companies;
SELECT COUNT(*) FROM internships;
SELECT COUNT(*) FROM applications;

-- Test procedures
CALL RegisterStudent('Test Student', 'test@example.com', 8.5, 'Computer Science');
```

### 2. Frontend Verification
1. Open `index.html` in browser
2. Check all navigation links work
3. Test student registration form
4. Test company registration form
5. Verify responsive design on mobile

### 3. Functionality Testing
1. Register a new student
2. Register a new company
3. Post an internship
4. Apply for internship
5. Check admin dashboard

## 🐛 Common Issues and Solutions

### Database Issues

#### Issue: "Access denied for user 'root'@'localhost'"
**Solution:**
```bash
# Reset MySQL root password
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
```

#### Issue: "Table doesn't exist"
**Solution:**
```sql
-- Verify database is selected
USE placement_system;
SHOW TABLES;

-- Re-run the SQL script if needed
SOURCE /path/to/database/placement_system.sql;
```

#### Issue: "Procedure doesn't exist"
**Solution:**
```sql
-- Check if procedures were created
SHOW PROCEDURE STATUS WHERE Db = 'placement_system';

-- Recreate procedures if needed
-- Run the relevant section from placement_system.sql
```

### Frontend Issues

#### Issue: "404 Not Found" errors
**Solution:**
- Check file paths in HTML
- Ensure web server is running
- Verify project folder structure

#### Issue: "CSS/JS not loading"
**Solution:**
- Check file paths in HTML `<link>` and `<script>` tags
- Verify files exist in correct folders
- Check browser console for errors

#### Issue: "Form submission not working"
**Solution:**
- Check JavaScript console for errors
- Verify form validation
- Check if JavaScript files are loaded

### Port Issues

#### Issue: "Port already in use"
**Solution:**
```bash
# Find process using port
netstat -ano | findstr :80

# Kill process (Windows)
taskkill /PID <PID> /F

# Or use different port
python -m http.server 8080
```

## 🔒 Security Configuration

### MySQL Security
```sql
-- Create dedicated user for the application
CREATE USER 'placement_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON placement_system.* TO 'placement_user'@'localhost';
FLUSH PRIVILEGES;
```

### File Upload Security
- Configure maximum upload size in PHP.ini if using PHP backend
- Set proper file permissions
- Validate file types on server-side

## 📊 Performance Optimization

### Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_student_email ON students(email);
CREATE INDEX idx_application_student ON applications(student_id);
CREATE INDEX idx_application_internship ON applications(internship_id);
CREATE INDEX idx_internship_company ON internships(company_id);
```

### Frontend Optimization
- Minify CSS and JavaScript files
- Enable gzip compression on web server
- Use browser caching
- Optimize images

## 🚀 Production Deployment

### Web Server Configuration
```apache
# Apache .htaccess example
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.html [QSA,L]
</IfModule>

# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>
```

### Database Backup
```bash
# Create backup
mysqldump -u root -p placement_system > backup.sql

# Restore backup
mysql -u root -p placement_system < backup.sql
```

## 📱 Mobile Testing

### Responsive Design Testing
1. Use browser developer tools (F12)
2. Test on different screen sizes
3. Test on actual mobile devices
4. Verify touch interactions

### Browser Compatibility
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🛠️ Development Environment

### VS Code Extensions Recommended
- Live Server
- Prettier
- ESLint
- Bootstrap 5 Quick Snippets
- MySQL Syntax

### Debugging Tools
- Browser Developer Tools
- MySQL Workbench
- Postman (for API testing)

## 📝 Logging and Monitoring

### JavaScript Console Logging
```javascript
// Enable debug mode
const DEBUG = true;

function log(message) {
    if (DEBUG) {
        console.log(message);
    }
}
```

### Error Tracking
- Monitor browser console for JavaScript errors
- Check MySQL error logs
- Monitor web server error logs

## 🔄 Backup and Recovery

### Regular Backups
```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p placement_system > backups/backup_$DATE.sql
```

### Recovery Process
1. Stop web server
2. Restore database from backup
3. Verify data integrity
4. Restart web server
5. Test functionality

## 📞 Support Resources

### Documentation
- `docs/README.md` - Project overview
- `docs/PROCEDURES.md` - PL/SQL documentation
- `docs/SAMPLE_DATA.md` - Sample data examples

### Online Resources
- MySQL Documentation
- Bootstrap 5 Documentation
- MDN Web Docs
- Stack Overflow

---

**Note**: This setup guide covers the most common scenarios. Adjust based on your specific environment and requirements.
