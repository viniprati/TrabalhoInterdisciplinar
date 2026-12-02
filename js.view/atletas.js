import { Atleta } from "../js.model/Atleta.js";
import { adicionarOpcoes, avisar, botao, buscar, dataBR, dataISO, elemento, erroCampo, ficha, nomeModalidade } from "./interface.js";

export function iniciarAtletas(controller) {
    // Localiza os elementos da tela que serão usados para cadastrar, consultar e filtrar atletas.
    const formulario = buscar("#form-atleta");
    const campos = formulario.elements;
    const dialogo = buscar("#dialog-atleta");
    const consulta = buscar("#dialog-consulta");
    const pesquisa = buscar("#busca-atleta");
    const modalidade = buscar("#modalidade-atleta");
    const competicao = buscar("#competicao-atleta");
    const corpo = buscar("#lista-atletas");
    // Mantém a referência do atleta selecionado quando o formulário está em modo de edição.
    let atletaEmEdicao = null;

    // Adiciona ao filtro as competições disponíveis no sistema.
    adicionarOpcoes(competicao, controller.competicoes);

    // Abre o formulário vazio para cadastro ou preenchido com os dados para edição.
    function abrir(atleta = null) {
        atletaEmEdicao = atleta;
        // Limpa os campos e bloqueia o CPF, que não pode ser alterado na edição.
        formulario.reset();
        campos.cpf.readOnly = Boolean(atleta); // Ao editar um atleta, o CPF fica só para leitura.
        buscar("#titulo-form-atleta").textContent = atleta ? "Editar atleta" : "Novo atleta";

        // Se foi informado um atleta, copia seus dados para os campos do formulário.
        if (atleta) {
            for (const campo of ["nome", "cpf", "tipoSanguineo", "contato", "contatoEmergencia", "comorbidades"]) {
                campos[campo].value = atleta[campo];
            }
            // Converte a data e ajusta o texto da modalidade para o formato das opções.
            campos.dataNascimento.value = dataISO(atleta.dataNasc);
            campos.modalidade.value = atleta.modalidade === "TRAIL RUNNING" ? "Trail running" : "Maratona";
        }

        // Exibe o formulário em uma janela modal.
        dialogo.showModal();
    }

    // Reconstrói a tabela, mostrando apenas atletas que correspondem aos filtros ativos.
    function listar() {
        // Remove os resultados antigos antes de inserir os atuais.
        corpo.replaceChildren();
        const termo = pesquisa.value.trim().toUpperCase();
        const prova = controller.buscarCompeticao(competicao.value);
        // Percorre todos os atletas e verifica busca, modalidade e competição.
        for (const atleta of controller.atletas) {
            const cpf = atleta.cpf.replace(/\D/g, ""); // Remove tudo que não é dígito do CPF para comparar só os números.
            const correspondeBusca = !termo || atleta.nome.includes(termo) || atleta.cpf.includes(termo) || cpf.includes(termo);
            const correspondeModalidade = !modalidade.value || atleta.modalidade === modalidade.value.toUpperCase();
            const correspondeProva = !prova || prova.procurarAtleta(atleta.cpf);

            if (correspondeBusca && correspondeModalidade && correspondeProva) {
                // Cria uma linha com os dados resumidos do atleta.
                const linha = corpo.insertRow();
                linha.insertCell().append(elemento("strong", atleta.nome), elemento("small", atleta.cpf));
                for (const valor of [atleta.dataNasc, nomeModalidade(atleta.modalidade), atleta.tipoSanguineo, atleta.contato]) {
                    linha.insertCell().textContent = valor;
                }
                // Adiciona as ações para consultar, editar ou excluir o atleta.
                const acoes = elemento("div", undefined, "acoes");
                acoes.append(botao("Consultar", () => {
                    // Prepara e abre a ficha com todos os dados do atleta.
                    ficha(buscar("#consulta"), [
                        ["Nome", atleta.nome], ["CPF", atleta.cpf], ["Nascimento", atleta.dataNasc],
                        ["Modalidade", nomeModalidade(atleta.modalidade)], ["Tipo sanguíneo", atleta.tipoSanguineo],
                        ["Contato", atleta.contato], ["Emergência", atleta.contatoEmergencia],
                        ["Comorbidades", atleta.comorbidades]
                    ]);
                    consulta.showModal();
                    // No clique em Editar, abre o formulário com os dados do atleta desta linha.
                    // No clique em Excluir, executa o código dentro das chaves.
                }), botao("Editar", () => abrir(atleta)), botao("Excluir", () => {
                    // window.confirm() abre uma caixa de confirmaçãoe pede confirmação antes de excluir o atleta e suas participações.
                    if (window.confirm("Excluir " + atleta.nome + " e remover sua participação nas competições?")) {
                        controller.excluirAtleta(atleta.cpf);
                        avisar("Atleta excluído.");
                        listar();
                    }
                }));
                linha.insertCell().append(acoes);
            }
        }
        // Mostra uma mensagem se nenhum registro corresponder aos filtros.
        if (!corpo.rows.length) {
            const celula = corpo.insertRow().insertCell();
            celula.colSpan = 6;
            celula.className = "vazio";
            celula.textContent = "Nenhum atleta encontrado.";
        }
    }

    // Processa o envio do formulário para cadastrar um atleta ou salvar uma edição.
    formulario.addEventListener("submit", evento => {
        // Evita o recarregamento da página ao enviar o formulário.
        evento.preventDefault();
        const nome = campos.nome.value.trim();
        const comorbidades = campos.comorbidades.value.trim();
        const contato = campos.contato.value.trim();
        // Verifica os campos obrigatórios e informa ao usuário o que precisa corrigir.
        if (!nome) {
            erroCampo(campos.nome, "Preencha o nome.");
        } else if (!comorbidades) {
            erroCampo(campos.comorbidades, "Informe se possui comorbidades.");
        } else if (!contato) {
            erroCampo(campos.contato, "Preencha o contato.");
        } else {
            // Converte os valores dos campos para os formatos usados pelo modelo.
            const dataNasc = dataBR(campos.dataNascimento.value);
            const modalidade = campos.modalidade.value.toUpperCase();
            const tipoSanguineo = campos.tipoSanguineo.value;
            const contatoEmergencia = campos.contatoEmergencia.value.trim();

            let concluiu = false;
            // No modo de edição, atualiza os dados do atleta existente.
            if (atletaEmEdicao) {
                const mudou = controller.editarAtleta(atletaEmEdicao.cpf, {
                    nome, dataNasc, modalidade, comorbidades, tipoSanguineo, contato, contatoEmergencia
                });
                avisar(mudou ? "Atleta atualizado." : "");
                concluiu = true;
            } else {
                // No cadastro, procura um CPF já utilizado antes de criar o atleta.
                const cpf = campos.cpf.value;
                let cpfDuplicado = false;
                const atletas = controller.atletas;
                for (let i = 0; i < atletas.length && !cpfDuplicado; i++) {
                    const atleta = atletas[i];
                    if (atleta.cpf.replace(/\D/g, "") === cpf) {
                        cpfDuplicado = true;
                    }
                }
                if (cpfDuplicado) {
                    erroCampo(campos.cpf, "Já existe um atleta com esse CPF.");
                } else {
                    // Cria o objeto Atleta e solicita seu cadastro ao controller.
                    const atleta = new Atleta(cpf, nome, dataNasc, modalidade, comorbidades,
                        tipoSanguineo, contato, contatoEmergencia);
                    concluiu = controller.cadastrarAtleta(atleta);
                    if (concluiu) avisar("Atleta cadastrado.");
                }
            }

            // Se a operação deu certo, fecha o formulário e atualiza a tabela.
            if (concluiu) {
                dialogo.close();
                listar();
            }
        }
    });

    // Configura o botão de cadastro e atualiza a lista quando busca ou filtros mudam.
    const novo = buscar('[data-acao="novoAtleta"]');
    novo.addEventListener("click", () => abrir());
    novo.disabled = false;
    pesquisa.addEventListener("input", listar);
    modalidade.addEventListener("change", listar);
    competicao.addEventListener("change", listar);
    // Exibe os atletas assim que a tela é iniciada.
    listar();
}
