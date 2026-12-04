import { Controller } from "../controller/Controller.js";
import { iniciarAtletas } from "./atletas.js";
import { iniciarCompeticoes, iniciarDetalhes, linkDetalhes, listarProvas, prepararFormularioCompeticao } from "./competicoes.js";
import { adicionarOpcoes, avisar, buscar, dataISO, elemento, ficha, nomeModalidade, tabela } from "./interface.js";

// Monta um cartão com um indicador numérico do painel inicial.
function indicador(titulo, valor, icone) {
    // Cria o cartão e a área superior onde ficam o título e o ícone.
    const cartao = elemento("article", undefined, "indicador");
    const topo = elemento("div", undefined, "indicador-topo");
    // Aplica as classes de estilo e adiciona o desenho do ícone.
    const simbolo = elemento("span", undefined, "caixa-icone " + icone);
    simbolo.append(elemento("span", undefined, "icone icone-" + icone));
    topo.append(elemento("span", titulo), simbolo);
    // Exibe o valor com pelo menos dois dígitos e devolve o cartão pronto.
    cartao.append(topo, elemento("strong", String(valor).padStart(2, "0")));
    return cartao;
}

// Conta quantos registros pertencem a cada modalidade reconhecida.
function agrupar(registros, modalidade) {
    const totais = { "MARATONA": 0, "TRAIL RUNNING": 0 };
    for (const registro of registros) {
        // A função recebida informa a modalidade de cada registro.
        const tipo = modalidade(registro);
        if (Object.hasOwn(totais, tipo)) totais[tipo]++;
    }
    return totais;
}

// Cria um painel com gráfico de rosca e legenda para comparar modalidades.
function distribuicao(titulo, descricao, unidade, totais) {
    const bloco = elemento("article", undefined, "painel distribuicao");
    // Soma as quantidades e define a proporção visual da maratona no gráfico.
    const total = totais.MARATONA + totais["TRAIL RUNNING"];
    const rosca = elemento("div", undefined, "rosca");
    if (total > 0) {
        rosca.style.setProperty("--parte-maratona", (totais.MARATONA / total * 100) + "%");
    }

    // Mostra o total e a unidade no centro do gráfico.
    const centro = elemento("div", undefined, "centro-rosca");
    centro.append(elemento("strong", String(total)), elemento("span", unidade));
    rosca.append(centro);

    // Prepara a legenda com quantidade e percentual de cada modalidade.
    const lista = elemento("ul", undefined, "legenda-distribuicao");
    const percentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }); // Intl.NumberFormat formata números conforme o idioma escolhido.
    for (const modalidade of ["MARATONA", "TRAIL RUNNING"]) {
        const quantidade = totais[modalidade];
        const linha = elemento("li", undefined, modalidade === "MARATONA" ? "maratona" : "trail");
        const proporcao = total > 0 ? quantidade / total : 0;
        linha.append(elemento("span", nomeModalidade(modalidade)),
            elemento("strong", String(quantidade)), elemento("small", percentual.format(proporcao)));
        lista.append(linha);
    }

    // Agrupa o gráfico e a legenda e adiciona o título e a descrição do painel.
    const corpo = elemento("div", undefined, "corpo-distribuicao");
    corpo.append(rosca, lista);
    bloco.append(elemento("h2", titulo), elemento("p", descricao), corpo);
    return bloco;
}

// Inicializa o painel principal e atualiza seus indicadores e próximas provas.
function iniciarPainel(controller) {
    function atualizar() {
        // Lê os dados atuais do controlador e prepara os totais do painel.
        const atletas = controller.listarAtletas();
        const provas = controller.listarCompeticoes();
        const proximas = [];
        let abertas = 0;
        let participacoes = 0;
        const agora = Date.now();
        for (const prova of provas) {
            // Conta provas abertas e inscrições; guarda as futuras abertas ou adiadas.
            if (prova.situacao === "ABERTA") abertas++;
            participacoes += prova.quantidadeAtletas;
            const [data, hora = "00:00"] = prova.dataHora.split(" ");
            const instante = new Date(dataISO(data) + "T" + hora).getTime();
            if (instante >= agora && ["ABERTA", "ADIADA"].includes(prova.situacao)) {
                proximas.push({ prova, instante });
            }
        }
        // Ordena as provas por horário e limita a agenda às cinco mais próximas.
        proximas.sort((a, b) => a.instante - b.instante); // Compara duas provas pelo horário e coloca as mais próximas primeiro.
        const agenda = [];
        for (const item of proximas.slice(0, 5)) agenda.push(item.prova);
        // Atualiza os cartões de resumo, a agenda e os gráficos de distribuição.
        // replaceChildren() esvazia o corpo da tabela antes de inserir as linhas atualizadas.
        buscar("#resumo").replaceChildren(indicador("Competições ativas", abertas, "trofeu"),
            indicador("Atletas cadastrados", atletas.length, "atletas"),
            indicador("Participações registradas", participacoes, "check"));
        buscar("#quantidade-proximas").textContent = agenda.length;
        listarProvas(buscar("#proximas"), agenda);
        buscar("#distribuicoes").replaceChildren(
            distribuicao("Distribuição por modalidade", "Competições cadastradas", "provas",
                agrupar(provas, prova => prova.tipo)),
            distribuicao("Distribuição de atletas por modalidade", "Atletas cadastrados", "atletas",
                agrupar(atletas, atleta => atleta.modalidade))
        );
    }
    // Reage aos formulários de competição e faz a primeira atualização do painel.
    prepararFormularioCompeticao(controller, atualizar);
    atualizar();
}

// Configura o seletor e apresenta o relatório geral ou os dados de uma prova.
function iniciarRelatorios(controller) {
    const seletor = buscar("#competicao-relatorio");
    const conteudo = buscar("#conteudo-relatorio");
    // Preenche as opções do seletor com as competições cadastradas.
    adicionarOpcoes(seletor, controller.listarCompeticoes(), "prova:");

    function atualizar() {
        // Limpa a exibição anterior antes de montar o relatório selecionado.
        conteudo.replaceChildren();
        if (seletor.value === "geral") {
            // Monta uma linha por competição e soma todas as inscrições.
            const linhas = [];
            let totalInscritos = 0;
            for (const prova of controller.listarCompeticoes()) {
                linhas.push([linkDetalhes(prova), prova.quantidadeAtletas]);
                totalInscritos += prova.quantidadeAtletas;
            }
            const lista = elemento("div", undefined, "painel");
            // Exibe a tabela e os totais do relatório geral.
            tabela(lista, ["Competição", "Atletas inscritos"], linhas);
            const totais = elemento("div", undefined, "fim-painel");
            totais.append(elemento("strong", "Total de competições: " + linhas.length),
                elemento("strong", "Total de inscrições: " + totalInscritos));
            lista.append(totais);
            conteudo.append(lista);
        } else if (seletor.value.startsWith("prova:")) {
            // Localiza a competição escolhida e apresenta seus dados em formato de ficha.
            const prova = controller.consultarCompeticao(seletor.value.slice(6));
            const dados = elemento("dl", undefined, "ficha-relatorio");
            ficha(dados, [
                ["Nome", prova.nome],
                ["Tipo", nomeModalidade(prova.tipo)],
                ["Data", prova.dataHora.split(" ")[0]],
                ["Distância", prova.distanciaKm.toLocaleString("pt-BR") + " km"],
                ["Atletas inscritos", String(prova.quantidadeAtletas)],
                ["Local", prova.local]
            ]);
            const bloco = elemento("section", undefined, "bloco");
            bloco.append(dados);
            conteudo.append(bloco);
        } else {
            // Orienta o usuário quando ainda não escolheu um relatório válido.
            conteudo.append(elemento("p", "Selecione uma competição ou o relatório geral.", "relatorio-vazio"));
        }
    }

    // Atualiza o relatório sempre que o usuário muda a seleção.
    seletor.addEventListener("change", atualizar);
    atualizar();
}

// Mostra a data atual no formato longo usado no Brasil.
buscar("#data-atual").textContent = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date());

// Configura os botões que fecham suas respectivas janelas de diálogo.
for (const botao of document.querySelectorAll("[data-fechar]")) {
    botao.addEventListener("click", () => botao.closest("dialog").close());
}

async function iniciarPagina() {
    const controller = new Controller();
    try {
        await controller.iniciar();
    } catch (erro) {
        avisar("Não foi possível carregar os dados do sistema.", true);
        console.error(erro);
        return;
    }

    switch (document.body.dataset.pagina) {
        case "inicio":
            iniciarPainel(controller);
            break;
        case "atletas":
            iniciarAtletas(controller);
            break;
        case "competicoes":
            iniciarCompeticoes(controller);
            break;
        case "detalhes":
            iniciarDetalhes(controller);
            break;
        case "relatorios":
            iniciarRelatorios(controller);
            break;
        default:
            avisar("Página desconhecida.", true);
    }
}

iniciarPagina();
