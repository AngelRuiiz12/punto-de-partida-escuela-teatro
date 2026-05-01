# Panel de inicio del alumno

Esta funcionalidad muestra la página de inicio para el rol de alumno.

El objetivo es que el alumno pueda ver un resumen rápido de sus datos principales, su curso asignado y la información de su último pago.

### Ruta del frontend

La página se muestra dentro del dashboard de alumno:

```text
/alumno/dashboard
```

En `frontend/src/App.jsx` existe una ruta hija vacía para que el inicio del alumno cargue automáticamente al entrar al panel:

```jsx
<Route path="/alumno/dashboard" element={<AlumnoDashboard />}>
    <Route path="" element={<InicioSeccion />} />
    <Route path="perfil" element={<PerfilSeccion />} />
    <Route path="realizados" element={<PagosRealizadosSeccion/>} />
    <Route path="pendientes" element={<PagosPendientesSeccion/>} />
    <Route path="nuevo" element={<NuevoPagoSeccion/>} />
</Route>
```

### Componentes implicados

El componente principal de la página de inicio es:

```text
frontend/src/components/InicioSeccion.jsx
```

Este componente se renderiza dentro del layout del dashboard del alumno:

```text
frontend/src/pages/alumno/AlumnoDashboard.jsx
```

`AlumnoDashboard.jsx` es el encargado de cargar los datos desde el backend y pasarlos a las rutas hijas mediante `Outlet context`:

```jsx
<Outlet context={{ alumnoData, grupos, pagos }} />
```

Después, `InicioSeccion.jsx` recupera esos datos con:

```jsx
const { alumnoData, grupos, pagos } = useOutletContext();
```

### Información mostrada

La página de inicio del alumno muestra:

- Nombre del alumno.
- Apellidos del alumno.
- Curso asignado.
- Último pago registrado.
- Detalle del último pago.
- Estado visual del alumno como `Activo`.

Si todavía no hay pagos registrados, se muestra:

```text
Aún no has registrado ningún pago.
```

Si el alumno no tiene curso asignado, se muestra:

```text
No asignado
```

### Endpoints utilizados

La sección de inicio no realiza peticiones directamente.

Las peticiones se hacen desde `AlumnoDashboard.jsx` y los datos se comparten con `InicioSeccion.jsx`.

#### Datos del alumno actual

Petición:

```http
GET /api/alumno/datos
```

Este endpoint devuelve la información del alumno autenticado:

```json
{
    "data": {
        "id_alumno": 1,
        "nombre": "juan",
        "apellidos": "miguel",
        "email": "juan@test.com",
        "telefono": "777 77 77 77",
        "matriculaciones": [
            {
                "id_alumno_grupo": 1,
                "id_alumno": 1,
                "curso": "2026",
                "id_grupo": 1
            }
        ]
    }
}
```

En el frontend se guarda:

```js
setAlumnoData(alumnoResponse.data.data);
setGrupos(alumnoResponse.data.data.matriculaciones || []);
```

#### Pagos del alumno actual

Petición:

```http
GET /api/pagos/mis-pagos
```

Este endpoint devuelve los pagos del alumno autenticado.

La respuesta contiene un array `data` con los pagos:

```json
{
    "data": [
        {
            "id_pago": 4,
            "id_alumno": 2,
            "id_periodo": 5,
            "importe": "185.50",
            "fecha": "2026-04-24",
            "metodo_pago": "METALICO",
            "tipo_pago": "MENSUAL",
            "estado": "PENDIENTE"
        }
    ]
}
```

En el frontend se guarda:

```js
setPagos(pagosResponse.data.data || []);
```

### Lógica del último pago

Para la tarjeta de resumen, `InicioSeccion.jsx` ordena los pagos por fecha descendente y muestra el más reciente:

```js
const lastPago = [...pagos].sort(
  (a, b) => new Date(b.fecha) - new Date(a.fecha),
)[0];
```

El texto mostrado tiene esta estructura:

```text
fecha · importe€ · metodo_pago
```

Ejemplo:

```text
2026-04-24 · 185.50€ · METALICO
```

En la tarjeta de detalle se muestra:

```text
Importe 185.50€ · MENSUAL · PENDIENTE
```

### Acceso y permisos

Esta página debe usarse con un usuario alumno autenticado.

Los endpoints utilizados están protegidos por:

```php
Route::middleware(['auth:sanctum', 'ability:alumno'])
```

Concretamente:

```php
Route::get('/pagos/mis-pagos', [PagoController::class, 'consultarPagosUsuarioActual']);
Route::get('/alumno/datos', [AlumnoController::class, 'consultarDatosUsuarioActual']);
```

El token se añade automáticamente desde el frontend mediante el interceptor definido en:

```text
frontend/src/api/axios.js
```

Si no existe token en `localStorage`, el dashboard redirige al login:

```js
if (!token) {
  navigate("/login");
  return;
}
```

### Uso de datos cacheados

Antes de recibir la respuesta del backend, `AlumnoDashboard.jsx` intenta cargar datos desde `localStorage`:

```js
const cachedUserData = JSON.parse(localStorage.getItem("user_data"));
setAlumnoData(cachedUserData);
```

Esto evita que la pantalla muestre valores `undefined` mientras se cargan los datos reales desde la API.

### Estados visuales

El componente contempla estos estados:

- Cargando: si todavía no existe `alumnoData`, muestra `Loading...`.
- Correcto: muestra el resumen completo del alumno.
- Sin pagos: muestra un mensaje indicando que aún no hay pagos.
- Sin curso: muestra `No asignado`.

El objeto `error` está definido actualmente como `null`, por lo que la rama visual de error existe en el componente pero no se está alimentando desde el dashboard.

### Archivos relacionados

Archivos del frontend:

```text
frontend/src/components/InicioSeccion.jsx
frontend/src/pages/alumno/AlumnoDashboard.jsx
frontend/src/App.jsx
frontend/src/api/axios.js
```

Archivos del backend:

```text
backend/routes/api.php
backend/app/Http/Controllers/AlumnoController.php
backend/app/Http/Controllers/PagoController.php
```

### Comprobación en desarrollo

Para probar esta funcionalidad en local:

1. Arrancar el backend con `php artisan serve`.
2. Arrancar el frontend con `npm run dev`.
3. Iniciar sesión con un usuario alumno.
4. Entrar en `/alumno/dashboard`.
5. Comprobar que aparecen los datos del alumno, el curso y la información del último pago.

También se pueden revisar directamente los endpoints:

```http
GET /api/alumno/datos
GET /api/pagos/mis-pagos
```

Ambas peticiones necesitan un token válido de alumno.
