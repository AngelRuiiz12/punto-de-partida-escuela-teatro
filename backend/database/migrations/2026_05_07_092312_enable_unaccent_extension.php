<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Solo para PostgreSQL
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE EXTENSION IF NOT EXISTS unaccent');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Normalmente no queremos deshabilitar extensiones globales en el down,
        // pero si fuera necesario:
        // if (DB::getDriverName() === 'pgsql') {
        //     DB::statement('DROP EXTENSION IF EXISTS unaccent');
        // }
    }
};
