import { Atleta } from "../js.model/Atleta.js";
import { adicionarOpcoes, avisar, botao, buscar, dataBR, dataISO, elemento, erroCampo, ficha, nomeModalidade } from "./interface.js";

export function iniciarAtletas(controller) {
    const formulario = buscar("#form-atleta");
    const campos = formulario.elements;
    const dialogo = buscar("#dialog-atleta");
    const consulta = buscar("#dialog-consulta");
    const pesquisa = buscar("#busca-atleta");
    const modalidade = buscar("#modalidade-atleta");
    const competicao = buscar("#competicao-atleta");
    const corpo = buscar("#lista-atletas");
    let atletaEmEdicao = null;

    adicionarOpcoes(competicao, controller.competicoes);

    function abrir(atleta = null) {
        atletaEmEdicao = atleta;
        formulario.reset();
        campos.cpf.readOnly = Boolean(atleta);
        buscar("#titulo-form-atleta").textContent = atleta ? "Editar atleta" : "Novo atleta";

        if (atleta) {
            for (const campo of ["nome", "cpf", "tipoSanguineo", "contato", "contatoEmergencia", "comorbidades"]) {
                campos[campo].value = atleta[campo];
            }
            campos.dataNascimento.value = dataISO(atleta.dataNasc);
            campos.modalidade.value = atleta.modalidade === "TRAIL RUNNING" ? "Trail running" : "Maratona";
        }

        dialogo.showModal();
    }

    function listar() {
        corpo.replaceChildren();
        const termo = pesquisa.value.trim().toUpperCase();
        const prova = controller.buscarCompeticao(competicao.value);
        for (const atleta of controller.atletas) {
            const cpf = atleta.cpf.replace(/\D/g, "");
            const correspondeBusca = !termo || atleta.nome.includes(termo) || atleta.cpf.includes(termo) || cpf.includes(termo);
            const correspondeModalidade = !modalidade.value || atleta.modalidade === modalidade.value.toUpperCase();
            const correspondeProva = !prova || prova.procurarAtleta(atleta.cpf);

            if (correspondeBusca && correspondeModalidade && correspondeProva) {
                const linha = corpo.insertRow();
                linha.insertCell().append(elemento("strong", atleta.nome), elemento("small", atleta.cpf));
                for (const valor of [atleta.dataNasc, nomeModalidade(atleta.modalidade), atleta.tipoSanguineo, atleta.contato]) {
                    linha.insertCell().textContent = valor;
                }
                const acoes = elemento("div", undefined, "acoes");
                acoes.append(botao("Consultar", () => {
                    ficha(buscar("#consulta"), [
                        ["Nome", atleta.nome], ["CPF", atleta.cpf], ["Nascimento", atleta.dataNasc],
                        ["Modalidade", nomeModalidade(atleta.modalidade)], ["Tipo sanguíneo", atleta.tipoSanguineo],
                        ["Contato", atleta.contato], ["Emergência", atleta.contatoEmergencia],
                        ["Comorbidades", atleta.comorbidades]
                    ]);
                    consulta.showModal();
                }), botao("Editar", () => abrir(atleta)), botao("Excluir", () => {
                    if (window.confirm("Excluir " + atleta.nome + " e remover sua participação nas competições?")) {
                        controller.excluirAtleta(atleta.cpf);
                        avisar("Atleta excluído.");
                        listar();
                    }
                }));
                linha.insertCell().append(acoes);
            }
        }
        if (!corpo.rows.length) {
            const celula = corpo.insertRow().insertCell();
            celula.colSpan = 6;
            celula.className = "vazio";
            celula.textContent = "Nenhum atleta encontrado.";
        }
    }

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const nome = campos.nome.value.trim();
        const comorbidades = campos.comorbidades.value.trim();
        const contato = campos.contato.value.trim();
        if (!nome) {
            erroCampo(campos.nome, "Preencha o nome.");
        } else if (!comorbidades) {
            erroCampo(campos.comorbidades, "Informe se possui comorbidades.");
        } else if (!contato) {
            erroCampo(campos.contato, "Preencha o contato.");
        } else {
            const dataNasc = dataBR(campos.dataNascimento.value);
            const modalidade = campos.modalidade.value.toUpperCase();
            const tipoSanguineo = campos.tipoSanguineo.value;
            const contatoEmergencia = campos.contatoEmergencia.value.trim();

            let concluiu = false;
            if (atletaEmEdicao) {
                const mudou = controller.editarAtleta(atletaEmEdicao.cpf, {
                    nome, dataNasc, modalidade, comorbidades, tipoSanguineo, contato, contatoEmergencia
                });
                avisar(mudou ? "Atleta atualizado." : "");
                concluiu = true;
            } else {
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
                    const atleta = new Atleta(cpf, nome, dataNasc, modalidade, comorbidades,
                        tipoSanguineo, contato, contatoEmergencia);
                    concluiu = controller.cadastrarAtleta(atleta);
                    if (concluiu) avisar("Atleta cadastrado.");
                }
            }

            if (concluiu) {
                dialogo.close();
                listar();
            }
        }
    });

    const novo = buscar('[data-acao="novoAtleta"]');
    novo.addEventListener("click", () => abrir());
    novo.disabled = false;
    pesquisa.addEventListener("input", listar);
    modalidade.addEventListener("change", listar);
    competicao.addEventListener("change", listar);
    listar();
}
