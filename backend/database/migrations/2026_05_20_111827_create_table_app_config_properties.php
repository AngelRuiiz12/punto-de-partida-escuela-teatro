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
        Schema::create('app_config_properties', function (Blueprint $table) {
            $table->id('id_propiedad');
            $table->string('nombre_propiedad')->unique();
            $table->text('descripcion_propiedad');
            $table->string('valor_propiedad');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_config_properties');
    }
};
