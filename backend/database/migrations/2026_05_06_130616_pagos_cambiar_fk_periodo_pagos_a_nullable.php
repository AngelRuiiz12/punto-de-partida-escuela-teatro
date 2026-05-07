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
        Schema::table('pagos', function (Blueprint $table) {
            // Eliminar el contraint de FK mientras que lo actualizamos.
            $table->dropForeign(['id_periodo']);

            // Modificar la columna y hacerlo un FK de nuevo.
            $table->foreignId('id_periodo')
                ->nullable()
                ->change()
                ->references('id_periodo')
                ->on('periodos_pago')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pagos', function (Blueprint $table) {
            $table->dropForeign(['id_periodo']);

            $table->foreignId('id_periodo')
                ->nullable(false)
                ->change()
                ->references('id_periodo')
                ->on('periodos_pago');
        });
    }
};
