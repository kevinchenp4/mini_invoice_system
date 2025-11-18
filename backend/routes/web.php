<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return ['message' => 'Mini Invoicing System API'];
});