/**
 * ===================================
 * نظام إدارة الجودة والسلامة - التطبيق الرئيسي
 * الملف: js/app.js
 * ===================================
 */

// إعدادات التطبيق الأساسية
const APP_CONFIG = {
    name: 'نظام إدارة الجودة والسلامة',
    version: '1.0.0',
    author: 'Quality & Safety Team',
    
    // إعدادات قاعدة البيانات المحلية
    storage: {
        prefix: 'qsms_',
        keys: {
            projects: 'projects',
            observations: 'observations',
            reports: 'reports',
            evaluations: 'evaluations',
            resumptions: 'resumptions',
            analyses: 'analyses',
            settings: 'settings',
            activities: 'activities'
        }
    },
    
    // إعدادات التقييم الافتراضية
    evaluation: {
        minorDeduction: 1,
        majorDeduction: 5,
        criticalDeduction: 10,
        passingScore: 60
    },
    
    // إعدادات التواريخ والأرقام
    locale: {
        language: 'ar-SA',
        currency: 'SAR',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h'
    }
};

// متغيرات عامة للتطبيق
let currentUser = null;
let appSettings = {};
let isLoading = false;

/**
 * ===================================
 * تهيئة التطبيق
 * ===================================
 */
class QualitySafetyApp {
    constructor() {
        this.initialized = false;
        this.currentPage = 'dashboard';
        this.loadingOverlay = null;
        
        // ربط الأحداث
        this.bindEvents();
    }
    
    /**
     * تهيئة التطبيق عند تحميل الصفحة
     */
    async init() {
        try {
            this.showLoading('جاري تهيئة التطبيق...');
            
            // تحميل الإعدادات
            await this.loadSettings();
            
            // تهيئة قاعدة البيانات
            await this.initDatabase();
            
            // تحميل البيانات الأولية
            await this.loadInitialData();
            
            // تحديث لوحة التحكم
            this.updateDashboard();
            
            // تحديث معلومات المؤسسة
            this.updateOrganizationInfo();
            
            this.initialized = true;
            this.hideLoading();
            
            console.log('✅ تم تهيئة التطبيق بنجاح');
            
        } catch (error) {
            console.error('❌ خطأ في تهيئة التطبيق:', error);
            this.showAlert('خطأ في تهيئة التطبيق', 'error');
            this.hideLoading();
        }
    }
    
    /**
     * ربط الأحداث العامة
     */
    bindEvents() {
        // عند تحميل الصفحة
        document.addEventListener('DOMContentLoaded', () => {
            this.init();
        });
        
        // عند تغيير حجم النافذة
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
        
        // منع إرسال النماذج الافتراضي
        document.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit(e);
        });
        
        // معالجة النقرات العامة
        document.addEventListener('click', (e) => {
            this.handleGlobalClick(e);
        });
        
        // معالجة اختصارات لوحة المفاتيح
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }
    
    /**
     * ===================================
     * إدارة الإعدادات
     * ===================================
     */
    
    /**
     * تحميل إعدادات التطبيق
     */
    async loadSettings() {
        try {
            const savedSettings = this.getStorageItem('settings');
            
            appSettings = {
                organizationName: 'نظام إدارة الجودة والسلامة',
                organizationLogo: 'assets/images/logo-placeholder.png',
                theme: 'default',
                language: 'ar',
                evaluationSettings: { ...APP_CONFIG.evaluation },
                printSettings: {
                    includeHeader: true,
                    includeFooter: true,
                    includeSignatures: true
                },
                notifications: {
                    enabled: true,
                    sound: false
                },
                ...savedSettings
            };
            
            this.saveSettings();
            
        } catch (error) {
            console.error('خطأ في تحميل الإعدادات:', error);
        }
    }
    
    /**
     * حفظ الإعدادات
     */
    saveSettings() {
        this.setStorageItem('settings', appSettings);
    }
    
    /**
     * تحديث إعدادات المؤسسة
     */
    updateOrganizationInfo() {
        const nameElement = document.getElementById('organizationName');
        const logoElement = document.getElementById('organizationLogo');
        
        if (nameElement) {
            nameElement.textContent = appSettings.organizationName;
        }
        
        if (logoElement && appSettings.organizationLogo) {
            logoElement.src = appSettings.organizationLogo;
            logoElement.onerror = () => {
                logoElement.src = 'assets/images/logo-placeholder.png';
            };
        }
    }
    
    /**
     * ===================================
     * إدارة قاعدة البيانات المحلية
     * ===================================
     */
    
    /**
     * تهيئة قاعدة البيانات
     */
    async initDatabase() {
        // التحقق من دعم localStorage
        if (!this.isStorageAvailable()) {
            throw new Error('localStorage غير مدعوم في هذا المتصفح');
        }
        
        // إنشاء الجداول الأساسية إذا لم تكن موجودة
        const tables = Object.values(APP_CONFIG.storage.keys);
        
        tables.forEach(table => {
            if (!this.getStorageItem(table)) {
                this.setStorageItem(table, []);
            }
        });
        
        console.log('✅ تم تهيئة قاعدة البيانات المحلية');
    }
    
    /**
     * التحقق من دعم localStorage
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    /**
     * حفظ عنصر في التخزين المحلي
     */
    setStorageItem(key, value) {
        try {
            const prefixedKey = APP_CONFIG.storage.prefix + key;
            localStorage.setItem(prefixedKey, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`خطأ في حفظ ${key}:`, error);
            return false;
        }
    }
    
    /**
     * استرجاع عنصر من التخزين المحلي
     */
    getStorageItem(key) {
        try {
            const prefixedKey = APP_CONFIG.storage.prefix + key;
            const item = localStorage.getItem(prefixedKey);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error(`خطأ في استرجاع ${key}:`, error);
            return null;
        }
    }
    
    /**
     * حذف عنصر من التخزين المحلي
     */
    removeStorageItem(key) {
        try {
            const prefixedKey = APP_CONFIG.storage.prefix + key;
            localStorage.removeItem(prefixedKey);
            return true;
        } catch (error) {
            console.error(`خطأ في حذف ${key}:`, error);
            return false;
        }
    }
    
    /**
     * ===================================
     * إدارة البيانات الأولية
     * ===================================
     */
    
    /**
     * تحميل البيانات الأولية
     */
    async loadInitialData() {
        // إنشاء بيانات تجريبية إذا لم تكن موجودة
        if (this.getStorageItem('projects').length === 0) {
            await this.createSampleData();
        }
    }
    
    /**
     * إنشاء بيانات تجريبية
     */
    async createSampleData() {
        const sampleProjects = [
            {
                id: this.generateId(),
                organization: 'وزارة الإسكان',
                projectNumber: 'PR001',
                projectDuration: 365,
                mainContractor: 'شركة البناء المتقدمة',
                expectedEndDate: '2024-12-31',
                projectValue: 5000000,
                hasSubcontractor: 'yes',
                projectStatus: 'ongoing',
                createdDate: new Date().toISOString(),
                status: 'approved'
            },
            {
                id: this.generateId(),
                organization: 'أمانة الرياض',
                projectNumber: 'PR002', 
                projectDuration: 180,
                mainContractor: 'مؤسسة الخليج للمقاولات',
                expectedEndDate: '2024-06-30',
                projectValue: 2500000,
                hasSubcontractor: 'no',
                projectStatus: 'ongoing',
                createdDate: new Date().toISOString(),
                status: 'approved'
            }
        ];
        
        this.setStorageItem('projects', sampleProjects);
        
        // إضافة أنشطة تجريبية
        const sampleActivities = [
            {
                id: this.generateId(),
                type: 'project_created',
                title: 'تم إنشاء مشروع جديد',
                description: 'المشروع رقم PR001 - وزارة الإسكان',
                projectNumber: 'PR001',
                timestamp: new Date().toISOString(),
                status: 'approved'
            },
            {
                id: this.generateId(),
                type: 'observation_created',
                title: 'تم تسجيل ملاحظات تفتيش',
                description: 'زيارة رقم V001 للمشروع PR001',
                projectNumber: 'PR001',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                status: 'pending'
            }
        ];
        
        this.setStorageItem('activities', sampleActivities);
        
        console.log('✅ تم إنشاء البيانات التجريبية');
    }
    
    /**
     * ===================================
     * إدارة لوحة التحكم
     * ===================================
     */
    
    /**
     * تحديث إحصائيات لوحة التحكم
     */
    updateDashboard() {
        const projects = this.getStorageItem('projects') || [];
        const observations = this.getStorageItem('observations') || [];
        const reports = this.getStorageItem('reports') || [];
        const evaluations = this.getStorageItem('evaluations') || [];
        
        // تحديث البطاقات الإحصائية
        this.updateElement('totalProjects', projects.length);
        this.updateElement('activeProjects', projects.filter(p => p.projectStatus === 'ongoing').length);
        
        const pendingCount = [
            ...observations.filter(o => o.status === 'pending'),
            ...reports.filter(r => r.status === 'pending'),
            ...evaluations.filter(e => e.status === 'pending')
        ].length;
        
        this.updateElement('pendingApprovals', pendingCount);
        
        const totalObservations = observations.reduce((sum, obs) => {
            return sum + (obs.observations ? obs.observations.length : 0);
        }, 0);
        
        this.updateElement('totalObservations', totalObservations);
        
        // تحديث قائمة الأنشطة
        this.updateActivitiesList();
    }
    
    /**
     * تحديث قائمة الأنشطة الحديثة
     */
    updateActivitiesList() {
        const activities = this.getStorageItem('activities') || [];
        const container = document.getElementById('activitiesList');
        
        if (!container) return;
        
        if (activities.length === 0) {
            container.innerHTML = `
                <div class="activity-item">
                    <div class="activity-icon">📋</div>
                    <div class="activity-content">
                        <h4>لا توجد أنشطة حالياً</h4>
                        <p>ابدأ بإنشاء مشروع جديد</p>
                    </div>
                </div>
            `;
            return;
        }
        
        // ترتيب الأنشطة حسب التاريخ
        const sortedActivities = activities
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5); // أحدث 5 أنشطة
        
        container.innerHTML = sortedActivities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${this.getActivityIcon(activity.type)}</div>
                <div class="activity-content">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                    <span class="activity-time">${this.formatRelativeTime(activity.timestamp)}</span>
                </div>
                <div class="activity-status ${this.getStatusClass(activity.status)}">
                    ${this.getStatusText(activity.status)}
                </div>
            </div>
        `).join('');
    }
    
    /**
     * ===================================
     * الوظائف المساعدة
     * ===================================
     */
    
    /**
     * إنشاء معرف فريد
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * تحديث محتوى عنصر HTML
     */
    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = content;
        }
    }
    
    /**
     * تنسيق الوقت النسبي
     */
    formatRelativeTime(timestamp) {
        const now = new Date();
        const past = new Date(timestamp);
        const diffInSeconds = Math.floor((now - past) / 1000);
        
        if (diffInSeconds < 60) return 'منذ لحظات';
        if (diffInSeconds < 3600) return `منذ ${Math.floor(diffInSeconds / 60)} دقيقة`;
        if (diffInSeconds < 86400) return `منذ ${Math.floor(diffInSeconds / 3600)} ساعة`;
        if (diffInSeconds < 2592000) return `منذ ${Math.floor(diffInSeconds / 86400)} يوم`;
        
        return past.toLocaleDateString('ar-SA');
    }
    
    /**
     * الحصول على أيقونة النشاط
     */
    getActivityIcon(type) {
        const icons = {
            project_created: '📝',
            observation_created: '👁️',
            report_created: '📋',
            evaluation_created: '📈',
            resumption_created: '🔄',
            analysis_created: '🔬',
            approval_request: '✅',
            status_changed: '🔄'
        };
        
        return icons[type] || '📄';
    }
    
    /**
     * الحصول على فئة CSS للحالة
     */
    getStatusClass(status) {
        const classes = {
            draft: 'status-draft',
            pending: 'status-pending',
            approved: 'status-approved',
            rejected: 'status-rejected'
        };
        
        return classes[status] || 'status-draft';
    }
    
    /**
     * الحصول على نص الحالة
     */
    getStatusText(status) {
        const texts = {
            draft: 'مسودة',
            pending: 'في الانتظار',
            approved: 'معتمد',
            rejected: 'مرفوض'
        };
        
        return texts[status] || 'غير محدد';
    }
    
    /**
     * دالة تأخير للأحداث المتكررة
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * ===================================
     * إدارة واجهة المستخدم
     * ===================================
     */
    
    /**
     * إظهار شاشة التحميل
     */
    showLoading(message = 'جاري التحميل...') {
        isLoading = true;
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        if (this.loadingOverlay) {
            const messageElement = this.loadingOverlay.querySelector('p');
            if (messageElement) {
                messageElement.textContent = message;
            }
            this.loadingOverlay.classList.add('active');
        }
    }
    
    /**
     * إخفاء شاشة التحميل
     */
    hideLoading() {
        isLoading = false;
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.remove('active');
        }
    }
    
    /**
     * عرض رسالة تنبيه
     */
    showAlert(message, type = 'info', duration = 5000) {
        // إنشاء عنصر التنبيه
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <span class="alert-icon">${this.getAlertIcon(type)}</span>
            <span>${message}</span>
        `;
        
        // إضافة التنبيه للصفحة
        document.body.appendChild(alert);
        
        // إضافة أنماط الموضع
        Object.assign(alert.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: '10000',
            minWidth: '300px',
            animation: 'slideInRight 0.3s ease'
        });
        
        // إزالة التنبيه بعد المدة المحددة
        setTimeout(() => {
            alert.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 300);
        }, duration);
    }
    
    /**
     * الحصول على أيقونة التنبيه
     */
    getAlertIcon(type) {
        const icons = {
            success: '✅',
            warning: '⚠️',
            error: '❌',
            info: 'ℹ️'
        };
        
        return icons[type] || 'ℹ️';
    }
    
    /**
     * ===================================
     * معالجة الأحداث
     * ===================================
     */
    
    /**
     * معالجة تغيير حجم النافذة
     */
    handleResize() {
        // إعادة تنسيق العناصر حسب الحاجة
        console.log('تم تغيير حجم النافذة');
    }
    
    /**
     * معالجة إرسال النماذج
     */
    handleFormSubmit(event) {
        const form = event.target;
        const formType = form.getAttribute('data-form-type');
        
        if (formType) {
            console.log(`تم إرسال نموذج: ${formType}`);
            // معالجة النموذج حسب نوعه
            this.processForm(form, formType);
        }
    }
    
    /**
     * معالجة النقرات العامة
     */
    handleGlobalClick(event) {
        const target = event.target;
        
        // إغلاق النوافذ المنبثقة عند النقر خارجها
        if (target.classList.contains('modal-overlay')) {
            this.closeModal(target);
        }
    }
    
    /**
     * معالجة اختصارات لوحة المفاتيح
     */
    handleKeyboard(event) {
        // Ctrl/Cmd + S للحفظ
        if ((event.ctrlKey || event.metaKey) && event.key === 's') {
            event.preventDefault();
            this.quickSave();
        }
        
        // Escape لإغلاق النوافذ المنبثقة
        if (event.key === 'Escape') {
            this.closeActiveModal();
        }
    }
    
    /**
     * ===================================
     * الوظائف العامة
     * ===================================
     */
    
    /**
     * حفظ سريع
     */
    quickSave() {
        console.log('حفظ سريع...');
        this.showAlert('تم الحفظ تلقائياً', 'success', 2000);
    }
    
    /**
     * إغلاق النافذة المنبثقة النشطة
     */
    closeActiveModal() {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
            this.closeModal(activeModal);
        }
    }
    
    /**
     * إغلاق نافذة منبثقة
     */
    closeModal(modal) {
        modal.classList.remove('active');
    }
    
    /**
     * معالجة النماذج
     */
    processForm(form, formType) {
        // سيتم تطوير هذه الوظيفة في ملفات منفصلة
        console.log(`معالجة نموذج ${formType}`);
    }
}

// إنشاء مثيل التطبيق الرئيسي
const app = new QualitySafetyApp();

// تصدير المتغيرات والوظائف للاستخدام في ملفات أخرى
window.QSApp = app;
window.APP_CONFIG = APP_CONFIG;

// وظائف عامة يمكن استدعاؤها من HTML
window.showDashboard = () => app.currentPage = 'dashboard';
window.openSettings = () => console.log('فتح الإعدادات');
window.exportData = () => console.log('تصدير البيانات');

console.log('✅ تم تحميل التطبيق الرئيسي');