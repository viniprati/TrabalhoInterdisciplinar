import { Maratona } from "../js.model/Maratona.js";
import { TrailRunning } from "../js.model/TrailRunning.js";
import { avisar, botao, buscar, dataBR, dataISO, elemento, erroCampo, ficha, nomeModalidade, nomeSituacao, tabela } from "./interface.js";

const situacoes = { Agendada: "ABERTA", Adiada: "ADIADA", Cancelada: "CANCELADA", "Concluída": "CONCLUIDA" };
const modalidadeTrail = "Trail running";

export function linkDetalhes(prova) {
    const link = elemento("a", prova.nome, "nome-link");
    link.href = "detalhes.html?" + new URLSearchParams({ nome: prova.nome });
    return link;
}

export function listarProvas(destino, provas, abrirEdicao) {
    const linhas = [];
    const tituloVagas = abrirEdicao ? "Inscritos / vagas" : "Vagas ocupadas";
    const titulos = ["Competição", "Modalidade", "Data", tituloVagas, "Status"];
    const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
    if (abrirEdicao) {
        titulos.push("Ações");
    }
    for (const prova of provas) {
        const nome = elemento("div");
        const trilha = prova instanceof TrailRunning;
        const distancia = prova.distanciaKm.toLocaleString("pt-BR") + " km";
        const icone = elemento("span", undefined, "caixa-icone " + (trilha ? "montanha" : "corrida"));
        icone.setAttribute("aria-hidden", "true");
        icone.append(elemento("span", undefined, "icone " + (trilha ? "icone-montanha" : "icone-corrida")));
        const identificacao = elemento("div", undefined, "nome-prova");
        nome.append(linkDetalhes(prova), elemento("small", abrirEdicao ? distancia : prova.local));
        identificacao.append(icone, nome);
        const modalidade = elemento("span", nomeModalidade(prova.obterModalidade()), "modalidade " + (trilha ? "trail" : "maratona"));
        const status = elemento("span", nomeSituacao(prova.situacao), "status " + (prova.situacao === "ABERTA" ? "aberta" : "outra"));
        const vagas = elemento("div", prova.quantidadeAtletas + " / " + prova.limiteParticipantes);
        if (prova.limiteParticipantes > 0) {
            const barra = elemento("div", undefined, "barra");
            const preenchimento = elemento("span");
            preenchimento.style.width = (100 * prova.quantidadeAtletas / prova.limiteParticipantes) + "%";
            barra.append(preenchimento);
            vagas.append(barra);
        }
        let dataExibida = prova.dataHora;
        if (!abrirEdicao) {
            const data = new Date(dataISO(prova.dataHora.split(" ")[0]) + "T00:00:00");
            if (!Number.isNaN(data.getTime())) {
                dataExibida = formatoData.format(data).replace(".", "");
            }
        }
        const valores = [identificacao, modalidade, dataExibida, vagas, status];
        if (abrirEdicao) {
            valores.push(botao("Editar", () => abrirEdicao(prova)));
        }
        linhas.push(valores);
    }
    tabela(destino, titulos, linhas);
}

export function prepararFormularioCompeticao(controller, atualizar) {
    const formulario = buscar("#form-competicao");
    const campos = formulario.elements;
    const dialogo = buscar("#dialog-competicao");
    const listaPontos = buscar("#lista-pontos");
    let provaEmEdicao = null;

    function atualizarTrail() {
        const trail = campos.modalidade.value === modalidadeTrail;
        buscar("#campos-trail").hidden = !trail;
        for (const campo of ["intensidade", "diferencaAltitudeM", "provaRegularidade"]) {
            campos[campo].disabled = !trail;
        }
        for (const ponto of listaPontos.querySelectorAll("input")) ponto.disabled = !trail;
    }

    function adicionarPonto(texto = "") {
        const linha = elemento("div", undefined, "linha-ponto");
        const input = elemento("input");
        input.setAttribute("aria-label", "Ponto de checagem");
        input.placeholder = "Ponto de checagem";
        input.value = texto;
        linha.append(input, botao("Remover ponto", () => linha.remove()));
        listaPontos.append(linha);
        return input;
    }

    function abrir(prova = null) {
        provaEmEdicao = prova;
        formulario.reset();
        listaPontos.replaceChildren();
        buscar("#titulo-form-competicao").textContent = prova ? "Editar competição" : "Nova competição";
        buscar("#editar-situacao").hidden = !prova;
        campos.situacao.disabled = !prova;
        campos.modalidade.disabled = Boolean(prova);
        campos.limiteParticipantes.min = prova ? Math.max(1, prova.quantidadeAtletas) : 1;

        if (prova) {
            for (const campo of ["nome", "local", "percurso", "distanciaKm", "limiteParticipantes", "valorInscricao"]) {
                campos[campo].value = prova[campo];
            }
            const [data, hora = "00:00"] = prova.dataHora.split(" ");
            campos.dataHora.value = dataISO(data) + "T" + hora;
            campos.modalidade.value = prova instanceof TrailRunning ? modalidadeTrail : "Maratona";
            for (const opcao of campos.situacao.options) {
                if (situacoes[opcao.value] === prova.situacao) campos.situacao.value = opcao.value;
            }
            if (prova instanceof TrailRunning) {
                campos.intensidade.value = prova.intensidade;
                campos.diferencaAltitudeM.value = prova.diferencaAltitudeM;
                campos.provaRegularidade.checked = prova.provaRegularidade;
                if (prova.pontoDeChecagem) {
                    for (const ponto of prova.pontoDeChecagem.split(";")) adicionarPonto(ponto);
                }
            }
        }
        atualizarTrail();
        dialogo.showModal();
    }

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const nome = campos.nome.value.trim();
        const local = campos.local.value.trim();
        const percurso = campos.percurso.value.trim();
        const existente = controller.buscarCompeticao(nome);
        if (!nome) {
            erroCampo(campos.nome, "Preencha o nome.");
        } else if (!local) {
            erroCampo(campos.local, "Preencha o local.");
        } else if (!percurso) {
            erroCampo(campos.percurso, "Preencha o percurso.");
        } else if (existente && existente !== provaEmEdicao) {
            erroCampo(campos.nome, "Já existe uma competição com esse nome.");
        } else {
            const [data, hora] = campos.dataHora.value.split("T");
            const dataHora = dataBR(data) + " " + hora;
            const distanciaKm = campos.distanciaKm.valueAsNumber;
            const limiteParticipantes = campos.limiteParticipantes.valueAsNumber;
            const valorInscricao = campos.valorInscricao.valueAsNumber;
            const trail = campos.modalidade.value === modalidadeTrail;
            const pontos = [];
            let pontoInvalido;
            if (trail) {
                const camposPontos = listaPontos.querySelectorAll("input");
                for (let i = 0; i < camposPontos.length && pontoInvalido === undefined; i++) {
                    const campo = camposPontos[i];
                    const ponto = campo.value.trim();
                    if (ponto.includes(";")) {
                        pontoInvalido = campo;
                    } else if (ponto) {
                        pontos.push(ponto);
                    }
                }
            }

            if (pontoInvalido) {
                erroCampo(pontoInvalido, "Use um campo para cada ponto, sem ponto e vírgula.");
            } else {
                const pontoDeChecagem = pontos.join(";");
                const intensidade = Number(campos.intensidade.value);
                const provaRegularidade = campos.provaRegularidade.checked;
                const diferencaAltitudeM = campos.diferencaAltitudeM.valueAsNumber;
                let prova = provaEmEdicao;
                if (provaEmEdicao) {
                    const alteracoes = { nome, dataHora, local, percurso, distanciaKm, limiteParticipantes, valorInscricao,
                        situacao: situacoes[campos.situacao.value] };
                    if (trail) Object.assign(alteracoes, { pontoDeChecagem, intensidade, provaRegularidade, diferencaAltitudeM });
                    const mudou = controller.editarCompeticao(provaEmEdicao.nome, alteracoes);
                    avisar(mudou ? "Competição atualizada." : "");
                } else {
                    if (trail) {
                        prova = new TrailRunning(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes,
                            valorInscricao, intensidade, provaRegularidade, pontoDeChecagem, diferencaAltitudeM);
                    } else {
                        prova = new Maratona(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao);
                    }
                    controller.cadastrarCompeticao(prova);
                    avisar("Competição cadastrada.");
                }
                dialogo.close();
                atualizar(prova);
            }
        }
    });

    campos.modalidade.addEventListener("change", atualizarTrail);
    buscar('[data-acao="adicionarPonto"]').addEventListener("click", () => adicionarPonto().focus());
    const novo = buscar('[data-acao="novaCompeticao"]');
    if (novo) {
        novo.addEventListener("click", () => abrir());
        novo.disabled = false;
    }
    return abrir;
}

export function iniciarCompeticoes(controller) {
    const busca = buscar("#busca-competicao");
    const modalidade = buscar("#modalidade-competicao");
    const situacao = buscar("#situacao-competicao");
    const abrirEdicao = prepararFormularioCompeticao(controller, atualizar);
    function atualizar() {
        const provas = [];
        for (const prova of controller.competicoes) {
            const correspondeBusca = prova.nome.includes(busca.value.trim().toUpperCase());
            const correspondeModalidade = !modalidade.value || prova.obterModalidade() === modalidade.value.toUpperCase();
            const correspondeSituacao = !situacao.value || prova.situacao === situacoes[situacao.value];
            if (correspondeBusca && correspondeModalidade && correspondeSituacao) {
                provas.push(prova);
            }
        }
        listarProvas(buscar("#lista-competicoes"), provas, abrirEdicao);
    }
    busca.addEventListener("input", atualizar);
    modalidade.addEventListener("change", atualizar);
    situacao.addEventListener("change", atualizar);
    atualizar();
}

export function iniciarDetalhes(controller) {
    const nome = new URLSearchParams(location.search).get("nome");
    const prova = controller.buscarCompeticao(nome);
    const cabecalho = buscar("#cabecalho-detalhes");
    const destino = buscar("#dados-detalhes");
    if (!prova) {
        cabecalho.append(elemento("h1", "Competição não encontrada"));
        cabecalho.firstElementChild.id = "titulo-detalhes";
        destino.hidden = true;
    } else {
        const dialogoInscricao = buscar("#dialog-inscricao");
        const formularioInscricao = buscar("#form-inscricao");
        const seletorAtleta = formularioInscricao.elements.atleta;
        const avisoInscricao = buscar("#aviso-inscricao");
        const confirmarInscricao = buscar("#confirmar-inscricao");
        let botaoInscricao;

        const abrirEdicao = prepararFormularioCompeticao(controller, () => {
            history.replaceState(null, "", linkDetalhes(prova).href);
            atualizar();
        });

        function abrirInscricao() {
            const modalidade = prova.obterModalidade();
            let mensagem = "";
            seletorAtleta.replaceChildren(new Option("Selecione um atleta", ""));

            if (prova.situacao !== "ABERTA") {
                mensagem = "As inscrições estão fechadas para esta competição.";
            } else if (!prova.temVagaDisponivel()) {
                mensagem = "Todas as vagas desta competição estão ocupadas.";
            } else {
                for (const atleta of controller.atletas) {
                    if (atleta.praticaModalidade(modalidade) && !prova.procurarAtleta(atleta.cpf)) {
                        seletorAtleta.add(new Option(atleta.nome + " · " + atleta.cpf, atleta.cpf));
                    }
                }
                if (seletorAtleta.options.length === 1) {
                    mensagem = "Nenhum atleta de " + nomeModalidade(modalidade) + " está disponível para inscrição nesta prova.";
                }
            }

            const disponivel = !mensagem;
            avisoInscricao.textContent = mensagem;
            avisoInscricao.hidden = disponivel;
            buscar("#campo-atleta-inscricao").hidden = !disponivel;
            seletorAtleta.disabled = !disponivel;
            confirmarInscricao.hidden = !disponivel;
            confirmarInscricao.disabled = !disponivel;
            dialogoInscricao.showModal();
        }

        formularioInscricao.addEventListener("submit", evento => {
            evento.preventDefault();
            if (controller.incluirParticipante(prova.nome, seletorAtleta.value)) {
                dialogoInscricao.close();
                atualizar();
                botaoInscricao.focus();
                avisar("Atleta inscrito na competição.");
            } else {
                avisoInscricao.textContent = "A inscrição não pôde ser concluída.";
                avisoInscricao.hidden = false;
            }
        });

        function atualizar() {
            const titulo = elemento("h1", prova.nome);
            titulo.id = "titulo-detalhes";
            const acoes = elemento("div", undefined, "acoes");
            botaoInscricao = botao("Inscrever atleta", abrirInscricao);
            botaoInscricao.classList.remove("secundario");
            acoes.append(botaoInscricao, botao("Editar competição", () => abrirEdicao(prova)), botao("Excluir competição", () => {
                if (window.confirm("Excluir a competição " + prova.nome + "?")) {
                    controller.excluirCompeticao(prova.nome);
                    location.href = "competicoes.html";
                }
            }));
            cabecalho.className = "topo";
            cabecalho.replaceChildren(titulo, acoes);
            const dados = [
                ["Modalidade", nomeModalidade(prova.obterModalidade())], ["Situação", nomeSituacao(prova.situacao)],
                ["Data e hora", prova.dataHora], ["Local", prova.local], ["Percurso", prova.percurso],
                ["Distância", prova.distanciaKm + " km"], ["Vagas ocupadas", prova.quantidadeAtletas + " / " + prova.limiteParticipantes],
                ["Inscrição", prova.valorInscricao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })]
            ];
            if (prova instanceof TrailRunning) {
                dados.push(["Intensidade", prova.intensidade], ["Diferença de altitude", prova.diferencaAltitudeM + " m"],
                    ["Regularidade", prova.provaRegularidade ? "Sim" : "Não"], ["Pontos de checagem", prova.pontoDeChecagem]);
            }
            const definicoes = elemento("dl");
            ficha(definicoes, dados);
            const inscricoes = elemento("div");
            const linhas = [];
            for (const atleta of prova.lstAtletas) {
                linhas.push([atleta.nome, botao("Remover", () => {
                    if (window.confirm("Remover " + atleta.nome + " desta competição?")) {
                        controller.removerParticipante(prova.nome, atleta.cpf);
                        atualizar();
                    }
                })]);
            }
            tabela(inscricoes, ["Atleta", "Ações"], linhas);
            destino.replaceChildren(definicoes, elemento("h2", "Participantes"), inscricoes);
        }
        atualizar();
    }
}
