/**
 * AUTOTRONIX360º - SISTEMA DE AUTENTICACIÓN
 */

const auth = {
    // Verificar credenciales
    login: (email, password) => {
        const usuario = data.getUsuarioByEmail(email);
        
        if (!usuario) {
            return { success: false, message: 'Usuario no encontrado' };
        }
        
        if (usuario.password !== password) {
            return { success: false, message: 'Contraseña incorrecta' };
        }
        
        if (!usuario.activo) {
            return { success: false, message: 'Usuario inactivo' };
        }
        
        // Guardar sesión
        const sessionData = {
            id_usuario: usuario.id_usuario,
            nombre_completo: usuario.nombre_completo,
            correo: usuario.correo,
            rol_id: usuario.rol_id,
            rol_nombre: usuario.rol_nombre,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(sessionData));
        
        return { success: true, user: sessionData };
    },
    
    // Cerrar sesión
    logout: () => {
        localStorage.removeItem('currentUser');
    },
    
    // Verificar sesión activa
    checkSession: () => {
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser) return false;
        
        try {
            const user = JSON.parse(currentUser);
            // Verificar que el usuario aún existe
            const usuario = data.getUsuarios().find(u => u.id_usuario === user.id_usuario);
            return usuario && usuario.activo;
        } catch (e) {
            return false;
        }
    },
    
    // Obtener usuario actual
    getCurrentUser: () => {
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser) return null;
        
        try {
            return JSON.parse(currentUser);
        } catch (e) {
            return null;
        }
    },
    
    // Verificar si tiene rol específico
    hasRole: (rolNombre) => {
        const user = auth.getCurrentUser();
        if (!user) return false;
        return user.rol_nombre === rolNombre;
    },
    
    // Verificar si tiene alguno de los roles
    hasAnyRole: (roles) => {
        const user = auth.getCurrentUser();
        if (!user) return false;
        return roles.includes(user.rol_nombre);
    },
    
    // Verificar si es admin senior (Gabriela)
    isAdminSenior: () => {
        return auth.hasRole('ADMIN_SENIOR');
    }
};


