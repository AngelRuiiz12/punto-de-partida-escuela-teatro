<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

# Proceso de instalación (Windows)

1. Instala XAMPP (No tienes que arrancarlo, solo tenerlo instalado)
2. Instala composer
3. Instala docker (para desarrollo local)
4. En el fichero `php.ini` quita el `;` de las extensiones `pdo_pgsql` y `pgsql` para activarlos
5. Crea una copia del fichero `.env.example` llamado `.env` e introduce una clave generada de AES128 (con ChatGPT para local si quieres) para `APP_KEY` e introduce los valores correctos para las opciones de la base de datos
6. Arranca los contenedores del compose con `docker compose up -d`
7. Instala las dependencias con `composer install` (esto puede tardar un rato la primera vez)
8. Ejecuta las migraciones para crear las tablas iniciales en tu BD local con `php artisan migrate`
9. Ejecuta la aplicación con `php artisan serve`

# Tareas para hacer

- [x] Crear los modelos para pagos, periodos de pagos y relación grupos alumnos.
- [x] Crear las migraciones para las tablas de la última tarea.
- [x] Rehacer los controladores de login para utilizar DTOs en vez de un objeto Request genérico.
- [x] Crear la funcionalidad de crear periodos de pago, la cual solo es accesible a los admins.
- [x] Crear la funcionalidad para que alumnos puedan introducir pagos (manualmente para la fase 1 del proyecto).
- [x] Crear funcionalidad para que un alumno pueda consultar sus datos.
- [x] Crear funcionalidad para que un alumno pueda consultar sus pagos previos.
- [x] Crear funcionalidad para que los admins puedan ver todos los pagos realizados por alumnos.
- [x] Crear funcionalidad para que los admins puedan cambiar el estado de pagos de PENDIENTE a VALIDADO/RECHAZADO manualmente.
- [x] Crear funcionalidad para que los admins puedan listar todos los alumnos.
- [x] Crear funcionalidad para que administradores puedan relacionar alumnos con grupos.



cuentas de prueba ADMIN: email - admin@admin.com / contraseña: 123456     admin@medac.es / password
cuentas de prueba ALUMNO: email - alumno@test.com / contraseña: 123456    alumno@medac.es / password