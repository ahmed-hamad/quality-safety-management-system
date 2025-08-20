/**
 * ===================================
 * نظام إدارة الجودة والسلامة - التنقل والصفحات
 * الملف: js/navigation.js
 * ===================================
 */

/**
 * فئة إدارة التنقل
 */
class NavigationManager {
    constructor() {
        this.currentPage = 'dashboard';
        this.pageHistory = ['dashboard'];
        this.maxHistoryLength = 10;
        
        // مسارات الصفحات والنماذج
        this.routes = {
            dashboard: {
                title: 'لوحة التحكم',
                icon: '📊',
                selector: '#dashboard'
            },
            qf01: {
                title: 'QF01 - تسجيل المشروع',
                icon: '📝',
                file: 'pages/qf01-project-registration.html',
                selector: '#formContainer'
            },
            qf02: {
                title: 'QF02 - التقرير الدوري',
                icon: '📋',
                file: 'pages/qf02-periodic-report.html',
                selector: '#formContainer'
            },
            qf03: {
                title: 'QF03 - ملاحظات التفتيش',
                icon: '👁️',
                file: 'pages/qf03-inspection-observations.html',
                selector: '#formContainer'
            },
            qf04: {
                title: 'QF04 - تقييم الجودة',
                icon: '📈',
                file: 'pages/qf04-quality-evaluation.html',
                selector: '#formContainer'
            },
            qf05: {
                title: 'QF05 - استئناف العمل',
                icon: '🔄',
                file: 'pages/qf05-work-resumption.html',
                selector: '#formContainer'
            },
            qf06: {
                title: 'QF06 - التحليل الفني',
                icon: '🔬',
                file: 'pages/qf06-technical-analysis.html',
                selector: '#formContainer'
            },
            reports: {
                title: 'التقارير ومؤشرات الأداء',
                icon: '📊',
                file: 'pages/reports.html',
                selector: '#formContainer'
            },
            settings: {
                title: 'الإعدادات',
                icon: '⚙️',
                file: 'pages/settings.html',
                selector: '#formContainer'
            }
        };
        
        // تخزين مؤقت للصفحات المحملة
        this.pageCache = new Map();
        
        this.init();
    }
    
    /**
     * تهيئة نظام التنقل
     */
    init() {
        this.bindNavigationEvents();
        this.updatePageTitle();
        console.log('✅ تم تهيئة نظام التنقل');
    }
    
    /**
     * ربط أحداث التنقل
     */
    bindNavigationEvents() {
        // أحداث شريط التنقل
        document.addEventListener('click', (e) => {
            const navItem = e.target.closest('.nav-item');
            if (navItem) {
                const page = this.getPageFromNavItem(navItem);
                if (page) {
                    this.navigateTo(page);
                }
            }
        });
        
        // أحداث الأزرار السريعة
        document.addEventListener('click', (e) => {
            const actionCard = e.target.closest('.action-card');
            if (actionCard) {
                const page = this.getPageFromActionCard(actionCard);
                if (page) {
                    this.navigateTo(page);
                }
            }
        });
        
        // معالجة أزرار الرجوع والأمام
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.navigateTo(e.state.page, false);
            }
        });
        
        // اختصارات لوحة المفاتيح للتنقل
        document.addEventListener('keydown', (e) => {
            this.handleNavigationKeyboard(e);
        });
    }
    
    /**
     * التنقل إلى صفحة محددة
     */
    async navigateTo(page, addToHistory = true) {
        if (!this.routes[page]) {
            console.error(`الصفحة غير موجودة: ${page}`);
            return false;
        }
        
        try {
            // إظهار شاشة التحميل
            if (window.QSApp) {
                window.QSApp.showLoading(`جاري تحميل ${this.routes[page].title}...`);
            }
            
            // إخفاء جميع الصفحات
            this.hideAllPages();
            
            // تحديث شريط التنقل
            this.updateNavigationBar(page);
            
            // تحميل الصفحة
            const success = await this.loadPage(page);
            
            if (success) {
                // تحديث التاريخ
                if (addToHistory) {
                    this.addToHistory(page);
                }
                
                // تحديث عنوان الصفحة
                this.updatePageTitle(page);
                
                // تحديث URL
                this.updateURL(page);
                
                // تشغيل أحداث ما بعد التحميل
                this.onPageLoaded(page);
                
                this.currentPage = page;
                
                console.log(`✅ تم التنقل إلى: ${page}`);
            }
            
        } catch (error) {
            console.error(`خطأ في التنقل إلى ${page}:`, error);
            this.showError(`فشل في تحميل ${this.routes[page].title}`);
        } finally {
            // إخفاء شاشة التحميل
            if (window.QSApp) {
                window.QSApp.hideLoading();
            }
        }
        
        return true;
    }
    
    /**
     * تحميل صفحة محددة
     */
    async loadPage(page) {
        const route = this.routes[page];
        
        // إذا كانت الصفحة الرئيسية، فقط أظهرها
        if (page === 'dashboard') {
            const dashboardElement = document.querySelector(route.selector);
            if (dashboardElement) {
                dashboardElement.classList.add('active');
                // تحديث لوحة التحكم
                if (window.QSApp) {
                    window.QSApp.updateDashboard();
                }
                return true;
            }
            return false;
        }
        
        // التحقق من التخزين المؤقت
        if (this.pageCache.has(page)) {
            const cachedContent = this.pageCache.get(page);
            return this.renderPage(page, cachedContent);
        }
        
        // تحميل الصفحة من الملف
        if (route.file) {
            try {
                const response = await fetch(route.file);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                
                const content = await response.text();
                
                // حفظ في التخزين المؤقت
                this.pageCache.set(page, content);
                
                return this.renderPage(page, content);
                
            } catch (error) {
                console.error(`فشل في تحميل ${route.file}:`, error);
                return this.renderFallbackPage(page);
            }
        }
        
        return false;
    }
    
    /**
     * عرض محتوى الصفحة
     */
    renderPage(page, content) {
        const route = this.routes[page];
        const container = document.querySelector(route.selector);
        
        if (container) {
            container.innerHTML = content;
            container.classList.add('active');
            
            // تهيئة أحداث الصفحة الجديدة
            this.initializePageEvents(page);
            
            return true;
        }
        
        return false;
    }
    
    /**
     * عرض صفحة احتياطية في حالة فشل التحميل
     */
    renderFallbackPage(page) {
        const route = this.routes[page];
        const container = document.querySelector(route.selector);
        
        if (container) {
            container.innerHTML = `
                <div class="form-container">
                    <div class="form-header">
                        <span class="form-number">${page.toUpperCase()}</span>
                        <h1>${route.icon} ${route.title}</h1>
                        <p>الصفحة قيد التطوير</p>
                    </div>
                    <div class="form-section">
                        <div class="alert alert-info">
                            <span class="alert-icon">ℹ️</span>
                            <span>هذه الصفحة قيد التطوير حالياً. سيتم توفيرها قريباً.</span>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="navigateTo('dashboard')">
                                <i class="icon">🏠</i>
                                العودة للرئيسية
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.classList.add('active');
            return true;
        }
        
        return false;
    }
    
    /**
     * إخفاء جميع الصفحات
     */
    hideAllPages() {
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
    }
    
    /**
     * تحديث شريط التنقل
     */
    updateNavigationBar(activePage) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // البحث عن العنصر المطابق وتفعيله
        document.querySelectorAll('.nav-item').forEach(item => {
            const page = this.getPageFromNavItem(item);
            if (page === activePage) {
                item.classList.add('active');
            }
        });
    }
    
    /**
     * الحصول على اسم الصفحة من عنصر التنقل
     */
    getPageFromNavItem(navItem) {
        const onclick = navItem.getAttribute('onclick');
        if (onclick) {
            const match = onclick.match(/(?:openForm|openPage|showDashboard)\('?(\w+)'?\)/);
            if (match) {
                return match[1] === 'dashboard' ? 'dashboard' : match[1];
            }
        }
        
        // التحقق من data attributes
        return navItem.getAttribute('data-page');
    }
    
    /**
     * الحصول على اسم الصفحة من بطاقة الإجراء
     */
    getPageFromActionCard(actionCard) {
        const onclick = actionCard.getAttribute('onclick');
        if (onclick) {
            const match = onclick.match(/(?:openForm|openPage)\('?(\w+)'?\)/);
            if (match) {
                return match[1];
            }
        }
        
        return actionCard.getAttribute('data-page');
    }
    
    /**
     * تحديث عنوان الصفحة
     */
    updatePageTitle(page = this.currentPage) {
        const route = this.routes[page];
        if (route) {
            document.title = `${route.title} - ${APP_CONFIG.name}`;
        }
    }
    
    /**
     * تحديث URL
     */
    updateURL(page) {
        const url = page === 'dashboard' ? '/' : `/${page}`;
        window.history.pushState({ page }, '', url);
    }
    
    /**
     * إضافة صفحة لتاريخ التصفح
     */
    addToHistory(page) {
        this.pageHistory.push(page);
        
        // الحفاظ على حد أقصى للتاريخ
        if (this.pageHistory.length > this.maxHistoryLength) {
            this.pageHistory.shift();
        }
    }
    
    /**
     * العودة للصفحة السابقة
     */
    goBack() {
        if (this.pageHistory.length > 1) {
            this.pageHistory.pop(); // إزالة الصفحة الحالية
            const previousPage = this.pageHistory.pop(); // الحصول على السابقة
            this.navigateTo(previousPage);
        }
    }
    
    /**
     * تهيئة أحداث الصفحة الجديدة
     */
    initializePageEvents(page) {
        // تهيئة النماذج
        this.initializeForms();
        
        // تهيئة أزرار الإجراءات
        this.initializeActionButtons();
        
        // تهيئة رفع الملفات
        this.initializeFileUploads();
        
        // تهيئة الجداول التفاعلية
        this.initializeInteractiveTables();
        
        // تشغيل تهيئة خاصة بالصفحة
        this.runPageSpecificInit(page);
        
        console.log(`✅ تم تهيئة أحداث الصفحة: ${page}`);
    }
    
    /**
     * تهيئة النماذج
     */
    initializeForms() {
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmission(form);
            });
        });
    }
    
    /**
     * تهيئة أزرار الإجراءات
     */
    initializeActionButtons() {
        // أزرار الحفظ
        document.querySelectorAll('.btn-save').forEach(btn => {
            btn.addEventListener('click', () => this.handleSave());
        });
        
        // أزرار الإرسال للموافقة
        document.querySelectorAll('.btn-submit').forEach(btn => {
            btn.addEventListener('click', () => this.handleSubmitForApproval());
        });
        
        // أزرار الطباعة
        document.querySelectorAll('.btn-print').forEach(btn => {
            btn.addEventListener('click', () => this.handlePrint());
        });
        
        // أزرار إعادة التعيين
        document.querySelectorAll('.btn-reset').forEach(btn => {
            btn.addEventListener('click', () => this.handleReset());
        });
    }
    
    /**
     * تهيئة رفع الملفات
     */
    initializeFileUploads() {
        document.querySelectorAll('.file-upload-area').forEach(area => {
            const input = area.querySelector('.file-upload-input');
            
            if (input) {
                // النقر لاختيار الملفات
                area.addEventListener('click', () => input.click());
                
                // السحب والإفلات
                area.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    area.classList.add('dragover');
                });
                
                area.addEventListener('dragleave', () => {
                    area.classList.remove('dragover');
                });
                
                area.addEventListener('drop', (e) => {
                    e.preventDefault();
                    area.classList.remove('dragover');
                    this.handleFileUpload(input, e.dataTransfer.files);
                });
                
                // تغيير الملفات
                input.addEventListener('change', () => {
                    this.handleFileUpload(input, input.files);
                });
            }
        });
    }
    
    /**
     * تهيئة الجداول التفاعلية
     */
    initializeInteractiveTables() {
        document.querySelectorAll('.table-input').forEach(input => {
            input.addEventListener('change', () => {
                this.calculateTableTotals(input);
            });
        });
    }
    
    /**
     * تشغيل تهيئة خاصة بالصفحة
     */
    runPageSpecificInit(page) {
        const initFunction = `init${page.toUpperCase()}Page`;
        if (typeof window[initFunction] === 'function') {
            window[initFunction]();
        }
    }
    
    /**
     * معالجة اختصارات لوحة المفاتيح للتنقل
     */
    handleNavigationKeyboard(e) {
        // Alt + 1-9 للتنقل السريع
        if (e.altKey && e.key >= '1' && e.key <= '9') {
            e.preventDefault();
            const pageIndex = parseInt(e.key) - 1;
            const pages = Object.keys(this.routes);
            if (pages[pageIndex]) {
                this.navigateTo(pages[pageIndex]);
            }
        }
        
        // Alt + ArrowLeft للعودة
        if (e.altKey && e.key === 'ArrowLeft') {
            e.preventDefault();
            this.goBack();
        }
    }
    
    /**
     * معالجة إرسال النماذج
     */
    handleFormSubmission(form) {
        console.log('تم إرسال النموذج:', form);
        if (window.QSApp) {
            window.QSApp.showAlert('تم حفظ البيانات بنجاح', 'success');
        }
    }
    
    /**
     * معالجة الحفظ
     */
    handleSave() {
        console.log('حفظ البيانات...');
        if (window.QSApp) {
            window.QSApp.showAlert('تم الحفظ بنجاح', 'success');
        }
    }
    
    /**
     * معالجة الإرسال للموافقة
     */
    handleSubmitForApproval() {
        console.log('إرسال للموافقة...');
        if (window.QSApp) {
            window.QSApp.showAlert('تم إرسال النموذج للموافقة', 'info');
        }
    }
    
    /**
     * معالجة الطباعة
     */
    handlePrint() {
        console.log('طباعة الصفحة...');
        window.print();
    }
    
    /**
     * معالجة إعادة التعيين
     */
    handleReset() {
        if (confirm('هل تريد إعادة تعيين جميع البيانات؟')) {
            document.querySelectorAll('form').forEach(form => form.reset());
            if (window.QSApp) {
                window.QSApp.showAlert('تم إعادة تعيين النموذج', 'warning');
            }
        }
    }
    
    /**
     * معالجة رفع الملفات
     */
    handleFileUpload(input, files) {
        console.log('رفع الملفات:', files);
        // سيتم تطوير معالجة الملفات لاحقاً
    }
    
    /**
     * حساب مجاميع الجداول
     */
    calculateTableTotals(changedInput) {
        // سيتم تطوير حساب المجاميع لاحقاً
        console.log('حساب المجاميع للجدول');
    }
    
    /**
     * عرض رسالة خطأ
     */
    showError(message) {
        if (window.QSApp) {
            window.QSApp.showAlert(message, 'error');
        } else {
            alert(message);
        }
    }
    
    /**
     * أحداث ما بعد تحميل الصفحة
     */
    onPageLoaded(page) {
        // تحديث تركيز الصفحة
        const firstInput = document.querySelector(`${this.routes[page].selector} input, ${this.routes[page].selector} textarea`);
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
        
        // إضافة نشاط جديد
        if (page !== 'dashboard' && window.QSApp) {
            this.addNavigationActivity(page);
        }
    }
    
    /**
     * إضافة نشاط التنقل
     */
    addNavigationActivity(page) {
        const route = this.routes[page];
        const activity = {
            id: window.QSApp.generateId(),
            type: 'page_visited',
            title: `تم فتح ${route.title}`,
            description: `تم الوصول إلى صفحة ${route.title}`,
            timestamp: new Date().toISOString(),
            status: 'info'
        };
        
        const activities = window.QSApp.getStorageItem('activities') || [];
        activities.unshift(activity);
        
        // الاحتفاظ بآخر 50 نشاط فقط
        if (activities.length > 50) {
            activities.splice(50);
        }
        
        window.QSApp.setStorageItem('activities', activities);
    }
}

// إنشاء مثيل إدارة التنقل
const navigationManager = new NavigationManager();

// تصدير الوظائف للاستخدام العام
window.navigateTo = (page) => navigationManager.navigateTo(page);
window.openForm = (formId) => navigationManager.navigateTo(formId);
window.openPage = (pageId) => navigationManager.navigateTo(pageId);
window.showDashboard = () => navigationManager.navigateTo('dashboard');
window.goBack = () => navigationManager.goBack();

// تصدير المتغيرات
window.NavigationManager = NavigationManager;
window.navManager = navigationManager;

console.log('✅ تم تحميل نظام التنقل');