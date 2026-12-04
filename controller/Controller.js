import { Atleta } from "../js.model/Atleta.js";
import { Maratona } from "../js.model/Maratona.js";
import { TrailRunning } from "../js.model/TrailRunning.js";

export class Controller {
    // Armazena os atletas cadastrados no controlador.
    #atletas = [];

    // Armazena as competições cadastradas no controlador.
    #competicoes = [];

    async iniciar() {
        const salvo = localStorage.getItem("corridas-dados");
        if (salvo !== null) {
            this.#montarObjetos(JSON.parse(salvo));
            return;
        }

        const resposta = await fetch(new URL("../dados/competicoesMockadas.json", import.meta.url));
        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as competições de exemplo.");
        }

        const competicoes = await resposta.json();
        const dadosSalvosDuranteACarga = localStorage.getItem("corridas-dados");
        if (dadosSalvosDuranteACarga !== null) {
            this.#montarObjetos(JSON.parse(dadosSalvosDuranteACarga));
            return;
        }

        const formatador = new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit", month: "2-digit", year: "numeric"
        });

        for (const dados of competicoes) {
            const data = new Date();
            data.setDate(data.getDate() + dados.dias);
            dados.dataHora = formatador.format(data) + " " + dados.hora;
        }
        this.#montarObjetos({ atletas: [], competicoes });
        this.#salvar();
    }

    #criarAtleta(dados) {
        return new Atleta(dados.cpf, dados.nome, dados.dataNasc, dados.modalidade,
            dados.comorbidades, dados.tipoSanguineo, dados.contato, dados.contatoEmergencia);
    }

    #criarCompeticao(dados) {
        const { tipo, nome, dataHora, local, distanciaKm, percurso, limiteParticipantes,
            valorInscricao, intensidade, provaRegularidade, pontoDeChecagem,
            diferencaAltitudeM, situacao } = dados;

        switch (tipo) {
            case "MARATONA":
                return new Maratona(nome, dataHora, local, distanciaKm, percurso,
                    limiteParticipantes, valorInscricao, situacao);
            case "TRAIL RUNNING":
                return new TrailRunning(nome, dataHora, local, distanciaKm, percurso,
                    limiteParticipantes, valorInscricao, intensidade, provaRegularidade,
                    pontoDeChecagem, diferencaAltitudeM, situacao);
            default:
                throw new RangeError("Modalidade de competição desconhecida: " + tipo);
        }
    }

    #montarObjetos(dados) {
        const atletas = dados.atletas.map(dadosAtleta => this.#criarAtleta(dadosAtleta));
        const competicoes = [];

        for (const dadosCompeticao of dados.competicoes) {
            const competicao = this.#criarCompeticao(dadosCompeticao);
            for (const cpf of dadosCompeticao.lstAtletas) {
                const atleta = atletas.find(atleta => atleta.cpf === cpf);
                if (atleta) {
                    competicao.incluirAtleta(atleta);
                }
            }
            competicoes.push(competicao);
        }

        this.#atletas = atletas;
        this.#competicoes = competicoes;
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

    listarAtletas() {
        return this.#atletas.map(atleta => JSON.parse(atleta.stringify()));
    }

    listarCompeticoes() {
        return this.#competicoes.map(competicao => this.#dadosCompeticao(competicao));
    }

    consultarCompeticao(nome) {
        const competicao = this.#buscarCompeticao(nome);
        if (competicao) {
            return this.#dadosCompeticao(competicao);
        }
    }

    #dadosCompeticao(competicao) {
        const dados = JSON.parse(competicao.stringify());
        dados.quantidadeAtletas = competicao.quantidadeAtletas;
        dados.lstAtletas = competicao.lstAtletas.map(atleta => ({ cpf: atleta.cpf, nome: atleta.nome }));
        return dados;
    }

    existeAtleta(cpf) {
        const digitos = cpf.replace(/\D/g, "");
        return this.#atletas.some(atleta => atleta.cpf.replace(/\D/g, "") === digitos);
    }

    cadastrarAtleta(dados) {
        if (typeof dados?.cpf !== "string" || !dados.cpf.trim() || this.existeAtleta(dados.cpf)) {
            return false;
        }

        let atleta;
        try {
            atleta = this.#criarAtleta(dados);
        } catch (erro) {
            if (erro instanceof RangeError) return false;
            throw erro;
        }
        this.#atletas.push(atleta);
        this.#salvar();
        return true;
    }

    #buscarAtleta(cpf) {
        return this.#atletas.find(atleta => atleta.cpf === cpf);
    }

    editarAtleta(cpf, dados) {
        const atleta = this.#buscarAtleta(cpf);
        if (!atleta || !dados || typeof dados !== "object") return false;

        const antes = atleta.stringify();
        if (typeof dados.nome === "string") atleta.nome = dados.nome;
        if (typeof dados.dataNasc === "string") atleta.dataNasc = dados.dataNasc;
        if (typeof dados.modalidade === "string") atleta.modalidade = dados.modalidade;
        if (typeof dados.comorbidades === "string") atleta.comorbidades = dados.comorbidades;
        if (typeof dados.tipoSanguineo === "string") atleta.tipoSanguineo = dados.tipoSanguineo;
        if (typeof dados.contato === "string") atleta.contato = dados.contato;
        if (typeof dados.contatoEmergencia === "string") atleta.contatoEmergencia = dados.contatoEmergencia;

        const mudou = atleta.stringify() !== antes;
        if (mudou) this.#salvar();
        return mudou;
    }

    // Exclui um atleta e também o remove de todas as competições.
    excluirAtleta(cpf) {
        const atleta = this.#buscarAtleta(cpf);
        if (atleta) {
            for (const competicao of this.#competicoes) {
                competicao.excluirAtleta(atleta);
            }
            this.#atletas.splice(this.#atletas.indexOf(atleta), 1);
            this.#salvar();
        }
        return Boolean(atleta);
    }

    cadastrarCompeticao(dados) {
        if (typeof dados?.nome !== "string" || !dados.nome.trim() || this.#buscarCompeticao(dados.nome)) {
            return false;
        }

        let competicao;
        try {
            competicao = this.#criarCompeticao(dados);
        } catch (erro) {
            if (erro instanceof RangeError) return false;
            throw erro;
        }
        this.#competicoes.push(competicao);
        this.#salvar();
        return true;
    }

    #buscarCompeticao(nome) {
        if (typeof nome === "string") {
            const nomeBuscado = nome.trim().toUpperCase();
            return this.#competicoes.find(competicao => competicao.nome.trim() === nomeBuscado);
        }
    }

    editarCompeticao(nome, dados) {
        const competicao = this.#buscarCompeticao(nome);
        if (!competicao || !dados || typeof dados !== "object") return false;

        const antes = competicao.stringify();
        if (dados.nome !== undefined) {
            if (typeof dados.nome !== "string" || !dados.nome.trim()) return false;
            const novoNome = dados.nome.trim();
            const existente = this.#buscarCompeticao(novoNome);
            if (existente && existente !== competicao) return false;
            competicao.nome = novoNome;
        }

        if (typeof dados.dataHora === "string") competicao.dataHora = dados.dataHora;
        if (typeof dados.local === "string") competicao.local = dados.local;
        if (typeof dados.percurso === "string") competicao.percurso = dados.percurso;
        if (typeof dados.situacao === "string") competicao.situacao = dados.situacao;
        if (typeof dados.limiteParticipantes === "number") competicao.limiteParticipantes = dados.limiteParticipantes;
        if (typeof dados.distanciaKm === "number") competicao.distanciaKm = dados.distanciaKm;
        if (typeof dados.valorInscricao === "number") competicao.valorInscricao = dados.valorInscricao;

        if (competicao.obterModalidade() === "TRAIL RUNNING") {
            if (typeof dados.pontoDeChecagem === "string") competicao.pontoDeChecagem = dados.pontoDeChecagem;
            if (typeof dados.intensidade === "number") competicao.intensidade = dados.intensidade;
            if (typeof dados.diferencaAltitudeM === "number") competicao.diferencaAltitudeM = dados.diferencaAltitudeM;
            if (typeof dados.provaRegularidade === "boolean") competicao.provaRegularidade = dados.provaRegularidade;
        }

        const mudou = competicao.stringify() !== antes;
        if (mudou) this.#salvar();
        return mudou;
    }

    listarCandidatos(nome) {
        const competicao = this.#buscarCompeticao(nome);
        if (!competicao || competicao.situacao !== "ABERTA" || !competicao.temVagaDisponivel()) {
            return [];
        }

        return this.#atletas
            .filter(atleta => atleta.praticaModalidade(competicao.obterModalidade()) &&
                !competicao.procurarAtleta(atleta.cpf))
            .map(atleta => ({ cpf: atleta.cpf, nome: atleta.nome }));
    }

    // Remove uma competição encontrada pelo nome e salva a alteração.
    excluirCompeticao(nome) {
        const competicao = this.#buscarCompeticao(nome);
        if (competicao) {
            this.#competicoes.splice(this.#competicoes.indexOf(competicao), 1);
            this.#salvar();
        }
        return Boolean(competicao);
    }

    // Inscreve um atleta em uma competição aberta e compatível com sua modalidade.
    incluirParticipante(nome, cpf) {
        const competicao = this.#buscarCompeticao(nome);
        const atleta = this.#buscarAtleta(cpf);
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
        const competicao = this.#buscarCompeticao(nome);
        const atleta = this.#buscarAtleta(cpf);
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
