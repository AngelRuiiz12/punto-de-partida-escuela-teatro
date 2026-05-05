# Gestión de Grupos

Esta sección permite a los administradores gestionar todo el catálogo de grupos que tiene la empresa, organizando a los alumnos en grupos específicos según su nivel y horario.

## 1. Modelo de Datos

La gestión de grupos se apoya en dos tablas principales:
- **`grupos`**: Almacena la información del grupo (día, hora, profesor, nivel, sala y capacidad máxima).
- **`rel_alumnos_grupos`**: Tabla intermedia que gestiona la relación Muchos-a-Muchos entre Alumnos y Grupos, permitiendo que un alumno esté en varios grupos y viceversa. Incluye el campo `curso` para el histórico académico.

## 2. API Endpoints (Backend)

Todos los endpoints de gestión requieren autenticación de administrador (`ability:admin`).

### Grupos
- **GET `/api/grupos`**: Devuelve el listado de todos los grupos con sus alumnos matriculados (Eager Loading).
- **POST `/api/grupos`**: Crea un nuevo grupo. Requiere validación mediante `CreateGrupoRequest`.
- **DELETE `/api/grupos/{id}`**: Elimina un grupo por completo. Debido a la restricción `onDelete('cascade')`, se eliminan también todas las asociaciones de alumnos de ese grupo.

### Asociaciones (Matrículas)
- **POST `/api/alumnos/grupos/asociar`**: Matricula a un alumno en un grupo para un curso específico.
- **DELETE `/api/alumnos/grupos/asociar/{id}`**: Elimina una matrícula específica (desvincula al alumno del grupo).

## 3. Interfaz de Usuario (Frontend)

La funcionalidad se centraliza en el componente `GruposSeccion.jsx`.

### Vistas principales:
1. **Listado de Tarjetas**: Muestra un resumen, en formato tarjetas, de cada grupo y su ratio de ocupación (Alumnos actuales / Capacidad máxima).
2. **Panel de Detalles**: Al seleccionar un grupo, se muestra en la parte derecha la lista de alumnos inscritos con scroll interno para optimizar el espacio.

### Acciones disponibles:
- **Creación**: Mediante un botón global (+ Crear Nuevo Grupo) que abre un modal con el formulario de nuevo grupo.
- **Eliminación de Grupo**: Botón en cada tarjeta con confirmación de seguridad.
- **Desvinculación de Alumnos**: Botón directo en la lista de detalles del grupo para eliminar matrículas individuales.
