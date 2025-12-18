/**
 * AUTOTRONIX360º - MÓDULO DE REPORTES
 */

let currentReportData = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkSession()) {
        window.location.href = 'index.html';
        return;
    }
    
    roles.loadMenu();
    
    setupEventListeners();
    loadDocentesFilter();
    setupTipoReporte();
});

function setupEventListeners() {
    const tipoReporte = document.getElementById('tipoReporte');
    if (tipoReporte) {
        tipoReporte.addEventListener('change', setupTipoReporte);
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

function setupTipoReporte() {
    const tipo = document.getElementById('tipoReporte').value;
    const fechaGroup = document.getElementById('fechaGroup');
    const fechaFinGroup = document.getElementById('fechaFinGroup');
    const docenteGroup = document.getElementById('docenteGroup');
    
    // Ocultar todos
    if (fechaGroup) fechaGroup.style.display = 'none';
    if (fechaFinGroup) fechaFinGroup.style.display = 'none';
    if (docenteGroup) docenteGroup.style.display = 'none';
    
    // Mostrar según tipo
    if (tipo === 'periodo') {
        if (fechaGroup) fechaGroup.style.display = 'block';
        if (fechaFinGroup) fechaFinGroup.style.display = 'block';
    }
    
    if (tipo === 'docente' || tipo === 'practicas') {
        if (docenteGroup) docenteGroup.style.display = 'block';
    }
}

function loadDocentesFilter() {
    const docenteFilter = document.getElementById('docenteFilter');
    if (!docenteFilter) return;
    
    const usuarios = data.getUsuarios().filter(u => u.rol_nombre === 'DOCENTE');
    docenteFilter.innerHTML = '<option value="">Todos</option>';
    usuarios.forEach(usuario => {
        const option = document.createElement('option');
        option.value = usuario.id_usuario;
        option.textContent = usuario.nombre_completo;
        docenteFilter.appendChild(option);
    });
}

function generarReporte() {
    const tipo = document.getElementById('tipoReporte').value;
    const content = document.getElementById('reporteContent');
    
    let reporteData = null;
    let html = '';
    
    switch(tipo) {
        case 'inventario':
            reporteData = generarReporteInventario();
            html = renderInventarioReport(reporteData);
            break;
        case 'practicas':
            reporteData = generarReportePracticas();
            html = renderPracticasReport(reporteData);
            break;
        case 'docente':
            reporteData = generarReportePorDocente();
            html = renderDocenteReport(reporteData);
            break;
        case 'material':
            reporteData = generarReportePorMaterial();
            html = renderMaterialReport(reporteData);
            break;
        case 'periodo':
            reporteData = generarReportePorPeriodo();
            html = renderPeriodoReport(reporteData);
            break;
        case 'faltantes':
            reporteData = generarReporteFaltantes();
            html = renderFaltantesReport(reporteData);
            break;
    }
    
    currentReportData = reporteData;
    content.innerHTML = html;
    
    // Mostrar botones de exportación
    document.getElementById('exportCSVBtn').style.display = 'inline-block';
    document.getElementById('exportExcelBtn').style.display = 'inline-block';
    document.getElementById('exportPDFBtn').style.display = 'inline-block';
    document.getElementById('sendEmailBtn').style.display = 'inline-block';
    document.getElementById('sendWhatsAppBtn').style.display = 'inline-block';
}

function generarReporteInventario() {
    const inventario = data.getInventario();
    return {
        tipo: 'Inventario Disponible',
        datos: inventario,
        total: inventario.length
    };
}

function generarReportePracticas() {
    const practicas = data.getPracticas();
    const docenteId = document.getElementById('docenteFilter').value;
    
    let filtered = practicas;
    if (docenteId) {
        filtered = practicas.filter(p => p.id_docente === parseInt(docenteId));
    }
    
    return {
        tipo: 'Por Prácticas',
        datos: filtered,
        total: filtered.length
    };
}

function generarReportePorDocente() {
    const practicas = data.getPracticas();
    const docenteId = document.getElementById('docenteFilter').value;
    
    let filtered = practicas;
    if (docenteId) {
        filtered = practicas.filter(p => p.id_docente === parseInt(docenteId));
    }
    
    const porDocente = {};
    filtered.forEach(p => {
        const docente = data.getUsuarios().find(u => u.id_usuario === p.id_docente);
        const nombre = docente ? docente.nombre_completo : 'Desconocido';
        if (!porDocente[nombre]) {
            porDocente[nombre] = [];
        }
        porDocente[nombre].push(p);
    });
    
    return {
        tipo: 'Por Docente',
        datos: porDocente,
        total: filtered.length
    };
}

function generarReportePorMaterial() {
    const practicas = data.getPracticas();
    const materiales = {};
    
    practicas.forEach(p => {
        if (p.materiales) {
            p.materiales.forEach(m => {
                const item = data.getInventario().find(i => i.id_inventario === m.id_inventario);
                if (item) {
                    const key = item.codigo;
                    if (!materiales[key]) {
                        materiales[key] = {
                            codigo: item.codigo,
                            nombre: item.nombre,
                            cantidad_usada: 0
                        };
                    }
                    materiales[key].cantidad_usada += m.cantidad_usada;
                }
            });
        }
    });
    
    return {
        tipo: 'Por Material',
        datos: Object.values(materiales),
        total: Object.keys(materiales).length
    };
}

function generarReportePorPeriodo() {
    const fechaInicio = document.getElementById('fechaInicio').value;
    const fechaFin = document.getElementById('fechaFin').value;
    
    if (!fechaInicio || !fechaFin) {
        alert('Selecciona ambas fechas');
        return null;
    }
    
    const practicas = data.getPracticas();
    const filtered = practicas.filter(p => {
        const fecha = new Date(p.fecha);
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        return fecha >= inicio && fecha <= fin;
    });
    
    return {
        tipo: 'Por Período',
        datos: filtered,
        total: filtered.length,
        periodo: { inicio: fechaInicio, fin: fechaFin }
    };
}

function generarReporteFaltantes() {
    const inventario = data.getInventario();
    const faltantes = inventario.filter(i => i.cantidad === 0 || i.cantidad < 5);
    
    return {
        tipo: 'Materiales Faltantes',
        datos: faltantes,
        total: faltantes.length
    };
}

function renderInventarioReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2><p>Total: ${reporte.total} items</p>`;
    html += '<table class="reporte-table data-table"><thead><tr><th>Código</th><th>Nombre</th><th>Tipo</th><th>Cantidad</th><th>Estado</th></tr></thead><tbody>';
    
    reporte.datos.forEach(item => {
        html += `<tr>
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td>${item.tipo}</td>
            <td>${item.cantidad} ${item.unidad_medida || 'pz'}</td>
            <td>${item.estado}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    return html;
}

function renderPracticasReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2><p>Total: ${reporte.total} prácticas</p>`;
    html += '<table class="reporte-table data-table"><thead><tr><th>Práctica</th><th>Grupo</th><th>Fecha</th><th>Docente</th><th>Materiales</th></tr></thead><tbody>';
    
    reporte.datos.forEach(p => {
        const docente = data.getUsuarios().find(u => u.id_usuario === p.id_docente);
        html += `<tr>
            <td>${p.nombre_practica}</td>
            <td>${p.grupo}</td>
            <td>${new Date(p.fecha).toLocaleDateString('es-MX')}</td>
            <td>${docente ? docente.nombre_completo : 'N/A'}</td>
            <td>${p.materiales ? p.materiales.length : 0}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    return html;
}

function renderDocenteReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2>`;
    
    Object.keys(reporte.datos).forEach(docente => {
        html += `<h3>${docente}</h3>`;
        html += `<p>Total de prácticas: ${reporte.datos[docente].length}</p>`;
        html += '<ul>';
        reporte.datos[docente].forEach(p => {
            html += `<li>${p.nombre_practica} - ${p.grupo} (${new Date(p.fecha).toLocaleDateString('es-MX')})</li>`;
        });
        html += '</ul>';
    });
    
    return html;
}

function renderMaterialReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2><p>Total: ${reporte.total} materiales</p>`;
    html += '<table class="reporte-table data-table"><thead><tr><th>Código</th><th>Nombre</th><th>Cantidad Usada</th></tr></thead><tbody>';
    
    reporte.datos.forEach(m => {
        html += `<tr>
            <td>${m.codigo}</td>
            <td>${m.nombre}</td>
            <td>${m.cantidad_usada}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    return html;
}

function renderPeriodoReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2>`;
    html += `<p>Período: ${new Date(reporte.periodo.inicio).toLocaleDateString('es-MX')} - ${new Date(reporte.periodo.fin).toLocaleDateString('es-MX')}</p>`;
    html += `<p>Total: ${reporte.total} prácticas</p>`;
    html += '<table class="reporte-table data-table"><thead><tr><th>Práctica</th><th>Grupo</th><th>Fecha</th><th>Docente</th></tr></thead><tbody>';
    
    reporte.datos.forEach(p => {
        const docente = data.getUsuarios().find(u => u.id_usuario === p.id_docente);
        html += `<tr>
            <td>${p.nombre_practica}</td>
            <td>${p.grupo}</td>
            <td>${new Date(p.fecha).toLocaleDateString('es-MX')}</td>
            <td>${docente ? docente.nombre_completo : 'N/A'}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    return html;
}

function renderFaltantesReport(reporte) {
    let html = `<h2>${reporte.tipo}</h2><p>Total: ${reporte.total} items</p>`;
    html += '<table class="reporte-table data-table"><thead><tr><th>Código</th><th>Nombre</th><th>Cantidad</th><th>Estado</th></tr></thead><tbody>';
    
    reporte.datos.forEach(item => {
        html += `<tr>
            <td>${item.codigo}</td>
            <td>${item.nombre}</td>
            <td>${item.cantidad} ${item.unidad_medida || 'pz'}</td>
            <td><span class="badge badge-danger">FALTANTE</span></td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    return html;
}

function exportarCSV() {
    if (!currentReportData) return;
    
    let csv = '';
    
    if (currentReportData.tipo === 'Por Docente') {
        // Formato especial para reporte por docente
        csv = 'Docente,Práctica,Grupo,Fecha\n';
        Object.keys(currentReportData.datos).forEach(docente => {
            currentReportData.datos[docente].forEach(p => {
                csv += `"${docente}","${p.nombre_practica}","${p.grupo}","${new Date(p.fecha).toLocaleDateString('es-MX')}"\n`;
            });
        });
    } else if (Array.isArray(currentReportData.datos)) {
        // Generar headers
        const first = currentReportData.datos[0];
        if (first) {
            csv = Object.keys(first).join(',') + '\n';
            currentReportData.datos.forEach(item => {
                csv += Object.values(item).map(v => `"${v}"`).join(',') + '\n';
            });
        }
    }
    
    downloadFile(csv, `reporte_${currentReportData.tipo.replace(/\s/g, '_')}.csv`, 'text/csv');
}

function exportarExcel() {
    // Para Excel real necesitarías una librería como SheetJS
    // Por ahora exportamos como CSV con extensión .xlsx
    exportarCSV();
}

function exportarPDFReporte() {
    const content = document.getElementById('reporteContent').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Reporte - ${currentReportData.tipo}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h2 { color: #9f2241; }
                    table { width: 100%; border-collapse: collapse; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #9f2241; color: white; }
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

function enviarReporteEmail() {
    const subject = `Reporte: ${currentReportData.tipo}`;
    const body = `Adjunto encontrarás el reporte de ${currentReportData.tipo}.\n\nTotal de registros: ${currentReportData.total}`;
    const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
}

function enviarReporteWhatsApp() {
    const texto = `Reporte: ${currentReportData.tipo}\nTotal: ${currentReportData.total} registros`;
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


