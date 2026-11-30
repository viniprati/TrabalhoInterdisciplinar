export const buscar = seletor => document.querySelector(seletor);

export function elemento(tag, texto, classe) {
    const item = document.createElement(tag);
    if (texto !== undefined) item.textContent = texto;
    if (classe) item.className = classe;
    return item;
}

export function botao(texto, executar) {
    const item = elemento("button", texto, "secundario");
    item.type = "button";
    item.addEventListener("click", executar);
    return item;
}

export function avisar(texto, erro = false) {
    const mensagem = buscar("#mensagem");
    mensagem.textContent = texto;
    mensagem.classList.toggle("erro", erro);
    mensagem.hidden = !texto;
}

export function erroCampo(campo, mensagem) {
    campo.setCustomValidity(mensagem);
    campo.reportValidity();
    campo.setCustomValidity("");
}

export function ficha(lista, campos) {
    lista.replaceChildren();
    for (const [rotulo, valor] of campos) {
        const grupo = elemento("div");
        grupo.append(elemento("dt", rotulo), elemento("dd", valor || "—"));
        lista.append(grupo);
    }
}

export function tabela(destino, colunas, linhas) {
    destino.replaceChildren();
    if (linhas.length === 0) {
        destino.append(elemento("p", "Nenhum registro encontrado.", "vazio"));
    } else {
        const quadro = elemento("div", undefined, "tabela");
        const grade = elemento("table");
        const cabecalho = grade.createTHead().insertRow();
        for (const titulo of colunas) {
            const coluna = elemento("th", titulo);
            coluna.scope = "col";
            cabecalho.append(coluna);
        }
        const corpo = grade.createTBody();
        for (const valores of linhas) {
            const linha = corpo.insertRow();
            for (const valor of valores) {
                const celula = linha.insertCell();
                if (valor instanceof Node) celula.append(valor);
                else celula.textContent = valor;
            }
        }
        quadro.append(grade);
        destino.append(quadro);
    }
}

export function dataISO(data) {
    return data.split("/").reverse().join("-");
}

export function dataBR(data) {
    return data.split("-").reverse().join("/");
}

export function nomeModalidade(tipo) {
    return tipo === "TRAIL RUNNING" ? "Trail Running" : "Maratona";
}

export function nomeSituacao(situacao) {
    return { ABERTA: "Aberta", ADIADA: "Adiada", CANCELADA: "Cancelada", CONCLUIDA: "Concluída" }[situacao] ?? situacao;
}

export function adicionarOpcoes(seletor, competicoes, prefixo = "") {
    for (const competicao of competicoes) {
        seletor.add(new Option(competicao.nome, prefixo + competicao.nome));
    }
}
