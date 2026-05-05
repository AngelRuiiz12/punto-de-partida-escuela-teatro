<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Crear Administradores
        \App\Models\Admin::updateOrCreate(
            ['email' => 'admin@medac.es'],
            [
                'nombre_usuario' => 'admin_central',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
            ]
        );

        // 2. Crear Grupos
        $grupo1 = \App\Models\Grupo::create([
            'dia' => 'Lunes',
            'hora' => '17:00',
            'profesor' => 'Juan Pérez',
            'nivel' => 'Básico',
            'sala' => 'Sala A',
            'num_max_alumnos' => 15
        ]);

        $grupo2 = \App\Models\Grupo::create([
            'dia' => 'Martes',
            'hora' => '18:30',
            'profesor' => 'María García',
            'nivel' => 'Intermedio',
            'sala' => 'Sala B',
            'num_max_alumnos' => 10
        ]);

        $grupo3 = \App\Models\Grupo::create([
            'dia' => 'Miércoles',
            'hora' => '19:00',
            'profesor' => 'Carlos Ruiz',
            'nivel' => 'Avanzado',
            'sala' => 'Sala A',
            'num_max_alumnos' => 12
        ]);

        // 3. Crear Alumnos (Batería de 30 alumnos)
        $nombres = ['Ana', 'Luis', 'Elena', 'Pablo', 'Sofía', 'Marcos', 'Laura', 'Diego', 'Carmen', 'Javier', 'Lucía', 'Mateo', 'Sara', 'Hugo', 'Julia', 'Iván', 'Paula', 'Adrián', 'Marta', 'Rubén', 'Irene', 'Álex', 'Nerea', 'Víctor', 'Clara', 'Mario', 'Andrea', 'Raúl', 'Silvia', 'Oscar'];
        $apellidos = ['Martínez', 'Sánchez', 'Gómez', 'Fernández', 'López', 'Ruiz', 'Alonso', 'García', 'Pérez', 'Rodríguez', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Gutiérrez', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Ramírez', 'Serrano', 'Blanco', 'Molina', 'Morales', 'Suárez', 'Ortega', 'Delgado'];

        $grupos = [$grupo1, $grupo2, $grupo3];
        $periodo = \App\Models\PeriodoPago::first() ?: \App\Models\PeriodoPago::create([
            'fecha_inicio' => '2026-05-01',
            'fecha_final' => '2026-05-31',
        ]);

        // --- ALUMNO DE PRUEBA ESPECÍFICO ---
        $alumnoTest = \App\Models\Alumno::create([
            'nombre' => 'Alumno',
            'apellidos' => 'De Prueba',
            'email' => 'alumno@medac.es',
            'telefono' => '666000111',
            'password' => \Illuminate\Support\Facades\Hash::make('password')
        ]);

        \App\Models\RelacionAlumnoGrupo::create([
            'id_alumno' => $alumnoTest->id_alumno,
            'id_grupo' => $grupo1->id_grupo,
            'curso' => '2025-26'
        ]);

        \App\Models\Pago::create([
            'id_alumno' => $alumnoTest->id_alumno,
            'id_periodo' => $periodo->id_periodo,
            'id_grupo' => $grupo1->id_grupo,
            'importe' => 45.00,
            'fecha' => '2026-05-04',
            'metodo_pago' => 'Tarjeta',
            'tipo_pago' => 'Mensualidad',
            'estado' => 'VALIDADO'
        ]);

        for ($i = 0; $i < 30; $i++) {
            $nombre = $nombres[$i];
            $apellido = $apellidos[$i];
            $email = strtolower($nombre) . $i . "@ejemplo.com";

            $alumno = \App\Models\Alumno::create([
                'nombre' => $nombre,
                'apellidos' => $apellido,
                'email' => $email,
                'telefono' => '600' . str_pad($i, 6, '0', STR_PAD_LEFT),
                'password' => \Illuminate\Support\Facades\Hash::make('password')
            ]);

            // Asignar a un grupo aleatorio
            $grupoAleatorio = $grupos[array_rand($grupos)];
            
            \App\Models\RelacionAlumnoGrupo::create([
                'id_alumno' => $alumno->id_alumno,
                'id_grupo' => $grupoAleatorio->id_grupo,
                'curso' => '2025-26'
            ]);

            // Crear un pago para este alumno
            $estados = ['VALIDADO', 'PENDIENTE', 'RECHAZADO'];
            $metodos = ['Transferencia', 'Efectivo', 'Tarjeta'];
            
            \App\Models\Pago::create([
                'id_alumno' => $alumno->id_alumno,
                'id_periodo' => $periodo->id_periodo,
                'id_grupo' => $grupoAleatorio->id_grupo,
                'importe' => 45.00,
                'fecha' => '2026-05-' . str_pad(rand(1, 5), 2, '0', STR_PAD_LEFT),
                'metodo_pago' => $metodos[array_rand($metodos)],
                'tipo_pago' => 'Mensualidad',
                'estado' => $estados[array_rand($estados)]
            ]);
        }
    }
}
