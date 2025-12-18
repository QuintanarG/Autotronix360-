/**
 * AUTOTRONIX360º - MÓDULO DE GESTIÓN DE USUARIOS
 */

let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkSession()) {
        window.location.href = 'index.html';
        return;
    }
    
    // Verificar permisos
    if (!roles.hasPermission('canManageUsuarios')) {
        alert('No tienes permisos para gestionar usuarios');
        window.location.href = 'dashboard.html';
        return;
    }
    
    roles.loadMenu();
    
    loadUsuarios();
    setupEventListeners();
});

function setupEventListeners() {
    // Formulario de usuario
    const usuarioForm = document.getElementById('usuarioForm');
    if (usuarioForm) {
        usuarioForm.addEventListener('submit', handleUsuarioSubmit);
    }
    
    // Botón agregar
    const addBtn = document.getElementById('addUsuarioBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openModal());
    }
    
    // Búsqueda
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterUsuarios);
    }
    
    // Filtros
    const filterRol = document.getElementById('filterRol');
    if (filterRol) {
        filterRol.addEventListener('change', filterUsuarios);
    }
    
    const filterEstado = document.getElementById('filterEstado');
    if (filterEstado) {
        filterEstado.addEventListener('change', filterUsuarios);
    }
    
    // Toggle menú
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('show');
        });
    }
    
    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            auth.logout();
            window.location.href = 'index.html';
        });
    }
}

function loadUsuarios() {
    const usuarios = data.getUsuarios();
    const tbody = document.getElementById('usuariosBody');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay usuarios registrados</td></tr>';
        return;
    }
    
    usuarios.forEach(usuario => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${usuario.id_usuario}</td>
            <td>${usuario.nombre_completo}</td>
            <td>${usuario.correo}</td>
            <td><span class="badge badge-info">${usuario.rol_nombre.replace('_', ' ')}</span></td>
            <td><span class="badge badge-${usuario.activo ? 'success' : 'danger'}">${usuario.activo ? 'Activo' : 'Inactivo'}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editUsuario(${usuario.id_usuario})">Editar</button>
                ${usuario.id_usuario !== auth.getCurrentUser().id_usuario ? `
                    <button class="btn btn-sm btn-danger" onclick="deleteUsuario(${usuario.id_usuario})">Eliminar</button>
                ` : '<span class="badge badge-info">Usuario actual</span>'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterUsuarios() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterRol = document.getElementById('filterRol').value;
    const filterEstado = document.getElementById('filterEstado').value;
    const usuarios = data.getUsuarios();
    const tbody = document.getElementById('usuariosBody');
    
    tbody.innerHTML = '';
    
    const filtered = usuarios.filter(usuario => {
        const matchSearch = !searchTerm || 
            usuario.nombre_completo.toLowerCase().includes(searchTerm) ||
            usuario.correo.toLowerCase().includes(searchTerm);
        const matchRol = !filterRol || usuario.rol_nombre === filterRol;
        const matchEstado = filterEstado === '' || usuario.activo.toString() === filterEstado;
        return matchSearch && matchRol && matchEstado;
    });
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No se encontraron resultados</td></tr>';
        return;
    }
    
    filtered.forEach(usuario => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${usuario.id_usuario}</td>
            <td>${usuario.nombre_completo}</td>
            <td>${usuario.correo}</td>
            <td><span class="badge badge-info">${usuario.rol_nombre.replace('_', ' ')}</span></td>
            <td><span class="badge badge-${usuario.activo ? 'success' : 'danger'}">${usuario.activo ? 'Activo' : 'Inactivo'}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editUsuario(${usuario.id_usuario})">Editar</button>
                ${usuario.id_usuario !== auth.getCurrentUser().id_usuario ? `
                    <button class="btn btn-sm btn-danger" onclick="deleteUsuario(${usuario.id_usuario})">Eliminar</button>
                ` : '<span class="badge badge-info">Usuario actual</span>'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openModal(usuarioId = null) {
    currentEditId = usuarioId;
    const modal = document.getElementById('usuarioModal');
    const form = document.getElementById('usuarioForm');
    const title = document.getElementById('modalTitle');
    
    if (usuarioId) {
        const usuario = data.getUsuarioById(usuarioId);
        if (usuario) {
            document.getElementById('usuarioId').value = usuario.id_usuario;
            document.getElementById('nombre_completo').value = usuario.nombre_completo;
            document.getElementById('correo_usuario').value = usuario.correo;
            document.getElementById('password_usuario').value = '';
            document.getElementById('password_usuario').placeholder = 'Dejar vacío para no cambiar';
            document.getElementById('password_usuario').required = false;
            document.getElementById('rol_usuario').value = usuario.rol_id;
            document.getElementById('activo_usuario').checked = usuario.activo;
            title.textContent = 'Editar Usuario';
        }
    } else {
        form.reset();
        document.getElementById('usuarioId').value = '';
        document.getElementById('password_usuario').required = true;
        document.getElementById('password_usuario').placeholder = 'Mínimo 6 caracteres';
        document.getElementById('activo_usuario').checked = true;
        title.textContent = 'Agregar Nuevo Usuario';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    const modal = document.getElementById('usuarioModal');
    modal.classList.remove('show');
    currentEditId = null;
    document.getElementById('usuarioForm').reset();
    document.getElementById('password_usuario').required = true;
    document.getElementById('password_usuario').placeholder = 'Mínimo 6 caracteres';
}

function handleUsuarioSubmit(e) {
    e.preventDefault();
    
    const usuarioId = document.getElementById('usuarioId').value;
    const nombre_completo = document.getElementById('nombre_completo').value;
    const correo = document.getElementById('correo_usuario').value;
    const password = document.getElementById('password_usuario').value;
    const rolSelect = document.getElementById('rol_usuario');
    const rol_id = parseInt(rolSelect.value);
    const rol_nombre = rolSelect.options[rolSelect.selectedIndex].dataset.rol;
    const activo = document.getElementById('activo_usuario').checked;
    
    // Validar correo único
    const usuarios = data.getUsuarios();
    const correoExistente = usuarios.find(u => 
        u.correo === correo && u.id_usuario !== parseInt(usuarioId || 0)
    );
    
    if (correoExistente) {
        showMessage('El correo ya está registrado', 'error');
        return;
    }
    
    if (usuarioId) {
        // Actualizar
        const updates = {
            nombre_completo,
            correo,
            rol_id,
            rol_nombre,
            activo
        };
        
        // Solo actualizar password si se proporcionó
        if (password && password.length >= 6) {
            updates.password = password;
        } else if (password && password.length > 0 && password.length < 6) {
            showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }
        
        data.updateUsuario(parseInt(usuarioId), updates);
        showMessage('Usuario actualizado correctamente', 'success');
    } else {
        // Validar password para nuevo usuario
        if (!password || password.length < 6) {
            showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }
        
        // Agregar
        const nuevoUsuario = {
            nombre_completo,
            correo,
            password,
            rol_id,
            rol_nombre,
            activo
        };
        
        data.addUsuario(nuevoUsuario);
        showMessage('Usuario agregado correctamente', 'success');
    }
    
    closeModal();
    loadUsuarios();
}

function editUsuario(id) {
    openModal(id);
}

function deleteUsuario(id) {
    const usuario = data.getUsuarioById(id);
    if (!usuario) return;
    
    // No permitir eliminar al usuario actual
    if (id === auth.getCurrentUser().id_usuario) {
        showMessage('No puedes eliminar tu propio usuario', 'error');
        return;
    }
    
    // No permitir eliminar a Gabriela (Admin Senior)
    if (usuario.rol_nombre === 'ADMIN_SENIOR' && usuario.correo === 'gabriela@escuela.edu.mx') {
        showMessage('No se puede eliminar al Administrador Senior principal', 'error');
        return;
    }
    
    if (!confirm(`¿Estás seguro de eliminar al usuario ${usuario.nombre_completo}?`)) return;
    
    data.deleteUsuario(id);
    showMessage('Usuario eliminado correctamente', 'success');
    loadUsuarios();
}

function showMessage(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        border-radius: 8px;
        z-index: 3000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

