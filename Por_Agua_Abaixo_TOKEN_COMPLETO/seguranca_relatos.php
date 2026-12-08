<?php
/* Proteções compartilhadas dos endpoints de gerenciamento de relatos. */
function respostaRelato(int $status, array $dados): void {
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function limitarTentativasRelato(): void {
    $ip = (string)($_SERVER["REMOTE_ADDR"] ?? "desconhecido");
    $arquivo = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR .
        "relatos_rate_" . hash("sha256", $ip) . ".json";
    $fp = @fopen($arquivo, "c+");
    if (!$fp) respostaRelato(503, ["sucesso" => false, "mensagem" => "Serviço temporariamente indisponível."]);
    flock($fp, LOCK_EX);
    $conteudo = stream_get_contents($fp);
    $dados = json_decode($conteudo ?: "{}", true);
    $agora = time();
    $tentativas = array_values(array_filter((array)($dados["tentativas"] ?? []), fn($t) => is_int($t) && $t > $agora - 60));
    if (count($tentativas) >= 10) {
        flock($fp, LOCK_UN); fclose($fp);
        respostaRelato(429, ["sucesso" => false, "mensagem" => "Muitas tentativas. Aguarde um minuto e tente novamente."]);
    }
    $tentativas[] = $agora;
    rewind($fp); ftruncate($fp, 0);
    fwrite($fp, json_encode(["tentativas" => $tentativas])); fflush($fp);
    flock($fp, LOCK_UN); fclose($fp);
}

function tokenRelatoValido(string $token, ?string $hash): bool {
    if (!preg_match('/^[a-f0-9]{64}$/i', $token) || !is_string($hash) || !preg_match('/^[a-f0-9]{64}$/i', $hash)) return false;
    return hash_equals($hash, hash("sha256", $token));
}

function validarFotosRelato(array $files): array {
    $permitidos = ["image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp"];
    $fotos = [];
    if (!isset($files["name"])) return $fotos;
    if (!is_array($files["name"]) || count($files["name"]) > 5) respostaRelato(400, ["sucesso" => false, "mensagem" => "Envie no máximo cinco fotos."]);
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    foreach ($files["name"] as $i => $_nome) {
        $erro = (int)($files["error"][$i] ?? UPLOAD_ERR_NO_FILE);
        if ($erro === UPLOAD_ERR_NO_FILE) continue;
        if ($erro !== UPLOAD_ERR_OK) respostaRelato(400, ["sucesso" => false, "mensagem" => "Uma foto não foi enviada corretamente."]);
        $tmp = (string)($files["tmp_name"][$i] ?? "");
        $size = (int)($files["size"][$i] ?? 0);
        if ($size < 1 || $size > 5 * 1024 * 1024 || !is_uploaded_file($tmp)) respostaRelato(400, ["sucesso" => false, "mensagem" => "Cada foto deve ser uma imagem válida de até 5 MB."]);
        $mime = $finfo->file($tmp);
        $info = @getimagesize($tmp);
        if (!isset($permitidos[$mime]) || !$info || ($info["mime"] ?? "") !== $mime) respostaRelato(400, ["sucesso" => false, "mensagem" => "Formato inválido. Use JPEG, PNG ou WEBP."]);
        $fotos[] = ["tmp" => $tmp, "ext" => $permitidos[$mime]];
    }
    return $fotos;
}

function caminhoFotoRelato(string $caminho): ?string {
    if (!preg_match('#^uploads/relatos/([a-f0-9]{32})\.(jpg|png|webp|gif)$#i', $caminho, $m)) return null;
    $pasta = realpath(__DIR__ . "/uploads/relatos");
    if ($pasta === false) return null;
    $arquivo = $pasta . DIRECTORY_SEPARATOR . $m[1] . "." . strtolower($m[2]);
    $raiz = realpath($arquivo);
    if ($raiz === false || !str_starts_with($raiz, $pasta . DIRECTORY_SEPARATOR)) return null;
    return $raiz;
}
