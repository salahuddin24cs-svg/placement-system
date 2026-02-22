# PL/SQL Procedures Documentation

## 📚 Overview

This document provides detailed information about all PL/SQL procedures, functions, and triggers implemented in the Smart Internship & Placement Management System.

## 🗄️ Database Schema

### Tables
- `students` - Student information
- `companies` - Company details
- `internships` - Internship postings
- `applications` - Student applications

## 🔧 PL/SQL Components

### 1. Stored Procedures

#### 1.1 RegisterStudent

**Purpose**: Registers a new student with validation and error handling.

**Syntax**:
```sql
CALL RegisterStudent(
    p_name VARCHAR(100),
    p_email VARCHAR(100),
    p_cgpa DECIMAL(3,2),
    p_branch VARCHAR(50)
);
```

**Parameters**:
- `p_name` - Student's full name
- `p_email` - Student's email address (must be unique)
- `p_cgpa` - Student's CGPA (0.00 to 10.00)
- `p_branch` - Student's branch/department

**Validations**:
- Email uniqueness check
- CGPA range validation (0.00 - 10.00)
- Required field validation

**Example Usage**:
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

**Error Handling**:
- Duplicate email: `Email already registered`
- Invalid CGPA: `CGPA must be between 0.00 and 10.00`

---

#### 1.2 ApplyInternship

**Purpose**: Handles student internship applications with eligibility checks.

**Syntax**:
```sql
CALL ApplyInternship(
    p_student_id INT,
    p_internship_id INT
);
```

**Parameters**:
- `p_student_id` - ID of the applying student
- `p_internship_id` - ID of the internship

**Validations**:
- Student existence check
- Internship existence check
- Duplicate application prevention
- CGPA eligibility verification

**Example Usage**:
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

**Error Handling**:
- Already applied: `Student has already applied for this internship`
- Student not found: `Student not found`
- Internship not found: `Internship not found`

---

#### 1.3 GetStudentApplications

**Purpose**: Retrieves all applications for a specific student using a cursor.

**Syntax**:
```sql
CALL GetStudentApplications(p_student_id INT);
```

**Parameters**:
- `p_student_id` - ID of the student

**Features**:
- Uses **CURSOR** to iterate through applications
- Joins multiple tables for comprehensive data
- Creates temporary table for results
- Returns detailed application information

**Example Usage**:
```sql
CALL GetStudentApplications(1);
```

**Expected Output**:
```
+----------------+---------------+--------------------------+---------+---------------------+
| internship_id | company_name  | role                     | status  | applied_at          |
+----------------+---------------+--------------------------+---------+---------------------+
|              1 | Microsoft     | Software Developer Intern | pending | 2024-02-20 10:30:00 |
|              2 | Google        | Data Science Intern      | pending | 2024-02-19 14:15:00 |
+----------------+---------------+--------------------------+---------+---------------------+
```

**Cursor Implementation**:
```sql
DECLARE app_cursor CURSOR FOR 
    SELECT i.internship_id, c.company_name, i.role, a.status, a.applied_at
    FROM applications a
    JOIN internships i ON a.internship_id = i.internship_id
    JOIN companies c ON i.company_id = c.company_id
    WHERE a.student_id = p_student_id;
```

---

#### 1.4 ProcessApplications

**Purpose**: Processes all pending applications using a loop.

**Syntax**:
```sql
CALL ProcessApplications();
```

**Features**:
- Uses **WHILE LOOP** to process applications
- Updates status from 'pending' to 'accepted'
- Returns count of processed applications

**Example Usage**:
```sql
CALL ProcessApplications();
```

**Expected Output**:
```
+------------------------------+
| message                      |
+------------------------------+
| Processed 15 applications     |
+------------------------------+
```

**Loop Implementation**:
```sql
WHILE i <= total_applications DO
    UPDATE applications 
    SET status = 'accepted' 
    WHERE status = 'pending' 
    LIMIT 1;
    
    SET i = i + 1;
END WHILE;
```

---

#### 1.5 SafeStudentDelete

**Purpose**: Safely deletes a student with comprehensive error handling.

**Syntax**:
```sql
CALL SafeStudentDelete(p_student_id INT);
```

**Parameters**:
- `p_student_id` - ID of the student to delete

**Features**:
- Uses **EXCEPTION HANDLING** with SIGNAL
- Transaction management (BEGIN/COMMIT/ROLLBACK)
- Existence validation
- Dependency checking

**Example Usage**:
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

**Error Handling**:
- Student not found: `Student not found`
- Has applications: `Cannot delete student with existing applications`

**Exception Handling**:
```sql
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
    ROLLBACK;
    RESIGNAL;
END;
```

---

### 2. Functions

#### 2.1 TotalSelectedStudents

**Purpose**: Returns the total number of selected (accepted) students.

**Syntax**:
```sql
SELECT TotalSelectedStudents();
```

**Returns**: INT - Count of accepted applications

**Example Usage**:
```sql
SELECT TotalSelectedStudents() AS total_selected;
```

**Expected Output**:
```
+----------------+
| total_selected |
+----------------+
|             25 |
+----------------+
```

**Implementation**:
```sql
CREATE FUNCTION TotalSelectedStudents() 
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE total_selected INT;
    
    SELECT COUNT(*) INTO total_selected 
    FROM applications 
    WHERE status = 'accepted';
    
    RETURN total_selected;
END;
```

---

### 3. Triggers

#### 3.1 before_application_insert

**Purpose**: Automatically checks student eligibility before inserting applications.

**Event**: BEFORE INSERT ON applications

**Features**:
- Validates CGPA requirements
- Prevents ineligible applications
- Uses SIGNAL for error reporting

**Example Usage**:
```sql
-- This trigger fires automatically on INSERT
INSERT INTO applications (student_id, internship_id, status) 
VALUES (1, 1, 'pending');
```

**Expected Output** (if ineligible):
```
ERROR 1644 (45000): Student CGPA (6.5) is below minimum required (7.5)
```

**Implementation**:
```sql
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
END;
```

---

## 🎯 PL/SQL Concepts Demonstrated

### 1. Stored Procedures
- **Input/Output Parameters**
- **Conditional Logic (IF/ELSE)**
- **Transaction Management**
- **Error Handling**

### 2. Functions
- **Return Values**
- **Deterministic Functions**
- **Data Aggregation**

### 3. Triggers
- **BEFORE/AFTER Events**
- **Row-level Triggers**
- **Business Rule Enforcement**

### 4. Cursors
- **Declaration**
- **Opening/Closing**
- **Fetching Rows**
- **Loop Processing**

### 5. Loops
- **WHILE Loop**
- **Counter Variables**
- **Conditional Termination**

### 6. Exception Handling
- **DECLARE HANDLER**
- **SIGNAL SQLSTATE**
- **Custom Error Messages**
- **Transaction Rollback**

---

## 📊 Performance Considerations

### Indexes Used
```sql
-- Primary keys (automatically indexed)
student_id, company_id, internship_id, application_id

-- Foreign keys (recommended for indexing)
student_id in applications
company_id in internships
internship_id in applications

-- Unique indexes
email in students
(student_id, internship_id) in applications
```

### Optimization Tips
1. **Use appropriate indexes** for frequently queried columns
2. **Avoid cursors** for large datasets when possible
3. **Use transactions** for multi-table operations
4. **Implement proper error handling** for debugging
5. **Monitor trigger performance** on high-volume tables

---

## 🧪 Testing Scenarios

### Test Case 1: Student Registration
```sql
-- Valid registration
CALL RegisterStudent('Test Student', 'test@example.com', 8.5, 'Computer Science');

-- Invalid CGPA
CALL RegisterStudent('Test Student', 'test2@example.com', 11.0, 'Computer Science');

-- Duplicate email
CALL RegisterStudent('Test Student', 'test@example.com', 8.5, 'Computer Science');
```

### Test Case 2: Internship Application
```sql
-- Valid application
CALL ApplyInternship(1, 1);

-- Duplicate application
CALL ApplyInternship(1, 1);

-- Ineligible student (low CGPA)
CALL ApplyInternship(6, 1); -- Assuming student 6 has CGPA < 7.5
```

### Test Case 3: Data Processing
```sql
-- Process all applications
CALL ProcessApplications();

-- Check results
SELECT TotalSelectedStudents();

-- View student applications
CALL GetStudentApplications(1);
```

### Test Case 4: Error Handling
```sql
-- Safe delete (valid)
CALL SafeStudentDelete(10);

-- Safe delete (has applications)
CALL SafeStudentDelete(1);

-- Safe delete (non-existent)
CALL SafeStudentDelete(999);
```

---

## 🔍 Debugging Tips

### 1. Check Procedure Status
```sql
SHOW PROCEDURE STATUS WHERE Db = 'placement_system';
```

### 2. View Trigger Information
```sql
SHOW TRIGGERS WHERE Db = 'placement_system';
```

### 3. Test with Known Data
```sql
-- Verify student exists
SELECT * FROM students WHERE student_id = 1;

-- Check internship requirements
SELECT * FROM internships WHERE internship_id = 1;

-- View existing applications
SELECT * FROM applications WHERE student_id = 1;
```

### 4. Monitor Error Logs
```sql
-- Check MySQL error log
SHOW VARIABLES LIKE 'log_error';
```

---

## 📈 Best Practices

### 1. Naming Conventions
- Procedures: `PascalCase` (e.g., `RegisterStudent`)
- Functions: `PascalCase` (e.g., `TotalSelectedStudents`)
- Triggers: `descriptive_name` (e.g., `before_application_insert`)
- Variables: `p_` prefix for parameters

### 2. Error Handling
- Always include proper error messages
- Use appropriate SQLSTATE codes
- Implement transaction rollback for critical operations

### 3. Performance
- Use appropriate indexes
- Avoid unnecessary cursors
- Optimize SQL queries
- Monitor execution plans

### 4. Security
- Validate input parameters
- Use prepared statements when possible
- Implement proper access controls
- Sanitize user inputs

---

## 🔄 Maintenance

### Regular Tasks
1. **Monitor procedure performance**
2. **Update statistics**
3. **Check error logs**
4. **Backup procedures and functions**
5. **Test with new data scenarios**

### Version Control
- Keep procedure definitions in source control
- Document changes and versions
- Test thoroughly before deployment
- Maintain rollback procedures

---

This documentation provides comprehensive information about all PL/SQL components in the system. Each procedure, function, and trigger is designed to demonstrate specific database programming concepts while maintaining academic standards and best practices.
