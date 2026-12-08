/* =========================================================
   RELATOS DA POPULAÇÃO — MÓDULO INDEPENDENTE
   Token mágico, edição, exclusão, fotos e câmera com alternância.
   Este arquivo não controla nem inicializa o mapa ou o clima.
========================================================= */
(() => {
    'use strict';

    const LIMITE_FOTOS = 5;
    const TAMANHO_MAXIMO = 8 * 1024 * 1024;
    const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const CHAVE_HISTORICO = 'por_agua_abaixo_historico_tokens';
    const CHAVE_TOKENS = 'por_agua_abaixo_relatos_tokens';
    const API_LISTAR = 'listar_relatos.php';
    const API_SALVAR = 'salvar_relatos.php';
    const API_EDITAR = 'editar_relato.php';
    const API_EXCLUIR = 'excluir_relato.php';

    const form = document.getElementById('formRelato');
    const campoTexto = document.getElementById('textoRelato');
    const lista = document.getElementById('listaRelatos');
    const galeria = document.getElementById('galeriaRelatos');
    const preview = document.getElementById('previsualizacaoFotos');
    const contadorFotos = document.getElementById('contadorFotos');
    const contadorTexto = document.getElementById('contadorRelato');
    const mensagem = document.getElementById('mensagemRelato');
    const botaoEnviar = document.getElementById('btnRelato');
    const botaoGaleria = document.getElementById('abrirGaleria');
    const botaoCamera = document.getElementById('abrirCamera');
    const modalCamera = document.getElementById('modalCamera');
    const video = document.getElementById('videoCamera');
    const canvas = document.getElementById('canvasCamera');
    const botaoFecharCamera = document.getElementById('fecharCamera');
    const botaoTirarFoto = document.getElementById('tirarFoto');
    const mensagemCamera = document.getElementById('mensagemCamera');

    if (!form || !campoTexto || !lista || !galeria || !preview || !contadorFotos || !contadorTexto || !mensagem || !botaoEnviar) {
        console.warn('Módulo de relatos: elementos essenciais não encontrados; mapa e clima permanecem independentes.');
        return;
    }

    let fotosNovas = [];
    let streamCamera = null;
    let facingModeAtual = 'environment';
    let enviando = false;
    let carregando = false;
    let relatoEmEdicao = null;

    function lerTokens() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_TOKENS) || '{}');
            return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
        } catch (erro) {
            console.warn('Não foi possível ler os tokens locais de relatos.');
            return {};
        }
    }

    function salvarTokens(tokens) {
        try {
            localStorage.setItem(CHAVE_TOKENS, JSON.stringify(tokens));
            return true;
        } catch (erro) {
            mostrarMensagem('Não foi possível guardar a chave deste relato neste navegador. Copie e guarde o token exibido.', 'erro');
            return false;
        }
    }

    function lerHistorico() {
        let historico = {};
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || '{}');
            if (dados && typeof dados === 'object' && !Array.isArray(dados)) historico = dados;
        } catch (erro) { /* histórico indisponível */ }
        for (const [id, token] of Object.entries(lerTokens())) {
            if (/^[1-9][0-9]*$/.test(id) && typeof token === 'string' && /^[a-f0-9]{64}$/i.test(token) && !historico[id]) {
                historico[id] = { token, texto: '', data: null, excluido: false };
            }
        }
        return historico;
    }

    function registrarHistorico(id, dados) {
        try {
            const historico = lerHistorico();
            historico[String(id)] = { ...historico[String(id)], ...dados };
            localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
            return true;
        } catch (erro) { return false; }
    }

    function mostrarMensagem(texto, tipo = '') {
        mensagem.textContent = texto;
        mensagem.className = 'mensagem-relato' + (tipo ? ' ' + tipo : '');
    }

    function lerRespostaJson(resposta) {
        return resposta.text().then(texto => {
            try { return JSON.parse(texto); }
            catch (erro) {
                console.error('Resposta inválida do endpoint de relatos:', texto.slice(0, 400));
                throw new Error('O servidor retornou uma resposta inválida. Confira o log PHP.');
            }
        });
    }

    function formatarData(valor) {
        if (!valor) return 'Data não informada';
        const partes = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
        if (!partes) return String(valor);
        return new Date(+partes[1], +partes[2] - 1, +partes[3], +partes[4], +partes[5], +(partes[6] || 0)).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    }

    function caminhoFotoValido(caminho) {
        return typeof caminho === 'string' && /^uploads\/relatos\/[a-f0-9]{32}\.(jpg|jpeg|png|webp|gif)$/i.test(caminho);
    }

    function atualizarContadores() {
        contadorTexto.textContent = campoTexto.value.length;
        contadorFotos.textContent = `${fotosNovas.length}/${LIMITE_FOTOS} fotos`;
        if (botaoCamera) botaoCamera.disabled = enviando || fotosNovas.length >= LIMITE_FOTOS;
        if (botaoGaleria) botaoGaleria.disabled = enviando || fotosNovas.length >= LIMITE_FOTOS;
    }

    function liberarFotos() {
        fotosNovas.forEach(foto => URL.revokeObjectURL(foto.url));
        fotosNovas = [];
        galeria.value = '';
        renderizarPreview();
    }

    function renderizarPreview() {
        preview.replaceChildren();
        fotosNovas.forEach((foto, indice) => {
            const item = document.createElement('div');
            item.className = 'foto-preview';
            const img = document.createElement('img');
            img.src = foto.url;
            img.alt = `Foto selecionada ${indice + 1}`;
            const remover = document.createElement('button');
            remover.type = 'button';
            remover.className = 'remover-foto';
            remover.textContent = '×';
            remover.setAttribute('aria-label', `Remover foto ${indice + 1}`);
            remover.addEventListener('click', () => {
                URL.revokeObjectURL(foto.url);
                fotosNovas.splice(indice, 1);
                renderizarPreview();
            });
            item.append(img, remover);
            preview.appendChild(item);
        });
        atualizarContadores();
    }

    function adicionarFotos(arquivos) {
        let rejeitadas = 0;
        let excedentes = 0;
        Array.from(arquivos || []).forEach(arquivo => {
            if (fotosNovas.length >= LIMITE_FOTOS) { excedentes++; return; }
            if (!TIPOS_PERMITIDOS.includes(arquivo.type) || arquivo.size <= 0 || arquivo.size > TAMANHO_MAXIMO) { rejeitadas++; return; }
            fotosNovas.push({ arquivo, url: URL.createObjectURL(arquivo) });
        });
        renderizarPreview();
        if (rejeitadas) mostrarMensagem('Algumas imagens foram ignoradas. Use JPEG, PNG, WEBP ou GIF de até 8 MB.', 'erro');
        else if (excedentes) mostrarMensagem('O limite é de cinco fotos por relato.', 'erro');
        else mostrarMensagem('Foto(s) adicionada(s).', 'sucesso');
    }

    galeria.addEventListener('change', () => {
        adicionarFotos(galeria.files);
        galeria.value = '';
    });
    if (botaoGaleria) botaoGaleria.addEventListener('click', () => galeria.click());

    /* Modal de edição, confirmação de exclusão e exibição única do token. */
    const camada = document.createElement('div');
    camada.className = 'relato-modal';
    camada.hidden = true;
    camada.innerHTML = `
      <div class="relato-modal-conteudo" role="dialog" aria-modal="true" aria-labelledby="tituloModalRelato">
        <div class="relato-modal-cabecalho"><h2 id="tituloModalRelato">Editar relato</h2><button type="button" class="relato-modal-fechar" aria-label="Fechar">×</button></div>
        <div class="relato-modal-corpo"></div>
      </div>`;
    document.body.appendChild(camada);
    const corpoModal = camada.querySelector('.relato-modal-corpo');
    const tituloModal = camada.querySelector('#tituloModalRelato');
    const fecharModal = () => { camada.hidden = true; corpoModal.replaceChildren(); relatoEmEdicao = null; };
    camada.querySelector('.relato-modal-fechar').addEventListener('click', fecharModal);
    camada.addEventListener('click', evento => { if (evento.target === camada) fecharModal(); });
    document.addEventListener('keydown', evento => { if (evento.key === 'Escape' && !camada.hidden) fecharModal(); });

    function abrirTokenUmaVez(token, guardado) {
        tituloModal.textContent = 'Guarde a chave do seu relato';
        corpoModal.replaceChildren();
        const aviso = document.createElement('p');
        aviso.textContent = guardado ? 'Esta chave permite editar e excluir seu relato. Ela também está no histórico deste navegador. Copie-a para usar em outro dispositivo.' : 'Não foi possível guardar a chave no histórico. Copie-a agora e guarde em local seguro.';
        const campo = document.createElement('textarea');
        campo.readOnly = true;
        campo.value = token;
        campo.rows = 3;
        campo.className = 'token-relato-campo';
        const copiar = document.createElement('button');
        copiar.type = 'button'; copiar.className = 'botao-enviar-relato'; copiar.textContent = 'Copiar chave';
        copiar.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(token); copiar.textContent = 'Chave copiada'; }
            catch (erro) { campo.select(); document.execCommand('copy'); copiar.textContent = 'Chave copiada'; }
        });
        const fechar = document.createElement('button');
        fechar.type = 'button'; fechar.className = 'botao-foto'; fechar.textContent = 'Fechar'; fechar.addEventListener('click', fecharModal);
        corpoModal.append(aviso, campo, copiar, fechar);
        camada.hidden = false;
    }

    function abrirHistorico() {
        tituloModal.textContent = 'Meu histórico de chaves';
        corpoModal.replaceChildren();
        const aviso = document.createElement('p');
        aviso.textContent = 'As chaves ficam somente neste navegador. Não compartilhe suas chaves. Limpar os dados do site pode apagar o histórico.';
        corpoModal.appendChild(aviso);
        const registros = Object.entries(lerHistorico()).filter(([id, item]) => /^[1-9][0-9]*$/.test(id) && item && typeof item.token === 'string' && /^[a-f0-9]{64}$/i.test(item.token)).reverse();
        if (!registros.length) {
            const vazio = document.createElement('p'); vazio.textContent = 'Nenhuma chave salva neste navegador.'; corpoModal.appendChild(vazio);
        }
        for (const [id, item] of registros) {
            const bloco = document.createElement('div'); bloco.className = 'relato-card';
            const titulo = document.createElement('strong'); titulo.textContent = `Relato #${id}${item.excluido ? ' — excluído' : ''}`;
            const info = document.createElement('p'); info.textContent = [item.data ? formatarData(item.data) : 'Data não registrada', item.texto || 'Relato anterior'].join(' — ');
            const chave = document.createElement('textarea'); chave.className = 'token-relato-campo'; chave.rows = 2; chave.readOnly = true; chave.value = item.token; chave.hidden = true;
            const revelar = document.createElement('button'); revelar.type = 'button'; revelar.className = 'botao-foto'; revelar.textContent = 'Mostrar chave';
            revelar.addEventListener('click', () => { chave.hidden = !chave.hidden; revelar.textContent = chave.hidden ? 'Mostrar chave' : 'Ocultar chave'; });
            const copiar = document.createElement('button'); copiar.type = 'button'; copiar.className = 'botao-foto'; copiar.textContent = 'Copiar chave';
            copiar.addEventListener('click', async () => {
                try { await navigator.clipboard.writeText(item.token); copiar.textContent = 'Chave copiada'; }
                catch (erro) { chave.hidden = false; chave.select(); revelar.textContent = 'Ocultar chave'; copiar.textContent = 'Selecione e copie a chave'; }
            });
            bloco.append(titulo, info, revelar, copiar, chave); corpoModal.appendChild(bloco);
        }
        camada.hidden = false;
    }
    const botaoHistorico = document.createElement('button');
    botaoHistorico.type = 'button'; botaoHistorico.className = 'botao-foto'; botaoHistorico.textContent = 'Meu histórico de chaves';
    botaoHistorico.addEventListener('click', abrirHistorico);
    form.before(botaoHistorico);

    function montarFotoExistente(foto, removidas) {
        const item = document.createElement('label');
        item.className = 'foto-edicao-item';
        const img = document.createElement('img');
        img.src = foto.caminho_arquivo;
        img.alt = 'Foto anexada ao relato';
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.value = String(foto.id);
        check.addEventListener('change', () => {
            if (check.checked) removidas.add(Number(foto.id)); else removidas.delete(Number(foto.id));
            item.classList.toggle('marcada-remocao', check.checked);
        });
        const texto = document.createElement('span'); texto.textContent = 'Remover esta foto';
        item.append(img, check, texto);
        return item;
    }

    function abrirEdicao(relato) {
        const tokens = lerTokens();
        const token = tokens[String(relato.id)];
        if (!token) { mostrarMensagem('A chave deste relato não está salva neste navegador.', 'erro'); return; }
        relatoEmEdicao = relato;
        const removidas = new Set();
        tituloModal.textContent = 'Editar relato';
        corpoModal.replaceChildren();
        const label = document.createElement('label'); label.textContent = 'Texto do relato';
        const texto = document.createElement('textarea'); texto.maxLength = 2000; texto.rows = 5; texto.value = relato.texto || '';
        label.appendChild(texto);
        const fotosAtuais = Array.isArray(relato.fotos) ? relato.fotos.filter(f => caminhoFotoValido(f.caminho_arquivo)) : [];
        const secaoFotos = document.createElement('div'); secaoFotos.className = 'fotos-edicao';
        if (fotosAtuais.length) {
            const titulo = document.createElement('p'); titulo.textContent = 'Fotos atuais — marque as que deseja remover:'; secaoFotos.appendChild(titulo);
            const grade = document.createElement('div'); grade.className = 'fotos-edicao-grade';
            fotosAtuais.forEach(foto => grade.appendChild(montarFotoExistente(foto, removidas)));
            secaoFotos.appendChild(grade);
        }
        const labelNovas = document.createElement('label'); labelNovas.textContent = 'Adicionar fotos (limite total de cinco)';
        const novas = document.createElement('input'); novas.type = 'file'; novas.accept = 'image/jpeg,image/png,image/webp,image/gif'; novas.multiple = true;
        labelNovas.appendChild(novas);
        const contador = document.createElement('p'); contador.className = 'contador-edicao';
        const atualizar = () => { contador.textContent = `${fotosAtuais.length - removidas.size + novas.files.length}/5 fotos`; };
        novas.addEventListener('change', atualizar);
        secaoFotos.addEventListener('change', atualizar);
        atualizar();
        const acoes = document.createElement('div'); acoes.className = 'relato-modal-acoes';
        const salvar = document.createElement('button'); salvar.type = 'button'; salvar.className = 'botao-enviar-relato'; salvar.textContent = 'Salvar';
        const cancelar = document.createElement('button'); cancelar.type = 'button'; cancelar.className = 'botao-foto'; cancelar.textContent = 'Cancelar'; cancelar.addEventListener('click', fecharModal);
        salvar.addEventListener('click', async () => {
            const textoNovo = texto.value.trim();
            const total = fotosAtuais.length - removidas.size + novas.files.length;
            if (textoNovo.length < 3 || textoNovo.length > 2000) { alert('O texto deve ter entre 3 e 2000 caracteres.'); return; }
            if (total > LIMITE_FOTOS) { alert('O relato pode ter no máximo cinco fotos.'); return; }
            const dados = new FormData();
            dados.append('relato_id', String(relato.id)); dados.append('token', token); dados.append('novo_texto', textoNovo);
            removidas.forEach(id => dados.append('remover_fotos[]', String(id)));
            Array.from(novas.files).forEach(f => dados.append('fotos[]', f, f.name));
            salvar.disabled = true; salvar.textContent = 'Salvando...';
            try {
                const resposta = await fetch(API_EDITAR, { method: 'POST', body: dados, headers: { Accept: 'application/json' } });
                const resultado = await lerRespostaJson(resposta);
                if (!resposta.ok || !resultado.sucesso) throw new Error(resultado.mensagem || 'Não foi possível editar.');
                fecharModal(); await carregarRelatos(); mostrarMensagem('Relato atualizado com sucesso.', 'sucesso');
            } catch (erro) { alert(erro.message); }
            finally { salvar.disabled = false; salvar.textContent = 'Salvar'; }
        });
        acoes.append(salvar, cancelar);
        corpoModal.append(label, secaoFotos, labelNovas, contador, acoes);
        camada.hidden = false;
    }

    async function excluirRelato(relato) {
        tituloModal.textContent = 'Confirmar exclusão';
        corpoModal.replaceChildren();
        const aviso = document.createElement('p'); aviso.textContent = 'Digite ou cole a chave recebida ao publicar este relato. A exclusão é definitiva.';
        const labelToken = document.createElement('label'); labelToken.textContent = 'Chave do relato';
        const campoToken = document.createElement('input'); campoToken.type = 'password'; campoToken.autocomplete = 'off'; campoToken.spellcheck = false; campoToken.className = 'token-relato-campo'; campoToken.required = true;
        labelToken.appendChild(campoToken);
        const confirmacao = document.createElement('label'); confirmacao.className = 'confirmacao-exclusao';
        const check = document.createElement('input'); check.type = 'checkbox';
        const textoCheck = document.createElement('span'); textoCheck.textContent = 'Sim, quero excluir este relato.';
        confirmacao.append(check, textoCheck);
        const acoes = document.createElement('div'); acoes.className = 'relato-modal-acoes';
        const excluir = document.createElement('button'); excluir.type = 'button'; excluir.className = 'botao-excluir-relato'; excluir.textContent = 'Excluir'; excluir.disabled = true;
        let processando = false;
        const atualizarExclusao = () => { excluir.disabled = processando || !check.checked || !/^[a-f0-9]{64}$/i.test(campoToken.value.trim()); };
        check.addEventListener('change', atualizarExclusao);
        campoToken.addEventListener('input', atualizarExclusao);
        const cancelar = document.createElement('button'); cancelar.type = 'button'; cancelar.className = 'botao-foto'; cancelar.textContent = 'Cancelar'; cancelar.addEventListener('click', fecharModal);
        excluir.addEventListener('click', async () => {
            const token = campoToken.value.trim();
            if (processando || !check.checked || !/^[a-f0-9]{64}$/i.test(token)) return;
            processando = true; atualizarExclusao(); excluir.textContent = 'Excluindo...';
            try {
                const resposta = await fetch(API_EXCLUIR, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ relato_id: relato.id, token }) });
                const resultado = await lerRespostaJson(resposta);
                if (!resposta.ok || !resultado.sucesso) throw new Error(resultado.mensagem || 'Não foi possível excluir.');
                registrarHistorico(relato.id, { token, texto: relato.texto || '', data: relato.data_hora || null, excluido: true });
                const tokens = lerTokens(); delete tokens[String(relato.id)]; salvarTokens(tokens);
                fecharModal(); await carregarRelatos(); mostrarMensagem('Relato excluído com sucesso.', 'sucesso');
            } catch (erro) { alert(erro.message); processando = false; atualizarExclusao(); excluir.textContent = 'Excluir'; }
        });
        acoes.append(excluir, cancelar);
        corpoModal.append(aviso, labelToken, confirmacao, acoes);
        camada.hidden = false;
    }

    function criarCartao(relato) {
        const card = document.createElement('article'); card.className = 'relato-card';
        const meta = document.createElement('div'); meta.className = 'relato-meta';
        const autor = document.createElement('span'); autor.className = 'relato-autor'; autor.textContent = 'Relato da população';
        const data = document.createElement('time'); data.textContent = formatarData(relato.data_hora);
        if (relato.editado_em) { const badge = document.createElement('span'); badge.className = 'relato-editado-badge'; badge.textContent = 'Editado'; meta.append(autor, data, badge); }
        else meta.append(autor, data);
        const texto = document.createElement('p'); texto.className = 'relato-texto'; texto.textContent = relato.texto || '';
        card.append(meta, texto);
        const fotos = Array.isArray(relato.fotos) ? relato.fotos.slice(0, LIMITE_FOTOS).filter(f => caminhoFotoValido(f.caminho_arquivo)) : [];
        if (fotos.length) {
            const grade = document.createElement('div'); grade.className = 'relato-fotos';
            fotos.forEach((foto, i) => { const link = document.createElement('a'); link.href = foto.caminho_arquivo; link.target = '_blank'; link.rel = 'noopener noreferrer'; const img = document.createElement('img'); img.src = foto.caminho_arquivo; img.alt = `Foto ${i + 1} do relato`; img.loading = 'lazy'; img.decoding = 'async'; link.appendChild(img); grade.appendChild(link); });
            card.appendChild(grade);
        }
        {
            const acoes = document.createElement('div'); acoes.className = 'relato-acoes-proprietario';
            const editar = document.createElement('button'); editar.type = 'button'; editar.className = 'botao-editar-relato'; editar.textContent = 'Editar'; editar.addEventListener('click', () => abrirEdicao(relato));
            const excluir = document.createElement('button'); excluir.type = 'button'; excluir.className = 'botao-excluir-relato'; excluir.textContent = 'Excluir'; excluir.addEventListener('click', () => excluirRelato(relato));
            if (relato.sou_dono === true) acoes.appendChild(editar);
            excluir.textContent = relato.sou_dono === true ? 'Excluir com chave' : 'Excluir com chave do autor';
            acoes.appendChild(excluir); card.appendChild(acoes);
        }
        return card;
    }

    async function carregarRelatos() {
        if (carregando) return;
        carregando = true;
        lista.setAttribute('aria-busy', 'true');
        try {
            const resposta = await fetch(API_LISTAR, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ tokens: lerTokens() }) });
            const dados = await lerRespostaJson(resposta);
            if (!resposta.ok || !dados.sucesso) throw new Error(dados.mensagem || 'Falha ao carregar relatos.');
            const fragmento = document.createDocumentFragment();
            const relatos = Array.isArray(dados.relatos) ? dados.relatos : [];
            if (!relatos.length) { const vazio = document.createElement('p'); vazio.className = 'relatos-vazio'; vazio.textContent = 'Ainda não há relatos. Seja a primeira pessoa a compartilhar uma informação.'; fragmento.appendChild(vazio); }
            else relatos.forEach(relato => fragmento.appendChild(criarCartao(relato)));
            lista.replaceChildren(fragmento);
        } catch (erro) {
            console.error('Falha independente no carregamento dos relatos:', erro);
            const aviso = document.createElement('p'); aviso.className = 'relatos-vazio'; aviso.textContent = 'Os relatos estão temporariamente indisponíveis. O mapa e o monitoramento continuam independentes.'; lista.replaceChildren(aviso);
        } finally { lista.setAttribute('aria-busy', 'false'); carregando = false; }
    }

    form.addEventListener('submit', async evento => {
        evento.preventDefault();
        if (enviando) return;
        const texto = campoTexto.value.trim();
        if (texto.length < 3 || texto.length > 2000) { mostrarMensagem('Digite um relato entre 3 e 2000 caracteres.', 'erro'); campoTexto.focus(); return; }
        const dados = new FormData(); dados.append('texto', texto);
        fotosNovas.forEach(foto => dados.append('fotos[]', foto.arquivo, foto.arquivo.name));
        enviando = true; botaoEnviar.disabled = true; botaoEnviar.textContent = 'Enviando...';
        mostrarMensagem('Salvando seu relato...');
        try {
            const resposta = await fetch(API_SALVAR, { method: 'POST', body: dados, headers: { Accept: 'application/json' } });
            const resultado = await lerRespostaJson(resposta);
            if (!resposta.ok || !resultado.sucesso) throw new Error(resultado.mensagem || 'Não foi possível enviar o relato.');
            if (!Number.isInteger(Number(resultado.relato_id)) || typeof resultado.token !== 'string' || !/^[a-f0-9]{64}$/i.test(resultado.token)) throw new Error('O servidor não retornou a chave de propriedade. Entre em contato com o suporte antes de reenviar.');
            const tokens = lerTokens(); tokens[String(resultado.relato_id)] = resultado.token; salvarTokens(tokens);
            const guardado = registrarHistorico(resultado.relato_id, { token: resultado.token, texto, data: new Date().toISOString(), excluido: false });
            campoTexto.value = ''; liberarFotos();
            await carregarRelatos();
            mostrarMensagem('Relato enviado. Guarde a chave de propriedade apresentada agora.', 'sucesso');
            abrirTokenUmaVez(resultado.token, guardado);
        } catch (erro) { console.error('Erro ao enviar relato:', erro); mostrarMensagem(erro.message || 'Falha no envio. Tente novamente.', 'erro'); }
        finally { enviando = false; botaoEnviar.disabled = false; botaoEnviar.textContent = 'Enviar relato'; atualizarContadores(); }
    });
    campoTexto.addEventListener('input', atualizarContadores);

    /* Câmera: stream atual sempre é encerrado antes de inverter a lente. */
    function pararCamera() {
        if (streamCamera) streamCamera.getTracks().forEach(track => track.stop());
        streamCamera = null;
        if (video) { video.pause(); video.srcObject = null; }
        if (botaoTirarFoto) botaoTirarFoto.disabled = true;
    }

    async function iniciarCamera() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Não foi possível acessar a câmera. Use a galeria.');
        pararCamera();
        streamCamera = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facingModeAtual }, width: { ideal: 1280 }, height: { ideal: 720 } } });
        video.srcObject = streamCamera;
        await video.play();
        if (botaoTirarFoto) botaoTirarFoto.disabled = false;
        if (mensagemCamera) mensagemCamera.textContent = facingModeAtual === 'user' ? 'Câmera frontal ativa.' : 'Câmera traseira ativa.';
    }

    let botaoVirar = document.getElementById('virarCamera');
    if (!botaoVirar && modalCamera) {
        botaoVirar = document.createElement('button');
        botaoVirar.type = 'button'; botaoVirar.id = 'virarCamera'; botaoVirar.className = 'botao-foto botao-virar-camera'; botaoVirar.textContent = '↻ Virar câmera';
        const acoesCamera = modalCamera.querySelector('.camera-acoes');
        if (acoesCamera) acoesCamera.prepend(botaoVirar);
    }

    if (botaoCamera) botaoCamera.addEventListener('click', async () => {
        if (fotosNovas.length >= LIMITE_FOTOS) { mostrarMensagem('Você já selecionou cinco fotos.', 'erro'); return; }
        if (modalCamera) modalCamera.hidden = false;
        facingModeAtual = 'environment';
        if (mensagemCamera) mensagemCamera.textContent = 'Solicitando acesso à câmera...';
        try { await iniciarCamera(); }
        catch (erro) { pararCamera(); if (mensagemCamera) mensagemCamera.textContent = 'Não foi possível acessar a câmera. Use a galeria.'; console.warn('Câmera indisponível:', erro.name || erro.message); }
    });

    if (botaoVirar) botaoVirar.addEventListener('click', async () => {
        facingModeAtual = facingModeAtual === 'environment' ? 'user' : 'environment';
        if (mensagemCamera) mensagemCamera.textContent = 'Alternando câmera...';
        try { await iniciarCamera(); }
        catch (erro) { pararCamera(); if (mensagemCamera) mensagemCamera.textContent = 'Não foi possível acessar esta câmera. Use a galeria ou tente a outra câmera.'; }
    });

    function fecharCamera() { pararCamera(); if (modalCamera) modalCamera.hidden = true; }
    if (botaoFecharCamera) botaoFecharCamera.addEventListener('click', fecharCamera);
    if (modalCamera) modalCamera.addEventListener('click', evento => { if (evento.target === modalCamera) fecharCamera(); });
    document.addEventListener('keydown', evento => { if (evento.key === 'Escape' && modalCamera && !modalCamera.hidden) fecharCamera(); });

    if (botaoTirarFoto) botaoTirarFoto.addEventListener('click', () => {
        if (!streamCamera || !video.videoWidth || fotosNovas.length >= LIMITE_FOTOS) { if (mensagemCamera) mensagemCamera.textContent = 'A câmera ainda não está pronta ou o limite de fotos foi atingido.'; return; }
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        const contexto = canvas.getContext('2d');
        if (!contexto) { if (mensagemCamera) mensagemCamera.textContent = 'Não foi possível processar a foto.'; return; }
        contexto.drawImage(video, 0, 0, canvas.width, canvas.height);
        botaoTirarFoto.disabled = true;
        canvas.toBlob(blob => {
            if (!blob) { botaoTirarFoto.disabled = false; if (mensagemCamera) mensagemCamera.textContent = 'Não foi possível gerar a foto.'; return; }
            const arquivo = new File([blob], `foto-camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
            adicionarFotos([arquivo]);
            if (fotosNovas.length >= LIMITE_FOTOS) fecharCamera();
            else if (botaoTirarFoto) botaoTirarFoto.disabled = false;
        }, 'image/jpeg', 0.9);
    });

    atualizarContadores();
    /* A consulta é isolada: nenhuma exceção daqui afeta o mapa/iframe ou o clima. */
    carregarRelatos().catch(erro => console.error('Erro inesperado no módulo de relatos:', erro));
})();
