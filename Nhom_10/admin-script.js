// Admin Panel Script - Không cần đăng nhập
document.addEventListener('DOMContentLoaded', function() {
    // Khởi tạo admin panel ngay lập tức
    initAdminPanel();
    loadAllData();
    initCharts();
    
    // Cập nhật thời gian
    updateLastUpdateTime();
    setInterval(updateLastUpdateTime, 60000); // Cập nhật mỗi phút
});

// Cập nhật thời gian cập nhật cuối
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('vi-VN', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('lastUpdateTime').textContent = timeString;
}

// Khởi tạo admin panel
function initAdminPanel() {
    // Tab navigation
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            
            // Remove active class from all buttons and sections
            document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
            
            // Add active class to clicked button and show corresponding section
            this.classList.add('active');
            document.getElementById(sectionId).style.display = 'block';
            
            // Load specific data for the section
            switch(sectionId) {
                case 'bookings':
                    loadBookingsData();
                    break;
                case 'users':
                    loadUsersData();
                    break;
                case 'products':
                    loadProductsData();
                    break;
                case 'revenue':
                    loadRevenueData();
                    break;
                case 'settings':
                    loadSettings();
                    break;
            }
        });
    });
    
    // Set current date for filters
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('filterBookingDate').value = today;
    
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const lastDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0];
    document.getElementById('startDate').value = firstDayOfMonth;
    document.getElementById('endDate').value = lastDayOfMonth;
    
    // Initialize booking date
    document.getElementById('modalBookingDate').value = today;
    
    // Event listeners
    document.getElementById('syncDataBtn').addEventListener('click', syncDataFromSales);
    document.getElementById('exportDataBtn').addEventListener('click', exportData);
    document.getElementById('searchBooking').addEventListener('input', loadBookingsData);
    document.getElementById('filterBookingStatus').addEventListener('change', loadBookingsData);
    document.getElementById('filterBookingDate').addEventListener('change', loadBookingsData);
    document.getElementById('searchUser').addEventListener('input', loadUsersData);
    document.getElementById('productPeriod').addEventListener('change', loadProductsData);
    
    // Load customer list for booking modal
    loadCustomerOptions();
}

// Load all data
function loadAllData() {
    // Kiểm tra và tạo dữ liệu mẫu nếu chưa có
    initSampleData();
    
    // Cập nhật thống kê
    updateStats();
    
    // Tải dữ liệu cho các phần
    loadBookingsData();
    loadUsersData();
    loadProductsData();
}

// Khởi tạo dữ liệu mẫu nếu chưa có
function initSampleData() {
    // Kiểm tra xem đã có dữ liệu chưa
    let salesData = getSalesData();
    
    if (salesData.bookings.length === 0 && salesData.users.length === 0) {
        // Tạo dữ liệu mẫu
        generateTestData();
        showNotification('Đã tạo dữ liệu mẫu tự động!', 'success');
    }
}

// Lấy dữ liệu từ localStorage
function getSalesData() {
    return JSON.parse(localStorage.getItem('homeparty_sales_data') || '{"bookings":[],"users":[],"products":[],"revenue":[],"settings":{}}');
}

// Lưu dữ liệu vào localStorage
function saveSalesData(data) {
    localStorage.setItem('homeparty_sales_data', JSON.stringify(data));
}

// Cập nhật thống kê
function updateStats() {
    const salesData = getSalesData();
    
    // Tổng số người dùng
    document.getElementById('totalUsers').textContent = salesData.users.length.toLocaleString();
    
    // Tổng số đơn đặt
    const totalBookings = salesData.bookings.length;
    document.getElementById('totalBookings').textContent = totalBookings.toLocaleString();
    
    // Tổng doanh thu
    const totalRevenue = salesData.bookings
        .filter(b => b.status === 'completed' || b.status === 'confirmed')
        .reduce((sum, booking) => sum + (booking.amount || 0), 0);
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    
    // Đánh giá trung bình (giả lập)
    const avgRating = 4.5 + (Math.random() * 0.5);
    document.getElementById('avgRating').textContent = avgRating.toFixed(1);
}

// Tải dữ liệu bookings
function loadBookingsData() {
    const salesData = getSalesData();
    const searchTerm = document.getElementById('searchBooking').value.toLowerCase();
    const filterStatus = document.getElementById('filterBookingStatus').value;
    const filterDate = document.getElementById('filterBookingDate').value;
    
    let bookings = salesData.bookings;
    
    // Lọc theo search term
    if (searchTerm) {
        bookings = bookings.filter(b => 
            (b.customerName && b.customerName.toLowerCase().includes(searchTerm)) ||
            (b.customerEmail && b.customerEmail.toLowerCase().includes(searchTerm)) ||
            (b.customerPhone && b.customerPhone.toLowerCase().includes(searchTerm)) ||
            (b.service && b.service.toLowerCase().includes(searchTerm))
        );
    }
    
    // Lọc theo trạng thái
    if (filterStatus) {
        bookings = bookings.filter(b => b.status === filterStatus);
    }
    
    // Lọc theo ngày
    if (filterDate) {
        bookings = bookings.filter(b => b.date === filterDate);
    }
    
    // Sắp xếp theo ngày (mới nhất trước)
    bookings.sort((a, b) => new Date(b.date + ' ' + (b.time || '')) - new Date(a.date + ' ' + (a.time || '')));
    
    // Hiển thị
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = bookings.map(booking => `
        <tr>
            <td>${booking.id}</td>
            <td>
                <strong>${booking.customerName || 'Khách hàng'}</strong><br>
                <small>${booking.customerPhone || ''}</small>
            </td>
            <td>${booking.service || 'Dịch vụ trang trí'}</td>
            <td>${formatDate(booking.date)}</td>
            <td>${booking.time || '14:00'}</td>
            <td>${formatCurrency(booking.amount || 0)}</td>
            <td>
                <span class="status-badge status-${booking.status}">
                    ${getStatusText(booking.status)}
                </span>
            </td>
            <td class="table-actions">
                <button class="action-btn edit-btn" onclick="editBooking('${booking.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteBooking('${booking.id}')">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="action-btn" style="background-color: var(--primary); color: white;" 
                        onclick="viewBookingDetails('${booking.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Tải dữ liệu users
function loadUsersData() {
    const salesData = getSalesData();
    const searchTerm = document.getElementById('searchUser').value.toLowerCase();
    
    let users = salesData.users;
    
    // Lọc theo search term
    if (searchTerm) {
        users = users.filter(u => 
            (u.name && u.name.toLowerCase().includes(searchTerm)) ||
            (u.email && u.email.toLowerCase().includes(searchTerm)) ||
            (u.phone && u.phone.includes(searchTerm))
        );
    }
    
    // Hiển thị
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = users.map(user => {
        // Tính số đơn hàng của user
        const userBookings = getSalesData().bookings.filter(b => b.customerEmail === user.email);
        const totalSpent = userBookings
            .filter(b => b.status === 'completed' || b.status === 'confirmed')
            .reduce((sum, b) => sum + (b.amount || 0), 0);
        
        return `
        <tr>
            <td>${user.id}</td>
            <td>
                <strong>${user.name}</strong><br>
                <small>${user.role === 'vip' ? '<span style="color: gold;">VIP</span>' : 'Thường'}</small>
            </td>
            <td>${user.email}</td>
            <td>${user.phone || '--'}</td>
            <td>${formatDate(user.joinDate)}</td>
            <td>${userBookings.length}</td>
            <td>${formatCurrency(totalSpent)}</td>
            <td>
                <span class="status-badge ${user.status === 'active' ? 'status-confirmed' : 'status-pending'}">
                    ${user.status === 'active' ? 'Đang hoạt động' : 'Chưa kích hoạt'}
                </span>
            </td>
            <td class="table-actions">
                <button class="action-btn edit-btn" onclick="editUser('${user.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteUser('${user.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
        `;
    }).join('');
}

// Tải dữ liệu products/orders
function loadProductsData() {
    const salesData = getSalesData();
    const period = document.getElementById('productPeriod').value;
    
    // Phân tích dữ liệu đơn hàng theo dịch vụ
    const serviceStats = {};
    salesData.bookings.forEach(booking => {
        const serviceName = booking.service || 'Dịch vụ chung';
        if (!serviceStats[serviceName]) {
            serviceStats[serviceName] = {
                count: 0,
                revenue: 0
            };
        }
        serviceStats[serviceName].count++;
        serviceStats[serviceName].revenue += booking.amount || 0;
    });
    
    // Chuyển thành mảng
    const services = Object.keys(serviceStats).map(serviceName => ({
        id: 'SVC' + Math.random().toString(36).substr(2, 5).toUpperCase(),
        name: serviceName,
        type: 'Dịch vụ',
        sold: serviceStats[serviceName].count,
        revenue: serviceStats[serviceName].revenue
    }));
    
    // Tính tổng doanh thu
    const totalRevenue = services.reduce((sum, service) => sum + service.revenue, 0);
    
    // Hiển thị bảng
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = services.map(service => {
        const percentage = totalRevenue > 0 ? ((service.revenue / totalRevenue) * 100).toFixed(1) : 0;
        return `
        <tr>
            <td>${service.id}</td>
            <td>${service.name}</td>
            <td>${service.type}</td>
            <td>${service.sold}</td>
            <td>${formatCurrency(service.revenue)}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 100px; height: 8px; background-color: var(--light-gray); border-radius: 4px;">
                        <div style="width: ${percentage}%; height: 100%; background-color: var(--primary); border-radius: 4px;"></div>
                    </div>
                    <span>${percentage}%</span>
                </div>
            </td>
        </tr>
        `;
    }).join('');
    
    // Hiển thị top products
    const topProducts = [...services].sort((a, b) => b.sold - a.sold).slice(0, 5);
    const topProductsList = document.getElementById('topProductsList');
    topProductsList.innerHTML = topProducts.map((product, index) => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--light-gray);">
            <div>
                <span style="font-weight: 600; color: var(--primary);">${index + 1}.</span>
                <span style="margin-left: 10px;">${product.name}</span>
            </div>
            <div>
                <span style="font-weight: 600;">${product.sold}</span>
                <span style="color: var(--gray); font-size: 0.9rem; margin-left: 5px;">đơn</span>
            </div>
        </div>
    `).join('');
    
    // Thống kê nhanh
    const quickStats = document.getElementById('quickStats');
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = salesData.bookings.filter(b => b.date === today).length;
    const todayRevenue = salesData.bookings
        .filter(b => b.date === today)
        .reduce((sum, b) => sum + (b.amount || 0), 0);
    
    quickStats.innerHTML = `
        <div style="margin-bottom: 15px;">
            <div style="font-size: 0.9rem; color: var(--gray);">Đơn hàng hôm nay</div>
            <div style="font-size: 1.5rem; font-weight: 600;">${todayOrders}</div>
        </div>
        <div style="margin-bottom: 15px;">
            <div style="font-size: 0.9rem; color: var(--gray);">Doanh thu hôm nay</div>
            <div style="font-size: 1.5rem; font-weight: 600;">${formatCurrency(todayRevenue)}</div>
        </div>
        <div>
            <div style="font-size: 0.9rem; color: var(--gray);">Tổng dịch vụ</div>
            <div style="font-size: 1.5rem; font-weight: 600;">${services.length}</div>
        </div>
    `;
}

// Tải dữ liệu revenue
function loadRevenueData() {
    const salesData = getSalesData();
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    // Lọc bookings theo khoảng thời gian
    const filteredBookings = salesData.bookings.filter(b => {
        const bookingDate = b.date;
        return (!startDate || bookingDate >= startDate) && (!endDate || bookingDate <= endDate);
    });
    
    // Tính toán thống kê
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = filteredBookings
        .filter(b => b.date === today)
        .reduce((sum, b) => sum + (b.amount || 0), 0);
    
    // Tính doanh thu tuần (7 ngày gần nhất)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekRevenue = filteredBookings
        .filter(b => new Date(b.date) >= weekAgo)
        .reduce((sum, b) => sum + (b.amount || 0), 0);
    
    // Tính doanh thu tháng
    const monthRevenue = filteredBookings
        .filter(b => {
            const bookingDate = new Date(b.date);
            const now = new Date();
            return bookingDate.getMonth() === now.getMonth() && 
                   bookingDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, b) => sum + (b.amount || 0), 0);
    
    // Cập nhật thống kê
    document.getElementById('dailyRevenue').textContent = formatCurrency(todayRevenue);
    document.getElementById('weeklyRevenue').textContent = formatCurrency(weekRevenue);
    document.getElementById('monthlyRevenue').textContent = formatCurrency(monthRevenue);
    
    // Tính tăng trưởng (giả lập)
    const growthRate = 12.5 + (Math.random() * 10 - 5);
    document.getElementById('growthRate').textContent = growthRate.toFixed(1) + '%';
    
    // Top khách hàng
    const customerStats = {};
    filteredBookings.forEach(booking => {
        const customerKey = booking.customerEmail || booking.customerName;
        if (customerKey) {
            if (!customerStats[customerKey]) {
                customerStats[customerKey] = {
                    name: booking.customerName || 'Khách hàng',
                    spent: 0,
                    orders: 0
                };
            }
            customerStats[customerKey].spent += booking.amount || 0;
            customerStats[customerKey].orders++;
        }
    });
    
    const topCustomers = Object.values(customerStats)
        .sort((a, b) => b.spent - a.spent)
        .slice(0, 5);
    
    const topCustomersDiv = document.getElementById('topCustomers');
    topCustomersDiv.innerHTML = topCustomers.map(customer => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--light-gray);">
            <div>
                <div style="font-weight: 600;">${customer.name}</div>
                <div style="font-size: 0.8rem; color: var(--gray);">${customer.orders} đơn hàng</div>
            </div>
            <div style="font-weight: 600; color: var(--primary);">${formatCurrency(customer.spent)}</div>
        </div>
    `).join('');
    
    // Cập nhật biểu đồ
    updateRevenueCharts(filteredBookings);
}

// Khởi tạo biểu đồ
function initCharts() {
    const salesData = getSalesData();
    updateMainCharts(salesData);
}

// Cập nhật biểu đồ chính
function updateMainCharts(salesData) {
    // Biểu đồ doanh thu theo tháng
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        // Tính doanh thu theo tháng
        const monthlyRevenue = {};
        salesData.bookings.forEach(booking => {
            if (booking.date && booking.amount) {
                const month = booking.date.substr(0, 7); // YYYY-MM
                if (!monthlyRevenue[month]) {
                    monthlyRevenue[month] = 0;
                }
                monthlyRevenue[month] += booking.amount;
            }
        });
        
        const months = Object.keys(monthlyRevenue).sort();
        const revenues = months.map(month => monthlyRevenue[month]);
        
        new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: months.map(m => `Tháng ${m.split('-')[1]}`),
                datasets: [{
                    label: 'Doanh thu (VNĐ)',
                    data: revenues,
                    backgroundColor: '#FF6B8B',
                    borderColor: '#FF4A6E',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return (value / 1000000).toFixed(0) + 'M';
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Biểu đồ phân bố dịch vụ
    const serviceCtx = document.getElementById('serviceChart');
    if (serviceCtx) {
        const serviceCount = {};
        salesData.bookings.forEach(booking => {
            const service = booking.service || 'Khác';
            serviceCount[service] = (serviceCount[service] || 0) + 1;
        });
        
        new Chart(serviceCtx, {
            type: 'pie',
            data: {
                labels: Object.keys(serviceCount),
                datasets: [{
                    data: Object.values(serviceCount),
                    backgroundColor: [
                        '#FF6B8B',
                        '#4ECDC4',
                        '#FFD166',
                        '#9D4EDD',
                        '#118AB2',
                        '#06D6A0'
                    ]
                }]
            },
            options: {
                responsive: true
            }
        });
    }
}

// Cập nhật biểu đồ doanh thu
function updateRevenueCharts(bookings) {
    // Biểu đồ doanh thu theo thời gian
    const trendCtx = document.getElementById('revenueTrendChart');
    if (trendCtx && window.revenueTrendChart) {
        window.revenueTrendChart.destroy();
    }
    
    // Nhóm doanh thu theo ngày
    const dailyRevenue = {};
    bookings.forEach(booking => {
        if (booking.date && booking.amount) {
            dailyRevenue[booking.date] = (dailyRevenue[booking.date] || 0) + booking.amount;
        }
    });
    
    const dates = Object.keys(dailyRevenue).sort();
    const revenues = dates.map(date => dailyRevenue[date]);
    
    window.revenueTrendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: dates.map(d => formatDateShort(d)),
            datasets: [{
                label: 'Doanh thu',
                data: revenues,
                borderColor: '#FF6B8B',
                backgroundColor: 'rgba(255, 107, 139, 0.1)',
                borderWidth: 2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return (value / 1000000).toFixed(0) + 'M';
                        }
                    }
                }
            }
        }
    });
    
    // Biểu đồ doanh thu theo dịch vụ
    const serviceRevenueCtx = document.getElementById('serviceRevenueChart');
    if (serviceRevenueCtx && window.serviceRevenueChart) {
        window.serviceRevenueChart.destroy();
    }
    
    const serviceRevenue = {};
    bookings.forEach(booking => {
        const service = booking.service || 'Khác';
        serviceRevenue[service] = (serviceRevenue[service] || 0) + (booking.amount || 0);
    });
    
    window.serviceRevenueChart = new Chart(serviceRevenueCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(serviceRevenue),
            datasets: [{
                data: Object.values(serviceRevenue),
                backgroundColor: [
                    '#FF6B8B',
                    '#4ECDC4',
                    '#FFD166',
                    '#9D4EDD',
                    '#118AB2'
                ]
            }]
        },
        options: {
            responsive: true
        }
    });
}

// === MODAL FUNCTIONS ===

// Hiển thị modal thêm user
function showAddUserModal() {
    document.getElementById('userModal').style.display = 'block';
    document.getElementById('userForm').reset();
    document.getElementById('modalUserRole').value = 'user';
}

// Hiển thị modal thêm booking
function showAddBookingModal() {
    document.getElementById('bookingModal').style.display = 'block';
    document.getElementById('bookingFormModal').reset();
    document.getElementById('modalBookingDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('modalBookingStatus').value = 'pending';
    document.getElementById('modalBookingAmount').value = '1500000';
}

// Đóng modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Tải danh sách khách hàng cho dropdown
function loadCustomerOptions() {
    const salesData = getSalesData();
    const select = document.getElementById('modalBookingCustomer');
    
    select.innerHTML = '<option value="">Chọn khách hàng</option>';
    salesData.users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.email;
        option.textContent = `${user.name} (${user.email})`;
        select.appendChild(option);
    });
}

// Lưu user
function saveUser() {
    const name = document.getElementById('modalUserName').value;
    const email = document.getElementById('modalUserEmail').value;
    const phone = document.getElementById('modalUserPhone').value;
    const address = document.getElementById('modalUserAddress').value;
    const role = document.getElementById('modalUserRole').value;
    
    if (!name || !email) {
        alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
        return;
    }
    
    const salesData = getSalesData();
    
    // Kiểm tra email đã tồn tại chưa
    const existingUser = salesData.users.find(u => u.email === email);
    
    if (existingUser) {
        // Cập nhật user
        Object.assign(existingUser, {
            name,
            phone,
            address,
            role
        });
    } else {
        // Thêm user mới
        salesData.users.push({
            id: 'U' + (salesData.users.length + 1).toString().padStart(4, '0'),
            name,
            email,
            phone,
            address,
            role,
            status: 'active',
            joinDate: new Date().toISOString().split('T')[0]
        });
    }
    
    saveSalesData(salesData);
    closeModal('userModal');
    loadUsersData();
    updateStats();
    loadCustomerOptions();
    
    showNotification('Đã lưu thông tin người dùng!', 'success');
}

// Lưu booking
function saveBooking() {
    const customerEmail = document.getElementById('modalBookingCustomer').value;
    const service = document.getElementById('modalBookingService').value;
    const date = document.getElementById('modalBookingDate').value;
    const time = document.getElementById('modalBookingTime').value;
    const address = document.getElementById('modalBookingAddress').value;
    const guests = document.getElementById('modalBookingGuests').value;
    const amount = parseInt(document.getElementById('modalBookingAmount').value);
    const status = document.getElementById('modalBookingStatus').value;
    const notes = document.getElementById('modalBookingNotes').value;
    
    if (!customerEmail || !service || !date || !amount) {
        alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
        return;
    }
    
    const salesData = getSalesData();
    
    // Tìm thông tin khách hàng
    const customer = salesData.users.find(u => u.email === customerEmail);
    
    salesData.bookings.push({
        id: 'BK' + (salesData.bookings.length + 1).toString().padStart(4, '0'),
        customerName: customer ? customer.name : 'Khách hàng',
        customerEmail,
        customerPhone: customer ? customer.phone : '',
        service: getServiceName(service),
        date,
        time,
        address,
        guests: parseInt(guests) || 20,
        amount,
        status,
        notes,
        createdAt: new Date().toISOString()
    });
    
    saveSalesData(salesData);
    closeModal('bookingModal');
    loadBookingsData();
    updateStats();
    
    showNotification('Đã thêm đơn đặt mới!', 'success');
}

// Sửa user
function editUser(userId) {
    const salesData = getSalesData();
    const user = salesData.users.find(u => u.id === userId);
    
    if (user) {
        document.getElementById('modalUserName').value = user.name;
        document.getElementById('modalUserEmail').value = user.email;
        document.getElementById('modalUserPhone').value = user.phone || '';
        document.getElementById('modalUserAddress').value = user.address || '';
        document.getElementById('modalUserRole').value = user.role || 'user';
        document.getElementById('modalUserPassword').value = '';
        
        document.getElementById('userModal').style.display = 'block';
        document.getElementById('userModal').dataset.userId = userId;
    }
}

// Xóa user
function deleteUser(userId) {
    if (confirm('Bạn có chắc muốn xóa người dùng này?')) {
        const salesData = getSalesData();
        salesData.users = salesData.users.filter(u => u.id !== userId);
        saveSalesData(salesData);
        loadUsersData();
        updateStats();
        showNotification('Đã xóa người dùng!', 'success');
    }
}

// Sửa booking
function editBooking(bookingId) {
    const salesData = getSalesData();
    const booking = salesData.bookings.find(b => b.id === bookingId);
    
    if (booking) {
        // TODO: Implement edit booking modal
        alert('Chức năng chỉnh sửa đơn đặt đang được phát triển!');
    }
}

// Xóa booking
function deleteBooking(bookingId) {
    if (confirm('Bạn có chắc muốn xóa đơn đặt này?')) {
        const salesData = getSalesData();
        salesData.bookings = salesData.bookings.filter(b => b.id !== bookingId);
        saveSalesData(salesData);
        loadBookingsData();
        updateStats();
        showNotification('Đã xóa đơn đặt!', 'success');
    }
}

// Xem chi tiết booking
function viewBookingDetails(bookingId) {
    const salesData = getSalesData();
    const booking = salesData.bookings.find(b => b.id === bookingId);
    
    if (booking) {
        const details = `
            <strong>Mã đơn:</strong> ${booking.id}<br>
            <strong>Khách hàng:</strong> ${booking.customerName}<br>
            <strong>Email:</strong> ${booking.customerEmail || '--'}<br>
            <strong>SĐT:</strong> ${booking.customerPhone || '--'}<br>
            <strong>Dịch vụ:</strong> ${booking.service}<br>
            <strong>Ngày:</strong> ${formatDate(booking.date)} ${booking.time || ''}<br>
            <strong>Địa chỉ:</strong> ${booking.address || '--'}<br>
            <strong>Số khách:</strong> ${booking.guests || '--'}<br>
            <strong>Tổng tiền:</strong> ${formatCurrency(booking.amount || 0)}<br>
            <strong>Trạng thái:</strong> ${getStatusText(booking.status)}<br>
            <strong>Ghi chú:</strong> ${booking.notes || '--'}<br>
            <strong>Ngày tạo:</strong> ${formatDateTime(booking.createdAt)}
        `;
        
        alert('Chi tiết đơn đặt:\n\n' + details.replace(/<br>/g, '\n'));
    }
}

// === DATA GENERATION ===

    // Lưu dữ liệu
    saveSalesData(salesData);
    

    


// Xóa tất cả dữ liệu
function clearAllData() {
    if (confirm('Bạn có CHẮC CHẮN muốn xóa TOÀN BỘ dữ liệu? Hành động này không thể hoàn tác!')) {
        localStorage.removeItem('homeparty_sales_data');
        localStorage.removeItem('homeparty_users');
        localStorage.removeItem('homeparty_bookings');
        
        // Reset giao diện
        updateStats();
        document.getElementById('bookingsTableBody').innerHTML = '';
        document.getElementById('usersTableBody').innerHTML = '';
        document.getElementById('productsTableBody').innerHTML = '';
        
        showNotification('Đã xóa toàn bộ dữ liệu!', 'success');
    }
}

// Đồng bộ dữ liệu từ hệ thống bán hàng
function syncDataFromSales() {
    showNotification('Đang đồng bộ dữ liệu từ hệ thống bán hàng...', 'info');
    
    // Giả lập đồng bộ dữ liệu
    setTimeout(() => {
        // Trong thực tế, đây sẽ là API call để lấy dữ liệu mới nhất
        const salesData = getSalesData();
        
        // Cập nhật dữ liệu
        loadAllData();
        initCharts();
        
        showNotification('Đồng bộ dữ liệu thành công!', 'success');
    }, 1500);
}

// Xuất dữ liệu
function exportData() {
    const salesData = getSalesData();
    const dataStr = JSON.stringify(salesData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `homeparty_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Đã xuất dữ liệu thành công!', 'success');
}

// Sao lưu dữ liệu
function backupData() {
    exportData();
}

// Khôi phục dữ liệu
function restoreData() {
    const fileInput = document.getElementById('restoreFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Vui lòng chọn file sao lưu!');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('Bạn có chắc muốn khôi phục dữ liệu từ file này?')) {
                localStorage.setItem('homeparty_sales_data', JSON.stringify(data));
                loadAllData();
                initCharts();
                showNotification('Khôi phục dữ liệu thành công!', 'success');
            }
        } catch (error) {
            alert('File không hợp lệ! Vui lòng chọn file JSON đúng định dạng.');
        }
    };
    reader.readAsText(file);
}

// === UTILITY FUNCTIONS ===

// Định dạng tiền tệ
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0
    }).format(amount);
}

// Định dạng ngày
function formatDate(dateString) {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

// Định dạng ngày ngắn
function formatDateShort(dateString) {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return `${date.getDate()}/${date.getMonth() + 1}`;
}

// Định dạng ngày giờ
function formatDateTime(dateTimeString) {
    if (!dateTimeString) return '--';
    const date = new Date(dateTimeString);
    return date.toLocaleString('vi-VN');
}

// Lấy tên dịch vụ từ mã
function getServiceName(serviceCode) {
    const serviceMap = {
        'birthday': 'Trang trí sinh nhật',
        'proposal': 'Trang trí cầu hôn',
        'baby-shower': 'Trang trí baby shower',
        'anniversary': 'Trang trí kỷ niệm',
        'graduation': 'Trang trí tốt nghiệp',
        'event': 'Sự kiện mini'
    };
    return serviceMap[serviceCode] || 'Dịch vụ trang trí';
}

// Lấy text trạng thái
function getStatusText(status) {
    const statusMap = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'completed': 'Đã hoàn thành',
        'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// Hiển thị thông báo
function showNotification(message, type = 'info') {
    alert(`${type.toUpperCase()}: ${message}`);
}

// Xem tất cả đơn hàng
function viewAllOrders() {
    document.querySelector('[data-section="bookings"]').click();
}

// Xem doanh thu hôm nay
function viewTodayRevenue() {
    document.querySelector('[data-section="revenue"]').click();
    document.getElementById('startDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('endDate').value = new Date().toISOString().split('T')[0];
    loadRevenueData();
}

// Tải cài đặt
function loadSettings() {
    const salesData = getSalesData();
    const settings = salesData.settings || {};
    
    document.getElementById('companyName').value = settings.companyName || 'HomeParty Decor';
    document.getElementById('companyPhone').value = settings.companyPhone || '0909 123 456';
    document.getElementById('companyEmail').value = settings.companyEmail || 'info@homepartydecor.com';
    document.getElementById('companyAddress').value = settings.companyAddress || '123 Đường ABC, Quận XYZ, TP.HCM';
}

// Lưu cài đặt
function saveSettings() {
    const salesData = getSalesData();
    
    salesData.settings = {
        companyName: document.getElementById('companyName').value,
        companyPhone: document.getElementById('companyPhone').value,
        companyEmail: document.getElementById('companyEmail').value,
        companyAddress: document.getElementById('companyAddress').value
    };
    
    saveSalesData(salesData);
    showNotification('Đã lưu cài đặt thành công!', 'success');
}

// Tự động chạy khi trang được tải
window.onload = function() {
    // Kiểm tra nếu chưa có dữ liệu, tạo dữ liệu mẫu
    if (!localStorage.getItem('homeparty_sales_data')) {
        setTimeout(generateTestData, 500);
    }
};