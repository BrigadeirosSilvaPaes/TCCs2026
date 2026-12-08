<?php

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$host    = "sql208.infinityfree.com";
$usuario = "if0_43195226";
$senha   = "XXSnFeLewBlocD";
$banco   = "if0_43195226_por_agua_abaixo";  
try {
    $conn = new mysqli(
        $host,
        $usuario,
        $senha,
        $banco,
        3306
    );

    $conn->set_charset("utf8mb4");

} catch (mysqli_sql_exception $erro) {
    error_log("Erro de conexão MySQL: " . $erro->getMessage());

    http_response_code(500);
    header("Content-Type: application/json; charset=utf-8");

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Não foi possível conectar ao banco de dados."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}
