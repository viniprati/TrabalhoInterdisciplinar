// Modelos usados para criar e identificar os tipos de competição disponíveis.
import { Maratona } from "../js.model/Maratona.js";
import { TrailRunning } from "../js.model/TrailRunning.js";
// Funções compartilhadas para localizar elementos, criar componentes e apresentar mensagens.
import { avisar, botao, buscar, dataBR, dataISO, elemento, erroCampo, ficha, nomeModalidade, nomeSituacao, tabela } from "./interface.js";

// Relaciona os rótulos do formulário aos códigos de situação armazenados nos modelos.
const situacoes = { Agendada: "ABERTA", Adiada: "ADIADA", Cancelada: "CANCELADA", "Concluída": "CONCLUIDA" };
// Rótulo usado no formulário para a modalidade de corrida em trilha.
const modalidadeTrail = "Trail running";

// Cria um link que abre os detalhes da competição selecionada.
export function linkDetalhes(prova) {
    const link = elemento("a", prova.nome, "nome-link");
    // Passa o nome na URL para a página de detalhes localizar a competição.
    link.href = "detalhes.html?" + new URLSearchParams({ nome: prova.nome });
    return link;
}

// Desenha uma tabela de competições; se abrirEdicao for fornecida, inclui ações administrativas.
export function listarProvas(destino, provas, abrirEdicao) {
    const linhas = [];
    // O título da coluna varia conforme a tela seja de administração ou de consulta.
    const tituloVagas = abrirEdicao ? "Inscritos / vagas" : "Vagas ocupadas";
    const titulos = ["Competição", "Modalidade", "Data", tituloVagas, "Status"];
    // Formata datas em português brasileiro para a listagem de consulta.
    const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
    if (abrirEdicao) {
        // A coluna de ações só é necessária quando a edição está disponível.
        titulos.push("Ações");
    }
    for (const prova of provas) {
        // Prepara a identificação visual da competição e verifica se é uma prova de trilha.
        const nome = elemento("div");
        const trilha = prova instanceof TrailRunning;
        const distancia = prova.distanciaKm.toLocaleString("pt-BR") + " km";
        const icone = elemento("span", undefined, "caixa-icone " + (trilha ? "montanha" : "corrida"));
        icone.setAttribute("aria-hidden", "true");
        icone.append(elemento("span", undefined, "icone " + (trilha ? "icone-montanha" : "icone-corrida")));
        const identificacao = elemento("div", undefined, "nome-prova");
        // Na administração mostra a distância; na consulta mostra o local da prova.
        nome.append(linkDetalhes(prova), elemento("small", abrirEdicao ? distancia : prova.local));
        identificacao.append(icone, nome);
        // Exibe o nome da modalidade e aplica a classe visual correspondente.
        const modalidade = elemento("span", nomeModalidade(prova.obterModalidade()), "modalidade " + (trilha ? "trail" : "maratona"));
        // Apresenta a situação por extenso e destaca as competições abertas.
        const status = elemento("span", nomeSituacao(prova.situacao), "status " + (prova.situacao === "ABERTA" ? "aberta" : "outra"));
        // Mostra o total de atletas inscritos em relação ao limite de participantes.
        const vagas = elemento("div", prova.quantidadeAtletas + " / " + prova.limiteParticipantes);
        if (prova.limiteParticipantes > 0) {
            // A barra visual representa a proporção de vagas já ocupadas.
            const barra = elemento("div", undefined, "barra");
            const preenchimento = elemento("span");
            preenchimento.style.width = (100 * prova.quantidadeAtletas / prova.limiteParticipantes) + "%";
            barra.append(preenchimento);
            vagas.append(barra);
        }
        // Mantém a data completa na edição e simplifica a apresentação na consulta.
        let dataExibida = prova.dataHora;
        if (!abrirEdicao) {
            const data = new Date(dataISO(prova.dataHora.split(" ")[0]) + "T00:00:00");
            if (!Number.isNaN(data.getTime())) {
                dataExibida = formatoData.format(data).replace(".", "");
            }
        }
        // Monta as células da linha e inclui o botão de edição quando disponível.
        const valores = [identificacao, modalidade, dataExibida, vagas, status];
        if (abrirEdicao) {
            valores.push(botao("Editar", () => abrirEdicao(prova)));
        }
        linhas.push(valores);
    }
    // Insere no elemento de destino a tabela construída.
    tabela(destino, titulos, linhas);
}

// Configura o formulário usado para cadastrar uma competição ou editar uma existente.
export function prepararFormularioCompeticao(controller, atualizar) {
    // Guarda referências aos campos e elementos do diálogo para reutilizá-los nas ações.
    const formulario = buscar("#form-competicao");
    const campos = formulario.elements;
    const dialogo = buscar("#dialog-competicao");
    const listaPontos = buscar("#lista-pontos");
    // Guarda a competição atual; null significa que o formulário está criando uma nova.
    let provaEmEdicao = null;

    // Exibe e habilita os campos exclusivos de Trail Running conforme a modalidade escolhida.
    function atualizarTrail() {
        const trail = campos.modalidade.value === modalidadeTrail;
        buscar("#campos-trail").hidden = !trail;
        for (const campo of ["intensidade", "diferencaAltitudeM", "provaRegularidade"]) {
            campos[campo].disabled = !trail;
        }
        for (const ponto of listaPontos.querySelectorAll("input")) ponto.disabled = !trail;
    }

    // Acrescenta um campo de ponto de checagem à lista editável de uma prova de trilha.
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

    // Limpa e abre o formulário; se receber uma prova, preenche seus dados para edição.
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
            // Preenche os campos comuns com os valores já salvos na competição.
            for (const campo of ["nome", "local", "percurso", "distanciaKm", "limiteParticipantes", "valorInscricao"]) {
                campos[campo].value = prova[campo];
            }
            const [data, hora = "00:00"] = prova.dataHora.split(" ");
            campos.dataHora.value = dataISO(data) + "T" + hora;
            campos.modalidade.value = prova instanceof TrailRunning ? modalidadeTrail : "Maratona";
            for (const opcao of campos.situacao.options) {
                if (situacoes[opcao.value] === prova.situacao) campos.situacao.value = opcao.value;
            }
            // Para Trail Running, também carrega os dados específicos e os pontos de checagem.
            if (prova instanceof TrailRunning) {
                campos.intensidade.value = prova.intensidade;
                campos.diferencaAltitudeM.value = prova.diferencaAltitudeM;
                campos.provaRegularidade.checked = prova.provaRegularidade;
                if (prova.pontoDeChecagem) {
                    for (const ponto of prova.pontoDeChecagem.split(";")) adicionarPonto(ponto);
                }
            }
        }
        // Atualiza a disponibilidade dos campos e mostra o diálogo modal.
        atualizarTrail();
        dialogo.showModal();
    }

    // Valida o formulário e encaminha a criação ou edição ao controller.
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const nome = campos.nome.value.trim();
        const local = campos.local.value.trim();
        const percurso = campos.percurso.value.trim();
        const existente = controller.buscarCompeticao(nome);
        // Verifica campos obrigatórios e impede que duas competições tenham o mesmo nome.
        if (!nome) {
            erroCampo(campos.nome, "Preencha o nome.");
        } else if (!local) {
            erroCampo(campos.local, "Preencha o local.");
        } else if (!percurso) {
            erroCampo(campos.percurso, "Preencha o percurso.");
        } else if (existente && existente !== provaEmEdicao) {
            erroCampo(campos.nome, "Já existe uma competição com esse nome.");
        } else {
            // Converte data, hora e valores numéricos para os formatos esperados pelo modelo.
            const [data, hora] = campos.dataHora.value.split("T");
            const dataHora = dataBR(data) + " " + hora;
            const distanciaKm = campos.distanciaKm.valueAsNumber;
            const limiteParticipantes = campos.limiteParticipantes.valueAsNumber;
            const valorInscricao = campos.valorInscricao.valueAsNumber;
            const trail = campos.modalidade.value === modalidadeTrail;
            const pontos = [];
            let pontoInvalido;
            // Lê os pontos de checagem de Trail Running e valida o separador usado para armazená-los.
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

            // Só continua se os pontos forem válidos; depois salva ou cria a competição.
            if (pontoInvalido) {
                erroCampo(pontoInvalido, "Use um campo para cada ponto, sem ponto e vírgula.");
            } else {
                const pontoDeChecagem = pontos.join(";");
                const intensidade = Number(campos.intensidade.value);
                const provaRegularidade = campos.provaRegularidade.checked;
                const diferencaAltitudeM = campos.diferencaAltitudeM.valueAsNumber;
                let prova = provaEmEdicao;
                // Edita o registro existente ou instancia o modelo adequado para um novo cadastro.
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
                // Fecha o diálogo e solicita à tela que atualize as informações exibidas.
                dialogo.close();
                atualizar(prova);
            }
        }
    });

    // Atualiza os campos específicos sempre que a modalidade selecionada mudar.
    campos.modalidade.addEventListener("change", atualizarTrail);
    buscar('[data-acao="adicionarPonto"]').addEventListener("click", () => adicionarPonto().focus());
    // Liga o botão de nova competição, quando esse botão existir na página.
    const novo = buscar('[data-acao="novaCompeticao"]');
    if (novo) {
        novo.addEventListener("click", () => abrir());
        novo.disabled = false;
    }
    // Devolve a função de abertura para que outras telas possam reutilizar o formulário.
    return abrir;
}

// Inicializa a listagem, os filtros e a busca de competições.
export function iniciarCompeticoes(controller) {
    const busca = buscar("#busca-competicao");
    const modalidade = buscar("#modalidade-competicao");
    const situacao = buscar("#situacao-competicao");
    const abrirEdicao = prepararFormularioCompeticao(controller, atualizar);
    // Filtra os dados atuais e redesenha a tabela com os resultados encontrados.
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
    // Refaz a listagem ao digitar ou alterar qualquer filtro.
    busca.addEventListener("input", atualizar);
    modalidade.addEventListener("change", atualizar);
    situacao.addEventListener("change", atualizar);
    // Mostra os resultados iniciais assim que a tela é preparada.
    atualizar();
}

// Carrega os detalhes da competição indicada na URL e configura as ações da página.
export function iniciarDetalhes(controller) {
    // Obtém o nome passado na query string e procura a competição correspondente.
    const nome = new URLSearchParams(location.search).get("nome");
    const prova = controller.buscarCompeticao(nome);
    const cabecalho = buscar("#cabecalho-detalhes");
    const destino = buscar("#dados-detalhes");
    if (!prova) {
        // Apresenta uma mensagem e oculta os dados se a competição não existir.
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

        // Reutiliza o formulário de edição e atualiza os detalhes após salvar as alterações.
        const abrirEdicao = prepararFormularioCompeticao(controller, () => {
            history.replaceState(null, "", linkDetalhes(prova).href);
            atualizar();
        });

        // Prepara o diálogo de inscrição e lista atletas aptos que ainda não estão inscritos.
        function abrirInscricao() {
            const modalidade = prova.obterModalidade();
            let mensagem = "";
            seletorAtleta.replaceChildren(new Option("Selecione um atleta", ""));

            // Verifica se a prova está aberta e ainda tem vagas antes de oferecer inscrição.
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

        // Envia a inscrição selecionada e atualiza a tela se a operação for concluída.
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

        // Reconstrói o cabeçalho, os dados da prova e a lista atual de participantes.
        function atualizar() {
            const titulo = elemento("h1", prova.nome);
            titulo.id = "titulo-detalhes";
            const acoes = elemento("div", undefined, "acoes");
            botaoInscricao = botao("Inscrever atleta", abrirInscricao);
            botaoInscricao.classList.remove("secundario");
            // Disponibiliza inscrição, edição e exclusão; a exclusão exige confirmação.
            acoes.append(botaoInscricao, botao("Editar competição", () => abrirEdicao(prova)), botao("Excluir competição", () => {
                if (window.confirm("Excluir a competição " + prova.nome + "?")) {
                    controller.excluirCompeticao(prova.nome);
                    location.href = "competicoes.html";
                }
            }));
            cabecalho.className = "topo";
            cabecalho.replaceChildren(titulo, acoes);
            // Reúne os dados gerais que serão apresentados na ficha da competição.
            const dados = [
                ["Modalidade", nomeModalidade(prova.obterModalidade())], ["Situação", nomeSituacao(prova.situacao)],
                ["Data e hora", prova.dataHora], ["Local", prova.local], ["Percurso", prova.percurso],
                ["Distância", prova.distanciaKm + " km"], ["Vagas ocupadas", prova.quantidadeAtletas + " / " + prova.limiteParticipantes],
                ["Inscrição", prova.valorInscricao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })]
            ];
            // Inclui na ficha os atributos exclusivos de Trail Running.
            if (prova instanceof TrailRunning) {
                dados.push(["Intensidade", prova.intensidade], ["Diferença de altitude", prova.diferencaAltitudeM + " m"],
                    ["Regularidade", prova.provaRegularidade ? "Sim" : "Não"], ["Pontos de checagem", prova.pontoDeChecagem]);
            }
            // Cria a ficha e a tabela dos atletas inscritos, incluindo a ação de remoção.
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
            // Substitui o conteúdo da página pelos dados atualizados da competição.
            destino.replaceChildren(definicoes, elemento("h2", "Participantes"), inscricoes);
        }
        atualizar();
    }
}
