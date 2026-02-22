// =====================================================
// Railway Database Connection Test
// =====================================================

const mysql = require('mysql2/promise');

// Railway Database Configuration
const dbConfig = {
    host: 'centerbeam.proxy.rlwy.net',
    port: 26616,
    user: 'root',
    password: 'GUZgIFVKucDmBURIGRvbShuVBoyLZpmI',
    database: 'railway',
    ssl: {
        rejectUnauthorized: false
    }
};

async function testConnection() {
    console.log('🚀 Testing Railway Database Connection...');
    console.log('📋 Configuration:');
    console.log(`   Host: ${dbConfig.host}`);
    console.log(`   Port: ${dbConfig.port}`);
    console.log(`   Database: ${dbConfig.database}`);
    console.log(`   User: ${dbConfig.user}`);
    console.log(`   Password: ${'*'.repeat(dbConfig.password.length)}`);
    console.log('');

    try {
        // Create connection
        const connection = await mysql.createConnection(dbConfig);
        
        console.log('✅ Connection established successfully!');
        
        // Test basic query
        const [rows] = await connection.execute('SELECT VERSION() as version, NOW() as current_time');
        console.log('📊 Database Info:');
        console.log(`   MySQL Version: ${rows[0].version}`);
        console.log(`   Current Time: ${rows[0].current_time}`);
        
        // Test database access
        const [tables] = await connection.execute('SHOW TABLES');
        console.log(`📁 Tables in database: ${tables.length}`);
        
        if (tables.length > 0) {
            console.log('   Existing tables:');
            tables.forEach(table => {
                const tableName = Object.values(table)[0];
                console.log(`   - ${tableName}`);
            });
        }
        
        // Test procedure creation
        console.log('🔧 Testing PL/SQL procedure creation...');
        await connection.execute(`
            CREATE PROCEDURE IF NOT EXISTS TestProcedure()
            BEGIN
                SELECT 'Railway PL/SQL Test Successful' as message;
            END
        `);
        
        // Test procedure execution
        const [result] = await connection.execute('CALL TestProcedure()');
        console.log('✅ PL/SQL Test Result:', result[0][0].message);
        
        // Clean up
        await connection.execute('DROP PROCEDURE IF EXISTS TestProcedure');
        
        // Close connection
        await connection.end();
        
        console.log('');
        console.log('🎉 ALL TESTS PASSED!');
        console.log('✅ Database connection is ready for deployment');
        console.log('✅ PL/SQL procedures can be created and executed');
        console.log('✅ Railway.app is fully accessible');
        
        return true;
        
    } catch (error) {
        console.error('❌ CONNECTION FAILED!');
        console.error('Error Details:', error.message);
        console.error('Error Code:', error.code);
        console.error('Error Number:', error.errno);
        
        if (error.code === 'ENOTFOUND') {
            console.log('');
            console.log('💡 Troubleshooting:');
            console.log('   - Check if host is correct: centerbeam.proxy.rlwy.net');
            console.log('   - Check internet connection');
            console.log('   - Verify Railway service is running');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('');
            console.log('💡 Troubleshooting:');
            console.log('   - Check username: root');
            console.log('   - Check password: GUZgIFVKucDmBURIGRvbShuVBoyLZpmI');
            console.log('   - Verify database name: railway');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('');
            console.log('💡 Troubleshooting:');
            console.log('   - Check port: 26616');
            console.log('   - Check if Railway MySQL service is running');
            console.log('   - Verify firewall settings');
        }
        
        return false;
    }
}

// Test all PL/SQL concepts
async function testPLSQLConcepts() {
    console.log('');
    console.log('🔬 Testing PL/SQL Concepts...');
    
    try {
        const connection = await mysql.createConnection(dbConfig);
        
        // 1. Test Stored Procedure
        console.log('1️⃣ Testing Stored Procedure...');
        await connection.execute(`
            CREATE PROCEDURE IF NOT EXISTS TestRegisterStudent(
                IN p_name VARCHAR(100),
                IN p_email VARCHAR(100)
            )
            BEGIN
                SELECT CONCAT('Student ', p_name, ' registered with email ', p_email) as message;
            END
        `);
        
        const [procResult] = await connection.execute('CALL TestRegisterStudent(?, ?)', ['Test Student', 'test@example.com']);
        console.log('   ✅ Stored Procedure:', procResult[0][0].message);
        
        // 2. Test Function
        console.log('2️⃣ Testing Function...');
        await connection.execute(`
            CREATE FUNCTION IF NOT EXISTS TestFunction() 
            RETURNS VARCHAR(100)
            DETERMINISTIC
            BEGIN
                RETURN 'PL/SQL Function Test Successful';
            END
        `);
        
        const [funcResult] = await connection.execute('SELECT TestFunction() as result');
        console.log('   ✅ Function:', funcResult[0].result);
        
        // 3. Test Trigger
        console.log('3️⃣ Testing Trigger...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS test_table (
                id INT PRIMARY KEY AUTO_INCREMENT,
                data VARCHAR(100)
            )
        `);
        
        await connection.execute(`
            CREATE TRIGGER IF NOT EXISTS test_trigger
            BEFORE INSERT ON test_table
            FOR EACH ROW
            BEGIN
                SET NEW.data = CONCAT('Triggered: ', NEW.data);
            END
        `);
        
        await connection.execute('INSERT INTO test_table (data) VALUES (?)', ['Test Data']);
        const [triggerResult] = await connection.execute('SELECT * FROM test_table');
        console.log('   ✅ Trigger Result:', triggerResult[0].data);
        
        // 4. Test Cursor
        console.log('4️⃣ Testing Cursor...');
        await connection.execute(`
            CREATE PROCEDURE IF NOT EXISTS TestCursor()
            BEGIN
                DECLARE done INT DEFAULT FALSE;
                DECLARE test_data VARCHAR(100);
                DECLARE test_cursor CURSOR FOR SELECT data FROM test_table;
                DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
                
                OPEN test_cursor;
                
                read_loop: LOOP
                    FETCH test_cursor INTO test_data;
                    IF done THEN
                        LEAVE read_loop;
                    END IF;
                    
                    SELECT test_data as cursor_result;
                END LOOP;
                
                CLOSE test_cursor;
            END
        `);
        
        const [cursorResult] = await connection.execute('CALL TestCursor()');
        console.log('   ✅ Cursor Result:', cursorResult[0][0].cursor_result);
        
        // 5. Test Loop
        console.log('5️⃣ Testing Loop...');
        await connection.execute(`
            CREATE PROCEDURE IF NOT EXISTS TestLoop()
            BEGIN
                DECLARE i INT DEFAULT 1;
                DECLARE result_text VARCHAR(200) DEFAULT '';
                
                WHILE i <= 3 DO
                    SET result_text = CONCAT(result_text, i, ' ');
                    SET i = i + 1;
                END WHILE;
                
                SELECT CONCAT('Loop result: ', result_text) as loop_result;
            END
        `);
        
        const [loopResult] = await connection.execute('CALL TestLoop()');
        console.log('   ✅ Loop Result:', loopResult[0][0].loop_result);
        
        // 6. Test Exception Handling
        console.log('6️⃣ Testing Exception Handling...');
        await connection.execute(`
            CREATE PROCEDURE IF NOT EXISTS TestException()
            BEGIN
                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    SELECT 'Exception caught and handled' as exception_result;
                END;
                
                -- This will cause an error
                SELECT 1 / 0 as error_test;
            END
        `);
        
        const [exceptionResult] = await connection.execute('CALL TestException()');
        console.log('   ✅ Exception Handling:', exceptionResult[0][0].exception_result);
        
        // Clean up test objects
        await connection.execute('DROP PROCEDURE IF EXISTS TestRegisterStudent');
        await connection.execute('DROP FUNCTION IF EXISTS TestFunction');
        await connection.execute('DROP TRIGGER IF EXISTS test_trigger');
        await connection.execute('DROP PROCEDURE IF EXISTS TestCursor');
        await connection.execute('DROP PROCEDURE IF EXISTS TestLoop');
        await connection.execute('DROP PROCEDURE IF EXISTS TestException');
        await connection.execute('DROP TABLE IF EXISTS test_table');
        
        await connection.end();
        
        console.log('');
        console.log('🎉 ALL PL/SQL CONCEPTS TESTED SUCCESSFULLY!');
        console.log('✅ Stored Procedures');
        console.log('✅ Functions');
        console.log('✅ Triggers');
        console.log('✅ Cursors');
        console.log('✅ Loops');
        console.log('✅ Exception Handling');
        
        return true;
        
    } catch (error) {
        console.error('❌ PL/SQL TEST FAILED!');
        console.error('Error:', error.message);
        return false;
    }
}

// Main execution
async function main() {
    console.log('=====================================================');
    console.log('Smart Internship & Placement Management System');
    console.log('Railway Database Connection & PL/SQL Test');
    console.log('=====================================================');
    console.log('');
    
    // Test basic connection
    const connectionSuccess = await testConnection();
    
    if (connectionSuccess) {
        // Test PL/SQL concepts
        const plsqlSuccess = await testPLSQLConcepts();
        
        if (plsqlSuccess) {
            console.log('');
            console.log('🚀 READY FOR RAILWAY DEPLOYMENT!');
            console.log('All tests passed. Your system is ready to deploy.');
        }
    }
    
    console.log('');
    console.log('=====================================================');
    console.log('Test completed. Press Ctrl+C to exit.');
    console.log('=====================================================');
}

// Run the test
main().catch(console.error);
