<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Sistema de monitoramento meteorológico e risco de alagamentos em Rio Grande - RS">
    <title>Por Água Abaixo | Monitoramento - Rio Grande RS</title>
    
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header class="cabecalho">
        <div class="logo">
            <span class="logo-icone">🌊</span>
            <div>
                <h1>Por Água Abaixo</h1>
                <p>Monitoramento de enchentes</p>
            </div>
        </div>

        <nav class="menu">
            <a href="#inicio">Início</a>
            <a href="#monitoramentoCalor">Calor</a>
            <a href="https://www.defesacivil.rs.gov.br/" target="_blank" rel="noopener noreferrer">Defesa Civil RS ↗</a>
            <a href="https://tabuademares.com/br/rio-grande-do-sul/porto-do-rio-grande" target="_blank" rel="noopener noreferrer">Tábua de Maré ↗</a>
            <a href="https://www.marinha.mil.br/chm/tabuas-de-mare-6" target="_blank" rel="noopener noreferrer">CHM ↗</a>
            <a href="https://portal.inmet.gov.br/" target="_blank" rel="noopener noreferrer">INMET ↗</a>
            <a href="https://nivelguaiba.com.br/" target="_blank" rel="noopener noreferrer">Nível Guaíba ↗</a>
        </nav>
    </header>

    <main>
        <section id="inicio" class="hero">
            <div class="hero-conteudo">
                <span class="tag">🌧️ MONITORAMENTO EM TEMPO REAL</span>
                <h2>Sistema de Alerta e Monitoramento Meteorológico de Rio Grande</h2>
                <p>Acompanhe as condições do tempo, chuva, vento, maré e níveis de risco para a região de Rio Grande - RS.</p>
                <a href="#previsao" class="btn-principal">Ver monitoramento</a>
            </div>
        </section>

        <section class="container">
            <div id="painelRisco" class="painel-risco risco-baixo">
                <div class="alerta-icone">🌤️</div>
                <div class="alerta-conteudo">
                    <span class="titulo-pequeno">NÍVEL DE MONITORAMENTO</span>
                    <h2 id="statusRisco">MONITORAMENTO</h2>
                    <p id="textoStatus">Aguardando dados meteorológicos...</p>
                    <small>Atualização: <strong id="horaAlerta">--:--</strong></small>
                </div>
            </div>

            <div class="legenda-risco">
                <div class="card-risco baixo"><span>🟢</span><div><strong>Baixo</strong><p>Condições normais</p></div></div>
                <div class="card-risco medio"><span>🟡</span><div><strong>Médio</strong><p>Atenção</p></div></div>
                <div class="card-risco alto"><span>🟠</span><div><strong>Alto</strong><p>Risco elevado</p></div></div>
                <div class="card-risco muito-alto"><span>🔴</span><div><strong>Muito Alto</strong><p>Situação crítica</p></div></div>
            </div>
        </section>

        <section id="previsao" class="secao">
            <div class="container">
                <div class="titulo-secao">
                    <span class="tag-secao">☁️ CLIMA</span>
                    <h2>Condições meteorológicas</h2>
                    <p>Informações atuais do tempo para Rio Grande - RS.</p>
                </div>

                <div class="clima-atual">
                    <div class="clima-principal">
                        <span id="iconeAtual">🌤️</span>
                        <strong id="temp">-- °C</strong>
                        <p>Temperatura atual</p>
                    </div>

                    <div class="informacao-clima">
                        <div class="info-item"><span>🌧️</span><div><small>Chuva</small><strong id="chuva">-- mm</strong></div></div>
                        <div class="info-item"><span>💨</span><div><small>Vento</small><strong id="vento">--</strong></div></div>
                        <div class="info-item"><span>💧</span><div><small>Umidade</small><strong id="humidity">-- %</strong></div></div>
                        <div class="info-item"><span>📊</span><div><small>Pressão</small><strong id="pressure">-- hPa</strong></div></div>
                    </div>
                </div>

                <div class="chuva-proxima">
                    <div>
                        <span>🌧️</span>
                        <div><strong>Próxima chuva</strong><p>Precipitação prevista</p></div>
                    </div>
                    <div class="chuva-proxima-info">
                        <strong id="chuvaNext">Aguardando dados...</strong>
                        <small id="chuvaNextVolume">-- mm</small>
                        <small id="chuvaNextProbability">% de probabilidade</small>
                    </div>
                </div>

                <div class="atualizacao">Última atualização: <strong id="ultimaAtualizacao">--</strong></div>

                <div class="subtitulo"><h3>Próximos dias</h3></div>
                <div id="previsao7Dias" class="previsao-dias"></div>

                <!-- MONITORAMENTO COMPLEMENTAR DE CALOR -->
                <section id="monitoramentoCalor" class="monitoramento-calor painel-calor calor-normal" aria-live="polite">
                    <div class="calor-cabecalho">
                        <div>
                            <span class="tag-secao">☀️ MONITORAMENTO COMPLEMENTAR</span>
                            <h3>Condições de calor</h3>
                            <p>Acompanhe temperaturas elevadas e a persistência do calor em Rio Grande - RS.</p>
                        </div>
                        <span id="iconeCalor" class="calor-icone" aria-hidden="true">☀️</span>
                    </div>

                    <div class="calor-status">
                        <strong id="statusCalor">AGUARDANDO DADOS</strong>
                        <p id="textoCalor">Aguardando a previsão meteorológica.</p>
                    </div>

                    <div class="indicadores-calor">
                        <div class="indicador-calor">
                            <span>🌡️</span>
                            <small>Máxima prevista hoje</small>
                            <strong id="calorMaxima">-- °C</strong>
                        </div>
                        <div class="indicador-calor">
                            <span>🌙</span>
                            <small>Mínima prevista hoje</small>
                            <strong id="calorMinima">-- °C</strong>
                        </div>
                        <div class="indicador-calor">
                            <span>♨️</span>
                            <small>Sensação térmica atual</small>
                            <strong id="calorSensacao">-- °C</strong>
                        </div>
                        <div class="indicador-calor">
                            <span>💧</span>
                            <small>Umidade atual</small>
                            <strong id="calorUmidade">-- %</strong>
                        </div>
                    </div>

                    <p id="calorPersistencia" class="calor-persistencia">
                        Persistência do calor: aguardando previsão.
                    </p>

                    <p class="calor-nota">
                        Indicador informativo do projeto. Os níveis de calor são critérios próprios de triagem
                        (atenção a partir de 32 °C, intenso a partir de 35 °C e muito intenso a partir de 38 °C).
                        A identificação oficial de onda de calor exige comparar as máximas com a média climatológica
                        local: pelo menos 5 dias consecutivos com máximas 5 °C acima dessa média. Consulte os avisos
                        oficiais do <a href="https://alertas2.inmet.gov.br/" target="_blank" rel="noopener noreferrer">INMET</a>
                        e da <a href="https://www.defesacivil.rs.gov.br/" target="_blank" rel="noopener noreferrer">Defesa Civil RS</a>.
                    </p>
                </section>
            </div>
        </section>

        <section id="mapas" class="secao">
            <div class="container">
                <div class="titulo-secao">
                    <span class="tag-secao">🛰️ MAPA</span>
                    <h2>Mapa meteorológico de Rio Grande</h2>
                    <p>Acompanhe imagens de satélite, nuvens e condições meteorológicas da região.</p>
                </div>
                <div class="mapa-zoom-earth">
                    <iframe
                        title="Mapa meteorológico de Rio Grande"
                        width="100%"
                        height="450"
                        src="https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=default&metricTemp=default&metricWind=default&zoom=10&overlay=satellite&product=satellite&level=surface&lat=-32.051&lon=-52.158"
                        frameborder="0"
                        loading="lazy"
                        allowfullscreen>
                    </iframe>
                </div>
            </div>
        </section>

        <section id="alertas" class="secao secao-clara">
            <div class="container">
                <div class="titulo-secao">
                    <span class="tag-secao">⚠️ ALERTAS</span>
                    <h2>Monitoramento de risco</h2>
                    <p>Acompanhe o nível de monitoramento apresentado pelo sistema.</p>
                </div>
                <div class="alerta-info">
                    <div class="alerta-info-icone">⚠️</div>
                    <div>
                        <h3>Classificação automática</h3>
                        <p>Os níveis apresentados pelo sistema servem como apoio ao monitoramento das condições meteorológicas e não substituem alertas oficiais.</p>
                    </div>
                </div>
                <div class="emergencia">
                    <h3>📞 Números de emergência</h3>
                    <div class="contatos-emergencia">
                        <div class="contato"><span>👮</span><div><strong>Polícia Militar</strong><a href="tel:190">190</a></div></div>
                        <div class="contato"><span>🚒</span><div><strong>Bombeiros</strong><a href="tel:193">193</a></div></div>
                        <div class="contato"><span>🚑</span><div><strong>SAMU</strong><a href="tel:192">192</a></div></div>
                        <div class="contato"><span>🛟</span><div><strong>Defesa Civil</strong><a href="tel:199">199</a></div></div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <section id="relatos" class="secao relatos-secao">
        <div class="relatos-container">
            <div class="titulo-secao relatos-cabecalho">
                <div>
                    <h2>👥 Relatos da população</h2>
                    <p>Compartilhe informações sobre ocorrências na sua região.</p>
                </div>
            </div>

            <div id="listaRelatos" class="lista-relatos" aria-live="polite" aria-busy="true">
                <p class="relatos-vazio">Carregando relatos...</p>
            </div>

            <form id="formRelato" class="relato-box" action="api_salvar_relatos.php" method="POST" enctype="multipart/form-data">
                <label for="textoRelato">Escreva seu relato</label>
                <textarea id="textoRelato" name="texto" maxlength="2000" minlength="3" rows="4" placeholder="Digite aqui seu relato..." required></textarea>

                <div class="relato-contador">
                    <span>Evite compartilhar informações pessoais.</span>
                    <span><span id="contadorRelato">0</span>/2000</span>
                </div>

                <input type="file" id="galeriaRelatos" name="fotos[]" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden>

                <div class="relato-acoes relatos-acoes-foto">
                    <button type="button" id="abrirCamera" class="btn-foto botao-foto">📷 <span>Câmera</span></button>
                    <button type="button" id="abrirGaleria" class="btn-foto botao-foto">🖼️ <span>Galeria</span></button>
                    <span id="contadorFotos" class="nome-foto contador-fotos">0/5 fotos</span>
                </div>

                <div id="previsualizacaoFotos" class="previsualizacao-fotos" aria-label="Fotos selecionadas"></div>
                <div id="mensagemRelato" class="mensagem-relato" role="status" aria-live="polite"></div>

                <button type="submit" id="btnRelato" class="btn-relato botao-enviar-relato">Enviar relato</button>
            </form>
        </div>
    </section>

    <div id="modalCamera" class="modal-camera" role="dialog" aria-modal="true" aria-labelledby="tituloCamera" hidden>
        <div class="camera-conteudo">
            <div class="camera-cabecalho">
                <h2 id="tituloCamera">Tirar uma foto</h2>
                <button type="button" id="fecharCamera" class="botao-fechar-camera" aria-label="Fechar câmera">×</button>
            </div>
            <video id="videoCamera" autoplay playsinline muted></video>
            <canvas id="canvasCamera" hidden></canvas>
            <p id="mensagemCamera" role="status" aria-live="polite">Autorize o acesso à câmera quando o navegador solicitar.</p>
            <div class="camera-acoes">
                <button type="button" id="tirarFoto" class="botao-enviar-relato" disabled>Tirar foto</button>
            </div>
        </div>
    </div>

    <footer class="rodape">
        <div class="rodape-conteudo">
            <div>
                <strong>🌊 Por Água Abaixo</strong>
                <p>Sistema de monitoramento e informação sobre riscos meteorológicos e hidrológicos em Rio Grande - RS.</p>
            </div>
            <div class="copyright">
                © 2026 Por Água Abaixo. Sistema de Alerta e Monitoramento Meteorológico de Rio Grande.
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
    <script src="relatos.js?v=20261201-2" defer></script>
</body>
</html>