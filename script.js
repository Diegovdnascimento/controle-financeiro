const form = document.getElementById("formTransacao");
const descricaoInput = document.getElementById("descricao");
const valorInput = document.getElementById("valor");
const tipoInput = document.getElementById("tipo");
const categoriaInput = document.getElementById("categoria");
const dataInput = document.getElementById("data");

const saldoElemento = document.getElementById("saldo");
const receitasElemento = document.getElementById("receitas");
const despesasElemento = document.getElementById("despesas");
const aportesMesElemento = document.getElementById("aportesMes");
const totalInvestidoElemento = document.getElementById("totalInvestido");
const patrimonioElemento = document.getElementById("patrimonio");

const listaTransacoes = document.getElementById("listaTransacoes");
const btnTema = document.getElementById("btnTema");
const filtroMesInput = document.getElementById("filtroMes");

let transacoes = [];
let mesSelecionado = "";
let grafico;

const nomesCategorias = {
    alimentacao: "Alimentação",
    transporte: "Transporte",
    estudos: "Estudos",
    lazer: "Lazer",
    salario: "Salário",
    investimentos: "Investimentos",
    outros: "Outros"
};

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    const novaData = new Date(`${data}T00:00:00`);

    return novaData.toLocaleDateString("pt-BR");
}

function obterTransacoesFiltradas() {
    return mesSelecionado
        ? transacoes.filter(function(transacao) {
            return transacao.data.startsWith(mesSelecionado);
        })
        : transacoes;
}

function atualizarResumo() {
    let totalReceitas = 0;
    let totalDespesas = 0;
    let totalInvestido = 0;

    const transacoesFiltradas = obterTransacoesFiltradas();

    transacoesFiltradas.forEach(function(transacao) {
        if (transacao.tipo === "receita") {
            totalReceitas += transacao.valor;
        }

        if (transacao.tipo === "despesa") {
            totalDespesas += transacao.valor;
        }

        if (transacao.tipo === "investimento") {
            totalInvestido += transacao.valor;
        }
    });

    const saldo = totalReceitas - totalDespesas - totalInvestido;
    const patrimonio = saldo + totalInvestido;

    saldoElemento.textContent = formatarMoeda(saldo);
    receitasElemento.textContent = formatarMoeda(totalReceitas);
    despesasElemento.textContent = formatarMoeda(totalDespesas);
    aportesMesElemento.textContent = formatarMoeda(totalInvestido);
    totalInvestidoElemento.textContent = formatarMoeda(totalInvestido);
    patrimonioElemento.textContent = formatarMoeda(patrimonio);
}

function renderizarTransacoes() {
    listaTransacoes.innerHTML = "";

    const transacoesFiltradas = obterTransacoesFiltradas();

    if (transacoesFiltradas.length === 0) {
        const itemVazio = document.createElement("li");

        itemVazio.classList.add("historico-vazio");
        itemVazio.textContent = "Nenhuma transação encontrada.";
        listaTransacoes.appendChild(itemVazio);
        return;
    }

    transacoesFiltradas.forEach(function(transacao) {
        const li = document.createElement("li");
        const detalhes = document.createElement("span");
        const valor = document.createElement("span");
        const botaoRemover = document.createElement("button");
        const indiceTransacao = transacoes.indexOf(transacao);

        detalhes.textContent = `${transacao.descricao} (${nomesCategorias[transacao.categoria] || transacao.categoria}) - ${formatarData(transacao.data)}`;

        valor.classList.add("valor", transacao.tipo);
        valor.textContent = formatarMoeda(transacao.valor);

        botaoRemover.type = "button";
        botaoRemover.setAttribute("aria-label", "Remover transação");
        botaoRemover.textContent = "×";
        botaoRemover.addEventListener("click", function() {
            removerTransacao(indiceTransacao);
        });

        li.appendChild(detalhes);
        li.appendChild(valor);
        li.appendChild(botaoRemover);
        listaTransacoes.appendChild(li);
    });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const descricao = descricaoInput.value.trim();
    const valor = Number(valorInput.value);
    const tipo = tipoInput.value;
    const categoria = categoriaInput.value;
    const data = dataInput.value;

    if (
        descricao === "" ||
        !Number.isFinite(valor) ||
        valor <= 0 ||
        tipo === "" ||
        categoria === "" ||
        data === ""
    ) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const novaTransacao = {
        descricao: descricao,
        valor: valor,
        tipo: tipo,
        categoria: categoria,
        data: data
    };

    transacoes.push(novaTransacao);

    salvarTransacoes();

    form.reset();

    atualizarResumo();
    renderizarTransacoes();
    atualizarGrafico();
});

function removerTransacao(index) {
    transacoes.splice(index, 1);

    salvarTransacoes();

    atualizarResumo();
    renderizarTransacoes();
    atualizarGrafico();
}

function salvarTransacoes() {
    localStorage.setItem("transacoes", JSON.stringify(transacoes));
}

function carregarTransacoes() {
    const dados = localStorage.getItem("transacoes");

    if (dados) {
        try {
            const transacoesSalvas = JSON.parse(dados);

            transacoes = Array.isArray(transacoesSalvas) ? transacoesSalvas : [];
        } catch (erro) {
            transacoes = [];
            localStorage.removeItem("transacoes");
        }
    }

    atualizarResumo();
    renderizarTransacoes();
    atualizarGrafico();
}

btnTema.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        btnTema.textContent = "Modo claro";
        localStorage.setItem("tema", "dark");
    } else {
        btnTema.textContent = "Modo escuro";
        localStorage.setItem("tema", "light");
    }
});

const temaSalvo = localStorage.getItem("tema");

if (temaSalvo === "dark") {
    document.body.classList.add("dark");
    btnTema.textContent = "Modo claro";
}

function atualizarGrafico() {
    const ctx = document.getElementById("graficoFinanceiro");
    const chartDisponivel = typeof Chart !== "undefined";

    let receitas = 0;
    let despesas = 0;
    let investimentos = 0;

    const transacoesFiltradas = obterTransacoesFiltradas();

    transacoesFiltradas.forEach(function(transacao) {
        if (transacao.tipo === "receita") {
            receitas += transacao.valor;
        }

        if (transacao.tipo === "despesa") {
            despesas += transacao.valor;
        }

        if (transacao.tipo === "investimento") {
            investimentos += transacao.valor;
        }
    });

    if (grafico) {
        grafico.destroy();
    }

    if (!chartDisponivel) {
        return;
    }

    grafico = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Receitas", "Despesas", "Investimentos"],
            datasets: [{
                data: [receitas, despesas, investimentos],
                backgroundColor: ["#16a34a", "#dc2626", "#3b82f6"],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        boxWidth: 12,
                        boxHeight: 12,
                        padding: 18,
                        usePointStyle: true
                    }
                }
            },
            cutout: "68%"
        }
    });
}

filtroMesInput.addEventListener("change", function() {
    mesSelecionado = filtroMesInput.value;

    atualizarResumo();
    renderizarTransacoes();
    atualizarGrafico();
});

carregarTransacoes();
