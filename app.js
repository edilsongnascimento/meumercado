// =====================================================
// MEU MERCADO
// APP.JS COMPLETO
// =====================================================

const CHAVE_PRODUTOS = "meuMercadoProdutos";
const CHAVE_LISTA = "meuMercadoLista";
const CHAVE_CATEGORIAS = "meuMercadoCategorias";
const CHAVE_COMPRAS = "meuMercadoCompras";
const CHAVE_CATEGORIAS_EXCLUIDAS = "meuMercadoCategoriasExcluidas";
const CHAVE_ORDENS_CATEGORIAS = "meuMercadoOrdensCategorias";

let produtos = [];
let lista = [];
let compras = [];
let categoriasExcluidas = [];
let ordensCategorias = {};
let telaAtual = "lista";
let categoriaEditando = null;

let produtoEditandoId = null;

let leitor = null;
let scannerAtivo = false;


// =====================================================
// CATEGORIAS
// =====================================================

const categorias = {
    "Açougue": "🥩",
    "Aves": "🐔",
    "Peixaria": "🐟",
    "Hortifruti": "🥬",
    "Laticínios": "🥛",
    "Ovos": "🥚",
    "Padaria": "🍞",
    "Mercearia": "🥫",
    "Massas e grãos": "🍝",
    "Bebidas": "🥤",
    "Congelados": "🧊",
    "Frios e embutidos": "🥓",
    "Chocolates e doces": "🍫",
    "Biscoitos e snacks": "🍪",
    "Cafés e matinais": "☕",
    "Temperos e condimentos": "🧂",
    "Enlatados e conservas": "🥫",
    "Higiene pessoal": "🧴",
    "Limpeza": "🧹",
    "Papelaria e descartáveis": "🧻",
    "Bebês": "👶",
    "Pet shop": "🐶",
    "Produtos naturais": "🌿",
    "Utilidades domésticas": "🏠",
    "Lavanderia": "🧺",
    "Perfumaria": "🧴",
    "Outros": "📦"
};


// =====================================================
// ORDEM DOS SETORES
// =====================================================

const ordemCategorias = [
    "Açougue",
    "Aves",
    "Peixaria",
    "Hortifruti",
    "Laticínios",
    "Ovos",
    "Padaria",
    "Mercearia",
    "Massas e grãos",
    "Bebidas",
    "Congelados",
    "Frios e embutidos",
    "Chocolates e doces",
    "Biscoitos e snacks",
    "Cafés e matinais",
    "Temperos e condimentos",
    "Enlatados e conservas",
    "Higiene pessoal",
    "Limpeza",
    "Papelaria e descartáveis",
    "Bebês",
    "Pet shop",
    "Produtos naturais",
    "Utilidades domésticas",
    "Lavanderia",
    "Perfumaria",
    "Outros"
];


// =====================================================
// LOCAL STORAGE
// =====================================================

function podeUsarLocalStorage() {

    try {

        return typeof localStorage !== "undefined";

    } catch (erro) {

        return false;

    }

}


function preencherCategorias() {

    const campoCategoria = document.getElementById("categoriaProduto");

    if (!campoCategoria) {
        return;
    }

    const selecionada = campoCategoria.value || "Mercearia";
    campoCategoria.replaceChildren();

    const nomes =
        nomesCategorias();

    nomes.forEach(nome => {
        if (!categorias[nome]) {
            return;
        }

        const opcao = document.createElement("option");
        opcao.value = nome;
        opcao.textContent = `${categorias[nome]} ${nome}`;
        campoCategoria.appendChild(opcao);
    });

    campoCategoria.value = nomes.includes(selecionada)
        ? selecionada
        : "Mercearia";

}


function preencherOpcoesCategorias(campo, selecionada) {

    if (!campo) {
        return;
    }

    campo.replaceChildren();

    nomesCategorias()
        .forEach(nome => {
            const opcao =
                document.createElement("option");

            opcao.value =
                nome;

            opcao.textContent =
                `${categorias[nome] || "📦"} ${nome}`;

            campo.appendChild(opcao);
        });

    campo.value =
        categorias[selecionada]
            ? selecionada
            : "Outros";

    if (
        campo.value === "" &&
        campo.options.length > 0
    ) {
        campo.selectedIndex =
            0;
    }

}


function nomesCategorias() {

    const excluidas =
        Array.isArray(categoriasExcluidas)
            ? categoriasExcluidas
            : [];

    return Object.keys(categorias)
        .filter(nome =>
            categorias[nome] &&
            !excluidas.includes(nome)
        )
        .sort((a, b) => {
            const ordemA =
                ordensCategorias[a] !== undefined
                    ? Number(ordensCategorias[a])
                    : (
                        ordemCategorias.includes(a)
                            ? ordemCategorias.indexOf(a) + 1
                            : 0
                    );

            const ordemB =
                ordensCategorias[b] !== undefined
                    ? Number(ordensCategorias[b])
                    : (
                        ordemCategorias.includes(b)
                            ? ordemCategorias.indexOf(b) + 1
                            : 0
                    );

            const aNumerica =
                Number.isFinite(ordemA) &&
                ordemA > 0;

            const bNumerica =
                Number.isFinite(ordemB) &&
                ordemB > 0;

            if (aNumerica && bNumerica) {
                return ordemA - ordemB || a.localeCompare(b, "pt-BR");
            }

            if (aNumerica) {
                return -1;
            }

            if (bNumerica) {
                return 1;
            }

            return a.localeCompare(b, "pt-BR");
        });

}


function categoriaPorNome(nome) {

    return Object.keys(categorias)
        .find(categoria =>
            categoria.toLocaleLowerCase("pt-BR") ===
            String(nome || "")
                .trim()
                .toLocaleLowerCase("pt-BR")
        );

}


function salvarCategoria() {

        const campoNome =
            document.getElementById(
                "nomeCategoria"
            );

        const campoEmoji =
            document.getElementById(
                "emojiCategoria"
            );

        const campoOrdem =
            document.getElementById(
                "ordemCategoria"
            );

        const novoNome =
            campoNome
                ? campoNome.value.trim()
                : "";

        const novoEmoji =
            campoEmoji
                ? campoEmoji.value.trim() || "📦"
                : "📦";

        const novaOrdem =
            campoOrdem
                ? Number(campoOrdem.value)
                : 0;

        if (!novoNome) {
            mostrarMensagem(
                "Digite o nome da categoria."
            );
            if (campoNome) {
                campoNome.focus();
            }
            return;
        }

        if (
            !Number.isInteger(novaOrdem) ||
            novaOrdem < 1
        ) {
            mostrarMensagem(
                "Digite uma ordem válida."
            );
            if (campoOrdem) {
                campoOrdem.focus();
            }
            return;
        }

        const existente =
            categoriaPorNome(novoNome);

        if (
            existente &&
            existente !== categoriaEditando
        ) {
            mostrarMensagem(
                "Essa categoria já existe."
            );
            return;
        }

        if (categoriaEditando) {
            const nomeAntigo =
                categoriaEditando;

            delete categorias[nomeAntigo];

            if (
                ordemCategorias.includes(nomeAntigo)
            ) {
                categoriasExcluidas =
                    [
                        ...categoriasExcluidas,
                        nomeAntigo
                    ].filter(
                        (item, indice, itens) =>
                            itens.indexOf(item) === indice
                    );
            }

            Object.defineProperty(categorias, novoNome, {
                value: novoEmoji,
                enumerable: true,
                configurable: true,
                writable: true
            });

            delete ordensCategorias[nomeAntigo];
            ordensCategorias[novoNome] =
                novaOrdem;

            produtos.forEach(produto => {
                if (produto.categoria === nomeAntigo) {
                    produto.categoria =
                        novoNome;
                }
            });

            categoriasExcluidas =
                categoriasExcluidas.filter(
                    nome => nome !== novoNome
                );
        } else {
            Object.defineProperty(categorias, novoNome, {
                value: novoEmoji,
                enumerable: true,
                configurable: true,
                writable: true
            });

            ordensCategorias[novoNome] =
                novaOrdem;

            categoriasExcluidas =
                categoriasExcluidas.filter(
                    nome => nome !== novoNome
                );
        }

        categoriaEditando =
            null;

        if (campoNome) {
            campoNome.value =
                "";
        }

        if (campoEmoji) {
            campoEmoji.value =
                "";
        }

        if (campoOrdem) {
            campoOrdem.value =
                "";
        }

        salvarDados();
        preencherCategorias();
        mostrarCategorias();
        mostrarProdutos();

        mostrarMensagem(
            "Categoria salva."
        );

    }


function editarCategoria(nome) {

        const campoNome =
            document.getElementById(
                "nomeCategoria"
            );

        const campoEmoji =
            document.getElementById(
                "emojiCategoria"
            );

        const campoOrdem =
            document.getElementById(
                "ordemCategoria"
            );

        categoriaEditando =
            nome;

        if (campoNome) {
            campoNome.value =
                nome;
            campoNome.focus();
        }

        if (campoEmoji) {
            campoEmoji.value =
                categorias[nome] ||
                "📦";
        }

        if (campoOrdem) {
            campoOrdem.value =
                ordensCategorias[nome] ||
                "";
        }

    }


function excluirCategoria(nome) {

        if (
            nome === "Outros"
        ) {
            mostrarMensagem(
                "A categoria Outros é protegida."
            );
            return;
        }

        const afetados =
            produtos.filter(
                produto =>
                    produto.categoria === nome
            ).length;

        let destino =
            "Outros";

        if (afetados > 0) {
            const escolhida =
                window.prompt(
                    `${afetados} produto(s) usam esta categoria. Informe a categoria de destino ou confirme Outros.`,
                    "Outros"
                );

            if (
                escolhida === null
            ) {
                return;
            }

            const existente =
                categoriaPorNome(escolhida);

            if (
                !existente ||
                existente === nome
            ) {
                mostrarMensagem(
                    "Escolha uma categoria válida e diferente."
                );
                return;
            }

            destino =
                existente;
        }

        if (
            !window.confirm(
                `Excluir a categoria "${nome}"?`
            )
        ) {
            return;
        }

        produtos.forEach(produto => {
            if (produto.categoria === nome) {
                produto.categoria =
                    destino;
            }
        });

        delete categorias[nome];

        delete ordensCategorias[nome];

        if (
            ordemCategorias.includes(nome)
        ) {
            categoriasExcluidas =
                [
                    ...categoriasExcluidas,
                    nome
                ].filter(
                    (item, indice, itens) =>
                        itens.indexOf(item) === indice
                );
        }

        if (categoriaEditando === nome) {
            categoriaEditando =
                null;
        }

        salvarDados();
        preencherCategorias();
        mostrarCategorias();
        mostrarProdutos();

        mostrarMensagem(
            "Categoria excluída."
        );

    }


function mostrarCategorias() {

    const container =
        document.getElementById(
            "listaCategorias"
        );

    if (!container) {
        return;
    }

    container.replaceChildren();

    const nomes =
        nomesCategorias();

    if (nomes.length === 0) {
        const vazio =
            document.createElement("p");

        vazio.className =
            "lista-vazia";

        vazio.textContent =
            "Nenhuma seção cadastrada.";

        container.appendChild(vazio);
        return;
    }

    nomes.forEach(nome => {
        const linha =
            document.createElement("div");

                linha.className =
                    "categoria-linha";

                const emoji =
                    document.createElement("span");

                emoji.textContent =
                    categorias[nome];

                const titulo =
                    document.createElement("strong");

                titulo.textContent =
                    nome;

                const ordem =
                    document.createElement("span");

                ordem.className =
                    "categoria-ordem";

                ordem.textContent =
                    ordensCategorias[nome]
                        ? `Ordem ${ordensCategorias[nome]}`
                        : "Sem ordem";

                const editar =
                    document.createElement("button");

                editar.type =
                    "button";

                editar.textContent =
                    "Editar";

                editar.addEventListener(
                    "click",
                    () => editarCategoria(nome)
                );

                const excluir =
                    document.createElement("button");

                excluir.type =
                    "button";

                excluir.className =
                    "btn-excluir-categoria";

                excluir.textContent =
                    "Excluir";

                excluir.disabled =
                    nome === "Outros";

                excluir.addEventListener(
                    "click",
                    () => excluirCategoria(nome)
                );

        linha.appendChild(emoji);
        linha.appendChild(titulo);
        linha.appendChild(ordem);
        linha.appendChild(editar);
        linha.appendChild(excluir);
            container.appendChild(linha);
    });

}
// =====================================================
// CARREGAR DADOS
// =====================================================

function carregarDados() {

    if (!podeUsarLocalStorage()) {

        produtos = [];
        lista = [];

        return;

    }


    try {

        produtos =
            JSON.parse(
                localStorage.getItem(CHAVE_PRODUTOS)
            ) || [];


        lista =
            JSON.parse(
                localStorage.getItem(CHAVE_LISTA)
            ) || [];

        const categoriasSalvas =
            JSON.parse(
                localStorage.getItem(CHAVE_CATEGORIAS)
            ) || {};

        ordensCategorias =
            JSON.parse(
                localStorage.getItem(CHAVE_ORDENS_CATEGORIAS)
            ) || {};

        if (
            !ordensCategorias ||
            typeof ordensCategorias !== "object" ||
            Array.isArray(ordensCategorias)
        ) {
            ordensCategorias = {};
        }

        categoriasExcluidas =
            JSON.parse(
                localStorage.getItem(CHAVE_CATEGORIAS_EXCLUIDAS)
            ) || [];

        if (!Array.isArray(categoriasExcluidas)) {
            categoriasExcluidas = [];
        }

        categoriasExcluidas
            .filter(nome =>
                typeof nome === "string"
            )
            .forEach(nome => {
                delete categorias[nome];
            });

        compras =
            JSON.parse(
                localStorage.getItem(CHAVE_COMPRAS)
            ) || [];

        if (
            categoriasSalvas &&
            typeof categoriasSalvas === "object" &&
            !Array.isArray(categoriasSalvas)
        ) {
            Object.entries(categoriasSalvas).forEach(
                ([nome, emoji]) => {
                    if (
                        typeof nome === "string" &&
                        nome.trim() &&
                        typeof emoji === "string" &&
                        !Object.prototype.hasOwnProperty.call(categorias, nome.trim())
                    ) {
                        Object.defineProperty(categorias, nome.trim(), {
                            value: emoji || "📦",
                            enumerable: true,
                            configurable: true,
                            writable: true
                        });
                    }
                }
            );
        }


    } catch (erro) {

        console.error(
            "Erro ao carregar dados:",
            erro
        );

        produtos = [];
        lista = [];

    }


    // =================================================
    // CORRIGE / COMPLETA PRODUTOS ANTIGOS
    // =================================================

    produtos = produtos.map(
        (produto, indice) => {

            return {

                id:
                    produto.id ||
                    Date.now() + indice,

                nome:
                    produto.nome ||
                    "Produto",

                categoria:
                    produto.categoria &&
                    categorias[produto.categoria]
                        ? produto.categoria
                        : "Outros",

                codigoBarras:
                    produto.codigoBarras || "",

                codigoProduto:
                    produto.codigoProduto ||
                    produto.codigoFiscal ||
                    "",

                codigoFiscal:
                    produto.codigoFiscal || "",

                ultimoPreco:
                    Number(
                        produto.ultimoPreco !== undefined
                            ? produto.ultimoPreco
                            : (
                                produto.preco || 0
                            )
                    ),

                precoAtual:
                    Number(
                        produto.precoAtual !== undefined
                            ? produto.precoAtual
                            : (
                                produto.preco || 0
                            )
                    ),

                comprado:
                    produto.comprado === true,

                unidade:
                    produto.unidade || "UN",

                mercado:
                    produto.mercado || ""

            };

        }
    );

    if (!Array.isArray(compras)) {
        compras = [];
    }


    const itensListaAnterior = Array.isArray(lista)
        ? lista
        : [];

    lista = Array.from(
        new Set(
            itensListaAnterior
                .filter(id => typeof id !== "object" && id !== null)
                .filter(id => produtos.some(produto => produto.id === id))
        )
    );


    salvarDados();

}


// =====================================================
// SALVAR DADOS
// =====================================================

function salvarDados() {

    if (!podeUsarLocalStorage()) {

        return;

    }


    try {

        localStorage.setItem(
            CHAVE_PRODUTOS,
            JSON.stringify(produtos)
        );


        localStorage.setItem(
            CHAVE_LISTA,
            JSON.stringify(lista)
        );

        const categoriasPersonalizadas = {};
        Object.keys(categorias).forEach(nome => {
            if (!ordemCategorias.includes(nome)) {
                categoriasPersonalizadas[nome] = categorias[nome];
            }
        });
        localStorage.setItem(
            CHAVE_CATEGORIAS,
            JSON.stringify(categoriasPersonalizadas)
        );

        localStorage.setItem(
            CHAVE_CATEGORIAS_EXCLUIDAS,
            JSON.stringify(categoriasExcluidas)
        );

        localStorage.setItem(
            CHAVE_ORDENS_CATEGORIAS,
            JSON.stringify(ordensCategorias)
        );

        localStorage.setItem(
            CHAVE_COMPRAS,
            JSON.stringify(compras)
        );


    } catch (erro) {

        console.error(
            "Erro ao salvar:",
            erro
        );

    }

}


function textoXml(elemento, nome) {

    const filho =
        elemento
            ? elemento.getElementsByTagNameNS("*", nome)[0]
            : null;

    return filho
        ? (filho.textContent || "").trim()
        : "";

}


function numeroPtBr(valor) {

    const numero =
        Number(
            String(valor || "")
                .replace(/\s/g, "")
                .replace(/\./g, "")
                .replace(",", ".")
        );

    return Number.isFinite(numero)
        ? numero
        : 0;

}


function textoElemento(elemento, seletor) {

    const alvo =
        elemento
            ? elemento.querySelector(seletor)
            : null;

    return alvo
        ? (alvo.textContent || "").trim()
        : "";

}


function extrairHtmlDaMht(conteudo) {

    const inicio =
        conteudo.search(/<!doctype html/i);

    if (inicio >= 0) {
        const limite =
            conteudo.search(
                /------MultipartBoundary--/i
            );

        return limite > inicio
            ? conteudo.slice(inicio, limite)
            : conteudo.slice(inicio);
    }

    return conteudo;

}


function importarNFePublica(conteudo) {

    const documento =
        new DOMParser().parseFromString(
            extrairHtmlDaMht(conteudo),
            "text/html"
        );

    const linhas =
        Array.from(
            documento.querySelectorAll(
                "#tabResult tbody tr, #tabResult tr"
            )
        );

    if (linhas.length === 0) {
        throw new Error(
            "Nenhum item de produto foi encontrado no documento público."
        );
    }

    const mercado =
        textoElemento(
            documento,
            "#u20"
        ) || "Mercado não informado";

    const dataCompleta =
        textoElemento(
            documento,
            "#Body_lblDataHora"
        );

    const data =
        dataCompleta
            ? dataCompleta.split(" ")[0]
            : "";

    let produtosImportados =
        0;

    let comprasImportadas =
        0;

    linhas.forEach(linha => {

        const nome =
            textoElemento(
                linha,
                ".txtTit"
            );

        if (!nome) {
            return;
        }

        const codigoFiscal =
            textoElemento(
                linha,
                ".RCod"
            )
                .replace(/[^0-9]/g, "");

        const quantidadeTexto =
            textoElemento(
                linha,
                ".Rqtd"
            )
                .replace(/Qtde\.?:/i, "")
                .trim();

        const unidade =
            (
                textoElemento(
                    linha,
                    ".RUN"
                )
                    .replace(/UN\s*:?/i, "")
                    .trim() ||
                "UN"
            )
                .toUpperCase()
                .slice(0, 10);

        const precoTexto =
            textoElemento(
                linha,
                ".RvlUnit"
            )
                .replace(/Vl\.\s*Unit\.?:/i, "")
                .trim();

        const totalTexto =
            textoElemento(
                linha,
                ".valor"
            );

        const quantidade =
            numeroPtBr(
                quantidadeTexto
            );

        const precoUnitario =
            numeroPtBr(
                precoTexto
            );

        const total =
            numeroPtBr(
                totalTexto
            );

        let produto =
            produtos.find(itemProduto =>
                codigoFiscal &&
                (
                    itemProduto.codigoFiscal === codigoFiscal ||
                    itemProduto.codigoProduto === codigoFiscal
                )
            );

        if (!produto) {
            produto =
                produtos.find(itemProduto =>
                    itemProduto.nome
                        .toLocaleLowerCase("pt-BR") ===
                    nome.toLocaleLowerCase("pt-BR")
                );
        }

        if (produto) {
            produto.ultimoPreco =
                Number(produto.precoAtual || 0);
            produto.precoAtual =
                precoUnitario;
            produto.unidade =
                unidade;
            produto.mercado =
                mercado;

            if (
                codigoFiscal &&
                !produto.codigoProduto
            ) {
                produto.codigoProduto =
                    codigoFiscal;
            }

            if (
                codigoFiscal &&
                !produto.codigoFiscal
            ) {
                produto.codigoFiscal =
                    codigoFiscal;
            }
        } else {
            produto = {
                id:
                    typeof crypto !== "undefined" &&
                    typeof crypto.randomUUID === "function"
                        ? crypto.randomUUID()
                        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                nome,
                categoria: "Outros",
                codigoBarras: "",
                codigoProduto: codigoFiscal,
                codigoFiscal,
                ultimoPreco: precoUnitario,
                precoAtual: precoUnitario,
                comprado: false,
                unidade,
                mercado
            };

            produtos.push(produto);
        }

        compras.push({
            id:
                typeof crypto !== "undefined" &&
                typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            produtoId: produto.id,
            nome,
            codigoBarras: "",
            codigoProduto: codigoFiscal,
            codigoFiscal,
            mercado,
            data,
            quantidade,
            unidade,
            precoUnitario,
            total
        });

        produtosImportados++;
        comprasImportadas++;

    });

    if (comprasImportadas === 0) {
        throw new Error(
            "Nenhum item de produto foi encontrado no documento público."
        );
    }

    salvarDados();
    mostrarProdutos();
    mostrarCompras();

    mostrarMensagem(
        `${produtosImportados} produto(s) e ${comprasImportadas} compra(s) importados. Códigos de barras não disponíveis no documento público.`
    );

}


function numeroXml(elemento, nome) {

    const valor =
        textoXml(elemento, nome)
            .replace(",", ".");

    const numero =
        Number(valor);

    return Number.isFinite(numero)
        ? numero
        : 0;

}


function importarNFe(conteudo) {

    const parser =
        new DOMParser();

    const documento =
        parser.parseFromString(
            conteudo,
            "application/xml"
        );

    const erroParser =
        documento.getElementsByTagName("parsererror")[0];

    const infNFe =
        documento.getElementsByTagNameNS("*", "infNFe")[0];

    if (
        erroParser ||
        !infNFe
    ) {

        throw new Error(
            "Arquivo XML inválido ou não é uma NFC-e."
        );

    }

    const emitente =
        documento.getElementsByTagNameNS("*", "emit")[0];

    const mercado =
        textoXml(
            emitente,
            "xNome"
        ) || "Mercado não informado";

    const dataEmissao =
        textoXml(
            infNFe,
            "dhEmi"
        ) || textoXml(
            infNFe,
            "dEmi"
        );

    const itens =
        Array.from(
            documento.getElementsByTagNameNS("*", "det")
        );

    let produtosImportados =
        0;

    let comprasImportadas =
        0;

    itens.forEach(item => {

        const produtoXml =
            item.getElementsByTagNameNS("*", "prod")[0];

        if (!produtoXml) {
            return;
        }

        const nome =
            textoXml(
                produtoXml,
                "xProd"
            );

        if (!nome) {
            return;
        }

        const codigo =
            textoXml(
                produtoXml,
                "cEAN"
            );

        const codigoProduto =
            textoXml(
                produtoXml,
                "cProd"
            );

        const codigoValido =
            codigo &&
            codigo !== "SEM GTIN"
                ? codigo
                : "";

        const quantidade =
            numeroXml(
                produtoXml,
                "qCom"
            );

        const precoUnitario =
            numeroXml(
                produtoXml,
                "vUnCom"
            );

        const total =
            numeroXml(
                produtoXml,
                "vProd"
            );

        const unidade =
            (textoXml(
                produtoXml,
                "uCom"
            ) || "UN")
                .toUpperCase()
                .slice(0, 10);

        let produto =
            produtos.find(itemProduto =>
                codigoValido &&
                String(itemProduto.codigoBarras || "") === codigoValido
            );

        if (!produto) {
            produto =
                produtos.find(itemProduto =>
                    itemProduto.nome
                        .toLocaleLowerCase("pt-BR") ===
                    nome.toLocaleLowerCase("pt-BR")
                );
        }

        if (produto) {
            produto.ultimoPreco =
                Number(produto.precoAtual || 0);
            produto.precoAtual =
                precoUnitario;
            produto.unidade =
                unidade;
            produto.mercado =
                mercado;

            if (
                codigoValido &&
                !produto.codigoBarras
            ) {
                produto.codigoBarras =
                    codigoValido;
            }

            if (
                codigoProduto &&
                !produto.codigoProduto
            ) {
                produto.codigoProduto =
                    codigoProduto;
            }
        } else {
            produto = {
                id:
                    typeof crypto !== "undefined" &&
                    typeof crypto.randomUUID === "function"
                        ? crypto.randomUUID()
                        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                nome,
                categoria: "Outros",
                codigoBarras: codigoValido,
                codigoProduto:
                    codigoProduto || codigoValido,
                ultimoPreco: precoUnitario,
                precoAtual: precoUnitario,
                comprado: false,
                unidade,
                mercado
            };

            produtos.push(produto);
        }

        compras.push({
            id:
                typeof crypto !== "undefined" &&
                typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            produtoId: produto.id,
            nome,
            codigoBarras: codigoValido,
            codigoProduto:
                codigoProduto || codigoValido,
            mercado,
            data: dataEmissao,
            quantidade,
            unidade,
            precoUnitario,
            total
        });

        produtosImportados++;
        comprasImportadas++;

    });

    if (comprasImportadas === 0) {
        throw new Error(
            "Nenhum item de produto foi encontrado no XML."
        );
    }

    salvarDados();
    mostrarProdutos();
    mostrarCompras();

    mostrarMensagem(
        `${produtosImportados} produto(s) e ${comprasImportadas} compra(s) importados.`
    );

}


function mostrarCompras() {

    const container =
        document.getElementById(
            "historicoCompras"
        );

    if (!container) {
        return;
    }

    container.textContent =
        "";

    if (compras.length === 0) {
        container.textContent =
            "Nenhuma compra importada.";
        return;
    }

    compras
        .slice()
        .reverse()
        .forEach(compra => {
            const artigo =
                document.createElement("article");

            artigo.className =
                "compra-importada";

            const titulo =
                document.createElement("strong");

            titulo.textContent =
                compra.nome;

            const detalhe =
                document.createElement("small");

            detalhe.textContent =
                `${compra.quantidade} ${compra.unidade} × ${moeda(compra.precoUnitario)} = ${moeda(compra.total)} | ${compra.mercado}`;

            artigo.appendChild(titulo);
            artigo.appendChild(detalhe);
            container.appendChild(artigo);
        });

}


async function processarArquivoNFe(arquivo) {

    if (!arquivo) {
        return;
    }

    try {
        const extensao =
            String(arquivo.name || "")
                .toLowerCase()
                .split(".")
                .pop();

        if (
            !["mht", "mhtml", "html", "htm"].includes(extensao)
        ) {
            throw new Error(
                "Selecione o arquivo MHT ou HTML salvo pela consulta pública."
            );
        }

        mostrarMensagem(
            `Lendo ${arquivo.name || "cupom público"}...`
        );

        let conteudo =
            "";

        if (
            typeof arquivo.text === "function"
        ) {
            conteudo =
                await arquivo.text();
        }

        if (!conteudo) {
            conteudo =
                await new Promise(
                    (resolver, rejeitar) => {
                        const leitor =
                            new FileReader();

                        leitor.onload =
                            () => resolver(
                                String(leitor.result || "")
                            );

                        leitor.onerror =
                            () => rejeitar(
                                new Error(
                                    "Não foi possível ler o arquivo."
                                )
                            );

                        leitor.readAsText(
                            arquivo,
                            "UTF-8"
                        );
                    }
                );
        }

        if (
            conteudo.length <
            100
        ) {
            throw new Error(
                "O arquivo selecionado está vazio ou não contém um cupom válido."
            );
        }

        importarNFePublica(conteudo);
    } catch (erro) {
        console.error(
            "Erro ao importar NFC-e:",
            erro
        );
        mostrarMensagem(
            erro.message ||
            "Não foi possível importar o cupom público."
        );
    }

}


function registrarServiceWorker() {

    if (
        "serviceWorker" in navigator &&
        (location.protocol === "https:" || location.hostname === "localhost")
    ) {
        navigator.serviceWorker.register("./sw.js")
            .catch(erro => {
                console.error(
                    "Erro ao registrar o service worker:",
                    erro
                );
            });
    }

}


// =====================================================
// FORMATAÇÃO DE PREÇO
// =====================================================

function moeda(valor) {

    return Number(
        valor || 0
    ).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


// =====================================================
// PROTEÇÃO HTML
// =====================================================

function escapar(texto) {

    return String(texto)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


// =====================================================
// MENSAGEM
// =====================================================

function mostrarMensagem(mensagem) {

    const antiga =
        document.getElementById(
            "mensagemApp"
        );


    if (antiga) {

        antiga.remove();

    }


    const div =
        document.createElement(
            "div"
        );


    div.id =
        "mensagemApp";


    div.textContent =
        mensagem;


    div.style.position =
        "fixed";


    div.style.left =
        "50%";


    div.style.bottom =
        "20px";


    div.style.transform =
        "translateX(-50%)";


    div.style.background =
        "#16a34a";


    div.style.color =
        "white";


    div.style.padding =
        "12px 18px";


    div.style.borderRadius =
        "10px";


    div.style.fontWeight =
        "bold";


    div.style.fontSize =
        "13px";


    div.style.zIndex =
        "9999";


    div.style.boxShadow =
        "0 4px 12px rgba(0,0,0,.2)";


    document.body.appendChild(
        div
    );


    setTimeout(
        () => {

            div.remove();

        },
        2200
    );

}


// =====================================================
// MOSTRAR PRODUTOS
// =====================================================

function mostrarProdutos() {

    const modoLista = telaAtual === "lista";
    const container = document.getElementById(
        modoLista ? "listaProdutos" : "catalogoProdutos"
    );


    if (!container) {

        return;

    }


    const campoPesquisa = document.getElementById(
        modoLista ? "pesquisa" : "pesquisaProdutos"
    );


    const termo =
        campoPesquisa
            ? campoPesquisa.value
                .trim()
                .toLowerCase()
            : "";


    let encontrados = produtos.filter(produto => {
        const nome = String(produto.nome || "").toLocaleLowerCase("pt-BR");
        const codigo = String(produto.codigoBarras || "").toLocaleLowerCase("pt-BR");
        const codigoProduto = String(produto.codigoProduto || "").toLocaleLowerCase("pt-BR");
        const categoria = String(produto.categoria || "").toLocaleLowerCase("pt-BR");
        const corresponde =
            nome.includes(termo) ||
            codigo.includes(termo) ||
            codigoProduto.includes(termo) ||
            categoria.includes(termo);

        return corresponde && (!modoLista || lista.includes(produto.id));
    });

    encontrados.sort(
        (a, b) => {
            if (modoLista && a.comprado !== b.comprado) {
                return a.comprado ? 1 : -1;
            }

            return a.nome.localeCompare(
                b.nome,
                "pt-BR"
            );

        }
    );


    container.innerHTML = "";


    if (encontrados.length === 0) {
        const mensagem = modoLista
            ? "Sua lista está vazia. Acesse Produtos para escolher o que vai comprar."
            : "Nenhum produto cadastrado.";
        container.innerHTML = `<p class="lista-vazia">${mensagem}</p>`;
        atualizarResumo();
        return;
    }

    const grupos = Object.create(null);
    encontrados.forEach(produto => {
        const categoria = categorias[produto.categoria]
            ? produto.categoria
            : "Outros";
        if (!grupos[categoria]) {
            grupos[categoria] = [];
        }
        grupos[categoria].push(produto);
    });

    const categoriasExibidas =
        nomesCategorias()
            .filter(categoria =>
                grupos[categoria]
            );

    categoriasExibidas.forEach(categoria => {
        if (!grupos[categoria] || grupos[categoria].length === 0) {
            return;
        }

        const setor = document.createElement("section");
        setor.className = "setor fechado";

        const cabecalho = document.createElement("button");
        cabecalho.type = "button";
        cabecalho.className = "cabecalho-setor";
        cabecalho.innerHTML = `
            <span class="setor-nome">
                <span>${escapar(categorias[categoria] || "📦")}</span>
                <span>${escapar(categoria)}</span>
            </span>
            <span class="setor-quantidade">
                ${grupos[categoria].length}
                <span class="seta">▼</span>
            </span>
        `;

        const conteudo = document.createElement("div");
        conteudo.className = "conteudo-setor";
        grupos[categoria].forEach(produto => {
            conteudo.appendChild(criarProdutoElemento(produto, modoLista));
        });

        cabecalho.setAttribute("aria-expanded", "false");
        const indiceCategoria =
            categoriasExibidas.indexOf(categoria);

        conteudo.id =
            `conteudo-secao-${indiceCategoria}`;

        cabecalho.setAttribute(
            "aria-controls",
            conteudo.id
        );

        cabecalho.addEventListener("click", () => {
            setor.classList.toggle("fechado");
            cabecalho.setAttribute(
                "aria-expanded",
                String(!setor.classList.contains("fechado"))
            );
        });

        setor.appendChild(cabecalho);
        setor.appendChild(conteudo);
        container.appendChild(setor);
    });

    atualizarResumo();

}


// =====================================================
// CRIAR PRODUTO NA TELA
// =====================================================

function criarProdutoElemento(produto, modoLista) {

    const item = document.createElement("article");
    const estaNaLista = lista.includes(produto.id);

    item.className = `produto ${modoLista ? "produto-lista" : "produto-catalogo"}${modoLista && produto.comprado ? " comprado" : ""}`;


    item.innerHTML = `
        ${modoLista ? `
            <button class="check ${produto.comprado ? "marcado" : ""}"
                type="button" title="Marcar como comprado">
                ${produto.comprado ? "✓" : ""}
            </button>
        ` : ""}

        <div class="produto-info">
            <strong>${escapar(produto.nome)}</strong>
            <small>${produto.codigoBarras
                ? `🏷️ ${escapar(produto.codigoBarras)}`
                : "Sem código de barras"}</small>
            ${produto.codigoProduto
                ? `<small>Código do produto: ${escapar(produto.codigoProduto)}</small>`
                : ""}
            ${produto.codigoFiscal
                ? `<small>Código interno do cupom: ${escapar(produto.codigoFiscal)}</small>`
                : ""}
            <small>Unidade: ${escapar(produto.unidade || "UN")}</small>
        </div>

        <div class="precos">
            <div>
                <span>Último</span>
                <strong>${moeda(produto.ultimoPreco)}</strong>
            </div>
            <div>
                <span>Atual</span>
                <strong class="preco-atual">${moeda(produto.precoAtual)}</strong>
            </div>
        </div>

        <button
            class="btn-editar"
            type="button"
            title="Editar produto">✏️
        </button>

        <button
            class="btn-excluir-produto"
            type="button"
            title="Excluir produto">🗑️
        </button>

        <div class="produto-acoes">
            ${modoLista
                ? `<button class="btn-remover-lista" type="button">Remover da lista</button>`
                : `<button class="btn-alternar-lista ${estaNaLista ? "selecionado" : ""}" type="button">
                    ${estaNaLista ? "✓ Na lista de compras" : "+ Adicionar à lista"}
                   </button>`}
        </div>
    `;


    const botaoCheck =
        item.querySelector(".check");

    if (botaoCheck) {
        botaoCheck.addEventListener("click", () => {
            alternarComprado(produto.id);
        });
    }


    const botaoEditar =
        item.querySelector(".btn-editar");
    botaoEditar.addEventListener("click", () => {
        editarPreco(produto.id);
    });

    const botaoExcluir =
        item.querySelector(".btn-excluir-produto");

    botaoExcluir.addEventListener("click", () => {
        excluirProduto(produto.id);
    });

    const botaoLista = item.querySelector(
        ".btn-alternar-lista, .btn-remover-lista"
    );
    botaoLista.addEventListener("click", () => {
        alternarNaLista(produto.id);
    });

    return item;

}


// =====================================================
// RESUMO
// =====================================================

function atualizarResumo() {

    const total =
        document.getElementById(
            "totalProdutos"
        );

    const totalNaLista =
        document.getElementById(
            "totalNaLista"
        );

    const totalProdutosNaLista =
        document.getElementById(
            "totalProdutosNaLista"
        );

    const comprados =
        document.getElementById(
            "totalComprados"
        );


    if (total) {

        total.textContent =
            produtos.length;

    }

    if (totalNaLista) {

        totalNaLista.textContent =
            lista.length;

    }

    if (totalProdutosNaLista) {

        totalProdutosNaLista.textContent =
            lista.length;

    }

    if (comprados) {

        comprados.textContent = produtos.filter(
            produto => lista.includes(produto.id) && produto.comprado
        ).length;

    }

}


// =====================================================
// MARCAR COMO COMPRADO
// =====================================================

function alternarComprado(
    id
) {

    const produto =
        produtos.find(
            produto =>
                produto.id === id
        );


    if (!produto || !lista.includes(produto.id)) {
        return;
    }

    produto.comprado = !produto.comprado;


    salvarDados();


    mostrarProdutos();

}


// =====================================================
// DESMARCAR TODOS
// =====================================================

function desmarcarTodos() {

    produtos
        .filter(produto => lista.includes(produto.id))
        .forEach(produto => {
            produto.comprado = false;
        });


    salvarDados();


    mostrarProdutos();


    mostrarMensagem(
        "Marcações limpas."
    );

}


function alternarNaLista(id) {

    const produto = produtos.find(item => item.id === id);

    if (!produto) {
        return;
    }

    if (lista.includes(id)) {
        lista = lista.filter(itemId => itemId !== id);
        produto.comprado = false;
        mostrarMensagem("Produto removido da lista de compras.");
    } else {
        lista.push(id);
        produto.comprado = false;
        mostrarMensagem("Produto adicionado à lista de compras.");
    }

    salvarDados();
    mostrarProdutos();

}


// =====================================================
// ABRIR CADASTRO
// =====================================================

function abrirCadastro() {

    mostrarTela("cadastro");


    const categoria =
        document.getElementById(
            "categoriaProduto"
        );


    if (categoria) {

        categoria.value =
            "Mercearia";

    }

    const unidade =
        document.getElementById(
            "unidadeProduto"
        );

    if (unidade) {
        unidade.value =
            "UN";
    }

    preencherCategorias();

    setTimeout(
        () => {

            const nome =
                document.getElementById(
                    "nomeProduto"
                );


            if (nome) {

                nome.focus();

            }

        },
        100
    );

}


// =====================================================
// FECHAR CADASTRO
// =====================================================

function fecharCadastro() {

    mostrarTela("lista");

}


// =====================================================
// SALVAR NOVO PRODUTO
// =====================================================

function salvarNovoProduto() {

    const campoNome =
        document.getElementById(
            "nomeProduto"
        );


    const campoCategoria =
        document.getElementById(
            "categoriaProduto"
        );


    const campoCodigo =
        document.getElementById(
            "codigoBarras"
        );

    const campoCodigoProduto =
        document.getElementById(
            "codigoProduto"
        );


    const campoUltimo =
        document.getElementById(
            "ultimoPreco"
        );


    const campoAtual =
        document.getElementById(
            "precoAtual"
        );


    const nome =
        campoNome.value.trim();


    const categoria =
        campoCategoria.value ||
        "Outros";


    const codigo =
        campoCodigo.value.trim();

    const codigoProduto =
        campoCodigoProduto
            ? campoCodigoProduto.value.trim()
            : "";


    const ultimo =
        Number(
            String(
                campoUltimo.value || 0
            ).replace(
                ",",
                "."
            )
        );


    const atual =
        Number(
            String(
                campoAtual.value || 0
            ).replace(
                ",",
                "."
            )
        );


    if (
        !Number.isFinite(ultimo) ||
        !Number.isFinite(atual) ||
        ultimo < 0 ||
        atual < 0
    ) {

        mostrarMensagem(
            "Os preços devem ser números maiores ou iguais a zero."
        );

        (!Number.isFinite(ultimo) || ultimo < 0
            ? campoUltimo
            : campoAtual
        ).focus();

        return;

    }


    if (!nome) {

        mostrarMensagem(
            "Digite o nome do produto."
        );

        campoNome.focus();

        return;

    }


    const duplicado =
        produtos.find(
            produto =>
                produto.nome
                    .toLowerCase() ===
                nome.toLowerCase()
        );


    if (duplicado) {

        mostrarMensagem(
            "Esse produto já está cadastrado."
        );

        return;

    }


    if (
        codigo &&
        produtos.some(
            produto =>
                String(
                    produto.codigoBarras
                ) === codigo
        )
    ) {

        mostrarMensagem(
            "Esse código de barras já está cadastrado."
        );

        return;

    }

    if (
        codigoProduto &&
        produtos.some(
            produto =>
                String(
                    produto.codigoProduto || ""
                ).toLocaleLowerCase("pt-BR") ===
                codigoProduto.toLocaleLowerCase("pt-BR")
        )
    ) {

        mostrarMensagem(
            "Esse código do produto já está cadastrado."
        );

        return;

    }


    const novoProduto = {

        id: typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,

        nome: nome,

        categoria:
            categorias[categoria]
                ? categoria
                : "Outros",

        codigoBarras:
            codigo,

        codigoProduto:
            codigoProduto,

        ultimoPreco:
            Number.isFinite(ultimo)
                ? ultimo
                : 0,

        precoAtual:
            Number.isFinite(atual)
                ? atual
                : 0,

        comprado: false,

        unidade:
            document.getElementById("unidadeProduto").value ||
            "UN",

        mercado: ""

    };


    produtos.push(
        novoProduto
    );


    salvarDados();


    limparFormulario();


    mostrarTela("produtos");


    mostrarMensagem(
        "Produto cadastrado. Você pode adicioná-lo à sua lista de compras."
    );

}


// =====================================================
// LIMPAR FORMULÁRIO
// =====================================================

function limparFormulario() {

    const nome =
        document.getElementById(
            "nomeProduto"
        );


    const codigo =
        document.getElementById(
            "codigoBarras"
        );

    const codigoProduto =
        document.getElementById(
            "codigoProduto"
        );


    const ultimo =
        document.getElementById(
            "ultimoPreco"
        );


    const atual =
        document.getElementById(
            "precoAtual"
        );


    const categoria =
        document.getElementById(
            "categoriaProduto"
        );


    if (nome) {

        nome.value = "";

    }


    if (codigo) {

        codigo.value = "";

    }

    if (codigoProduto) {

        codigoProduto.value = "";

    }


    if (ultimo) {

        ultimo.value = "";

    }


    if (atual) {

        atual.value = "";

    }


    if (categoria) {

        categoria.value =
            "Mercearia";

    }

    const unidade =
        document.getElementById(
            "unidadeProduto"
        );

    if (unidade) {
        unidade.value =
            "UN";
    }

}


// =====================================================
// EDITAR PRODUTO
// =====================================================

function editarPreco(id) {

    const produto =
        produtos.find(
            produto =>
                String(produto.id) === String(id)
        );


    if (!produto) {

        mostrarMensagem(
            "Produto não encontrado."
        );

        return;

    }


    produtoEditandoId =
        id;


    const modal =
        document.getElementById(
            "modalPreco"
        );


    const campoNome =
        document.getElementById(
            "editarNomeProduto"
        );

    const campoCategoria =
        document.getElementById(
            "editarCategoriaProduto"
        );

    const campoCodigo =
        document.getElementById(
            "editarCodigoBarras"
        );

    const campoCodigoProduto =
        document.getElementById(
            "editarCodigoProduto"
        );

    const campoUnidade =
        document.getElementById(
            "editarUnidadeProduto"
        );

    const campoUltimo =
        document.getElementById(
            "editarUltimoPreco"
        );

    const campoAtual =
        document.getElementById(
            "editarPrecoAtual"
        );


    if (!modal) {

        mostrarMensagem(
            "Não foi possível abrir a edição."
        );

        return;

    }


    preencherOpcoesCategorias(
        campoCategoria,
        produto.categoria
    );

    if (campoNome) {
        campoNome.value =
            produto.nome;
    }

    if (campoCodigo) {
        campoCodigo.value =
            produto.codigoBarras || "";
    }

    if (campoCodigoProduto) {
        campoCodigoProduto.value =
            produto.codigoProduto || "";
    }

    if (campoUnidade) {
        campoUnidade.value =
            produto.unidade || "UN";
    }

    if (campoUltimo) {
        campoUltimo.value =
            Number(produto.ultimoPreco || 0).toFixed(2);
    }

    if (campoAtual) {
        campoAtual.value =
            Number(produto.precoAtual || 0).toFixed(2);
    }


    modal.classList.remove(
        "oculto"
    );


    setTimeout(
        () => {

            if (campoNome) {

                campoNome.focus();

                campoNome.select();

            }

        },
        100
    );

}


function excluirProduto(id) {

    const indice =
        produtos.findIndex(
            produto =>
                String(produto.id) === String(id)
        );

    if (indice < 0) {
        mostrarMensagem(
            "Produto não encontrado."
        );
        return;
    }

    const produto =
        produtos[indice];

    const confirmado =
        window.confirm(
            `Excluir "${produto.nome}"? O produto será removido da lista e do histórico de compras.`
        );

    if (!confirmado) {
        return;
    }

    produtos.splice(
        indice,
        1
    );

    lista =
        lista.filter(
            itemId =>
                String(itemId) !== String(id)
        );

    compras =
        compras.filter(
            compra =>
                String(compra.produtoId || "") !== String(id)
        );

    if (
        produtoEditandoId !== null &&
        String(produtoEditandoId) === String(id)
    ) {
        fecharPreco();
    }

    salvarDados();
    mostrarProdutos();
    mostrarCompras();
    atualizarResumo();

    mostrarMensagem(
        "Produto excluído."
    );

}


// =====================================================
// SALVAR PRODUTO EDITADO
// =====================================================

function salvarEdicaoProduto() {

    if (
        produtoEditandoId === null
    ) {

        return;

    }


    const produto =
        produtos.find(
            produto =>
                String(produto.id) === String(produtoEditandoId)
        );


    if (!produto) {

        fecharPreco();

        return;

    }


    const campoNome =
        document.getElementById("editarNomeProduto");

    const campoCategoria =
        document.getElementById("editarCategoriaProduto");

    const campoCodigo =
        document.getElementById("editarCodigoBarras");

    const campoCodigoProduto =
        document.getElementById("editarCodigoProduto");

    const campoUnidade =
        document.getElementById("editarUnidadeProduto");

    const campoUltimo =
        document.getElementById("editarUltimoPreco");

    const campoAtual =
        document.getElementById("editarPrecoAtual");

    const nome =
        campoNome
            ? campoNome.value.trim()
            : "";

    const codigo =
        campoCodigo
            ? campoCodigo.value.trim()
            : "";

    const codigoProduto =
        campoCodigoProduto
            ? campoCodigoProduto.value.trim()
            : "";

    const ultimo =
        Number(
            campoUltimo
                ? String(campoUltimo.value || "").replace(",", ".")
                : 0
        );

    const atual =
        Number(
            campoAtual
                ? String(campoAtual.value || "").replace(",", ".")
                : 0
        );

    if (!nome) {
        mostrarMensagem("Digite o nome do produto.");
        if (campoNome) {
            campoNome.focus();
        }
        return;
    }

    if (
        !Number.isFinite(ultimo) ||
        !Number.isFinite(atual) ||
        ultimo < 0 ||
        atual < 0
    ) {
        mostrarMensagem("Os preços devem ser números maiores ou iguais a zero.");
        return;
    }

    const nomeDuplicado =
        produtos.find(item =>
            item.id !== produto.id &&
            item.nome.toLocaleLowerCase("pt-BR") ===
            nome.toLocaleLowerCase("pt-BR")
        );

    if (nomeDuplicado) {
        mostrarMensagem("Esse nome já está cadastrado.");
        return;
    }

    const codigoDuplicado =
        codigo &&
        produtos.find(item =>
            item.id !== produto.id &&
            String(item.codigoBarras || "") === codigo
        );

    if (codigoDuplicado) {
        mostrarMensagem("Esse código de barras já está cadastrado.");
        return;
    }

    const codigoProdutoDuplicado =
        codigoProduto &&
        produtos.find(item =>
            item.id !== produto.id &&
            String(item.codigoProduto || "").toLocaleLowerCase("pt-BR") ===
            codigoProduto.toLocaleLowerCase("pt-BR")
        );

    if (codigoProdutoDuplicado) {
        mostrarMensagem("Esse código do produto já está cadastrado.");
        return;
    }

    produto.nome =
        nome;

    produto.categoria =
        campoCategoria &&
        categorias[campoCategoria.value]
            ? campoCategoria.value
            : "Outros";

    produto.codigoBarras =
        codigo;

    produto.codigoProduto =
        codigoProduto;

    produto.unidade =
        campoUnidade &&
        campoUnidade.value
            ? campoUnidade.value
            : "UN";

    produto.ultimoPreco =
        ultimo;

    produto.precoAtual =
        atual;


    salvarDados();


    fecharPreco();


    mostrarProdutos();


    mostrarMensagem(
        "Produto atualizado."
    );

}


// =====================================================
// FECHAR PREÇO
// =====================================================

function fecharPreco() {

    const modal =
        document.getElementById(
            "modalPreco"
        );


    if (modal) {

        modal.classList.add(
            "oculto"
        );

    }


    produtoEditandoId =
        null;

}


// =====================================================
// PESQUISA
// =====================================================

function configurarPesquisa() {

    const pesquisa =
        document.getElementById(
            "pesquisa"
        );

    const pesquisaProdutos =
        document.getElementById(
            "pesquisaProdutos"
        );

    if (!pesquisa && !pesquisaProdutos) {

        return;

    }

    [pesquisa, pesquisaProdutos]
        .filter(Boolean)
        .forEach(campo => {
            campo.addEventListener("input", mostrarProdutos);
        });

}


// =====================================================
// SCANNER
// =====================================================

async function abrirScanner() {

    const modal =
        document.getElementById(
            "modalScanner"
        );


    const status =
        document.getElementById(
            "statusScanner"
        );


    const video =
        document.getElementById(
            "videoScanner"
        );


    if (!modal) {

        return;

    }


    modal.classList.remove(
        "oculto"
    );


    if (status) {

        status.textContent =
            "Solicitando acesso à câmera...";

    }


    try {

        if (!("BarcodeDetector" in window)) {
            throw new Error("BarcodeDetector indisponível");
        }

        const formatos =
            await BarcodeDetector.getSupportedFormats();

        leitor = new BarcodeDetector({
            formats: formatos
        });

        scannerAtivo = true;

        const stream =
            await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: {
                        ideal: "environment"
                    }
                },
                audio: false
            });

        video.srcObject = stream;
        await video.play();

        async function detectarCodigo() {

            if (!scannerAtivo) {
                return;
            }

            try {
                const resultados =
                    await leitor.detect(video);

                if (resultados.length > 0) {
                    processarCodigo(
                        resultados[0].rawValue
                    );
                    return;
                }
            } catch (erro) {
                console.error(
                    "Erro ao detectar código:",
                    erro
                );
            }

            requestAnimationFrame(detectarCodigo);

        }

        requestAnimationFrame(detectarCodigo);


    } catch (erro) {

        console.error(
            erro
        );


        if (status) {

            status.textContent =
                "Não foi possível acessar a câmera. Abra em um servidor HTTP/HTTPS e permita o uso da câmera.";

        }

        mostrarMensagem(
            "Scanner indisponível neste ambiente."
        );

    }

}


// =====================================================
// PROCESSAR CÓDIGO
// =====================================================

function processarCodigo(
    codigo
) {

    const codigoLimpo =
        String(codigo)
            .trim();


    const produto =
        produtos.find(
            produto =>
                String(
                    produto.codigoBarras || ""
                ).trim() ===
                codigoLimpo
        );


    if (!produto) {

        const status =
            document.getElementById(
                "statusScanner"
            );


        if (status) {

            status.textContent =
                "Código não cadastrado.";

        }


        setTimeout(
            () => {

                fecharScanner();

                abrirCadastro();


                const campo =
                    document.getElementById(
                        "codigoBarras"
                    );


                if (campo) {

                    campo.value =
                        codigoLimpo;

                }


                mostrarMensagem(
                    "Código não cadastrado. Complete o cadastro do produto."
                );

            },
            800
        );


        return;

    }

    if (!lista.includes(produto.id)) {
        lista.push(produto.id);
    }

    produto.comprado = true;


    salvarDados();


    mostrarProdutos();


    const status =
        document.getElementById(
            "statusScanner"
        );


    if (status) {

        status.textContent =
            `✓ ${produto.nome} marcado como comprado.`;

    }


    setTimeout(
        fecharScanner,
        900
    );

}


// =====================================================
// FECHAR SCANNER
// =====================================================

function fecharScanner() {

    scannerAtivo =
        false;


    if (leitor) {

        try {

            leitor.reset();

        } catch (erro) {

            console.log(
                erro
            );

        }


        leitor =
            null;

    }


    const video =
        document.getElementById(
            "videoScanner"
        );


    if (
        video &&
        video.srcObject
    ) {

        video.srcObject
            .getTracks()
            .forEach(
                track =>
                    track.stop()
            );


        video.srcObject =
            null;

    }


    const modal =
        document.getElementById(
            "modalScanner"
        );


    if (modal) {

        modal.classList.add(
            "oculto"
        );

    }

}


// =====================================================
// FECHAR MODAIS AO CLICAR FORA
// =====================================================

function configurarModais() {

    const modalCadastro =
        document.getElementById(
            "modalCadastro"
        );


    const modalPreco =
        document.getElementById(
            "modalPreco"
        );


    const modalScanner =
        document.getElementById(
            "modalScanner"
        );


    if (modalCadastro) {

        modalCadastro.addEventListener(
            "click",
            evento => {

                if (
                    evento.target ===
                    modalCadastro
                ) {

                    fecharCadastro();

                }

            }
        );

    }


    if (modalPreco) {

        modalPreco.addEventListener(
            "click",
            evento => {

                if (
                    evento.target ===
                    modalPreco
                ) {

                    fecharPreco();

                }

            }
        );

    }


    if (modalScanner) {

        modalScanner.addEventListener(
            "click",
            evento => {

                if (
                    evento.target ===
                    modalScanner
                ) {

                    fecharScanner();

                }

            }
        );

    }

}


// =====================================================
// INICIALIZAÇÃO
// =====================================================

function mostrarTela(nomeTela) {

    const telaLista = document.getElementById("telaLista");
    const telaProdutos = document.getElementById("telaProdutos");
    const telaCadastro = document.getElementById("telaCadastro");
    const telaCompras = document.getElementById("telaCompras");
    const telaCategorias = document.getElementById("telaCategorias");
    const botoes = document.querySelectorAll(".nav-item");

    const telaNormalizada =
        nomeTela === "secoes"
            ? "categorias"
            : nomeTela;

    telaAtual = telaNormalizada;
    const listaAtiva = telaNormalizada === "lista";
    const produtosAtiva = telaNormalizada === "produtos";
    const cadastroAtivo = telaNormalizada === "cadastro";
    const comprasAtiva = telaNormalizada === "compras";
    const categoriasAtiva = telaNormalizada === "categorias";

    if (telaLista) {
        telaLista.classList.toggle("ativa", listaAtiva);
    }

    if (telaProdutos) {
        telaProdutos.classList.toggle("ativa", produtosAtiva);
    }

    if (telaCadastro) {
        telaCadastro.classList.toggle("ativa", cadastroAtivo);
    }

    if (telaCompras) {
        telaCompras.classList.toggle("ativa", comprasAtiva);
    }

    if (telaCategorias) {
        telaCategorias.classList.toggle("ativa", categoriasAtiva);
    }

    botoes.forEach(botao => {
        const texto = botao.textContent || "";
        const ativa =
            (telaNormalizada === "lista" && texto.includes("Lista")) ||
            (telaNormalizada === "produtos" && texto.includes("Produtos")) ||
            (telaNormalizada === "cadastro" && texto.includes("Novo")) ||
            (telaNormalizada === "compras" && texto.includes("Compras")) ||
            (telaNormalizada === "categorias" && texto.includes("Seções"));

        botao.classList.toggle("active", ativa);
    });

    if (listaAtiva || produtosAtiva) {
        mostrarProdutos();
    }

    if (comprasAtiva) {
        mostrarCompras();
    }

    if (categoriasAtiva) {
        mostrarCategorias();
    }

}

function iniciarAplicativo() {

    carregarDados();

    preencherCategorias();

    configurarPesquisa();

    configurarModais();

    registrarServiceWorker();

    const arquivoNFe =
        document.getElementById(
            "arquivoNFe"
        );

    if (arquivoNFe) {
        arquivoNFe.addEventListener(
            "change",
            evento => {
                processarArquivoNFe(
                    evento.target.files &&
                    evento.target.files[0]
                );
                evento.target.value =
                    "";
            }
        );
    }

    mostrarProdutos();
    mostrarCompras();
    mostrarCategorias();

    mostrarTela("lista");

}


// =====================================================
// INICIAR QUANDO A PÁGINA ESTIVER PRONTA
// =====================================================

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarAplicativo
    );

} else {

    iniciarAplicativo();

}