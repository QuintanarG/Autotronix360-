# Autotronix360º - Sistema de Control de Inventarios

Sistema web completo para la gestión de inventarios, préstamos y prácticas del taller de Autotrónica.

## 🎯 Características Principales

- ✅ **Control de Roles y Permisos**: Sistema RBAC con jerarquía estricta
- ✅ **Gestión de Inventario**: CRUD completo de herramientas e insumos
- ✅ **Registro de Prácticas**: Con imágenes y exportación PDF/WhatsApp/Email
- ✅ **Préstamos y Devoluciones**: Control completo de materiales prestados
- ✅ **Reportes Dinámicos**: Múltiples tipos de reportes exportables
- ✅ **Escaneo de Códigos**: Integración con cámara para QR/código de barras
- ✅ **Base de Datos SQL**: Script completo con relaciones y procedimientos

## 👥 Roles del Sistema

### 👑 ADMIN_SENIOR - Gabriela Quintanar
- Permisos absolutos en todo el sistema
- Gestión completa de usuarios, roles y permisos
- Acceso total a todas las funcionalidades

### 🧰 CASETERO
- Registrar y actualizar inventario
- Gestionar préstamos y devoluciones
- Escanear códigos de herramientas

### 🛠️ JEFE_CASETEROS - Ingeniero Bernabé
- Supervisar inventario y préstamos
- Ver reportes globales
- Validar movimientos

### 👩‍🏫 DOCENTE
- Registrar prácticas académicas
- Solicitar materiales
- Generar reportes de sus prácticas

### 🏫 DIRECTOR
- Consultar reportes globales
- Visualizar estadísticas
- Acceso de solo lectura

## 📁 Estructura del Proyecto

```
/autotronica-inventarios
│── index.html          # Página de login
│── dashboard.html      # Panel principal
│── inventario.html     # Gestión de inventario
│── practicas.html      # Registro de prácticas
│── prestamos.html      # Préstamos y devoluciones
│── reportes.html       # Reportes y estadísticas
│── database.sql        # Script de base de datos
│── css/
│   └── styles.css      # Estilos principales
│── js/
│   ├── data.js         # Simulación de base de datos (localStorage)
│   ├── auth.js         # Sistema de autenticación
│   ├── roles.js         # Control de roles y permisos
│   ├── inventario.js    # Módulo de inventario
│   ├── practicas.js     # Módulo de prácticas
│   ├── prestamos.js     # Módulo de préstamos
│   └── reportes.js      # Módulo de reportes
```

## 🚀 Instalación y Uso

### Opción 1: Solo Frontend (localStorage)

1. Clonar o descargar el proyecto
2. Abrir `index.html` en un navegador moderno
3. Usar las credenciales de prueba:

**Credenciales de Prueba:**
- **Admin Senior**: gabriela@escuela.edu.mx / admin123
- **Jefe Caseteros**: bernabe@escuela.edu.mx / jefe123
- **Casetero**: casetero@escuela.edu.mx / casetero123
- **Docente**: docente@escuela.edu.mx / docente123
- **Director**: director@escuela.edu.mx / director123

### Opción 2: Con Base de Datos SQL

1. Importar el script `database.sql` en MySQL/MariaDB
2. Configurar conexión a base de datos (requiere backend)
3. Los datos se almacenarán en la base de datos real

## 🎨 Paleta de Colores Institucional

- **Primario**: `#9f2241` (Rojo institucional)
- **Secundario**: `#bc955c` (Dorado)
- **Gris**: `#98989a` (Gris neutro)

## 📊 Funcionalidades por Módulo

### Dashboard
- Estadísticas generales del sistema
- Actividad reciente
- Accesos rápidos según rol

### Inventario
- Agregar, editar y eliminar items
- Búsqueda y filtros
- Escaneo de códigos QR/código de barras
- Control de estados y ubicaciones

### Prácticas
- Registro de prácticas académicas
- Asociación de materiales utilizados
- Subida de imágenes de referencia
- Exportación a PDF
- Envío por WhatsApp y Email

### Préstamos
- Registro de préstamos a docentes
- Control de devoluciones
- Historial completo
- Descuento automático de inventario

### Reportes
- Por inventario disponible
- Por prácticas
- Por docente
- Por material
- Por período
- Materiales faltantes
- Exportación a CSV, Excel, PDF
- Envío por Email y WhatsApp

## 🔐 Seguridad

- Autenticación basada en sesiones
- Control de acceso por roles (RBAC)
- Validación de permisos en cada acción
- Jerarquía estricta de roles

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript puro (sin frameworks)
- **Almacenamiento**: localStorage (frontend) / MySQL (backend)
- **Diseño**: CSS Grid, Flexbox, Responsive Design

## 📝 Notas Importantes

1. **Sistema Prototipo**: Este sistema funciona completamente en el frontend usando localStorage. Para producción, se requiere un backend que conecte con la base de datos SQL.

2. **Contraseñas**: En producción, todas las contraseñas deben estar hasheadas. El sistema actual usa contraseñas en texto plano para facilitar pruebas.

3. **Escaneo QR**: La funcionalidad de escaneo está simulada. Para producción, se recomienda usar librerías como `jsQR` o `QuaggaJS`.

4. **Exportación PDF**: La exportación PDF usa la función nativa de impresión del navegador. Para PDFs más avanzados, usar librerías como `jsPDF` o `html2pdf.js`.

## 🔄 Próximos Pasos

- [ ] Integración con backend (PHP/Node.js/Python)
- [ ] Implementación real de escaneo QR
- [ ] Mejoras en exportación PDF
- [ ] Notificaciones en tiempo real
- [ ] Dashboard con gráficos
- [ ] App móvil

## 👤 Desarrollo

Sistema desarrollado para el Taller de Autotrónica.

**Regla de Oro del Sistema:**
> "El director observa, el docente trabaja, el casetero ejecuta, Bernabé supervisa... y Gabriela gobierna."

---

© 2024 Autotronix360º - Sistema de Control de Inventarios


