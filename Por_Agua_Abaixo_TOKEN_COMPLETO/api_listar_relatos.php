<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/api_relatos_comum.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    relato_responder(405, ['sucesso' => false, 'mensagem' => 'Método não permitido.']);
}

require_once __DIR__ . '/conexao.php';

try {
    $entrada = json_decode(file_get_contents('php://input') ?: '{}', true);
    $tokens = is_array($entrada['tokens'] ?? null) ? $entrada['tokens'] : [];

    $sql = 'SELECT r.id, r.texto, r.codigo_edicao_hash, r.data_hora, r.editado_em,
                   f.id, f.nome_arquivo, f.caminho_arquivo, f.data_hora
            FROM relatos r
            LEFT JOIN fotos_relatos f ON f.relato_id = r.id
            ORDER BY r.data_hora DESC, f.id ASC';
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $stmt->bind_result($id, $texto, $hashBanco, $dataHora, $editadoEm, $fotoId, $nomeArquivo, $caminhoArquivo, $fotoDataHora);

    $relatos = [];
    while ($stmt->fetch()) {
        $idInt = (int) $id;
        if (!isset($relatos[$idInt])) {
            $souDono = false;
            $token = $tokens[(string) $idInt] ?? '';
            if (is_string($token) && relato_token_valido($token) && is_string($hashBanco) && preg_match('/^[a-f0-9]{64}$/i', $hashBanco)) {
                $souDono = hash_equals($hashBanco, hash('sha256', $token));
            }
            $relatos[$idInt] = [
                'id' => $idInt,
                'texto' => (string) $texto,
                'data_hora' => $dataHora,
                'editado_em' => $editadoEm,
                'sou_dono' => $souDono,
                'fotos' => []
            ];
        }
        if ($fotoId !== null) {
            $relatos[$idInt]['fotos'][] = [
                'id' => (int) $fotoId,
                'nome_arquivo' => (string) $nomeArquivo,
                'caminho_arquivo' => (string) $caminhoArquivo,
                'data_hora' => $fotoDataHora
            ];
        }
    }
    $stmt->close();

    relato_responder(200, ['sucesso' => true, 'relatos' => array_values($relatos)]);
} catch (Throwable $erro) {
    error_log('Erro real ao listar relatos: ' . $erro->getMessage());
    $resposta = ['sucesso' => false, 'mensagem' => 'Não foi possível carregar os relatos.'];
    $detalhe = relato_debug_detalhe($erro);
    if ($detalhe !== null) {
        $resposta['erro_debug'] = $detalhe;
    }
    relato_responder(500, $resposta);
}
