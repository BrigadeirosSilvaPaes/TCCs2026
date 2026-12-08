<?php
/* Funções compartilhadas e segurança dos endpoints de relatos. */

declare(strict_types=1);

function relato_responder(int $status, array $dados): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function relato_tamanho_texto(string $texto): int
{
    return function_exists('mb_strlen') ? mb_strlen($texto, 'UTF-8') : strlen($texto);
}

function relato_token_valido(string $token): bool
{
    return (bool) preg_match('/^[a-f0-9]{64}$/i', $token);
}

function relato_validar_token(mysqli $conn, int $id, string $token): bool
{
    if (!relato_token_valido($token)) {
        return false;
    }

    $stmt = $conn->prepare('SELECT codigo_edicao_hash FROM relatos WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->bind_result($hashBanco);
    $existe = $stmt->fetch();
    $stmt->close();

    if (!$existe || !is_string($hashBanco) || !preg_match('/^[a-f0-9]{64}$/i', $hashBanco)) {
        return false;
    }

    return hash_equals($hashBanco, hash('sha256', $token));
}

function relato_limitar_tentativas(): void
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'desconhecido');
    $chave = hash('sha256', $ip);
    $arquivo = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'relatos_rate_' . $chave . '.json';
    $agora = time();
    $fp = @fopen($arquivo, 'c+');

    if (!$fp) {
        error_log('Não foi possível abrir arquivo de rate limit de relatos.');
        relato_responder(503, ['sucesso' => false, 'mensagem' => 'Serviço temporariamente indisponível.']);
    }

    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        error_log('Não foi possível bloquear arquivo de rate limit de relatos.');
        relato_responder(503, ['sucesso' => false, 'mensagem' => 'Serviço temporariamente indisponível.']);
    }

    $conteudo = stream_get_contents($fp);
    $tentativas = json_decode($conteudo ?: '[]', true);
    if (!is_array($tentativas)) {
        $tentativas = [];
    }
    $tentativas = array_values(array_filter($tentativas, static fn($tempo) => is_int($tempo) && $tempo > ($agora - 60)));

    if (count($tentativas) >= 10) {
        flock($fp, LOCK_UN);
        fclose($fp);
        relato_responder(429, ['sucesso' => false, 'mensagem' => 'Muitas tentativas. Aguarde um minuto e tente novamente.']);
    }

    $tentativas[] = $agora;
    rewind($fp);
    ftruncate($fp, 0);
    fwrite($fp, json_encode($tentativas));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
}

function relato_pasta_fotos(): string
{
    return __DIR__ . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'relatos' . DIRECTORY_SEPARATOR;
}

function relato_caminho_seguro(string $caminhoRelativo): ?string
{
    if (!preg_match('#^uploads/relatos/[a-f0-9]{32}\.(jpg|jpeg|png|webp|gif)$#i', $caminhoRelativo)) {
        return null;
    }

    $nome = basename($caminhoRelativo);
    $pasta = realpath(relato_pasta_fotos());
    if ($pasta === false) {
        return null;
    }

    return $pasta . DIRECTORY_SEPARATOR . $nome;
}

function relato_coletar_uploads(array $files): array
{
    $permitidos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
    $resultado = [];

    if (!isset($files['name']) || !is_array($files['name'])) {
        return $resultado;
    }

    if (count($files['name']) > 5) {
        throw new InvalidArgumentException('Envie no máximo cinco fotos por relato.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    foreach ($files['name'] as $i => $nomeOriginal) {
        $erro = (int) ($files['error'][$i] ?? UPLOAD_ERR_NO_FILE);
        if ($erro === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($erro !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException('Uma das fotos não foi enviada corretamente.');
        }

        $tmp = (string) ($files['tmp_name'][$i] ?? '');
        $tamanho = (int) ($files['size'][$i] ?? 0);
        if ($tmp === '' || !is_uploaded_file($tmp) || $tamanho <= 0 || $tamanho > 8 * 1024 * 1024) {
            throw new InvalidArgumentException('Cada foto deve ser uma imagem válida de até 8 MB.');
        }

        $mime = $finfo->file($tmp);
        $info = @getimagesize($tmp);
        if (!isset($permitidos[$mime]) || $info === false || ($info['mime'] ?? '') !== $mime) {
            throw new InvalidArgumentException('Formato de imagem inválido. Use JPEG, PNG, WEBP ou GIF.');
        }

        $resultado[] = ['tmp' => $tmp, 'ext' => $permitidos[$mime]];
    }

    return $resultado;
}

function relato_debug_detalhe(Throwable $erro): ?string
{
    $debug = (string) ini_get('display_errors');
    return ($debug !== '' && $debug !== '0') ? $erro->getMessage() : null;
}
