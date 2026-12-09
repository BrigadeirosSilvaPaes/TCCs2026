<?php
session_start();
include("conexao.php");

$email = trim($_POST['email']);
$senha = $_POST['senha'];

try {
    $sql = "SELECT * FROM usuarios WHERE TRIM(email) = ?";
    $stmt = $conn->prepare($sql);
    
    $stmt->execute([$email]);
    
    $usuario = $stmt->fetch();

    if ($usuario) {

        if (password_verify($senha, $usuario['senha'])) {

            $_SESSION['usuario'] = $usuario['email'];

            header("Location: sobre.html");
            exit();

        } else {
            echo "<script>alert('Senha incorreta!'); window.location.href='login.html';</script>";
        }

    } else {
        echo "<script>alert('Usuário não encontrado!'); window.location.href='login.html';</script>";
    }

} catch (PDOException $e) {
    echo "Erro no banco de dados: " . $e->getMessage();
}
?>