// =====================================================
// Student Registration JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeStudentRegistration();
});

function initializeStudentRegistration() {
    const form = document.getElementById('studentRegistrationForm');
    if (form) {
        form.addEventListener('submit', handleStudentRegistration);
    }

    // Add real-time validation
    addRealTimeValidation();
    
    // Initialize file upload validation
    initializeFileUpload();
}

function handleStudentRegistration(event) {
    event.preventDefault();
    
    if (!validateForm('studentRegistrationForm')) {
        return;
    }

    const formData = new FormData(event.target);
    const studentData = {
        name: formData.get('fullName'),
        email: formData.get('email'),
        cgpa: parseFloat(formData.get('cgpa')),
        branch: formData.get('branch'),
        semester: formData.get('semester'),
        phoneNumber: formData.get('phoneNumber'),
        skills: formData.get('skills'),
        studentId: generateStudentId()
    };

    // Simulate API call
    registerStudent(studentData);
}

function generateStudentId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `STU${year}${random}`;
}

function registerStudent(studentData) {
    // Show loading state
    const submitBtn = document.querySelector('#studentRegistrationForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Registering...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Store student data
        const students = retrieveData('students') || [];
        students.push(studentData);
        storeData('students', students);

        // Reset form
        document.getElementById('studentRegistrationForm').reset();
        document.getElementById('studentRegistrationForm').classList.remove('was-validated');

        // Show success modal
        showSuccessModal(studentData.studentId);

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function showSuccessModal(studentId) {
    document.getElementById('studentId').textContent = studentId;
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function addRealTimeValidation() {
    // Email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.setCustomValidity('Please enter a valid email address');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // CGPA validation
    const cgpaInput = document.getElementById('cgpa');
    if (cgpaInput) {
        cgpaInput.addEventListener('input', function() {
            const value = parseFloat(this.value);
            if (value && (value < 0 || value > 10)) {
                this.setCustomValidity('CGPA must be between 0.00 and 10.00');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // Phone number validation
    const phoneInput = document.getElementById('phoneNumber');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            if (this.value && !validatePhone(this.value)) {
                this.setCustomValidity('Please enter a valid 10-digit phone number');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }
}

function initializeFileUpload() {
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
}

// Check if email already exists
function checkEmailExists(email) {
    const students = retrieveData('students') || [];
    return students.some(student => student.email === email);
}

// Enhanced form validation
function validateStudentForm() {
    const form = document.getElementById('studentRegistrationForm');
    const formData = new FormData(form);
    
    // Check required fields
    const requiredFields = ['fullName', 'email', 'cgpa', 'branch'];
    for (const field of requiredFields) {
        if (!formData.get(field)) {
            showNotification(`Please fill in all required fields`, 'error');
            return false;
        }
    }
    
    // Validate email format
    const email = formData.get('email');
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    // Check if email already exists
    if (checkEmailExists(email)) {
        showNotification('This email is already registered', 'error');
        return false;
    }
    
    // Validate CGPA
    const cgpa = parseFloat(formData.get('cgpa'));
    if (!validateCGPA(cgpa)) {
        showNotification('CGPA must be between 0.00 and 10.00', 'error');
        return false;
    }
    
    // Validate phone number if provided
    const phone = formData.get('phoneNumber');
    if (phone && !validatePhone(phone)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return false;
    }
    
    // Check terms acceptance
    if (!formData.get('terms')) {
        showNotification('Please accept the terms and conditions', 'error');
        return false;
    }
    
    return true;
}

// Auto-save draft
function autoSaveDraft() {
    const form = document.getElementById('studentRegistrationForm');
    const formData = new FormData(form);
    
    const draftData = {};
    for (const [key, value] of formData.entries()) {
        if (value) {
            draftData[key] = value;
        }
    }
    
    storeData('studentRegistrationDraft', draftData);
}

// Load draft data
function loadDraft() {
    const draftData = retrieveData('studentRegistrationDraft');
    if (draftData) {
        const form = document.getElementById('studentRegistrationForm');
        Object.keys(draftData).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                if (input.type === 'checkbox') {
                    input.checked = draftData[key] === 'on';
                } else {
                    input.value = draftData[key];
                }
            }
        });
        
        showNotification('Draft loaded', 'info');
    }
}

// Clear draft
function clearDraft() {
    clearStorage('studentRegistrationDraft');
}

// Initialize auto-save
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentRegistrationForm');
    if (form) {
        // Load draft on page load
        loadDraft();
        
        // Auto-save every 30 seconds
        setInterval(autoSaveDraft, 30000);
        
        // Save on input change
        form.addEventListener('input', debounce(autoSaveDraft, 1000));
        
        // Clear draft on successful submission
        form.addEventListener('submit', clearDraft);
    }
});

// Add password strength indicator if needed
function addPasswordStrengthIndicator() {
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            updatePasswordStrengthIndicator(strength);
        });
    }
}

function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    
    return strength;
}

function updatePasswordStrengthIndicator(strength) {
    const indicator = document.getElementById('passwordStrength');
    if (indicator) {
        const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['danger', 'warning', 'info', 'success', 'success'];
        
        indicator.textContent = levels[strength - 1] || '';
        indicator.className = `form-text text-${colors[strength - 1] || 'muted'}`;
    }
}

// Add form progress indicator
function updateFormProgress() {
    const form = document.getElementById('studentRegistrationForm');
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    const filledInputs = Array.from(inputs).filter(input => input.value.trim() !== '');
    const progress = (filledInputs.length / inputs.length) * 100;
    
    const progressBar = document.getElementById('formProgress');
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
        progressBar.setAttribute('aria-valuenow', progress);
    }
}

// Initialize progress tracking
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentRegistrationForm');
    if (form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', updateFormProgress);
            input.addEventListener('change', updateFormProgress);
        });
        
        // Initialize progress
        updateFormProgress();
    }
});
