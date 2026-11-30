import { Atleta } from "./js.model/Atleta.js";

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

    set distanciaKm(distancia) {
        if (Number.isFinite(distancia) && distancia > 0) this.#distanciaKm = distancia;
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

    set valorInscricao(valor) {
        if (Number.isFinite(valor) && valor >= 0) this.#valorInscricao = valor;
    }

    get situacao() {
        return this.#situacao;
    }

    set situacao(situacao) {
        if (["ABERTA", "ADIADA", "CANCELADA", "CONCLUIDA"].includes(situacao)) this.#situacao = situacao;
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

    procurarAtleta(cpfAtleta) {
        const indice = typeof cpfAtleta === "string" ? this.#procurarIndiceAtleta(cpfAtleta) : -1;
        return this.#lstAtletas[indice];
    }

    #procurarIndiceAtleta(atletaPesquisado) {
        let indice = -1;
        for (let i = 0; i < this.#lstAtletas.length; i++) {
            const atleta = this.#lstAtletas[i];
            if (atletaPesquisado instanceof Atleta && atleta === atletaPesquisado) {
                indice = i;
                break;
            } else if (typeof atletaPesquisado === "string" && atleta.cpf == atletaPesquisado) {
                indice = i;
                break;
            }
        }
        return indice;
    }

    incluirAtleta(novoAtleta) {
        let incluido = false;
        if (novoAtleta instanceof Atleta && this.#procurarIndiceAtleta(novoAtleta) === -1 && this.temVagaDisponivel()) {
            this.#lstAtletas.push(novoAtleta);
            incluido = true;
        }
        return incluido;
    }

    excluirAtleta(atleta) {
        let excluido = false;
        if (atleta instanceof Atleta) {
            const indice = this.#procurarIndiceAtleta(atleta);
            if (indice !== -1) {
                this.#lstAtletas.splice(indice, 1);
                excluido = true;
            }
        }
        return excluido;
    }

    stringify() {
        //guarda apenas o CPF dos atletas; a associação é refeita ao carregar
        const cpfs = [];
        for (const atleta of this.#lstAtletas) {
            cpfs.push(atleta.cpf);
        }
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
            lstAtletas: cpfs
        });
    }
}
