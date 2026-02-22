# 🚀 Quick Start Guide - Railway.app Ready!

## ✅ Your Railway Credentials Are Configured!

### 📋 Database Connection Details:
```
🔗 Host: centerbeam.proxy.rlwy.net
🔑 Port: 26616
👤 User: root
🔐 Password: GUZgIFVKucDmBURIGRvbShuVBoyLZpmI
🗄️ Database: railway
```

---

## 🛠️ Step 1: Test Database Connection

### Option A: Using MySQL Workbench
1. Open MySQL Workbench
2. Create New Connection:
   - Connection Name: `Railway Placement System`
   - Hostname: `centerbeam.proxy.rlwy.net`
   - Port: `26616`
   - Username: `root`
   - Password: `GUZgIFVKucDmBURIGRvbShuVBoyLZpmI`
   - Default Schema: `railway`
3. Click "Test Connection" - Should succeed!
4. Click "OK" to save

### Option B: Using Command Line
```bash
mysql -h centerbeam.proxy.rlwy.net -P 26616 -u root -p
# Enter password: GUZgIFVKucDmBURIGRvbShuVBoyLZpmI
```

---

## 🗄️ Step 2: Initialize Database

### Run the SQL Script
```sql
-- In MySQL Workbench or command line:
SOURCE "C:/path/to/project/database/placement_system_railway.sql";
```

### Or Copy-Paste Individual Sections

#### Create Tables:
```sql
USE railway;

CREATE TABLE IF NOT EXISTS students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    cgpa DECIMAL(3,2) CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    branch VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS companies (
    company_id INT PRIMARY KEY AUTO_INCREMENT,
    company_name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS internships (
    internship_id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL,
    role VARCHAR(100) NOT NULL,
    min_cgpa DECIMAL(3,2) CHECK (min_cgpa >= 0.00 AND min_cgpa <= 10.00),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    application_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    internship_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (internship_id) REFERENCES internships(internship_id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (student_id, internship_id)
);
```

---

## 🧪 Step 3: Test PL/SQL Procedures

### 1. Register a Student
```sql
CALL RegisterStudent('Alice Cooper', 'alice@example.com', 8.7, 'Computer Science');
```

### 2. Apply for Internship
```sql
CALL ApplyInternship(1, 1);
```

### 3. View Student Applications (Cursor Demo)
```sql
CALL GetStudentApplications(1);
```

### 4. Process Applications (Loop Demo)
```sql
CALL ProcessApplications();
```

### 5. Get Total Selected Students (Function Demo)
```sql
SELECT TotalSelectedStudents();
```

### 6. Test Trigger (Eligibility Check)
```sql
-- This should fail if student CGPA < internship requirement
INSERT INTO applications (student_id, internship_id, status) 
VALUES (1, 1, 'pending');
```

### 7. Safe Delete Student (Exception Handling Demo)
```sql
CALL SafeStudentDelete(5);
```

---

## 🚀 Step 4: Deploy to Railway

### 4.1 Prepare for Deployment
```bash
# Navigate to project root
cd "Smart Internship & Placement Management System"

# Install backend dependencies
cd backend
npm install

# Test locally first
npm start
```

### 4.2 Deploy via GitHub
```bash
git init
git add .
git commit -m "Ready for Railway deployment"
git branch -M main
git remote add origin https://github.com/yourusername/placement-system.git
git push -u origin main
```

### 4.3 Deploy on Railway
1. Go to [Railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Connect your GitHub repository
4. Add Environment Variables in Railway:
   ```
   RAILWAY_HOSTNAME=centerbeam.proxy.rlwy.net
   RAILWAY_PORT=26616
   RAILWAY_USERNAME=root
   RAILWAY_PASSWORD=GUZgIFVKucDmBURIGRvbShuVBoyLZpmI
   RAILWAY_DATABASE=railway
   PORT=3000
   NODE_ENV=production
   ```
5. Click "Deploy Now"

---

## 🌐 Step 5: Access Your Live Application

Once deployed, your app will be available at:
- **Frontend**: `https://your-app-name.railway.app`
- **API**: `https://your-app-name.railway.app/api`

### Test in Browser Console:
```javascript
// Test database connection
testDatabaseConnection();

// Test PL/SQL procedures
executeProcedure('RegisterStudent', ['Test Student', 'test@example.com', 8.5, 'Computer Science']);

// Test function
executeQuery('SELECT TotalSelectedStudents() as total');
```

---

## ✅ Verification Checklist

- [ ] Database connects successfully
- [ ] All tables created (students, companies, internships, applications)
- [ ] All procedures created (RegisterStudent, ApplyInternship, etc.)
- [ ] All functions created (TotalSelectedStudents)
- [ ] All triggers created (before_application_insert)
- [ ] Sample data inserted
- [ ] PL/SQL concepts working:
  - [ ] Stored Procedures ✅
  - [ ] Functions ✅
  - [ ] Triggers ✅
  - [ ] Cursors ✅
  - [ ] Loops ✅
  - [ ] Exception Handling ✅

---

## 🎯 Success Indicators

✅ **Database Connected**: Railway MySQL accessible  
✅ **Tables Created**: All 4 tables with proper relationships  
✅ **Procedures Working**: All 7 PL/SQL concepts functional  
✅ **Frontend Ready**: All pages load and connect to database  
✅ **API Endpoints**: Full CRUD operations working  
✅ **Railway Deployed**: Live on Railway.app with your credentials  

---

## 🔧 Troubleshooting

### Connection Issues
```bash
# Test connection manually
mysql -h centerbeam.proxy.rlwy.net -P 26616 -u root -p
# Password: GUZgIFVKucDmBURIGRvbShuVBoyLZpmI
```

### Procedure Not Found
```sql
-- Check if procedures exist
SHOW PROCEDURE STATUS WHERE Db = 'railway';
```

### Frontend Not Connecting
- Check browser console for errors
- Verify Railway environment variables
- Ensure backend is running

---

## 🎉 Ready to Go!

Your Smart Internship & Placement Management System is now:
- ✅ **Configured** with Railway credentials
- ✅ **Database Ready** with complete PL/SQL implementation
- ✅ **Frontend Prepared** with database connection
- ✅ **Deployment Ready** for Railway.app

**All 7 PL/SQL concepts are implemented and ready to test!** 🚀
