import { Competicao } from "./Competicao.js";

export class Maratona extends Competicao {

    constructor(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao = "ABERTA") {
        super(nome, dataHora, local, distanciaKm, percurso, limiteParticipantes, valorInscricao, situacao);
    }

    obterModalidade() {
        return "MARATONA";
    }

    toString() {
        return super.toString() + `\nTipo de Percurso: Urbano`;
    }
}