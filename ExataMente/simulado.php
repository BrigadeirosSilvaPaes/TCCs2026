<?php
$host = "localhost";
$usuario = "root";
$senha = ""; 
$banco = "simulado_enem";
$charset = "utf8mb4";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

$dns = "mysql:host=$host;dbname=$banco;charset=$charset";

try {
    $pdo = new PDO($dns, $usuario, $senha, $options);
} catch (\PDOException $e) {
    die("Falha na conexão com o banco de dados: " . $e->getMessage());
}

$ano_selecionado = isset($_GET['ano']) ? intval($_GET['ano']) : 2010;

try {
    $query = "SELECT * FROM questoes_matematica WHERE ano = :ano ORDER BY numero ASC";
    $stmt = $pdo->prepare($query);
    $stmt->execute(['ano' => $ano_selecionado]);
    $questoes = $stmt->fetchAll();
} catch (\PDOException $e) {
    die("Erro na consulta do banco de dados: " . $e->getMessage());
}

include 'pagina_simulado.php';
?>