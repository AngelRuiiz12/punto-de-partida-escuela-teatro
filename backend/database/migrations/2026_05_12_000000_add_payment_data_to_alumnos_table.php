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
        Schema::table('alumnos', function (Blueprint $table) {
            $table->string('titular_cuenta')->nullable();
            $table->string('iban', 34)->nullable();
            $table->string('entidad_bancaria')->nullable();
            $table->string('certificado_bancario')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('alumnos', function (Blueprint $table) {
            $table->dropColumn([
                'titular_cuenta',
                'iban',
                'entidad_bancaria',
                'certificado_bancario',
            ]);
        });
    }
};
