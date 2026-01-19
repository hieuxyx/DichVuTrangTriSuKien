// ===== LOGIN STATUS & ROLE CHECK =====
function checkLoginStatus() {
    return localStorage.getItem('userLoggedIn') === 'true';
}

function getUserRole() {
    return localStorage.getItem('userRole') || 'user';
}

function getUserEmail() {
    return localStorage.getItem('userEmail') || '';
}

function getUserName() {
    return localStorage.getItem('userName') || 'Người dùng';
}

function getUserPhone() {
    return localStorage.getItem('userPhone') || '';
}

// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded - Starting initialization');
    
    // Initialize all components
    initMobileMenu();
    initFilterButtons();
    initTestimonialSlider();
    initDashboardTabs();
    initAdminTabs();
    initFormValidation();
    initBookingForm();
    
    // Header scroll effect
    window.addEventListener('scroll', handleHeaderScroll);
    
    // Cập nhật header nếu đã đăng nhập
    updateHeaderUserInfo();
    
    // Initialize based on current page
    const currentPage = window.location.pathname.split('/').pop();
    console.log('Current page:', currentPage);
    
    if (currentPage === 'portfolio.html') {
        initPortfolioFilter();
    }
    
    if (currentPage === 'dashboard.html') {
        // Chỉ dashboard mới yêu cầu đăng nhập
        if (!checkLoginStatus()) {
            console.log('Not logged in, redirecting to login for dashboard');
            window.location.href = 'login.html?redirect=dashboard.html';
            return;
        }
        initDashboard();
    }
    
    if (currentPage === 'admin.html') {
        // Admin không cần đăng nhập - không kiểm tra gì
        console.log('Admin page - no login required');
    }
    
    if (currentPage === 'booking.html') {
        // Booking page: chỉ kiểm tra khi submit form, không chặn truy cập
        console.log('Booking page - access allowed without login');
    }
    
    // Close menu when clicking on a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            const navLinks = document.querySelector('.nav-links');
            const menuToggle = document.querySelector('.menu-toggle');
            if (navLinks && menuToggle) {
                navLinks.classList.remove('active');
                menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    });
});

// ===== HEADER & USER INFO =====
function updateHeaderUserInfo() {
    const navButtons = document.querySelector('.nav-buttons');
    if (!navButtons) return;
    
    if (checkLoginStatus()) {
        const userName = getUserName();
        const userRole = getUserRole();
        
        navButtons.innerHTML = `
            <span style="margin-right: 15px; color: var(--primary);">
                <i class="fas fa-user-circle"></i> ${userName}
            </span>
            <button id="logoutBtn" class="btn btn-outline">Đăng Xuất</button>
        `;
        
        // Thêm sự kiện logout
        document.getElementById('logoutBtn').addEventListener('click', logout);
    } else {
        // Hiển thị nút đăng nhập/đăng ký
        const currentPage = window.location.pathname.split('/').pop();
        const isLoginPage = currentPage === 'login.html';
        const isRegisterPage = currentPage === 'register.html';
        
        navButtons.innerHTML = `
            <a href="login.html" class="btn ${isLoginPage ? 'active' : 'btn-outline'}">Đăng Nhập</a>
            <a href="register.html" class="btn ${isRegisterPage ? 'active' : ''}">Đăng Ký</a>
        `;
    }
}

// ===== LOGOUT FUNCTION =====
function logout() {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userPhone');
    
    alert('Đã đăng xuất thành công');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// ===== MOBILE MENU TOGGLE =====
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            menuToggle.innerHTML = navLinks.classList.contains('active') ? 
                '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        });
    }
}

// ===== HEADER SCROLL EFFECT =====
function handleHeaderScroll() {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// ===== PORTFOLIO FILTER =====
function initPortfolioFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const filterValue = this.getAttribute('data-filter');
            
            // Filter portfolio items
            portfolioItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// ===== TESTIMONIAL SLIDER =====
function initTestimonialSlider() {
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (!testimonialSlider) return;
    
    // Simple testimonial slider logic
    let currentIndex = 0;
    const testimonials = testimonialSlider.querySelectorAll('.testimonial-item');
    const totalTestimonials = testimonials.length;
    
    if (totalTestimonials > 1) {
        // Initially show only first testimonial
        testimonials.forEach((testimonial, index) => {
            if (index !== 0) {
                testimonial.style.display = 'none';
            }
        });
        
        // Auto rotate testimonials every 5 seconds
        setInterval(() => {
            testimonials[currentIndex].style.display = 'none';
            currentIndex = (currentIndex + 1) % totalTestimonials;
            testimonials[currentIndex].style.display = 'block';
        }, 5000);
    }
}

// ===== DASHBOARD TABS =====
function initDashboardTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// ===== ADMIN TABS =====
function initAdminTabs() {
    const adminButtons = document.querySelectorAll('.admin-nav-btn');
    const adminSections = document.querySelectorAll('.admin-section');
    
    adminButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            
            // Remove active class from all buttons and sections
            adminButtons.forEach(btn => btn.classList.remove('active'));
            adminSections.forEach(section => section.classList.remove('active'));
            
            // Add active class to clicked button and corresponding section
            this.classList.add('active');
            document.getElementById(sectionId).classList.add('active');
        });
    });
}

// ===== FORM VALIDATION =====
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            let isValid = true;
            const requiredFields = form.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = 'var(--danger)';
                    
                    // Create error message if not exists
                    let errorMsg = field.nextElementSibling;
                    if (!errorMsg || !errorMsg.classList.contains('error-message')) {
                        errorMsg = document.createElement('div');
                        errorMsg.className = 'error-message';
                        errorMsg.style.color = 'var(--danger)';
                        errorMsg.style.fontSize = '0.9rem';
                        errorMsg.style.marginTop = '5px';
                        field.parentNode.appendChild(errorMsg);
                    }
                    errorMsg.textContent = 'Vui lòng điền thông tin này';
                } else {
                    field.style.borderColor = '#ddd';
                    const errorMsg = field.nextElementSibling;
                    if (errorMsg && errorMsg.classList.contains('error-message')) {
                        errorMsg.textContent = '';
                    }
                }
                
                // Email validation
                if (field.type === 'email' && field.value.trim()) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(field.value)) {
                        isValid = false;
                        field.style.borderColor = 'var(--danger)';
                        const errorMsg = field.nextElementSibling;
                        if (errorMsg && errorMsg.classList.contains('error-message')) {
                            errorMsg.textContent = 'Email không hợp lệ';
                        }
                    }
                }
                
                // Password confirmation validation
                if (field.id === 'confirmPassword' && field.value.trim()) {
                    const password = document.getElementById('password');
                    if (password && field.value !== password.value) {
                        isValid = false;
                        field.style.borderColor = 'var(--danger)';
                        const errorMsg = field.nextElementSibling;
                        if (errorMsg && errorMsg.classList.contains('error-message')) {
                            errorMsg.textContent = 'Mật khẩu không khớp';
                        }
                    }
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showNotification('Vui lòng kiểm tra lại thông tin đã nhập!', 'error');
            } else {
                // Xử lý form đặc biệt
                if (form.id === 'loginForm') {
                    handleLoginForm(e);
                }
                
                if (form.id === 'registerForm') {
                    handleRegisterForm(e);
                }
                
                if (form.id === 'bookingForm') {
                    handleBookingForm(e);
                }
            }
        });
        
        // Clear error on input
        form.querySelectorAll('input, textarea, select').forEach(input => {
            input.addEventListener('input', function() {
                this.style.borderColor = '#ddd';
                const errorMsg = this.nextElementSibling;
                if (errorMsg && errorMsg.classList.contains('error-message')) {
                    errorMsg.textContent = '';
                }
            });
        });
    });
}

// ===== LOGIN FORM HANDLER =====
function handleLoginForm(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        alert('Vui lòng nhập email và mật khẩu!');
        return;
    }
    
    // Simple demo login
    let userRole = 'user';
    let userName = email.split('@')[0];
    
    // Admin check
    if (email.toLowerCase() === 'admin@homepartydecor.com' || 
        email.toLowerCase().includes('admin')) {
        userRole = 'admin';
        userName = 'Quản trị viên';
    }
    
    // Lưu thông tin đăng nhập
    localStorage.setItem('userLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userName', userName);
    localStorage.setItem('userRole', userRole);
    
    alert('Đăng nhập thành công!');
    
    // Redirect
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get('redirect');
    
    setTimeout(() => {
        if (redirect) {
            window.location.href = redirect;
        } else if (userRole === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    }, 500);
}

// ===== REGISTER FORM HANDLER =====
function handleRegisterForm(e) {
    e.preventDefault();
    
    const fullName = document.getElementById('regFullName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Validation
    if (password !== confirmPassword) {
        alert('Mật khẩu xác nhận không khớp!');
        return;
    }
    
    if (password.length < 6) {
        alert('Mật khẩu phải có ít nhất 6 ký tự!');
        return;
    }
    
    // Lấy danh sách users từ localStorage
    let users = JSON.parse(localStorage.getItem('homeparty_users') || '[]');
    
    // Kiểm tra email đã tồn tại chưa
    if (users.some(user => user.email === email)) {
        alert('Email đã được đăng ký! Vui lòng sử dụng email khác.');
        return;
    }
    
    // Tạo user mới
    const newUser = {
        id: 'U' + (users.length + 1).toString().padStart(4, '0'),
        name: fullName,
        email: email,
        phone: document.getElementById('regPhone').value || '',
        address: document.getElementById('regAddress').value || '',
        role: 'user',
        status: 'active',
        joinDate: new Date().toISOString().split('T')[0],
        totalOrders: 0,
        totalSpent: 0
    };
    
    // Thêm user vào danh sách
    users.push(newUser);
    localStorage.setItem('homeparty_users', JSON.stringify(users));
    
    // Đồng bộ với admin data
    const salesData = JSON.parse(localStorage.getItem('homeparty_sales_data') || '{"bookings":[],"users":[],"products":[],"revenue":[],"settings":{}}');
    salesData.users.push(newUser);
    localStorage.setItem('homeparty_sales_data', JSON.stringify(salesData));
    
    // Tự động đăng nhập
    localStorage.setItem('userLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userName', fullName);
    localStorage.setItem('userRole', 'user');
    localStorage.setItem('userPhone', document.getElementById('regPhone').value || '');
    
    alert('Đăng ký thành công! Đang chuyển hướng...');
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1000);
}

// ===== BOOKING FORM HANDLER =====
function handleBookingForm(e) {
    e.preventDefault();
    
    // Kiểm tra đăng nhập khi submit form booking
    if (!checkLoginStatus()) {
        alert('Vui lòng đăng nhập để đặt lịch!');
        setTimeout(() => {
            window.location.href = 'login.html?redirect=booking.html';
        }, 500);
        return;
    }
    
    // Lưu booking
    saveBooking();
}

// ===== BOOKING FORM INIT =====
function initBookingForm() {
    const bookingForm = document.getElementById('bookingForm');
    if (!bookingForm) return;
    
    // Set min date to today
    const dateInput = document.getElementById('eventDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
    
    // Load user data if logged in (không bắt buộc)
    if (checkLoginStatus()) {
        const userName = getUserName();
        const userEmail = getUserEmail();
        const userPhone = getUserPhone();
        
        if (userName) {
            const nameField = document.getElementById('fullName');
            if (nameField) nameField.value = userName;
        }
        if (userEmail) {
            const emailField = document.getElementById('email');
            if (emailField) emailField.value = userEmail;
        }
        if (userPhone) {
            const phoneField = document.getElementById('phone');
            if (phoneField) phoneField.value = userPhone;
        }
    }
}

// ===== SAVE BOOKING FUNCTION =====
function saveBooking() {
    const bookingData = {
        id: 'BK' + Date.now(),
        customerName: document.getElementById('fullName').value,
        customerEmail: document.getElementById('email').value,
        customerPhone: document.getElementById('phone').value,
        service: document.getElementById('eventType').value,
        date: document.getElementById('eventDate').value,
        guests: document.getElementById('guestCount').value || 20,
        amount: getPackagePrice(document.querySelector('input[name="package"]:checked').value),
        address: document.getElementById('eventAddress').value || '',
        notes: document.getElementById('notes').value || '',
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    // Lưu booking vào localStorage cho user
    let bookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
    bookings.push(bookingData);
    localStorage.setItem('userBookings', JSON.stringify(bookings));
    
    // Đồng bộ với admin data
    const salesData = JSON.parse(localStorage.getItem('homeparty_sales_data') || '{"bookings":[],"users":[],"products":[],"revenue":[],"settings":{}}');
    salesData.bookings.push(bookingData);
    localStorage.setItem('homeparty_sales_data', JSON.stringify(salesData));
    
    alert('Đặt lịch thành công! Chúng tôi sẽ liên hệ với bạn sớm.');
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

function getPackagePrice(packageType) {
    const prices = {
        'basic': 1200000,
        'standard': 2500000,
        'premium': 4500000
    };
    return prices[packageType] || 1500000;
}

// ===== INITIALIZE DASHBOARD =====
function initDashboard() {
    // Load user data
    const userName = getUserName();
    const userEmail = getUserEmail();
    const userRole = getUserRole();
    
    // Update dashboard info
    document.querySelectorAll('.user-name').forEach(el => {
        if (el) el.textContent = userName;
    });
    
    document.querySelectorAll('.user-email').forEach(el => {
        if (el) el.textContent = userEmail;
    });
    function loadUserBookings() {
    const userEmail = localStorage.getItem('userEmail');
    const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
    const userBookings = allBookings.filter(b => b.customerEmail === userEmail);
    
    const bookingList = document.querySelector('.booking-list');
    const bookingCount = document.querySelector('.dashboard-header span'); // Phần hiển thị số lượng booking
    
    // Cập nhật số lượng booking thực tế
    if (bookingCount) {
        bookingCount.innerHTML = `<i class="fas fa-calendar-alt"></i> ${userBookings.length} đơn đặt lịch`;
    }
    
    if (bookingList) {
        if (userBookings.length === 0) {
            // Hiển thị thông báo khi chưa có booking
            bookingList.innerHTML = `
                <div style="text-align: center; padding: 50px 20px; color: var(--gray);">
                    <i class="fas fa-calendar-alt" style="font-size: 48px; margin-bottom: 20px; color: var(--light-gray);"></i>
                    <h3>Chưa có đơn đặt lịch nào</h3>
                    <p>Bạn chưa đặt dịch vụ nào. Hãy khám phá và đặt lịch ngay!</p>
                    <a href="booking.html" class="btn" style="margin-top: 20px;">
                        <i class="fas fa-plus"></i> Đặt lịch ngay
                    </a>
                </div>
            `;
        } else {
            // Hiển thị booking thực tế
            bookingList.innerHTML = userBookings.map(booking => `
                <div class="booking-card">
                    <div class="booking-date">
                        <div class="day">${new Date(booking.date).getDate()}</div>
                        <div class="month">Th${new Date(booking.date).getMonth() + 1}</div>
                    </div>
                    <div class="booking-info">
                        <h4>${getServiceName(booking.service)}</h4>
                        <p><i class="fas fa-map-marker-alt"></i> ${booking.address || 'Địa chỉ tại nhà'}</p>
                        <p><i class="fas fa-users"></i> ${booking.guests || '--'} khách</p>
                        <span class="booking-status status-${booking.status}">
                            ${getStatusText(booking.status)}
                        </span>
                    </div>
                    <div>
                        <div class="service-price" style="text-align: right; margin-bottom: 10px;">
                            ${formatCurrency(booking.amount)}
                        </div>
                        <button class="btn btn-outline" style="padding: 8px 15px; font-size: 0.9rem;">
                            <i class="fas fa-eye"></i> Chi tiết
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }
}

function getServiceName(serviceCode) {
    const services = {
        'birthday': 'Trang trí sinh nhật',
        'anniversary': 'Trang trí kỷ niệm',
        'proposal': 'Trang trí cầu hôn',
        'baby-shower': 'Trang trí Baby Shower',
        'graduation': 'Trang trí tốt nghiệp',
        'event': 'Sự kiện mini'
    };
    return services[serviceCode] || 'Dịch vụ trang trí';
}

function getStatusText(status) {
    const statuses = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'completed': 'Đã hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statuses[status] || status;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0
    }).format(amount);
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.justifyContent = 'space-between';
    notification.style.minWidth = '300px';
    notification.style.maxWidth = '400px';
    notification.style.animation = 'slideIn 0.3s ease';
    
    // Set color based on type
    switch(type) {
        case 'success':
            notification.style.backgroundColor = '#d4edda';
            notification.style.color = '#155724';
            notification.style.borderLeft = '4px solid #28a745';
            break;
        case 'error':
            notification.style.backgroundColor = '#f8d7da';
            notification.style.color = '#721c24';
            notification.style.borderLeft = '4px solid #dc3545';
            break;
        case 'warning':
            notification.style.backgroundColor = '#fff3cd';
            notification.style.color = '#856404';
            notification.style.borderLeft = '4px solid #ffc107';
            break;
        default:
            notification.style.backgroundColor = '#d1ecf1';
            notification.style.color = '#0c5460';
            notification.style.borderLeft = '4px solid #17a2b8';
    }
    
    // Add close button functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
    
    // Add to document
    document.body.appendChild(notification);
    
    // Add keyframes for animation
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== FAVORITE TOGGLE =====
function initFilterButtons() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.classList.toggle('active');
            const icon = this.querySelector('i');
            if (this.classList.contains('active')) {
                icon.className = 'fas fa-heart';
                icon.style.color = '#FF6B8B';
                showNotification('Đã thêm vào yêu thích', 'success');
            } else {
                icon.className = 'far fa-heart';
                icon.style.color = '';
                showNotification('Đã xóa khỏi yêu thích', 'info');
            }
        });
    });
}