import { Atleta } from "./Atleta.js";

// Representa uma competição e controla seus dados e atletas inscritos.
export class Competicao {
    // Campos privados: são acessados externamente por meio dos getters e setters.
    #nome;
    #dataHora;
    #local;
    #distanciaKm;
    #percurso;
    #limiteParticipantes;
    #valorInscricao;
    #situacao;
    #lstAtletas;

    // Inicializa os dados da competição e cria sua lista de atletas vazia.
    constructor(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao = "ABERTA") {
        this.#lstAtletas = [];
        this.nome = nome;
        this.dataHora = dataHora;
        this.local = local;
        this.distanciaKm = distanciaKm;
        this.percurso = percurso;
        this.limiteParticipantes = limiteParticipantes;
        this.valorInscricao = valorInscricao;
        this.situacao = situacao;

        if (this.#nome === undefined || this.#dataHora === undefined || this.#local === undefined ||
            this.#distanciaKm === undefined || this.#percurso === undefined ||
            this.#limiteParticipantes === undefined || this.#valorInscricao === undefined ||
            this.#situacao === undefined) {
            throw new RangeError("Dados da competição inválidos.");
        }
    }

    // Retorna o nome da competição.
    get nome() {
        return this.#nome;
    }

    // Atualiza o nome em maiúsculas se o valor não for nulo nem vazio.
    set nome(_nome) {
        if (typeof _nome === "string" && _nome.trim())
            this.#nome = _nome.toUpperCase();
    }

    // Retorna a data e hora da competição.
    get dataHora() {
        return this.#dataHora;
    }

    // Atualiza a data e hora quando o texto tem 16 caracteres.
    set dataHora(_dataHora) {
        if (typeof _dataHora === "string" && _dataHora.length === 16) //formato DD/MM/AAAA HH:MM
            this.#dataHora = _dataHora;
    }

    // Retorna o local da competição.
    get local() {
        return this.#local;
    }

    // Atualiza o local se o valor não for nulo nem vazio.
    set local(_local) {
        if (typeof _local === "string" && _local.trim())
            this.#local = _local.toUpperCase();
    }

    // Retorna a distância em quilômetros.
    get distanciaKm() {
        return this.#distanciaKm;
    }

    // Aceita apenas uma distância numérica, finita e maior que zero.
    set distanciaKm(distancia) {
        if (Number.isFinite(distancia) && distancia > 0) this.#distanciaKm = distancia;
    }

    // Retorna a descrição do percurso.
    get percurso() {
        return this.#percurso;
    }

    // Atualiza o percurso se o valor não for nulo nem vazio.
    set percurso(_percurso) {
        if (typeof _percurso === "string" && _percurso.trim())
            this.#percurso = _percurso;
    }

    // Retorna o limite máximo de participantes.
    get limiteParticipantes() {
        return this.#limiteParticipantes;
    }

    // Atualiza o limite somente se for inteiro positivo e comportar os inscritos atuais.
    set limiteParticipantes(_limite) {// _limite recebe o novo limite de participantes. O _ só faz parte do nome.
        //o novo limite não pode ser menor que a quantidade de atletas já inscritos
        if (Number.isInteger(_limite) && _limite > 0 && _limite >= this.quantidadeAtletas)
            this.#limiteParticipantes = _limite;
    }

    // Retorna o valor da inscrição.
    get valorInscricao() {
        return this.#valorInscricao;
    }

    // Aceita somente valores numéricos finitos e não negativos.
    set valorInscricao(valor) {
        if (Number.isFinite(valor) && valor >= 0) this.#valorInscricao = valor;
    }

    // Retorna a situação atual da competição.
    get situacao() {
        return this.#situacao;
    }

    // Atualiza a situação somente para um dos estados permitidos.
    set situacao(situacao) {
        if (["ABERTA", "ADIADA", "CANCELADA", "CONCLUIDA"].includes(situacao)) this.#situacao = situacao;
    }

    // Retorna o total de atletas inscritos.
    get quantidadeAtletas() {
        return this.#lstAtletas.length;
    }

    // Devolve uma cópia da lista para evitar alterações diretas na lista interna.
    get lstAtletas() {
        //retorna uma cópia da lista de atletas da competição
        return this.#lstAtletas.slice();
    }

    // Pode ser sobrescrito por subclasses para indicar a modalidade da competição.
    obterModalidade() {
        //método sobrescrito pelas subclasses
        return "NÃO DEFINIDA";
    }

    // Verifica se o número de inscritos ainda está abaixo do limite.
    temVagaDisponivel() {
        return this.#lstAtletas.length < this.#limiteParticipantes;
    }

    // Procura pelo CPF e retorna o atleta encontrado, ou undefined se não houver.
    procurarAtleta(cpfAtleta) {
        const indice = typeof cpfAtleta === "string" ? this.#procurarIndiceAtleta(cpfAtleta) : -1;
        return this.#lstAtletas[indice];
    }

    // Retorna a posição do atleta na lista, buscando pelo objeto ou pelo CPF.
    // Retorna -1 quando não encontra o atleta.
    #procurarIndiceAtleta(atletaPesquisado) {
        let indice = -1;
        for (let i = 0; i < this.#lstAtletas.length && indice === -1; i++) {
            const atleta = this.#lstAtletas[i];
            // Compara referências para objetos Atleta e CPFs para pesquisas em texto.
            if (atletaPesquisado instanceof Atleta && atleta === atletaPesquisado) {
                indice = i;
            } else if (typeof atletaPesquisado === "string" && atleta.cpf == atletaPesquisado) {
                indice = i;
            }
        }
        return indice;
    }

    // Inscreve o atleta se for válido, não estiver repetido e ainda houver vaga.
    incluirAtleta(novoAtleta) {
        let incluido = false;
        if (novoAtleta instanceof Atleta && this.#procurarIndiceAtleta(novoAtleta) === -1 && this.temVagaDisponivel()) {
            this.#lstAtletas.push(novoAtleta);
            incluido = true;
        }
        return incluido;
    }

    // Remove o atleta da competição se ele estiver inscrito.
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

    // Converte os dados da competição em JSON. Guarda os CPFs dos atletas para que
    // as referências aos objetos Atleta possam ser reconstruídas ao carregar os dados.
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
