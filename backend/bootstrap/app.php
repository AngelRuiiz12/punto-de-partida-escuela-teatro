<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting( // Registra los ficheros con las rutas HTTP y otros tipos de rutas.
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([ // Alias para poder utilizar ability:alumno o ability:admin en las rutas para protegerlos.
            'abilities' => Laravel\Sanctum\Http\Middleware\CheckAbilities::class,
            'ability' => Laravel\Sanctum\Http\Middleware\CheckForAnyAbility::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Devolver un mensaje estandarizado cuando un usuario no tiene permiso para acceder.
        $exceptions->render(function (Illuminate\Auth\Access\AuthorizationException $e, Request $r) {
            if ($r->is("api/*")) {
                return response()->json([
                    'status' => 403,
                    'message' => 'Not authorized to access this endpoint.',
                ], 403);
            }
        });
        $exceptions->render(function (Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException $e, Request $r) {
            if ($r->is("api/*")) {
                return response()->json([
                    'status' => 403,
                    'message' => 'Not authorized to access this endpoint.',
                ], 403);
            }
        });
        $exceptions->render(function (Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, Request $r) {
            if ($r->is("api/*")) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Resource not found: ' . $e->getMessage(),
                ], 404);
            }
        });
    })->create();
