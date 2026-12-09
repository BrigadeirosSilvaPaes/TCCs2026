<?php
$host  = "localhost";
$user  = "root";
$pass  = "";
$db    = "tcc-manumari";
$porta = 3306;

try {
    $conn = new PDO("mysql:host=$host;port=$porta;dbname=$db;charset=utf8", $user, $pass);
    
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $e) {
    die("Erro na Conexão: " . $e->getMessage());
}
?>