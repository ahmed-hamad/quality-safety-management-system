/**
 * ===================================
 * نظام إدارة الجودة والسلامة - قاعدة البيانات والعمليات
 * الملف: js/database.js
 * ===================================
 */

/**
 * فئة إدارة قاعدة البيانات المحلية
 */
class DatabaseManager {
    constructor() {
        this.tables = {
            projects: 'projects',
            observations: 'observations',
            reports: 'reports',
            evaluations: 'evaluations',
            resumptions: 'resumptions',
            analyses: 'analyses',
            activities: 'activities',
            approvals: 'approvals',
            settings: 'settings'
        };
        
        // مخططات البيانات للتحقق من الصحة
        this.schemas = this.initializeSchemas();
        
        // معرفات تلقائية
        this.autoIncrements = {};
        
        this.init();
    }
    
    /**
     * تهيئة إدارة قاعدة البيانات
     */
    init() {
        this.loadAutoIncrements();
        console.log('✅ تم تهيئة إدارة قاعدة البيانات');
    }
    
    /**
     * تهيئة مخططات البيانات
     */
    initializeSchemas() {
        return {
            projects: {
                id: { type: 'string', required: true },
                organization: { type: 'string', required: true },
                projectNumber: { type: 'string', required: true, unique: true },
                projectDuration: { type: 'number' },
                mainContractor: { type: 'string', required: true },
                expectedEndDate: { type: 'date' },
                projectValue: { type: 'number' },
                hasSubcontractor: { type: 'string', enum: ['yes', 'no'] },
                projectStatus: { type: 'string', enum: ['new', 'ongoing', 'stopped', 'completed'], required: true },
                contractAttached: { type: 'boolean' },
                scheduleAttached: { type: 'boolean' },
                drawingsAttached: { type: 'boolean' },
                permitsAttached: { type: 'boolean' },
                additionalNotes: { type: 'string' },
                createdDate: { type: 'date', required: true },
                updatedDate: { type: 'date' },
                status: { type: 'string', enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' },
                createdBy: { type: 'string' },
                approvedBy: { type: 'string' },
                approvalDate: { type: 'date' }
            },
            
            observations: {
                id: { type: 'string', required: true },
                projectNumber: { type: 'string', required: true },
                projectLocation: { type: 'string' },
                consultant: { type: 'string' },
                mainContractor: { type: 'string' },
                serialNumber: { type: 'string' },
                visitNumber: { type: 'string', required: true },
                visitDate: { type: 'date', required: true },
                inspector: { type: 'string', required: true },
                observations: { type: 'array', required: true },
                createdDate: { type: 'date', required: true },
                updatedDate: { type: 'date' },
                status: { type: 'string', enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' }
            },
            
            reports: {
                id: { type: 'string', required: true },
                supervisionEntity: { type: 'string', required: true },
                projectNumber: { type: 'string', required: true },
                reportDate: { type: 'date', required: true },
                projectStatus: { type: 'string', enum: ['ongoing', 'completed', 'stopped', 'closed'], required: true },
                statusChangeDate: { type: 'date' },
                reportStartDate: { type: 'date', required: true },
                reportEndDate: { type: 'date', required: true },
                reportDurationDays: { type: 'number' },
                plannedWorkValue: { type: 'number' },
                completedWorkValue: { type: 'number' },
                completionPercentage: { type: 'number' },
                completedWorkAttached: { type: 'string', enum: ['yes', 'no'] },
                ongoingWorkAttached: { type: 'string', enum: ['yes', 'no'] },
                periodNotes: { type: 'string' },
                recommendations: { type: 'string' },
                createdDate: { type: 'date', required: true },
                status: { type: 'string', enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' }
            },
            
            evaluations: {
                id: { type: 'string', required: true },
                projectNumber: { type: 'string', required: true },
                projectLocation: { type: 'string' },
                consultant: { type: 'string' },
                mainContractor: { type: 'string' },
                serialNumber: { type: 'string' },
                evaluationPeriod: { type: 'string' },
                entityStats: { type: 'object' },
                consultantStats: { type: 'object' },
                contractorStats: { type: 'object' },
                subcontractorStats: { type: 'object' },
                totalObservations: { type: 'number' },
                totalDeductedPoints: { type: 'number' },
                overallEvaluation: { type: 'number' },
                performanceLevel: { type: 'string' },
                improvementRecommendations: { type: 'string' },
                createdDate: { type: 'date', required: true },
                status: { type: 'string', enum: ['draft', 'pending', 'approved', 'rejected'], default: 'draft' }
            },
            
            activities: {
                id: { type: 'string', required: true },
                type: { type: 'string', required: true },
                title: { type: 'string', required: true },
                description: { type: 'string' },
                projectNumber: { type: 'string' },
                timestamp: { type: 'date', required: true },
                status: { type: 'string', required: true },
                userId: { type: 'string' },
                metadata: { type: 'object' }
            }
        };
    }
    
    /**
     * ===================================
     * العمليات الأساسية CRUD
     * ===================================
     */
    
    /**
     * إنشاء سجل جديد
     */
    async create(table, data) {
        try {
            // التحقق من صحة الجدول
            if (!this.tables[table]) {
                throw new Error(`الجدول غير موجود: ${table}`);
            }
            
            // إنشاء معرف تلقائي
            if (!data.id) {
                data.id = this.generateId();
            }
            
            // إضافة تواريخ الإنشاء والتحديث
            data.createdDate = new Date().toISOString();
            data.updatedDate = new Date().toISOString();
            
            // التحقق من صحة البيانات
            const validationResult = this.validateData(table, data);
            if (!validationResult.isValid) {
                throw new Error(`بيانات غير صحيحة: ${validationResult.errors.join(', ')}`);
            }
            
            // الحصول على البيانات الحالية
            const currentData = this.getAll(table);
            
            // التحقق من القيود الفريدة
            await this.checkUniqueConstraints(table, data);
            
            // إضافة السجل الجديد
            currentData.push(data);
            
            // حفظ البيانات
            const saved = this.saveToStorage(table, currentData);
            
            if (saved) {
                // إضافة نشاط
                await this.addActivity('create', table, data);
                
                console.log(`✅ تم إنشاء سجل جديد في ${table}:`, data.id);
                return { success: true, data: data };
            }
            
            throw new Error('فشل في حفظ البيانات');
            
        } catch (error) {
            console.error(`❌ خطأ في إنشاء سجل في ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * قراءة سجل واحد
     */
    read(table, id) {
        try {
            const data = this.getAll(table);
            const record = data.find(item => item.id === id);
            
            if (record) {
                return { success: true, data: record };
            }
            
            return { success: false, error: 'السجل غير موجود' };
            
        } catch (error) {
            console.error(`❌ خطأ في قراءة السجل ${id} من ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * تحديث سجل موجود
     */
    async update(table, id, updates) {
        try {
            const data = this.getAll(table);
            const index = data.findIndex(item => item.id === id);
            
            if (index === -1) {
                throw new Error('السجل غير موجود');
            }
            
            // تحديث البيانات
            const updatedRecord = {
                ...data[index],
                ...updates,
                updatedDate: new Date().toISOString()
            };
            
            // التحقق من صحة البيانات المحدثة
            const validationResult = this.validateData(table, updatedRecord);
            if (!validationResult.isValid) {
                throw new Error(`بيانات غير صحيحة: ${validationResult.errors.join(', ')}`);
            }
            
            // تحديث السجل
            data[index] = updatedRecord;
            
            // حفظ البيانات
            const saved = this.saveToStorage(table, data);
            
            if (saved) {
                // إضافة نشاط
                await this.addActivity('update', table, updatedRecord);
                
                console.log(`✅ تم تحديث السجل ${id} في ${table}`);
                return { success: true, data: updatedRecord };
            }
            
            throw new Error('فشل في حفظ البيانات');
            
        } catch (error) {
            console.error(`❌ خطأ في تحديث السجل ${id} في ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * حذف سجل
     */
    async delete(table, id) {
        try {
            const data = this.getAll(table);
            const index = data.findIndex(item => item.id === id);
            
            if (index === -1) {
                throw new Error('السجل غير موجود');
            }
            
            const deletedRecord = data[index];
            
            // حذف السجل
            data.splice(index, 1);
            
            // حفظ البيانات
            const saved = this.saveToStorage(table, data);
            
            if (saved) {
                // إضافة نشاط
                await this.addActivity('delete', table, deletedRecord);
                
                console.log(`✅ تم حذف السجل ${id} من ${table}`);
                return { success: true, data: deletedRecord };
            }
            
            throw new Error('فشل في حفظ البيانات');
            
        } catch (error) {
            console.error(`❌ خطأ في حذف السجل ${id} من ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الحصول على جميع السجلات
     */
    getAll(table) {
        if (!this.tables[table]) {
            console.error(`الجدول غير موجود: ${table}`);
            return [];
        }
        
        return window.QSApp ? window.QSApp.getStorageItem(table) || [] : [];
    }
    
    /**
     * ===================================
     * العمليات المتقدمة
     * ===================================
     */
    
    /**
     * البحث والفلترة
     */
    find(table, criteria = {}) {
        try {
            let data = this.getAll(table);
            
            // تطبيق المعايير
            Object.keys(criteria).forEach(key => {
                const value = criteria[key];
                
                if (value !== undefined && value !== null && value !== '') {
                    data = data.filter(item => {
                        if (typeof value === 'string') {
                            return item[key] && item[key].toString().toLowerCase().includes(value.toLowerCase());
                        } else if (Array.isArray(value)) {
                            return value.includes(item[key]);
                        } else {
                            return item[key] === value;
                        }
                    });
                }
            });
            
            return { success: true, data: data };
            
        } catch (error) {
            console.error(`❌ خطأ في البحث في ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الترتيب
     */
    sort(table, field, direction = 'asc') {
        try {
            const data = this.getAll(table);
            
            data.sort((a, b) => {
                let aVal = a[field];
                let bVal = b[field];
                
                // معالجة التواريخ
                if (this.isDateField(table, field)) {
                    aVal = new Date(aVal);
                    bVal = new Date(bVal);
                }
                
                // معالجة الأرقام
                if (typeof aVal === 'string' && !isNaN(aVal)) {
                    aVal = parseFloat(aVal);
                    bVal = parseFloat(bVal);
                }
                
                if (direction === 'desc') {
                    return bVal > aVal ? 1 : -1;
                } else {
                    return aVal > bVal ? 1 : -1;
                }
            });
            
            return { success: true, data: data };
            
        } catch (error) {
            console.error(`❌ خطأ في ترتيب ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الترقيم (Pagination)
     */
    paginate(table, page = 1, limit = 10, criteria = {}) {
        try {
            const result = this.find(table, criteria);
            
            if (!result.success) {
                return result;
            }
            
            const totalRecords = result.data.length;
            const totalPages = Math.ceil(totalRecords / limit);
            const offset = (page - 1) * limit;
            const paginatedData = result.data.slice(offset, offset + limit);
            
            return {
                success: true,
                data: paginatedData,
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    totalRecords: totalRecords,
                    limit: limit,
                    hasNext: page < totalPages,
                    hasPrev: page > 1
                }
            };
            
        } catch (error) {
            console.error(`❌ خطأ في ترقيم ${table}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * ===================================
     * نظام الموافقات
     * ===================================
     */
    
    /**
     * إرسال للموافقة
     */
    async submitForApproval(table, id, submissionNotes = '') {
        try {
            const updateResult = await this.update(table, id, {
                status: 'pending',
                submissionNotes: submissionNotes,
                submissionDate: new Date().toISOString()
            });
            
            if (updateResult.success) {
                // إضافة سجل موافقة
                await this.create('approvals', {
                    recordTable: table,
                    recordId: id,
                    type: 'submission',
                    status: 'pending',
                    notes: submissionNotes,
                    submittedBy: 'current_user', // سيتم ربطه بنظام المستخدمين
                    submissionDate: new Date().toISOString()
                });
                
                return { success: true, message: 'تم إرسال النموذج للموافقة بنجاح' };
            }
            
            return updateResult;
            
        } catch (error) {
            console.error(`❌ خطأ في إرسال ${table}/${id} للموافقة:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الموافقة على سجل
     */
    async approve(table, id, approvalNotes = '') {
        try {
            const updateResult = await this.update(table, id, {
                status: 'approved',
                approvalNotes: approvalNotes,
                approvalDate: new Date().toISOString(),
                approvedBy: 'current_user'
            });
            
            if (updateResult.success) {
                // تحديث سجل الموافقة
                const approvals = this.find('approvals', { recordTable: table, recordId: id });
                if (approvals.success && approvals.data.length > 0) {
                    const latestApproval = approvals.data[approvals.data.length - 1];
                    await this.update('approvals', latestApproval.id, {
                        status: 'approved',
                        approvalNotes: approvalNotes,
                        approvedBy: 'current_user',
                        approvalDate: new Date().toISOString()
                    });
                }
                
                return { success: true, message: 'تم اعتماد النموذج بنجاح' };
            }
            
            return updateResult;
            
        } catch (error) {
            console.error(`❌ خطأ في اعتماد ${table}/${id}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * رفض سجل
     */
    async reject(table, id, rejectionNotes = '') {
        try {
            const updateResult = await this.update(table, id, {
                status: 'rejected',
                rejectionNotes: rejectionNotes,
                rejectionDate: new Date().toISOString(),
                rejectedBy: 'current_user'
            });
            
            if (updateResult.success) {
                // تحديث سجل الموافقة
                const approvals = this.find('approvals', { recordTable: table, recordId: id });
                if (approvals.success && approvals.data.length > 0) {
                    const latestApproval = approvals.data[approvals.data.length - 1];
                    await this.update('approvals', latestApproval.id, {
                        status: 'rejected',
                        rejectionNotes: rejectionNotes,
                        rejectedBy: 'current_user',
                        rejectionDate: new Date().toISOString()
                    });
                }
                
                return { success: true, message: 'تم رفض النموذج' };
            }
            
            return updateResult;
            
        } catch (error) {
            console.error(`❌ خطأ في رفض ${table}/${id}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * ===================================
     * التحقق من صحة البيانات
     * ===================================
     */
    
    /**
     * التحقق من صحة البيانات
     */
    validateData(table, data) {
        const schema = this.schemas[table];
        if (!schema) {
            return { isValid: true, errors: [] };
        }
        
        const errors = [];
        
        Object.keys(schema).forEach(field => {
            const rules = schema[field];
            const value = data[field];
            
            // التحقق من الحقول المطلوبة
            if (rules.required && (value === undefined || value === null || value === '')) {
                errors.push(`الحقل ${field} مطلوب`);
                return;
            }
            
            // تخطي التحقق إذا كان الحقل فارغ وليس مطلوب
            if (value === undefined || value === null || value === '') {
                return;
            }
            
            // التحقق من نوع البيانات
            if (rules.type && !this.validateType(value, rules.type)) {
                errors.push(`الحقل ${field} يجب أن يكون من نوع ${rules.type}`);
            }
            
            // التحقق من القيم المسموحة
            if (rules.enum && !rules.enum.includes(value)) {
                errors.push(`الحقل ${field} يجب أن يكون أحد القيم: ${rules.enum.join(', ')}`);
            }
            
            // التحقق من الحد الأدنى والأقصى للأرقام
            if (rules.type === 'number') {
                if (rules.min !== undefined && value < rules.min) {
                    errors.push(`الحقل ${field} يجب أن يكون أكبر من أو يساوي ${rules.min}`);
                }
                if (rules.max !== undefined && value > rules.max) {
                    errors.push(`الحقل ${field} يجب أن يكون أقل من أو يساوي ${rules.max}`);
                }
            }
        });
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * التحقق من نوع البيانات
     */
    validateType(value, expectedType) {
        switch (expectedType) {
            case 'string':
                return typeof value === 'string';
            case 'number':
                return typeof value === 'number' && !isNaN(value);
            case 'boolean':
                return typeof value === 'boolean';
            case 'date':
                return !isNaN(Date.parse(value));
            case 'array':
                return Array.isArray(value);
            case 'object':
                return typeof value === 'object' && value !== null && !Array.isArray(value);
            default:
                return true;
        }
    }
    
    /**
     * التحقق من القيود الفريدة
     */
    async checkUniqueConstraints(table, data) {
        const schema = this.schemas[table];
        if (!schema) return;
        
        const currentData = this.getAll(table);
        
        Object.keys(schema).forEach(field => {
            const rules = schema[field];
            
            if (rules.unique && data[field] !== undefined) {
                const exists = currentData.find(item => 
                    item.id !== data.id && item[field] === data[field]
                );
                
                if (exists) {
                    throw new Error(`القيمة ${data[field]} موجودة مسبقاً في الحقل ${field}`);
                }
            }
        });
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
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }
    
    /**
     * حفظ البيانات في التخزين المحلي
     */
    saveToStorage(table, data) {
        return window.QSApp ? window.QSApp.setStorageItem(table, data) : false;
    }
    
    /**
     * التحقق من كون الحقل تاريخ
     */
    isDateField(table, field) {
        const schema = this.schemas[table];
        return schema && schema[field] && schema[field].type === 'date';
    }
    
    /**
     * تحميل المعرفات التلقائية
     */
    loadAutoIncrements() {
        Object.keys(this.tables).forEach(table => {
            const data = this.getAll(table);
            this.autoIncrements[table] = data.length;
        });
    }
    
    /**
     * إضافة نشاط
     */
    async addActivity(action, table, data) {
        const activityTitles = {
            create: 'تم إنشاء سجل جديد',
            update: 'تم تحديث سجل',
            delete: 'تم حذف سجل'
        };
        
        const activity = {
            type: `${table}_${action}`,
            title: activityTitles[action] || 'نشاط',
            description: `${activityTitles[action]} في جدول ${table}`,
            projectNumber: data.projectNumber || null,
            timestamp: new Date().toISOString(),
            status: 'info',
            userId: 'current_user',
            metadata: {
                table: table,
                action: action,
                recordId: data.id
            }
        };
        
        return this.create('activities', activity);
    }
    
    /**
     * ===================================
     * التصدير والاستيراد
     * ===================================
     */
    
    /**
     * تصدير جميع البيانات
     */
    exportAllData() {
        try {
            const exportData = {
                timestamp: new Date().toISOString(),
                version: APP_CONFIG.version,
                data: {}
            };
            
            Object.keys(this.tables).forEach(table => {
                exportData.data[table] = this.getAll(table);
            });
            
            return {
                success: true,
                data: exportData,
                filename: `quality-safety-backup-${Date.now()}.json`
            };
            
        } catch (error) {
            console.error('❌ خطأ في تصدير البيانات:', error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * استيراد البيانات
     */
    async importData(importData) {
        try {
            if (!importData.data) {
                throw new Error('بيانات الاستيراد غير صحيحة');
            }
            
            let importedCount = 0;
            
            Object.keys(importData.data).forEach(table => {
                if (this.tables[table]) {
                    const tableData = importData.data[table];
                    if (Array.isArray(tableData)) {
                        this.saveToStorage(table, tableData);
                        importedCount += tableData.length;
                    }
                }
            });
            
            return {
                success: true,
                message: `تم استيراد ${importedCount} سجل بنجاح`
            };
            
        } catch (error) {
            console.error('❌ خطأ في استيراد البيانات:', error);
            return { success: false, error: error.message };
        }
    }
    
    /**
     * ===================================
     * الإحصائيات والتقارير
     * ===================================
     */
    
    /**
     * الحصول على إحصائيات شاملة
     */
    getStatistics() {
        try {
            const projects = this.getAll('projects');
            const observations = this.getAll('observations');
            const reports = this.getAll('reports');
            const evaluations = this.getAll('evaluations');
            
            return {
                totalProjects: projects.length,
                activeProjects: projects.filter(p => p.projectStatus === 'ongoing').length,
                completedProjects: projects.filter(p => p.projectStatus === 'completed').length,
                totalObservations: observations.reduce((sum, obs) => sum + (obs.observations ? obs.observations.length : 0), 0),
                pendingApprovals: [
                    ...projects.filter(p => p.status === 'pending'),
                    ...observations.filter(o => o.status === 'pending'),
                    ...reports.filter(r => r.status === 'pending'),
                    ...evaluations.filter(e => e.status === 'pending')
                ].length,
                criticalObservations: observations.reduce((sum, obs) => {
                    return sum + (obs.observations ? obs.observations.filter(o => o.severity === 'critical').length : 0);
                }, 0)
            };
            
        } catch (error) {
            console.error('❌ خطأ في حساب الإحصائيات:', error);
            return {};
        }
    }
}

// إنشاء مثيل إدارة قاعدة البيانات
const databaseManager = new DatabaseManager();

// تصدير الوظائف للاستخدام العام
window.db = databaseManager;
window.DatabaseManager = DatabaseManager;

// وظائف سريعة للاستخدام المباشر
window.createRecord = (table, data) => databaseManager.create(table, data);
window.readRecord = (table, id) => databaseManager.read(table, id);
window.updateRecord = (table, id, updates) => databaseManager.update(table, id, updates);
window.deleteRecord = (table, id) => databaseManager.delete(table, id);
window.findRecords = (table, criteria) => databaseManager.find(table, criteria);
window.getAllRecords = (table) => databaseManager.getAll(table);

// وظائف الموافقات
window.submitForApproval = (table, id, notes) => databaseManager.submitForApproval(table, id, notes);
window.approveRecord = (table, id, notes) => databaseManager.approve(table, id, notes);
window.rejectRecord = (table, id, notes) => databaseManager.reject(table, id, notes);

// وظائف التصدير والاستيراد
window.exportAllData = () => databaseManager.exportAllData();
window.importData = (data) => databaseManager.importData(data);

// وظائف الإحصائيات
window.getStatistics = () => databaseManager.getStatistics();

/**
 * ===================================
 * وظائف متخصصة للنماذج
 * ===================================
 */

/**
 * إدارة المشاريع
 */
class ProjectManager {
    /**
     * إنشاء مشروع جديد
     */
    static async createProject(projectData) {
        try {
            // التحقق من عدم تكرار رقم المشروع
            const existingProjects = databaseManager.find('projects', { 
                projectNumber: projectData.projectNumber 
            });
            
            if (existingProjects.success && existingProjects.data.length > 0) {
                return { success: false, error: 'رقم المشروع موجود مسبقاً' };
            }
            
            // إنشاء المشروع
            const result = await databaseManager.create('projects', projectData);
            
            if (result.success) {
                // تحديث لوحة التحكم
                if (window.QSApp) {
                    window.QSApp.updateDashboard();
                }
            }
            
            return result;
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الحصول على المشاريع النشطة
     */
    static getActiveProjects() {
        return databaseManager.find('projects', { projectStatus: 'ongoing' });
    }
    
    /**
     * الحصول على قائمة المشاريع للاختيار
     */
    static getProjectsList() {
        const projects = databaseManager.getAll('projects');
        return projects.map(project => ({
            value: project.projectNumber,
            text: `${project.projectNumber} - ${project.organization}`,
            data: project
        }));
    }
}

/**
 * إدارة الملاحظات
 */
class ObservationManager {
    /**
     * إنشاء ملاحظة تفتيش جديدة
     */
    static async createObservation(observationData) {
        try {
            // التحقق من وجود المشروع
            const project = databaseManager.read('projects', observationData.projectNumber);
            if (!project.success) {
                return { success: false, error: 'المشروع غير موجود' };
            }
            
            // إنشاء الملاحظة
            const result = await databaseManager.create('observations', observationData);
            
            if (result.success) {
                // تحديث إحصائيات المشروع
                await this.updateProjectStatistics(observationData.projectNumber);
            }
            
            return result;
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    /**
     * تحديث إحصائيات المشروع
     */
    static async updateProjectStatistics(projectNumber) {
        const observations = databaseManager.find('observations', { projectNumber });
        
        if (observations.success) {
            const totalObservations = observations.data.reduce((sum, obs) => 
                sum + (obs.observations ? obs.observations.length : 0), 0
            );
            
            const criticalCount = observations.data.reduce((sum, obs) => 
                sum + (obs.observations ? obs.observations.filter(o => o.severity === 'critical').length : 0), 0
            );
            
            // يمكن إضافة المزيد من الإحصائيات هنا
        }
    }
    
    /**
     * الحصول على ملاحظات المشروع
     */
    static getProjectObservations(projectNumber) {
        return databaseManager.find('observations', { projectNumber });
    }
}

/**
 * إدارة التقارير
 */
class ReportManager {
    /**
     * إنشاء تقرير دوري جديد
     */
    static async createReport(reportData) {
        try {
            // حساب مدة التقرير تلقائياً
            if (reportData.reportStartDate && reportData.reportEndDate) {
                const startDate = new Date(reportData.reportStartDate);
                const endDate = new Date(reportData.reportEndDate);
                const diffTime = Math.abs(endDate - startDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                reportData.reportDurationDays = diffDays;
            }
            
            // حساب نسبة الإنجاز
            if (reportData.plannedWorkValue && reportData.completedWorkValue) {
                reportData.completionPercentage = 
                    (reportData.completedWorkValue / reportData.plannedWorkValue) * 100;
            }
            
            return await databaseManager.create('reports', reportData);
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    /**
     * الحصول على تقارير المشروع
     */
    static getProjectReports(projectNumber) {
        return databaseManager.find('reports', { projectNumber });
    }
    
    /**
     * توليد تقرير إحصائي
     */
    static generateStatisticalReport(startDate, endDate, projectNumber = null) {
        try {
            let criteria = {};
            
            if (projectNumber) {
                criteria.projectNumber = projectNumber;
            }
            
            const reports = databaseManager.find('reports', criteria);
            
            if (!reports.success) {
                return reports;
            }
            
            // فلترة حسب التاريخ
            let filteredReports = reports.data;
            if (startDate && endDate) {
                filteredReports = reports.data.filter(report => {
                    const reportDate = new Date(report.reportDate);
                    return reportDate >= new Date(startDate) && reportDate <= new Date(endDate);
                });
            }
            
            // حساب الإحصائيات
            const totalReports = filteredReports.length;
            const avgCompletion = totalReports > 0 ? 
                filteredReports.reduce((sum, report) => sum + (report.completionPercentage || 0), 0) / totalReports : 0;
            
            const totalPlannedValue = filteredReports.reduce((sum, report) => 
                sum + (report.plannedWorkValue || 0), 0);
            
            const totalCompletedValue = filteredReports.reduce((sum, report) => 
                sum + (report.completedWorkValue || 0), 0);
            
            return {
                success: true,
                data: {
                    totalReports,
                    avgCompletion: Math.round(avgCompletion * 100) / 100,
                    totalPlannedValue,
                    totalCompletedValue,
                    reports: filteredReports
                }
            };
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

/**
 * إدارة التقييمات
 */
class EvaluationManager {
    /**
     * إنشاء تقييم جديد
     */
    static async createEvaluation(evaluationData) {
        try {
            // حساب التقييم الشامل
            evaluationData = this.calculateOverallEvaluation(evaluationData);
            
            return await databaseManager.create('evaluations', evaluationData);
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    /**
     * حساب التقييم الشامل
     */
    static calculateOverallEvaluation(data) {
        const entities = ['entity', 'consultant', 'contractor', 'subcontractor'];
        let totalObservations = 0;
        let totalDeductedPoints = 0;
        
        entities.forEach(entity => {
            const stats = data[`${entity}Stats`];
            if (stats) {
                ['minor', 'major', 'critical'].forEach(type => {
                    const count = parseInt(stats[type]?.count) || 0;
                    const score = parseFloat(stats[type]?.score) || 0;
                    
                    totalObservations += count;
                    totalDeductedPoints += score;
                });
                
                // حساب تقييم الجهة
                const entityEvaluation = Math.max(0, 100 - totalDeductedPoints);
                stats.evaluation = entityEvaluation;
            }
        });
        
        // حساب التقييم العام
        const overallEvaluation = Math.max(0, 100 - totalDeductedPoints);
        
        // تحديد مستوى الأداء
        let performanceLevel = '';
        if (overallEvaluation >= 95) performanceLevel = 'ممتاز';
        else if (overallEvaluation >= 85) performanceLevel = 'جيد جداً';
        else if (overallEvaluation >= 75) performanceLevel = 'جيد';
        else if (overallEvaluation >= 60) performanceLevel = 'مقبول';
        else performanceLevel = 'ضعيف';
        
        data.totalObservations = totalObservations;
        data.totalDeductedPoints = totalDeductedPoints;
        data.overallEvaluation = overallEvaluation;
        data.performanceLevel = performanceLevel;
        
        return data;
    }
    
    /**
     * الحصول على تقييمات المشروع
     */
    static getProjectEvaluations(projectNumber) {
        return databaseManager.find('evaluations', { projectNumber });
    }
    
    /**
     * حساب متوسط الأداء
     */
    static calculatePerformanceAverage(projectNumber, period = null) {
        const evaluations = this.getProjectEvaluations(projectNumber);
        
        if (!evaluations.success || evaluations.data.length === 0) {
            return { success: false, error: 'لا توجد تقييمات' };
        }
        
        let filteredEvaluations = evaluations.data;
        
        // فلترة حسب الفترة إذا كانت محددة
        if (period) {
            const now = new Date();
            const periodStart = new Date();
            
            switch (period) {
                case 'month':
                    periodStart.setMonth(now.getMonth() - 1);
                    break;
                case 'quarter':
                    periodStart.setMonth(now.getMonth() - 3);
                    break;
                case 'year':
                    periodStart.setFullYear(now.getFullYear() - 1);
                    break;
            }
            
            filteredEvaluations = evaluations.data.filter(evaluation  => 
                new Date(evaluation.createdDate) >= periodStart
            );
        }
        
        if (filteredEvaluations.length === 0) {
            return { success: false, error: 'لا توجد تقييمات في هذه الفترة' };
        }
        
        const avgScore = filteredEvaluations.reduce((sum, evaluation ) => 
            sum + (evaluation.overallEvaluation || 0), 0) / filteredEvaluations.length;
        
        return {
            success: true,
            data: {
                averageScore: Math.round(avgScore * 100) / 100,
                totalEvaluations: filteredEvaluations.length,
                period: period
            }
        };
    }
}

// تصدير الفئات المتخصصة
window.ProjectManager = ProjectManager;
window.ObservationManager = ObservationManager;
window.ReportManager = ReportManager;
window.EvaluationManager = EvaluationManager;

/**
 * ===================================
 * وظائف مساعدة للنماذج
 * ===================================
 */

/**
 * ملء قائمة اختيار المشاريع
 */
window.populateProjectSelect = function(selectElement) {
    if (!selectElement) return;
    
    const projects = ProjectManager.getProjectsList();
    
    selectElement.innerHTML = '<option value="">اختر المشروع</option>';
    
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.value;
        option.textContent = project.text;
        selectElement.appendChild(option);
    });
};

/**
 * تحديث بيانات المشروع في النموذج
 */
window.updateProjectData = function(projectNumber, targetForm) {
    const project = databaseManager.read('projects', projectNumber);
    
    if (project.success) {
        const data = project.data;
        
        // ملء الحقول التلقائية
        const fields = {
            'projectLocation': data.organization,
            'consultant': data.consultant || '',
            'mainContractor': data.mainContractor,
            'projectDuration': data.projectDuration
        };
        
        Object.keys(fields).forEach(fieldName => {
            const field = targetForm.querySelector(`[name="${fieldName}"]`);
            if (field) {
                field.value = fields[fieldName];
            }
        });
    }
};

/**
 * حفظ تلقائي للنماذج
 */
window.setupAutoSave = function(formElement, table) {
    if (!formElement) return;
    
    let saveTimeout;
    
    formElement.addEventListener('input', () => {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            const formData = new FormData(formElement);
            const data = Object.fromEntries(formData.entries());
            
            // حفظ كمسودة
            data.status = 'draft';
            data.autoSaved = true;
            data.lastAutoSave = new Date().toISOString();
            
            databaseManager.create(table, data).then(result => {
                if (result.success && window.QSApp) {
                    window.QSApp.showAlert('تم الحفظ التلقائي', 'info', 2000);
                }
            });
        }, 5000); // حفظ تلقائي كل 5 ثوان
    });
};

console.log('✅ تم تحميل إدارة قاعدة البيانات والوظائف المتخصصة');