# Alumnos

### Listar todos alumnos (solo accesible a administradores)

Haz una petición `GET` al `/api/alumnos`, **no hace falta parámetros para la página 1**, pero si quieres avanzar páginas, tienes que añadir el parámetro `page` como ves abajo:
```
http://localhost:8000/api/alumnos?page=2
```

La respuesta va a contener un array llamado `data` con los objetos de alumnos, y más objetos relacionados con la paginación:
````json
{
    "data": [
        {
            "id_alumno": 2,
            "nombre": "Alejandro",
            "apellidos": "García García",
            "email": "alejandro.garcía3197@example.com",
            "telefono": "+34 658367947",
            "matriculaciones": []
        },
        {
            "id_alumno": 3,
            "nombre": "María",
            "apellidos": "García García",
            "email": "maría.garcía6393@example.com",
            "telefono": "+34 650730975",
            "matriculaciones": []
        }
    ],
    "links": {
        "first": "http://localhost:8000/api/alumnos?page=1",
        "last": "http://localhost:8000/api/alumnos?page=11",
        "prev": null,
        "next": "http://localhost:8000/api/alumnos?page=2"
    }
}
````

### Asociar un alumno con un grupo (solo accesible a administradores)

Haz una petición `POST` al `/api/alumnos/grupos/asociar` con un cuerpo con la siguiente estructura:
````json
{
    "id_alumno" : 111,
    "id_grupo" : 222,
    "curso" : "2026"
}
````

Si el código de la respuesta es 200, se ha creado la asociación correctamente.

### Consultar datos alumno actual (solo accesible a alumnos)

Haz una petición `GET` al `/api/alumno/datos`, el cuerpo de la respuesta tendrá los siguientes campos:
````json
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
````

El array matriculaciones son los objetos de asociación con grupos.

### Actualizar datos alumno actual (solo accesible a alumnos)

Haz una petición `PUT` al `/api/alumno/datos`, el cuerpo tiene que tener esta estructura, (para no cambiar un dato, sube el valor anterior):
````json
{
    "nombre" : "miguel",
    "apellidos" : "angel",
    "telefono" : "666 66 66 66"
}
````

La respuesta de esto tendrá el mismo contenido que la consulta de datos del alumno actual.
