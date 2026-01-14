import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Calendar, Download, Filter } from 'lucide-react';

interface Lancamento {
  id: string;
  data: string;
  tipo: 'entrada' | 'saida';
  categoria: string;
  canal?: string;
  valor: number;
  descricao: string;
}

interface DREData {
  receitaBruta: number;
  deducoes: number;
  receitaLiquida: number;
  custoProdutos: number;
  lucroBruto: number;
  despesasOperacionais: {
    pessoal: number;
    marketing: number;
    aluguel: number;
    servicos: number;
    outras: number;
    total: number;
  };
  lucroOperacional: number;
  outrasReceitas: number;
  outrasDespesas: number;
  lucroAntesImpostos: number;
  impostos: number;
  lucroLiquido: number;
}

export function DRE() {
  const [periodo, setPeriodo] = useState<'mes' | 'trimestre' | 'ano'>('mes');
  const [mesReferencia, setMesReferencia] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);

  // Carregar lançamentos
  useEffect(() => {
    const lancamentosSalvos = localStorage.getItem('lancamentos');
    if (lancamentosSalvos) {
      setLancamentos(JSON.parse(lancamentosSalvos));
    }
  }, []);

  // Filtrar lançamentos por período
  const getLancamentosPeriodo = (): Lancamento[] => {
    const [ano, mes] = mesReferencia.split('-').map(Number);
    
    return lancamentos.filter(lanc => {
      const [lancAno, lancMes] = lanc.data.split('-').map(Number);
      
      if (periodo === 'mes') {
        return lancAno === ano && lancMes === mes;
      } else if (periodo === 'trimestre') {
        const trimestreRef = Math.ceil(mes / 3);
        const trimestreLanc = Math.ceil(lancMes / 3);
        return lancAno === ano && trimestreLanc === trimestreRef;
      } else {
        return lancAno === ano;
      }
    });
  };

  // Calcular DRE
  const calcularDRE = (): DREData => {
    const lancsPeriodo = getLancamentosPeriodo();

    // Receitas
    const vendas = lancsPeriodo
      .filter(l => l.tipo === 'entrada' && (l.categoria === 'Venda - Loja Física' || l.categoria === 'Venda - E-commerce' || l.categoria === 'Venda - Atacado'))
      .reduce((sum, l) => sum + l.valor, 0);

    const deducoes = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (l.categoria === 'Devolução' || l.categoria === 'Desconto'))
      .reduce((sum, l) => sum + l.valor, 0);

    const receitaLiquida = vendas - deducoes;

    // CMV (Custo de Mercadoria Vendida)
    const custoProdutos = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (
        l.categoria === 'Compra de Matéria-Prima' ||
        l.categoria === 'Costureira' ||
        l.categoria === 'Produção'
      ))
      .reduce((sum, l) => sum + l.valor, 0);

    const lucroBruto = receitaLiquida - custoProdutos;

    // Despesas Operacionais
    const despesasPessoal = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (l.categoria === 'Folha de Pagamento' || l.categoria === 'Pró-labore'))
      .reduce((sum, l) => sum + l.valor, 0);

    const despesasMarketing = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (l.categoria === 'Marketing' || l.categoria === 'Publicidade'))
      .reduce((sum, l) => sum + l.valor, 0);

    const despesasAluguel = lancsPeriodo
      .filter(l => l.tipo === 'saida' && l.categoria === 'Aluguel')
      .reduce((sum, l) => sum + l.valor, 0);

    const despesasServicos = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (
        l.categoria === 'Contador' ||
        l.categoria === 'Serviços' ||
        l.categoria === 'Água' ||
        l.categoria === 'Luz' ||
        l.categoria === 'Internet'
      ))
      .reduce((sum, l) => sum + l.valor, 0);

    const outrasDespesas = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (
        l.categoria === 'Despesa Administrativa' ||
        l.categoria === 'Embalagem' ||
        l.categoria === 'Frete' ||
        l.categoria === 'Taxas Bancárias' ||
        l.categoria === 'Outros'
      ))
      .reduce((sum, l) => sum + l.valor, 0);

    const totalDespesasOperacionais = despesasPessoal + despesasMarketing + despesasAluguel + despesasServicos + outrasDespesas;

    const lucroOperacional = lucroBruto - totalDespesasOperacionais;

    // Outras Receitas e Despesas
    const outrasReceitas = lancsPeriodo
      .filter(l => l.tipo === 'entrada' && l.categoria === 'Outras Receitas')
      .reduce((sum, l) => sum + l.valor, 0);

    const outrasDesp = lancsPeriodo
      .filter(l => l.tipo === 'saida' && l.categoria === 'Outras Despesas')
      .reduce((sum, l) => sum + l.valor, 0);

    const lucroAntesImpostos = lucroOperacional + outrasReceitas - outrasDesp;

    // Impostos
    const impostos = lancsPeriodo
      .filter(l => l.tipo === 'saida' && (l.categoria === 'Impostos' || l.categoria === 'Tributos'))
      .reduce((sum, l) => sum + l.valor, 0);

    const lucroLiquido = lucroAntesImpostos - impostos;

    return {
      receitaBruta: vendas,
      deducoes,
      receitaLiquida,
      custoProdutos,
      lucroBruto,
      despesasOperacionais: {
        pessoal: despesasPessoal,
        marketing: despesasMarketing,
        aluguel: despesasAluguel,
        servicos: despesasServicos,
        outras: outrasDespesas,
        total: totalDespesasOperacionais,
      },
      lucroOperacional,
      outrasReceitas,
      outrasDespesas: outrasDesp,
      lucroAntesImpostos,
      impostos,
      lucroLiquido,
    };
  };

  const dre = calcularDRE();

  // Calcular percentuais sobre receita líquida
  const calcPercentual = (valor: number): number => {
    if (dre.receitaLiquida === 0) return 0;
    return (valor / dre.receitaLiquida) * 100;
  };

  // Formatar período para exibição
  const formatarPeriodo = (): string => {
    const [ano, mes] = mesReferencia.split('-').map(Number);
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    if (periodo === 'mes') {
      return `${meses[mes - 1]}/${ano}`;
    } else if (periodo === 'trimestre') {
      const trimestre = Math.ceil(mes / 3);
      return `${trimestre}º Trimestre/${ano}`;
    } else {
      return `Ano ${ano}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          📈 DRE - Demonstração do Resultado do Exercício
        </h2>
        <p className="text-blue-100">
          Análise completa de receitas, custos, despesas e lucro do período
        </p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Período de Referência
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setPeriodo('mes')}
                className={`px-4 py-2 rounded-lg transition ${
                  periodo === 'mes'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Mensal
              </button>
              <button
                onClick={() => setPeriodo('trimestre')}
                className={`px-4 py-2 rounded-lg transition ${
                  periodo === 'trimestre'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Trimestral
              </button>
              <button
                onClick={() => setPeriodo('ano')}
                className={`px-4 py-2 rounded-lg transition ${
                  periodo === 'ano'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Anual
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mês/Ano</label>
            <input
              type="month"
              value={mesReferencia}
              onChange={(e) => setMesReferencia(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition">
              <Download className="h-5 w-5" />
              Exportar PDF
            </button>
          </div>
        </div>

        <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-blue-900 font-medium">
            📊 Demonstrando resultados de: <strong>{formatarPeriodo()}</strong>
          </p>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Receita Líquida</h3>
          <p className="text-2xl font-bold text-blue-600">
            R$ {dre.receitaLiquida.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Lucro Bruto</h3>
          <p className="text-2xl font-bold text-green-600">
            R$ {dre.lucroBruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-500 mt-1">{calcPercentual(dre.lucroBruto).toFixed(1)}% da receita</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Lucro Operacional</h3>
          <p className="text-2xl font-bold text-orange-600">
            R$ {dre.lucroOperacional.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-500 mt-1">{calcPercentual(dre.lucroOperacional).toFixed(1)}% da receita</p>
        </div>
        <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${dre.lucroLiquido >= 0 ? 'border-emerald-500' : 'border-red-500'}`}>
          <h3 className="text-sm font-medium text-gray-600 mb-2">Lucro Líquido</h3>
          <p className={`text-2xl font-bold ${dre.lucroLiquido >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            R$ {dre.lucroLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-500 mt-1">{calcPercentual(dre.lucroLiquido).toFixed(1)}% da receita</p>
        </div>
      </div>

      {/* DRE Completa */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-4">
          <h3 className="text-lg font-bold text-white">
            📋 Demonstração Completa - {formatarPeriodo()}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Conta</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Valor (R$)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">% Receita</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {/* Receita Bruta */}
              <tr className="bg-blue-50">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (+) RECEITA BRUTA DE VENDAS
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-blue-600">
                  R$ {dre.receitaBruta.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-blue-600">
                  {calcPercentual(dre.receitaBruta).toFixed(1)}%
                </td>
              </tr>

              {/* Deduções */}
              <tr>
                <td className="px-6 py-4 text-sm text-gray-700 pl-12">
                  (-) Deduções (Devoluções e Descontos)
                </td>
                <td className="px-6 py-4 text-sm text-right text-red-600">
                  R$ ({dre.deducoes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-4 text-sm text-right text-red-600">
                  ({calcPercentual(dre.deducoes).toFixed(1)}%)
                </td>
              </tr>

              {/* Receita Líquida */}
              <tr className="bg-blue-100">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (=) RECEITA LÍQUIDA
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-blue-700">
                  R$ {dre.receitaLiquida.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-blue-700">
                  100.0%
                </td>
              </tr>

              {/* CMV */}
              <tr>
                <td className="px-6 py-4 text-sm text-gray-700 pl-12">
                  (-) Custo dos Produtos Vendidos (CPV)
                </td>
                <td className="px-6 py-4 text-sm text-right text-red-600">
                  R$ ({dre.custoProdutos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-4 text-sm text-right text-red-600">
                  ({calcPercentual(dre.custoProdutos).toFixed(1)}%)
                </td>
              </tr>

              {/* Lucro Bruto */}
              <tr className="bg-green-50">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (=) LUCRO BRUTO
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-green-700">
                  R$ {dre.lucroBruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-green-700">
                  {calcPercentual(dre.lucroBruto).toFixed(1)}%
                </td>
              </tr>

              {/* Despesas Operacionais */}
              <tr className="bg-gray-50">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (-) DESPESAS OPERACIONAIS
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-gray-900">
                  R$ ({dre.despesasOperacionais.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-gray-900">
                  ({calcPercentual(dre.despesasOperacionais.total).toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3 text-sm text-gray-600 pl-16">Despesas com Pessoal</td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  R$ ({dre.despesasOperacionais.pessoal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  ({calcPercentual(dre.despesasOperacionais.pessoal).toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3 text-sm text-gray-600 pl-16">Marketing e Publicidade</td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  R$ ({dre.despesasOperacionais.marketing.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  ({calcPercentual(dre.despesasOperacionais.marketing).toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3 text-sm text-gray-600 pl-16">Aluguel e Imóveis</td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  R$ ({dre.despesasOperacionais.aluguel.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  ({calcPercentual(dre.despesasOperacionais.aluguel).toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3 text-sm text-gray-600 pl-16">Serviços e Utilidades</td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  R$ ({dre.despesasOperacionais.servicos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  ({calcPercentual(dre.despesasOperacionais.servicos).toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3 text-sm text-gray-600 pl-16">Outras Despesas</td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  R$ ({dre.despesasOperacionais.outras.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-gray-600">
                  ({calcPercentual(dre.despesasOperacionais.outras).toFixed(1)}%)
                </td>
              </tr>

              {/* Lucro Operacional */}
              <tr className="bg-orange-50">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (=) LUCRO OPERACIONAL (EBITDA)
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-orange-700">
                  R$ {dre.lucroOperacional.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-orange-700">
                  {calcPercentual(dre.lucroOperacional).toFixed(1)}%
                </td>
              </tr>

              {/* Outras Receitas e Despesas */}
              {dre.outrasReceitas > 0 && (
                <tr>
                  <td className="px-6 py-3 text-sm text-gray-700 pl-12">
                    (+) Outras Receitas
                  </td>
                  <td className="px-6 py-3 text-sm text-right text-green-600">
                    R$ {dre.outrasReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-3 text-sm text-right text-green-600">
                    {calcPercentual(dre.outrasReceitas).toFixed(1)}%
                  </td>
                </tr>
              )}
              {dre.outrasDespesas > 0 && (
                <tr>
                  <td className="px-6 py-3 text-sm text-gray-700 pl-12">
                    (-) Outras Despesas
                  </td>
                  <td className="px-6 py-3 text-sm text-right text-red-600">
                    R$ ({dre.outrasDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                  </td>
                  <td className="px-6 py-3 text-sm text-right text-red-600">
                    ({calcPercentual(dre.outrasDespesas).toFixed(1)}%)
                  </td>
                </tr>
              )}

              {/* Lucro Antes dos Impostos */}
              <tr className="bg-purple-50">
                <td className="px-6 py-4 text-sm font-bold text-gray-900">
                  (=) LUCRO ANTES DOS IMPOSTOS
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-purple-700">
                  R$ {dre.lucroAntesImpostos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-sm text-right font-bold text-purple-700">
                  {calcPercentual(dre.lucroAntesImpostos).toFixed(1)}%
                </td>
              </tr>

              {/* Impostos */}
              <tr>
                <td className="px-6 py-3 text-sm text-gray-700 pl-12">
                  (-) Impostos e Tributos
                </td>
                <td className="px-6 py-3 text-sm text-right text-red-600">
                  R$ ({dre.impostos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </td>
                <td className="px-6 py-3 text-sm text-right text-red-600">
                  ({calcPercentual(dre.impostos).toFixed(1)}%)
                </td>
              </tr>

              {/* Lucro Líquido */}
              <tr className={`${dre.lucroLiquido >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                <td className="px-6 py-5 text-base font-bold text-gray-900">
                  (=) LUCRO LÍQUIDO DO PERÍODO
                </td>
                <td className={`px-6 py-5 text-base text-right font-bold ${dre.lucroLiquido >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  R$ {dre.lucroLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </td>
                <td className={`px-6 py-5 text-base text-right font-bold ${dre.lucroLiquido >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {calcPercentual(dre.lucroLiquido).toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="font-bold text-gray-900 mb-4">📊 Margem Bruta</h4>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-600">
              {calcPercentual(dre.lucroBruto).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Lucro Bruto / Receita Líquida
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="font-bold text-gray-900 mb-4">📊 Margem Operacional</h4>
          <div className="text-center">
            <p className="text-4xl font-bold text-orange-600">
              {calcPercentual(dre.lucroOperacional).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Lucro Operacional / Receita Líquida
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="font-bold text-gray-900 mb-4">📊 Margem Líquida</h4>
          <div className="text-center">
            <p className={`text-4xl font-bold ${dre.lucroLiquido >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {calcPercentual(dre.lucroLiquido).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Lucro Líquido / Receita Líquida
            </p>
          </div>
        </div>
      </div>

      {/* Análise e Dicas */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-500 p-6 rounded-lg">
        <h4 className="font-bold text-yellow-900 mb-3">💡 Análise e Recomendações</h4>
        <div className="space-y-2 text-sm text-gray-800">
          {dre.lucroLiquido < 0 && (
            <p className="text-red-700 font-medium">
              ⚠️ <strong>Prejuízo no período!</strong> Revise custos e despesas urgentemente.
            </p>
          )}
          {calcPercentual(dre.custoProdutos) > 40 && (
            <p>
              💰 <strong>Custo de produtos elevado ({calcPercentual(dre.custoProdutos).toFixed(1)}%).</strong> 
              Considere renegociar com fornecedores ou otimizar processos de produção.
            </p>
          )}
          {calcPercentual(dre.despesasOperacionais.total) > 30 && (
            <p>
              📉 <strong>Despesas operacionais altas ({calcPercentual(dre.despesasOperacionais.total).toFixed(1)}%).</strong> 
              Busque reduzir custos administrativos e operacionais.
            </p>
          )}
          {calcPercentual(dre.lucroBruto) < 40 && dre.lucroBruto > 0 && (
            <p>
              📊 <strong>Margem bruta abaixo do ideal ({calcPercentual(dre.lucroBruto).toFixed(1)}%).</strong> 
              Para moda/streetwear, recomenda-se margem acima de 50%.
            </p>
          )}
          {dre.lucroLiquido > 0 && calcPercentual(dre.lucroLiquido) > 15 && (
            <p className="text-green-700 font-medium">
              ✅ <strong>Excelente rentabilidade!</strong> Margem líquida de {calcPercentual(dre.lucroLiquido).toFixed(1)}% 
              está acima da média do setor.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
