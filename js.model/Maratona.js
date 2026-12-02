// Importa a classe base, que reúne características comuns a todas as competições.
import { Competicao } from "./Competicao.js";

// Cria a classe Maratona como uma especialização de Competicao.
export class Maratona extends Competicao {
    // Define o método que identifica a modalidade desta competição.
    obterModalidade() {
        // Retorna o nome da modalidade para quem consultar esta competição.
        return "MARATONA";
    }
}
