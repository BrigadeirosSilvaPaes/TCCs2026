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
$id = filter_var($_POST['relato_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$token = (string) ($_POST['token'] ?? '');
$texto = trim((string) ($_POST['novo_texto'] ?? ''));
if (!$id) { relato_responder(400, ['sucesso' => false, 'mensagem' => 'Identificador inválido.']); }
try {
    $tokenValido = relato_validar_token($conn, (int) $id, $token);
} catch (Throwable $erro) {
    error_log('Erro ao validar token para editar relato: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível validar a propriedade do relato.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) { $resposta['erro_debug'] = $detalhe; }
    relato_responder(500, $resposta);
}
if (!$tokenValido) { relato_responder(403, ['sucesso' => false, 'mensagem' => 'Você não tem permissão para editar este relato.']); }
if (relato_tamanho_texto($texto) < 3 || relato_tamanho_texto($texto) > 2000) { relato_responder(400, ['sucesso' => false, 'mensagem' => 'O relato deve ter entre 3 e 2000 caracteres.']); }

$remover = $_POST['remover_fotos'] ?? [];
if (!is_array($remover)) { $remover = []; }
$idsRemover = [];
foreach ($remover as $fotoId) {
    $fotoId = filter_var($fotoId, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($fotoId) { $idsRemover[] = (int) $fotoId; }
}
$idsRemover = array_values(array_unique($idsRemover));
try {
    $novasFotos = relato_coletar_uploads($_FILES['fotos'] ?? []);
} catch (Throwable $erro) {
    relato_responder(400, ['sucesso' => false, 'mensagem' => $erro->getMessage()]);
}

$pasta = relato_pasta_fotos();
if (!is_dir($pasta) && !mkdir($pasta, 0755, true) && !is_dir($pasta)) { relato_responder(500, ['sucesso' => false, 'mensagem' => 'Não foi possível preparar a pasta de fotos.']); }
$arquivosCriados = [];
$arquivosRemover = [];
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
    if (!$existe) { throw new DomainException('Você não tem permissão para editar este relato.'); }

    $contagemStmt = $conn->prepare('SELECT COUNT(*) FROM fotos_relatos WHERE relato_id = ?');
    $contagemStmt->bind_param('i', $id);
    $contagemStmt->execute();
    $contagemStmt->bind_result($totalAtual);
    $contagemStmt->fetch();
    $contagemStmt->close();

    $removidasValidas = 0;
    if ($idsRemover) {
        $fotoBusca = $conn->prepare('SELECT id, caminho_arquivo FROM fotos_relatos WHERE id = ? AND relato_id = ?');
        $fotoDelete = $conn->prepare('DELETE FROM fotos_relatos WHERE id = ? AND relato_id = ?');
        foreach ($idsRemover as $fotoId) {
            $fotoBusca->bind_param('ii', $fotoId, $id);
            $fotoBusca->execute();
            $fotoBusca->bind_result($idFotoBanco, $caminhoBanco);
            if ($fotoBusca->fetch()) {
                $caminhoFisico = relato_caminho_seguro((string) $caminhoBanco);
                if ($caminhoFisico !== null) { $arquivosRemover[] = $caminhoFisico; }
                $fotoBusca->free_result();
                $fotoDelete->bind_param('ii', $fotoId, $id);
                $fotoDelete->execute();
                if ($fotoDelete->affected_rows === 1) { $removidasValidas++; }
            } else {
                $fotoBusca->free_result();
            }
        }
        $fotoBusca->close();
        $fotoDelete->close();
    }

    $restantes = max(0, (int) $totalAtual - $removidasValidas);
    if ($restantes + count($novasFotos) > 5) { throw new InvalidArgumentException('O relato pode ter no máximo cinco fotos no total.'); }

    $update = $conn->prepare('UPDATE relatos SET texto = ?, editado_em = NOW() WHERE id = ?');
    $update->bind_param('si', $texto, $id);
    $update->execute();
    $update->close();

    if ($novasFotos) {
        $fotoInsert = $conn->prepare('INSERT INTO fotos_relatos (relato_id, nome_arquivo, caminho_arquivo) VALUES (?, ?, ?)');
        foreach ($novasFotos as $foto) {
            $nome = bin2hex(random_bytes(16)) . '.' . $foto['ext'];
            $destino = $pasta . $nome;
            $caminhoPublico = 'uploads/relatos/' . $nome;
            if (!move_uploaded_file($foto['tmp'], $destino)) { throw new RuntimeException('Não foi possível armazenar uma das fotos.'); }
            $arquivosCriados[] = $destino;
            $fotoInsert->bind_param('iss', $id, $nome, $caminhoPublico);
            $fotoInsert->execute();
        }
        $fotoInsert->close();
    }

    $conn->commit();
    $transacao = false;
    foreach ($arquivosRemover as $arquivo) {
        if (is_file($arquivo) && !@unlink($arquivo)) { error_log('Não foi possível remover foto de relato: ' . basename($arquivo)); }
    }
    relato_responder(200, ['sucesso' => true, 'mensagem' => 'Relato atualizado com sucesso.']);
} catch (DomainException $erro) {
    if ($transacao) { $conn->rollback(); }
    relato_responder(403, ['sucesso' => false, 'mensagem' => 'Você não tem permissão para editar este relato.']);
} catch (InvalidArgumentException $erro) {
    if ($transacao) { $conn->rollback(); }
    foreach ($arquivosCriados as $arquivo) { if (is_file($arquivo)) { @unlink($arquivo); } }
    relato_responder(400, ['sucesso' => false, 'mensagem' => $erro->getMessage()]);
} catch (Throwable $erro) {
    if ($transacao) { try { $conn->rollback(); } catch (Throwable $rollbackErro) { error_log('Falha no rollback da edição: ' . $rollbackErro->getMessage()); } }
    foreach ($arquivosCriados as $arquivo) { if (is_file($arquivo)) { @unlink($arquivo); } }
    error_log('Erro ao editar relato: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível editar o relato.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) { $resposta['erro_debug'] = $detalhe; }
    relato_responder(500, $resposta);
}
