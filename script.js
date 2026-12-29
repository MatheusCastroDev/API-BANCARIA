const API = "https://brasilapi.com.br/api/banks/v1";
const lista = document.getElementById("lista");
const busca = document.getElementById("busca");
const ordem = document.getElementById("ordem");
const contagem = document.getElementById("contagem");
const aviso = document.getElementById("aviso");

let bancos = [];

function normalizar(s) {
    return String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function celula(texto, termo) {
    const td = document.createElement("td");
    const valor = texto === null || texto === undefined || texto === "" ? "—" : String(texto);
    const i = termo ? normalizar(valor).indexOf(termo) : -1;
    if (i < 0) {
        td.textContent = valor;
    } else {
        const marca = document.createElement("mark");
        marca.textContent = valor.slice(i, i + termo.length);
        td.append(valor.slice(0, i), marca, valor.slice(i + termo.length));
    }
    return td;
}

function ordenar(itens, campo) {
    return [...itens].sort((a, b) => {
        if (campo === "code") {
            const x = a.code ?? Infinity, y = b.code ?? Infinity;
            return x === y ? 0 : x < y ? -1 : 1;
        }
        return String(a[campo] ?? "").localeCompare(String(b[campo] ?? ""), "pt-BR");
    });
}

function desenhar() {
    const termo = normalizar(busca.value.trim());
    const filtrados = bancos.filter(b =>
        !termo || [b.name, b.fullName, b.code, b.ispb].some(v => normalizar(v).includes(termo)));
    const itens = ordenar(filtrados, ordem.value);

    lista.replaceChildren();
    for (const b of itens) {
        const tr = document.createElement("tr");
        // Mesmos campos do foreach do PHP: code, name, ispb, fullName
        tr.append(celula(b.code, termo), celula(b.name, termo), celula(b.ispb, termo), celula(b.fullName, termo));
        lista.appendChild(tr);
    }

    contagem.textContent = termo
        ? `${itens.length} de ${bancos.length} bancos`
        : `${bancos.length} bancos`;
    aviso.className = "aviso";
    aviso.textContent = itens.length ? "" : "Nenhum banco encontrado. Tente outro nome, código ou ISPB.";
}

async function carregar() {
    try {
        const r = await fetch(API);
        if (!r.ok) throw new Error("falha");
        bancos = await r.json();
        desenhar();
    } catch {
        contagem.textContent = "";
        aviso.className = "aviso erro";
        aviso.textContent = "Não foi possível carregar a lista. Verifique sua conexão e recarregue a página.";
    }
}

busca.addEventListener("input", desenhar);
ordem.addEventListener("change", desenhar);

carregar();