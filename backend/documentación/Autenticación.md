# Autenticación

La autenticación de la aplicación utiliza un sistema de **tokens de API**, a la hora de iniciar sesión el usuario recibe un token la cual puede añadir a una petición para darle acceso.

# Como usarlo desde el frontend

Antes de empezar, sigue los pasos de instalación y preparación en el README.md, y ejecuta el backend. Por defecto va a estar corriendo en `localhost:8000`, entonces todas las URIs que pongo abajo se prefijan con `http://localhost:8000`.

Primero, hay que enviar una petición al endpoint `/api/login` (usuarios alumnos), o al `/api/admin/login` (usuarios admins) con un cuerpo json asi:
````json
{
    "email" : "nombre@gmail.com",
    "password" : "contraseñasupersegura"
}
````

Si las **credenciales** eran **correctas**, el cuerpo de la respuesta va a contener dos cosas, un objeto con algunos datos del usuario, y el token de autenticación:
```json
{
    "admin": {
        "id_administrador": 1,
        "nombre_usuario": "charles",
        "email": "charlie@test.com"
    },
    "token": "9|RlkF9PxWl2b7BcS2K9iiV2jiK98uWltaQ4wXL4fOf34a8e25"
}
```

Si las **credenciales** eran **incorrectas**, la respuesta va a ser un error código 401 con el cuerpo:
```json
{
    "message": "Invalid credentials"
}
```

Ahora, después de hacer ese inicio de sesión, el **token se debe guardar en el frontend** en estado/localstorage/etc.

Luego para acceder a un endpoint protegido, en la petición hay que **añadir la cabecera `Authorization`** con el contenido siguiente:
```
Bearer {{ token extraido del login }}

Por ejemplo:
Bearer 9|RlkF9PxWl2b7BcS2K9iiV2jiK98uWltaQ4wXL4fOf34a8e25
```

Para optimizar el desarrollo, utilizamos un **interceptor de Axios** que recupera el token del almacenamiento local (localstorage) y lo inyecta en cada petición saliente de forma transparente:
```
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

Si el usuario que ha iniciado sesión tiene permiso para acceder a ese endpoint, pues va a recibir una respuesta buena.

En caso de que no tenga permiso, va a recibir un error 403 con un cuerpo json explicándolo.
