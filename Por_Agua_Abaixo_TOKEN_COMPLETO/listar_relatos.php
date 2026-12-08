<?php
/* Endpoint atualizado: o código legado abaixo fica preservado, mas não é executado. */
require_once __DIR__ . "/api_listar_relatos.php";
exit;

/* INÍCIO DO CÓDIGO ORIGINAL PRESERVADO
*/


header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/conexao.php";

try {
    $sql = "
        SELECT
            r.id,
            r.texto,
            r.data_hora,
            f.id AS foto_id,
            f.nome_arquivo,
            f.caminho_arquivo,
            f.data_hora AS foto_data_hora
        FROM relatos r
        LEFT JOIN fotos_relatos f
            ON f.relato_id = r.id
        ORDER BY r.data_hora DESC, f.id ASC
    ";

    $resultado = $conn->query($sql);
    $relatos = [];

    while ($linha = $resultado->fetch_assoc()) {
        $id = (int)$linha["id"];

        if (!isset($relatos[$id])) {
            $relatos[$id] = [
                "id" => $id,
                "texto" => $linha["texto"],
                "data_hora" => $linha["data_hora"],
                "fotos" => []
            ];
        }

        if ($linha["foto_id"] !== null) {
            $relatos[$id]["fotos"][] = [
                "id" => (int)$linha["foto_id"],
                "nome_arquivo" => $linha["nome_arquivo"],
                "caminho_arquivo" => $linha["caminho_arquivo"],
                "data_hora" => $linha["foto_data_hora"]
            ];
        }
    }

    echo json_encode([
        "sucesso" => true,
        "relatos" => array_values($relatos)
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);

} catch (Throwable $erro) {
    error_log("Erro ao listar relatos: " . $erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Não foi possível carregar os relatos."
    ], JSON_UNESCAPED_UNICODE);
}

/* FIM DO CÓDIGO ORIGINAL PRESERVADO */
