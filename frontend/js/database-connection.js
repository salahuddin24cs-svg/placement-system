// =====================================================
// Railway.app Database Connection Configuration
// =====================================================

// Railway.app MySQL Database Credentials
const RAILWAY_DB_CONFIG = {
    host: 'centerbeam.proxy.rlwy.net', // Your Railway host
    port: 26616,
    user: 'root',
    password: 'GUZgIFVKucDmBURIGRvbShuVBoyLZpmI', // Your Railway password
    database: 'railway',
    ssl: {
        rejectUnauthorized: false
    }
};

// For development - update with your Railway credentials
const DB_CONFIG = {
    development: {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'placement_system'
    },
    production: RAILWAY_DB_CONFIG
};

// Get current environment
const ENVIRONMENT = window.location.hostname === 'localhost' ? 'development' : 'production';
const CURRENT_DB_CONFIG = DB_CONFIG[ENVIRONMENT];

// Export configuration
window.DB_CONFIG = CURRENT_DB_CONFIG;
window.ENVIRONMENT = ENVIRONMENT;

// Database connection test function
async function testDatabaseConnection() {
    try {
        console.log('Testing database connection...');
        console.log('Environment:', ENVIRONMENT);
        console.log('Config:', CURRENT_DB_CONFIG);
        
        // This would be used with a backend service
        // For now, we'll simulate the connection test
        const response = await fetch('/api/test-connection', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(CURRENT_DB_CONFIG)
        });
        
        const result = await response.json();
        console.log('Database connection result:', result);
        return result.success;
        
    } catch (error) {
        console.error('Database connection error:', error);
        return false;
    }
}

// Execute PL/SQL procedure function
async function executeProcedure(procedureName, parameters = []) {
    try {
        const response = await fetch('/api/execute-procedure', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                procedure: procedureName,
                parameters: parameters,
                config: CURRENT_DB_CONFIG
            })
        });
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('Procedure execution error:', error);
        throw error;
    }
}

// Execute SQL query function
async function executeQuery(sql, parameters = []) {
    try {
        const response = await fetch('/api/execute-query', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: sql,
                parameters: parameters,
                config: CURRENT_DB_CONFIG
            })
        });
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('Query execution error:', error);
        throw error;
    }
}

// Display connection status on page load
document.addEventListener('DOMContentLoaded', function() {
    const statusElement = document.getElementById('db-status');
    if (statusElement) {
        statusElement.innerHTML = `
            <span class="badge bg-${ENVIRONMENT === 'development' ? 'info' : 'success'}">
                ${ENVIRONMENT === 'development' ? 'Development' : 'Production'} Mode
            </span>
            <small class="text-muted ms-2">
                Host: ${CURRENT_DB_CONFIG.host}
            </small>
        `;
    }
});

// Export functions for global use
window.testDatabaseConnection = testDatabaseConnection;
window.executeProcedure = executeProcedure;
window.executeQuery = executeQuery;
