import { Competicao } from "./Competicao.js";

export class TrailRunning extends Competicao {
    #intensidade;
    #provaRegularidade;
    #pontoDeChecagem;
    #diferencaAltitudeM;

    constructor(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao,
        intensidade, provaRegularidade, pontoDeChecagem, diferencaAltitudeM, situacao = "ABERTA") {
        super(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao);
        this.#intensidade = 1;
        this.intensidade = Number(intensidade); //passa pelo setter para validar (1 a 5)
        this.#provaRegularidade = provaRegularidade === true;
        this.#pontoDeChecagem = pontoDeChecagem; //pontos de passagem, na ordem, separados por ";"
        this.#diferencaAltitudeM = Number(diferencaAltitudeM);
    }

    get intensidade() {
        return this.#intensidade;
    }

    set intensidade(_intensidade) {
        if (Number.isInteger(_intensidade) && _intensidade >= 1 && _intensidade <= 5)
            this.#intensidade = _intensidade;
    }

    get provaRegularidade() {
        return this.#provaRegularidade;
    }

    get pontoDeChecagem() {
        return this.#pontoDeChecagem;
    }

    set pontoDeChecagem(_pontoDeChecagem) {
        if (_pontoDeChecagem != undefined)
            this.#pontoDeChecagem = _pontoDeChecagem;
    }

    get diferencaAltitudeM() {
        return this.#diferencaAltitudeM;
    }

    obterModalidade() {
        return "TRAIL RUNNING";
    }

    toString() {
        return super.toString() + "\n" +
            `Intensidade (1 a 5): ${this.#intensidade}\n` +
            `Prova de Regularidade: ${this.#provaRegularidade ? "Sim" : "Não"}\n` +
            `Pontos de Checagem: ${this.#pontoDeChecagem == "" ? "nenhum" : this.#pontoDeChecagem}\n` +
            `Diferença de Altitude: ${this.#diferencaAltitudeM} m`;
    }

    stringify() {
        //reaproveita o stringify da superclasse e acrescenta os atributos do trail
        let objCompeticao = JSON.parse(super.stringify());
        objCompeticao.intensidade = this.#intensidade;
        objCompeticao.provaRegularidade = this.#provaRegularidade;
        objCompeticao.pontoDeChecagem = this.#pontoDeChecagem;
        objCompeticao.diferencaAltitudeM = this.#diferencaAltitudeM;
        return JSON.stringify(objCompeticao);
    }
}