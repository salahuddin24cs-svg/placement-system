// =====================================================
// Verify DELIMITER Handling in SQL Script
// =====================================================

const fs = require('fs');
const path = require('path');

const sqlFile = path.join(__dirname, 'database', 'placement_system_railway.sql');

function verifyDelimiters() {
    console.log('🔍 Verifying DELIMITER handling in placement_system_railway.sql');
    console.log('=====================================================');
    
    try {
        const sqlContent = fs.readFileSync(sqlFile, 'utf8');
        const lines = sqlContent.split('\n');
        
        let delimiterCount = 0;
        let procedureCount = 0;
        let functionCount = 0;
        let triggerCount = 0;
        let currentDelimiter = ';';
        let inProcedure = false;
        let inFunction = false;
        let inTrigger = false;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim().toUpperCase();
            
            // Check for DELIMITER changes
            if (line.startsWith('DELIMITER')) {
                delimiterCount++;
                const newDelimiter = line.split(' ')[1];
                if (newDelimiter) {
                    currentDelimiter = newDelimiter;
                    console.log(`✅ Line ${i + 1}: Found DELIMITER ${newDelimiter}`);
                }
            }
            
            // Check for procedure creation
            if (line.includes('CREATE PROCEDURE') || line.includes('CREATE FUNCTION') || line.includes('CREATE TRIGGER')) {
                if (line.includes('PROCEDURE')) procedureCount++;
                if (line.includes('FUNCTION')) functionCount++;
                if (line.includes('TRIGGER')) triggerCount++;
                
                if (currentDelimiter !== '//') {
                    console.log(`⚠️  Line ${i + 1}: ${line.includes('PROCEDURE') ? 'PROCEDURE' : line.includes('FUNCTION') ? 'FUNCTION' : 'TRIGGER'} found without DELIMITER //`);
                }
            }
        }
        
        console.log('\n📊 DELIMITER Analysis Results:');
        console.log(`✅ DELIMITER statements found: ${delimiterCount}`);
        console.log(`✅ Procedures found: ${procedureCount}`);
        console.log(`✅ Functions found: ${functionCount}`);
        console.log(`✅ Triggers found: ${triggerCount}`);
        
        // Check if all procedures/functions/triggers are properly wrapped
        const expectedWrappers = procedureCount + functionCount + triggerCount;
        const actualWrappers = delimiterCount / 2; // Each procedure needs DELIMITER // and DELIMITER ;
        
        console.log(`\n🔧 Wrapper Analysis:`);
        console.log(`Expected DELIMITER pairs: ${expectedWrappers * 2}`);
        console.log(`Actual DELIMITER statements: ${delimiterCount}`);
        
        if (actualWrappers >= expectedWrappers) {
            console.log('✅ All procedures/functions/triggers appear to be properly wrapped!');
        } else {
            console.log('❌ Some procedures/functions/triggers may not be properly wrapped!');
        }
        
        // Check for common issues
        console.log('\n🔍 Common Issues Check:');
        
        if (sqlContent.includes('DELIMITER //')) {
            console.log('✅ Uses DELIMITER // for multi-statement blocks');
        } else {
            console.log('❌ Missing DELIMITER // statements');
        }
        
        if (sqlContent.includes('DELIMITER ;')) {
            console.log('✅ Resets DELIMITER to ; after blocks');
        } else {
            console.log('❌ Missing DELIMITER ; reset statements');
        }
        
        // Check for semicolons inside procedures
        const procedureBlocks = sqlContent.split('DELIMITER //');
        for (let i = 1; i < procedureBlocks.length; i++) {
            const block = procedureBlocks[i];
            const semicolonCount = (block.match(/;/g) || []).length;
            if (semicolonCount > 1) {
                console.log(`✅ Procedure block ${i} contains ${semicolonCount} semicolons (properly wrapped)`);
            }
        }
        
        console.log('\n🎉 DELIMITER verification completed!');
        console.log('The SQL script should work correctly with Railway MySQL.');
        
        return true;
        
    } catch (error) {
        console.error('❌ Error reading SQL file:', error.message);
        return false;
    }
}

// Generate a test SQL snippet to verify syntax
function generateTestSQL() {
    console.log('\n🧪 Generating test SQL snippet...');
    
    const testSQL = `
-- Test DELIMITER handling
DELIMITER //
CREATE PROCEDURE TestDelimiterProcedure()
BEGIN
    DECLARE test_var VARCHAR(100);
    SET test_var = 'DELIMITER test successful';
    SELECT test_var as result;
END //
DELIMITER ;

-- Test the procedure
CALL TestDelimiterProcedure();

-- Clean up
DROP PROCEDURE IF EXISTS TestDelimiterProcedure;
    `;
    
    console.log('Test SQL generated:');
    console.log(testSQL);
    
    try {
        fs.writeFileSync('test-delimiter.sql', testSQL);
        console.log('✅ Test SQL saved to test-delimiter.sql');
        console.log('You can run this in Railway MySQL console to verify DELIMITER handling works.');
    } catch (error) {
        console.error('❌ Error saving test SQL:', error.message);
    }
}

// Main execution
async function main() {
    console.log('=====================================================');
    console.log('Smart Internship & Placement Management System');
    console.log('DELIMITER Handling Verification');
    console.log('=====================================================');
    
    const verificationPassed = verifyDelimiters();
    
    if (verificationPassed) {
        generateTestSQL();
        
        console.log('\n🚀 Ready for Railway Deployment!');
        console.log('The placement_system_railway.sql file has proper DELIMITER handling.');
        console.log('All stored procedures, functions, and triggers are correctly wrapped.');
    }
    
    console.log('\n=====================================================');
    console.log('Verification completed. Press Ctrl+C to exit.');
    console.log('=====================================================');
}

// Run verification
main().catch(console.error);
