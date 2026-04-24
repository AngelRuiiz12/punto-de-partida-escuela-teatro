<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('periodos_pago', function (Blueprint $table) {
            $table->id('id_periodo');
            $table->date('fecha_inicio');
            $table->date('fecha_final');
        });

        Schema::create('rel_alumnos_grupos', function (Blueprint $table) {
            $table->id('id_alumno_grupo');
            $table->foreignId('id_alumno')->references('id_alumno')->on('alumnos');
            $table->string('nombre_grupo');
            $table->string('curso');
        });

        Schema::create('pagos', function (Blueprint $table) {
            $table->id('id_pago');
            $table->foreignId('id_alumno')->references('id_alumno')->on('alumnos');
            $table->foreignId('id_periodo')->references('id_periodo')->on('periodos_pago');
            $table->decimal('importe');
            $table->date('fecha');
            $table->string('metodo_pago');
            $table->string('tipo_pago');
            $table->string('estado');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('periodos_pago');
        Schema::dropIfExists('rel_alumnos_grupos');
        Schema::dropIfExists('pagos');
    }
};
