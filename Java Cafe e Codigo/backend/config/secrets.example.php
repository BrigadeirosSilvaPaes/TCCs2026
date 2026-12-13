<?php

/*
 * Modelo publico. Copie para secrets.php apenas no ambiente privado.
 * Nunca versione credenciais reais. Em desenvolvimento, database.php
 * usa variaveis de ambiente ou os valores locais do XAMPP.
 */

return [
    "database" => [
        "host" => "localhost",
        "port" => 3306,
        "database" => "java_cafe_codigo",
        "username" => "",
        "password" => "",
        "charset" => "utf8mb4"
    ],
    "email" => [
        "host" => "smtp.example.com",
        "port" => 587,
        "security" => "tls",
        "username" => "",
        "password" => "",
        "from" => "",
        "from_name" => "Java, Café e Código",
        "contact" => "",
        "charset" => "UTF-8",
        "language" => "pt_br"
    ]
];
