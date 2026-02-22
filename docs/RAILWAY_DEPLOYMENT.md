# Railway.app Deployment Guide

## 🚀 Deploy Smart Internship & Placement Management System on Railway.app

### 📋 Prerequisites
- Railway.app account (free tier available)
- Git repository (GitHub/GitLab/Bitbucket)
- Node.js 16+ installed locally

---

## 🛠️ Step 1: Setup Railway.app Database

### 1.1 Create MySQL Service
1. Login to [Railway.app](https://railway.app)
2. Click **"New Project"** → **"Provision MySQL"**
3. **Service Name**: `placement-system-db`
4. **MySQL Version**: Select 8.0
5. **Region**: Choose nearest region
6. Click **"Add MySQL"**

### 1.2 Get Database Credentials
After creation, click on your MySQL service and go to **"Connect"** tab:

```
📋 DATABASE CREDENTIALS:
Host: containers-us-west-XXX.railway.app
Port: 3306
Database: railway
Username: root
Password: [Generated Password]
```

### 1.3 Create Database
In Railway MySQL console, run:
```sql
CREATE DATABASE placement_system;
USE placement_system;
```

---

## 🛠️ Step 2: Setup Backend

### 2.1 Update Environment Variables
Create `.env` file in `backend/` folder:

```bash
# Copy from .env.example and update with your Railway credentials
RAILWAY_HOSTNAME=containers-us-west-XXX.railway.app
RAILWAY_PORT=3306
RAILWAY_USERNAME=root
RAILWAY_PASSWORD=your_actual_password
RAILWAY_DATABASE=placement_system
PORT=3000
NODE_ENV=production
```

### 2.2 Install Dependencies
```bash
cd backend
npm install
```

### 2.3 Test Locally
```bash
npm start
```
Server should run on http://localhost:3000

---

## 🛠️ Step 3: Setup Frontend

### 3.1 Update Database Connection
Edit `frontend/js/database-connection.js`:

```javascript
// Update these with your Railway credentials
const RAILWAY_DB_CONFIG = {
    host: 'containers-us-west-XXX.railway.app', // Your Railway host
    port: 3306,
    user: 'root',
    password: 'your_actual_password', // Your Railway password
    database: 'placement_system',
    ssl: { rejectUnauthorized: false }
};
```

### 3.2 Add Database Script to Frontend
Add this script to `frontend/index.html` before closing `</body>`:
```html
<script src="js/database-connection.js"></script>
```

---

## 🚀 Step 4: Deploy to Railway

### 4.1 Push to Git Repository
```bash
git init
git add .
git commit -m "Initial commit - Placement System"
git branch -M main
git remote add origin https://github.com/yourusername/placement-system.git
git push -u origin main
```

### 4.2 Deploy on Railway
1. In Railway dashboard, click **"New Project"** → **"Deploy from GitHub repo"**
2. Connect your GitHub account
3. Select your repository
4. Railway will auto-detect Node.js project
5. **Environment Variables**: Add your database credentials
6. Click **"Deploy Now"**

### 4.3 Configure Environment Variables in Railway
In your Railway project settings, add these environment variables:

```
RAILWAY_HOSTNAME=containers-us-west-XXX.railway.app
RAILWAY_PORT=3306
RAILWAY_USERNAME=root
RAILWAY_PASSWORD=your_actual_password
RAILWAY_DATABASE=placement_system
PORT=3000
NODE_ENV=production
```

---

## 🧪 Step 5: Initialize Database

### 5.1 Access Railway MySQL Console
1. Go to your MySQL service in Railway
2. Click **"Connect"** → **"MySQL Console"**
3. Run the database setup script:

```sql
-- Copy and paste the entire content from:
-- database/placement_system_railway.sql
```

### 5.2 Alternative: Use API Endpoint
Once deployed, you can initialize via API:
```bash
curl -X POST https://your-app-name.railway.app/api/test-connection \
  -H "Content-Type: application/json" \
  -d '{"config":{"host":"containers-us-west-XXX.railway.app","user":"root","password":"your_password","database":"placement_system"}}'
```

---

## 🔍 Step 6: Test the Application

### 6.1 Access Your Application
Your app will be available at: `https://your-app-name.railway.app`

### 6.2 Test Database Connection
Open browser console and run:
```javascript
testDatabaseConnection();
```

### 6.3 Test PL/SQL Procedures

#### Register Student
```javascript
executeProcedure('RegisterStudent', ['Alice Cooper', 'alice@example.com', 8.7, 'Computer Science'])
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

#### Apply Internship
```javascript
executeProcedure('ApplyInternship', [1, 1])
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

#### Get Student Applications
```javascript
executeProcedure('GetStudentApplications', [1])
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

#### Process Applications
```javascript
executeProcedure('ProcessApplications', [])
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

#### Get Total Selected Students
```javascript
executeQuery('SELECT TotalSelectedStudents() as total')
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

---

## 🐛 Troubleshooting

### Issue 1: Database Connection Failed
**Solution**: Check Railway credentials and SSL settings
```javascript
// Ensure SSL is configured correctly
ssl: {
    rejectUnauthorized: false
}
```

### Issue 2: Procedures Not Found
**Solution**: Run the complete SQL script in Railway MySQL console
```sql
-- Check if procedures exist
SHOW PROCEDURE STATUS WHERE Db = 'placement_system';
```

### Issue 3: CORS Errors
**Solution**: Backend should handle CORS (already configured)
```javascript
// In server.js
app.use(cors());
```

### Issue 4: Environment Variables Not Loading
**Solution**: Verify Railway environment variables
```bash
# Check Railway logs for missing variables
```

---

## 📊 Railway Credentials Reference

### Database Credentials Format
```
🔑 HOST: containers-us-west-XXX.railway.app
🔑 PORT: 3306
🔑 USERNAME: root
🔑 PASSWORD: [Generated in Railway dashboard]
🔑 DATABASE: placement_system
```

### Application URL Format
```
🌐 Frontend: https://your-app-name.railway.app
🔗 API: https://your-app-name.railway.app/api
```

---

## 🔄 Maintenance

### Update Database Schema
1. Modify `database/placement_system_railway.sql`
2. Run in Railway MySQL console
3. Restart Railway service

### Monitor Logs
```bash
# Railway logs available in dashboard
# Or via CLI (if installed)
railway logs
```

### Backup Database
```sql
-- Export from Railway MySQL
mysqldump -h containers-us-west-XXX.railway.app -u root -p placement_system > backup.sql
```

---

## 📱 Testing Checklist

- [ ] Database connection successful
- [ ] Tables created (students, companies, internships, applications)
- [ ] Procedures created (RegisterStudent, ApplyInternship, etc.)
- [ ] Triggers working (eligibility check)
- [ ] Functions working (TotalSelectedStudents)
- [ ] Frontend loads without errors
- [ ] Student registration works
- [ ] Company registration works
- [ ] Internship application works
- [ ] Admin dashboard functions
- [ ] All PL/SQL concepts demonstrated

---

## 🎯 Success Indicators

✅ **Database Connected**: Railway MySQL accessible  
✅ **Procedures Working**: All 7 PL/SQL concepts functional  
✅ **Frontend Functional**: All pages load and work  
✅ **API Endpoints**: All CRUD operations working  
✅ **Real Data**: Sample data populated and accessible  

---

## 📞 Support

### Railway Documentation
- [Railway Docs](https://docs.railway.app/)
- [MySQL on Railway](https://docs.railway.app/databases/mysql)

### Common Issues
- Check Railway service status
- Verify environment variables
- Review deployment logs
- Test database connection separately

---

**🎉 Your Smart Internship & Placement Management System is now live on Railway.app!**

The application demonstrates:
- ✅ Full-stack web development
- ✅ MySQL database with advanced PL/SQL
- ✅ Cloud deployment on Railway.app
- ✅ Production-ready configuration
- ✅ All 7 required PL/SQL concepts
