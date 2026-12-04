# Gestão de Corridas

### Da organização à linha de chegada.

Uma plataforma desenvolvida para simplificar a gestão de competições esportivas, reunindo em um único ambiente o gerenciamento de atletas, competições e relatórios.

O **Gestão de Corridas** nasceu com a proposta de tornar a organização de eventos esportivos mais prática, visual e eficiente. Através de uma interface intuitiva e recursos de acompanhamento, o sistema busca facilitar o trabalho dos organizadores e proporcionar uma visão mais clara de cada competição.

---

## Sobre o projeto

Organizar uma competição esportiva envolve muito mais do que definir uma data e uma modalidade. É necessário administrar atletas, inscrições, informações dos eventos e acompanhar diferentes indicadores.

Pensando nisso, desenvolvemos o Gestão de Corridas: um sistema voltado à centralização dessas informações, permitindo que os organizadores tenham mais controle sobre as atividades e possam acompanhar o andamento das competições de maneira organizada.

O projeto foi desenvolvido como parte de um **Trabalho Interdisciplinar**, colocando em prática conhecimentos de desenvolvimento web, programação, modelagem e organização de sistemas.

## Funcionalidades

O sistema foi estruturado em diferentes áreas para facilitar a navegação e a administração das competições.

### Visão geral
- Painel com indicadores e informações relevantes.
- Visualização de dados gerais das competições.
- Gráficos para facilitar a interpretação das informações.
- Distribuição de atletas por modalidade.

### Gestão de atletas
- Cadastro e organização de atletas.
- Consulta das informações cadastradas.
- Edição e gerenciamento dos registros.
- Acompanhamento do histórico dos atletas.

### Competições
- Criação e gerenciamento de competições.
- Organização por modalidades esportivas.
- Configuração de informações específicas de cada evento.
- Suporte a diferentes modalidades, incluindo corrida de rua e trail running.

### Relatórios
- Consulta de informações gerais.
- Visualização de dados por competição.
- Acompanhamento de inscrições e capacidade de participantes.
- Indicadores financeiros e status das competições.

## Interface do sistema

A interface foi pensada para oferecer uma experiência simples e intuitiva, com navegação organizada e informações apresentadas de maneira visual.

O objetivo é permitir que o organizador encontre rapidamente o que precisa, sem depender de várias ferramentas diferentes para administrar seus eventos.


## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e identidade visual |
| JavaScript | Lógica e interatividade |
| Draw.io | Modelagem e documentação visual |

## Organização do projeto

```text
TrabalhoInterdisciplinar/
│
├── controller/       # Controladores
├── dados/            # Competições de exemplo
├── icones/           # Ícones e recursos visuais
├── js.model/         # Modelos e estruturas de dados
├── js.view/          # Elementos de visualização
│
├── index.html        # Visão geral
├── atletas.html      # Gestão de atletas
├── competicoes.html  # Gestão de competições
├── detalhes.html     # Detalhes dos eventos
├── relatorios.html   # Relatórios do sistema
│
├── style.css         # Estilização
└── README.md         # Documentação
```

## Como executar

1. Clone o repositório:

   ```bash
   git clone https://github.com/viniprati/TrabalhoInterdisciplinar.git
   ```

2. Acesse a pasta do projeto:

   ```bash
   cd TrabalhoInterdisciplinar
   ```

3. Inicie um servidor local para que a página possa carregar os exemplos em JSON:

   ```bash
   python3 -m http.server 8000
   ```

4. Abra http://localhost:8000 no navegador.

## Propósito

Mais do que desenvolver uma aplicação web, este projeto representa a aplicação prática de conhecimentos adquiridos durante a formação acadêmica, envolvendo planejamento, estruturação, desenvolvimento e organização de uma solução tecnológica.

A proposta é mostrar como a tecnologia pode contribuir para tornar a gestão esportiva mais eficiente, conectada e acessível.

---

<div align="center">

**GESTÃO DE CORRIDAS**

*Da organização à linha de chegada.* 🏁

Desenvolvido com dedicação como parte de um Trabalho Interdisciplinar.

</div>
