// =====================================================
// Admin Dashboard JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminDashboard();
});

function initializeAdminDashboard() {
    // Load dashboard data
    loadDashboardData();
    
    // Initialize charts
    initializeCharts();
    
    // Set up event listeners
    setupEventListeners();
    
    // Auto-refresh dashboard
    setInterval(refreshDashboard, 60000); // Refresh every minute
}

function loadDashboardData() {
    // Load data from localStorage
    const students = retrieveData('students') || [];
    const companies = retrieveData('companies') || [];
    const internships = retrieveData('internships') || getDefaultInternships();
    const applications = retrieveData('applications') || [];

    // Update statistics
    updateStatistics(students, companies, internships, applications);
    
    // Update tables
    updateTables(students, companies, internships, applications);
}

function updateStatistics(students, companies, internships, applications) {
    // Update counts
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalCompanies').textContent = companies.length;
    document.getElementById('totalInternships').textContent = internships.length;
    document.getElementById('totalApplications').textContent = applications.length;
}

function updateTables(students, companies, internships, applications) {
    // Update students table
    updateStudentsTable(students);
    
    // Update companies table
    updateCompaniesTable(companies, internships);
    
    // Update internships table
    updateInternshipsTable(internships, applications);
    
    // Update applications table
    updateApplicationsTable(applications, students, internships);
}

function updateStudentsTable(students) {
    const tbody = document.querySelector('#studentsSection tbody');
    if (!tbody) return;

    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.studentId}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.cgpa}</td>
            <td>${student.branch}</td>
            <td>
                <button class="btn btn-sm btn-info" onclick="editStudent('${student.studentId}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.studentId}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updateCompaniesTable(companies, internships) {
    const tbody = document.querySelector('#companiesSection tbody');
    if (!tbody) return;

    tbody.innerHTML = companies.map(company => {
        const internshipCount = internships.filter(i => i.companyId === company.companyId).length;
        return `
            <tr>
                <td>${company.companyId}</td>
                <td>${company.companyName}</td>
                <td>${company.location}</td>
                <td>${internshipCount}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="editCompany('${company.companyId}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCompany('${company.companyId}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateInternshipsTable(internships, applications) {
    const tbody = document.querySelector('#internshipsSection tbody');
    if (!tbody) return;

    tbody.innerHTML = internships.map(internship => {
        const applicationCount = applications.filter(a => a.internshipId === internship.id).length;
        const company = getCompanyById(internship.companyId);
        return `
            <tr>
                <td>${internship.id}</td>
                <td>${company ? company.companyName : 'Unknown'}</td>
                <td>${internship.role}</td>
                <td>${internship.minCgpa}</td>
                <td>${applicationCount}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="editInternship('${internship.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteInternship('${internship.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateApplicationsTable(applications, students, internships) {
    const tbody = document.querySelector('#applicationsSection tbody');
    if (!tbody) return;

    tbody.innerHTML = applications.map(application => {
        const student = students.find(s => s.studentId === application.studentId);
        const internship = internships.find(i => i.id === application.internshipId);
        const company = internship ? getCompanyById(internship.companyId) : null;
        
        return `
            <tr>
                <td>${application.applicationId}</td>
                <td>${student ? student.name : 'Unknown'}</td>
                <td>${company ? company.companyName : 'Unknown'}</td>
                <td>${internship ? internship.role : 'Unknown'}</td>
                <td>${getStatusBadge(application.status)}</td>
                <td>${formatDate(application.appliedAt)}</td>
                <td>
                    ${application.status === 'pending' ? `
                        <button class="btn btn-sm btn-success" onclick="acceptApplication('${application.applicationId}')">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="rejectApplication('${application.applicationId}')">
                            <i class="fas fa-times"></i>
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-info" onclick="viewApplication('${application.applicationId}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    `}
                </td>
            </tr>
        `;
    }).join('');
}

function getCompanyById(companyId) {
    const companies = retrieveData('companies') || [];
    return companies.find(c => c.companyId === companyId);
}

function getStatusBadge(status) {
    const badges = {
        'pending': '<span class="badge bg-warning">Pending</span>',
        'accepted': '<span class="badge bg-success">Accepted</span>',
        'rejected': '<span class="badge bg-danger">Rejected</span>'
    };
    return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
}

function initializeCharts() {
    // Placement Statistics Chart
    const placementCtx = document.getElementById('placementChart');
    if (placementCtx) {
        new Chart(placementCtx, {
            type: 'pie',
            data: {
                labels: ['Placed', 'Not Placed', 'In Process'],
                datasets: [{
                    data: [85, 10, 5],
                    backgroundColor: ['#28a745', '#dc3545', '#ffc107'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Branch-wise Applications Chart
    const branchCtx = document.getElementById('branchChart');
    if (branchCtx) {
        new Chart(branchCtx, {
            type: 'bar',
            data: {
                labels: ['Computer Science', 'IT', 'Electronics', 'Mechanical', 'Civil'],
                datasets: [{
                    label: 'Number of Applications',
                    data: [45, 35, 25, 20, 15],
                    backgroundColor: '#007bff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function setupEventListeners() {
    // Add event listeners for sidebar navigation
    const sidebarButtons = document.querySelectorAll('.list-group-item-action');
    sidebarButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            sidebarButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
        });
    });
}

function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    const selectedSection = document.getElementById(sectionName + 'Section');
    if (selectedSection) {
        selectedSection.style.display = 'block';
        
        // Add animation
        selectedSection.classList.add('fade-in');
        setTimeout(() => {
            selectedSection.classList.remove('fade-in');
        }, 500);
    }
}

function refreshDashboard() {
    loadDashboardData();
    showNotification('Dashboard refreshed', 'info');
}

// Student Management Functions
function addStudent() {
    // Redirect to student registration or show modal
    window.location.href = 'student_registration.html';
}

function editStudent(studentId) {
    const students = retrieveData('students') || [];
    const student = students.find(s => s.studentId === studentId);
    
    if (student) {
        // Show edit modal (simplified for demo)
        showNotification(`Editing student: ${student.name}`, 'info');
    }
}

function deleteStudent(studentId) {
    confirmDialog('Are you sure you want to delete this student?', () => {
        const students = retrieveData('students') || [];
        const updatedStudents = students.filter(s => s.studentId !== studentId);
        storeData('students', updatedStudents);
        
        loadDashboardData();
        showNotification('Student deleted successfully', 'success');
    });
}

// Company Management Functions
function addCompany() {
    window.location.href = 'company_registration.html';
}

function editCompany(companyId) {
    const companies = retrieveData('companies') || [];
    const company = companies.find(c => c.companyId === companyId);
    
    if (company) {
        showNotification(`Editing company: ${company.companyName}`, 'info');
    }
}

function deleteCompany(companyId) {
    confirmDialog('Are you sure you want to delete this company?', () => {
        const companies = retrieveData('companies') || [];
        const updatedCompanies = companies.filter(c => c.companyId !== companyId);
        storeData('companies', updatedCompanies);
        
        loadDashboardData();
        showNotification('Company deleted successfully', 'success');
    });
}

// Internship Management Functions
function addInternship() {
    window.location.href = 'internship_post.html';
}

function editInternship(internshipId) {
    const internships = retrieveData('internships') || getDefaultInternships();
    const internship = internships.find(i => i.id === parseInt(internshipId));
    
    if (internship) {
        showNotification(`Editing internship: ${internship.role}`, 'info');
    }
}

function deleteInternship(internshipId) {
    confirmDialog('Are you sure you want to delete this internship?', () => {
        const internships = retrieveData('internships') || getDefaultInternships();
        const updatedInternships = internships.filter(i => i.id !== parseInt(internshipId));
        storeData('internships', updatedInternships);
        
        loadDashboardData();
        showNotification('Internship deleted successfully', 'success');
    });
}

// Application Management Functions
function processApplications() {
    confirmDialog('Process all pending applications?', () => {
        const applications = retrieveData('applications') || [];
        const updatedApplications = applications.map(app => {
            if (app.status === 'pending') {
                // Randomly accept or reject for demo
                app.status = Math.random() > 0.3 ? 'accepted' : 'rejected';
            }
            return app;
        });
        
        storeData('applications', updatedApplications);
        loadDashboardData();
        showNotification('Applications processed successfully', 'success');
    });
}

function acceptApplication(applicationId) {
    const applications = retrieveData('applications') || [];
    const application = applications.find(a => a.applicationId === applicationId);
    
    if (application) {
        application.status = 'accepted';
        storeData('applications', applications);
        loadDashboardData();
        showNotification('Application accepted', 'success');
    }
}

function rejectApplication(applicationId) {
    const applications = retrieveData('applications') || [];
    const application = applications.find(a => a.applicationId === applicationId);
    
    if (application) {
        application.status = 'rejected';
        storeData('applications', applications);
        loadDashboardData();
        showNotification('Application rejected', 'warning');
    }
}

function viewApplication(applicationId) {
    const applications = retrieveData('applications') || [];
    const application = applications.find(a => a.applicationId === applicationId);
    
    if (application) {
        const students = retrieveData('students') || [];
        const student = students.find(s => s.studentId === application.studentId);
        
        const modalHtml = `
            <div class="modal fade" id="applicationDetailModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-file-alt me-2"></i>
                                Application Details
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>Application Information</h6>
                                    <p><strong>Application ID:</strong> ${application.applicationId}</p>
                                    <p><strong>Status:</strong> ${getStatusBadge(application.status)}</p>
                                    <p><strong>Applied Date:</strong> ${formatDate(application.appliedAt)}</p>
                                    <p><strong>Cover Letter:</strong> ${application.coverLetter || 'N/A'}</p>
                                </div>
                                <div class="col-md-6">
                                    <h6>Student Information</h6>
                                    <p><strong>Name:</strong> ${student ? student.name : 'Unknown'}</p>
                                    <p><strong>Email:</strong> ${student ? student.email : 'Unknown'}</p>
                                    <p><strong>CGPA:</strong> ${student ? student.cgpa : 'N/A'}</p>
                                    <p><strong>Branch:</strong> ${student ? student.branch : 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if any
        const existingModal = document.getElementById('applicationDetailModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('applicationDetailModal'));
        modal.show();
    }
}

function exportApplications() {
    const applications = retrieveData('applications') || [];
    const students = retrieveData('students') || [];
    const internships = retrieveData('internships') || getDefaultInternships();
    
    const exportData = applications.map(app => {
        const student = students.find(s => s.studentId === app.studentId);
        const internship = internships.find(i => i.id === app.internshipId);
        const company = internship ? getCompanyById(internship.companyId) : null;
        
        return {
            'Application ID': app.applicationId,
            'Student Name': student ? student.name : 'Unknown',
            'Student Email': student ? student.email : 'Unknown',
            'Company': company ? company.companyName : 'Unknown',
            'Role': internship ? internship.role : 'Unknown',
            'Status': app.status,
            'Applied Date': formatDate(app.appliedAt)
        };
    });
    
    exportToCSV(exportData, 'applications_report.csv');
    showNotification('Applications exported successfully', 'success');
}

// Report Generation Functions
function generateReport(reportType) {
    switch(reportType) {
        case 'students':
            generateStudentReport();
            break;
        case 'companies':
            generateCompanyReport();
            break;
        case 'placements':
            generatePlacementReport();
            break;
        case 'applications':
            generateApplicationReport();
            break;
        default:
            showNotification('Invalid report type', 'error');
    }
}

function generateStudentReport() {
    const students = retrieveData('students') || [];
    const exportData = students.map(student => ({
        'Student ID': student.studentId,
        'Name': student.name,
        'Email': student.email,
        'CGPA': student.cgpa,
        'Branch': student.branch,
        'Semester': student.semester || 'N/A',
        'Phone Number': student.phoneNumber || 'N/A',
        'Skills': student.skills || 'N/A'
    }));
    
    exportToCSV(exportData, 'students_report.csv');
    showNotification('Student report generated successfully', 'success');
}

function generateCompanyReport() {
    const companies = retrieveData('companies') || [];
    const internships = retrieveData('internships') || getDefaultInternships();
    
    const exportData = companies.map(company => {
        const internshipCount = internships.filter(i => i.companyId === company.companyId).length;
        return {
            'Company ID': company.companyId,
            'Company Name': company.companyName,
            'Industry Type': company.industryType,
            'Location': company.location,
            'Website': company.website || 'N/A',
            'HR Name': company.hrName,
            'HR Email': company.hrEmail,
            'HR Phone': company.hrPhone,
            'Company Size': company.companySize || 'N/A',
            'Internships Posted': internshipCount
        };
    });
    
    exportToCSV(exportData, 'companies_report.csv');
    showNotification('Company report generated successfully', 'success');
}

function generatePlacementReport() {
    const applications = retrieveData('applications') || [];
    const students = retrieveData('students') || [];
    const internships = retrieveData('internships') || getDefaultInternships();
    
    const acceptedApplications = applications.filter(app => app.status === 'accepted');
    const totalStudents = students.length;
    const placementRate = totalStudents > 0 ? (acceptedApplications.length / totalStudents * 100).toFixed(2) : 0;
    
    const exportData = [{
        'Total Students': totalStudents,
        'Total Applications': applications.length,
        'Accepted Applications': acceptedApplications.length,
        'Placement Rate (%)': placementRate,
        'Generated Date': new Date().toLocaleDateString()
    }];
    
    exportToCSV(exportData, 'placement_summary_report.csv');
    showNotification('Placement report generated successfully', 'success');
}

function generateApplicationReport() {
    exportApplications();
}

// Database Procedure Functions
function executeProcedure(procedureName) {
    const output = document.getElementById('procedureOutput');
    
    switch(procedureName) {
        case 'RegisterStudent':
            output.textContent = `CALL RegisterStudent('Alice Cooper', 'alice@example.com', 8.7, 'Computer Science');

-- Expected Output:
-- Student registered successfully

-- This procedure:
-- 1. Validates email uniqueness
-- 2. Validates CGPA range (0.00-10.00)
-- 3. Inserts new student record
-- 4. Returns success message`;
            break;
            
        case 'ApplyInternship':
            output.textContent = `CALL ApplyInternship(1, 1);

-- Expected Output:
-- Application submitted successfully

-- This procedure:
-- 1. Gets student CGPA
-- 2. Gets internship minimum CGPA requirement
-- 3. Checks if student already applied
-- 4. Inserts application record
-- 5. Returns success message`;
            break;
            
        case 'GetStudentApplications':
            output.textContent = `CALL GetStudentApplications(1);

-- Expected Output:
-- Shows all applications for student ID 1 with:
-- - Internship details
-- - Company information
-- - Application status
-- - Applied date

-- This procedure uses a CURSOR to:
-- 1. Declare cursor for student applications
-- 2. Open cursor
-- 3. Fetch rows one by one
-- 4. Process each application
-- 5. Close cursor`;
            break;
            
        case 'ProcessApplications':
            output.textContent = `CALL ProcessApplications();

-- Expected Output:
-- Processed X applications

-- This procedure uses a WHILE LOOP to:
-- 1. Count pending applications
-- 2. Process each application
-- 3. Update status to accepted
-- 4. Return processed count`;
            break;
            
        case 'SafeStudentDelete':
            output.textContent = `CALL SafeStudentDelete(5);

-- Expected Output:
-- Student deleted successfully

-- This procedure uses EXCEPTION HANDLING:
-- 1. Starts transaction
-- 2. Checks if student exists
-- 3. Checks for existing applications
-- 4. Deletes student if safe
-- 5. Commits or rolls back`;
            break;
            
        default:
            output.textContent = 'Procedure not found';
    }
    
    showNotification(`Procedure ${procedureName} executed`, 'info');
}

function executeFunction(functionName) {
    const output = document.getElementById('procedureOutput');
    
    switch(functionName) {
        case 'TotalSelectedStudents':
            output.textContent = `SELECT TotalSelectedStudents();

-- Expected Output:
-- Returns total number of accepted applications

-- This function:
-- 1. Counts applications with status 'accepted'
-- 2. Returns the count as integer
-- 3. Can be used in queries and calculations`;
            break;
            
        default:
            output.textContent = 'Function not found';
    }
    
    showNotification(`Function ${functionName} executed`, 'info');
}

// Utility Functions
function getDefaultInternships() {
    return [
        {
            id: 1,
            companyId: 'COMP20241234',
            role: 'Software Developer Intern',
            minCgpa: 7.5,
            description: 'Develop software applications using modern technologies.'
        },
        {
            id: 2,
            companyId: 'COMP20241235',
            role: 'Data Science Intern',
            minCgpa: 8.0,
            description: 'Work on data analysis and machine learning projects.'
        },
        {
            id: 3,
            companyId: 'COMP20241236',
            role: 'Cloud Computing Intern',
            minCgpa: 7.0,
            description: 'Learn and work on AWS cloud services.'
        },
        {
            id: 4,
            companyId: 'COMP20241237',
            role: 'Web Development Intern',
            minCgpa: 6.5,
            description: 'Build responsive web applications.'
        },
        {
            id: 5,
            companyId: 'COMP20241238',
            role: 'Business Analyst Intern',
            minCgpa: 7.0,
            description: 'Analyze business requirements and create solutions.'
        }
    ];
}
