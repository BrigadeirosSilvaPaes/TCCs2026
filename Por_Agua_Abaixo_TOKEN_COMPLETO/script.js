/* =========================================================
   POR ÁGUA ABAIXO
   Monitoramento meteorológico e relatos da população
========================================================= */

/* ===================== LOCALIZAÇÃO ===================== */

const latitude = -32.035;
const longitude = -52.098;

/* ================= ELEMENTOS DO HTML =================== */

const painelRisco = document.getElementById("painelRisco");
const alertaIcone = document.querySelector(".alerta-icone");
const statusRisco = document.getElementById("statusRisco");
const textoStatus = document.getElementById("textoStatus");

const temperatura = document.getElementById("temp");
const chuva = document.getElementById("chuva");
const chuvaProxima = document.getElementById("chuvaNext");
const chuvaProbabilidade = document.getElementById("chuvaNextProbability");
const vento = document.getElementById("vento");
const umidade = document.getElementById("humidity");
const pressao = document.getElementById("pressure");
const climaIcone = document.getElementById("iconeAtual");
const ultimaAtualizacao = document.getElementById("ultimaAtualizacao");
const previsao7Dias = document.getElementById("previsao7Dias");
const horaAlerta = document.getElementById("horaAlerta");

const chuvaProximaVolume = document.getElementById("chuvaNextVolume");

// Indicadores complementares de calor
const painelCalor = document.getElementById("monitoramentoCalor");
const iconeCalor = document.getElementById("iconeCalor");
const statusCalor = document.getElementById("statusCalor");
const textoCalor = document.getElementById("textoCalor");
const calorMaxima = document.getElementById("calorMaxima");
const calorMinima = document.getElementById("calorMinima");
const calorSensacao = document.getElementById("calorSensacao");
const calorUmidade = document.getElementById("calorUmidade");
const calorPersistencia = document.getElementById("calorPersistencia");



/* ==================== API METEOROLÓGICA ================= */

const urlMeteorologia =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,precipitation,weather_code` +
    `&hourly=temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code` +
    `&forecast_days=7` +
    `&timezone=America%2FSao_Paulo`;

/* ================= BUSCAR DADOS DO TEMPO ================= */

async function buscarDadosMeteorologicos() {
    try {
        const resposta = await fetch(urlMeteorologia);

        if (!resposta.ok) {
            throw new Error("A API meteorológica não respondeu corretamente.");
        }

        const dados = await resposta.json();

        atualizarClimaAtual(dados);
        criarPrevisao7Dias(dados);
        atualizarMonitoramentoCalor(dados);
        calcularNivelMonitoramento(dados);
        atualizarHoraAlerta();

    } catch (erro) {
        console.error("Erro ao buscar dados meteorológicos:", erro);
        mostrarErro();
    }
}

/* ================= ATUALIZAR CLIMA ATUAL ================= */

function atualizarClimaAtual(dados) {
    const atual = dados.current;

    if (!atual) return;

    if (temperatura) {
        temperatura.textContent = `${formatar(atual.temperature_2m)} °C`;
    }

    if (umidade) {
        umidade.textContent = `${formatarInteiro(atual.relative_humidity_2m)} %`;
    }

    if (pressao) {
        pressao.textContent = `${formatar(atual.pressure_msl)} hPa`;
    }

    if (vento) {
        const direcao = converterDirecaoVento(atual.wind_direction_10m);
        // Correção do erro de sintaxe na quebra de linha
        vento.textContent = `${direcao} ${formatar(atual.wind_speed_10m)} km/h`;
    }

    if (chuva) {
        chuva.textContent = `${formatar(atual.precipitation ?? 0)} mm`;
    }

    if (climaIcone) {
        climaIcone.textContent = obterIconeTempo(atual.weather_code);
    }

    if (ultimaAtualizacao && atual.time) {
        ultimaAtualizacao.textContent = new Date(atual.time).toLocaleString(
            "pt-BR",
            {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            }
        );
    }

    /* Dados previstos para a próxima hora */
    if (dados.hourly?.time?.length) {
        const indice = encontrarHoraAtual(dados.hourly.time);
        const proximo = indice + 1;

        if (proximo < dados.hourly.time.length) {
            const valor = dados.hourly.precipitation?.[proximo] ?? 0;
            const chance = dados.hourly.precipitation_probability?.[proximo] ?? 0;

            if (chuvaProxima) {
                chuvaProxima.textContent = valor > 0 ? "Chuva prevista" : "Sem chuva prevista";
            }

            if (chuvaProximaVolume) {
                chuvaProximaVolume.textContent = `${formatar(valor)} mm`;
            }

            if (chuvaProbabilidade) {
                chuvaProbabilidade.textContent = `${formatarInteiro(chance)} % de probabilidade`;
            }
        }
    }
}

/* ================= PREVISÃO PARA SETE DIAS ================= */

function criarPrevisao7Dias(dados) {
    if (!previsao7Dias || !dados.daily) return;

    previsao7Dias.replaceChildren();

    const dias = dados.daily.time || [];

    dias.forEach((dia, i) => {
        const data = new Date(`${dia}T12:00:00`);

        const nomeDia = data.toLocaleDateString("pt-BR", {
            weekday: "short"
        });

        const maxima = dados.daily.temperature_2m_max?.[i];
        const minima = dados.daily.temperature_2m_min?.[i];
        const chuvaDia = dados.daily.precipitation_sum?.[i];
        const probabilidade = dados.daily.precipitation_probability_max?.[i];
        const codigo = dados.daily.weather_code?.[i];

        const card = document.createElement("div");
        card.className = "dia-card";

        const titulo = document.createElement("div");
        titulo.className = "dia";
        titulo.textContent = capitalizar(nomeDia);

        const icone = document.createElement("div");
        icone.className = "icone";
        icone.textContent = obterIconeTempo(codigo);

        const temperaturas = document.createElement("div");
        temperaturas.className = "temperatura";
        temperaturas.textContent =
            `${formatarInteiro(maxima)}° / ${formatarInteiro(minima)}°`;

        const precipitacao = document.createElement("div");
        precipitacao.className = "chuva";
        precipitacao.textContent = `🌧️ ${formatar(chuvaDia)} mm`;

        const chance = document.createElement("div");
        chance.className = "chuva";
        chance.textContent = `${formatarInteiro(probabilidade)}%`;

        card.append(titulo, icone, temperaturas, precipitacao, chance);
        previsao7Dias.appendChild(card);
    });
}

/* ================= MONITORAMENTO COMPLEMENTAR DE CALOR =================
   Os níveis abaixo são critérios de triagem definidos para o projeto.
   Não representam alerta oficial nem confirmam, isoladamente, uma onda de calor.
============================================================================ */

function atualizarMonitoramentoCalor(dados) {
    if (!dados || !dados.current || !dados.daily) return;

    const atual = dados.current;
    const diario = dados.daily;

    const maximaHoje = diario.temperature_2m_max?.[0] == null ? NaN : Number(diario.temperature_2m_max[0]);
    const minimaHoje = diario.temperature_2m_min?.[0] == null ? NaN : Number(diario.temperature_2m_min[0]);
    const sensacaoAtual = atual.apparent_temperature == null ? NaN : Number(atual.apparent_temperature);
    const umidadeAtual = atual.relative_humidity_2m == null ? NaN : Number(atual.relative_humidity_2m);

    if (calorMaxima) {
        calorMaxima.textContent = Number.isFinite(maximaHoje)
            ? `${formatar(maximaHoje)} °C`
            : "-- °C";
    }

    if (calorMinima) {
        calorMinima.textContent = Number.isFinite(minimaHoje)
            ? `${formatar(minimaHoje)} °C`
            : "-- °C";
    }

    if (calorSensacao) {
        calorSensacao.textContent = Number.isFinite(sensacaoAtual)
            ? `${formatar(sensacaoAtual)} °C`
            : "-- °C";
    }

    if (calorUmidade) {
        calorUmidade.textContent = Number.isFinite(umidadeAtual)
            ? `${formatarInteiro(umidadeAtual)} %`
            : "-- %";
    }

    if (!Number.isFinite(maximaHoje)) {
        if (statusCalor) statusCalor.textContent = "DADOS INDISPONÍVEIS";
        if (textoCalor) textoCalor.textContent =
            "Não foi possível obter a temperatura máxima prevista.";
        return;
    }

    // Conta os dias consecutivos, a partir de hoje, com máxima prevista >= 35 °C.
    const maximas = Array.isArray(diario.temperature_2m_max)
        ? diario.temperature_2m_max
        : [];

    let diasConsecutivosCalor = 0;
    for (const valor of maximas) {
        const maxima = Number(valor);
        if (Number.isFinite(maxima) && maxima >= 35) {
            diasConsecutivosCalor++;
        } else {
            break;
        }
    }

    let nivel = "normal";
    let titulo = "NORMAL";
    let mensagem = "A previsão não indica calor intenso pelos critérios informativos deste projeto.";
    let icone = "🌤️";

    if (maximaHoje >= 38) {
        nivel = "extremo";
        titulo = "CALOR MUITO INTENSO";
        mensagem = "A máxima prevista está em 38 °C ou mais. Redobre os cuidados e acompanhe os avisos oficiais.";
        icone = "🔥";
    } else if (maximaHoje >= 35) {
        nivel = "intenso";
        titulo = "CALOR INTENSO";
        mensagem = "A máxima prevista está em 35 °C ou mais. Evite exposição prolongada ao sol e mantenha hidratação.";
        icone = "☀️";
    } else if (maximaHoje >= 32) {
        nivel = "atencao";
        titulo = "ATENÇÃO AO CALOR";
        mensagem = "A máxima prevista está em 32 °C ou mais. Acompanhe as condições e adote cuidados preventivos.";
        icone = "🌡️";
    }

    if (diasConsecutivosCalor >= 5) {
        titulo = "CALOR ELEVADO PERSISTENTE";
        mensagem = `A previsão indica ${diasConsecutivosCalor} dias consecutivos com máximas de 35 °C ou mais. Isso sinaliza persistência do calor, mas não confirma oficialmente uma onda de calor.`;
        if (nivel === "normal") nivel = "intenso";
        icone = "🔥";
    }

    if (painelCalor) {
        painelCalor.classList.remove(
            "calor-normal",
            "calor-atencao",
            "calor-intenso",
            "calor-extremo"
        );
        painelCalor.classList.add(`calor-${nivel}`);
    }

    if (iconeCalor) iconeCalor.textContent = icone;
    if (statusCalor) statusCalor.textContent = titulo;
    if (textoCalor) textoCalor.textContent = mensagem;

    if (calorPersistencia) {
        calorPersistencia.textContent = diasConsecutivosCalor > 0
            ? `Previsão: ${diasConsecutivosCalor} dia(s) consecutivo(s) com máxima de 35 °C ou mais, dentro dos próximos ${maximas.length} dias.`
            : "Não há sequência de dias com máxima prevista igual ou superior a 35 °C no período consultado.";
    }
}

/* ================= CLASSIFICAÇÃO DE MONITORAMENTO =================
   Esta classificação é informativa e não substitui alertas oficiais.
==================================================================== */

function calcularNivelMonitoramento(dados) {
    if (!dados.current || !dados.hourly || !dados.daily) return;

    const atual = dados.current;
    const indice = encontrarHoraAtual(dados.hourly.time || []);
    const proximo = indice + 1;

    const chuvaAtual = Number(atual.precipitation ?? 0);
    const chuvaProximaValor = Number(
        dados.hourly.precipitation?.[proximo] ?? 0
    );
    const probabilidade = Number(
        dados.hourly.precipitation_probability?.[proximo] ?? 0
    );
    const chuvaDia = Number(dados.daily.precipitation_sum?.[0] ?? 0);

    let nivel = "baixo";
    let titulo = "BAIXO";
    let mensagem = "Condições meteorológicas dentro de parâmetros normais.";
    let icone = "🟢";

    if (
        chuvaProximaValor >= 10 ||
        chuvaDia >= 50 ||
        (probabilidade >= 90 && chuvaAtual >= 5)
    ) {
        nivel = "muito-alto";
        titulo = "MUITO ALTO";
        mensagem = "Condições de chuva que exigem atenção elevada.";
        icone = "🔴";

    } else if (
        chuvaProximaValor >= 5 ||
        chuvaDia >= 30 ||
        probabilidade >= 80 ||
        chuvaAtual >= 5
    ) {
        nivel = "alto";
        titulo = "ALTO";
        mensagem = "Condições meteorológicas indicam necessidade de atenção elevada.";
        icone = "🟠";

    } else if (
        chuvaProximaValor >= 2 ||
        chuvaDia >= 15 ||
        probabilidade >= 60 ||
        chuvaAtual >= 2
    ) {
        nivel = "medio";
        titulo = "MÉDIO";
        mensagem = "As condições recomendam atenção ao monitoramento.";
        icone = "🟡";
    }

    if (painelRisco) {
        painelRisco.classList.remove(
            "risco-baixo",
            "risco-medio",
            "risco-alto",
            "risco-muito-alto"
        );

        painelRisco.classList.add(`risco-${nivel}`);
    }

    if (statusRisco) statusRisco.textContent = titulo;
    if (textoStatus) textoStatus.textContent = mensagem;
    if (alertaIcone) alertaIcone.textContent = icone;
}

/* ================= ATUALIZAR HORÁRIO ================= */

function atualizarHoraAlerta() {
    if (!horaAlerta) return;

    horaAlerta.textContent = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

/* ================= ENCONTRAR HORA MAIS PRÓXIMA ================= */

function encontrarHoraAtual(horarios) {
    if (!Array.isArray(horarios) || horarios.length === 0) return 0;

    const agora = Date.now();
    let menorDiferenca = Infinity;
    let indiceMaisProximo = 0;

    horarios.forEach((horario, indice) => {
        const data = new Date(horario).getTime();
        const diferenca = Math.abs(data - agora);

        if (diferenca < menorDiferenca) {
            menorDiferenca = diferenca;
            indiceMaisProximo = indice;
        }
    });

    return indiceMaisProximo;
}

/* ================= ÍCONES DO TEMPO ================= */

function obterIconeTempo(codigo) {
    if (codigo === 0) return "☀️";
    if (codigo === 1 || codigo === 2) return "🌤️";
    if (codigo === 3) return "☁️";
    if (codigo >= 45 && codigo <= 48) return "🌫️";
    if (codigo >= 51 && codigo <= 67) return "🌧️";
    if (codigo >= 71 && codigo <= 77) return "❄️";
    if (codigo >= 80 && codigo <= 82) return "🌦️";
    if (codigo >= 95 && codigo <= 99) return "⛈️";

    return "🌤️";
}

/* ================= DIREÇÃO DO VENTO ================= */

function converterDirecaoVento(graus) {
    if (graus === null || graus === undefined || Number.isNaN(Number(graus))) {
        return "--";
    }

    const direcoes = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
    const indice = Math.round(Number(graus) / 45) % 8;

    return direcoes[indice];
}

/* ================= FORMATAÇÃO DE NÚMEROS ================= */

function formatar(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "--";
    }

    const numero = Number(valor);
    if (Number.isNaN(numero)) return "--";

    return numero.toFixed(1).replace(".", ",");
}

function formatarInteiro(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "--";
    }

    const numero = Number(valor);
    if (Number.isNaN(numero)) return "--";

    return String(Math.round(numero));
}

/* ================= CAPITALIZAR TEXTO ================= */

function capitalizar(texto) {
    if (!texto) return "";

    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/* ================= ERRO DA API ================= */

function mostrarErro() {
    if (temperatura) temperatura.textContent = "-- °C";
    if (chuva) chuva.textContent = "-- mm";
    if (chuvaProxima) chuvaProxima.textContent = "Dados indisponíveis";
    if (chuvaProximaVolume) chuvaProximaVolume.textContent = "-- mm";
    if (chuvaProbabilidade) chuvaProbabilidade.textContent = "-- % de probabilidade";
    if (vento) vento.textContent = "--";
    if (umidade) umidade.textContent = "-- %";
    if (pressao) pressao.textContent = "-- hPa";

    if (statusRisco) statusRisco.textContent = "MONITORAMENTO";

    if (textoStatus) {
        textoStatus.textContent =
            "Não foi possível atualizar os dados meteorológicos no momento.";
    }

    if (alertaIcone) alertaIcone.textContent = "⚠️";
}

/* ================= INICIALIZAÇÃO DO SISTEMA ================= */

document.addEventListener("DOMContentLoaded", () => {
    buscarDadosMeteorologicos();
});

/* Atualização automática a cada dez minutos */
setInterval(buscarDadosMeteorologicos, 10 * 60 * 1000);

/* Relatos são controlados exclusivamente por relatos.js. */
