# Pagos

La entidad Pago representa un pago realizado por uno de los alumnos.

En la fase 1 del proyecto, estos los introducen manualmente los alumnos, y luego los validan los administradores.

### Ingresar nuevo pago (Solo accesible a alumnos)

Realiza una petición `POST` al `/api/pagos/nuevo-pago` con un cuerpo parecido al siguiente pero con los datos necesarios ajustados:
```json
{
    "id_periodo" : 5,
    "importe" : 185.50,
    "metodo_pago" : "METALICO",
    "tipo_pago" : "MENSUAL",
    "id_grupo" : 1
}
```

El id_periodo se refiere al periodo de pago a la cual el usuario quiere asociar ese pago.

La respuesta será algo parecido a esto:
````json
{
    "status": "success",
    "data": {
        "id_periodo": 5,
        "id_alumno": 2,
        "fecha": "2026-04-24",
        "importe": 185.5,
        "estado": "PENDIENTE",
        "metodo_pago": "METALICO",
        "tipo_pago": "MENSUAL",
        "id_pago": 4,
        "id_grupo": 1
    }
}
````

### Consultar todos pagos del alumno actual (Solo accesible a alumnos)

Ordenado por fecha (más reciente primero).

Realiza una petición `GET` al `/api/pagos/mis-pagos`, sin cuerpo, pero con parámetros de paginación como `?page=2` en la URL si quieres avanzar.

La respuesta se parece a esto:
````json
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
            "estado": "PENDIENTE",
            "periodo_pago": {
                "id_periodo": 5,
                "fecha_inicio": "2027-01-01",
                "fecha_final": "2027-01-30"
            }
        },
        {
            "id_pago": 3,
            "id_alumno": 2,
            "id_periodo": 5,
            "importe": "185.50",
            "fecha": "2026-04-21",
            "metodo_pago": "METALICO",
            "tipo_pago": "MENSUAL",
            "estado": "VALIDADO",
            "periodo_pago": {
                "id_periodo": 5,
                "fecha_inicio": "2027-01-01",
                "fecha_final": "2027-01-30"
            }
        }
    ],
    "links": {
        "first": "http://localhost:8000/api/pagos/mis-pagos?page=1",
        "last": "http://localhost:8000/api/pagos/mis-pagos?page=1",
        "prev": null,
        "next": null
    }
}
````

### Consultar todos pagos realizados por alumnos (Solo accesible a administradores)

Ordenado por fecha (más reciente primero).

Realiza una petición `GET` al `/api/pagos`, sin cuerpo, pero con parámetros de paginación como `?page=2` en la URL si quieres avanzar.

Para este endpoint también hay varios filtros opcionales que puedes combinar como quieras:

- `id_grupo`
- `id_alumno`
- `id_periodo_pago`
- `estado` (pendiente / validado / rechazado)
- `tipo_pago` (anual / mensual)

La respuesta se parece a esto:
````json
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
            "estado": "PENDIENTE",
            "periodo_pago": {
                "id_periodo": 5,
                "fecha_inicio": "2027-01-01",
                "fecha_final": "2027-01-30"
            },
            "id_grupo" : 1
        },
        {
            "id_pago": 3,
            "id_alumno": 2,
            "id_periodo": 5,
            "importe": "185.50",
            "fecha": "2026-04-21",
            "metodo_pago": "METALICO",
            "tipo_pago": "MENSUAL",
            "estado": "VALIDADO",
            "periodo_pago": {
                "id_periodo": 5,
                "fecha_inicio": "2027-01-01",
                "fecha_final": "2027-01-30"
            },
            "id_grupo" : 2
        }
    ],
    "links": {
        "first": "http://localhost:8000/api/pagos?page=1",
        "last": "http://localhost:8000/api/pagos?page=1",
        "prev": null,
        "next": null
    }
}
````

### Actualizar estado de un pago (Solo accesible a administradores)

Realiza una petición `POST` al `/api/pagos/cambiar-estado` con el siguiente cuerpo cambiando los datos necesarios:
````json
{
    "estado" : "VALIDADO",
    "id_pago" : 2
}
````

Y la respuesta en caso de que todo funcione correctamente será como la siguiente:
````json
{
    "status": "success",
    "data": {
        "id_pago": 2,
        "id_alumno": 1,
        "id_periodo": 5,
        "importe": "85.50",
        "fecha": "2026-04-20",
        "metodo_pago": "TARJETA",
        "tipo_pago": "MENSUAL",
        "estado": "VALIDADO"
    }
}
````

