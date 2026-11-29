export class Atleta {
    #cpf;
    #nome;
    #dataNasc;
    #modalidade;
    #comorbidades;
    #tipoSanguineo;
    #contato;
    #contatoEmergencia;

    constructor(cpf, nome, dataNasc, modalidade, comorbidades, tipoSanguineo, contato, contatoEmergencia = "") {
        this.#cpf = cpf; //formato XXX.XXX.XXX-XX
        this.#nome = nome.toUpperCase();
        this.#dataNasc = dataNasc; //formato DD/MM/AAAA
        this.#modalidade = modalidade.toUpperCase(); //MARATONA ou TRAIL RUNNING
        this.#comorbidades = comorbidades;
        this.#tipoSanguineo = tipoSanguineo.toUpperCase();
        this.#contato = contato; //formato (XX)XXXXX-XXXX
        this.#contatoEmergencia = contatoEmergencia; //opcional, mesmo formato do contato
    }

    get cpf() {
        return this.#cpf;
    }

    get nome() {
        return this.#nome;
    }

    set nome(_nome) {
        if (_nome != undefined && _nome != "")
            this.#nome = _nome.toUpperCase();
    }

    get dataNasc() {
        return this.#dataNasc;
    }

    set dataNasc(_dataNasc) {
        if (_dataNasc.length == 10) //formato DD/MM/AAAA
            this.#dataNasc = _dataNasc;
    }

    get modalidade() {
        return this.#modalidade;
    }

    set modalidade(_modalidade) {
        if (_modalidade != undefined && _modalidade != "")
            this.#modalidade = _modalidade.toUpperCase();
    }

    get comorbidades() {
        return this.#comorbidades;
    }

    set comorbidades(_comorbidades) {
        if (_comorbidades != undefined && _comorbidades != "")
            this.#comorbidades = _comorbidades;
    }

    get tipoSanguineo() {
        return this.#tipoSanguineo;
    }

    set tipoSanguineo(_tipoSanguineo) {
        if (["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes(_tipoSanguineo.toUpperCase()))
            this.#tipoSanguineo = _tipoSanguineo.toUpperCase();
    }

    get contato() {
        return this.#contato;
    }

    set contato(_contato) {
        if (_contato.length == 14) //formato (XX)XXXXX-XXXX
            this.#contato = _contato;
    }

    get contatoEmergencia() {
        return this.#contatoEmergencia;
    }

    set contatoEmergencia(_contatoEmergencia) {
        if (_contatoEmergencia == "" || _contatoEmergencia.length == 14)
            this.#contatoEmergencia = _contatoEmergencia;
    }

    praticaModalidade(modalidade) {
        /* Retorna true se a modalidade informada é a que o atleta pratica. */
        return this.#modalidade == modalidade.toUpperCase();
    }

    toString() {
        return `CPF: ${this.#cpf}\n` +
            `Nome: ${this.#nome}\n` +
            `Data de Nascimento: ${this.#dataNasc}\n` +
            `Modalidade: ${this.#modalidade}\n` +
            `Comorbidades: ${this.#comorbidades}\n` +
            `Tipo Sanguíneo: ${this.#tipoSanguineo}\n` +
            `Contato: ${this.#contato}\n` +
            `Contato de Emergência: ${this.#contatoEmergencia == "" ? "não informado" : this.#contatoEmergencia}`;
    }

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