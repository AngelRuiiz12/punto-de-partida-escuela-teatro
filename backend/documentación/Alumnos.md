# Alumnos

Este documento detalla la gestión de alumnos tanto para administradores como para los propios alumnos.

## Gestión de Administrador (Panel de Control)

Todas estas acciones requieren autenticación de administrador (`ability:admin`).

### 1. Listar Alumnos con Filtrado Avanzado
Petición `GET /api/alumnos`. Soporta paginación y los siguientes parámetros de búsqueda:
- `page`: Número de página.
- `search`: Término de búsqueda (Nombre, Apellidos o Email).
- `id_grupo`: Filtra por un grupo específico.
- `sin_grupo`: (Booleano) Si es `true`, devuelve solo alumnos sin ninguna matrícula activa.

**Ejemplo de respuesta:**
````json
{
    "data": [
        {
            "id_alumno": 2,
            "nombre": "Ana",
            "apellidos": "Martínez",
            "email": "ana@ejemplo.com",
            "telefono": "600111222",
            "matriculaciones": [
                {
                    "id_alumno_grupo": 1,
                    "id_grupo": 1,
                    "nombre_grupo": "Básico - Lunes (17:00)",
                    "curso": "2025-26"
                }
            ]
        }
    ],
    "links": { ... }
}
````

### 2. Modificar Datos de un Alumno
Petición `PUT /api/alumnos/{id}`. Permite al administrador corregir la información personal de cualquier alumno.
Cuerpo de la petición:
```json
{
    "nombre": "Nombre Actualizado",
    "apellidos": "Apellidos Actualizados",
    "email": "email@test.com",
    "telefono": "666000111"
}
```

### 3. Gestión de Matrículas (Grupos)
- **Asociar**: `POST /api/alumnos/grupos/asociar`
  - Requiere: `id_alumno`, `id_grupo`, `curso`.
- **Eliminar Matrícula**: `DELETE /api/alumnos/grupos/asociar/{id}`
  - Desvincula al alumno del grupo eliminando el registro en la tabla intermedia.

---

## Interfaz de Usuario (Frontend)

La gestión se realiza mediante el componente `AlumnosSeccion.jsx`, que utiliza un sistema de **Modales**:
- **Detalles**: Vista completa de la ficha del alumno y su historial de grupos.
- **Modificar**: Formulario de edición de datos personales.
- **Asociar**: Panel mixto para ver/eliminar asociaciones actuales y añadir nuevas.

---

## Gestión del Alumno (Perfil)

Estas acciones requieren autenticación de alumno (`ability:alumno`).

### Consultar datos propios
Petición `GET /api/alumno/datos`. Devuelve la ficha completa del alumno autenticado.

### Actualizar datos propios
Petición `PUT /api/alumno/datos`. El alumno solo puede modificar ciertos campos de su perfil.
Cuerpo de la petición:
````json
{
    "nombre" : "miguel",
    "apellidos" : "angel",
    "telefono" : "666 66 66 66"
}
````
