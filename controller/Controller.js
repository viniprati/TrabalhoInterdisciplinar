import { Atleta } from "../js.model/Atleta.js";
import { Maratona } from "../js.model/Maratona.js";
import { TrailRunning } from "../js.model/TrailRunning.js";

export class Controller {
    // Armazena os atletas cadastrados no controlador.
    #atletas = [];

    // Armazena as competições cadastradas no controlador.
    #competicoes = [];

    // Inicializa o sistema ao carregar os dados salvos no navegador.
    iniciar() {
        // Recupera do armazenamento local os dados já cadastrados.
        const salvo = localStorage.getItem("corridas-dados");

        // Se houver dados salvos, reconstrói os objetos; caso contrário, inicia vazio.
        if (salvo !== null) {
            this.#montarObjetos(JSON.parse(salvo));
        } else {
            this.#montarObjetos({ atletas: [], competicoes: [] });
            this.#salvar();
        }

        // As competições de exemplo só são criadas uma vez no navegador.
        if (localStorage.getItem("corridas-exemplos-carregados") === null) {
            this.#adicionarCompeticoesDeExemplo();
        }
    }

    // Cria algumas competições de exemplo para facilitar a utilização inicial.
    #adicionarCompeticoesDeExemplo() {
        // Define o formato usado para mostrar dia, mês e ano.
        const formatador = new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        // Calcula uma data futura em relação ao dia atual e acrescenta o horário.
        function dataDaProva(dias, hora) {
            const data = new Date();
            data.setDate(data.getDate() + dias);
            return formatador.format(data) + " " + hora;
        }

        const exemplos = [
            new Maratona("Exemplo · Corrida de Camburi", dataDaProva(7, "07:00"), "Vitória - ES",
                10, "Orla de Camburi", 120, 45),
            new TrailRunning("Exemplo · Trail da Pedra Azul", dataDaProva(14, "06:30"), "Domingos Martins - ES",
                18.5, "Circuito da Pedra Azul", 60, 95, 3, false, "Mirante;Bosque", 480),
            new Maratona("Exemplo · Meia Maratona da Praia", dataDaProva(21, "06:00"), "Vila Velha - ES",
                21.1, "Orla da Praia da Costa", 250, 70),
            new TrailRunning("Exemplo · Travessia do Caparaó", dataDaProva(28, "06:00"), "Iúna - ES",
                32, "Trilhas da Serra do Caparaó", 45, 140, 5, true, "Base;Mirante;Cruzeiro", 1100, "ADIADA"),
            new Maratona("Exemplo · Maratona da Baía", dataDaProva(35, "05:30"), "Vitória - ES",
                42.2, "Circuito urbano às margens da baía", 400, 120),
            new TrailRunning("Exemplo · Circuito do Vale", dataDaProva(42, "08:00"), "Santa Teresa - ES",
                8, "Circuito de trilhas do vale", 80, 35, 2, false, "Ponte;Clareira", 180, "CANCELADA")
        ];

        // Inclui cada exemplo somente se ainda não existir uma competição com o mesmo nome.
        for (const prova of exemplos) {
            if (!this.buscarCompeticao(prova.nome)) {
                this.#competicoes.push(prova);
            }
        }

        // Salva os exemplos e registra que eles já foram carregados.
        this.#salvar();
        localStorage.setItem("corridas-exemplos-carregados", "true");
    }

    // Reconstrói os objetos de atletas e competições a partir dos dados recuperados.
    #montarObjetos(dados) {
        // Limpa os arrays atuais antes de restaurar as informações salvas.
        this.#atletas = [];
        this.#competicoes = [];

        // Percorre os dados salvos e recria cada atleta como objeto Atleta.
        for (const dadosAtleta of dados.atletas) {
            const atleta = new Atleta(
                dadosAtleta.cpf,
                dadosAtleta.nome,
                dadosAtleta.dataNasc,
                dadosAtleta.modalidade,
                dadosAtleta.comorbidades,
                dadosAtleta.tipoSanguineo,
                dadosAtleta.contato,
                dadosAtleta.contatoEmergencia
            );
            this.#atletas.push(atleta);
        }

        // Percorre os dados salvos e recria cada competição pelo seu tipo específico.
        for (const dadosCompeticao of dados.competicoes) {
            let competicao;

            // Uma Maratona recebe seus atributos próprios de construção.
            if (dadosCompeticao.tipo === "MARATONA") {
                competicao = new Maratona(
                    dadosCompeticao.nome,
                    dadosCompeticao.dataHora,
                    dadosCompeticao.local,
                    dadosCompeticao.distanciaKm,
                    dadosCompeticao.percurso,
                    dadosCompeticao.limiteParticipantes,
                    dadosCompeticao.valorInscricao,
                    dadosCompeticao.situacao
                );
            } else {
                // Os demais registros são tratados como TrailRunning.
                competicao = new TrailRunning(
                    dadosCompeticao.nome,
                    dadosCompeticao.dataHora,
                    dadosCompeticao.local,
                    dadosCompeticao.distanciaKm,
                    dadosCompeticao.percurso,
                    dadosCompeticao.limiteParticipantes,
                    dadosCompeticao.valorInscricao,
                    dadosCompeticao.intensidade,
                    dadosCompeticao.provaRegularidade,
                    dadosCompeticao.pontoDeChecagem,
                    dadosCompeticao.diferencaAltitudeM,
                    dadosCompeticao.situacao
                );
            }

            // Recupera os participantes pelo CPF e adiciona somente atletas existentes.
            for (const cpf of dadosCompeticao.lstAtletas) {
                const atleta = this.buscarAtleta(cpf);
                if (atleta) {
                    competicao.incluirAtleta(atleta);
                }
            }
            this.#competicoes.push(competicao);
        }
    }

    // Converte os objetos atuais para dados simples e os salva no localStorage.
    #salvar() {
        const dados = { atletas: [], competicoes: [] };

        // Serializa separadamente cada atleta.
        for (const atleta of this.#atletas) {
            dados.atletas.push(JSON.parse(atleta.stringify()));
        }
        // Serializa separadamente cada competição e seus participantes.
        for (const competicao of this.#competicoes) {
            dados.competicoes.push(JSON.parse(competicao.stringify()));
        }

        localStorage.setItem("corridas-dados", JSON.stringify(dados));
    }

    // Retorna uma cópia da lista de atletas para impedir alteração direta do array interno.
    get atletas() {
        return this.#atletas.slice();
    }

    // Retorna uma cópia da lista de competições para proteger o array interno.
    get competicoes() {
        return this.#competicoes.slice();
    }

    // Cadastra um atleta válido e impede CPF vazio ou já existente.
    cadastrarAtleta(atleta) {
        let cadastrado = false;
        // Confere o tipo, o CPF não vazio e a ausência de duplicidade.
        if (atleta instanceof Atleta && typeof atleta.cpf === "string" &&
            atleta.cpf.trim() && !this.buscarAtleta(atleta.cpf)) {
            this.#atletas.push(atleta);
            this.#salvar();
            cadastrado = true;
        }
        return cadastrado;
    }

    // Busca um atleta pelo CPF e retorna o objeto encontrado, ou undefined.
    buscarAtleta(cpf) {
        let encontrado;
        for (let i = 0; i < this.#atletas.length && encontrado === undefined; i++) {
            const atleta = this.#atletas[i];
            if (atleta.cpf === cpf) {
                encontrado = atleta;
            }
        }
        return encontrado;
    }

    // Edita apenas os campos informados de um atleta já cadastrado.
    editarAtleta(cpf, camposParaEditar) {
        const atleta = this.buscarAtleta(cpf);
        let mudou = false;
        if (atleta && camposParaEditar && typeof camposParaEditar === "object") {
            // Lista os campos permitidos para alteração em um atleta.
            const campos = ["nome", "dataNasc", "modalidade", "comorbidades",
                "tipoSanguineo", "contato", "contatoEmergencia"];
            mudou = this.#editarCampos(atleta, camposParaEditar, campos);
            if (mudou) {
                this.#salvar();
            }
        }
        return mudou;
    }

    // Exclui um atleta e também o remove de todas as competições.
    excluirAtleta(cpf) {
        const atleta = this.buscarAtleta(cpf);
        if (atleta) {
            for (const competicao of this.#competicoes) {
                competicao.excluirAtleta(atleta);
            }
            this.#atletas.splice(this.#atletas.indexOf(atleta), 1);
            this.#salvar();
        }
        return Boolean(atleta);
    }

    // Cadastra uma competição válida e verifica se todos os participantes existem.
    cadastrarCompeticao(competicao) {
        let cadastroValido = false;
        if ((competicao instanceof Maratona || competicao instanceof TrailRunning) &&
            competicao.nome.trim() && !this.buscarCompeticao(competicao.nome)) {
            cadastroValido = true;
            // Confere cada participante antes de concluir o cadastro.
            const participantes = competicao.lstAtletas;
            for (let i = 0; i < participantes.length && cadastroValido; i++) {
                const atleta = participantes[i];
                if (this.buscarAtleta(atleta.cpf) !== atleta) {
                    cadastroValido = false;
                }
            }
        }
        if (cadastroValido) {
            this.#competicoes.push(competicao);
            this.#salvar();
        }
        return cadastroValido;
    }

    // Busca uma competição pelo nome, ignorando espaços externos e maiúsculas/minúsculas.
    buscarCompeticao(nome) {
        let encontrada;
        if (typeof nome === "string") {
            const nomeBuscado = nome.trim().toUpperCase();
            for (let i = 0; i < this.#competicoes.length && encontrada === undefined; i++) {
                const competicao = this.#competicoes[i];
                if (competicao.nome.trim() === nomeBuscado) {
                    encontrada = competicao;
                }
            }
        }
        return encontrada;
    }

    // Edita uma competição após validar o nome e os tipos dos novos valores.
    editarCompeticao(nome, camposParaEditar) {
        const competicao = this.buscarCompeticao(nome);
        let edicaoValida = Boolean(competicao && camposParaEditar && typeof camposParaEditar === "object");
        // Se o nome estiver sendo alterado, impede nomes vazios ou nomes já usados.
        if (edicaoValida && camposParaEditar.nome !== undefined) {
            const novoNome = camposParaEditar.nome;
            const existente = this.buscarCompeticao(novoNome);
            if (typeof novoNome !== "string" || !novoNome.trim()) {
                edicaoValida = false;
            } else if (existente && existente !== competicao) {
                edicaoValida = false;
            } else {
                // Copia os campos da edição e substitui o nome pelo novo nome
                camposParaEditar = { ...camposParaEditar, nome: novoNome.trim() };
            }
        }

        let mudou = false;
        if (edicaoValida) {
            // Separa os campos de texto dos campos numéricos e booleanos.
            const camposTexto = ["nome", "dataHora", "local", "percurso", "situacao"];
            const camposNumericos = ["limiteParticipantes", "distanciaKm", "valorInscricao"];
            let regularidadeMudou = false;
            if (competicao instanceof TrailRunning) {
                camposTexto.push("pontoDeChecagem");
                camposNumericos.push("intensidade", "diferencaAltitudeM");
                regularidadeMudou = this.#editarCampos(competicao, camposParaEditar, ["provaRegularidade"], "boolean");
            }

            const textoMudou = this.#editarCampos(competicao, camposParaEditar, camposTexto);
            const numeroMudou = this.#editarCampos(competicao, camposParaEditar, camposNumericos, "number");
            mudou = textoMudou || numeroMudou || regularidadeMudou;
            if (mudou) {
                this.#salvar();
            }
        }
        return mudou;
    }

    // Método auxiliar que altera somente campos presentes, válidos e diferentes do atual.
    #editarCampos(registro, camposParaEditar, campos, tipo = "string") {
        let mudou = false;

        for (const campo of campos) {
            const valorNovo = camposParaEditar[campo];
            const valorAtual = registro[campo];
            if (Object.hasOwn(camposParaEditar, campo) && typeof valorNovo === tipo && valorNovo !== valorAtual) {
                registro[campo] = valorNovo;
                if (registro[campo] !== valorAtual) {
                    mudou = true;
                }
            }
        }

        return mudou;
    }

    // Remove uma competição encontrada pelo nome e salva a alteração.
    excluirCompeticao(nome) {
        const competicao = this.buscarCompeticao(nome);
        if (competicao) {
            this.#competicoes.splice(this.#competicoes.indexOf(competicao), 1);
            this.#salvar();
        }
        return Boolean(competicao);
    }

    // Inscreve um atleta em uma competição aberta e compatível com sua modalidade.
    incluirParticipante(nome, cpf) {
        const competicao = this.buscarCompeticao(nome);
        const atleta = this.buscarAtleta(cpf);
        let incluido = false;
        if (competicao && atleta && competicao.situacao === "ABERTA" &&
            atleta.praticaModalidade(competicao.obterModalidade())) {
            incluido = competicao.incluirAtleta(atleta);
            if (incluido) {
                this.#salvar();
            }
        }
        return incluido;
    }

    // Remove um atleta da competição informada e salva a alteração.
    removerParticipante(nome, cpf) {
        const competicao = this.buscarCompeticao(nome);
        const atleta = this.buscarAtleta(cpf);
        let removido = false;
        if (competicao && atleta) {
            removido = competicao.excluirAtleta(atleta);
            if (removido) {
                this.#salvar();
            }
        }
        return removido;
    }
}
