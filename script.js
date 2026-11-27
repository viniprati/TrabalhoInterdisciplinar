const pagina = location.pathname.split("/").pop();
const formulario = document.querySelector("form");
const tabela = document.querySelector("tbody");
const botao = document.createElement("button");

const modelo = {
    dados: JSON.parse(localStorage.getItem("gestao-corridas") || '{"atletas":[],"competicoes":[],"inscricoes":[]}'),

    cadastrar(competicao) {
        competicao.id = this.dados.competicoes.length + 1;
        this.dados.competicoes.push(competicao);
        localStorage.setItem("gestao-corridas", JSON.stringify(this.dados));
    }
};

const visao = {
    listar(competicoes) {
        for (let competicao of competicoes) {
            let linha = tabela.insertRow();
            linha.insertCell().textContent = competicao.nome;
            linha.insertCell().textContent = competicao.data;
            linha.insertCell().textContent = competicao.local;
        }
    },

    prepararFormulario(formulario) {
        for (let campo of formulario.querySelectorAll("input")) {
            campo.required = true;
        }

        botao.type = "submit";
        botao.textContent = "Salvar";
        formulario.append(botao);
    }
};

if (pagina === "" || pagina === "index.html") {
    visao.listar(modelo.dados.competicoes);
} else if (pagina === "nova-competicao.html") {
    visao.prepararFormulario(formulario);

    formulario.addEventListener("submit", evento => {
        let nome = formulario.elements.nome.value.trim();
        let data = formulario.elements.data.value;
        let local = formulario.elements.local.value.trim();

        evento.preventDefault();

        if (!nome || !local) {
            alert("Preencha o nome e o local da competição.");
        } else {
            modelo.cadastrar({ nome, data, local });
            location.href = "index.html";
        }
    });
}

// Vetor de inscrições
/*
Inscrição vai ter um atributo do tipo atleta porque é um atributo obrigatório.
Método do construtor
Competição tem um vetor de atletas
Verificar quantidade de pessoas que estão no vetor de inscrições
Filtro por nome, ver relatório de cada competição. Concatenar o número da competição.
FILTRO DE TUDO
Se marcou a maratona precisa trocar a caixa inteira. O dropdown muda a div que será exibida

*/
