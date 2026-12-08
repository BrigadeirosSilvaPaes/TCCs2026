<?php
/* Endpoint atualizado: o código legado abaixo fica preservado, mas não é executado. */
require_once __DIR__ . "/api_editar_relato.php";
exit;

/* INÍCIO DO CÓDIGO ORIGINAL PRESERVADO
*/


header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/conexao.php";

function responder(int $status, array $dados): void {
    http_response_code($status);
    echo json_encode(
        $dados,
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: POST");
    responder(405, [
        "sucesso" => false,
        "mensagem" => "Método não permitido."
    ]);
}

$id = filter_var(
    $_POST["id"] ?? null,
    FILTER_VALIDATE_INT,
    ["options" => ["min_range" => 1]]
);

$codigo = trim((string)($_POST["codigo_edicao"] ?? ""));
$texto = trim((string)($_POST["texto"] ?? ""));

if (!$id) {
    responder(400, [
        "sucesso" => false,
        "mensagem" => "Identificador do relato inválido."
    ]);
}

if (!preg_match('/^[a-f0-9]{64}$/i', $codigo)) {
    responder(400, [
        "sucesso" => false,
        "mensagem" => "Código secreto inválido."
    ]);
}

$tamanho = function_exists("mb_strlen")
    ? mb_strlen($texto, "UTF-8")
    : strlen(utf8_decode($texto));

if ($tamanho < 3 || $tamanho > 2000) {
    responder(400, [
        "sucesso" => false,
        "mensagem" => "O relato deve ter entre 3 e 2000 caracteres."
    ]);
}

try {
    $stmt = $conn->prepare(
        "SELECT codigo_edicao_hash FROM relatos WHERE id = ? LIMIT 1"
    );
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $stmt->bind_result($hashArmazenado);
    $encontrado = $stmt->fetch();
    $stmt->close();

    if (!$encontrado) {
        responder(404, [
            "sucesso" => false,
            "mensagem" => "Relato não encontrado."
        ]);
    }

    if (
        !$hashArmazenado ||
        !hash_equals($hashArmazenado, hash("sha256", $codigo))
    ) {
        responder(403, [
            "sucesso" => false,
            "mensagem" => "Código secreto incorreto. Não foi possível editar o relato."
        ]);
    }

    $upd = $conn->prepare(
        "UPDATE relatos SET texto = ? WHERE id = ?"
    );
    $upd->bind_param("si", $texto, $id);
    $upd->execute();
    $upd->close();

    responder(200, [
        "sucesso" => true,
        "mensagem" => "Relato editado com sucesso."
    ]);

} catch (Throwable $erro) {
    error_log("Erro ao editar relato: " . $erro->getMessage());

    responder(500, [
        "sucesso" => false,
        "mensagem" => "Erro interno ao editar o relato."
    ]);
}

/* FIM DO CÓDIGO ORIGINAL PRESERVADO */
