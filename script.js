document.addEventListener('DOMContentLoaded', function () {
    // 1. تشغيل الإشعار الترحيبي (Toast)
    const toastLiveExample = document.getElementById('liveToast');
    if (toastLiveExample) {
        const toast = new bootstrap.Toast(toastLiveExample);
        setTimeout(() => toast.show(), 2000);
    }

    // 2. التحكم في القائمة الجانبية (Sidebar) للموبايل
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    if (sidebarToggle && sidebar && overlay) {
        function toggleSidebar() {
            sidebar.classList.toggle('show');
            overlay.classList.toggle('show');
        }

        sidebarToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleSidebar();
        });

        overlay.addEventListener('click', toggleSidebar);
    }

    // 3. تفاعل بسيط لأزرار الحضور (اختياري لتحسين التجربة)
    const attendanceRadios = document.querySelectorAll('.btn-check');
    attendanceRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            const label = this.nextElementSibling;
            const row = this.closest('tr');
            
            // تأثير بصري بسيط عند اختيار الحالة
            if (this.id.startsWith('p')) { // Present
                row.style.backgroundColor = 'rgba(25, 135, 84, 0.1)';
            } else if (this.id.startsWith('a')) { // Absent
                row.style.backgroundColor = 'rgba(220, 53, 69, 0.1)';
            }
        });
    });

    // 4. نظام التنقل بين الأقسام (Navigation System)
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    const sections = document.querySelectorAll('.section-content');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // إزالة التفعيل من جميع الروابط
            navLinks.forEach(l => l.classList.remove('active'));
            // تفعيل الرابط المضغوط
            this.classList.add('active');

            // إخفاء جميع الأقسام
            sections.forEach(section => section.classList.add('d-none'));

            // إظهار القسم المطلوب
            const targetId = this.getAttribute('data-section');
            const targetSection = document.getElementById(targetId);
            if(targetSection) {
                targetSection.classList.remove('d-none');
            }

            // في الموبايل، أغلق القائمة بعد الاختيار
            if (window.innerWidth < 768) {
                const sidebar = document.querySelector('.sidebar');
                const overlay = document.getElementById('sidebarOverlay');
                if(sidebar) sidebar.classList.remove('show');
                if(overlay) overlay.classList.remove('show');
            }
        });
    });

    // 5. معاينة وتصدير التقرير (Preview & Export PDF)
    const exportOptions = document.querySelectorAll('.export-option');
    // تعريف عناصر النافذة الجديدة
    const reportModalEl = document.getElementById('reportPreviewModal');
    const reportModal = reportModalEl ? new bootstrap.Modal(reportModalEl) : null;
    const reportBody = document.getElementById('reportPreviewBody');
    const confirmExportBtn = document.getElementById('confirmExportBtn');
    let currentReportTitle = 'Report';

    exportOptions.forEach(option => {
        option.addEventListener('click', function (e) {
            e.preventDefault();
            const targetSelector = this.getAttribute('data-target');
            const reportTitle = this.getAttribute('data-title');
            currentReportTitle = reportTitle;
            
            if (!reportBody) return;

            // 1. تجهيز المحتوى داخل نافذة المعاينة
            reportBody.innerHTML = ''; // مسح المحتوى القديم

            // إضافة الترويسة
            const date = new Date().toLocaleDateString('ar-EG');
            const header = `
                <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 20px;">
                    <h2 style="margin-bottom: 10px;">${reportTitle}</h2>
                    <h4 style="color: #80cbc4;">Al-Akhwah Academy ( CRM )</h4>
                    <p style="color: #b2dfdb;">تاريخ التقرير: ${date}</p>
                    <p style="font-size: 0.8rem; opacity: 0.6;">(ملاحظة: يمكنك الضغط هنا وتعديل أي نص أو حذف بيانات قبل التصدير)</p>
                </div>
            `;
            reportBody.innerHTML += header;

            // جلب المحتوى المطلوب
            let content;
            if (targetSelector === 'main') {
                const mainClone = document.querySelector('main').cloneNode(true);
                // تنظيف العناصر غير الهامة
                const nav = mainClone.querySelector('.top-navbar');
                if(nav) nav.remove();
                // إظهار الأقسام المخفية
                const hiddenSections = mainClone.querySelectorAll('.d-none');
                hiddenSections.forEach(sec => sec.classList.remove('d-none'));
                content = mainClone;
            } else {
                const section = document.querySelector(targetSelector);
                if(section) {
                    content = section.cloneNode(true);
                    content.classList.remove('d-none');
                }
            }

            if (content) {
                // إزالة الأزرار التفاعلية (مثل أزرار الإضافة والتعديل)
                const buttons = content.querySelectorAll('button');
                buttons.forEach(btn => btn.remove());
                reportBody.appendChild(content);
            }
            
            // عرض النافذة للمستخدم للتعديل
            if (reportModal) reportModal.show();
        });
    });

    // تنفيذ التصدير عند الضغط على الزر داخل النافذة
    if (confirmExportBtn) {
        confirmExportBtn.addEventListener('click', function() {
            const opt = {
                margin:       [0.3, 0.3, 0.3, 0.3],
                filename:     `${currentReportTitle.replace(/\s/g, '_')}.pdf`,
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, useCORS: true, scrollY: 0 },
                jsPDF:        { unit: 'in', format: 'a4', orientation: 'landscape' }
            };

            // تصدير محتوى النافذة (بعد تعديلات المستخدم)
            html2pdf().set(opt).from(reportBody).save();
        });
    }
});