<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/api_relatos_comum.php';
require_once __DIR__ . '/conexao.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    relato_responder(405, ['sucesso' => false, 'mensagem' => 'Método não permitido.']);
}

$texto = trim((string) ($_POST['texto'] ?? ''));
if (relato_tamanho_texto($texto) < 3 || relato_tamanho_texto($texto) > 2000) {
    relato_responder(400, ['sucesso' => false, 'mensagem' => 'O relato deve ter entre 3 e 2000 caracteres.']);
}

try {
    $uploads = relato_coletar_uploads($_FILES['fotos'] ?? []);
} catch (Throwable $erro) {
    relato_responder(400, ['sucesso' => false, 'mensagem' => $erro->getMessage()]);
}

$pasta = relato_pasta_fotos();
if (!is_dir($pasta) && !mkdir($pasta, 0755, true) && !is_dir($pasta)) {
    relato_responder(500, ['sucesso' => false, 'mensagem' => 'Não foi possível preparar a pasta de fotos.']);
}
if (!is_writable($pasta)) {
    relato_responder(500, ['sucesso' => false, 'mensagem' => 'A pasta de fotos não permite gravação.']);
}

$token = bin2hex(random_bytes(32));
$hash = hash('sha256', $token);
$arquivosCriados = [];
$transacao = false;
try {
    $conn->begin_transaction();
    $transacao = true;

    $stmt = $conn->prepare('INSERT INTO relatos (texto, codigo_edicao_hash) VALUES (?, ?)');
    $stmt->bind_param('ss', $texto, $hash);
    $stmt->execute();
    $relatoId = (int) $conn->insert_id;
    $stmt->close();

    if ($uploads) {
        $fotoStmt = $conn->prepare('INSERT INTO fotos_relatos (relato_id, nome_arquivo, caminho_arquivo) VALUES (?, ?, ?)');
        foreach ($uploads as $foto) {
            $nome = bin2hex(random_bytes(16)) . '.' . $foto['ext'];
            $destino = $pasta . $nome;
            $caminhoPublico = 'uploads/relatos/' . $nome;
            if (!move_uploaded_file($foto['tmp'], $destino)) {
                throw new RuntimeException('Não foi possível armazenar uma das fotos.');
            }
            $arquivosCriados[] = $destino;
            $fotoStmt->bind_param('iss', $relatoId, $nome, $caminhoPublico);
            $fotoStmt->execute();
        }
        $fotoStmt->close();
    }

    $conn->commit();
    $transacao = false;
    relato_responder(201, [
        'sucesso' => true,
        'mensagem' => 'Relato enviado com sucesso.',
        'relato_id' => $relatoId,
        'token' => $token
    ]);
} catch (Throwable $erro) {
    if ($transacao) {
        try { $conn->rollback(); } catch (Throwable $rollbackErro) { error_log('Falha no rollback ao salvar relato: ' . $rollbackErro->getMessage()); }
    }
    foreach ($arquivosCriados as $arquivo) {
        if (is_file($arquivo)) { @unlink($arquivo); }
    }
    error_log('Erro ao salvar relato: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível salvar o relato.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) { $resposta['erro_debug'] = $detalhe; }
    relato_responder(500, $resposta);
}
