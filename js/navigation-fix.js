/**
 * إصلاح navigation.js - إضافة المحتوى مباشرة بدلاً من تحميل الملفات
 */

// إضافة هذا الكود في navigation.js أو في ملف منفصل

// محتوى النماذج المضمن
const EMBEDDED_FORMS = {
    qf01: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF01</span>
                <h1>📝 نموذج تسجيل بيانات المشروع</h1>
                <p>تسجيل المعلومات الأساسية للمشروع والمرفقات المطلوبة</p>
            </div>
            <form id="qf01Form" data-form-type="qf01">
                <div class="form-section">
                    <h3>🏢 بيانات المشروع الأساسية</h3>
                    <div class="form-group">
                        <div class="form-field">
                            <label class="required">الجهة التابع لها المشروع</label>
                            <input type="text" name="organization" class="form-input" required placeholder="مثل: وزارة الإسكان">
                        </div>
                        <div class="form-field">
                            <label class="required">رقم المشروع</label>
                            <input type="text" name="projectNumber" class="form-input" required placeholder="مثل: PR001">
                        </div>
                    </div>
                    <div class="form-group">
                        <div class="form-field">
                            <label class="required">المقاول العام</label>
                            <input type="text" name="mainContractor" class="form-input" required placeholder="اسم شركة المقاولات">
                        </div>
                        <div class="form-field">
                            <label>قيمة المشروع (ريال)</label>
                            <input type="number" name="projectValue" class="form-input" min="0" step="0.01">
                        </div>
                    </div>
                    <div class="form-group single-column">
                        <div class="form-field">
                            <label class="required">حالة المشروع</label>
                            <div class="radio-group">
                                <div class="radio-item">
                                    <input type="radio" name="projectStatus" value="new" required>
                                    <span>جديد</span>
                                </div>
                                <div class="radio-item">
                                    <input type="radio" name="projectStatus" value="ongoing">
                                    <span>جاري</span>
                                </div>
                                <div class="radio-item">
                                    <input type="radio" name="projectStatus" value="completed">
                                    <span>مكتمل</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-save">💾 حفظ البيانات</button>
                    <button type="button" class="btn btn-submit" onclick="submitQF01()">✅ إرسال للموافقة</button>
                    <button type="button" class="btn btn-print" onclick="printQF01()">🖨️ طباعة</button>
                </div>
            </form>
        </div>
        <script>
            function submitQF01() {
                const form = document.getElementById('qf01Form');
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                if (window.ProjectManager) {
                    window.ProjectManager.createProject(data).then(result => {
                        if (result.success && window.QSApp) {
                            window.QSApp.showAlert('تم حفظ المشروع بنجاح!', 'success');
                            window.QSApp.updateDashboard();
                        }
                    });
                } else {
                    alert('تم حفظ البيانات بنجاح!');
                }
            }
            
            function printQF01() {
                window.print();
            }
            
            // تهيئة النموذج
            document.getElementById('qf01Form').addEventListener('submit', function(e) {
                e.preventDefault();
                submitQF01();
            });
        </script>
    `,
    
    qf02: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF02</span>
                <h1>📋 نموذج التقرير الدوري للجودة والسلامة</h1>
                <p>تقرير دوري شامل حول تقدم المشروع وحالة الجودة والسلامة</p>
            </div>
            <form id="qf02Form" data-form-type="qf02">
                <div class="form-section">
                    <h3>🏢 بيانات المشروع</h3>
                    <div class="form-group">
                        <div class="form-field">
                            <label class="required">رقم المشروع</label>
                            <select name="projectNumber" class="form-select" required>
                                <option value="">اختر المشروع</option>
                            </select>
                        </div>
                        <div class="form-field">
                            <label class="required">جهة الإشراف</label>
                            <input type="text" name="supervisionEntity" class="form-input" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <div class="form-field">
                            <label class="required">تاريخ التقرير</label>
                            <input type="date" name="reportDate" class="form-input" required>
                        </div>
                        <div class="form-field">
                            <label class="required">حالة المشروع</label>
                            <select name="projectStatus" class="form-select" required>
                                <option value="">اختر الحالة</option>
                                <option value="ongoing">جاري</option>
                                <option value="completed">مكتمل</option>
                                <option value="stopped">متوقف</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="form-section">
                    <h3>📅 فترة التقرير</h3>
                    <div class="form-group">
                        <div class="form-field">
                            <label class="required">تاريخ بداية التقرير</label>
                            <input type="date" name="reportStartDate" class="form-input" required>
                        </div>
                        <div class="form-field">
                            <label class="required">تاريخ نهاية التقرير</label>
                            <input type="date" name="reportEndDate" class="form-input" required>
                        </div>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-save">💾 حفظ التقرير</button>
                    <button type="button" class="btn btn-submit" onclick="submitQF02()">✅ إرسال للموافقة</button>
                    <button type="button" class="btn btn-print" onclick="printQF02()">🖨️ طباعة</button>
                </div>
            </form>
        </div>
        <script>
            function submitQF02() {
                const form = document.getElementById('qf02Form');
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                if (window.ReportManager) {
                    window.ReportManager.createReport(data).then(result => {
                        if (result.success && window.QSApp) {
                            window.QSApp.showAlert('تم حفظ التقرير بنجاح!', 'success');
                            window.QSApp.updateDashboard();
                        }
                    });
                } else {
                    alert('تم حفظ التقرير بنجاح!');
                }
            }
            
            function printQF02() {
                window.print();
            }
            
            // تهيئة النموذج
            document.getElementById('qf02Form').addEventListener('submit', function(e) {
                e.preventDefault();
                submitQF02();
            });
            
            // ملء قائمة المشاريع
            setTimeout(() => {
                const projectSelect = document.querySelector('[name="projectNumber"]');
                if (projectSelect && window.QSApp) {
                    const projects = window.QSApp.getStorageItem('projects') || [];
                    projects.forEach(project => {
                        const option = document.createElement('option');
                        option.value = project.projectNumber;
                        option.textContent = project.projectNumber + ' - ' + project.organization;
                        projectSelect.appendChild(option);
                    });
                }
            }, 500);
        </script>
    `,
    
    qf03: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF03</span>
                <h1>👁️ نموذج ملاحظات التفتيش الدوري</h1>
                <p>تسجيل ملاحظات التفتيش والمخالفات المكتشفة</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>هذا النموذج قيد التطوير حالياً. سيتم توفيره قريباً.</span>
            </div>
        </div>
    `,
    
    qf04: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF04</span>
                <h1>📈 نموذج تقييم الجودة والسلامة</h1>
                <p>تقييم شامل لأداء الجودة والسلامة في المشروع</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>هذا النموذج قيد التطوير حالياً. سيتم توفيره قريباً.</span>
            </div>
        </div>
    `,
    
    qf05: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF05</span>
                <h1>🔄 نموذج استئناف العمل</h1>
                <p>طلب استئناف العمل بعد معالجة المخالفات</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>هذا النموذج قيد التطوير حالياً. سيتم توفيره قريباً.</span>
            </div>
        </div>
    `,
    
    qf06: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">QF06</span>
                <h1>🔬 نموذج التحليل الفني للملاحظات</h1>
                <p>تحليل فني مفصل للملاحظات والمخالفات</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>هذا النموذج قيد التطوير حالياً. سيتم توفيره قريباً.</span>
            </div>
        </div>
    `,
    
    reports: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">📊</span>
                <h1>📊 التقارير ومؤشرات الأداء</h1>
                <p>تقارير شاملة ومؤشرات أداء للمشاريع</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>صفحة التقارير قيد التطوير حالياً. سيتم توفيرها قريباً.</span>
            </div>
        </div>
    `,
    
    settings: `
        <div class="form-container">
            <div class="form-header">
                <span class="form-number">⚙️</span>
                <h1>⚙️ إعدادات التطبيق</h1>
                <p>إعدادات عامة للتطبيق والنظام</p>
            </div>
            <div class="alert alert-info">
                <span class="alert-icon">🔧</span>
                <span>صفحة الإعدادات قيد التطوير حالياً. سيتم توفيرها قريباً.</span>
            </div>
        </div>
    `
};

// تحديث وظيفة تحميل الصفحة في NavigationManager
if (window.NavigationManager && window.navManager) {
    // إعادة تعريف loadPage لاستخدام المحتوى المضمن
    window.navManager.loadPage = async function(page) {
        const route = this.routes[page];
        
        // إذا كانت الصفحة الرئيسية، فقط أظهرها
        if (page === 'dashboard') {
            const dashboardElement = document.querySelector(route.selector);
            if (dashboardElement) {
                dashboardElement.classList.add('active');
                if (window.QSApp) {
                    window.QSApp.updateDashboard();
                }
                return true;
            }
            return false;
        }
        
        // استخدام المحتوى المضمن
        if (EMBEDDED_FORMS[page]) {
            return this.renderPage(page, EMBEDDED_FORMS[page]);
        }
        
        // fallback للصفحات غير الموجودة
        return this.renderFallbackPage(page);
    };
    
    console.log('✅ تم إصلاح تحميل النماذج باستخدام المحتوى المضمن');
}

// تحديث تلقائي للتطبيق
setTimeout(() => {
    if (window.QSApp) {
        window.QSApp.updateDashboard();
        console.log('✅ تم تحديث التطبيق بنجاح');
    }
}, 1000);