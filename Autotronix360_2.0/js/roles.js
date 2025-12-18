/**
 * AUTOTRONIX360º - CONTROL DE ROLES Y PERMISOS
 * Implementa la jerarquía estricta de roles
 */

const roles = {
    // Definir permisos por rol
    permissions: {
        'ADMIN_SENIOR': {
            // Permisos absolutos
            canViewDashboard: true,
            canManageInventario: true,
            canManagePracticas: true,
            canManagePrestamos: true,
            canViewReportes: true,
            canManageUsuarios: true,
            canManageRoles: true,
            canDeleteRecords: true,
            canExportData: true
        },
        'CASETERO': {
            canViewDashboard: true,
            canManageInventario: true,
            canManagePrestamos: true,
            canViewReportes: false,
            canManageUsuarios: true,
            canManageRoles: false,
            canDeleteRecords: false,
            canExportData: false
        },
        'JEFE_CASETEROS': {
            canViewDashboard: true,
            canManageInventario: false,
            canViewInventario: true,
            canViewPrestamos: true,
            canViewReportes: true,
            canManageUsuarios: true,
            canManageRoles: false,
            canDeleteRecords: false,
            canExportData: true
        },
        'DOCENTE': {
            canViewDashboard: true,
            canManageInventario: false,
            canViewInventario: true,
            canManagePracticas: true,
            canViewPrestamos: false,
            canViewReportes: true,
            canManageUsuarios: false,
            canManageRoles: false,
            canDeleteRecords: false,
            canExportData: true
        },
        'DIRECTOR': {
            canViewDashboard: true,
            canManageInventario: false,
            canViewInventario: true,
            canViewPracticas: true,
            canViewPrestamos: true,
            canViewReportes: true,
            canManageUsuarios: false,
            canManageRoles: false,
            canDeleteRecords: false,
            canExportData: true
        }
    },
    
    // Obtener permisos del usuario actual
    getCurrentPermissions: () => {
        const user = auth.getCurrentUser();
        if (!user) return {};
        
        return roles.permissions[user.rol_nombre] || {};
    },
    
    // Verificar permiso
    hasPermission: (permission) => {
        const perms = roles.getCurrentPermissions();
        return perms[permission] === true;
    },
    
    // Cargar menú según rol
    loadMenu: () => {
        const user = auth.getCurrentUser();
        if (!user) return;
        
        const nav = document.getElementById('sidebarNav');
        if (!nav) return;
        
        nav.innerHTML = '';
        
        const menuItems = [];
        
        // Dashboard - todos
        menuItems.push({
            href: 'dashboard.html',
            icon: '🏠',
            text: 'Dashboard',
            show: true
        });
        
        // Inventario
        if (roles.hasPermission('canManageInventario') || roles.hasPermission('canViewInventario')) {
            menuItems.push({
                href: 'inventario.html',
                icon: '📦',
                text: 'Inventario',
                show: true
            });
        }
        
        // Préstamos
        if (roles.hasPermission('canManagePrestamos') || roles.hasPermission('canViewPrestamos')) {
            menuItems.push({
                href: 'prestamos.html',
                icon: '🔄',
                text: 'Préstamos',
                show: true
            });
        }
        
        // Prácticas
        if (roles.hasPermission('canManagePracticas') || roles.hasPermission('canViewPracticas')) {
            menuItems.push({
                href: 'practicas.html',
                icon: '🧪',
                text: 'Prácticas',
                show: true
            });
        }
        
        // Reportes
        if (roles.hasPermission('canViewReportes')) {
            menuItems.push({
                href: 'reportes.html',
                icon: '📊',
                text: 'Reportes',
                show: true
            });
        }
        
        // Usuarios - Admin, Jefe Caseteros y Casetero
        if (roles.hasPermission('canManageUsuarios')) {
            menuItems.push({
                href: 'usuarios.html',
                icon: '👥',
                text: 'Usuarios',
                show: true
            });
        }
        
        // Generar HTML del menú
        menuItems.forEach(item => {
            if (item.show) {
                const a = document.createElement('a');
                a.href = item.href;
                a.innerHTML = `<span>${item.icon}</span> ${item.text}`;
                
                // Marcar como activo si está en la página actual
                if (item.href === window.location.pathname.split('/').pop() || 
                    (item.href === 'dashboard.html' && window.location.pathname.includes('dashboard'))) {
                    a.classList.add('active');
                }
                
                if (item.onclick) {
                    a.onclick = (e) => {
                        e.preventDefault();
                        eval(item.onclick);
                    };
                }
                
                nav.appendChild(a);
            }
        });
        
        // Actualizar nombre y rol en sidebar
        const userNameEl = document.getElementById('userName');
        const userRoleEl = document.getElementById('userRole');
        
        if (userNameEl) userNameEl.textContent = user.nombre_completo;
        if (userRoleEl) userRoleEl.textContent = user.rol_nombre.replace('_', ' ');
    },
    
    // Mostrar/ocultar elementos según permisos
    applyPermissions: () => {
        // Botones de agregar en inventario
        const addItemBtn = document.getElementById('addItemBtn');
        if (addItemBtn) {
            addItemBtn.style.display = roles.hasPermission('canManageInventario') ? 'block' : 'none';
        }
        
        // Botones de agregar en prácticas
        const addPracticaBtn = document.getElementById('addPracticaBtn');
        if (addPracticaBtn) {
            addPracticaBtn.style.display = roles.hasPermission('canManagePracticas') ? 'inline-block' : 'none';
        }
        
        // Botones de agregar en préstamos
        const addPrestamoBtn = document.getElementById('addPrestamoBtn');
        if (addPrestamoBtn) {
            addPrestamoBtn.style.display = roles.hasPermission('canManagePrestamos') ? 'block' : 'none';
        }
    }
};


