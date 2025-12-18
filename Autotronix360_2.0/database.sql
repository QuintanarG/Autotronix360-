-- ============================================
-- AUTOTRONIX360º - SCRIPT DE BASE DE DATOS
-- Sistema de Control de Inventarios
-- ============================================

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS autotronix360 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE autotronix360;

-- ============================================
-- TABLA: ROLES
-- ============================================
CREATE TABLE IF NOT EXISTS roles (
    id_rol INT PRIMARY KEY AUTO_INCREMENT,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO roles (nombre_rol, descripcion) VALUES
('ADMIN_SENIOR', 'Administrador absoluto del sistema - Gabriela Quintanar'),
('CASETERO', 'Responsable de inventario y préstamos'),
('JEFE_CASETEROS', 'Supervisor del almacén - Ingeniero Bernabé'),
('DOCENTE', 'Solicita material y registra prácticas'),
('DIRECTOR', 'Consulta reportes globales');

-- ============================================
-- TABLA: USUARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nombre_completo VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso TIMESTAMP NULL
);

-- Contraseñas por defecto (en producción usar hash real)
-- admin123, jefe123, casetero123, docente123, director123
INSERT INTO usuarios (nombre_completo, correo, password_hash) VALUES
('Gabriela Quintanar', 'gabriela@escuela.edu.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'), -- admin123
('Ingeniero Bernabé', 'bernabe@escuela.edu.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'), -- jefe123
('Casetero General', 'casetero@escuela.edu.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'), -- casetero123
('Docente Ejemplo', 'docente@escuela.edu.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'), -- docente123
('Director Plantel', 'director@escuela.edu.mx', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'); -- director123

-- ============================================
-- TABLA: USUARIO_ROL (RBAC)
-- ============================================
CREATE TABLE IF NOT EXISTS usuario_rol (
    id_usuario INT,
    id_rol INT,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario, id_rol),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol) ON DELETE CASCADE
);

INSERT INTO usuario_rol (id_usuario, id_rol) VALUES
(1, 1), -- Gabriela ADMIN_SENIOR
(2, 3), -- Bernabé JEFE_CASETEROS
(3, 2), -- Casetero
(4, 4), -- Docente
(5, 5); -- Director

-- ============================================
-- TABLA: PERMISOS
-- ============================================
CREATE TABLE IF NOT EXISTS permisos (
    id_permiso INT PRIMARY KEY AUTO_INCREMENT,
    nombre_permiso VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT
);

INSERT INTO permisos (nombre_permiso, descripcion) VALUES
('canViewDashboard', 'Ver dashboard'),
('canManageInventario', 'Gestionar inventario'),
('canViewInventario', 'Ver inventario'),
('canManagePracticas', 'Gestionar prácticas'),
('canViewPracticas', 'Ver prácticas'),
('canManagePrestamos', 'Gestionar préstamos'),
('canViewPrestamos', 'Ver préstamos'),
('canViewReportes', 'Ver reportes'),
('canManageUsuarios', 'Gestionar usuarios'),
('canManageRoles', 'Gestionar roles'),
('canDeleteRecords', 'Eliminar registros'),
('canExportData', 'Exportar datos');

-- ============================================
-- TABLA: ROL_PERMISO
-- ============================================
CREATE TABLE IF NOT EXISTS rol_permiso (
    id_rol INT,
    id_permiso INT,
    PRIMARY KEY (id_rol, id_permiso),
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol) ON DELETE CASCADE,
    FOREIGN KEY (id_permiso) REFERENCES permisos(id_permiso) ON DELETE CASCADE
);

-- Permisos ADMIN_SENIOR (todos)
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT 1, id_permiso FROM permisos;

-- Permisos CASETERO
INSERT INTO rol_permiso (id_rol, id_permiso) VALUES
(2, 1), -- canViewDashboard
(2, 2), -- canManageInventario
(2, 6); -- canManagePrestamos

-- Permisos JEFE_CASETEROS
INSERT INTO rol_permiso (id_rol, id_permiso) VALUES
(3, 1), -- canViewDashboard
(3, 3), -- canViewInventario
(3, 7), -- canViewPrestamos
(3, 8), -- canViewReportes
(3, 12); -- canExportData

-- Permisos DOCENTE
INSERT INTO rol_permiso (id_rol, id_permiso) VALUES
(4, 1), -- canViewDashboard
(4, 3), -- canViewInventario
(4, 4), -- canManagePracticas
(4, 8), -- canViewReportes
(4, 12); -- canExportData

-- Permisos DIRECTOR
INSERT INTO rol_permiso (id_rol, id_permiso) VALUES
(5, 1), -- canViewDashboard
(5, 3), -- canViewInventario
(5, 5), -- canViewPracticas
(5, 7), -- canViewPrestamos
(5, 8), -- canViewReportes
(5, 12); -- canExportData

-- ============================================
-- TABLA: INVENTARIO
-- ============================================
CREATE TABLE IF NOT EXISTS inventario (
    id_inventario INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    tipo ENUM('HERRAMIENTA', 'INSUMO') NOT NULL,
    cantidad INT NOT NULL DEFAULT 0,
    unidad_medida VARCHAR(20) DEFAULT 'pz',
    estado VARCHAR(50) DEFAULT 'DISPONIBLE',
    ubicacion VARCHAR(100),
    descripcion TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Datos de ejemplo
INSERT INTO inventario (codigo, nombre, tipo, cantidad, unidad_medida, estado, ubicacion) VALUES
('HERR-001', 'Multímetro Digital', 'HERRAMIENTA', 15, 'pz', 'DISPONIBLE', 'Estante A-1'),
('HERR-002', 'Osciloscopio', 'HERRAMIENTA', 5, 'pz', 'DISPONIBLE', 'Estante A-2'),
('HERR-003', 'Fuente de Alimentación', 'HERRAMIENTA', 10, 'pz', 'DISPONIBLE', 'Estante A-3'),
('HERR-004', 'Soldador de Estaño', 'HERRAMIENTA', 20, 'pz', 'DISPONIBLE', 'Estante A-4'),
('INS-001', 'Cable Calibre 12', 'INSUMO', 200, 'm', 'DISPONIBLE', 'Estante B-1'),
('INS-002', 'Fusibles 10A', 'INSUMO', 500, 'pz', 'DISPONIBLE', 'Estante B-2'),
('INS-003', 'Resistencias 1KΩ', 'INSUMO', 1000, 'pz', 'DISPONIBLE', 'Estante B-3'),
('INS-004', 'LEDs Rojos', 'INSUMO', 300, 'pz', 'DISPONIBLE', 'Estante B-4');

-- ============================================
-- TABLA: MOVIMIENTOS_INVENTARIO (TRAZABILIDAD)
-- ============================================
CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id_movimiento INT PRIMARY KEY AUTO_INCREMENT,
    id_inventario INT NOT NULL,
    tipo_movimiento ENUM('ENTRADA', 'SALIDA') NOT NULL,
    cantidad INT NOT NULL,
    motivo VARCHAR(200),
    id_usuario INT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_inventario) REFERENCES inventario(id_inventario) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    INDEX idx_fecha (fecha),
    INDEX idx_inventario (id_inventario)
);

-- ============================================
-- TABLA: PRESTAMOS
-- ============================================
CREATE TABLE IF NOT EXISTS prestamos (
    id_prestamo INT PRIMARY KEY AUTO_INCREMENT,
    id_inventario INT NOT NULL,
    id_docente INT,
    id_casetero INT NOT NULL,
    cantidad INT NOT NULL,
    fecha_prestamo DATE NOT NULL,
    fecha_devolucion DATE NULL,
    estado ENUM('PRESTADO', 'DEVUELTO') DEFAULT 'PRESTADO',
    observaciones TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_inventario) REFERENCES inventario(id_inventario) ON DELETE CASCADE,
    FOREIGN KEY (id_docente) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    FOREIGN KEY (id_casetero) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_estado (estado),
    INDEX idx_fecha_prestamo (fecha_prestamo)
);

-- ============================================
-- TABLA: PRACTICAS
-- ============================================
CREATE TABLE IF NOT EXISTS practicas (
    id_practica INT PRIMARY KEY AUTO_INCREMENT,
    nombre_practica VARCHAR(150) NOT NULL,
    grupo VARCHAR(50) NOT NULL,
    fecha DATE NOT NULL,
    id_docente INT NOT NULL,
    descripcion TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_docente) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_fecha (fecha),
    INDEX idx_docente (id_docente)
);

-- ============================================
-- TABLA: PRACTICA_MATERIAL
-- ============================================
CREATE TABLE IF NOT EXISTS practica_material (
    id_practica INT NOT NULL,
    id_inventario INT NOT NULL,
    cantidad_usada INT NOT NULL,
    PRIMARY KEY (id_practica, id_inventario),
    FOREIGN KEY (id_practica) REFERENCES practicas(id_practica) ON DELETE CASCADE,
    FOREIGN KEY (id_inventario) REFERENCES inventario(id_inventario) ON DELETE CASCADE
);

-- ============================================
-- TABLA: PRACTICA_IMAGENES
-- ============================================
CREATE TABLE IF NOT EXISTS practica_imagenes (
    id_imagen INT PRIMARY KEY AUTO_INCREMENT,
    id_practica INT NOT NULL,
    imagen_data LONGTEXT NOT NULL,
    descripcion VARCHAR(200),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_practica) REFERENCES practicas(id_practica) ON DELETE CASCADE
);

-- ============================================
-- TABLA: REPORTES (HISTÓRICOS)
-- ============================================
CREATE TABLE IF NOT EXISTS reportes (
    id_reporte INT PRIMARY KEY AUTO_INCREMENT,
    tipo_reporte VARCHAR(100) NOT NULL,
    generado_por INT,
    parametros JSON,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generado_por) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    INDEX idx_tipo (tipo_reporte),
    INDEX idx_fecha (fecha)
);

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Inventario con disponibilidad
CREATE OR REPLACE VIEW v_inventario_disponible AS
SELECT 
    i.*,
    (SELECT COUNT(*) FROM prestamos p 
     WHERE p.id_inventario = i.id_inventario 
     AND p.estado = 'PRESTADO') as cantidad_prestada,
    (i.cantidad - COALESCE((SELECT COUNT(*) FROM prestamos p 
                            WHERE p.id_inventario = i.id_inventario 
                            AND p.estado = 'PRESTADO'), 0)) as cantidad_disponible_real
FROM inventario i;

-- Vista: Prácticas con materiales
CREATE OR REPLACE VIEW v_practicas_completas AS
SELECT 
    p.*,
    u.nombre_completo as docente_nombre,
    COUNT(pm.id_inventario) as total_materiales,
    SUM(pm.cantidad_usada) as total_cantidad_usada
FROM practicas p
LEFT JOIN usuarios u ON p.id_docente = u.id_usuario
LEFT JOIN practica_material pm ON p.id_practica = pm.id_practica
GROUP BY p.id_practica;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

-- Procedimiento: Registrar préstamo
DELIMITER //
CREATE PROCEDURE sp_registrar_prestamo(
    IN p_id_inventario INT,
    IN p_id_docente INT,
    IN p_id_casetero INT,
    IN p_cantidad INT
)
BEGIN
    DECLARE v_cantidad_disponible INT;
    
    SELECT cantidad INTO v_cantidad_disponible
    FROM inventario
    WHERE id_inventario = p_id_inventario;
    
    IF v_cantidad_disponible >= p_cantidad THEN
        INSERT INTO prestamos (id_inventario, id_docente, id_casetero, cantidad, fecha_prestamo, estado)
        VALUES (p_id_inventario, p_id_docente, p_id_casetero, p_cantidad, CURDATE(), 'PRESTADO');
        
        UPDATE inventario 
        SET cantidad = cantidad - p_cantidad
        WHERE id_inventario = p_id_inventario;
        
        INSERT INTO movimientos_inventario (id_inventario, tipo_movimiento, cantidad, motivo, id_usuario)
        VALUES (p_id_inventario, 'SALIDA', p_cantidad, 'Préstamo', p_id_casetero);
        
        SELECT 'Préstamo registrado correctamente' as resultado;
    ELSE
        SELECT CONCAT('Cantidad insuficiente. Disponible: ', v_cantidad_disponible) as error;
    END IF;
END //
DELIMITER ;

-- Procedimiento: Devolver préstamo
DELIMITER //
CREATE PROCEDURE sp_devolver_prestamo(
    IN p_id_prestamo INT,
    IN p_id_usuario INT
)
BEGIN
    DECLARE v_id_inventario INT;
    DECLARE v_cantidad INT;
    
    SELECT id_inventario, cantidad INTO v_id_inventario, v_cantidad
    FROM prestamos
    WHERE id_prestamo = p_id_prestamo AND estado = 'PRESTADO';
    
    IF v_id_inventario IS NOT NULL THEN
        UPDATE prestamos
        SET estado = 'DEVUELTO', fecha_devolucion = CURDATE()
        WHERE id_prestamo = p_id_prestamo;
        
        UPDATE inventario
        SET cantidad = cantidad + v_cantidad
        WHERE id_inventario = v_id_inventario;
        
        INSERT INTO movimientos_inventario (id_inventario, tipo_movimiento, cantidad, motivo, id_usuario)
        VALUES (v_id_inventario, 'ENTRADA', v_cantidad, 'Devolución de préstamo', p_id_usuario);
        
        SELECT 'Devolución registrada correctamente' as resultado;
    ELSE
        SELECT 'Préstamo no encontrado o ya devuelto' as error;
    END IF;
END //
DELIMITER ;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Actualizar fecha de último acceso
DELIMITER //
CREATE TRIGGER tr_actualizar_acceso
AFTER UPDATE ON usuarios
FOR EACH ROW
BEGIN
    IF NEW.activo = TRUE THEN
        UPDATE usuarios
        SET fecha_ultimo_acceso = CURRENT_TIMESTAMP
        WHERE id_usuario = NEW.id_usuario;
    END IF;
END //
DELIMITER ;

-- ============================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ============================================
CREATE INDEX idx_inventario_tipo ON inventario(tipo);
CREATE INDEX idx_inventario_estado ON inventario(estado);
CREATE INDEX idx_prestamos_docente ON prestamos(id_docente);
CREATE INDEX idx_practicas_grupo ON practicas(grupo);

-- ============================================
-- FIN DEL SCRIPT
-- ============================================


