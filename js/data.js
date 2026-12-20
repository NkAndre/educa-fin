export const LESSONS = [
    {
        id: "educacao-financeira",
        category: "FUNDAMENTOS",
        icon: "fa-wallet",
        title: "Educação financeira",
        summary: "Cuidar do dinheiro começa por separar o que você ganha do que você gasta e entender a diferença entre necessidade e impulso.",
        xp: 25,
        question: "Qual é o primeiro passo saudável ao receber uma renda ou mesada?",
        options: [
            "Gastar tudo nos primeiros dias e ajustar depois",
            "Registrar quanto entra e planejar limites antes de gastar",
            "Ignorar pequenos gastos do dia a dia"
        ],
        correctIndex: 1
    },
    {
        id: "orcamento-pessoal",
        category: "PLANEJAMENTO",
        icon: "fa-chart-pie",
        title: "Orçamento pessoal",
        summary: "Um orçamento simples ajuda você a enxergar quanto sobra para metas e evita que as despesas ultrapassem sua renda mensal.",
        xp: 25,
        question: "O que acontece quando suas despesas mensais superam sua renda?",
        options: [
            "Você cria margem automática para investimentos",
            "Seu saldo fica negativo e você perde capacidade de cumprir metas",
            "O orçamento se equilibra sozinho no mês seguinte"
        ],
        correctIndex: 1
    },
    {
        id: "juros-porcentagem",
        category: "MATEMÁTICA FINANCEIRA",
        icon: "fa-percent",
        title: "Juros e porcentagem",
        summary: "Parcelar ou pegar crédito com juros aumenta o valor final pago. Entender percentuais evita compras que parecem baratas no curto prazo.",
        xp: 30,
        question: "Em uma compra parcelada com juros, o valor total pago ao final tende a ser:",
        options: [
            "Menor que o preço à vista",
            "Igual ao preço de etiqueta sem acréscimos",
            "Maior do que o valor original à vista"
        ],
        correctIndex: 2
    }
];

export const CHALLENGES = [
    {
        id: "economia-mensal",
        type: "savings",
        category: "RESERVA E METAS",
        icon: "fa-piggy-bank",
        title: "Desafio da economia",
        description: "Defina quanto você pretende guardar neste mês e veja como isso se compara ao seu saldo simulado.",
        xp: 50
    },
    {
        id: "consumo-consciente",
        type: "conscious",
        category: "HÁBITOS DE CONSUMO",
        icon: "fa-cart-shopping",
        title: "Consumo consciente",
        description: "Identifique um gasto por impulso que você pode evitar e escolha uma alternativa mais inteligente.",
        xp: 30
    },
    {
        id: "planejamento-orcamento",
        type: "budget",
        category: "ORÇAMENTO",
        icon: "fa-coins",
        title: "Planejamento financeiro",
        description: "Distribua 100% da sua renda simulada entre necessidades, desejos e reserva/objetivos.",
        xp: 40
    }
];