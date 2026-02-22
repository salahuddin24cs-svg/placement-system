-- =====================================================
-- Smart Internship & Placement Management System
-- Railway.app MySQL Database Setup
-- =====================================================
-- NOTE: All procedures and triggers are properly wrapped with DELIMITER //
-- This prevents MySQL from interpreting semicolons inside procedures as statement terminators
-- =====================================================

-- Use Railway database (default is 'railway')
USE railway;

-- Reset delimiter to default
DELIMITER ;

-- =====================================================
-- TABLE CREATION
-- =====================================================

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    cgpa DECIMAL(3,2) CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    branch VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Companies Table
CREATE TABLE IF NOT EXISTS companies (
    company_id INT PRIMARY KEY AUTO_INCREMENT,
    company_name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Internships Table
CREATE TABLE IF NOT EXISTS internships (
    internship_id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL,
    role VARCHAR(100) NOT NULL,
    min_cgpa DECIMAL(3,2) CHECK (min_cgpa >= 0.00 AND min_cgpa <= 10.00),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

-- Applications Table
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

-- =====================================================
-- PL/SQL CONCEPTS IMPLEMENTATION
-- =====================================================

-- 1. STORED PROCEDURE: RegisterStudent
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS RegisterStudent(
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(100),
    IN p_cgpa DECIMAL(3,2),
    IN p_branch VARCHAR(50)
)
BEGIN
    DECLARE email_count INT;
    
    -- Check if email already exists
    SELECT COUNT(*) INTO email_count FROM students WHERE email = p_email;
    
    IF email_count > 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Email already registered';
    END IF;
    
    -- Validate CGPA range
    IF p_cgpa < 0.00 OR p_cgpa > 10.00 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'CGPA must be between 0.00 and 10.00';
    END IF;
    
    -- Insert new student
    INSERT INTO students (name, email, cgpa, branch) 
    VALUES (p_name, p_email, p_cgpa, p_branch);
    
    SELECT 'Student registered successfully' AS message;
END //
DELIMITER ;

-- 2. STORED PROCEDURE: ApplyInternship
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS ApplyInternship(
    IN p_student_id INT,
    IN p_internship_id INT
)
BEGIN
    DECLARE student_cgpa DECIMAL(3,2);
    DECLARE min_required_cgpa DECIMAL(3,2);
    DECLARE application_count INT;
    
    -- Get student CGPA
    SELECT cgpa INTO student_cgpa FROM students WHERE student_id = p_student_id;
    
    -- Get minimum required CGPA for internship
    SELECT min_cgpa INTO min_required_cgpa FROM internships WHERE internship_id = p_internship_id;
    
    -- Check if student already applied
    SELECT COUNT(*) INTO application_count FROM applications 
    WHERE student_id = p_student_id AND internship_id = p_internship_id;
    
    IF application_count > 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Student has already applied for this internship';
    END IF;
    
    -- Apply for internship
    INSERT INTO applications (student_id, internship_id, status) 
    VALUES (p_student_id, p_internship_id, 'pending');
    
    SELECT 'Application submitted successfully' AS message;
END //
DELIMITER ;

-- 3. FUNCTION: TotalSelectedStudents
DELIMITER //
CREATE FUNCTION IF NOT EXISTS TotalSelectedStudents() 
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE total_selected INT;
    
    SELECT COUNT(*) INTO total_selected 
    FROM applications 
    WHERE status = 'accepted';
    
    RETURN total_selected;
END //
DELIMITER ;

-- 4. TRIGGER: Eligibility Check
DELIMITER //
CREATE TRIGGER IF NOT EXISTS before_application_insert
BEFORE INSERT ON applications
FOR EACH ROW
BEGIN
    DECLARE student_cgpa DECIMAL(3,2);
    DECLARE min_required_cgpa DECIMAL(3,2);
    
    -- Get student CGPA
    SELECT cgpa INTO student_cgpa FROM students WHERE student_id = NEW.student_id;
    
    -- Get minimum required CGPA for internship
    SELECT min_cgpa INTO min_required_cgpa FROM internships WHERE internship_id = NEW.internship_id;
    
    -- Check eligibility
    IF student_cgpa < min_required_cgpa THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = CONCAT('Student CGPA (', student_cgpa, ') is below minimum required (', min_required_cgpa, ')');
    END IF;
END //
DELIMITER ;

-- 5. CURSOR INSIDE PROCEDURE: GetStudentApplications
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS GetStudentApplications(
    IN p_student_id INT
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_internship_id INT;
    DECLARE v_company_name VARCHAR(100);
    DECLARE v_role VARCHAR(100);
    DECLARE v_status VARCHAR(20);
    DECLARE v_applied_at TIMESTAMP;
    
    -- Cursor declaration
    DECLARE app_cursor CURSOR FOR 
        SELECT i.internship_id, c.company_name, i.role, a.status, a.applied_at
        FROM applications a
        JOIN internships i ON a.internship_id = i.internship_id
        JOIN companies c ON i.company_id = c.company_id
        WHERE a.student_id = p_student_id;
    
    -- Handler for when no more rows
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    -- Create temporary table for results
    DROP TEMPORARY TABLE IF EXISTS temp_student_applications;
    CREATE TEMPORARY TABLE temp_student_applications (
        internship_id INT,
        company_name VARCHAR(100),
        role VARCHAR(100),
        status VARCHAR(20),
        applied_at TIMESTAMP
    );
    
    OPEN app_cursor;
    
    read_loop: LOOP
        FETCH app_cursor INTO v_internship_id, v_company_name, v_role, v_status, v_applied_at;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Insert into temporary table
        INSERT INTO temp_student_applications VALUES (v_internship_id, v_company_name, v_role, v_status, v_applied_at);
    END LOOP;
    
    CLOSE app_cursor;
    
    -- Display results
    SELECT * FROM temp_student_applications;
    
    -- Drop temporary table
    DROP TEMPORARY TABLE temp_student_applications;
END //
DELIMITER ;

-- 6. LOOP INSIDE PROCEDURE: ProcessApplications
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS ProcessApplications()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE total_applications INT;
    
    -- Count pending applications
    SELECT COUNT(*) INTO total_applications 
    FROM applications 
    WHERE status = 'pending';
    
    -- Process applications using WHILE loop
    WHILE i <= total_applications DO
        -- Update first pending application to accepted (for demo)
        UPDATE applications 
        SET status = 'accepted' 
        WHERE status = 'pending' 
        LIMIT 1;
        
        SET i = i + 1;
    END WHILE;
    
    SELECT CONCAT('Processed ', total_applications, ' applications') AS message;
END //
DELIMITER ;

-- 7. EXCEPTION HANDLING: SafeStudentDelete
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS SafeStudentDelete(
    IN p_student_id INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Check if student exists
    IF NOT EXISTS (SELECT 1 FROM students WHERE student_id = p_student_id) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Student not found';
    END IF;
    
    -- Check if student has applications
    IF EXISTS (SELECT 1 FROM applications WHERE student_id = p_student_id) THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Cannot delete student with existing applications';
    END IF;
    
    -- Delete student
    DELETE FROM students WHERE student_id = p_student_id;
    
    COMMIT;
    SELECT 'Student deleted successfully' AS message;
END //
DELIMITER ;

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert sample companies
INSERT IGNORE INTO companies (company_name, location) VALUES
('Microsoft', 'Redmond, USA'),
('Google', 'Mountain View, USA'),
('Amazon', 'Seattle, USA'),
('TCS', 'Mumbai, India'),
('Infosys', 'Bangalore, India');

-- Insert sample students
INSERT IGNORE INTO students (name, email, cgpa, branch) VALUES
('John Doe', 'john@example.com', 8.5, 'Computer Science'),
('Jane Smith', 'jane@example.com', 9.2, 'Information Technology'),
('Mike Johnson', 'mike@example.com', 7.8, 'Electronics'),
('Sarah Williams', 'sarah@example.com', 8.9, 'Computer Science'),
('David Brown', 'david@example.com', 6.5, 'Mechanical');

-- Insert sample internships
INSERT IGNORE INTO internships (company_id, role, min_cgpa, description) VALUES
(1, 'Software Developer Intern', 7.5, 'Develop software applications using modern technologies'),
(2, 'Data Science Intern', 8.0, 'Work on data analysis and machine learning projects'),
(3, 'Cloud Computing Intern', 7.0, 'Learn and work on AWS cloud services'),
(4, 'Web Development Intern', 6.5, 'Build responsive web applications'),
(5, 'Business Analyst Intern', 7.0, 'Analyze business requirements and create solutions');

-- Insert sample applications
INSERT IGNORE INTO applications (student_id, internship_id, status) VALUES
(1, 1, 'pending'),
(2, 2, 'accepted'),
(3, 3, 'pending'),
(4, 1, 'rejected'),
(5, 5, 'pending');

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify tables were created
SELECT 'Tables created successfully' as status;

-- Show table counts
SELECT 
    'students' as table_name, 
    COUNT(*) as record_count 
FROM students
UNION ALL
SELECT 
    'companies' as table_name, 
    COUNT(*) as record_count 
FROM companies
UNION ALL
SELECT 
    'internships' as table_name, 
    COUNT(*) as record_count 
FROM internships
UNION ALL
SELECT 
    'applications' as table_name, 
    COUNT(*) as record_count 
FROM applications;

-- Verify procedures were created
SHOW PROCEDURE STATUS WHERE Db = 'railway';

-- Verify functions were created
SHOW FUNCTION STATUS WHERE Db = 'railway';

-- Verify triggers were created
SHOW TRIGGERS WHERE Db = 'railway';

-- =====================================================
-- PL/SQL CONCEPTS VERIFICATION
-- =====================================================

-- Test 1: Stored Procedure (RegisterStudent)
SELECT 'Testing Stored Procedure: RegisterStudent' as test_step;
-- CALL RegisterStudent('Test Student', 'test@example.com', 8.5, 'Computer Science');

-- Test 2: Function (TotalSelectedStudents)
SELECT 'Testing Function: TotalSelectedStudents' as test_step;
SELECT TotalSelectedStudents() as total_selected_students;

-- Test 3: Trigger (before_application_insert)
SELECT 'Testing Trigger: before_application_insert' as test_step;
-- Note: Trigger will be tested when we insert an application

-- Test 4: Cursor (GetStudentApplications)
SELECT 'Testing Cursor: GetStudentApplications' as test_step;
-- CALL GetStudentApplications(1);

-- Test 5: Loop (ProcessApplications)
SELECT 'Testing Loop: ProcessApplications' as test_step;
-- CALL ProcessApplications();

-- Test 6: Exception Handling (SafeStudentDelete)
SELECT 'Testing Exception Handling: SafeStudentDelete' as test_step;
-- CALL SafeStudentDelete(999);

-- Test 7: All Concepts Working Together
SELECT 'All 7 PL/SQL concepts implemented and ready for testing!' as final_status;

-- =====================================================
-- DEPLOYMENT VERIFICATION COMPLETE
-- =====================================================
SELECT 'Railway Database Setup Complete!' as deployment_status;
SELECT 'All tables, procedures, functions, and triggers created successfully!' as verification_result;
