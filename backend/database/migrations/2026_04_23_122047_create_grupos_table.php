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
        Schema::create('grupos', function (Blueprint $table) {
            $table->id('id_grupo');
            $table->string('dia');
            $table->string('hora');
            $table->string('profesor');
            $table->string('nivel');
            $table->string('sala');
            $table->integer('num_max_alumnos');
            $table->timestamps();
        });

        \Illuminate\Support\Facades\DB::table('rel_alumnos_grupos')->truncate();

        // Añadir una clave foránea real y eliminar el nombre solo.
        Schema::table('rel_alumnos_grupos', function (Blueprint $table) {
            $table->foreignId('id_grupo')->references('id_grupo')->on('grupos')->onDelete('cascade');
            $table->dropColumn('nombre_grupo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rel_alumnos_grupos', function (Blueprint $table) {
            $table->dropColumn('id_grupo');
            $table->string('nombre_grupo');
        });

        Schema::dropIfExists('grupos');

    }
};
