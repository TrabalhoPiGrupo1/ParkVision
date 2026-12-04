// CONFIGURAÇÃO DO RELÓGIO SIMULADO
// 1 segundo real = 1 hora simulada
// 24 segundos reais = 1 dia simulado

const INICIO_REAL = new Date("2026-12-03T20:19:00-03:00");
const INICIO_SIMULADO = new Date("2026-12-03T00:00:00Z");

function converterDataSimulada(dataReal) {

    var segundosReal = Math.floor(
        new Date(dataReal).getTime() / 1000
    );

    var diaBase = Math.floor(
        INICIO_REAL.getTime() / 1000 / 24
    );

    var segundosSimulados = segundosReal - diaBase * 24;

    return new Date(
        INICIO_SIMULADO.getTime() +
        segundosSimulados * 3600000
    );
}

function obterDataSimulada() {
    return converterDataSimulada(new Date());
}

function formatarDataSimulada(dataReal = new Date()) {

    return converterDataSimulada(dataReal)
        .toLocaleDateString("pt-BR", {
            timeZone: "UTC"
        });
}

function formatarHoraSimulada(dataReal = new Date()) {

    var data = converterDataSimulada(dataReal);

    return data.toLocaleDateString("pt-BR", {
        timeZone: "UTC"
    }) + " - " + data.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC"
    });
}

function atualizarDatasSimuladas() {

    var data = formatarDataSimulada();

    var elementos = [
        ["dataCabecalho", data],
        ["diaOcupacao", "Dia: " + data],
        ["kpi_alertas_dia", "Dia: " + data],
        ["data_hoje", "Data: " + data,]
    ];

    for (var i = 0; i < elementos.length; i++) {

        var elemento = document.getElementById(
            elementos[i][0]
        );

        if (elemento) {
            elemento.textContent = elementos[i][1];
        }
    }
}

document.addEventListener("DOMContentLoaded", function () {

    atualizarDatasSimuladas();

    setInterval(atualizarDatasSimuladas, 1000);

});