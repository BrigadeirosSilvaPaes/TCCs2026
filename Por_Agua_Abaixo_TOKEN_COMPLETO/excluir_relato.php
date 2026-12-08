<?php
/* Endpoint atualizado: o código legado abaixo fica preservado, mas não é executado. */
require_once __DIR__ . "/api_excluir_relato.php";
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

$arquivos = [];
$transacao = false;

try {
    $conn->begin_transaction();
    $transacao = true;

    $stmt = $conn->prepare(
        "SELECT codigo_edicao_hash
         FROM relatos
         WHERE id = ?
         FOR UPDATE"
    );
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $stmt->bind_result($hashArmazenado);
    $encontrado = $stmt->fetch();
    $stmt->close();

    if (!$encontrado) {
        $conn->rollback();
        $transacao = false;

        responder(404, [
            "sucesso" => false,
            "mensagem" => "Relato não encontrado."
        ]);
    }

    if (
        !$hashArmazenado ||
        !hash_equals($hashArmazenado, hash("sha256", $codigo))
    ) {
        $conn->rollback();
        $transacao = false;

        responder(403, [
            "sucesso" => false,
            "mensagem" => "Código secreto incorreto. Não foi possível excluir o relato."
        ]);
    }

    $fotos = $conn->prepare(
        "SELECT caminho_arquivo
         FROM fotos_relatos
         WHERE relato_id = ?"
    );
    $fotos->bind_param("i", $id);
    $fotos->execute();
    $resultado = $fotos->get_result();

    while ($linha = $resultado->fetch_assoc()) {
        $caminho = (string)$linha["caminho_arquivo"];

        // Só aceita nomes de arquivo gerados pelo sistema.
        if (preg_match(
            '#^uploads/relatos/[a-f0-9]{32}\.(jpg|png|webp|gif)$#i',
            $caminho
        )) {
            $arquivos[] = basename($caminho);
        }
    }

    $fotos->close();

    $delFotos = $conn->prepare(
        "DELETE FROM fotos_relatos WHERE relato_id = ?"
    );
    $delFotos->bind_param("i", $id);
    $delFotos->execute();
    $delFotos->close();

    $del = $conn->prepare(
        "DELETE FROM relatos WHERE id = ?"
    );
    $del->bind_param("i", $id);
    $del->execute();
    $apagadas = $del->affected_rows;
    $del->close();

    if (!$apagadas) {
        throw new RuntimeException("Relato não removido.");
    }

    $conn->commit();
    $transacao = false;

    // O banco já confirmou a exclusão.
    $pastaFotos = __DIR__ . "/../uploads/relatos/";

    foreach ($arquivos as $nome) {
        $arquivo = $pastaFotos . $nome;

        if (is_file($arquivo)) {
            @unlink($arquivo);
        }
    }

    responder(200, [
        "sucesso" => true,
        "mensagem" => "Relato excluído com sucesso."
    ]);

} catch (Throwable $erro) {
    if ($transacao) {
        try {
            $conn->rollback();
        } catch (Throwable $ignorado) {
            error_log("Falha ao reverter transação de exclusão.");
        }
    }

    error_log("Erro ao excluir relato: " . $erro->getMessage());

    responder(500, [
        "sucesso" => false,
        "mensagem" => "Erro interno ao excluir o relato."
    ]);
}

/* FIM DO CÓDIGO ORIGINAL PRESERVADO */
