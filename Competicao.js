import { Atleta } from "./Atleta.js";

export class Competicao {
    #nome;
    #dataHora;
    #local;
    #distanciaKm;
    #percurso;
    #limiteParticipantes;
    #valorInscricao;
    #situacao;
    #lstAtletas;

    constructor(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao = "ABERTA") {
        this.#nome = nome.toUpperCase();
        this.#dataHora = dataHora; //formato DD/MM/AAAA HH:MM
        this.#local = local.toUpperCase();
        this.#distanciaKm = Number(distanciaKm);
        this.#percurso = percurso;
        this.#limiteParticipantes = Number(limiteParticipantes);
        this.#valorInscricao = Number(valorInscricao);
        this.#situacao = situacao; //ABERTA, ADIADA ou CANCELADA
        this.#lstAtletas = []; //associação: referências para objetos Atleta
    }

    get nome() {
        return this.#nome;
    }

    set nome(_nome) {
        if (_nome != undefined && _nome != "")
            this.#nome = _nome.toUpperCase();
    }

    get dataHora() {
        return this.#dataHora;
    }

    set dataHora(_dataHora) {
        if (_dataHora.length == 16) //formato DD/MM/AAAA HH:MM
            this.#dataHora = _dataHora;
    }

    get local() {
        return this.#local;
    }

    set local(_local) {
        if (_local != undefined && _local != "")
            this.#local = _local.toUpperCase();
    }

    get distanciaKm() {
        return this.#distanciaKm;
    }

    get percurso() {
        return this.#percurso;
    }

    set percurso(_percurso) {
        if (_percurso != undefined && _percurso != "")
            this.#percurso = _percurso;
    }

    get limiteParticipantes() {
        return this.#limiteParticipantes;
    }

    set limiteParticipantes(_limite) {
        //o novo limite não pode ser menor que a quantidade de atletas já inscritos
        if (Number.isInteger(_limite) && _limite > 0 && _limite >= this.quantidadeAtletas)
            this.#limiteParticipantes = _limite;
    }

    get valorInscricao() {
        return this.#valorInscricao;
    }

    get situacao() {
        return this.#situacao;
    }

    get quantidadeAtletas() {
        return this.#lstAtletas.length;
    }

    get lstAtletas() {
        //retorna uma cópia da lista de atletas da competição
        return this.#lstAtletas.slice();
    }

    obterModalidade() {
        //método sobrescrito pelas subclasses
        return "NÃO DEFINIDA";
    }

    temVagaDisponivel() {
        return this.#lstAtletas.length < this.#limiteParticipantes;
    }

    adiar() {
        this.#situacao = "ADIADA"; //continua cadastrada com a lista de inscritos
    }

    cancelar() {
        this.#situacao = "CANCELADA";
    }

    procurarAtleta(cpfAtleta) {
        /* O parâmetro é uma string com o CPF do atleta.
           Retorna o objeto Atleta ou undefined se não encontrado. */
        if (cpfAtleta != undefined && typeof cpfAtleta == "string") {
            return this.#lstAtletas.find((atleta) => atleta.cpf == cpfAtleta);
        }
    }

    #procurarIndiceAtleta(atletaPesquisado) {
        /* O parâmetro pode ser um objeto Atleta ou uma string com o CPF.
           Retorna o índice do atleta na lista da competição ou -1 se não encontrado. */
        if (atletaPesquisado instanceof Atleta) {
            return this.#lstAtletas.indexOf(atletaPesquisado);
        } else if (typeof atletaPesquisado == "string") {
            return this.#lstAtletas.findIndex(atleta => atleta.cpf == atletaPesquisado);
        }
        return -1;
    }

    incluirAtleta(novoAtleta) {
        if (novoAtleta != undefined && novoAtleta instanceof Atleta) {
            if (this.#procurarIndiceAtleta(novoAtleta) == -1 && this.temVagaDisponivel()) {
                this.#lstAtletas.push(novoAtleta);
                return true;
            }
        }
        return false;
    }

    excluirAtleta(atleta) {
        if (atleta != undefined && atleta instanceof Atleta) {
            let indAtleta = this.#procurarIndiceAtleta(atleta);
            if (indAtleta != -1) {
                this.#lstAtletas.splice(indAtleta, 1);
                return true;
            }
        }
        return false;
    }

    toString() {
        let strCompeticao = `Competição: ${this.#nome}\n` +
            `Modalidade: ${this.obterModalidade()}\n` +
            `Data e Hora: ${this.#dataHora}\n` +
            `Local: ${this.#local}\n` +
            `Distância: ${this.#distanciaKm} km\n` +
            `Percurso: ${this.#percurso}\n` +
            `Vagas: ${this.quantidadeAtletas}/${this.#limiteParticipantes}\n` +
            `Valor da Inscrição: R$ ${this.#valorInscricao.toFixed(2)}\n` +
            `Situação: ${this.#situacao}\n` +
            `Atletas Inscritos:`;
        this.#lstAtletas.forEach(atleta => strCompeticao += `\n - ${atleta.nome}`);
        return strCompeticao;
    }

    stringify() {
        //guarda apenas o CPF dos atletas; a associação é refeita ao carregar
        return JSON.stringify({
            tipo: this.obterModalidade(),
            nome: this.#nome,
            dataHora: this.#dataHora,
            local: this.#local,
            distanciaKm: this.#distanciaKm,
            percurso: this.#percurso,
            limiteParticipantes: this.#limiteParticipantes,
            valorInscricao: this.#valorInscricao,
            situacao: this.#situacao,
            lstAtletas: this.#lstAtletas.map(atleta => atleta.cpf)
        });
    }
}