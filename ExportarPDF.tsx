import { FileDown } from 'lucide-react';
import { Lancamento, Passivo } from '@/app/App';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportarPDFProps {
  lancamentos: Lancamento[];
  passivos: Passivo[];
}

export function ExportarPDF({ lancamentos, passivos }: ExportarPDFProps) {
  const gerarPDF = (periodo: 'dia' | 'semana' | 'mes') => {
    const doc = new jsPDF();
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    // Calcular data inicial baseado no período
    let dataInicial = new Date(hoje);
    if (periodo === 'semana') {
      dataInicial.setDate(hoje.getDate() - 7);
    } else if (periodo === 'mes') {
      dataInicial.setDate(hoje.getDate() - 30);
    }

    // Filtrar lançamentos do período
    const lancamentosPeriodo = lancamentos.filter(l => {
      const dataLancamento = new Date(l.data + 'T00:00:00');
      return dataLancamento >= dataInicial && dataLancamento <= hoje;
    });

    // Filtrar passivos do período (vencimento)
    const passivosPeriodo = passivos.filter(p => {
      const dataVencimento = new Date(p.dataVencimento + 'T00:00:00');
      return dataVencimento >= dataInicial && dataVencimento <= hoje;
    });

    // Calcular totais
    const totalEntradas = lancamentosPeriodo
      .filter(l => l.tipo === 'entrada')
      .reduce((sum, l) => sum + l.valor, 0);
    
    const totalSaidas = lancamentosPeriodo
      .filter(l => l.tipo === 'saida')
      .reduce((sum, l) => sum + l.valor, 0);

    const saldo = totalEntradas - totalSaidas;

    const totalPassivosPendentes = passivosPeriodo
      .filter(p => p.status === 'pendente' || p.status === 'atrasado')
      .reduce((sum, p) => sum + p.valor, 0);

    const totalPassivosPagos = passivosPeriodo
      .filter(p => p.status === 'pago')
      .reduce((sum, p) => sum + p.valor, 0);

    // Título
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Assistente Financeiro - Streetwear', 14, 20);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    const periodoTexto = periodo === 'dia' ? 'Hoje' : periodo === 'semana' ? 'Últimos 7 dias' : 'Últimos 30 dias';
    doc.text(`Período: ${periodoTexto}`, 14, 28);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 14, 34);

    // Linha separadora
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 38, 196, 38);

    // Resumo Financeiro
    let yPos = 46;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumo Financeiro', 14, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Tabela de resumo
    const resumoData = [
      ['Total de Entradas', `R$ ${totalEntradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
      ['Total de Saídas', `R$ ${totalSaidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
      ['Saldo do Período', `R$ ${saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
      ['', ''],
      ['Contas Pendentes', `R$ ${totalPassivosPendentes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
      ['Contas Pagas', `R$ ${totalPassivosPagos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [['Indicador', 'Valor']],
      body: resumoData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 10 },
      columnStyles: {
        0: { fontStyle: 'bold' },
        1: { halign: 'right' }
      }
    });

    // Lançamentos
    yPos = (doc as any).lastAutoTable.finalY + 12;
    
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Lançamentos', 14, yPos);
    yPos += 6;

    if (lancamentosPeriodo.length > 0) {
      const lancamentosData = lancamentosPeriodo.map(l => [
        new Date(l.data + 'T00:00:00').toLocaleDateString('pt-BR'),
        l.tipo === 'entrada' ? 'Entrada' : 'Saída',
        l.categoria,
        l.canal || '-',
        `R$ ${l.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        l.descricao
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Data', 'Tipo', 'Categoria', 'Canal', 'Valor', 'Descrição']],
        body: lancamentosData,
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] },
        styles: { fontSize: 8 },
        columnStyles: {
          4: { halign: 'right' }
        }
      });

      yPos = (doc as any).lastAutoTable.finalY + 12;
    } else {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.text('Nenhum lançamento neste período', 14, yPos + 6);
      yPos += 18;
    }

    // Contas a Pagar
    if (yPos > 220) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Contas a Pagar', 14, yPos);
    yPos += 6;

    if (passivosPeriodo.length > 0) {
      const passivosData = passivosPeriodo.map(p => [
        p.nome,
        p.categoria === 'costureira' ? 'Costureira' :
        p.categoria === 'fornecedor' ? 'Fornecedor' :
        p.categoria === 'folha' ? 'Salário' :
        p.categoria === 'boleto' ? 'Boleto' : 'Outro',
        new Date(p.dataVencimento + 'T00:00:00').toLocaleDateString('pt-BR'),
        p.status === 'pendente' ? 'Pendente' :
        p.status === 'pago' ? 'Pago' : 'Atrasado',
        `R$ ${p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        p.parcela || '-'
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Nome', 'Tipo', 'Vencimento', 'Status', 'Valor', 'Parcela']],
        body: passivosData,
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] },
        styles: { fontSize: 8 },
        columnStyles: {
          4: { halign: 'right' }
        }
      });
    } else {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.text('Nenhuma conta neste período', 14, yPos + 6);
    }

    // Rodapé em todas as páginas
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Página ${i} de ${pageCount} - Gerado pelo Assistente Financeiro`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // Salvar PDF
    const nomeArquivo = `relatorio-${periodo}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(nomeArquivo);
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg shadow-md p-6 border-2 border-purple-200">
      <div className="flex items-center gap-3 mb-4">
        <FileDown className="h-8 w-8 text-purple-600" />
        <div>
          <h3 className="text-xl font-bold text-gray-900">
            Exportar Relatório em PDF
          </h3>
          <p className="text-sm text-gray-600">
            Baixe um resumo completo dos seus lançamentos e contas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => gerarPDF('dia')}
          className="flex flex-col items-center gap-2 bg-white hover:bg-purple-50 border-2 border-purple-300 rounded-lg p-4 transition group"
        >
          <FileDown className="h-8 w-8 text-purple-600 group-hover:scale-110 transition" />
          <div className="text-center">
            <p className="font-bold text-gray-900">Relatório do Dia</p>
            <p className="text-xs text-gray-600 mt-1">Movimentações de hoje</p>
          </div>
        </button>

        <button
          onClick={() => gerarPDF('semana')}
          className="flex flex-col items-center gap-2 bg-white hover:bg-purple-50 border-2 border-purple-300 rounded-lg p-4 transition group"
        >
          <FileDown className="h-8 w-8 text-purple-600 group-hover:scale-110 transition" />
          <div className="text-center">
            <p className="font-bold text-gray-900">Relatório Semanal</p>
            <p className="text-xs text-gray-600 mt-1">Últimos 7 dias</p>
          </div>
        </button>

        <button
          onClick={() => gerarPDF('mes')}
          className="flex flex-col items-center gap-2 bg-white hover:bg-purple-50 border-2 border-purple-300 rounded-lg p-4 transition group"
        >
          <FileDown className="h-8 w-8 text-purple-600 group-hover:scale-110 transition" />
          <div className="text-center">
            <p className="font-bold text-gray-900">Relatório Mensal</p>
            <p className="text-xs text-gray-600 mt-1">Últimos 30 dias</p>
          </div>
        </button>
      </div>

      <div className="mt-4 p-3 bg-white rounded-lg border border-purple-200">
        <p className="text-xs text-gray-600">
          💡 <strong>Dica:</strong> Os relatórios incluem todos os lançamentos e contas do período selecionado,
          com resumo financeiro, detalhamento completo e análise de saldo.
        </p>
      </div>
    </div>
  );
}
