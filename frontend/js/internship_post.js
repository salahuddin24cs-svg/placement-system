// =====================================================
// Internship Post JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeInternshipPost();
});

function initializeInternshipPost() {
    const form = document.getElementById('internshipPostingForm');
    if (form) {
        form.addEventListener('submit', handleInternshipPosting);
    }

    // Add real-time validation
    addRealTimeValidation();
    
    // Add dynamic form features
    addDynamicFormFeatures();
    
    // Initialize company selection
    initializeCompanySelection();
}

function handleInternshipPosting(event) {
    event.preventDefault();
    
    if (!validateForm('internshipPostingForm')) {
        return;
    }

    const formData = new FormData(event.target);
    const internshipData = {
        internshipId: generateInternshipId(),
        companyId: formData.get('companyId'),
        department: formData.get('department'),
        role: formData.get('role'),
        internshipType: formData.get('internshipType'),
        duration: formData.get('duration'),
        minCgpa: parseFloat(formData.get('minCgpa')),
        positions: parseInt(formData.get('positions')),
        stipend: formData.get('stipend') ? parseInt(formData.get('stipend')) : 0,
        description: formData.get('description'),
        requiredSkills: formData.get('requiredSkills'),
        preferredSkills: formData.get('preferredSkills'),
        eligibleBranches: getSelectedBranches(),
        applicationDeadline: formData.get('applicationDeadline'),
        location: formData.get('location'),
        contactPerson: formData.get('contactPerson'),
        contactEmail: formData.get('contactEmail'),
        contactPhone: formData.get('contactPhone'),
        benefits: formData.get('benefits'),
        foundedYear: formData.get('foundedYear'),
        postedAt: new Date().toISOString()
    };

    // Simulate API call
    postInternship(internshipData);
}

function generateInternshipId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `INT${year}${random}`;
}

function getSelectedBranches() {
    const checkboxes = document.querySelectorAll('input[name="eligibleBranches"]:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

function postInternship(internshipData) {
    // Show loading state
    const submitBtn = document.querySelector('#internshipPostingForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Posting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Store internship data
        const internships = retrieveData('internships') || [];
        internships.push(internshipData);
        storeData('internships', internships);

        // Reset form
        document.getElementById('internshipPostingForm').reset();
        document.getElementById('internshipPostingForm').classList.remove('was-validated');

        // Show success modal
        showSuccessModal(internshipData.internshipId);

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function showSuccessModal(internshipId) {
    document.getElementById('internshipId').textContent = internshipId;
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function addRealTimeValidation() {
    // CGPA validation
    const cgpaInput = document.getElementById('minCgpa');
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

    // Positions validation
    const positionsInput = document.getElementById('positions');
    if (positionsInput) {
        positionsInput.addEventListener('input', function() {
            const value = parseInt(this.value);
            if (value && value < 1) {
                this.setCustomValidity('Number of positions must be at least 1');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // Stipend validation
    const stipendInput = document.getElementById('stipend');
    if (stipendInput) {
        stipendInput.addEventListener('input', function() {
            const value = parseInt(this.value);
            if (value && value < 0) {
                this.setCustomValidity('Stipend must be a positive number');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // Application deadline validation
    const deadlineInput = document.getElementById('applicationDeadline');
    if (deadlineInput) {
        deadlineInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate <= today) {
                this.setCustomValidity('Application deadline must be in the future');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // Phone number validation
    const phoneInput = document.getElementById('contactPhone');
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

    // Email validation
    const emailInput = document.getElementById('contactEmail');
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
}

function addDynamicFormFeatures() {
    // Auto-format phone number
    const phoneInput = document.getElementById('contactPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            this.value = this.value.replace(/\D/g, '').slice(0, 10);
        });
    }

    // Dynamic stipend calculation based on type
    const typeInput = document.getElementById('internshipType');
    const stipendInput = document.getElementById('stipend');
    
    if (typeInput && stipendInput) {
        typeInput.addEventListener('change', function() {
            const suggestedStipends = {
                'Full-time': 15000,
                'Part-time': 8000,
                'Remote': 12000,
                'Hybrid': 10000
            };
            
            const suggestedStipend = suggestedStipends[this.value] || 0;
            if (suggestedStipend > 0 && !stipendInput.value) {
                stipendInput.value = suggestedStipend;
                stipendInput.placeholder = `Suggested: ₹${suggestedStipend.toLocaleString('en-IN')}/month`;
            }
        });
    }

    // Skills suggestions
    const requiredSkillsInput = document.getElementById('requiredSkills');
    if (requiredSkillsInput) {
        requiredSkillsInput.addEventListener('focus', function() {
            showSkillsSuggestions('required');
        });
    }

    const preferredSkillsInput = document.getElementById('preferredSkills');
    if (preferredSkillsInput) {
        preferredSkillsInput.addEventListener('focus', function() {
            showSkillsSuggestions('preferred');
        });
    }

    // Benefits suggestions
    const benefitsInput = document.getElementById('benefits');
    if (benefitsInput) {
        benefitsInput.addEventListener('focus', function() {
            showBenefitsSuggestions();
        });
    }
}

function initializeCompanySelection() {
    const companySelect = document.getElementById('companyId');
    if (companySelect) {
        // Load companies from storage
        const companies = retrieveData('companies') || [];
        
        if (companies.length > 0) {
            // Clear existing options except the first one
            while (companySelect.children.length > 1) {
                companySelect.removeChild(companySelect.lastChild);
            }
            
            // Add company options
            companies.forEach(company => {
                const option = document.createElement('option');
                option.value = company.companyId;
                option.textContent = company.companyName;
                companySelect.appendChild(option);
            });
        }
        
        // Auto-fill contact info when company is selected
        companySelect.addEventListener('change', function() {
            const selectedCompanyId = this.value;
            if (selectedCompanyId) {
                fillCompanyContactInfo(selectedCompanyId);
            }
        });
    }
}

function fillCompanyContactInfo(companyId) {
    const companies = retrieveData('companies') || [];
    const company = companies.find(c => c.companyId === companyId);
    
    if (company) {
        document.getElementById('contactPerson').value = company.hrName || '';
        document.getElementById('contactEmail').value = company.hrEmail || '';
        document.getElementById('contactPhone').value = company.hrPhone || '';
    }
}

function showSkillsSuggestions(type) {
    const skills = {
        'required': [
            'Java', 'Python', 'JavaScript', 'C++', 'C#', 'PHP', 'Ruby',
            'HTML', 'CSS', 'React', 'Angular', 'Vue.js', 'Node.js',
            'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Oracle',
            'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes',
            'Machine Learning', 'Data Science', 'AI', 'Deep Learning',
            'Mobile Development', 'iOS', 'Android', 'React Native',
            'DevOps', 'CI/CD', 'Git', 'Linux', 'Networking'
        ],
        'preferred': [
            'Agile', 'Scrum', 'Project Management', 'Leadership',
            'Communication', 'Teamwork', 'Problem Solving', 'Creativity',
            'Time Management', 'Analytical Thinking', 'Research',
            'Public Speaking', 'Writing', 'Presentation Skills',
            'Foreign Languages', 'Business Analysis', 'Product Management'
        ]
    };

    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'mt-2';
    suggestionsContainer.innerHTML = `
        <small class="text-muted">Common ${type} skills:</small>
        <div class="d-flex flex-wrap gap-1 mt-1">
            ${skills[type].map(skill => `
                <span class="badge bg-light text-dark" style="cursor: pointer;" onclick="addSkill('${skill}', '${type}')">
                    ${skill}
                </span>
            `).join('')}
        </div>
    `;

    // Remove existing suggestions
    const existingSuggestions = document.getElementById(`${type}SkillsSuggestions`);
    if (existingSuggestions) {
        existingSuggestions.remove();
    }

    suggestionsContainer.id = `${type}SkillsSuggestions`;
    const input = document.getElementById(`${type}Skills`);
    if (input) {
        input.parentNode.appendChild(suggestionsContainer);
    }
}

function addSkill(skill, type) {
    const input = document.getElementById(`${type}Skills`);
    if (input) {
        if (input.value) {
            input.value += ', ' + skill;
        } else {
            input.value = skill;
        }
        
        // Remove suggestions after selection
        const suggestions = document.getElementById(`${type}SkillsSuggestions`);
        if (suggestions) {
            suggestions.remove();
        }
    }
}

function showBenefitsSuggestions() {
    const benefits = [
        'Certificate of completion',
        'Letter of recommendation',
        'Flexible working hours',
        'Free meals and snacks',
        'Transport allowance',
        'Training and development programs',
        'Potential full-time opportunity',
        'Health insurance',
        'Gym membership',
        'Remote work options',
        'Performance bonus',
        'Employee discounts',
        'Mentorship program',
        'Career counseling',
        'Networking opportunities'
    ];

    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'mt-2';
    suggestionsContainer.innerHTML = `
        <small class="text-muted">Common benefits:</small>
        <div class="d-flex flex-wrap gap-1 mt-1">
            ${benefits.map(benefit => `
                <span class="badge bg-light text-dark" style="cursor: pointer;" onclick="addBenefit('${benefit}')">
                    ${benefit}
                </span>
            `).join('')}
        </div>
    `;

    // Remove existing suggestions
    const existingSuggestions = document.getElementById('benefitsSuggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }

    suggestionsContainer.id = 'benefitsSuggestions';
    document.getElementById('benefits').parentNode.appendChild(suggestionsContainer);
}

function addBenefit(benefit) {
    const benefitsInput = document.getElementById('benefits');
    if (benefitsInput) {
        if (benefitsInput.value) {
            benefitsInput.value += ', ' + benefit;
        } else {
            benefitsInput.value = benefit;
        }
        
        // Remove suggestions after selection
        const suggestions = document.getElementById('benefitsSuggestions');
        if (suggestions) {
            suggestions.remove();
        }
    }
}

// Enhanced form validation
function validateInternshipForm() {
    const form = document.getElementById('internshipPostingForm');
    const formData = new FormData(form);
    
    // Check required fields
    const requiredFields = ['companyId', 'department', 'role', 'internshipType', 'duration', 'minCgpa', 'positions', 'description', 'requiredSkills', 'applicationDeadline'];
    for (const field of requiredFields) {
        if (!formData.get(field)) {
            showNotification(`Please fill in all required fields`, 'error');
            return false;
        }
    }
    
    // Validate CGPA
    const cgpa = parseFloat(formData.get('minCgpa'));
    if (!validateCGPA(cgpa)) {
        showNotification('CGPA must be between 0.00 and 10.00', 'error');
        return false;
    }
    
    // Validate positions
    const positions = parseInt(formData.get('positions'));
    if (positions < 1) {
        showNotification('Number of positions must be at least 1', 'error');
        return false;
    }
    
    // Validate stipend if provided
    const stipend = formData.get('stipend');
    if (stipend && parseInt(stipend) < 0) {
        showNotification('Stipend must be a positive number', 'error');
        return false;
    }
    
    // Validate application deadline
    const deadline = formData.get('applicationDeadline');
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (deadlineDate <= today) {
        showNotification('Application deadline must be in the future', 'error');
        return false;
    }
    
    // Validate phone number if provided
    const phone = formData.get('contactPhone');
    if (phone && !validatePhone(phone)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return false;
    }
    
    // Validate email if provided
    const email = formData.get('contactEmail');
    if (email && !validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    // Check if at least one branch is selected
    const eligibleBranches = getSelectedBranches();
    if (eligibleBranches.length === 0) {
        showNotification('Please select at least one eligible branch', 'error');
        return false;
    }
    
    // Check terms acceptance
    if (!formData.get('terms')) {
        showNotification('Please confirm the accuracy of information', 'error');
        return false;
    }
    
    return true;
}

// Auto-save draft
function autoSaveDraft() {
    const form = document.getElementById('internshipPostingForm');
    const formData = new FormData(form);
    
    const draftData = {};
    for (const [key, value] of formData.entries()) {
        if (value) {
            draftData[key] = value;
        }
    }
    
    // Handle checkboxes separately
    draftData.eligibleBranches = getSelectedBranches();
    
    storeData('internshipPostingDraft', draftData);
}

// Load draft data
function loadDraft() {
    const draftData = retrieveData('internshipPostingDraft');
    if (draftData) {
        const form = document.getElementById('internshipPostingForm');
        Object.keys(draftData).forEach(key => {
            if (key === 'eligibleBranches') {
                // Handle checkboxes
                draftData[key].forEach(branch => {
                    const checkbox = form.querySelector(`input[name="eligibleBranches"][value="${branch}"]`);
                    if (checkbox) {
                        checkbox.checked = true;
                    }
                });
            } else {
                const input = form.querySelector(`[name="${key}"]`);
                if (input) {
                    if (input.type === 'checkbox') {
                        input.checked = draftData[key] === 'on';
                    } else {
                        input.value = draftData[key];
                    }
                }
            }
        });
        
        showNotification('Draft loaded', 'info');
    }
}

// Clear draft
function clearDraft() {
    clearStorage('internshipPostingDraft');
}

// Initialize auto-save
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('internshipPostingForm');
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

// Add form progress indicator
function updateFormProgress() {
    const form = document.getElementById('internshipPostingForm');
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    const filledInputs = Array.from(inputs).filter(input => {
        if (input.type === 'checkbox') {
            return input.checked;
        }
        return input.value.trim() !== '';
    });
    const progress = (filledInputs.length / inputs.length) * 100;
    
    const progressBar = document.getElementById('formProgress');
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
        progressBar.setAttribute('aria-valuenow', progress);
    }
}

// Initialize progress tracking
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('internshipPostingForm');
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

// Character counter for textareas
document.addEventListener('DOMContentLoaded', function() {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        const maxLength = 1000;
        const counter = document.createElement('div');
        counter.className = 'form-text text-muted';
        counter.textContent = `0/${maxLength} characters`;
        
        textarea.parentNode.appendChild(counter);
        
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            counter.textContent = `${length}/${maxLength} characters`;
            
            if (length > maxLength) {
                counter.classList.add('text-danger');
                this.value = this.value.substring(0, maxLength);
            } else {
                counter.classList.remove('text-danger');
            }
        });
    });
});
