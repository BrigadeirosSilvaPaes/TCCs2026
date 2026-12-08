<?php
/* Endpoint atualizado: o código legado abaixo fica preservado, mas não é executado. */
require_once __DIR__ . "/api_salvar_relatos.php";
exit;

/* INÍCIO DO CÓDIGO ORIGINAL PRESERVADO
*/


header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/conexao.php";

const LIMITE_FOTOS = 5;
const TAMANHO_MAXIMO = 8 * 1024 * 1024; // 8 MB

// Ajustado para apontar para a pasta uploads/relatos na raiz
$pastaFotos = __DIR__ . "/uploads/relatos/";
$urlFotos = "uploads/relatos/";

function responder(int $status, array $dados): void
{
    http_response_code($status);

    echo json_encode(
        $dados,
        JSON_UNESCAPED_UNICODE |
        JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}

function tamanhoTexto(string $texto): int
{
    if (function_exists("mb_strlen")) {
        return mb_strlen($texto, "UTF-8");
    }

    return strlen(
        iconv("UTF-8", "UTF-8//IGNORE", $texto) ?: ""
    );
}

/* Somente POST */
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: POST");

    responder(405, [
        "sucesso" => false,
        "mensagem" => "Método não permitido."
    ]);
}

/* Validar texto */
$texto = trim((string) ($_POST["texto"] ?? ""));

if (
    $texto === "" ||
    tamanhoTexto($texto) < 3
) {
    responder(400, [
        "sucesso" => false,
        "mensagem" => "Digite um relato com pelo menos 3 caracteres."
    ]);
}

if (tamanhoTexto($texto) > 2000) {
    responder(400, [
        "sucesso" => false,
        "mensagem" => "O relato pode ter no máximo 2000 caracteres."
    ]);
}

/* Conferir erros gerais de upload */
if (
    isset($_SERVER["CONTENT_LENGTH"]) &&
    (int) $_SERVER["CONTENT_LENGTH"] > 0 &&
    empty($_POST) &&
    empty($_FILES)
) {
    responder(413, [
        "sucesso" => false,
        "mensagem" =>
            "O envio excedeu o limite permitido pelo servidor. Tente fotos menores."
    ]);
}

/* Organizar fotos recebidas */
$arquivos = [];

if (isset($_FILES["fotos"])) {
    $envio = $_FILES["fotos"];

    if (
        !isset($envio["name"], $envio["tmp_name"], $envio["error"], $envio["size"]) ||
        !is_array($envio["name"]) ||
        !is_array($envio["tmp_name"]) ||
        !is_array($envio["error"]) ||
        !is_array($envio["size"])
    ) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "Formato de envio das fotos inválido."
        ]);
    }

    if (count($envio["name"]) > LIMITE_FOTOS) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "Envie no máximo 5 fotos por relato."
        ]);
    }

    foreach ($envio["name"] as $i => $nomeOriginal) {
        $erro = (int) ($envio["error"][$i] ?? UPLOAD_ERR_NO_FILE);

        if ($erro === UPLOAD_ERR_NO_FILE) {
            continue;
        }

        if ($erro !== UPLOAD_ERR_OK) {
            $mensagemErro = match ($erro) {
                UPLOAD_ERR_INI_SIZE,
                UPLOAD_ERR_FORM_SIZE =>
                    "Uma foto ultrapassou o limite de tamanho do servidor.",
                UPLOAD_ERR_PARTIAL =>
                    "Uma foto foi enviada apenas parcialmente.",
                UPLOAD_ERR_NO_TMP_DIR =>
                    "O servidor está sem a pasta temporária de uploads.",
                UPLOAD_ERR_CANT_WRITE =>
                    "O servidor não conseguiu gravar uma foto.",
                UPLOAD_ERR_EXTENSION =>
                    "Uma extensão do PHP bloqueou o envio.",
                default =>
                    "Uma das fotos não foi enviada corretamente."
            };

            responder(400, [
                "sucesso" => false,
                "mensagem" => $mensagemErro
            ]);
        }

        $tmp = (string) ($envio["tmp_name"][$i] ?? "");
        $tamanho = (int) ($envio["size"][$i] ?? 0);

        $arquivos[] = [
            "tmp" => $tmp,
            "tamanho" => $tamanho
        ];
    }
}

/* Validar o conteúdo real das imagens */
$permitidos = [
    "image/jpeg" => "jpg",
    "image/png"  => "png",
    "image/webp" => "webp",
    "image/gif"  => "gif"
];

if (!class_exists("finfo")) {
    responder(500, [
        "sucesso" => false,
        "mensagem" => "A validação de imagens não está disponível no servidor PHP."
    ]);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$validadas = [];

foreach ($arquivos as $arquivo) {
    if (
        $arquivo["tamanho"] <= 0 ||
        $arquivo["tamanho"] > TAMANHO_MAXIMO
    ) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "Cada foto deve ter até 8 MB."
        ]);
    }

    if (
        $arquivo["tmp"] === "" ||
        !is_uploaded_file($arquivo["tmp"])
    ) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "Arquivo enviado inválido."
        ]);
    }

    $mime = $finfo->file($arquivo["tmp"]);

    if (!isset($permitidos[$mime])) {
        responder(400, [
            "sucesso" => false,
            "mensagem" =>
                "Formato não permitido. Use JPEG, PNG, WEBP ou GIF."
        ]);
    }

    $info = @getimagesize($arquivo["tmp"]);

    if (
        $info === false ||
        ($info["mime"] ?? "") !== $mime
    ) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "Imagem inválida ou corrompida."
        ]);
    }

    $largura = (int) $info[0];
    $altura = (int) $info[1];

    if (
        $largura < 1 ||
        $altura < 1 ||
        $largura > 12000 ||
        $altura > 12000 ||
        ($largura * $altura) > 40000000
    ) {
        responder(400, [
            "sucesso" => false,
            "mensagem" => "A resolução de uma foto é muito grande."
        ]);
    }

    $validadas[] = [
        "tmp" => $arquivo["tmp"],
        "ext" => $permitidos[$mime]
    ];
}

/* Preparar pasta de armazenamento */
if (!is_dir($pastaFotos)) {
    if (!mkdir($pastaFotos, 0755, true) && !is_dir($pastaFotos)) {
        responder(500, [
            "sucesso" => false,
            "mensagem" => "Não foi possível criar a pasta das fotos."
        ]);
    }
}

if (!is_writable($pastaFotos)) {
    responder(500, [
        "sucesso" => false,
        "mensagem" => "A pasta de fotos não permite gravação."
    ]);
}

/* Gravar relato e fotos */
$arquivosSalvos = [];
$transacaoAtiva = false;
$fotoStmt = null;

try {
    $conn->begin_transaction();
    $transacaoAtiva = true;

    $stmt = $conn->prepare(
        "INSERT INTO relatos (texto) VALUES (?)"
    );

    $stmt->bind_param("s", $texto);
    $stmt->execute();

    $relatoId = (int) $conn->insert_id;
    $stmt->close();

    if (count($validadas) > 0) {
        $fotoStmt = $conn->prepare(
            "INSERT INTO fotos_relatos
            (relato_id, nome_arquivo, caminho_arquivo)
            VALUES (?, ?, ?)"
        );

        foreach ($validadas as $foto) {
            $nome = bin2hex(random_bytes(16))
                . "."
                . $foto["ext"];

            $destino = $pastaFotos . $nome;
            $caminhoPublico = $urlFotos . $nome;

            if (!move_uploaded_file($foto["tmp"], $destino)) {
                throw new RuntimeException(
                    "Não foi possível mover a foto para a pasta final."
                );
            }

            // Registrar imediatamente para poder remover em caso de falha.
            $arquivosSalvos[] = $destino;

            $fotoStmt->bind_param(
                "iss",
                $relatoId,
                $nome,
                $caminhoPublico
            );

            $fotoStmt->execute();
        }

        $fotoStmt->close();
        $fotoStmt = null;
    }

    $conn->commit();
    $transacaoAtiva = false;

    responder(201, [
        "sucesso" => true,
        "mensagem" => "Relato enviado com sucesso.",
        "relato_id" => $relatoId
    ]);

} catch (Throwable $erro) {
    if ($fotoStmt instanceof mysqli_stmt) {
        try {
            $fotoStmt->close();
        } catch (Throwable $ignorado) {
            // A falha original será registrada abaixo.
        }
    }

    if ($transacaoAtiva) {
        try {
            $conn->rollback();
        } catch (Throwable $falhaRollback) {
            error_log(
                "Erro no rollback de relato: " .
                $falhaRollback->getMessage()
            );
        }
    }

    foreach ($arquivosSalvos as $arquivoSalvo) {
        if (is_file($arquivoSalvo)) {
            @unlink($arquivoSalvo);
        }
    }

    error_log(
        "Erro ao salvar relato: " . $erro->getMessage()
    );

    responder(500, [
        "sucesso" => false,
        "mensagem" =>
            "Não foi possível salvar o relato. Verifique a conexão, as tabelas e as permissões da pasta."
    ]);
}
/* FIM DO CÓDIGO ORIGINAL PRESERVADO */
