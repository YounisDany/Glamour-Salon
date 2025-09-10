/**
 * Glamour Salon - Enhanced JavaScript Application
 * Features: Local Storage, Animations, User Preferences, Enhanced UX
 */

// ===== Configuration & Constants =====
const CONFIG = {
    STORAGE_KEYS: {
        APPOINTMENTS: 'glamour_secure_appointments',
        PROFILE_PIC: 'glamour_profile_pic',
        USER_PREFERENCES: 'glamour_user_preferences',
        THEME: 'glamour_theme_preference'
    },
    ADMIN_PASSWORD: 'foOof#0',
    ANIMATION_DURATION: 300,
    TOAST_DURATION: 3500
};

// ===== Data Management =====
class DataManager {
    static getAppointments() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.APPOINTMENTS) || '[]');
        } catch (error) {
            console.error('Error loading appointments:', error);
            return [];
        }
    }

    static saveAppointments(appointments) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
            EventManager.trigger('appointmentsUpdated', appointments);
            return true;
        } catch (error) {
            console.error('Error saving appointments:', error);
            NotificationManager.showToast('حدث خطأ في حفظ البيانات', 'error');
            return false;
        }
    }

    static getUserPreferences() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.USER_PREFERENCES) || '{}');
        } catch (error) {
            console.error('Error loading user preferences:', error);
            return {};
        }
    }

    static saveUserPreferences(preferences) {
        try {
            const current = this.getUserPreferences();
            const updated = { ...current, ...preferences };
            localStorage.setItem(CONFIG.STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updated));
            return true;
        } catch (error) {
            console.error('Error saving user preferences:', error);
            return false;
        }
    }
}

// ===== Event Management =====
class EventManager {
    static events = {};

    static on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    }

    static trigger(event, data) {
        if (this.events[event]) {
            this.events[event].forEach(callback => callback(data));
        }
    }
}

// ===== Notification Management =====
class NotificationManager {
    static showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-bg-${type === 'success' ? 'success' : 'danger'} border-0 show`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');
        
        toast.innerHTML = `
            <div class="d-flex align-items-center p-3">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white ms-2" onclick="this.closest('.toast').remove()" aria-label="إغلاق"></button>
            </div>
        `;

        // Add animation
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'transform 0.3s ease';
        
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 10);

        // Auto remove
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, CONFIG.TOAST_DURATION);
    }

    static showConfirmDialog(message, onConfirm, onCancel) {
        const result = confirm(message);
        if (result && onConfirm) {
            onConfirm();
        } else if (!result && onCancel) {
            onCancel();
        }
        return result;
    }
}

// ===== Animation Manager =====
class AnimationManager {
    static fadeIn(element, duration = CONFIG.ANIMATION_DURATION) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease`;
        
        setTimeout(() => {
            element.style.opacity = '1';
        }, 10);
    }

    static slideIn(element, direction = 'up', duration = CONFIG.ANIMATION_DURATION) {
        const transforms = {
            up: 'translateY(20px)',
            down: 'translateY(-20px)',
            left: 'translateX(20px)',
            right: 'translateX(-20px)'
        };

        element.style.transform = transforms[direction];
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ease`;

        setTimeout(() => {
            element.style.transform = 'translate(0)';
            element.style.opacity = '1';
        }, 10);
    }

    static staggeredAnimation(elements, delay = 100) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                this.slideIn(element);
            }, index * delay);
        });
    }
}

// ===== Invoice Management =====
class InvoiceManager {
    static generateInvoiceHTML(appointment) {
        const currentDate = new Date().toLocaleDateString('ar-SA');
        const appointmentDateTime = new Date(appointment.date + 'T' + appointment.time);
        const formattedDateTime = appointmentDateTime.toLocaleDateString('ar-SA') + ' - ' + 
                                appointmentDateTime.toLocaleTimeString('ar-SA', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                });

        return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <title>فاتورة - صالون جلامور</title>
    <style>
        body { font-family: 'Arial', sans-serif; margin: 20px; background: #f8f9fa; }
        .invoice-container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 3px solid #e91e63; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 28px; font-weight: bold; color: #e91e63; margin-bottom: 5px; }
        .tagline { color: #666; font-size: 14px; }
        .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .invoice-details, .customer-details { flex: 1; }
        .invoice-details { text-align: left; }
        .customer-details { text-align: right; }
        .section-title { font-weight: bold; color: #333; margin-bottom: 10px; border-bottom: 2px solid #f0f0f0; padding-bottom: 5px; }
        .services-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .services-table th, .services-table td { padding: 12px; text-align: right; border-bottom: 1px solid #eee; }
        .services-table th { background: #f8f9fa; font-weight: bold; color: #333; }
        .total-row { background: #e91e63; color: white; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #f0f0f0; color: #666; font-size: 12px; }
        .contact-info { margin-top: 15px; }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <div class="logo">✨ Glamour Salon ✨</div>
            <div class="tagline">جمالك... لمستنا</div>
        </div>
        
        <div class="invoice-info">
            <div class="invoice-details">
                <div class="section-title">تفاصيل الفاتورة</div>
                <div>رقم الفاتورة: ${appointment.id}</div>
                <div>تاريخ الإصدار: ${currentDate}</div>
                <div>حالة الموعد: مؤكد</div>
            </div>
            
            <div class="customer-details">
                <div class="section-title">بيانات العميلة</div>
                <div>الاسم: ${appointment.name}</div>
                <div>الجوال: ${appointment.phone}</div>
                <div>موعد الحجز: ${formattedDateTime}</div>
            </div>
        </div>
        
        <table class="services-table">
            <thead>
                <tr>
                    <th>الخدمة</th>
                    <th>السعر</th>
                </tr>
            </thead>
            <tbody>
                ${appointment.services.map(service => `
                    <tr>
                        <td>${service.label}</td>
                        <td>${service.price} ر.س</td>
                    </tr>
                `).join('')}
                <tr class="total-row">
                    <td><strong>الإجمالي</strong></td>
                    <td><strong>${appointment.price} ر.س</strong></td>
                </tr>
            </tbody>
        </table>
        
        <div class="footer">
            <div>شكراً لاختيارك صالون جلامور للتجميل</div>
            <div class="contact-info">
                <div>للاستفسار: 967772670025</div>
                <div>نتطلع لخدمتك قريباً ✨</div>
            </div>
        </div>
    </div>
</body>
</html>
        `;
    }

    static generateAndSendInvoice(appointment) {
        try {
            // إنشاء محتوى الفاتورة
            const invoiceHTML = this.generateInvoiceHTML(appointment);
            
            // إنشاء رسالة الواتساب
            const whatsappMessage = this.generateWhatsAppMessage(appointment);
            
            // إرسال الرسالة للواتساب
            this.sendToWhatsApp(whatsappMessage);
            
            // حفظ الفاتورة محلياً (اختياري)
            this.saveInvoiceLocally(appointment.id, invoiceHTML);
            
        } catch (error) {
            console.error('Error generating invoice:', error);
            NotificationManager.showToast('حدث خطأ في إنشاء الفاتورة', 'error');
        }
    }

    static generateWhatsAppMessage(appointment) {
        const appointmentDateTime = new Date(appointment.date + 'T' + appointment.time);
        const formattedDateTime = appointmentDateTime.toLocaleDateString('ar-SA') + ' - ' + 
                                appointmentDateTime.toLocaleTimeString('ar-SA', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                });

        const servicesText = appointment.services.map(service => 
            `• ${service.label}: ${service.price} ر.س`
        ).join('\n');

        return `🌟 *صالون جلامور للتجميل* 🌟
جمالك... لمستنا ✨

📋 *حجز جديد*
👤 العميلة: ${appointment.name}
📱 الجوال: ${appointment.phone}
📅 الموعد: ${formattedDateTime}

💅 *الخدمات المحجوزة:*
${servicesText}

💰 *الإجمالي: ${appointment.price} ر.س*

🆔 رقم الحجز: ${appointment.id}
📅 تاريخ الحجز: ${new Date().toLocaleDateString('ar-SA')}

شكراً لثقتكم بنا 💖`;
    }

    static sendToWhatsApp(message) {
        const phoneNumber = '967772670025';
        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        
        // فتح رابط الواتساب في نافذة جديدة
        window.open(whatsappURL, '_blank');
    }

    static saveInvoiceLocally(invoiceId, htmlContent) {
        try {
            const invoices = JSON.parse(localStorage.getItem('glamour_invoices') || '{}');
            invoices[invoiceId] = {
                html: htmlContent,
                createdAt: new Date().toISOString()
            };
            localStorage.setItem('glamour_invoices', JSON.stringify(invoices));
        } catch (error) {
            console.error('Error saving invoice locally:', error);
        }
    }

    static viewInvoice(invoiceId) {
        try {
            const invoices = JSON.parse(localStorage.getItem('glamour_invoices') || '{}');
            const invoice = invoices[invoiceId];
            
            if (invoice) {
                const newWindow = window.open('', '_blank');
                newWindow.document.write(invoice.html);
                newWindow.document.close();
            } else {
                NotificationManager.showToast('الفاتورة غير موجودة', 'error');
            }
        } catch (error) {
            console.error('Error viewing invoice:', error);
            NotificationManager.showToast('حدث خطأ في عرض الفاتورة', 'error');
        }
    }
}

// ===== Appointment Management =====
class AppointmentManager {
    static appointments = DataManager.getAppointments();

    static serviceMap = {
        'hair_short': { label: 'قص قصير', price: 150, key: 'hair' },
        'hair_long': { label: 'قص طويل', price: 200, key: 'hair' },
        'hair_layered': { label: 'قص متدرج', price: 180, key: 'hair' },
        'makeup_soft': { label: 'مكياج ناعم', price: 120, key: 'makeup' },
        'makeup_party': { label: 'مكياج سهرة', price: 220, key: 'makeup' },
        'makeup_bride': { label: 'مكياج عرائس', price: 450, key: 'makeup' },
        'nails_manicure': { label: 'مانيكير', price: 80, key: 'nails' },
        'nails_pedicure': { label: 'باديكير', price: 90, key: 'nails' },
        'nails_art': { label: 'تصاميم أظافر', price: 110, key: 'nails' },
        'body_massage': { label: 'مساج', price: 250, key: 'body' },
        'body_scrub': { label: 'تقشير', price: 160, key: 'body' },
        'body_skin': { label: 'عناية بالبشرة', price: 200, key: 'body' }
    };

    static addAppointment(formData) {
        try {
            const { name, phone, date, time, services } = formData;
            
            // Validation
            if (!name?.trim() || !phone?.trim() || !date || !time || !services?.length) {
                NotificationManager.showToast('رجاءً املئي كل الحقول واختر خدمة', 'error');
                return false;
            }

            // Phone validation
            if (!/^[0-9+\-\s()]+$/.test(phone)) {
                NotificationManager.showToast('رقم الجوال غير صحيح', 'error');
                return false;
            }

            // Date validation
            const appointmentDate = new Date(date + 'T' + time);
            if (appointmentDate < new Date()) {
                NotificationManager.showToast('لا يمكن حجز موعد في الماضي', 'error');
                return false;
            }

            const mappedServices = services.map(serviceKey => ({
                key: serviceKey,
                ...this.serviceMap[serviceKey]
            }));

            const totalPrice = mappedServices.reduce((sum, service) => sum + (service.price || 0), 0);
            
            const appointment = {
                id: Date.now(),
                name: name.trim(),
                phone: phone.trim(),
                date,
                time,
                services: mappedServices,
                price: totalPrice,
                createdAt: new Date().toISOString(),
                status: 'confirmed'
            };

            this.appointments.push(appointment);
            
            if (DataManager.saveAppointments(this.appointments)) {
                // إنشاء الفاتورة وإرسالها للواتساب
                InvoiceManager.generateAndSendInvoice(appointment);
                NotificationManager.showToast('تم الحجز بنجاح ✨');
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error adding appointment:', error);
            NotificationManager.showToast('حدث خطأ في الحجز', 'error');
            return false;
        }
    }

    static deleteAppointment(id) {
        return NotificationManager.showConfirmDialog(
            'هل أنت متأكد من إلغاء هذا الموعد؟',
            () => {
                const index = this.appointments.findIndex(apt => apt.id === id);
                if (index > -1) {
                    this.appointments.splice(index, 1);
                    if (DataManager.saveAppointments(this.appointments)) {
                        NotificationManager.showToast('تم إلغاء الموعد');
                    }
                }
            }
        );
    }

    static getStats() {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        
        return {
            total: this.appointments.length,
            today: this.appointments.filter(apt => apt.date === today).length,
            upcoming: this.appointments.filter(apt => new Date(apt.date + 'T' + apt.time) >= now).length,
            totalRevenue: this.appointments.reduce((sum, apt) => sum + apt.price, 0)
        };
    }
}

// ===== Authentication Manager =====
class AuthManager {
    static login(password) {
        if (password === CONFIG.ADMIN_PASSWORD) {
            sessionStorage.setItem('isAdmin', '1');
            NotificationManager.showToast('تم تسجيل الدخول بنجاح');
            return true;
        } else {
            NotificationManager.showToast('كلمة السر خاطئة', 'error');
            return false;
        }
    }

    static logout() {
        sessionStorage.removeItem('isAdmin');
        NotificationManager.showToast('تم تسجيل الخروج');
    }

    static isAuthenticated() {
        return sessionStorage.getItem('isAdmin') === '1';
    }

    static requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'admin_login.html';
            return false;
        }
        return true;
    }
}

// ===== UI Managers =====
class UIManager {
    static renderAppointmentsList() {
        const container = document.getElementById('appointmentsList');
        if (!container) return;

        container.innerHTML = '';
        
        if (AppointmentManager.appointments.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4 text-muted">
                    <p>لا توجد مواعيد محجوزة حتى الآن</p>
                    <a href="appointments.html" class="btn btn-book">احجزي موعدك الأول</a>
                </div>
            `;
            return;
        }

        const sortedAppointments = [...AppointmentManager.appointments]
            .sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));

        sortedAppointments.forEach((appointment, index) => {
            const item = document.createElement('div');
            item.className = 'list-group-item d-flex justify-content-between align-items-center';
            
            const servicesText = appointment.services.map(s => s.label).join(' + ');
            const appointmentDateTime = new Date(appointment.date + 'T' + appointment.time);
            const isPast = appointmentDateTime < new Date();
            
            if (isPast) {
                item.classList.add('table-past');
            }

            item.innerHTML = `
                <div>
                    <strong>${appointment.name}</strong>
                    <div class="text-muted small">${servicesText}</div>
                    <div class="text-muted small">${appointment.date} ${appointment.time}</div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-primary">${appointment.price} ر.س</span>
                    <button class="btn btn-sm btn-info" onclick="InvoiceManager.viewInvoice(${appointment.id})" aria-label="عرض الفاتورة" title="عرض الفاتورة">
                        📄
                    </button>
                    <button class="btn btn-sm btn-success" onclick="InvoiceManager.sendToWhatsApp(InvoiceManager.generateWhatsAppMessage(AppointmentManager.appointments.find(a => a.id === ${appointment.id})))" aria-label="إرسال للواتساب" title="إرسال للواتساب">
                        📱
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="AppointmentManager.deleteAppointment(${appointment.id})" aria-label="إلغاء الموعد">
                        إلغاء
                    </button>
                </div>
            `;

            container.appendChild(item);
            
            // Add animation
            setTimeout(() => {
                AnimationManager.slideIn(item);
            }, index * 50);
        });
    }

    static renderDashboard() {
        const tableBody = document.getElementById('dashboard-table');
        if (!tableBody) return;

        const filter = document.getElementById('filter-service')?.value || 'all';
        tableBody.innerHTML = '';

        let filteredAppointments = AppointmentManager.appointments;
        
        if (filter !== 'all') {
            filteredAppointments = AppointmentManager.appointments.filter(apt =>
                apt.services.some(service => service.key?.startsWith(filter))
            );
        }

        const sortedAppointments = filteredAppointments.sort((a, b) =>
            new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time)
        );

        sortedAppointments.forEach((appointment, index) => {
            const row = document.createElement('tr');
            const appointmentDateTime = new Date(appointment.date + 'T' + appointment.time);
            const isPast = appointmentDateTime < new Date();
            
            row.className = isPast ? 'table-past' : 'table-upcoming';
            
            row.innerHTML = `
                <td>${appointment.id}</td>
                <td>${appointment.name}</td>
                <td>${appointment.services.map(s => s.label).join(', ')}</td>
                <td>${appointment.date}</td>
                <td>${appointment.time}</td>
                <td>${appointment.price} ر.س</td>
                <td>
                    <button class="btn btn-sm btn-info me-1" onclick="InvoiceManager.viewInvoice(${appointment.id})" aria-label="عرض الفاتورة" title="عرض الفاتورة">
                        📄
                    </button>
                    <button class="btn btn-sm btn-success me-1" onclick="InvoiceManager.sendToWhatsApp(InvoiceManager.generateWhatsAppMessage(AppointmentManager.appointments.find(a => a.id === ${appointment.id})))" aria-label="إرسال للواتساب" title="إرسال للواتساب">
                        📱
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="AppointmentManager.deleteAppointment(${appointment.id})" aria-label="إلغاء الموعد">
                        إلغاء
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
            
            // Add animation
            setTimeout(() => {
                AnimationManager.slideIn(row);
            }, index * 30);
        });

        // Update stats
        this.updateStats();
    }

    static updateStats() {
        const stats = AppointmentManager.getStats();
        
        const elements = {
            'total-revenue': stats.totalRevenue,
            'today-count': stats.today,
            'upcoming-count': stats.upcoming
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
}

// ===== Form Handlers =====
class FormHandler {
    static handleBookingForm(form) {
        const formData = new FormData(form);
        const services = Array.from(form.querySelectorAll('input[name="service"]:checked'))
            .map(input => input.value);

        const appointmentData = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            date: formData.get('date'),
            time: formData.get('time'),
            services
        };

        if (AppointmentManager.addAppointment(appointmentData)) {
            form.reset();
            // Add success animation
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.classList.add('pulse-animation');
                setTimeout(() => {
                    submitButton.classList.remove('pulse-animation');
                }, 1000);
            }
        }
    }

    static handleContactForm() {
        const name = document.getElementById('cname')?.value?.trim();
        const email = document.getElementById('cemail')?.value?.trim();
        const message = document.getElementById('cmsg')?.value?.trim();

        if (!name || !email || !message) {
            NotificationManager.showToast('رجاءً املئي كل الحقول', 'error');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            NotificationManager.showToast('البريد الإلكتروني غير صحيح', 'error');
            return;
        }

        // Save contact message to local storage for admin review
        const contacts = JSON.parse(localStorage.getItem('glamour_contacts') || '[]');
        contacts.push({
            id: Date.now(),
            name,
            email,
            message,
            date: new Date().toISOString()
        });
        localStorage.setItem('glamour_contacts', JSON.stringify(contacts));

        NotificationManager.showToast('تم إرسال رسالتك بنجاح — شكراً لك! ✨');
        document.getElementById('contact-form')?.reset();
    }

    static handleAdminLogin(event) {
        event.preventDefault();
        const password = document.getElementById('admin-pass')?.value;
        
        if (AuthManager.login(password)) {
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }
    }
}

// ===== Profile Manager =====
class ProfileManager {
    static handleProfilePicUpload(file) {
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            NotificationManager.showToast('يرجى اختيار صورة صحيحة', 'error');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            NotificationManager.showToast('حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const imageData = event.target.result;
            const profilePic = document.getElementById('profile-pic');
            
            if (profilePic) {
                profilePic.src = imageData;
                AnimationManager.fadeIn(profilePic);
            }
            
            localStorage.setItem(CONFIG.STORAGE_KEYS.PROFILE_PIC, imageData);
            NotificationManager.showToast('تم تحديث الصورة الشخصية');
        };
        
        reader.onerror = () => {
            NotificationManager.showToast('حدث خطأ في تحميل الصورة', 'error');
        };
        
        reader.readAsDataURL(file);
    }

    static loadProfilePic() {
        const savedPic = localStorage.getItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
        const profilePic = document.getElementById('profile-pic');
        
        if (savedPic && profilePic) {
            profilePic.src = savedPic;
        }
    }
}

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', function() {
    // Load profile picture
    ProfileManager.loadProfilePic();

    // Booking form handler
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            event.preventDefault();
            FormHandler.handleBookingForm(this);
        });
    }

    // Admin login form handler
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', FormHandler.handleAdminLogin);
    }

    // Dashboard filter handler
    const filterSelect = document.getElementById('filter-service');
    if (filterSelect) {
        filterSelect.addEventListener('change', UIManager.renderDashboard);
    }

    // Profile picture upload handler
    const profilePicUpload = document.getElementById('upload-pic');
    if (profilePicUpload) {
        profilePicUpload.addEventListener('change', function(event) {
            const file = event.target.files[0];
            ProfileManager.handleProfilePicUpload(file);
        });
    }

    // Contact form submit button
    const contactSubmitBtn = document.querySelector('button[onclick="submitContact()"]');
    if (contactSubmitBtn) {
        contactSubmitBtn.onclick = FormHandler.handleContactForm;
    }

    // Initialize UI based on current page
    const currentPage = window.location.pathname.split('/').pop();
    
    switch (currentPage) {
        case 'appointments.html':
            UIManager.renderAppointmentsList();
            break;
        case 'dashboard.html':
            if (AuthManager.requireAuth()) {
                UIManager.renderDashboard();
            }
            break;
    }

    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add loading states to buttons
    document.querySelectorAll('button[type="submit"]').forEach(button => {
        button.addEventListener('click', function() {
            if (this.form && this.form.checkValidity()) {
                this.classList.add('loading');
                setTimeout(() => {
                    this.classList.remove('loading');
                }, 1000);
            }
        });
    });
});

// ===== Event Listeners for Data Updates =====
EventManager.on('appointmentsUpdated', function() {
    UIManager.renderAppointmentsList();
    UIManager.renderDashboard();
});

// ===== Global Functions (for backward compatibility) =====
function addBookingFromForm(form) {
    FormHandler.handleBookingForm(form);
}

function deleteAppointment(id) {
    AppointmentManager.deleteAppointment(id);
}

function submitContact() {
    FormHandler.handleContactForm();
}

function adminLoginFormSubmit(event) {
    FormHandler.handleAdminLogin(event);
}

function checkAdminAuth() {
    return AuthManager.requireAuth();
}

function updateAll() {
    UIManager.renderAppointmentsList();
    UIManager.renderDashboard();
}

// ===== Service Worker Registration (for future PWA features) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Service worker registration can be added here for offline functionality
    });
}

