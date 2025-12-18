/**
 * AUTOTRONIX360º - MÓDULO DE PRÁCTICAS
 */

let practicaImages = [];
let currentPracticaId = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkSession()) {
        window.location.href = 'index.html';
        return;
    }
    
    roles.loadMenu();
    roles.applyPermissions();
    
    loadPracticas();
    setupEventListeners();
    loadInventarioSelect();
});

function setupEventListeners() {
    const addBtn = document.getElementById('addPracticaBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openPracticaModal());
    }
    
    const form = document.getElementById('practicaForm');
    if (form) {
        form.addEventListener('submit', handlePracticaSubmit);
    }
    
    const imagenesInput = document.getElementById('imagenes');
    if (imagenesInput) {
        imagenesInput.addEventListener('change', handleImageUpload);
    }
    
    const fechaInput = document.getElementById('fecha');
    if (fechaInput) {
        fechaInput.valueAsDate = new Date();
    }
    
    // Cargar nombre del docente
    const docenteNombre = document.getElementById('docente_nombre');
    if (docenteNombre) {
        const user = auth.getCurrentUser();
        docenteNombre.value = user.nombre_completo;
    }
    
    // Establecer hora actual
    const horaInput = document.getElementById('hora');
    if (horaInput) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        horaInput.value = `${hours}:${minutes}`;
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

function loadInventarioSelect() {
    const inventario = data.getInventario();
    const selects = document.querySelectorAll('.material-select');
    
    selects.forEach(select => {
        select.innerHTML = '<option value="">Seleccionar material...</option>';
        inventario.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id_inventario;
            option.textContent = `${item.codigo} - ${item.nombre} (${item.cantidad} ${item.unidad_medida || 'pz'})`;
            select.appendChild(option);
        });
    });
}

function loadPracticas() {
    const practicas = data.getPracticas();
    const user = auth.getCurrentUser();
    const grid = document.getElementById('practicasGrid');
    
    if (!grid) return;
    
    grid.innerHTML = '';
    
    // Filtrar por docente si no es admin
    let filteredPracticas = practicas;
    if (!roles.isAdminSenior() && user.rol_nombre === 'DOCENTE') {
        filteredPracticas = practicas.filter(p => p.id_docente === user.id_usuario);
    }
    
    if (filteredPracticas.length === 0) {
        grid.innerHTML = '<div class="text-center" style="grid-column: 1/-1; padding: 40px;">No hay prácticas registradas</div>';
        return;
    }
    
    filteredPracticas.forEach(practica => {
        const card = document.createElement('div');
        card.className = 'practica-card';
        card.onclick = () => viewPractica(practica.id_practica);
        
        const fecha = new Date(practica.fecha).toLocaleDateString('es-MX');
        const hora = practica.hora || 'N/A';
        const docente = practica.docente_nombre || (data.getUsuarios().find(u => u.id_usuario === practica.id_docente)?.nombre_completo || 'N/A');
        
        card.innerHTML = `
            <h3>${practica.nombre_practica}</h3>
            <p><strong>Grupo:</strong> ${practica.grupo}</p>
            <p><strong>Fecha:</strong> ${fecha}</p>
            <p><strong>Hora:</strong> ${hora}</p>
            <p><strong>Docente:</strong> ${docente}</p>
            <p><strong>Materiales:</strong> ${practica.materiales ? practica.materiales.length : 0} items</p>
        `;
        
        grid.appendChild(card);
    });
}

function openPracticaModal(practicaId = null) {
    if (!roles.hasPermission('canManagePracticas')) {
        alert('No tienes permisos para registrar prácticas');
        return;
    }
    
    currentPracticaId = practicaId;
    const modal = document.getElementById('practicaModal');
    const form = document.getElementById('practicaForm');
    const title = document.getElementById('modalTitle');
    
    practicaImages = [];
    document.getElementById('imagenesPreview').innerHTML = '';
    
    if (practicaId) {
        const practica = data.getPracticas().find(p => p.id_practica === practicaId);
        if (practica) {
            document.getElementById('practicaId').value = practica.id_practica;
            document.getElementById('nombre_practica').value = practica.nombre_practica;
            document.getElementById('grupo').value = practica.grupo;
            document.getElementById('fecha').value = practica.fecha.split('T')[0];
            document.getElementById('hora').value = practica.hora || '';
            
            // Cargar nombre del docente
            const docente = data.getUsuarios().find(u => u.id_usuario === practica.id_docente);
            if (docente) {
                document.getElementById('docente_nombre').value = docente.nombre_completo;
            }
            
            // Cargar materiales
            const container = document.getElementById('materialesContainer');
            container.innerHTML = '';
            if (practica.materiales && practica.materiales.length > 0) {
                practica.materiales.forEach(m => {
                    addMaterialRow(m.id_inventario, m.cantidad_usada);
                });
            } else {
                addMaterialRow();
            }
            
            // Cargar imágenes
            if (practica.imagenes) {
                practicaImages = practica.imagenes;
                practicaImages.forEach((img, idx) => {
                    displayImagePreview(img, idx);
                });
            }
            
            title.textContent = 'Editar Práctica';
        }
    } else {
        form.reset();
        document.getElementById('practicaId').value = '';
        document.getElementById('fecha').valueAsDate = new Date();
        
        // Establecer hora actual
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        document.getElementById('hora').value = `${hours}:${minutes}`;
        
        // Cargar nombre del docente
        const user = auth.getCurrentUser();
        document.getElementById('docente_nombre').value = user.nombre_completo;
        
        const container = document.getElementById('materialesContainer');
        container.innerHTML = '';
        addMaterialRow();
        title.textContent = 'Registrar Nueva Práctica';
    }
    
    loadInventarioSelect();
    modal.classList.add('show');
}

function closePracticaModal() {
    const modal = document.getElementById('practicaModal');
    modal.classList.remove('show');
    currentPracticaId = null;
    practicaImages = [];
    document.getElementById('practicaForm').reset();
    
    // Restaurar valores por defecto
    const user = auth.getCurrentUser();
    document.getElementById('docente_nombre').value = user.nombre_completo;
    document.getElementById('fecha').valueAsDate = new Date();
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('hora').value = `${hours}:${minutes}`;
}

function addMaterialRow(idInventario = null, cantidad = null) {
    const container = document.getElementById('materialesContainer');
    const div = document.createElement('div');
    div.className = 'material-item';
    
    const select = document.createElement('select');
    select.className = 'material-select';
    select.required = true;
    select.innerHTML = '<option value="">Seleccionar material...</option>';
    
    const inventario = data.getInventario();
    inventario.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id_inventario;
        option.textContent = `${item.codigo} - ${item.nombre} (${item.cantidad} ${item.unidad_medida || 'pz'})`;
        if (idInventario && item.id_inventario === idInventario) {
            option.selected = true;
        }
        select.appendChild(option);
    });
    
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'material-cantidad';
    input.min = 1;
    input.placeholder = 'Cantidad';
    input.required = true;
    if (cantidad) input.value = cantidad;
    
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-danger btn-sm';
    btn.textContent = '-';
    btn.onclick = () => {
        if (container.children.length > 1) {
            div.remove();
        } else {
            alert('Debe haber al menos un material');
        }
    };
    
    div.appendChild(select);
    div.appendChild(input);
    div.appendChild(btn);
    container.appendChild(div);
}

function removeMaterial(btn) {
    const container = document.getElementById('materialesContainer');
    if (container.children.length > 1) {
        btn.parentElement.remove();
    } else {
        alert('Debe haber al menos un material');
    }
}

function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                practicaImages.push(event.target.result);
                displayImagePreview(event.target.result, practicaImages.length - 1);
            };
            reader.readAsDataURL(file);
        }
    });
}

function displayImagePreview(imageData, index) {
    const preview = document.getElementById('imagenesPreview');
    const div = document.createElement('div');
    div.className = 'imagen-preview';
    
    const img = document.createElement('img');
    img.src = imageData;
    
    const btn = document.createElement('button');
    btn.textContent = '×';
    btn.onclick = () => {
        practicaImages.splice(index, 1);
        div.remove();
    };
    
    div.appendChild(img);
    div.appendChild(btn);
    preview.appendChild(div);
}

function handlePracticaSubmit(e) {
    e.preventDefault();
    
    const user = auth.getCurrentUser();
    const materiales = [];
    
    const materialItems = document.querySelectorAll('.material-item');
    materialItems.forEach(item => {
        const select = item.querySelector('.material-select');
        const cantidad = item.querySelector('.material-cantidad');
        
        if (select.value && cantidad.value) {
            materiales.push({
                id_inventario: parseInt(select.value),
                cantidad_usada: parseInt(cantidad.value)
            });
        }
    });
    
    const practicaData = {
        nombre_practica: document.getElementById('nombre_practica').value,
        grupo: document.getElementById('grupo').value,
        fecha: document.getElementById('fecha').value,
        hora: document.getElementById('hora').value,
        id_docente: user.id_usuario,
        docente_nombre: user.nombre_completo,
        materiales: materiales,
        imagenes: practicaImages
    };
    
    const practicaId = document.getElementById('practicaId').value;
    
    if (practicaId) {
        // Actualizar
        const practicas = data.getPracticas();
        const index = practicas.findIndex(p => p.id_practica === parseInt(practicaId));
        if (index !== -1) {
            practicas[index] = { ...practicas[index], ...practicaData };
            data.savePracticas(practicas);
        }
        showMessage('Práctica actualizada correctamente', 'success');
    } else {
        // Agregar
        data.addPractica(practicaData);
        
        // Descontar inventario
        materiales.forEach(m => {
            const item = data.getInventario().find(i => i.id_inventario === m.id_inventario);
            if (item) {
                const nuevaCantidad = Math.max(0, item.cantidad - m.cantidad_usada);
                data.updateInventarioItem(m.id_inventario, { cantidad: nuevaCantidad });
                
                // Registrar movimiento
                data.addMovimiento({
                    id_inventario: m.id_inventario,
                    tipo_movimiento: 'SALIDA',
                    cantidad: m.cantidad_usada,
                    motivo: `Práctica: ${practicaData.nombre_practica}`,
                    id_usuario: user.id_usuario
                });
            }
        });
        
        showMessage('Práctica registrada correctamente', 'success');
    }
    
    closePracticaModal();
    loadPracticas();
}

function viewPractica(id) {
    const practica = data.getPracticas().find(p => p.id_practica === id);
    if (!practica) return;
    
    const modal = document.getElementById('viewPracticaModal');
    const content = document.getElementById('practicaViewContent');
    
    const docente = practica.docente_nombre || (data.getUsuarios().find(u => u.id_usuario === practica.id_docente)?.nombre_completo || 'N/A');
    const fecha = new Date(practica.fecha).toLocaleDateString('es-MX', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const hora = practica.hora || 'No especificada';
    
    let materialesHtml = '<table class="data-table" style="margin-top: 10px;"><thead><tr><th>Código</th><th>Material</th><th>Cantidad</th><th>Unidad</th></tr></thead><tbody>';
    if (practica.materiales && practica.materiales.length > 0) {
        practica.materiales.forEach(m => {
            const item = data.getInventario().find(i => i.id_inventario === m.id_inventario);
            if (item) {
                materialesHtml += `<tr>
                    <td>${item.codigo}</td>
                    <td>${item.nombre}</td>
                    <td>${m.cantidad_usada}</td>
                    <td>${item.unidad_medida || 'pz'}</td>
                </tr>`;
            }
        });
    } else {
        materialesHtml += '<tr><td colspan="4" class="text-center">No se registraron materiales</td></tr>';
    }
    materialesHtml += '</tbody></table>';
    
    let imagenesHtml = '';
    if (practica.imagenes && practica.imagenes.length > 0) {
        imagenesHtml = '<div class="imagenes-preview" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); margin-top: 15px;">';
        practica.imagenes.forEach((img, idx) => {
            imagenesHtml += `<div class="imagen-preview" style="position: relative;">
                <img src="${img}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px;">
            </div>`;
        });
        imagenesHtml += '</div>';
    }
    
    content.innerHTML = `
        <div style="padding: 20px;">
            <h2 style="color: #9f2241; margin-bottom: 20px;">${practica.nombre_practica}</h2>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div>
                    <p><strong>Grupo:</strong> ${practica.grupo}</p>
                    <p><strong>Fecha:</strong> ${fecha}</p>
                </div>
                <div>
                    <p><strong>Hora:</strong> ${hora}</p>
                    <p><strong>Docente:</strong> ${docente}</p>
                </div>
            </div>
            
            <h3 style="color: #9f2241; margin-top: 25px; margin-bottom: 10px;">Materiales Utilizados:</h3>
            ${materialesHtml}
            
            ${imagenesHtml ? `<h3 style="color: #9f2241; margin-top: 25px; margin-bottom: 10px;">Imágenes de Referencia:</h3>${imagenesHtml}` : ''}
        </div>
    `;
    
    window.currentPractica = practica;
    modal.classList.add('show');
}

function closeViewModal() {
    const modal = document.getElementById('viewPracticaModal');
    modal.classList.remove('show');
    window.currentPractica = null;
}

function exportarPDF() {
    if (!window.currentPractica) return;
    
    // Usar html2pdf o similar
    const practica = window.currentPractica;
    const content = document.getElementById('practicaViewContent').innerHTML;
    
    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Práctica - ${practica.nombre_practica}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h2 { color: #9f2241; }
                    img { max-width: 100%; height: auto; }
                </style>
            </head>
            <body>
                ${content}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function enviarWhatsApp() {
    if (!window.currentPractica) return;
    
    const practica = window.currentPractica;
    const docente = practica.docente_nombre || (data.getUsuarios().find(u => u.id_usuario === practica.id_docente)?.nombre_completo || 'N/A');
    const fecha = new Date(practica.fecha).toLocaleDateString('es-MX');
    const hora = practica.hora || 'No especificada';
    
    let materialesTexto = '';
    if (practica.materiales && practica.materiales.length > 0) {
        materialesTexto = '\n\n📦 Materiales:\n';
        practica.materiales.forEach(m => {
            const item = data.getInventario().find(i => i.id_inventario === m.id_inventario);
            if (item) {
                materialesTexto += `• ${item.codigo} - ${item.nombre}: ${m.cantidad_usada} ${item.unidad_medida || 'pz'}\n`;
            }
        });
    }
    
    const texto = `🧪 *PRÁCTICA: ${practica.nombre_practica}*\n\n` +
                  `📅 Fecha: ${fecha}\n` +
                  `🕐 Hora: ${hora}\n` +
                  `👥 Grupo: ${practica.grupo}\n` +
                  `👨‍🏫 Docente: ${docente}` +
                  materialesTexto;
    
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
}

function enviarEmail() {
    if (!window.currentPractica) return;
    
    const practica = window.currentPractica;
    const docente = practica.docente_nombre || (data.getUsuarios().find(u => u.id_usuario === practica.id_docente)?.nombre_completo || 'N/A');
    const fecha = new Date(practica.fecha).toLocaleDateString('es-MX');
    const hora = practica.hora || 'No especificada';
    
    let materialesTexto = '';
    if (practica.materiales && practica.materiales.length > 0) {
        materialesTexto = '\n\nMateriales Utilizados:\n';
        practica.materiales.forEach(m => {
            const item = data.getInventario().find(i => i.id_inventario === m.id_inventario);
            if (item) {
                materialesTexto += `- ${item.codigo} - ${item.nombre}: ${m.cantidad_usada} ${item.unidad_medida || 'pz'}\n`;
            }
        });
    }
    
    const subject = `Práctica: ${practica.nombre_practica}`;
    const body = `Detalles de la práctica:\n\n` +
                 `Nombre: ${practica.nombre_practica}\n` +
                 `Grupo: ${practica.grupo}\n` +
                 `Fecha: ${fecha}\n` +
                 `Hora: ${hora}\n` +
                 `Docente: ${docente}` +
                 materialesTexto;
    
    const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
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


