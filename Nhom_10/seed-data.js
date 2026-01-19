// File: seed-data.js
function seedData() {
    // Users mẫu
    const sampleUsers = [
        {
            id: 'user-1',
            fullName: 'Nguyễn Văn A',
            email: 'user1@email.com',
            phone: '0901 234 567',
            password: '123456',
            role: 'user',
            createdAt: '2023-01-15',
            address: '123 Đường ABC, Quận 1, TP.HCM',
            bookings: ['booking-1', 'booking-2']
        },
        {
            id: 'user-2',
            fullName: 'Trần Thị B',
            email: 'user2@email.com',
            phone: '0902 345 678',
            password: '123456',
            role: 'user',
            createdAt: '2023-02-20',
            address: '456 Đường XYZ, Quận 3, TP.HCM',
            bookings: ['booking-3']
        }
    ];
    
    // Bookings mẫu
    const sampleBookings = [
        {
            id: 'booking-1',
            customerEmail: 'user1@email.com',
            service: 'birthday',
            date: '2023-12-15',
            address: '123 Đường ABC, Quận 1',
            guests: 20,
            amount: 3500000,
            status: 'completed',
            notes: 'Sinh nhật bé gái 5 tuổi'
        },
        {
            id: 'booking-2',
            customerEmail: 'user1@email.com',
            service: 'proposal',
            date: '2023-12-22',
            address: '456 Đường XYZ, Quận 3',
            guests: 2,
            amount: 5000000,
            status: 'confirmed',
            notes: 'Cầu hôn lãng mạn'
        },
        {
            id: 'booking-3',
            customerEmail: 'user2@email.com',
            service: 'baby-shower',
            date: '2023-12-05',
            address: '789 Đường DEF, Quận 5',
            guests: 30,
            amount: 4200000,
            status: 'pending',
            notes: 'Baby shower bé trai'
        }
    ];
    
    // Lưu vào localStorage nếu chưa có
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify(sampleUsers));
    }
    
    if (!localStorage.getItem('userBookings')) {
        localStorage.setItem('userBookings', JSON.stringify(sampleBookings));
    }
}

// Gọi hàm seed data
seedData();