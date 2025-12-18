/**
 * AUTOTRONIX360º - MÓDULO DE INVENTARIO
 */

let currentEditId = null;
let scannerStream = null;

// Inicializar página
document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkSession()) {
        window.location.href = 'index.html';
        return;
    }
    
    roles.loadMenu();
    roles.applyPermissions();
    
    loadInventario();
    setupEventListeners();
});

function setupEventListeners() {
    // Formulario de item
    const itemForm = document.getElementById('itemForm');
    if (itemForm) {
        itemForm.addEventListener('submit', handleItemSubmit);
    }
    
    // Botón agregar
    const addBtn = document.getElementById('addItemBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openModal());
    }
    
    // Búsqueda
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterInventario);
    }
    
    // Filtro de tipo
    const filterType = document.getElementById('filterType');
    if (filterType) {
        filterType.addEventListener('change', filterInventario);
    }
    
    // Botón escanear
    const scanBtn = document.getElementById('scanBtn');
    if (scanBtn) {
        scanBtn.addEventListener('click', openScanModal);
    }
    
    // Cerrar modal
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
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

function loadInventario() {
    const inventario = data.getInventario();
    const tbody = document.getElementById('inventarioBody');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (inventario.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No hay items en el inventario</td></tr>';
        return;
    }
    
    inventario.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td><span class="badge ${item.tipo === 'HERRAMIENTA' ? 'badge-info' : 'badge-warning'}">${item.tipo}</span></td>
            <td>${item.cantidad}</td>
            <td>${item.unidad_medida || '-'}</td>
            <td><span class="badge badge-${getEstadoBadgeClass(item.estado)}">${item.estado}</span></td>
            <td>${item.ubicacion || '-'}</td>
            <td>
                ${roles.hasPermission('canManageInventario') ? `
                    <button class="btn btn-sm btn-primary" onclick="editItem(${item.id_inventario})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id_inventario})">Eliminar</button>
                ` : '<span class="badge badge-info">Solo lectura</span>'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function getEstadoBadgeClass(estado) {
    const estados = {
        'DISPONIBLE': 'success',
        'EN_USO': 'warning',
        'MANTENIMIENTO': 'info',
        'BAJA': 'danger'
    };
    return estados[estado] || 'info';
}

function filterInventario() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterType = document.getElementById('filterType').value;
    const inventario = data.getInventario();
    const tbody = document.getElementById('inventarioBody');
    
    tbody.innerHTML = '';
    
    const filtered = inventario.filter(item => {
        const matchSearch = !searchTerm || 
            item.codigo.toLowerCase().includes(searchTerm) ||
            item.nombre.toLowerCase().includes(searchTerm);
        const matchType = !filterType || item.tipo === filterType;
        return matchSearch && matchType;
    });
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No se encontraron resultados</td></tr>';
        return;
    }
    
    filtered.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td><span class="badge ${item.tipo === 'HERRAMIENTA' ? 'badge-info' : 'badge-warning'}">${item.tipo}</span></td>
            <td>${item.cantidad}</td>
            <td>${item.unidad_medida || '-'}</td>
            <td><span class="badge badge-${getEstadoBadgeClass(item.estado)}">${item.estado}</span></td>
            <td>${item.ubicacion || '-'}</td>
            <td>
                ${roles.hasPermission('canManageInventario') ? `
                    <button class="btn btn-sm btn-primary" onclick="editItem(${item.id_inventario})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id_inventario})">Eliminar</button>
                ` : '<span class="badge badge-info">Solo lectura</span>'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openModal(itemId = null) {
    if (!roles.hasPermission('canManageInventario')) {
        alert('No tienes permisos para modificar el inventario');
        return;
    }
    
    currentEditId = itemId;
    const modal = document.getElementById('itemModal');
    const form = document.getElementById('itemForm');
    const title = document.getElementById('modalTitle');
    
    if (itemId) {
        const item = data.getInventario().find(i => i.id_inventario === itemId);
        if (item) {
            document.getElementById('itemId').value = item.id_inventario;
            document.getElementById('codigo').value = item.codigo;
            document.getElementById('nombre').value = item.nombre;
            document.getElementById('tipo').value = item.tipo;
            document.getElementById('cantidad').value = item.cantidad;
            document.getElementById('unidad_medida').value = item.unidad_medida || '';
            document.getElementById('estado').value = item.estado;
            document.getElementById('ubicacion').value = item.ubicacion || '';
            title.textContent = 'Editar Item del Inventario';
        }
    } else {
        form.reset();
        document.getElementById('itemId').value = '';
        title.textContent = 'Agregar Item al Inventario';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    const modal = document.getElementById('itemModal');
    modal.classList.remove('show');
    currentEditId = null;
    document.getElementById('itemForm').reset();
}

function handleItemSubmit(e) {
    e.preventDefault();
    
    const itemData = {
        codigo: document.getElementById('codigo').value,
        nombre: document.getElementById('nombre').value,
        tipo: document.getElementById('tipo').value,
        cantidad: parseInt(document.getElementById('cantidad').value),
        unidad_medida: document.getElementById('unidad_medida').value,
        estado: document.getElementById('estado').value,
        ubicacion: document.getElementById('ubicacion').value
    };
    
    const itemId = document.getElementById('itemId').value;
    
    if (itemId) {
        // Actualizar
        data.updateInventarioItem(parseInt(itemId), itemData);
        showMessage('Item actualizado correctamente', 'success');
    } else {
        // Verificar código único
        const inventario = data.getInventario();
        if (inventario.find(i => i.codigo === itemData.codigo)) {
            showMessage('El código ya existe', 'error');
            return;
        }
        // Agregar
        data.addInventarioItem(itemData);
        
        // Registrar movimiento
        const user = auth.getCurrentUser();
        data.addMovimiento({
            id_inventario: data.getInventario().find(i => i.codigo === itemData.codigo).id_inventario,
            tipo_movimiento: 'ENTRADA',
            cantidad: itemData.cantidad,
            motivo: 'Registro inicial',
            id_usuario: user.id_usuario
        });
        
        showMessage('Item agregado correctamente', 'success');
    }
    
    closeModal();
    loadInventario();
}

function editItem(id) {
    openModal(id);
}

function deleteItem(id) {
    if (!confirm('¿Estás seguro de eliminar este item?')) return;
    
    if (!roles.hasPermission('canDeleteRecords') && !roles.isAdminSenior()) {
        alert('No tienes permisos para eliminar registros');
        return;
    }
    
    data.deleteInventarioItem(id);
    showMessage('Item eliminado correctamente', 'success');
    loadInventario();
}

function openScanModal() {
    const modal = document.getElementById('scanModal');
    modal.classList.add('show');
    
    // Iniciar cámara
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
            scannerStream = stream;
            const video = document.getElementById('scannerVideo');
            video.srcObject = stream;
            
            // Simular escaneo (en producción usar librería QR)
            setTimeout(() => {
                const codigo = prompt('Ingresa el código escaneado (simulado):');
                if (codigo) {
                    buscarPorCodigo(codigo);
                }
                closeScanModal();
            }, 2000);
        })
        .catch(err => {
            console.error('Error al acceder a la cámara:', err);
            alert('No se pudo acceder a la cámara. Usa el buscador manual.');
            closeScanModal();
        });
}

function closeScanModal() {
    const modal = document.getElementById('scanModal');
    modal.classList.remove('show');
    
    if (scannerStream) {
        scannerStream.getTracks().forEach(track => track.stop());
        scannerStream = null;
    }
}

function buscarPorCodigo(codigo) {
    document.getElementById('searchInput').value = codigo;
    filterInventario();
}

function showMessage(message, type) {
    // Crear notificación simple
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
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}


