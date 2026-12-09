<?php
include "conexao.php";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    $nome  = isset($_POST["nome"]) ? trim($_POST["nome"]) : "";
    $email = isset($_POST["email"]) ? trim($_POST["email"]) : "";
    $senha = isset($_POST["senha"]) ? $_POST["senha"] : "";

    $senha_hash = password_hash($senha, PASSWORD_DEFAULT);

    try {
        $sql = "INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)";
        $stmt = $conn->prepare($sql);
        
        if ($stmt->execute([$nome, $email, $senha_hash])) {
            header("Location: sobre.html");
            exit();
        } else {
            echo "Erro ao cadastrar o usuário.";
        }
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            echo "<script>alert('Este e-mail já está cadastrado!'); window.location.href='index.html';</script>";
        } else {
            echo "Erro no banco de dados: " . $e->getMessage();
        }
    }

} else {
    header("Location: cadastro.html");
    exit();
}
?>
