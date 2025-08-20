/**
 * ===================================
 * سكريبت إصلاح وتحديث التطبيق
 * ===================================
 */

// إصلاح الوظائف المفقودة والتأكد من عمل التطبيق
(function() {
    'use strict';
    
    console.log('🔧 بدء إصلاح التطبيق...');
    
    // التأكد من وجود المتغيرات الأساسية
    if (!window.QSApp) {
        console.error('❌ QSApp غير موجود');
        return;
    }
    
    // إصلاح وظائف التنقل
    function fixNavigation() {
        // التأكد من وجود دوال التنقل
        if (!window.openForm) {
            window.openForm = function(formId) {
                if (window.navManager) {
                    window.navManager.navigateTo(formId);
                } else {
                    console.error('navManager غير موجود');
                }
            };
        }
        
        if (!window.openPage) {
            window.openPage = function(pageId) {
                if (window.navManager) {
                    window.navManager.navigateTo(pageId);
                } else {
                    console.error('navManager غير موجود');
                }
            };
        }
        
        if (!window.showDashboard) {
            window.showDashboard = function() {
                if (window.navManager) {
                    window.navManager.navigateTo('dashboard');
                } else {
                    // fallback
                    document.querySelectorAll('.content-section').forEach(section => {
                        section.classList.remove('active');
                    });
                    const dashboard = document.getElementById('dashboard');
                    if (dashboard) {
                        dashboard.classList.add('active');
                    }
                }
            };
        }
        
        console.log('✅ تم إصلاح وظائف التنقل');
    }
    
    // إصلاح وظائف قاعدة البيانات
    function fixDatabase() {
        // التأكد من وجود وظائف قاعدة البيانات
        if (!window.createRecord && window.db) {
            window.createRecord = (table, data) => window.db.create(table, data);
            window.readRecord = (table, id) => window.db.read(table, id);
            window.updateRecord = (table, id, updates) => window.db.update(table, id, updates);
            window.deleteRecord = (table, id) => window.db.delete(table, id);
            window.findRecords = (table, criteria) => window.db.find(table, criteria);
            window.getAllRecords = (table) => window.db.getAll(table);
        }
        
        // إصلاح وظائف الموافقات
        if (!window.submitForApproval && window.db) {
            window.submitForApproval = (table, id, notes) => window.db.submitForApproval(table, id, notes);
            window.approveRecord = (table, id, notes) => window.db.approve(table, id, notes);
            window.rejectRecord = (table, id, notes) => window.db.reject(table, id, notes);
        }
        
        console.log('✅ تم إصلاح وظائف قاعدة البيانات');
    }
    
    // إصلاح وظائف النماذج
    function fixForms() {
        // إصلاح ملء قائمة المشاريع
        if (!window.populateProjectSelect) {
            window.populateProjectSelect = function(selectElement) {
                if (!selectElement) return;
                
                try {
                    const projects = window.ProjectManager ? window.ProjectManager.getProjectsList() : [];
                    
                    selectElement.innerHTML = '<option value="">اختر المشروع</option>';
                    
                    projects.forEach(project => {
                        const option = document.createElement('option');
                        option.value = project.value;
                        option.textContent = project.text;
                        selectElement.appendChild(option);
                    });
                } catch (error) {
                    console.error('خطأ في ملء قائمة المشاريع:', error);
                }
            };
        }
        
        // إصلاح تحديث بيانات المشروع
        if (!window.updateProjectData) {
            window.updateProjectData = function(projectNumber, targetForm) {
                try {
                    if (!window.db) return;
                    
                    const projects = window.db.getAll('projects');
                    const project = projects.find(p => p.projectNumber === projectNumber);
                    
                    if (project) {
                        const fields = {
                            'projectLocation': project.organization,
                            'consultant': project.consultant || '',
                            'mainContractor': project.mainContractor,
                            'projectDuration': project.projectDuration
                        };
                        
                        Object.keys(fields).forEach(fieldName => {
                            const field = targetForm.querySelector(`[name="${fieldName}"]`);
                            if (field) {
                                field.value = fields[fieldName] || '';
                            }
                        });
                    }
                } catch (error) {
                    console.error('خطأ في تحديث بيانات المشروع:', error);
                }
            };
        }
        
        // إصلاح الحفظ التلقائي
        if (!window.setupAutoSave) {
            window.setupAutoSave = function(formElement, table) {
                if (!formElement) return;
                
                let saveTimeout;
                
                formElement.addEventListener('input', () => {
                    clearTimeout(saveTimeout);
                    saveTimeout = setTimeout(() => {
                        try {
                            const formData = new FormData(formElement);
                            const data = Object.fromEntries(formData.entries());
                            
                            data.status = 'draft';
                            data.autoSaved = true;
                            data.lastAutoSave = new Date().toISOString();
                            
                            if (window.db) {
                                window.db.create(table, data).then(result => {
                                    if (result.success && window.QSApp) {
                                        console.log('تم الحفظ التلقائي');
                                    }
                                });
                            }
                        } catch (error) {
                            console.error('خطأ في الحفظ التلقائي:', error);
                        }
                    }, 5000);
                });
            };
        }
        
        console.log('✅ تم إصلاح وظائف النماذج');
    }
    
    // إصلاح وظائف التصدير
    function fixExport() {
        if (!window.exportAllData && window.db) {
            window.exportAllData = () => window.db.exportAllData();
        }
        
        if (!window.importData && window.db) {
            window.importData = (data) => window.db.importData(data);
        }
        
        if (!window.getStatistics && window.db) {
            window.getStatistics = () => window.db.getStatistics();
        }
        
        console.log('✅ تم إصلاح وظائف التصدير');
    }
    
    // إصلاح أحداث الأزرار
    function fixButtonEvents() {
        // إصلاح أزرار لوحة التحكم
        setTimeout(() => {
            document.querySelectorAll('.nav-item').forEach(item => {
                if (!item.hasAttribute('data-fixed')) {
                    item.addEventListener('click', function(e) {
                        e.preventDefault();
                        const onclick = this.getAttribute('onclick');
                        if (onclick) {
                            try {
                                eval(onclick);
                            } catch (error) {
                                console.error('خطأ في تنفيذ onclick:', error);
                            }
                        }
                    });
                    item.setAttribute('data-fixed', 'true');
                }
            });
            
            // إصلاح أزرار الإجراءات السريعة
            document.querySelectorAll('.action-card').forEach(card => {
                if (!card.hasAttribute('data-fixed')) {
                    card.addEventListener('click', function(e) {
                        e.preventDefault();
                        const onclick = this.getAttribute('onclick');
                        if (onclick) {
                            try {
                                eval(onclick);
                            } catch (error) {
                                console.error('خطأ في تنفيذ onclick:', error);
                            }
                        }
                    });
                    card.setAttribute('data-fixed', 'true');
                }
            });
        }, 1000);
        
        console.log('✅ تم إصلاح أحداث الأزرار');
    }
    
    // تشغيل جميع الإصلاحات
    function runAllFixes() {
        try {
            fixNavigation();
            fixDatabase();
            fixForms();
            fixExport();
            fixButtonEvents();
            
            // تحديث لوحة التحكم
            if (window.QSApp && window.QSApp.updateDashboard) {
                window.QSApp.updateDashboard();
            }
            
            console.log('✅ تم إصلاح التطبيق بنجاح');
            
            // إظهار رسالة نجاح
            if (window.QSApp && window.QSApp.showAlert) {
                window.QSApp.showAlert('تم إصلاح التطبيق بنجاح!', 'success', 3000);
            }
            
        } catch (error) {
            console.error('❌ خطأ في إصلاح التطبيق:', error);
        }
    }
    
    // تشغيل الإصلاحات عند تحميل الصفحة
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runAllFixes);
    } else {
        runAllFixes();
    }
    
    // تشغيل الإصلاحات كل 5 ثوانٍ للتأكد
    setInterval(() => {
        if (!window.openForm || !window.showDashboard) {
            console.log('🔧 إعادة تشغيل الإصلاحات...');
            runAllFixes();
        }
    }, 5000);
    
})();

console.log('🔧 تم تحميل سكريپت الإصلاح');