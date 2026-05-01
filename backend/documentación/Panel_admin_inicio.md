# Panel de inicio del administrador

Esta funcionalidad añade una página de inicio para el rol de administrador.

El objetivo es que el administrador tenga una vista rápida del estado general de la academia nada más entrar en su panel.

### Ruta del frontend

La página se muestra dentro del dashboard de administrador:

```text
/admin/dashboard
```

En `frontend/src/App.jsx` se ha añadido una ruta hija vacía para que el inicio del administrador cargue automáticamente al entrar al panel:

```jsx
<Route path="/admin/dashboard" element={<AdminDashboard />} >
    <Route path="" element={<AdminInicioSeccion />} />
    <Route path="alumnos" element={<AlumnosSeccion />}/>
    <Route path="pagos" element={<PagosSeccion />} />
    <Route path="facturacion" element={<FacturacionSeccion />} />
</Route>
```

### Componente principal

El componente creado para esta funcionalidad es:

```text
frontend/src/components/AdminInicioSeccion.jsx
```

Este componente carga los datos necesarios al montarse y muestra:

- Total de alumnos apuntados a la academia.
- Total de cursos/grupos registrados.
- Total de pagos pendientes.
- Lista con los 5 últimos pagos recibidos.

### Endpoints utilizados

La sección consume varios endpoints ya existentes del backend.

#### Total de alumnos

Petición:

```http
GET /api/alumnos?page=1
```

Se utiliza el campo `meta.total` de la respuesta paginada para mostrar el contador total de alumnos.

Si no existe `meta.total`, el frontend usa como respaldo la longitud del array `data`.

#### Total de cursos

Petición:

```http
GET /api/grupos?page=1
```

Se utiliza el campo `meta.total` de la respuesta paginada para mostrar el contador total de cursos/grupos.

Si no existe `meta.total`, el frontend usa como respaldo la longitud del array `data`.

#### Total de pagos pendientes

Petición:

```http
GET /api/pagos?estado=PENDIENTE&page=1
```

El endpoint `/api/pagos` permite filtrar por estado. Para este contador se solicita solamente el estado `PENDIENTE`.

Se utiliza el campo `meta.total` de la respuesta paginada para mostrar el número total de pagos pendientes.

#### Últimos pagos recibidos

Petición:

```http
GET /api/pagos?page=1
```

El frontend toma los primeros 5 pagos de la primera página:

```js
setUltimosPagos((pagosResponse.data?.data || []).slice(0, 5));
```

Para que estos pagos sean realmente los últimos, el backend ordena los pagos por fecha descendente y después por `id_pago` descendente.

### Cambio en backend

En el controlador:

```text
backend/app/Http/Controllers/PagoController.php
```

Se ha actualizado el método `listarTodosLosPagos` para ordenar los resultados:

```php
->orderByDesc('fecha')
->orderByDesc('id_pago')
->paginate(10);
```

Esto afecta al endpoint:

```http
GET /api/pagos
```

El orden resultante muestra primero los pagos más recientes. Si dos pagos tienen la misma fecha, se muestra primero el de mayor `id_pago`.

### Acceso y permisos

Esta página debe usarse con un usuario administrador autenticado.

Los endpoints `/api/alumnos` y `/api/pagos` están protegidos por:

```php
Route::middleware(['auth:sanctum', 'ability:admin'])
```

El endpoint `/api/grupos` está disponible para cualquier usuario autenticado:

```php
Route::middleware(['auth:sanctum'])
```

El token se añade automáticamente desde el frontend mediante el interceptor definido en:

```text
frontend/src/api/axios.js
```

### Estados visuales

El componente contempla tres estados:

- Cargando: muestra el spinner global `.loading-spinner`.
- Error: muestra un mensaje indicando que no se pudo cargar el resumen.
- Correcto: muestra los contadores y la lista de pagos.

Si todavía no hay pagos registrados, se muestra el mensaje:

```text
Todavía no hay pagos registrados.
```

### Archivos modificados o añadidos

Archivos del frontend:

```text
frontend/src/components/AdminInicioSeccion.jsx
frontend/src/App.jsx
frontend/src/pages/admin/AdminDashboard.jsx
```

Archivo del backend:

```text
backend/app/Http/Controllers/PagoController.php
```

### Comprobación en desarrollo

Para probar esta funcionalidad en local:

1. Arrancar el backend con `php artisan serve`.
2. Arrancar el frontend con `npm run dev`.
3. Iniciar sesión con un usuario administrador.
4. Entrar en `/admin/dashboard`.
5. Comprobar que aparecen los contadores y la lista de los últimos pagos.

También se puede revisar directamente el endpoint de pagos:

```http
GET /api/pagos?page=1
```

Los primeros registros deben corresponder a los pagos más recientes.
