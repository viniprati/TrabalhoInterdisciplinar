// Procura na página e devolve o primeiro elemento que corresponde ao seletor CSS informado.
export const buscar = seletor => document.querySelector(seletor);

// Cria um elemento HTML e, se recebidos, define seu texto e sua classe CSS.
export function elemento(tag, texto, classe) {
    // Cria o elemento usando a tag indicada, por exemplo, "div" ou "button".
    const item = document.createElement(tag);
    // Define texto simples quando o argumento texto foi informado.
    if (texto !== undefined) item.textContent = texto;
    // Aplica a classe CSS somente quando uma classe foi informada.
    if (classe) item.className = classe;
    // Devolve o elemento criado e configurado.
    return item;
}

// Cria um botão secundário e associa a função executar ao clique.
export function botao(texto, executar) {
    // Cria o botão com seu texto e a classe visual "secundario".
    const item = elemento("button", texto, "secundario");
    // Garante que o botão não envie um formulário automaticamente.
    item.type = "button";
    // Executa a função recebida quando o botão for clicado.
    item.addEventListener("click", executar);
    // Devolve o botão pronto para ser inserido na página.
    return item;
}

// Exibe uma mensagem no elemento #mensagem e opcionalmente a identifica como erro.
export function avisar(texto, erro = false) {
    // Localiza na página o elemento reservado para mensagens.
    const mensagem = buscar("#mensagem");
    // Atualiza o conteúdo exibido.
    mensagem.textContent = texto;
    // Ativa a classe "erro" quando erro for verdadeiro e a remove caso contrário.
    mensagem.classList.toggle("erro", erro);
    // Oculta a mensagem se o texto estiver vazio; caso contrário, mostra-a.
    mensagem.hidden = !texto;
}

// Mostra uma mensagem de validação personalizada para um campo de formulário.
export function erroCampo(campo, mensagem) {
    // Define a mensagem que o navegador deverá apresentar para o campo.
    campo.setCustomValidity(mensagem);
    // Pede ao navegador que apresente a validação ao usuário.
    campo.reportValidity();
    // Remove a mensagem personalizada depois de mostrá-la.
    campo.setCustomValidity("");
}

// Preenche uma lista de descrição com pares de rótulo e valor.
export function ficha(lista, campos) {
    // Remove os itens existentes para reconstruir a ficha atualizada.
    lista.replaceChildren();
    // Percorre os pares recebidos, cada um contendo um rótulo e seu valor.
    for (const [rotulo, valor] of campos) {
        // Cria um contêiner para agrupar o rótulo e o valor.
        const grupo = elemento("div");
        // Adiciona o rótulo (<dt>) e o valor (<dd>); mostra um travessão se não houver valor.
        grupo.append(elemento("dt", rotulo), elemento("dd", valor || "—"));
        // Adiciona o grupo à lista de descrição.
        lista.append(grupo);
    }
}

// Constrói uma tabela no elemento destino usando os títulos e as linhas recebidos.
export function tabela(destino, colunas, linhas) {
    // Limpa os resultados anteriores antes de montar o conteúdo atualizado.
    destino.replaceChildren();
    // Se não houver linhas, informa que nenhum registro foi encontrado.
    if (linhas.length === 0) {
        destino.append(elemento("p", "Nenhum registro encontrado.", "vazio"));
    } else {
        // Cria um contêiner para a tabela, que pode receber estilos próprios.
        const quadro = elemento("div", undefined, "tabela");
        // Cria a tabela e a linha de cabeçalho.
        const grade = elemento("table");
        const cabecalho = grade.createTHead().insertRow();
        // Cria uma coluna de cabeçalho para cada título recebido.
        for (const titulo of colunas) {
            const coluna = elemento("th", titulo);
            // Indica que este cabeçalho descreve uma coluna da tabela.
            coluna.scope = "col";
            cabecalho.append(coluna);
        }
        // Cria a seção do corpo da tabela, onde ficarão os registros.
        const corpo = grade.createTBody();
        // Cria uma linha para cada conjunto de valores recebido.
        for (const valores of linhas) {
            const linha = corpo.insertRow();
            // Cria uma célula para cada valor da linha.
            for (const valor of valores) {
                const celula = linha.insertCell();
                // Insere nós HTML diretamente; exibe os demais valores como texto simples.
                if (valor instanceof Node) celula.append(valor);
                else celula.textContent = valor;
            }
        }
        // Insere a tabela no contêiner e o contêiner no destino indicado.
        quadro.append(grade);
        destino.append(quadro);
    }
}

// Converte uma data de dia/mês/ano para ano-mês-dia.
export function dataISO(data) {
    return data.split("/").reverse().join("-");
}

// Converte uma data de ano-mês-dia para dia/mês/ano.
export function dataBR(data) {
    return data.split("-").reverse().join("/");
}

// Devolve o nome formatado da modalidade da competição.
export function nomeModalidade(tipo) {
    // Traduz o tipo "TRAIL RUNNING"; para qualquer outro tipo, retorna "Maratona".
    return tipo === "TRAIL RUNNING" ? "Trail Running" : "Maratona";
}

// Traduz os códigos de situação conhecidos e mantém o código quando não há tradução.
export function nomeSituacao(situacao) {
    return { ABERTA: "Aberta", ADIADA: "Adiada", CANCELADA: "Cancelada", CONCLUIDA: "Concluída" }[situacao] ?? situacao;
}

// Adiciona uma opção ao seletor para cada competição da lista.
export function adicionarOpcoes(seletor, competicoes, prefixo = "") {
    for (const competicao of competicoes) {
        // Mostra o nome da competição e usa esse nome, com o prefixo, como valor da opção.
        seletor.add(new Option(competicao.nome, prefixo + competicao.nome));
    }
}
