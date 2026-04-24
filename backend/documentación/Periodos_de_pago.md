# Periodos de pago

La entidad PeriodoPago representa un rango de tiempo que puede establecer un administrador, a la cual se relacionan los pagos.

# Endpoints

Para usar estos endpoints, inicia sesión como un administrador, mira la documentación de la autenticación si necesitas más detalles.

**No te olvides** de añadir la **cabecera Authorization** con el token.

### Crear un periodo

Haz una petición `POST` al `/api/periodos-pago` con un cuerpo parecido a lo siguiente:
````json
{
    "fecha_inicio": "2027-04-01",
    "fecha_final": "2027-04-30"
}
````

La respuesta será parecido a esto en caso de que todo vaya correcto:
```json
{
    "status": "success",
    "periodo": {
        "fecha_inicio": "2027-04-01T00:00:00Z",
        "fecha_final": "2027-04-30T23:59:59Z",
        "id_periodo": 8
    }
}
```

### Consultar los periodos

Haz una petición `GET` al `/api/periodos-pago`, **no hace falta parámetros para la página 1**, pero si quieres avanzar páginas, tienes que añadir el parámetro `page` como ves abajo:
```
http://localhost:8000/api/periodos-pago?page=2
```

La respuesta contendrá los periodos (array "data") y muchos detalles más sobre la paginación, como verás aquí:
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
    }
}
```

### Actualizar un periodo

Haz una petición ``PUT`` al `/api/periodos-pago` con el siguiente cuerpo (cambiando el ID por el del periodo que quieres modificar):
````json
{
    "id_periodo" : 100,
    "fecha_inicio" : "2026-01-01",
    "fecha_final" : "2026-01-31"
}
````

La respuesta será igual que la de crear un periodo, pero con los datos actualizados.

### Eliminar 

Haz una petición `DELETE` al `/api/periodos-pago/{id-del-periodo}` sustituyendo esa última parte por el ID del periodo que quieres eliminar.

No hace falta cuerpo, y la respuesta solo contiene `"status" : "success"` en caso de que funcione correctamente.


