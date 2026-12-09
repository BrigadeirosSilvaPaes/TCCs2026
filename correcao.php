<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

session_start();

require 'vendor/autoload.php'; 

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Content-Type: application/json; charset=utf-8');

    if (isset($_SESSION['resultado_ia'])) {
        echo $_SESSION['resultado_ia'];
    } else {
        echo json_encode(["erro" => "Nenhum resultado de IA encontrado na sessão."]);
    }
    exit;
}


 if ($_SERVER['REQUEST_METHOD'] === 'POST') {

 if (!isset($_POST['respostas']) || empty($_POST['respostas']) || !is_array($_POST['respostas'])) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            "erro" => "error",
            "mensagem" => "Nenhuma resposta recebida ou formato inválido."
            ]);
        exit;
    }

    $respostasAluno = $_POST['respostas'];

    $host = "localhost";
    $usuario = "root";
    $senha = "";
    $banco = "simulado_enem";
    $charset = "utf8mb4";

    try {
        $pdo = new PDO("mysql:host=$host;dbname=$banco;charset=$charset", $usuario, $senha, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);

        $ids = array_keys($respostasAluno);
        $placeholders = implode(',', array_fill(0,count($ids), '?'));

        $stmt = $pdo->prepare("SELECT * FROM questoes_matematica WHERE id IN ($placeholders)");
        $stmt->execute($ids);
        $questoesBanco = $stmt->fetchALL();

        $relatorioParaIA = "Resultados do aluno no simulado de Matemática:\n\n";

        foreach ($questoesBanco as $q) {
            $id = $q['id'];
            $marcada = $respostasAluno[$id] ?? '-';
            $correta = $q['gabarito'] ?? $q['resposta_correta'] ?? 'Desonhecido';

            $textoLimpo = trim(preg_replace('/\s+/',' ', strip_tags($q['enunciado'] ?? '')));
            $resumo = mb_substr($textoLimpo, 0, 80, 'UTF-8');

            $status = ($marcada === $correta) ? 'OK' : 'ERRO';

            $relatorioParaIA .= "Q{$q['numero']} [{$status}] ({$resumo}...)\n";
    
        }
    } catch (Exception $e) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(["erro" => "Erro ao bbuscar questões no banco: " . $e->getMessage()]);
        exit;
    }

    $env = parse_ini_file(__DIR__ . '/.env');
    $apiKey = $env['API_KEY'];
 
    $systemInstruction = <<<'INSTRUCTION'
Você é um assistente de correção pedagógica. Analise as respostas do aluno e responda ESTRITAMENTE neste formato JSON, sem textos adicionais:
{
    "analise_pedagogica": {
        "diagnostico": "Escreva aqui uma análise detalhada dos pontos fortes e fracos do aluno.",
        "alerta_tri": "Escreva aqui dicas sobre coerência pedagógica e TRI."
    },
    "dados_grafico": {
        "temas": ["Tema 1", "Tema 2", "Tema 3"],
        "porcentagens": [80, 50, 90]
    }
}
INSTRUCTION;
    
    $payload = isset($_POST['respostas']) ? $_POST['respostas'] : 'Nenhum dado recebido';

    $url = 'https://api.groq.com/openai/v1/chat/completions';

    $headers = [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json'
    ];
    
    $postData = [
        'model' => 'qwen/qwen3.8-27b',
        'response_format' => ['type' => 'json_object'],
        'messages' => [
            ['role' => 'system', 'content' => $systemInstruction],
            ['role' => 'user', 'content' => $relatorioParaIA]
        ],
        'temperature' => 0.1,
        'max_tokens'=> 1500
    ];

    try {
        $payloadJson = json_encode($postData, JSON_UNESCAPED_UNICODE);
        if ($payload === false) {
            throw new Exception("Erro ao converter dados para JSON: " . json_last_error_msg());
        }

        $headers[] = 'Content-Length: ' . strlen($payloadJson);
        $headers[] = 'User-Agent: PHP-cURL-App/1.0';

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "POST");
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payloadJson);

        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); 

        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception("Falha na comunicação com o Groq. Código HTTP: " . $httpCode . " | Resposta: " . $response);
        }

        $responseData = json_decode($response, true);
        
        if (!isset($responseData['choices'][0]['message']['content'])) {
            throw new Exception("Estrutura de resposta inválida da IA.");
        }

        $rawContent = $responseData['choices'][0]['message']['content'];
        $cleanJson = preg_replace('/^```json\s*|\s*```$/', '', trim($rawContent));
        if (strpos($cleanJson, 'json') === 0) {
            $cleanJson = substr($cleanJson, 7);
        }
        if (substr($cleanJson, -3) === '```') {
            $cleanJson = substr($cleanJson, 0, -3);
        }

        json_decode($cleanJson);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception("Erro ao decodificar JSON: " . json_last_error_msg());
        }

        $_SESSION['resultado_ia'] = $cleanJson;

       header("Location: desempenho.html");
        exit;

    } catch (Exception $e) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(["erro" => "Erro ao processar com a IA: " . $e->getMessage()]);
        exit;
    }
}