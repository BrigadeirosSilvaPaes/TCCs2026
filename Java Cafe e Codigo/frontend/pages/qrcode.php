
<?php

require_once __DIR__ . "/../../backend/config/app.php";
require_once __DIR__ . "/../../backend/config/helpers.php";

garantirSessao();

?>

<!DOCTYPE html>
<html lang="pt-BR">

<head>
    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <meta
        name="description"
        content="Conheça o Java, Café e Código, uma plataforma interativa de apoio ao aprendizado de programação em Java."
    >

    <meta name="theme-color" content="#10213b">

    <title>Conheça o projeto | <?= SITE_NAME ?></title>

    <link
        rel="stylesheet"
        href="<?= BASE_URL ?>/frontend/assets/css/style.css?v=<?= filemtime(__DIR__ . "/../assets/css/style.css") ?>"
    >

    <link
        rel="stylesheet"
        href="<?= BASE_URL ?>/frontend/assets/css/qrcode.css?v=<?= filemtime(__DIR__ . "/../assets/css/qrcode.css") ?>"
    >

</head>

<body class="pagina-qrcode">

    <header class="qrcode-cabecalho">
        <a
            href="<?= BASE_URL ?>/frontend/index.php"
            class="qrcode-marca"
        >
            Java, Café e Código
        </a>

        <a
            href="<?= BASE_URL ?>/frontend/index.php"
            class="qrcode-voltar"
        >
            Página inicial
        </a>
    </header>

    <main class="qrcode-pagina-conteudo">

        <section class="qrcode-apresentacao">

            <div class="qrcode-apresentacao-texto">

                <span class="qrcode-selo">
                    PROJETO EDUCACIONAL · 2026
                </span>

                <h1>
                    Aprender Java pode ser mais
                    <span>simples e interativo.</span>
                </h1>

                <p>
                    O Java, Café e Código é uma plataforma web
                    desenvolvida como Trabalho de Conclusão de Curso
                    Técnico em Informática, com o objetivo de auxiliar
                    iniciantes no aprendizado da programação em Java.
                </p>

                <p>
                    A proposta reúne conteúdos organizados, aulas,
                    exercícios e recursos de apoio para tornar o estudo
                    mais acessível e incentivar a prática.
                </p>

                <div class="qrcode-acoes">

                    <a
                        href="<?= BASE_URL ?>/frontend/index.php"
                        class="qrcode-botao"
                    >
                        Explorar a plataforma
                        <span aria-hidden="true">→</span>
                    </a>

                    <a
                        href="<?= BASE_URL ?>/frontend/pages/cadastro/cadastro.php"
                        class="qrcode-botao-secundario"
                    >
                        Criar uma conta
                    </a>

                </div>

            </div>

            <div class="qrcode-cartao">

                <span class="qrcode-cartao-etiqueta">
                    ACESSE PELO CELULAR
                </span>

                <img
                    src="<?= BASE_URL ?>/frontend/assets/img/qrcode.png"
                    alt="QR Code de acesso à página inicial do Java, Café e Código"
                    width="280"
                    height="280"
                >

                <h2>
                    Escaneie e conheça
                </h2>

                <p>
                    Utilize a câmera do celular para acessar
                    a página inicial do projeto.
                </p>

            </div>

        </section>

        <section class="qrcode-sobre">

            <h2>
                Uma ferramenta de apoio ao aprendizado
            </h2>

            <p>
                O projeto busca apoiar pessoas que estão começando
                a programar, oferecendo um ambiente organizado para
                estudar, revisar conceitos e praticar Java.
                A plataforma é complementar e não substitui
                professores ou instituições de ensino.
            </p>

            <span>
                Desenvolvido na E.E.E.M. Brigadeiro José da Silva Paes
                · Curso Técnico em Informática · 2026
            </span>

        </section>

    </main>

    <footer class="qrcode-rodape">
        <p>
            Java, Café e Código — Plataforma de apoio ao aprendizado de Java.
        </p>

        <a href="<?= BASE_URL ?>/frontend/index.php">
            Voltar ao site
        </a>
    </footer>

</body>

</html>
