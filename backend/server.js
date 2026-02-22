// =====================================================
// Railway.app Backend Server
// Node.js Express Server with MySQL Connection
// =====================================================

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Railway.app MySQL Connection
const dbConfig = {
    host: process.env.RAILWAY_HOSTNAME || 'centerbeam.proxy.rlwy.net',
    port: process.env.RAILWAY_PORT || 26616,
    user: process.env.RAILWAY_USERNAME || 'root',
    password: process.env.RAILWAY_PASSWORD || 'GUZgIFVKucDmBURIGRvbShuVBoyLZpmI',
    database: process.env.RAILWAY_DATABASE || 'railway',
    ssl: {
        rejectUnauthorized: false
    }
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        await connection.ping();
        connection.release();
        console.log('✅ Database connected successfully to Railway.app');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

// API Routes

// Test connection endpoint
app.post('/api/test-connection', async (req, res) => {
    try {
        const success = await testConnection();
        res.json({ 
            success, 
            message: success ? 'Connection successful' : 'Connection failed',
            config: { ...dbConfig, password: '***' }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Execute PL/SQL procedure
app.post('/api/execute-procedure', async (req, res) => {
    try {
        const { procedure, parameters } = req.body;
        const connection = await pool.getConnection();
        
        // Build procedure call
        let sql = `CALL ${procedure}(`;
        const params = parameters.map(() => '?').join(', ');
        sql += params + ')';
        
        console.log('Executing procedure:', sql);
        console.log('Parameters:', parameters);
        
        const [results] = await connection.execute(sql, parameters);
        connection.release();
        
        res.json({ 
            success: true, 
            data: results,
            message: 'Procedure executed successfully'
        });
        
    } catch (error) {
        console.error('Procedure execution error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Execute SQL query
app.post('/api/execute-query', async (req, res) => {
    try {
        const { query, parameters } = req.body;
        const connection = await pool.getConnection();
        
        console.log('Executing query:', query);
        console.log('Parameters:', parameters);
        
        const [results] = await connection.execute(query, parameters || []);
        connection.release();
        
        res.json({ 
            success: true, 
            data: results,
            message: 'Query executed successfully'
        });
        
    } catch (error) {
        console.error('Query execution error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [results] = await connection.execute('SELECT * FROM students ORDER BY created_at DESC');
        connection.release();
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all companies
app.get('/api/companies', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [results] = await connection.execute('SELECT * FROM companies ORDER BY created_at DESC');
        connection.release();
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all internships
app.get('/api/internships', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [results] = await connection.execute(`
            SELECT i.*, c.company_name, c.location 
            FROM internships i 
            JOIN companies c ON i.company_id = c.company_id 
            ORDER BY i.created_at DESC
        `);
        connection.release();
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all applications
app.get('/api/applications', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [results] = await connection.execute(`
            SELECT a.*, s.name as student_name, s.email as student_email, 
                   i.role as internship_role, c.company_name
            FROM applications a
            JOIN students s ON a.student_id = s.student_id
            JOIN internships i ON a.internship_id = i.internship_id
            JOIN companies c ON i.company_id = c.company_id
            ORDER BY a.applied_at DESC
        `);
        connection.release();
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Register student
app.post('/api/register-student', async (req, res) => {
    try {
        const { name, email, cgpa, branch } = req.body;
        const connection = await pool.getConnection();
        
        const [result] = await connection.execute(
            'CALL RegisterStudent(?, ?, ?, ?)',
            [name, email, parseFloat(cgpa), branch]
        );
        
        connection.release();
        res.json({ 
            success: true, 
            message: 'Student registered successfully',
            data: result
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Apply for internship
app.post('/api/apply-internship', async (req, res) => {
    try {
        const { student_id, internship_id } = req.body;
        const connection = await pool.getConnection();
        
        const [result] = await connection.execute(
            'CALL ApplyInternship(?, ?)',
            [parseInt(student_id), parseInt(internship_id)]
        );
        
        connection.release();
        res.json({ 
            success: true, 
            message: 'Application submitted successfully',
            data: result
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get student applications
app.get('/api/student-applications/:student_id', async (req, res) => {
    try {
        const { student_id } = req.params;
        const connection = await pool.getConnection();
        
        const [result] = await connection.execute(
            'CALL GetStudentApplications(?)',
            [parseInt(student_id)]
        );
        
        connection.release();
        res.json({ 
            success: true, 
            data: result,
            message: 'Student applications retrieved successfully'
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Process applications
app.post('/api/process-applications', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        
        const [result] = await connection.execute('CALL ProcessApplications()');
        connection.release();
        
        res.json({ 
            success: true, 
            message: 'Applications processed successfully',
            data: result
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get total selected students
app.get('/api/total-selected', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        
        const [result] = await connection.execute('SELECT TotalSelectedStudents() as total');
        connection.release();
        
        res.json({ 
            success: true, 
            data: result[0],
            message: 'Total selected students retrieved successfully'
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Initialize database
async function initializeDatabase() {
    try {
        console.log('🔄 Initializing database...');
        
        // Read and execute the SQL file
        const fs = require('fs');
        const sqlPath = path.join(__dirname, '../database/placement_system_railway.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        const connection = await pool.getConnection();
        
        // Split SQL into individual statements
        const statements = sql.split(';').filter(stmt => stmt.trim());
        
        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    await connection.execute(statement);
                } catch (error) {
                    // Ignore errors for IF NOT EXISTS statements
                    if (!error.message.includes('already exists')) {
                        console.warn('SQL Warning:', error.message);
                    }
                }
            }
        }
        
        connection.release();
        console.log('✅ Database initialized successfully');
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
    }
}

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
async function startServer() {
    // Test database connection
    const connected = await testConnection();
    
    if (connected) {
        // Initialize database
        await initializeDatabase();
    }
    
    // Start Express server
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📱 Frontend: http://localhost:${PORT}`);
        console.log(`🔗 API: http://localhost:${PORT}/api`);
        console.log(`🗄️ Database: Railway.app MySQL`);
    });
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🔄 Shutting down gracefully...');
    process.exit(0);
});

// Start the server
startServer();

module.exports = app;
