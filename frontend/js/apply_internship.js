// =====================================================
// Apply Internship JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeApplyInternship();
});

function initializeApplyInternship() {
    const loginForm = document.getElementById('studentLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleStudentLogin);
    }

    const applicationForm = document.getElementById('applicationForm');
    if (applicationForm) {
        applicationForm.addEventListener('submit', handleApplicationSubmit);
    }

    // Initialize filters
    initializeFilters();
    
    // Load internships
    loadInternships();
}

function handleStudentLogin(event) {
    event.preventDefault();
    
    if (!validateForm('studentLoginForm')) {
        return;
    }

    const formData = new FormData(event.target);
    const email = formData.get('studentEmail');
    const studentId = formData.get('studentId');

    // Simulate authentication
    authenticateStudent(email, studentId);
}

function authenticateStudent(email, studentId) {
    // Show loading state
    const submitBtn = document.querySelector('#studentLoginForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Authenticating...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        const students = retrieveData('students') || [];
        const student = students.find(s => s.email === email && s.studentId === studentId);

        if (student) {
            // Store current student
            currentUser = student;
            currentStudentId = student.studentId;
            storeData('currentUser', student);

            // Show internships section
            showInternshipsSection(student);
            
            showNotification('Login successful!', 'success');
        } else {
            showNotification('Invalid email or student ID. Please try again.', 'error');
        }

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

function showInternshipsSection(student) {
    // Hide login section
    document.querySelector('.py-5').style.display = 'none';
    
    // Show internships section
    const internshipsSection = document.getElementById('internshipsSection');
    internshipsSection.style.display = 'block';
    
    // Update student info
    document.getElementById('studentInfo').textContent = `${student.name} (${student.studentId})`;
    
    // Filter internships based on student's CGPA
    filterInternshipsByCGPA(student.cgpa);
}

function filterInternshipsByCGPA(studentCGPA) {
    const internshipCards = document.querySelectorAll('#internshipCards .col-lg-6');
    
    internshipCards.forEach(card => {
        const minCgpaText = card.querySelector('.badge-success').textContent;
        const minCgpa = parseFloat(minCgpaText.replace('Min CGPA: ', ''));
        
        if (studentCGPA >= minCgpa) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function initializeFilters() {
    const filterBtn = document.querySelector('button[onclick="filterInternships()"]');
    if (filterBtn) {
        filterBtn.addEventListener('click', applyFilters);
    }
}

function applyFilters() {
    const companyFilter = document.getElementById('companyFilter').value;
    const typeFilter = document.getElementById('typeFilter').value;
    const cgpaFilter = document.getElementById('cgpaFilter').value;

    const internshipCards = document.querySelectorAll('#internshipCards .col-lg-6');
    
    internshipCards.forEach(card => {
        let showCard = true;
        
        // Filter by company
        if (companyFilter) {
            const companyName = card.querySelector('.badge-dark').textContent;
            if (companyName !== getCompanyNameById(companyFilter)) {
                showCard = false;
            }
        }
        
        // Filter by type
        if (typeFilter && showCard) {
            const typeText = card.querySelector('.badge-info').textContent;
            if (!typeText.includes(typeFilter)) {
                showCard = false;
            }
        }
        
        // Filter by CGPA
        if (cgpaFilter && showCard) {
            const minCgpaText = card.querySelector('.badge-success').textContent;
            const minCgpa = parseFloat(minCgpaText.replace('Min CGPA: ', ''));
            if (minCgpa < parseFloat(cgpaFilter)) {
                showCard = false;
            }
        }
        
        card.style.display = showCard ? 'block' : 'none';
    });
    
    showNotification('Filters applied', 'info');
}

function getCompanyNameById(companyId) {
    const companies = {
        '1': 'Microsoft',
        '2': 'Google',
        '3': 'Amazon',
        '4': 'TCS',
        '5': 'Infosys'
    };
    return companies[companyId] || '';
}

function loadInternships() {
    // Load internships from storage or use default data
    const internships = retrieveData('internships') || getDefaultInternships();
    
    // Update internship cards with real data
    updateInternshipCards(internships);
}

function getDefaultInternships() {
    return [
        {
            id: 1,
            company: 'Microsoft',
            role: 'Software Developer Intern',
            type: 'Full-time',
            minCgpa: 7.5,
            duration: '3 months',
            description: 'Develop software applications using modern technologies.',
            skills: 'Java, Python, Web Development',
            stipend: 15000,
            location: 'Redmond, USA',
            deadline: '2024-03-15'
        },
        {
            id: 2,
            company: 'Google',
            role: 'Data Science Intern',
            type: 'Full-time',
            minCgpa: 8.0,
            duration: '6 months',
            description: 'Work on data analysis and machine learning projects.',
            skills: 'Python, Machine Learning, Statistics',
            stipend: 20000,
            location: 'Mountain View, USA',
            deadline: '2024-03-20'
        },
        {
            id: 3,
            company: 'Amazon',
            role: 'Cloud Computing Intern',
            type: 'Remote',
            minCgpa: 7.0,
            duration: '3 months',
            description: 'Learn and work on AWS cloud services.',
            skills: 'AWS, Cloud Computing, Networking',
            stipend: 18000,
            location: 'Remote',
            deadline: '2024-03-25'
        },
        {
            id: 4,
            company: 'TCS',
            role: 'Web Development Intern',
            type: 'Hybrid',
            minCgpa: 6.5,
            duration: '2 months',
            description: 'Build responsive web applications.',
            skills: 'HTML, CSS, JavaScript, React',
            stipend: 12000,
            location: 'Mumbai, India',
            deadline: '2024-03-10'
        },
        {
            id: 5,
            company: 'Infosys',
            role: 'Business Analyst Intern',
            type: 'Full-time',
            minCgpa: 7.0,
            duration: '3 months',
            description: 'Analyze business requirements and create solutions.',
            skills: 'Business Analysis, Communication, Excel',
            stipend: 10000,
            location: 'Bangalore, India',
            deadline: '2024-03-18'
        }
    ];
}

function updateInternshipCards(internships) {
    // This function would update the internship cards with real data
    // For now, we'll use the static HTML content
}

function applyForInternship(internshipId, role) {
    if (!currentUser) {
        showNotification('Please login first', 'error');
        return;
    }

    // Check if already applied
    const applications = retrieveData('applications') || [];
    const alreadyApplied = applications.some(app => 
        app.studentId === currentStudentId && app.internshipId === internshipId
    );

    if (alreadyApplied) {
        showNotification('You have already applied for this internship', 'warning');
        return;
    }

    // Show application modal
    showApplicationModal(internshipId, role);
}

function showApplicationModal(internshipId, role) {
    document.getElementById('modalInternshipRole').value = role;
    document.getElementById('modalInternshipRole').dataset.internshipId = internshipId;
    
    const modal = new bootstrap.Modal(document.getElementById('applicationModal'));
    modal.show();
}

function handleApplicationSubmit(event) {
    event.preventDefault();
    
    if (!validateForm('applicationForm')) {
        return;
    }

    const formData = new FormData(event.target);
    const internshipId = document.getElementById('modalInternshipRole').dataset.internshipId;
    
    const applicationData = {
        applicationId: generateApplicationId(),
        studentId: currentStudentId,
        internshipId: parseInt(internshipId),
        coverLetter: formData.get('coverLetter'),
        resume: formData.get('resume').name,
        availability: formData.get('availability'),
        status: 'pending',
        appliedAt: new Date().toISOString()
    };

    // Submit application
    submitApplication(applicationData);
}

function generateApplicationId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `APP${year}${random}`;
}

function submitApplication(applicationData) {
    // Show loading state
    const submitBtn = document.querySelector('#applicationModal button[onclick="submitApplication()"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Submitting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Store application
        const applications = retrieveData('applications') || [];
        applications.push(applicationData);
        storeData('applications', applications);

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('applicationModal'));
        modal.hide();

        // Reset form
        document.getElementById('applicationForm').reset();
        document.getElementById('applicationForm').classList.remove('was-validated');

        // Show success modal
        showSuccessModal(applicationData.applicationId);

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function showSuccessModal(applicationId) {
    document.getElementById('applicationId').textContent = applicationId;
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function logout() {
    currentUser = null;
    currentStudentId = null;
    clearStorage('currentUser');
    
    // Show login section
    document.querySelector('.py-5').style.display = 'block';
    
    // Hide internships section
    document.getElementById('internshipsSection').style.display = 'none';
    
    // Reset login form
    document.getElementById('studentLoginForm').reset();
    document.getElementById('studentLoginForm').classList.remove('was-validated');
    
    showNotification('Logged out successfully', 'info');
}

function viewApplications() {
    // Redirect to applications page or show applications modal
    const applications = retrieveData('applications') || [];
    const studentApplications = applications.filter(app => app.studentId === currentStudentId);
    
    if (studentApplications.length === 0) {
        showNotification('No applications found', 'info');
        return;
    }
    
    // Show applications in a modal or redirect
    showApplicationsModal(studentApplications);
}

function showApplicationsModal(applications) {
    const modalHtml = `
        <div class="modal fade" id="applicationsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-file-alt me-2"></i>
                            My Applications
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="table-responsive">
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>Application ID</th>
                                        <th>Internship</th>
                                        <th>Status</th>
                                        <th>Applied Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${applications.map(app => `
                                        <tr>
                                            <td>${app.applicationId}</td>
                                            <td>${getInternshipName(app.internshipId)}</td>
                                            <td>${getStatusBadge(app.status)}</td>
                                            <td>${formatDate(app.appliedAt)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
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
    const existingModal = document.getElementById('applicationsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('applicationsModal'));
    modal.show();
}

function getInternshipName(internshipId) {
    const internships = getDefaultInternships();
    const internship = internships.find(i => i.id === internshipId);
    return internship ? `${internship.company} - ${internship.role}` : 'Unknown';
}

function getStatusBadge(status) {
    const badges = {
        'pending': '<span class="badge bg-warning">Pending</span>',
        'accepted': '<span class="badge bg-success">Accepted</span>',
        'rejected': '<span class="badge bg-danger">Rejected</span>'
    };
    return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
}

// Check for existing user on page load
document.addEventListener('DOMContentLoaded', function() {
    const storedUser = retrieveData('currentUser');
    if (storedUser) {
        currentUser = storedUser;
        currentStudentId = storedUser.studentId;
        
        // Auto-login if user is stored
        showInternshipsSection(storedUser);
        showNotification('Welcome back!', 'info');
    }
});

// File upload validation
document.addEventListener('DOMContentLoaded', function() {
    const resumeInput = document.getElementById('resume');
    if (resumeInput) {
        resumeInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const maxSize = 2 * 1024 * 1024; // 2MB
                const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
                
                if (file.size > maxSize) {
                    showNotification('File size must be less than 2MB', 'error');
                    this.value = '';
                    return;
                }
                
                if (!allowedTypes.includes(file.type)) {
                    showNotification('Only PDF, DOC, and DOCX files are allowed', 'error');
                    this.value = '';
                    return;
                }
                
                // Show file info
                const fileInfo = document.createElement('div');
                fileInfo.className = 'mt-2 text-success';
                fileInfo.innerHTML = `<i class="fas fa-check-circle me-2"></i>File selected: ${file.name} (${formatFileSize(file.size)})`;
                
                // Remove previous file info if exists
                const existingInfo = this.parentNode.querySelector('.text-success');
                if (existingInfo) {
                    existingInfo.remove();
                }
                
                this.parentNode.appendChild(fileInfo);
            }
        });
    }
});

// Auto-refresh applications
setInterval(() => {
    if (currentUser) {
        // Check for application status updates
        const applications = retrieveData('applications') || [];
        const studentApplications = applications.filter(app => app.studentId === currentStudentId);
        
        // Check if any application status has changed
        studentApplications.forEach(app => {
            if (app.status === 'accepted') {
                showNotification(`Congratulations! Your application for ${getInternshipName(app.internshipId)} has been accepted!`, 'success');
            }
        });
    }
}, 30000); // Check every 30 seconds
