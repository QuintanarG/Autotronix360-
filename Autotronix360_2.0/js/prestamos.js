/**
 * AUTOTRONIX360º - MÓDULO DE PRÉSTAMOS
 */

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkSession()) {
        window.location.href = 'index.html';
        return;
    }
    
    roles.loadMenu();
    roles.applyPermissions();
    
    loadPrestamos();
    setupEventListeners();
    loadSelects();
});

function setupEventListeners() {
    const addBtn = document.getElementById('addPrestamoBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openPrestamoModal());
    }
    
    const form = document.getElementById('prestamoForm');
    if (form) {
        form.addEventListener('submit', handlePrestamoSubmit);
    }
    
    const filterEstado = document.getElementById('filterEstado');
    if (filterEstado) {
        filterEstado.addEventListener('change', filterPrestamos);
    }
    
    const fechaPrestamo = document.getElementById('fechaPrestamo');
    if (fechaPrestamo) {
        fechaPrestamo.valueAsDate = new Date();
    }
    
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('show');
        });
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            auth.logout();
            window.location.href = 'index.html';
        });
    }
}

function loadSelects() {
    // Cargar inventario
    const inventarioSelect = document.getElementById('inventarioSelect');
    if (inventarioSelect) {
        const inventario = data.getInventario().filter(i => i.tipo === 'HERRAMIENTA' && i.cantidad > 0);
        inventarioSelect.innerHTML = '<option value="">Seleccionar...</option>';
        inventario.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id_inventario;
            option.textContent = `${item.codigo} - ${item.nombre} (Disponible: ${item.cantidad})`;
            inventarioSelect.appendChild(option);
        });
    }
    
    // Cargar docentes
    const docenteSelect = document.getElementById('docenteSelect');
    if (docenteSelect) {
        const usuarios = data.getUsuarios().filter(u => u.rol_nombre === 'DOCENTE');
        docenteSelect.innerHTML = '<option value="">Seleccionar...</option>';
        usuarios.forEach(usuario => {
            const option = document.createElement('option');
            option.value = usuario.id_usuario;
            option.textContent = usuario.nombre_completo;
            docenteSelect.appendChild(option);
        });
    }
}

function loadPrestamos() {
    const prestamos = data.getPrestamos();
    const tbody = document.getElementById('prestamosBody');
    const user = auth.getCurrentUser();
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Filtrar según permisos
    let filteredPrestamos = prestamos;
    if (!roles.isAdminSenior() && user.rol_nombre === 'DOCENTE') {
        filteredPrestamos = prestamos.filter(p => p.id_docente === user.id_usuario);
    }
    
    if (filteredPrestamos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No hay préstamos registrados</td></tr>';
        return;
    }
    
    filteredPrestamos.forEach(prestamo => {
        const item = data.getInventario().find(i => i.id_inventario === prestamo.id_inventario);
        const docente = data.getUsuarios().find(u => u.id_usuario === prestamo.id_docente);
        const casetero = data.getUsuarios().find(u => u.id_usuario === prestamo.id_casetero);
        
        if (!item) return;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td>${docente ? docente.nombre_completo : 'N/A'}</td>
            <td>${casetero ? casetero.nombre_completo : 'N/A'}</td>
            <td>${prestamo.cantidad}</td>
            <td>${new Date(prestamo.fecha_prestamo).toLocaleDateString('es-MX')}</td>
            <td>${prestamo.fecha_devolucion ? new Date(prestamo.fecha_devolucion).toLocaleDateString('es-MX') : '-'}</td>
            <td><span class="badge badge-${prestamo.estado === 'PRESTADO' ? 'warning' : 'success'}">${prestamo.estado}</span></td>
            <td>
                ${prestamo.estado === 'PRESTADO' && roles.hasPermission('canManagePrestamos') ? `
                    <button class="btn btn-sm btn-success" onclick="devolverPrestamo(${prestamo.id_prestamo})">Devolver</button>
                ` : '-'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterPrestamos() {
    const filterEstado = document.getElementById('filterEstado').value;
    const prestamos = data.getPrestamos();
    const tbody = document.getElementById('prestamosBody');
    const user = auth.getCurrentUser();
    
    tbody.innerHTML = '';
    
    let filtered = prestamos;
    
    // Filtrar por rol
    if (!roles.isAdminSenior() && user.rol_nombre === 'DOCENTE') {
        filtered = filtered.filter(p => p.id_docente === user.id_usuario);
    }
    
    // Filtrar por estado
    if (filterEstado) {
        filtered = filtered.filter(p => p.estado === filterEstado);
    }
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No se encontraron resultados</td></tr>';
        return;
    }
    
    filtered.forEach(prestamo => {
        const item = data.getInventario().find(i => i.id_inventario === prestamo.id_inventario);
        const docente = data.getUsuarios().find(u => u.id_usuario === prestamo.id_docente);
        const casetero = data.getUsuarios().find(u => u.id_usuario === prestamo.id_casetero);
        
        if (!item) return;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td>${docente ? docente.nombre_completo : 'N/A'}</td>
            <td>${casetero ? casetero.nombre_completo : 'N/A'}</td>
            <td>${prestamo.cantidad}</td>
            <td>${new Date(prestamo.fecha_prestamo).toLocaleDateString('es-MX')}</td>
            <td>${prestamo.fecha_devolucion ? new Date(prestamo.fecha_devolucion).toLocaleDateString('es-MX') : '-'}</td>
            <td><span class="badge badge-${prestamo.estado === 'PRESTADO' ? 'warning' : 'success'}">${prestamo.estado}</span></td>
            <td>
                ${prestamo.estado === 'PRESTADO' && roles.hasPermission('canManagePrestamos') ? `
                    <button class="btn btn-sm btn-success" onclick="devolverPrestamo(${prestamo.id_prestamo})">Devolver</button>
                ` : '-'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openPrestamoModal() {
    if (!roles.hasPermission('canManagePrestamos')) {
        alert('No tienes permisos para registrar préstamos');
        return;
    }
    
    const modal = document.getElementById('prestamoModal');
    const form = document.getElementById('prestamoForm');
    
    form.reset();
    document.getElementById('prestamoId').value = '';
    document.getElementById('fechaPrestamo').valueAsDate = new Date();
    
    loadSelects();
    modal.classList.add('show');
}

function closePrestamoModal() {
    const modal = document.getElementById('prestamoModal');
    modal.classList.remove('show');
    document.getElementById('prestamoForm').reset();
}

function handlePrestamoSubmit(e) {
    e.preventDefault();
    
    const user = auth.getCurrentUser();
    
    const prestamoData = {
        id_inventario: parseInt(document.getElementById('inventarioSelect').value),
        id_docente: parseInt(document.getElementById('docenteSelect').value),
        id_casetero: user.id_usuario,
        cantidad: parseInt(document.getElementById('cantidadPrestamo').value),
        fecha_prestamo: document.getElementById('fechaPrestamo').value,
        fecha_devolucion: null,
        estado: 'PRESTADO'
    };
    
    // Verificar disponibilidad
    const item = data.getInventario().find(i => i.id_inventario === prestamoData.id_inventario);
    if (!item) {
        showMessage('Item no encontrado', 'error');
        return;
    }
    
    if (item.cantidad < prestamoData.cantidad) {
        showMessage(`No hay suficiente cantidad. Disponible: ${item.cantidad}`, 'error');
        return;
    }
    
    // Registrar préstamo
    data.addPrestamo(prestamoData);
    
    // Descontar inventario
    const nuevaCantidad = item.cantidad - prestamoData.cantidad;
    data.updateInventarioItem(prestamoData.id_inventario, { cantidad: nuevaCantidad });
    
    // Registrar movimiento
    data.addMovimiento({
        id_inventario: prestamoData.id_inventario,
        tipo_movimiento: 'SALIDA',
        cantidad: prestamoData.cantidad,
        motivo: 'Préstamo',
        id_usuario: user.id_usuario
    });
    
    showMessage('Préstamo registrado correctamente', 'success');
    closePrestamoModal();
    loadPrestamos();
}

function devolverPrestamo(id) {
    if (!confirm('¿Confirmar devolución?')) return;
    
    const prestamo = data.getPrestamos().find(p => p.id_prestamo === id);
    if (!prestamo) return;
    
    // Actualizar préstamo
    data.updatePrestamo(id, {
        estado: 'DEVUELTO',
        fecha_devolucion: new Date().toISOString().split('T')[0]
    });
    
    // Restaurar inventario
    const item = data.getInventario().find(i => i.id_inventario === prestamo.id_inventario);
    if (item) {
        const nuevaCantidad = item.cantidad + prestamo.cantidad;
        data.updateInventarioItem(prestamo.id_inventario, { cantidad: nuevaCantidad });
        
        // Registrar movimiento
        const user = auth.getCurrentUser();
        data.addMovimiento({
            id_inventario: prestamo.id_inventario,
            tipo_movimiento: 'ENTRADA',
            cantidad: prestamo.cantidad,
            motivo: 'Devolución de préstamo',
            id_usuario: user.id_usuario
        });
    }
    
    showMessage('Devolución registrada correctamente', 'success');
    loadPrestamos();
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


