// ==========================================
// EDUCAFIN - EXPORTAÇÃO DE EXTRATO EM PDF
// ==========================================

function exportExpensesPdf() {
    if (!currentUser) {
        showToast("Faça login para exportar o extrato.");
        return;
    }

    const jspdfLib = window.jspdf;
    if (!jspdfLib || !jspdfLib.jsPDF) {
        showToast("Biblioteca de PDF não carregada. Verifique sua conexão.");
        return;
    }

    const { jsPDF } = jspdfLib;
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    let y = 18;

    const ensureSpace = (needed = 12) => {
        if (y + needed > pageHeight - 16) {
            doc.addPage();
            y = 18;
        }
    };

    const income = Number(currentUser.income) || 0;
    const totalExpenses = calculateExpenses();
    const balance = calculateBalance();
    const pctUsed = income > 0 ? Math.min(Math.round((totalExpenses / income) * 100), 100) : 0;
    const issuedAt = new Date().toLocaleString("pt-BR");

    // Cabeçalho
    doc.setFillColor(35, 123, 98);
    doc.rect(0, 0, pageWidth, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text("EducaFin - Extrato Financeiro Simulado", margin, 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Usuário: ${currentUser.name}  •  Emitido em: ${issuedAt}`, margin, 22);

    y = 40;

    // Resumo financeiro
    doc.setTextColor(23, 51, 46);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resumo do Orçamento", margin, y);
    y += 5;

    doc.setFillColor(246, 248, 245);
    doc.setDrawColor(225, 232, 227);
    doc.roundedRect(margin, y, contentWidth, 22, 3, 3, "FD");

    doc.setFontSize(9.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(113, 129, 124);
    doc.text("Renda Mensal", margin + 5, y + 7);
    doc.text("Total de Despesas", margin + 62, y + 7);
    doc.text("Saldo Restante", margin + 122, y + 7);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(23, 51, 46);
    doc.text(formatCurrency(income), margin + 5, y + 15);
    doc.text(`${formatCurrency(totalExpenses)} (${pctUsed}%)`, margin + 62, y + 15);

    if (balance < 0) {
        doc.setTextColor(217, 107, 101);
    } else {
        doc.setTextColor(35, 123, 98);
    }
    doc.text(formatCurrency(balance), margin + 122, y + 15);

    y += 32;

    // Resumo por categoria
    doc.setTextColor(23, 51, 46);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Gastos por Categoria", margin, y);
    y += 6;

    const expenses = currentUser.expenses || [];
    if (expenses.length === 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(113, 129, 124);
        doc.text("Nenhuma despesa registrada até o momento.", margin, y);
        y += 10;
    } else {
        const byCat = {};
        expenses.forEach(exp => {
            byCat[exp.category] = (byCat[exp.category] || 0) + exp.value;
        });

        Object.entries(byCat)
            .sort((a, b) => b[1] - a[1])
            .forEach(([cat, val]) => {
                ensureSpace(8);
                const pct = totalExpenses > 0 ? Math.round((val / totalExpenses) * 100) : 0;
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);
                doc.setTextColor(23, 51, 46);
                doc.text(`• ${cat}`, margin + 2, y);
                doc.text(`${formatCurrency(val)} (${pct}%)`, pageWidth - margin, y, { align: "right" });
                y += 6;
            });

        y += 4;
    }

    // Detalhamento de despesas
    ensureSpace(18);
    doc.setTextColor(23, 51, 46);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Detalhamento de Lançamentos", margin, y);
    y += 6;

    if (expenses.length > 0) {
        doc.setFillColor(232, 244, 237);
        doc.rect(margin, y, contentWidth, 8, "F");
        doc.setFontSize(9);
        doc.setTextColor(21, 86, 66);
        doc.text("Data", margin + 3, y + 5.5);
        doc.text("Descrição", margin + 28, y + 5.5);
        doc.text("Categoria", margin + 108, y + 5.5);
        doc.text("Valor", pageWidth - margin - 3, y + 5.5, { align: "right" });
        y += 11;

        [...expenses].reverse().forEach(exp => {
            ensureSpace(8);
            const desc = doc.splitTextToSize(exp.description, 75)[0] || exp.description;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.setTextColor(23, 51, 46);
            doc.text(exp.date || "-", margin + 3, y);
            doc.text(desc, margin + 28, y);
            doc.text(exp.category || "-", margin + 108, y);
            doc.setFont("helvetica", "bold");
            doc.text(formatCurrency(exp.value), pageWidth - margin - 3, y, { align: "right" });

            doc.setDrawColor(235, 240, 237);
            doc.line(margin, y + 2.5, pageWidth - margin, y + 2.5);
            y += 7;
        });
    } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(113, 129, 124);
        doc.text("Nenhum lançamento para listar.", margin, y);
        y += 8;
    }

    // Objetivos cadastrados
    const goals = currentUser.goals || [];
    if (goals.length > 0) {
        y += 5;
        ensureSpace(16);
        doc.setTextColor(23, 51, 46);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Objetivos Financeiros", margin, y);
        y += 6;

        const avail = Math.max(0, balance);
        goals.forEach(goal => {
            ensureSpace(8);
            const cov = Math.min(100, Math.round((avail / goal.value) * 100));
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(23, 51, 46);
            doc.text(`• ${goal.name}`, margin + 2, y);
            doc.text(
                `Meta: ${formatCurrency(goal.value)} (${cov}% coberto)`,
                pageWidth - margin,
                y,
                { align: "right" }
            );
            y += 6;
        });
    }

    // Rodapé
    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(113, 129, 124);
        doc.text(
            `EducaFin • Ambiente educativo de simulação financeira  |  Página ${p} de ${totalPages}`,
            margin,
            pageHeight - 8
        );
    }

    const safeName = (currentUser.name || "estudante")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");

    doc.save(`extrato-educafin-${safeName}.pdf`);
    showToast("Extrato em PDF gerado com sucesso!");
}

document.getElementById("exportPdfBtn")?.addEventListener("click", exportExpensesPdf);