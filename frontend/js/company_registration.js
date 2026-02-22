// =====================================================
// Company Registration JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeCompanyRegistration();
});

function initializeCompanyRegistration() {
    const form = document.getElementById('companyRegistrationForm');
    if (form) {
        form.addEventListener('submit', handleCompanyRegistration);
    }

    // Add real-time validation
    addRealTimeValidation();
    
    // Initialize file upload validation
    initializeFileUpload();
    
    // Add dynamic form features
    addDynamicFormFeatures();
}

function handleCompanyRegistration(event) {
    event.preventDefault();
    
    if (!validateForm('companyRegistrationForm')) {
        return;
    }

    const formData = new FormData(event.target);
    const companyData = {
        companyName: formData.get('companyName'),
        industryType: formData.get('industryType'),
        location: formData.get('location'),
        website: formData.get('website'),
        hrName: formData.get('hrName'),
        hrEmail: formData.get('hrEmail'),
        hrPhone: formData.get('hrPhone'),
        companySize: formData.get('companySize'),
        description: formData.get('description'),
        benefits: formData.get('benefits'),
        foundedYear: formData.get('foundedYear'),
        companyId: generateCompanyId()
    };

    // Simulate API call
    registerCompany(companyData);
}

function generateCompanyId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `COMP${year}${random}`;
}

function registerCompany(companyData) {
    // Show loading state
    const submitBtn = document.querySelector('#companyRegistrationForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Registering...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Store company data
        const companies = retrieveData('companies') || [];
        companies.push(companyData);
        storeData('companies', companies);

        // Reset form
        document.getElementById('companyRegistrationForm').reset();
        document.getElementById('companyRegistrationForm').classList.remove('was-validated');

        // Show success modal
        showSuccessModal(companyData.companyId);

        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function showSuccessModal(companyId) {
    document.getElementById('companyId').textContent = companyId;
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function addRealTimeValidation() {
    // Email validation
    const emailInput = document.getElementById('hrEmail');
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

    // Phone number validation
    const phoneInput = document.getElementById('hrPhone');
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

    // Website URL validation
    const websiteInput = document.getElementById('website');
    if (websiteInput) {
        websiteInput.addEventListener('blur', function() {
            if (this.value && !isValidUrl(this.value)) {
                this.setCustomValidity('Please enter a valid website URL');
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }

    // Founded year validation
    const foundedYearInput = document.getElementById('foundedYear');
    if (foundedYearInput) {
        foundedYearInput.addEventListener('input', function() {
            const year = parseInt(this.value);
            const currentYear = new Date().getFullYear();
            if (year && (year < 1900 || year > currentYear)) {
                this.setCustomValidity(`Year must be between 1900 and ${currentYear}`);
                this.reportValidity();
            } else {
                this.setCustomValidity('');
            }
        });
    }
}

function initializeFileUpload() {
    const logoInput = document.getElementById('logo');
    if (logoInput) {
        logoInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const maxSize = 1024 * 1024; // 1MB
                const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
                
                if (file.size > maxSize) {
                    showNotification('File size must be less than 1MB', 'error');
                    this.value = '';
                    return;
                }
                
                if (!allowedTypes.includes(file.type)) {
                    showNotification('Only JPG, JPEG, PNG, and GIF files are allowed', 'error');
                    this.value = '';
                    return;
                }
                
                // Show file preview
                showImagePreview(file);
            }
        });
    }
}

function showImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewContainer = document.createElement('div');
        previewContainer.className = 'mt-3 text-center';
        previewContainer.innerHTML = `
            <img src="${e.target.result}" alt="Company Logo" class="img-thumbnail" style="max-width: 200px; max-height: 200px;">
            <div class="mt-2">
                <small class="text-success">
                    <i class="fas fa-check-circle me-1"></i>
                    ${file.name} (${formatFileSize(file.size)})
                </small>
            </div>
        `;
        
        // Remove previous preview if exists
        const existingPreview = document.getElementById('logoPreview');
        if (existingPreview) {
            existingPreview.remove();
        }
        
        previewContainer.id = 'logoPreview';
        document.getElementById('logo').parentNode.appendChild(previewContainer);
    };
    reader.readAsDataURL(file);
}

function addDynamicFormFeatures() {
    // Auto-format phone number
    const phoneInput = document.getElementById('hrPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            // Remove non-digit characters
            this.value = this.value.replace(/\D/g, '').slice(0, 10);
        });
    }

    // Auto-format website URL
    const websiteInput = document.getElementById('website');
    if (websiteInput) {
        websiteInput.addEventListener('blur', function() {
            if (this.value && !this.value.startsWith('http')) {
                this.value = 'https://' + this.value;
            }
        });
    }

    // Dynamic benefits suggestions
    const benefitsInput = document.getElementById('benefits');
    if (benefitsInput) {
        benefitsInput.addEventListener('focus', function() {
            showBenefitsSuggestions();
        });
    }
}

function showBenefitsSuggestions() {
    const suggestions = [
        'Certificate of completion',
        'Letter of recommendation',
        'Flexible working hours',
        'Free meals and snacks',
        'Transport allowance',
        'Training and development programs',
        'Potential full-time opportunity',
        'Health insurance',
        'Gym membership',
        'Remote work options'
    ];

    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'mt-2';
    suggestionsContainer.innerHTML = `
        <small class="text-muted">Common benefits:</small>
        <div class="d-flex flex-wrap gap-1 mt-1">
            ${suggestions.map(suggestion => `
                <span class="badge bg-light text-dark" style="cursor: pointer;" onclick="addBenefit('${suggestion}')">
                    ${suggestion}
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

// Check if company name already exists
function checkCompanyExists(companyName) {
    const companies = retrieveData('companies') || [];
    return companies.some(company => company.companyName.toLowerCase() === companyName.toLowerCase());
}

// Enhanced form validation
function validateCompanyForm() {
    const form = document.getElementById('companyRegistrationForm');
    const formData = new FormData(form);
    
    // Check required fields
    const requiredFields = ['companyName', 'industryType', 'location', 'hrName', 'hrEmail', 'hrPhone'];
    for (const field of requiredFields) {
        if (!formData.get(field)) {
            showNotification(`Please fill in all required fields`, 'error');
            return false;
        }
    }
    
    // Validate email format
    const email = formData.get('hrEmail');
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    // Check if company already exists
    const companyName = formData.get('companyName');
    if (checkCompanyExists(companyName)) {
        showNotification('This company is already registered', 'error');
        return false;
    }
    
    // Validate phone number
    const phone = formData.get('hrPhone');
    if (!validatePhone(phone)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return false;
    }
    
    // Validate website URL if provided
    const website = formData.get('website');
    if (website && !isValidUrl(website)) {
        showNotification('Please enter a valid website URL', 'error');
        return false;
    }
    
    // Validate founded year if provided
    const foundedYear = formData.get('foundedYear');
    if (foundedYear) {
        const year = parseInt(foundedYear);
        const currentYear = new Date().getFullYear();
        if (year < 1900 || year > currentYear) {
            showNotification(`Founded year must be between 1900 and ${currentYear}`, 'error');
            return false;
        }
    }
    
    // Check terms acceptance
    if (!formData.get('terms')) {
        showNotification('Please accept the terms and conditions', 'error');
        return false;
    }
    
    return true;
}

// URL validation helper
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Auto-save draft
function autoSaveDraft() {
    const form = document.getElementById('companyRegistrationForm');
    const formData = new FormData(form);
    
    const draftData = {};
    for (const [key, value] of formData.entries()) {
        if (value) {
            draftData[key] = value;
        }
    }
    
    storeData('companyRegistrationDraft', draftData);
}

// Load draft data
function loadDraft() {
    const draftData = retrieveData('companyRegistrationDraft');
    if (draftData) {
        const form = document.getElementById('companyRegistrationForm');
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
    clearStorage('companyRegistrationDraft');
}

// Initialize auto-save
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('companyRegistrationForm');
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
    const form = document.getElementById('companyRegistrationForm');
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
    const form = document.getElementById('companyRegistrationForm');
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

// Company name validation with API (simulated)
function validateCompanyName(companyName) {
    // Simulate API call to check company name
    return new Promise((resolve) => {
        setTimeout(() => {
            const companies = retrieveData('companies') || [];
            const exists = companies.some(company => 
                company.companyName.toLowerCase() === companyName.toLowerCase()
            );
            resolve(!exists);
        }, 500);
    });
}

// Real-time company name validation
document.addEventListener('DOMContentLoaded', function() {
    const companyNameInput = document.getElementById('companyName');
    if (companyNameInput) {
        companyNameInput.addEventListener('blur', async function() {
            if (this.value.trim()) {
                const isValid = await validateCompanyName(this.value.trim());
                if (!isValid) {
                    this.setCustomValidity('This company name is already registered');
                    this.reportValidity();
                } else {
                    this.setCustomValidity('');
                }
            }
        });
    }
});
