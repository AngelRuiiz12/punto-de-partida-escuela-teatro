# Periodos de pago

La entidad PeriodoPago representa un rango de tiempo que puede establecer un administrador, a la cual se relacionan los pagos.

# Endpoints

Para usar estos endpoints, inicia sesión como un administrador, mira la documentación de la autenticación si necesitas más detalles.

**No te olvides** de añadir la **cabecera Authorization** con el token.

### Crear un periodo

Haz una petición `POST` al `/api/periodos-pago` con un cuerpo parecido a lo siguiente:
````json
{
    "fecha_inicio": "2027-01-01",
    "fecha_final": "2027-01-31"
}
````

### Consultar los periodos

Haz una petición `GET` al `/api/periodos-pago`, **no hace falta parámetros para la página 1**, pero si quieres avanzar páginas, tienes que añadir el parámetro `page` como ves abajo:
```
http://localhost:8000/api/periodos-pago?page=2
```

La respuesta contendrá los periodos con un monton de detalles más sobre la paginación, como verás aquí:
```json
{
    "data": [
        {
            "id_periodo": 5,
            "fecha_inicio": "2027-01-01",
            "fecha_final": "2027-01-31"
        },
        {
            "id_periodo": 6,
            "fecha_inicio": "2027-02-01",
            "fecha_final": "2027-02-28"
        },
        {
            "id_periodo": 7,
            "fecha_inicio": "2027-03-01",
            "fecha_final": "2027-03-30"
        }
    ],
    "links": {
        "first": "http://localhost:8000/api/periodos-pago?page=1",
        "last": "http://localhost:8000/api/periodos-pago?page=1",
        "prev": null,
        "next": null
    },
    "meta": {
        "current_page": 1,
        "from": 1,
        "last_page": 1,
        "links": [
            {
                "url": null,
                "label": "&laquo; Previous",
                "page": null,
                "active": false
            },
            {
                "url": "http://localhost:8000/api/periodos-pago?page=1",
                "label": "1",
                "page": 1,
                "active": true
            },
            {
                "url": null,
                "label": "Next &raquo;",
                "page": null,
                "active": false
            }
        ],
        "path": "http://localhost:8000/api/periodos-pago",
        "per_page": 15,
        "to": 3,
        "total": 3
    }
}
```
