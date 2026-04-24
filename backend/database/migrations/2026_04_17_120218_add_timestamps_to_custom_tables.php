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
        // Table: periodos_pago
        Schema::table('periodos_pago', function (Blueprint $table) {
            $table->timestamps();
        });

        // Table: rel_alumnos_grupos
        Schema::table('rel_alumnos_grupos', function (Blueprint $table) {
            $table->timestamps();
        });

        // Table: pagos
        Schema::table('pagos', function (Blueprint $table) {
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('periodos_pago', function (Blueprint $table) {
            $table->dropTimestamps();
        });

        Schema::table('rel_alumnos_grupos', function (Blueprint $table) {
            $table->dropTimestamps();
        });

        Schema::table('pagos', function (Blueprint $table) {
            $table->dropTimestamps();
        });
    }
};
