<?php

session_start();
if (!isset($_SESSION['user_id'])) {
    header("Location: /login");
    exit();
}

require_once __DIR__ . "/../conexao.php";
$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    exit("Não foi possível verificar as permissões da conta.");
}

$stmtUser = $db->prepare("SELECT professor, admin FROM usuarios WHERE id = :id");
$stmtUser->execute([':id' => (int) $_SESSION['user_id']]);
$user = $stmtUser->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    header("Location: /login");
    exit();
}

$isAdmin = (int) $user['admin'] === 1
    || (isset($_SESSION['admin']) && (int) $_SESSION['admin'] === 1);
if ((int) $user['professor'] !== 1 && !$isAdmin) {
    header("Location: /login");
    exit();
}

$_SESSION['prof'] = 1;
$_SESSION['admin'] = $isAdmin ? 1 : 0;

$pageTitle = "Painel Administrativo";
require __DIR__ . "/partials/layout_start.php";
?>

<?php if (isset($_GET['error']) && $_GET['error'] === 'admin_required'): ?>
    <div class="alert alert-warning" role="alert">
        O cadastro de professores está disponível somente para administradores.
        A conta conectada (ID <?php echo (int) $_SESSION['user_id']; ?>) está marcada no banco como
        <?php echo $isAdmin ? 'administradora' : 'não administradora'; ?>.
    </div>
<?php endif; ?>

<div class="row g-3">
    <div class="col-12 col-md-6 col-xl-4">
        <div class="card shadow-sm h-100">
            <div class="card-body">
                <h2 class="h5">Turmas</h2>
                <p class="text-muted mb-3">Gerencie as turmas do professor logado.</p>
                <a href="/admin/turmas" class="btn btn-primary">Abrir Turmas</a>
            </div>
        </div>
    </div>

    <div class="col-12 col-md-6 col-xl-4">
        <div class="card shadow-sm h-100">
            <div class="card-body">
                <h2 class="h5">Alunos</h2>
                <p class="text-muted mb-3">Cadastre alunos e associe-os a uma turma.</p>
                <a href="/admin/alunos" class="btn btn-primary">Cadastrar Alunos</a>
            </div>
        </div>
    </div>

    <div class="col-12 col-md-6 col-xl-4">
        <div class="card shadow-sm h-100">
            <div class="card-body">
                <h2 class="h5">Atividades por Turma</h2>
                <p class="text-muted mb-3">Vincule atividades com prazo às turmas.</p>
                <a href="/admin/atividades" class="btn btn-primary">Vincular Atividades</a>
            </div>
        </div>
    </div>

    <?php if ($isAdmin): ?>
    <div class="col-12 col-md-6 col-xl-4">
        <div class="card shadow-sm h-100">
            <div class="card-body">
                <h2 class="h5">Cadastro de Professores</h2>
                <p class="text-muted mb-3">Cadastre e gerencie os professores do sistema.</p>
                <a href="/admin/professores" class="btn btn-primary">Cadastrar professor</a>
            </div>
        </div>
    </div>
    <?php endif; ?>
</div>

<?php require __DIR__ . "/partials/layout_end.php"; ?>