# Sample Data and Examples

## 📊 Overview

This document contains sample data, example queries, and test scenarios for the Smart Internship & Placement Management System.

## 🗄️ Sample Database Content

### 1. Sample Companies

| company_id | company_name | location | created_at |
|------------|--------------|----------|------------|
| 1 | Microsoft | Redmond, USA | 2024-01-15 10:30:00 |
| 2 | Google | Mountain View, USA | 2024-01-16 11:45:00 |
| 3 | Amazon | Seattle, USA | 2024-01-17 09:20:00 |
| 4 | TCS | Mumbai, India | 2024-01-18 14:15:00 |
| 5 | Infosys | Bangalore, India | 2024-01-19 16:30:00 |

**SQL Insert Statements**:
```sql
INSERT INTO companies (company_name, location) VALUES
('Microsoft', 'Redmond, USA'),
('Google', 'Mountain View, USA'),
('Amazon', 'Seattle, USA'),
('TCS', 'Mumbai, India'),
('Infosys', 'Bangalore, India');
```

---

### 2. Sample Students

| student_id | name | email | cgpa | branch | created_at |
|------------|------|-------|------|--------|------------|
| 1 | John Doe | john@example.com | 8.5 | Computer Science | 2024-02-01 10:00:00 |
| 2 | Jane Smith | jane@example.com | 9.2 | Information Technology | 2024-02-01 10:15:00 |
| 3 | Mike Johnson | mike@example.com | 7.8 | Electronics | 2024-02-01 10:30:00 |
| 4 | Sarah Williams | sarah@example.com | 8.9 | Computer Science | 2024-02-01 10:45:00 |
| 5 | David Brown | david@example.com | 6.5 | Mechanical | 2024-02-01 11:00:00 |

**SQL Insert Statements**:
```sql
INSERT INTO students (name, email, cgpa, branch) VALUES
('John Doe', 'john@example.com', 8.5, 'Computer Science'),
('Jane Smith', 'jane@example.com', 9.2, 'Information Technology'),
('Mike Johnson', 'mike@example.com', 7.8, 'Electronics'),
('Sarah Williams', 'sarah@example.com', 8.9, 'Computer Science'),
('David Brown', 'david@example.com', 6.5, 'Mechanical');
```

---

### 3. Sample Internships

| internship_id | company_id | role | min_cgpa | description | created_at |
|---------------|------------|------|----------|-------------|------------|
| 1 | 1 | Software Developer Intern | 7.5 | Develop software applications using modern technologies | 2024-02-10 09:00:00 |
| 2 | 2 | Data Science Intern | 8.0 | Work on data analysis and machine learning projects | 2024-02-10 10:00:00 |
| 3 | 3 | Cloud Computing Intern | 7.0 | Learn and work on AWS cloud services | 2024-02-10 11:00:00 |
| 4 | 4 | Web Development Intern | 6.5 | Build responsive web applications | 2024-02-10 12:00:00 |
| 5 | 5 | Business Analyst Intern | 7.0 | Analyze business requirements and create solutions | 2024-02-10 13:00:00 |

**SQL Insert Statements**:
```sql
INSERT INTO internships (company_id, role, min_cgpa, description) VALUES
(1, 'Software Developer Intern', 7.5, 'Develop software applications using modern technologies'),
(2, 'Data Science Intern', 8.0, 'Work on data analysis and machine learning projects'),
(3, 'Cloud Computing Intern', 7.0, 'Learn and work on AWS cloud services'),
(4, 'Web Development Intern', 6.5, 'Build responsive web applications'),
(5, 'Business Analyst Intern', 7.0, 'Analyze business requirements and create solutions');
```

---

### 4. Sample Applications

| application_id | student_id | internship_id | status | applied_at |
|----------------|------------|----------------|--------|------------|
| 1 | 1 | 1 | pending | 2024-02-20 10:30:00 |
| 2 | 2 | 2 | accepted | 2024-02-19 14:15:00 |
| 3 | 3 | 3 | pending | 2024-02-18 09:45:00 |
| 4 | 4 | 1 | rejected | 2024-02-17 16:20:00 |
| 5 | 1 | 4 | pending | 2024-02-16 11:30:00 |

**SQL Insert Statements**:
```sql
INSERT INTO applications (student_id, internship_id, status) VALUES
(1, 1, 'pending'),
(2, 2, 'accepted'),
(3, 3, 'pending'),
(4, 1, 'rejected'),
(1, 4, 'pending');
```

---

## 🔧 Example Procedure Calls

### 1. Register New Student

**Scenario**: Register a new student "Alice Cooper" with CGPA 8.7

```sql
CALL RegisterStudent('Alice Cooper', 'alice@example.com', 8.7, 'Computer Science');
```

**Expected Output**:
```
+--------------------------------+
| message                        |
+--------------------------------+
| Student registered successfully |
+--------------------------------+
```

**Verification**:
```sql
SELECT * FROM students WHERE email = 'alice@example.com';
```

---

### 2. Apply for Internship

**Scenario**: Student ID 1 applies for Internship ID 1

```sql
CALL ApplyInternship(1, 1);
```

**Expected Output**:
```
+------------------------------------+
| message                            |
+------------------------------------+
| Application submitted successfully |
+------------------------------------+
```

**Verification**:
```sql
SELECT * FROM applications WHERE student_id = 1 AND internship_id = 1;
```

---

### 3. Get Student Applications

**Scenario**: View all applications for Student ID 1

```sql
CALL GetStudentApplications(1);
```

**Expected Output**:
```
+----------------+---------------+--------------------------+---------+---------------------+
| internship_id | company_name  | role                     | status  | applied_at          |
+----------------+---------------+--------------------------+---------+---------------------+
|              1 | Microsoft     | Software Developer Intern | pending | 2024-02-20 10:30:00 |
|              4 | TCS           | Web Development Intern   | pending | 2024-02-16 11:30:00 |
+----------------+---------------+--------------------------+---------+---------------------+
```

---

### 4. Process All Applications

**Scenario**: Process all pending applications

```sql
CALL ProcessApplications();
```

**Expected Output**:
```
+------------------------------+
| message                      |
+------------------------------+
| Processed 3 applications     |
+------------------------------+
```

**Verification**:
```sql
SELECT status, COUNT(*) FROM applications GROUP BY status;
```

---

### 5. Get Total Selected Students

**Scenario**: Count all accepted applications

```sql
SELECT TotalSelectedStudents();
```

**Expected Output**:
```
+------------------------+
| TotalSelectedStudents() |
+------------------------+
|                      3 |
+------------------------+
```

---

### 6. Safe Student Delete

**Scenario**: Delete student without applications

```sql
CALL SafeStudentDelete(5);
```

**Expected Output**:
```
+--------------------------------+
| message                        |
+--------------------------------+
| Student deleted successfully    |
+--------------------------------+
```

**Error Scenario**: Delete student with applications
```sql
CALL SafeStudentDelete(1);
```

**Expected Error**:
```
ERROR 1644 (45000): Cannot delete student with existing applications
```

---

## 📈 Sample Queries

### 1. Student Statistics

```sql
-- Total students by branch
SELECT 
    branch,
    COUNT(*) as student_count,
    ROUND(AVG(cgpa), 2) as average_cgpa,
    MAX(cgpa) as highest_cgpa,
    MIN(cgpa) as lowest_cgpa
FROM students 
GROUP BY branch 
ORDER BY student_count DESC;
```

**Expected Output**:
```
+----------------------+---------------+--------------+---------------+--------------+
| branch               | student_count | average_cgpa | highest_cgpa  | lowest_cgpa  |
+----------------------+---------------+--------------+---------------+--------------+
| Computer Science     |             2 |         8.70 |          8.90 |         8.50 |
| Information Technology |             1 |         9.20 |          9.20 |         9.20 |
| Electronics          |             1 |         7.80 |          7.80 |         7.80 |
| Mechanical           |             1 |         6.50 |          6.50 |         6.50 |
+----------------------+---------------+--------------+---------------+--------------+
```

---

### 2. Internship Statistics

```sql
-- Internships by company with application counts
SELECT 
    c.company_name,
    c.location,
    COUNT(i.internship_id) as internship_count,
    COUNT(a.application_id) as total_applications,
    ROUND(AVG(i.min_cgpa), 2) as avg_min_cgpa
FROM companies c
LEFT JOIN internships i ON c.company_id = i.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
GROUP BY c.company_id, c.company_name, c.location
ORDER BY total_applications DESC;
```

**Expected Output**:
```
+--------------+-------------------+-------------------+-------------------+--------------+
| company_name | location          | internship_count | total_applications| avg_min_cgpa  |
+--------------+-------------------+-------------------+-------------------+--------------+
| Microsoft    | Redmond, USA      |                 1 |                 2 |         7.50 |
| Google       | Mountain View, USA |                 1 |                 1 |         8.00 |
| TCS          | Mumbai, India     |                 1 |                 1 |         6.50 |
| Amazon       | Seattle, USA      |                 1 |                 1 |         7.00 |
| Infosys      | Bangalore, India  |                 1 |                 0 |         7.00 |
+--------------+-------------------+-------------------+-------------------+--------------+
```

---

### 3. Application Status Report

```sql
-- Application status by branch
SELECT 
    s.branch,
    a.status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (PARTITION BY s.branch), 2) as percentage
FROM students s
JOIN applications a ON s.student_id = a.student_id
GROUP BY s.branch, a.status
ORDER BY s.branch, a.status;
```

**Expected Output**:
```
+----------------------+---------+-------+------------+
| branch               | status  | count | percentage |
+----------------------+---------+-------+------------+
| Computer Science     | pending |     2 |      66.67 |
| Computer Science     | rejected|     1 |      33.33 |
| Information Technology| accepted|     1 |     100.00 |
| Electronics          | pending |     1 |     100.00 |
+----------------------+---------+-------+------------+
```

---

### 4. Placement Success Rate

```sql
-- Overall placement statistics
SELECT 
    COUNT(DISTINCT s.student_id) as total_students,
    COUNT(DISTINCT CASE WHEN a.status = 'accepted' THEN s.student_id END) as placed_students,
    ROUND(COUNT(DISTINCT CASE WHEN a.status = 'accepted' THEN s.student_id END) * 100.0 / COUNT(DISTINCT s.student_id), 2) as placement_rate,
    COUNT(a.application_id) as total_applications,
    COUNT(CASE WHEN a.status = 'accepted' THEN 1 END) as accepted_applications
FROM students s
LEFT JOIN applications a ON s.student_id = a.student_id;
```

**Expected Output**:
```
+----------------+-----------------+----------------+-------------------+---------------------+
| total_students | placed_students | placement_rate | total_applications| accepted_applications|
+----------------+-----------------+----------------+-------------------+---------------------+
|              5 |               2 |           40.00|                 5 |                    2|
+----------------+-----------------+----------------+-------------------+---------------------+
```

---

## 🧪 Test Scenarios

### Scenario 1: Eligibility Check Test

**Test**: Student with CGPA 6.5 applying for internship requiring 7.5

```sql
-- Try to insert application directly (bypassing procedure)
INSERT INTO applications (student_id, internship_id, status) 
VALUES (5, 1, 'pending');
```

**Expected Result**: Trigger should block the insertion
```
ERROR 1644 (45000): Student CGPA (6.5) is below minimum required (7.5)
```

---

### Scenario 2: Duplicate Application Test

**Test**: Same student applying twice for same internship

```sql
-- First application
CALL ApplyInternship(1, 1);

-- Second application (should fail)
CALL ApplyInternship(1, 1);
```

**Expected Result**: Second call should fail
```
ERROR 1644 (45000): Student has already applied for this internship
```

---

### Scenario 3: Email Uniqueness Test

**Test**: Register two students with same email

```sql
-- First student
CALL RegisterStudent('Test Student', 'test@example.com', 8.0, 'Computer Science');

-- Second student with same email
CALL RegisterStudent('Another Student', 'test@example.com', 8.5, 'Computer Science');
```

**Expected Result**: Second registration should fail
```
ERROR 1644 (45000): Email already registered
```

---

### Scenario 4: CGPA Validation Test

**Test**: Register student with invalid CGPA

```sql
-- CGPA above 10
CALL RegisterStudent('Test Student', 'test2@example.com', 11.0, 'Computer Science');

-- CGPA below 0
CALL RegisterStudent('Test Student', 'test3@example.com', -1.0, 'Computer Science');
```

**Expected Result**: Both should fail
```
ERROR 1644 (45000): CGPA must be between 0.00 and 10.00
```

---

## 📊 Performance Test Data

### Large Dataset Generation

```sql
-- Generate 1000 sample students
DELIMITER //
CREATE PROCEDURE GenerateSampleStudents(IN count INT)
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE random_cgpa DECIMAL(3,2);
    DECLARE random_branch VARCHAR(50);
    DECLARE branches VARCHAR(500) DEFAULT 'Computer Science,Information Technology,Electronics,Mechanical,Civil';
    
    WHILE i <= count DO
        SET random_cgpa = ROUND(6 + RAND() * 4, 2);
        SET random_branch = TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(branches, ',', FLOOR(1 + RAND() * 5)), ',', -1));
        
        INSERT INTO students (name, email, cgpa, branch) VALUES
        (CONCAT('Student', i), CONCAT('student', i, '@example.com'), random_cgpa, random_branch);
        
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

-- Generate sample data
CALL GenerateSampleStudents(1000);
```

---

## 🔍 Data Integrity Checks

### 1. Check Referential Integrity

```sql
-- Check for orphaned applications
SELECT a.application_id 
FROM applications a 
LEFT JOIN students s ON a.student_id = s.student_id 
WHERE s.student_id IS NULL;

SELECT a.application_id 
FROM applications a 
LEFT JOIN internships i ON a.internship_id = i.internship_id 
WHERE i.internship_id IS NULL;
```

### 2. Check Data Consistency

```sql
-- Check for invalid CGPA values
SELECT student_id, name, cgpa 
FROM students 
WHERE cgpa < 0 OR cgpa > 10;

-- Check for invalid application statuses
SELECT DISTINCT status FROM applications 
WHERE status NOT IN ('pending', 'accepted', 'rejected');
```

---

## 📋 Sample Reports

### 1. Daily Application Report

```sql
SELECT 
    DATE(applied_at) as application_date,
    COUNT(*) as daily_applications,
    COUNT(CASE WHEN status = 'accepted' THEN 1 END) as daily_accepted,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as daily_rejected
FROM applications 
WHERE applied_at >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
GROUP BY DATE(applied_at)
ORDER BY application_date DESC;
```

### 2. Company Performance Report

```sql
SELECT 
    c.company_name,
    COUNT(DISTINCT i.internship_id) as internships_posted,
    COUNT(a.application_id) as total_applications,
    COUNT(CASE WHEN a.status = 'accepted' THEN 1 END) as students_selected,
    ROUND(AVG(i.min_cgpa), 2) as avg_requirement,
    ROUND(COUNT(CASE WHEN a.status = 'accepted' THEN 1 END) * 100.0 / COUNT(a.application_id), 2) as selection_rate
FROM companies c
LEFT JOIN internships i ON c.company_id = i.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
GROUP BY c.company_id, c.company_name
ORDER BY students_selected DESC;
```

---

## 🔄 Data Reset Script

```sql
-- Clear all data (for testing)
TRUNCATE TABLE applications;
TRUNCATE TABLE internships;
TRUNCATE TABLE students;
TRUNCATE TABLE companies;

-- Reset auto-increment counters
ALTER TABLE applications AUTO_INCREMENT = 1;
ALTER TABLE internships AUTO_INCREMENT = 1;
ALTER TABLE students AUTO_INCREMENT = 1;
ALTER TABLE companies AUTO_INCREMENT = 1;

-- Re-insert sample data
-- (Use the INSERT statements provided above)
```

---

This comprehensive sample data documentation provides realistic test scenarios and examples for thorough testing of all system components and PL/SQL procedures.
