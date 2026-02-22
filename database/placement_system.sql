-- =====================================================
-- Smart Internship & Placement Management System
-- Complete Database Schema with PL/SQL Implementation
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS placement_system;
USE placement_system;

-- =====================================================
-- TABLE CREATION
-- =====================================================

-- Students Table
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    cgpa DECIMAL(3,2) CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    branch VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Companies Table
CREATE TABLE companies (
    company_id INT PRIMARY KEY AUTO_INCREMENT,
    company_name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Internships Table
CREATE TABLE internships (
    internship_id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL,
    role VARCHAR(100) NOT NULL,
    min_cgpa DECIMAL(3,2) CHECK (min_cgpa >= 0.00 AND min_cgpa <= 10.00),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

-- Applications Table
CREATE TABLE applications (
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
-- This procedure registers a new student with validation
DELIMITER //
CREATE PROCEDURE RegisterStudent(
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
-- This procedure allows students to apply for internships
DELIMITER //
CREATE PROCEDURE ApplyInternship(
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
-- This function returns the total number of selected students
DELIMITER //
CREATE FUNCTION TotalSelectedStudents() 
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
-- This trigger checks eligibility before inserting into applications
DELIMITER //
CREATE TRIGGER before_application_insert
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
-- This procedure uses a cursor to display all applications for a student
DELIMITER //
CREATE PROCEDURE GetStudentApplications(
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
    CREATE TEMPORARY TABLE IF NOT EXISTS temp_student_applications (
        internship_id INT,
        company_name VARCHAR(100),
        role VARCHAR(100),
        status VARCHAR(20),
        applied_at TIMESTAMP
    );
    
    -- Clear temporary table
    TRUNCATE TABLE temp_student_applications;
    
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
-- This procedure uses a loop to process pending applications
DELIMITER //
CREATE PROCEDURE ProcessApplications()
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
-- This procedure demonstrates exception handling with SIGNAL
DELIMITER //
CREATE PROCEDURE SafeStudentDelete(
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
INSERT INTO companies (company_name, location) VALUES
('Microsoft', 'Redmond, USA'),
('Google', 'Mountain View, USA'),
('Amazon', 'Seattle, USA'),
('TCS', 'Mumbai, India'),
('Infosys', 'Bangalore, India');

-- Insert sample students
INSERT INTO students (name, email, cgpa, branch) VALUES
('John Doe', 'john@example.com', 8.5, 'Computer Science'),
('Jane Smith', 'jane@example.com', 9.2, 'Information Technology'),
('Mike Johnson', 'mike@example.com', 7.8, 'Electronics'),
('Sarah Williams', 'sarah@example.com', 8.9, 'Computer Science'),
('David Brown', 'david@example.com', 6.5, 'Mechanical');

-- Insert sample internships
INSERT INTO internships (company_id, role, min_cgpa, description) VALUES
(1, 'Software Developer Intern', 7.5, 'Develop software applications using modern technologies'),
(2, 'Data Science Intern', 8.0, 'Work on data analysis and machine learning projects'),
(3, 'Cloud Computing Intern', 7.0, 'Learn and work on AWS cloud services'),
(4, 'Web Development Intern', 6.5, 'Build responsive web applications'),
(5, 'Business Analyst Intern', 7.0, 'Analyze business requirements and create solutions');

-- =====================================================
-- EXAMPLE PROCEDURE CALLS
-- =====================================================

-- Example 1: Register a new student
-- CALL RegisterStudent('Alice Cooper', 'alice@example.com', 8.7, 'Computer Science');

-- Example 2: Apply for internship
-- CALL ApplyInternship(1, 1);

-- Example 3: Get total selected students
-- SELECT TotalSelectedStudents();

-- Example 4: Get student applications
-- CALL GetStudentApplications(1);

-- Example 5: Process all pending applications
-- CALL ProcessApplications();

-- Example 6: Safe delete student
-- CALL SafeStudentDelete(5);

-- =====================================================
-- SAMPLE QUERIES FOR TESTING
-- =====================================================

-- View all students
SELECT * FROM students;

-- View all companies
SELECT * FROM companies;

-- View all internships with company details
SELECT i.internship_id, c.company_name, i.role, i.min_cgpa, i.description
FROM internships i
JOIN companies c ON i.company_id = c.company_id;

-- View all applications with student and internship details
SELECT a.application_id, s.name as student_name, c.company_name, i.role, a.status, a.applied_at
FROM applications a
JOIN students s ON a.student_id = s.student_id
JOIN internships i ON a.internship_id = i.internship_id
JOIN companies c ON i.company_id = c.company_id;

-- View students by branch
SELECT branch, COUNT(*) as student_count
FROM students
GROUP BY branch;

-- View internships by company
SELECT c.company_name, COUNT(*) as internship_count
FROM companies c
LEFT JOIN internships i ON c.company_id = i.company_id
GROUP BY c.company_name;

-- View application statistics
SELECT status, COUNT(*) as count
FROM applications
GROUP BY status;
