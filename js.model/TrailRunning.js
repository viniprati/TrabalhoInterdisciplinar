// Importa a classe Competicao, que contém os dados e comportamentos comuns a todas as competições.
import { Competicao } from "./Competicao.js";

// Define a classe TrailRunning como uma especialização da classe Competicao.
export class TrailRunning extends Competicao {
    // Intensidade da corrida, representada por um número inteiro de 1 a 5.
    #intensidade;

    // Indica se a prova é realizada com critérios de regularidade.
    #provaRegularidade;

    // Guarda os pontos de passagem do percurso, separados por ponto e vírgula.
    #pontoDeChecagem;

    // Armazena a diferença de altitude do percurso em metros.
    #diferencaAltitudeM;

    // Recebe os dados gerais da competição e os dados específicos de Trail Running.
    constructor(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao,
        intensidade, provaRegularidade, pontoDeChecagem, diferencaAltitudeM, situacao = "ABERTA") {
        // Inicializa os atributos herdados da classe Competicao.
        super(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao);

        // Define 1 como intensidade inicial, caso o valor informado não seja válido.
        this.#intensidade = 1;
        this.intensidade = Number(intensidade); //passa pelo setter para validar (1 a 5)
        this.#provaRegularidade = provaRegularidade === true;

        // Guarda os pontos de passagem na ordem em que devem ser percorridos.
        this.#pontoDeChecagem = pontoDeChecagem;

        // Converte a diferença de altitude informada para número.
        this.#diferencaAltitudeM = Number(diferencaAltitudeM);
    }

    // Permite consultar a intensidade atual da corrida.
    get intensidade() {
        return this.#intensidade;
    }

    // Permite alterar a intensidade somente com um número inteiro entre 1 e 5.
    set intensidade(_intensidade) { // _intensidade recebe o novo valor
        if (Number.isInteger(_intensidade) && _intensidade >= 1 && _intensidade <= 5)
            this.#intensidade = _intensidade;
    }

    // Permite consultar se a prova utiliza critérios de regularidade.
    get provaRegularidade() {
        return this.#provaRegularidade;
    }

    // Permite alterar a regularidade somente com um valor booleano.
    set provaRegularidade(regularidade) {
        if (typeof regularidade === "boolean") this.#provaRegularidade = regularidade;
    }

    // Permite consultar os pontos de checagem cadastrados.
    get pontoDeChecagem() {
        return this.#pontoDeChecagem;
    }

    // Permite alterar os pontos de checagem quando um valor válido é informado.
    set pontoDeChecagem(_pontoDeChecagem) {
        if (_pontoDeChecagem != undefined)
            this.#pontoDeChecagem = _pontoDeChecagem;
    }

    // Permite consultar a diferença de altitude em metros.
    get diferencaAltitudeM() {
        return this.#diferencaAltitudeM;
    }

    // Permite alterar a altitude somente com um número finito maior ou igual a zero.
    set diferencaAltitudeM(altitude) {
        if (Number.isFinite(altitude) && altitude >= 0) this.#diferencaAltitudeM = altitude;
    }

    // Retorna o nome da modalidade desta competição.
    obterModalidade() {
        return "TRAIL RUNNING";
    }

    // Converte os dados da competição, incluindo os dados específicos, em uma string JSON.
    stringify() {
        // Obtém os dados gerais já convertidos pela classe Competicao.
        let objCompeticao = JSON.parse(super.stringify());

        // Adiciona ao objeto a intensidade da corrida.
        objCompeticao.intensidade = this.#intensidade;

        // Adiciona ao objeto a informação sobre prova de regularidade.
        objCompeticao.provaRegularidade = this.#provaRegularidade;

        // Adiciona ao objeto os pontos de checagem do percurso.
        objCompeticao.pontoDeChecagem = this.#pontoDeChecagem;

        // Adiciona ao objeto a diferença de altitude em metros.
        objCompeticao.diferencaAltitudeM = this.#diferencaAltitudeM;

        // Converte o objeto completo novamente em texto JSON.
        return JSON.stringify(objCompeticao);
    }
}
