// importo as classes do Model, porque o Controller precisa criar objetos delas
import { Atleta } from "./Atleta.js";
import { Maratona } from "./Maratona.js";
import { TrailRunning } from "./TrailRunning.js";

export class Controller {
    // arrays privados: guardam em memória os objetos que o sistema usa
    #atletas = [];
    #competicoes = [];

    async iniciar() {
        // pergunto ao localStorage se já existem dados salvos de outra vez que o sistema abriu
        let salvo = localStorage.getItem("corridas-dados");
        let dados;

        if (salvo == null) {
            // primeira execução: não tem nada salvo, então leio o arquivo dados.json
            let resposta = await fetch("dados.json");
            dados = await resposta.json(); // transforma o texto do arquivo em objetos JS
        } else {
            // já tem dados salvos: uso eles e ignoro o dados.json
            dados = JSON.parse(salvo);
        }

        // transforma os dados puros (texto) em objetos das minhas classes
        this.#montarObjetos(dados);

        // só na primeira execução eu salvo no localStorage, para as próximas vezes
        if (salvo == null) {
            this.#salvar();
        }
    }

    #montarObjetos(dados) {
        // 1º: crio todos os atletas, porque as competições dependem deles
        // o map transforma cada item do JSON em um new Atleta(...)
        this.#atletas = dados.atletas.map(a =>
            new Atleta(a.cpf, a.nome, a.dataNasc, a.modalidade, a.comorbidades,
                a.tipoSanguineo, a.contato, a.contatoEmergencia));

        // 2º: crio as competições
        this.#competicoes = dados.competicoes.map(c => {
            let competicao;

            // o campo "tipo" decide qual classe criar (polimorfismo)
            if (c.tipo == "MARATONA") {
                competicao = new Maratona(c.nome, c.dataHora, c.local, c.distanciaKm,
                    c.percurso, c.limiteParticipantes, c.valorInscricao, c.situacao);
            } else {
                // o trail tem 4 campos a mais que a maratona
                competicao = new TrailRunning(c.nome, c.dataHora, c.local, c.distanciaKm,
                    c.percurso, c.limiteParticipantes, c.valorInscricao,
                    c.intensidade, c.provaRegularidade, c.pontoDeChecagem,
                    c.diferencaAltitudeM, c.situacao);
            }

            // ASSOCIAÇÃO: o lstAtletas do JSON só tem CPFs
            // para cada CPF eu procuro o atleta que tem aquele CPF
            for (let cpf of c.lstAtletas) {
                let atleta = this.#atletas.find(a => a.cpf == cpf);
                if (atleta != undefined) {
                    // coloco o objeto Atleta dentro da competição
                    competicao.incluirAtleta(atleta);
                }
            }
            return competicao;
        });
    }

    #salvar() {
        // stringify() das minhas classes devolve texto, o JSON.parse volta para objeto
        // assim o que salvo tem o mesmo formato do dados.json
        let dados = {
            atletas: this.#atletas.map(a => JSON.parse(a.stringify())),
            competicoes: this.#competicoes.map(c => JSON.parse(c.stringify()))
        };
        // o localStorage só guarda texto, por isso o JSON.stringify
        localStorage.setItem("corridas-dados", JSON.stringify(dados));
    }

    // getters devolvem uma CÓPIA (slice) para ninguém de fora mexer nos arrays privados
    get atletas() {
        return this.#atletas.slice();
    }

    get competicoes() {
        return this.#competicoes.slice();
    }

    // TODO (colega 1): CRUD de atletas
    // dica: todo método que altera dados deve terminar com this.#salvar()
    cadastrarAtleta(atleta) { }
    buscarAtleta(cpf) { }
    excluirAtleta(cpf) { } // lembrar de tirar o atleta também das competições

    // TODO (colega 2): CRUD de competições
    // o nome da competição é o identificador (não tem id)
    cadastrarCompeticao(competicao) { }
    buscarCompeticao(nome) { }
    excluirCompeticao(nome) { }

    // TODO (colega 3): filtro
    // recebe o CPF e devolve as competições em que o atleta está (usar procurarAtleta da Competicao)
    filtrarCompeticoesPorAtleta(cpf) { }
}