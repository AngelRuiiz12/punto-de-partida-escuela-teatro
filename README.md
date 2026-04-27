<div style="width: 100%; background-color: white; padding: 8px;"><p align="center"><img src="logo.png" alt="Logo punto de partida"></p>
</div>

# Sistema pagos punto de partida FFE GS01

Esto es un sistema de pagos desarollado por el grupo GS01 de practicas en Zaitec para la escuela "Punto de partida".

El backend está desarrollado en Laravel con PHP con una base de datos PostgreSQL.

El frontend está hecho con React + Vite.

# Proceso de instalación para el sistema entero (backend + frontend) en windows

1. Instala XAMPP (No tienes que arrancarlo, solo tenerlo instalado)
2. Instala composer
3. Instala docker (para desarrollo local)
4. En el fichero `php.ini` (carpeta xampp/php) quita el `;` de las extensiones `pdo_pgsql` y `pgsql` para activarlos
5. Crea una copia del fichero (raíz de la carpeta backend) `.env.example` llamado `.env` e introduce una clave generada de AES128 (con ChatGPT para local si quieres) para `APP_KEY` e introduce los valores correctos para las opciones de la base de datos
6. Arranca los contenedores (raíz de la carpeta backend) del compose con `docker compose up -d`.
7. Instala las dependencias (raíz de la carpeta backend) con `composer install` (esto puede tardar un rato la primera vez).
8. Ejecuta las migraciones (raíz de la carpeta backend) para crear las tablas iniciales en tu BD local con `php artisan migrate`.
9. Ejecuta la aplicación con `php artisan serve` (raíz de la carpeta backend).
10. Instala las dependencias de React con `npm install` (raíz de la carpeta frontend).
11. Crea una copia del fichero .env.example (raíz de la carpeta frontend) y cambia los valores si es necesario.
12. Arranca el frontend con `npm run dev` (raíz de la carpeta frontend).