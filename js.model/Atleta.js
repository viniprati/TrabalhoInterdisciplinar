export class Atleta {
    // Campos privados: só podem ser acessados diretamente dentro desta classe.
    #cpf;
    #nome;
    #dataNasc;
    #modalidade;
    #comorbidades;
    #tipoSanguineo;
    #contato;
    #contatoEmergencia;

    // Cria um atleta e guarda seus dados. O contato de emergência é opcional.
    constructor(cpf, nome, dataNasc, modalidade, comorbidades, tipoSanguineo, contato, contatoEmergencia = "") {
        this.#cpf = cpf;
        this.nome = nome;
        this.dataNasc = dataNasc;
        this.modalidade = modalidade;
        this.comorbidades = comorbidades;
        this.tipoSanguineo = tipoSanguineo;
        this.contato = contato;
        this.contatoEmergencia = contatoEmergencia;

        if (typeof this.#cpf !== "string" || !this.#cpf.trim() || this.#nome === undefined ||
            this.#dataNasc === undefined || this.#modalidade === undefined ||
            this.#comorbidades === undefined || this.#tipoSanguineo === undefined ||
            this.#contato === undefined || this.#contatoEmergencia === undefined) {
            throw new RangeError("Dados do atleta inválidos.");
        }
    }

    get cpf() {
        return this.#cpf;
    }

    // Retorna o nome do atleta.
    get nome() {
        return this.#nome;
    }

    // Atualiza o nome apenas se o valor não for undefined nem uma string vazia.
    set nome(_nome) {
        if (typeof _nome === "string" && _nome.trim())
            this.#nome = _nome.toUpperCase();
    }

    // Retorna a data de nascimento.
    get dataNasc() {
        return this.#dataNasc;
    }

    // Atualiza a data somente se tiver 10 caracteres, conforme o formato DD/MM/AAAA.
    set dataNasc(_dataNasc) {
        if (typeof _dataNasc === "string" && _dataNasc.length === 10)
            this.#dataNasc = _dataNasc;
    }

    // Retorna a modalidade praticada pelo atleta.
    get modalidade() {
        return this.#modalidade;
    }

    // Atualiza a modalidade se o valor não for undefined nem vazio
    set modalidade(_modalidade) {
        if (typeof _modalidade === "string" && _modalidade.trim())
            this.#modalidade = _modalidade.toUpperCase();
    }

    // Retorna as comorbidades informadas.
    get comorbidades() {
        return this.#comorbidades;
    }

    // Atualiza as comorbidades somente quando o valor não for undefined nem vazio.
    set comorbidades(_comorbidades) {
        if (typeof _comorbidades === "string" && _comorbidades.trim())
            this.#comorbidades = _comorbidades;
    }

    // Retorna o tipo sanguíneo.
    get tipoSanguineo() {
        return this.#tipoSanguineo;
    }

    // Aceita e salva apenas um dos tipos sanguíneos listados
    set tipoSanguineo(_tipoSanguineo) {
        if (typeof _tipoSanguineo === "string" && ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes(_tipoSanguineo.toUpperCase()))
            this.#tipoSanguineo = _tipoSanguineo.toUpperCase();
    }

    // Retorna o contato principal.
    get contato() {
        return this.#contato;
    }

    // Atualiza o contato se não estiver em branco e tiver no máximo 40 caracteres.
    set contato(_contato) {
        if (typeof _contato === "string" && _contato.trim() && _contato.length <= 40)
            this.#contato = _contato;
    }

    // Retorna o contato de emergência.
    get contatoEmergencia() {
        return this.#contatoEmergencia;
    }

    // Atualiza o contato de emergência se tiver no máximo 60 caracteres.
    set contatoEmergencia(_contatoEmergencia) {
        if (typeof _contatoEmergencia === "string" && _contatoEmergencia.length <= 60)
            this.#contatoEmergencia = _contatoEmergencia;
    }

    // Informa se a modalidade recebida corresponde à modalidade do atleta.
    praticaModalidade(modalidade) {
        /* Retorna true se a modalidade informada é a que o atleta pratica. */
        return this.#modalidade == modalidade.toUpperCase();
    }

    // Converte os dados do atleta em uma string no formato JSON.
    stringify() {
        return JSON.stringify({
            cpf: this.#cpf,
            nome: this.#nome,
            dataNasc: this.#dataNasc,
            modalidade: this.#modalidade,
            comorbidades: this.#comorbidades,
            tipoSanguineo: this.#tipoSanguineo,
            contato: this.#contato,
            contatoEmergencia: this.#contatoEmergencia
        });
    }
}
