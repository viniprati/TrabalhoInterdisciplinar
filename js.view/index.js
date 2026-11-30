import { Controller } from "../controller/Controller.js";
import { iniciarAtletas } from "./atletas.js";
import { iniciarCompeticoes, iniciarDetalhes, linkDetalhes, listarProvas, prepararFormularioCompeticao } from "./competicoes.js";
import { adicionarOpcoes, avisar, buscar, dataISO, elemento, ficha, nomeModalidade, tabela } from "./interface.js";

function indicador(titulo, valor, icone) {
    const cartao = elemento("article", undefined, "indicador");
    const topo = elemento("div", undefined, "indicador-topo");
    const simbolo = elemento("span", undefined, "caixa-icone " + icone);
    simbolo.append(elemento("span", undefined, "icone icone-" + icone));
    topo.append(elemento("span", titulo), simbolo);
    cartao.append(topo, elemento("strong", String(valor).padStart(2, "0")));
    return cartao;
}

function agrupar(registros, modalidade) {
    const totais = { "MARATONA": 0, "TRAIL RUNNING": 0 };
    for (const registro of registros) {
        const tipo = modalidade(registro);
        if (Object.hasOwn(totais, tipo)) totais[tipo]++;
    }
    return totais;
}

function distribuicao(titulo, descricao, unidade, totais) {
    const bloco = elemento("article", undefined, "painel distribuicao");
    const total = totais.MARATONA + totais["TRAIL RUNNING"];
    const rosca = elemento("div", undefined, "rosca");
    if (total > 0) {
        rosca.style.setProperty("--parte-maratona", (totais.MARATONA / total * 100) + "%");
    }

    const centro = elemento("div", undefined, "centro-rosca");
    centro.append(elemento("strong", String(total)), elemento("span", unidade));
    rosca.append(centro);

    const lista = elemento("ul", undefined, "legenda-distribuicao");
    const percentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });
    for (const modalidade of ["MARATONA", "TRAIL RUNNING"]) {
        const quantidade = totais[modalidade];
        const linha = elemento("li", undefined, modalidade === "MARATONA" ? "maratona" : "trail");
        const proporcao = total > 0 ? quantidade / total : 0;
        linha.append(elemento("span", nomeModalidade(modalidade)),
            elemento("strong", String(quantidade)), elemento("small", percentual.format(proporcao)));
        lista.append(linha);
    }

    const corpo = elemento("div", undefined, "corpo-distribuicao");
    corpo.append(rosca, lista);
    bloco.append(elemento("h2", titulo), elemento("p", descricao), corpo);
    return bloco;
}

function iniciarPainel(controller) {
    function atualizar() {
        const atletas = controller.atletas;
        const provas = controller.competicoes;
        const proximas = [];
        let abertas = 0;
        let participacoes = 0;
        const agora = Date.now();
        for (const prova of provas) {
            if (prova.situacao === "ABERTA") abertas++;
            participacoes += prova.quantidadeAtletas;
            const [data, hora = "00:00"] = prova.dataHora.split(" ");
            const instante = new Date(dataISO(data) + "T" + hora).getTime();
            if (instante >= agora && ["ABERTA", "ADIADA"].includes(prova.situacao)) {
                proximas.push({ prova, instante });
            }
        }
        proximas.sort((a, b) => a.instante - b.instante);
        const agenda = [];
        for (const item of proximas.slice(0, 5)) agenda.push(item.prova);
        buscar("#resumo").replaceChildren(indicador("Competições ativas", abertas, "trofeu"),
            indicador("Atletas cadastrados", atletas.length, "atletas"),
            indicador("Participações registradas", participacoes, "check"));
        buscar("#quantidade-proximas").textContent = agenda.length;
        listarProvas(buscar("#proximas"), agenda);
        buscar("#distribuicoes").replaceChildren(
            distribuicao("Distribuição por modalidade", "Competições cadastradas", "provas",
                agrupar(provas, prova => prova.obterModalidade())),
            distribuicao("Distribuição de atletas por modalidade", "Atletas cadastrados", "atletas",
                agrupar(atletas, atleta => atleta.modalidade))
        );
    }
    prepararFormularioCompeticao(controller, atualizar);
    atualizar();
}

function iniciarRelatorios(controller) {
    const seletor = buscar("#competicao-relatorio");
    const conteudo = buscar("#conteudo-relatorio");
    adicionarOpcoes(seletor, controller.competicoes, "prova:");

    function atualizar() {
        conteudo.replaceChildren();
        if (seletor.value === "geral") {
            const linhas = [];
            let totalInscritos = 0;
            for (const prova of controller.competicoes) {
                linhas.push([linkDetalhes(prova), prova.quantidadeAtletas]);
                totalInscritos += prova.quantidadeAtletas;
            }
            const lista = elemento("div", undefined, "painel");
            tabela(lista, ["Competição", "Atletas inscritos"], linhas);
            const totais = elemento("div", undefined, "fim-painel");
            totais.append(elemento("strong", "Total de competições: " + linhas.length),
                elemento("strong", "Total de inscrições: " + totalInscritos));
            lista.append(totais);
            conteudo.append(lista);
        } else if (seletor.value.startsWith("prova:")) {
            const prova = controller.buscarCompeticao(seletor.value.slice(6));
            const dados = elemento("dl", undefined, "ficha-relatorio");
            ficha(dados, [
                ["Nome", prova.nome],
                ["Tipo", nomeModalidade(prova.obterModalidade())],
                ["Data", prova.dataHora.split(" ")[0]],
                ["Distância", prova.distanciaKm.toLocaleString("pt-BR") + " km"],
                ["Atletas inscritos", String(prova.quantidadeAtletas)],
                ["Local", prova.local]
            ]);
            const bloco = elemento("section", undefined, "bloco");
            bloco.append(dados);
            conteudo.append(bloco);
        } else {
            conteudo.append(elemento("p", "Selecione uma competição ou o relatório geral.", "relatorio-vazio"));
        }
    }

    seletor.addEventListener("change", atualizar);
    atualizar();
}

buscar("#data-atual").textContent = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date());

for (const botao of document.querySelectorAll("[data-fechar]")) {
    botao.addEventListener("click", () => botao.closest("dialog").close());
}

const controller = new Controller();
try {
    controller.iniciar();
    const paginas = { inicio: iniciarPainel, atletas: iniciarAtletas, competicoes: iniciarCompeticoes,
        detalhes: iniciarDetalhes, relatorios: iniciarRelatorios };
    paginas[document.body.dataset.pagina](controller);
} catch (erro) {
    avisar("Não foi possível carregar os dados do sistema.", true);
    console.error(erro);
}
