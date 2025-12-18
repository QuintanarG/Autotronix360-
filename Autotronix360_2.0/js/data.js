/**
 * AUTOTRONIX360º - DATOS INICIALES Y SIMULACIÓN DE BASE DE DATOS
 * Simula una base de datos usando localStorage
 */

// Inicializar datos si no existen
function initData() {
    // Usuarios con roles
    if (!localStorage.getItem('usuarios')) {
        const usuarios = [
            {
                id_usuario: 1,
                nombre_completo: 'Gabriela Quintanar',
                correo: 'gabriela@escuela.edu.mx',
                password: 'admin123', // En producción usar hash
                activo: true,
                rol_id: 1,
                rol_nombre: 'ADMIN_SENIOR'
            },
            {
                id_usuario: 2,
                nombre_completo: 'Ingeniero Bernabé',
                correo: 'bernabe@escuela.edu.mx',
                password: 'jefe123',
                activo: true,
                rol_id: 3,
                rol_nombre: 'JEFE_CASETEROS'
            },
            {
                id_usuario: 3,
                nombre_completo: 'Casetero General',
                correo: 'casetero@escuela.edu.mx',
                password: 'casetero123',
                activo: true,
                rol_id: 2,
                rol_nombre: 'CASETERO'
            },
            {
                id_usuario: 4,
                nombre_completo: 'Docente Ejemplo',
                correo: 'docente@escuela.edu.mx',
                password: 'docente123',
                activo: true,
                rol_id: 4,
                rol_nombre: 'DOCENTE'
            },
            {
                id_usuario: 5,
                nombre_completo: 'Director Plantel',
                correo: 'director@escuela.edu.mx',
                password: 'director123',
                activo: true,
                rol_id: 5,
                rol_nombre: 'DIRECTOR'
            }
        ];
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    }
    
    // Roles
    if (!localStorage.getItem('roles')) {
        const roles = [
            { id_rol: 1, nombre_rol: 'ADMIN_SENIOR', descripcion: 'Administrador absoluto del sistema' },
            { id_rol: 2, nombre_rol: 'CASETERO', descripcion: 'Responsable de inventario y préstamos' },
            { id_rol: 3, nombre_rol: 'JEFE_CASETEROS', descripcion: 'Supervisor del almacén' },
            { id_rol: 4, nombre_rol: 'DOCENTE', descripcion: 'Solicita material y registra prácticas' },
            { id_rol: 5, nombre_rol: 'DIRECTOR', descripcion: 'Consulta reportes globales' }
        ];
        localStorage.setItem('roles', JSON.stringify(roles));
    }
    
    // Inventario inicial
    if (!localStorage.getItem('inventario')) {
        const inventario = [
            {
                id_inventario: 1,
                codigo: 'HERR-001',
                nombre: 'Multímetro Digital',
                tipo: 'HERRAMIENTA',
                cantidad: 15,
                unidad_medida: 'pz',
                estado: 'DISPONIBLE',
                ubicacion: 'Estante A-1',
                fecha_registro: new Date().toISOString()
            },
            {
                id_inventario: 2,
                codigo: 'HERR-002',
                nombre: 'Osciloscopio',
                tipo: 'HERRAMIENTA',
                cantidad: 5,
                unidad_medida: 'pz',
                estado: 'DISPONIBLE',
                ubicacion: 'Estante A-2',
                fecha_registro: new Date().toISOString()
            },
            {
                id_inventario: 3,
                codigo: 'INS-001',
                nombre: 'Cable Calibre 12',
                tipo: 'INSUMO',
                cantidad: 200,
                unidad_medida: 'm',
                estado: 'DISPONIBLE',
                ubicacion: 'Estante B-1',
                fecha_registro: new Date().toISOString()
            },
            {
                id_inventario: 4,
                codigo: 'INS-002',
                nombre: 'Fusibles 10A',
                tipo: 'INSUMO',
                cantidad: 500,
                unidad_medida: 'pz',
                estado: 'DISPONIBLE',
                ubicacion: 'Estante B-2',
                fecha_registro: new Date().toISOString()
            }
        ];
        localStorage.setItem('inventario', JSON.stringify(inventario));
    }
    
    // Prácticas
    if (!localStorage.getItem('practicas')) {
        localStorage.setItem('practicas', JSON.stringify([]));
    }
    
    // Préstamos
    if (!localStorage.getItem('prestamos')) {
        localStorage.setItem('prestamos', JSON.stringify([]));
    }
    
    // Movimientos de inventario
    if (!localStorage.getItem('movimientos_inventario')) {
        localStorage.setItem('movimientos_inventario', JSON.stringify([]));
    }
}

// Funciones de acceso a datos
const data = {
    // Usuarios
    getUsuarios: () => JSON.parse(localStorage.getItem('usuarios') || '[]'),
    
    saveUsuarios: (usuarios) => {
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    },
    
    getUsuarioByEmail: (email) => {
        const usuarios = data.getUsuarios();
        return usuarios.find(u => u.correo === email);
    },
    
    getUsuarioById: (id) => {
        const usuarios = data.getUsuarios();
        return usuarios.find(u => u.id_usuario === id);
    },
    
    addUsuario: (usuario) => {
        const usuarios = data.getUsuarios();
        const newId = usuarios.length > 0 
            ? Math.max(...usuarios.map(u => u.id_usuario)) + 1 
            : 1;
        usuario.id_usuario = newId;
        usuario.activo = usuario.activo !== undefined ? usuario.activo : true;
        usuarios.push(usuario);
        data.saveUsuarios(usuarios);
        return usuario;
    },
    
    updateUsuario: (id, updates) => {
        const usuarios = data.getUsuarios();
        const index = usuarios.findIndex(u => u.id_usuario === id);
        if (index !== -1) {
            usuarios[index] = { ...usuarios[index], ...updates };
            data.saveUsuarios(usuarios);
            return usuarios[index];
        }
        return null;
    },
    
    deleteUsuario: (id) => {
        const usuarios = data.getUsuarios();
        const filtered = usuarios.filter(u => u.id_usuario !== id);
        data.saveUsuarios(filtered);
    },
    
    // Roles
    getRoles: () => JSON.parse(localStorage.getItem('roles') || '[]'),
    
    // Inventario
    getInventario: () => JSON.parse(localStorage.getItem('inventario') || '[]'),
    
    saveInventario: (inventario) => {
        localStorage.setItem('inventario', JSON.stringify(inventario));
    },
    
    addInventarioItem: (item) => {
        const inventario = data.getInventario();
        const newId = inventario.length > 0 
            ? Math.max(...inventario.map(i => i.id_inventario)) + 1 
            : 1;
        item.id_inventario = newId;
        item.fecha_registro = new Date().toISOString();
        inventario.push(item);
        data.saveInventario(inventario);
        return item;
    },
    
    updateInventarioItem: (id, updates) => {
        const inventario = data.getInventario();
        const index = inventario.findIndex(i => i.id_inventario === id);
        if (index !== -1) {
            inventario[index] = { ...inventario[index], ...updates };
            data.saveInventario(inventario);
            return inventario[index];
        }
        return null;
    },
    
    deleteInventarioItem: (id) => {
        const inventario = data.getInventario();
        const filtered = inventario.filter(i => i.id_inventario !== id);
        data.saveInventario(filtered);
    },
    
    // Prácticas
    getPracticas: () => JSON.parse(localStorage.getItem('practicas') || '[]'),
    
    savePracticas: (practicas) => {
        localStorage.setItem('practicas', JSON.stringify(practicas));
    },
    
    addPractica: (practica) => {
        const practicas = data.getPracticas();
        const newId = practicas.length > 0 
            ? Math.max(...practicas.map(p => p.id_practica)) + 1 
            : 1;
        practica.id_practica = newId;
        practicas.push(practica);
        data.savePracticas(practicas);
        return practica;
    },
    
    // Préstamos
    getPrestamos: () => JSON.parse(localStorage.getItem('prestamos') || '[]'),
    
    savePrestamos: (prestamos) => {
        localStorage.setItem('prestamos', JSON.stringify(prestamos));
    },
    
    addPrestamo: (prestamo) => {
        const prestamos = data.getPrestamos();
        const newId = prestamos.length > 0 
            ? Math.max(...prestamos.map(p => p.id_prestamo)) + 1 
            : 1;
        prestamo.id_prestamo = newId;
        prestamos.push(prestamo);
        data.savePrestamos(prestamos);
        return prestamo;
    },
    
    updatePrestamo: (id, updates) => {
        const prestamos = data.getPrestamos();
        const index = prestamos.findIndex(p => p.id_prestamo === id);
        if (index !== -1) {
            prestamos[index] = { ...prestamos[index], ...updates };
            data.savePrestamos(prestamos);
            return prestamos[index];
        }
        return null;
    },
    
    // Movimientos
    addMovimiento: (movimiento) => {
        const movimientos = JSON.parse(localStorage.getItem('movimientos_inventario') || '[]');
        const newId = movimientos.length > 0 
            ? Math.max(...movimientos.map(m => m.id_movimiento)) + 1 
            : 1;
        movimiento.id_movimiento = newId;
        movimiento.fecha = new Date().toISOString();
        movimientos.push(movimiento);
        localStorage.setItem('movimientos_inventario', JSON.stringify(movimientos));
        return movimiento;
    },
    
    getMovimientos: () => JSON.parse(localStorage.getItem('movimientos_inventario') || '[]')
};

// Inicializar al cargar
initData();


