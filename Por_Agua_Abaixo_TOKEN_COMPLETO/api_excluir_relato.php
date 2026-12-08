<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/api_relatos_comum.php';
require_once __DIR__ . '/conexao.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    relato_responder(405, ['sucesso' => false, 'mensagem' => 'Método não permitido.']);
}
relato_limitar_tentativas();
$entrada = json_decode(file_get_contents('php://input') ?: '{}', true);
$id = filter_var($entrada['relato_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$token = (string) ($entrada['token'] ?? '');
if (!$id) { relato_responder(400, ['sucesso' => false, 'mensagem' => 'Identificador inválido.']); }
try {
    $tokenValido = relato_validar_token($conn, (int) $id, $token);
} catch (Throwable $erro) {
    error_log('Erro ao validar token para excluir relato: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível validar a propriedade do relato.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) { $resposta['erro_debug'] = $detalhe; }
    relato_responder(500, $resposta);
}
if (!$tokenValido) { relato_responder(403, ['sucesso' => false, 'mensagem' => 'Você não tem permissão para excluir este relato.']); }

$arquivos = [];
$transacao = false;
try {
    $conn->begin_transaction();
    $transacao = true;
    $lock = $conn->prepare('SELECT codigo_edicao_hash FROM relatos WHERE id = ? FOR UPDATE');
    $lock->bind_param('i', $id);
    $lock->execute();
    $lock->bind_result($hashBloqueado);
    $existe = $lock->fetch();
    $lock->close();
    $existe = $existe && is_string($hashBloqueado) && hash_equals($hashBloqueado, hash('sha256', $token));
    if (!$existe) { throw new DomainException('proprietario'); }

    $fotos = $conn->prepare('SELECT caminho_arquivo FROM fotos_relatos WHERE relato_id = ?');
    $fotos->bind_param('i', $id);
    $fotos->execute();
    $fotos->bind_result($caminho);
    while ($fotos->fetch()) {
        $fisico = relato_caminho_seguro((string) $caminho);
        if ($fisico !== null) { $arquivos[] = $fisico; }
    }
    $fotos->close();

    $delete = $conn->prepare('DELETE FROM relatos WHERE id = ?');
    $delete->bind_param('i', $id);
    $delete->execute();
    $apagados = $delete->affected_rows;
    $delete->close();
    if ($apagados !== 1) { throw new RuntimeException('A exclusão do relato não foi confirmada.'); }

    $conn->commit();
    $transacao = false;
    foreach ($arquivos as $arquivo) {
        if (is_file($arquivo) && !@unlink($arquivo)) { error_log('Não foi possível remover foto de relato: ' . basename($arquivo)); }
    }
    relato_responder(200, ['sucesso' => true, 'mensagem' => 'Relato excluído com sucesso.']);
} catch (DomainException $erro) {
    if ($transacao) { $conn->rollback(); }
    relato_responder(403, ['sucesso' => false, 'mensagem' => 'Você não tem permissão para excluir este relato.']);
} catch (Throwable $erro) {
    if ($transacao) { try { $conn->rollback(); } catch (Throwable $rollbackErro) { error_log('Falha no rollback da exclusão: ' . $rollbackErro->getMessage()); } }
    error_log('Erro ao excluir relato: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível excluir o relato.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) { $resposta['erro_debug'] = $detalhe; }
    relato_responder(500, $resposta);
}
