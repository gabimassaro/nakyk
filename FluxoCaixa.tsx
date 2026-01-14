import { Lancamento, Passivo } from '@/app/App';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { ExportarPDF } from '@/app/components/ExportarPDF';

interface FluxoCaixaProps {
  lancamentos: Lancamento[];
  passivos: Passivo[];
}

interface FluxoDia {
  data: string;
  entradas: number;
  saidas: number;
  saldo: number;
  saldoAcumulado: number;
  detalhes: {
    tipo: 'entrada' | 'saida';
    descricao: string;
    valor: number;
  }[];
}

export function FluxoCaixa({ lancamentos, passivos }: FluxoCaixaProps) {
  // Calcular saldo inicial (todas as entradas e saídas já realizadas)
  const totalEntradas = lancamentos
    .filter(l => l.tipo === 'entrada')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const totalSaidas = lancamentos
    .filter(l => l.tipo === 'saida')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const saldoInicial = totalEntradas - totalSaidas;

  // Criar fluxo com os passivos pendentes
  const passivosPendentes = passivos.filter(p => p.status === 'pendente' || p.status === 'atrasado');
  
  // Agrupar passivos por data
  const passivosPorData: Record<string, Passivo[]> = {};
  passivosPendentes.forEach(passivo => {
    if (!passivosPorData[passivo.dataVencimento]) {
      passivosPorData[passivo.dataVencimento] = [];
    }
    passivosPorData[passivo.dataVencimento].push(passivo);
  });

  // Criar array de datas futuras (próximos 30 dias)
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const datasFluxo: FluxoDia[] = [];
  
  // Ordenar datas dos passivos
  const datasPassivos = Object.keys(passivosPorData).sort();
  
  // Se não houver passivos, mostrar próximos 30 dias
  const diasParaMostrar = datasPassivos.length > 0 ? 
    Math.max(30, Math.ceil((new Date(datasPassivos[datasPassivos.length - 1]).getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24)) + 5) : 
    30;

  let saldoAcumulado = saldoInicial;

  for (let i = 0; i < diasParaMostrar; i++) {
    const data = new Date(hoje.getTime() + i * 24 * 60 * 60 * 1000);
    const dataString = data.toISOString().split('T')[0];
    
    const passivosData = passivosPorData[dataString] || [];
    const saidasDia = passivosData.reduce((sum, p) => sum + p.valor, 0);
    
    saldoAcumulado -= saidasDia;
    
    const detalhes = passivosData.map(p => ({
      tipo: 'saida' as const,
      descricao: `${p.nome} (${p.categoria})`,
      valor: p.valor,
    }));

    datasFluxo.push({
      data: dataString,
      entradas: 0,
      saidas: saidasDia,
      saldo: -saidasDia,
      saldoAcumulado,
      detalhes,
    });
  }

  // Identificar dias críticos (saldo negativo)
  const diasNegativos = datasFluxo.filter(d => d.saldoAcumulado < 0);
  const primeiroDiaNegativo = diasNegativos[0];

  const formatarData = (dataString: string) => {
    const data = new Date(dataString + 'T00:00:00');
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const diff = Math.floor((data.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    
    let label = data.toLocaleDateString('pt-BR', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
    
    if (diff === 0) label = 'Hoje';
    else if (diff === 1) label = 'Amanhã';
    else if (diff === -1) label = 'Ontem';
    
    return label;
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          📊 Fluxo de Caixa - Visão Geral
        </h2>
        <p className="text-gray-600 mt-1">
          Veja como vai estar seu caixa nos próximos dias considerando o que você tem a pagar
        </p>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            💰 Saldo Atual (Real)
          </h3>
          <p className="text-4xl font-bold text-gray-900">
            R$ {saldoInicial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Baseado em tudo que já entrou e saiu
          </p>
        </div>

        <div className={`rounded-lg shadow p-6 ${
          primeiroDiaNegativo ? 'bg-red-50 border-2 border-red-200' : 'bg-green-50 border-2 border-green-200'
        }`}>
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            🔮 Situação do Caixa
          </h3>
          {primeiroDiaNegativo ? (
            <>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-8 w-8 text-red-600" />
                <p className="text-2xl font-bold text-red-600">
                  Alerta!
                </p>
              </div>
              <p className="text-sm text-red-700 mt-2">
                Seu caixa vai ficar negativo em <strong>{formatarData(primeiroDiaNegativo.data)}</strong> se pagar tudo
              </p>
            </>
          ) : (
            <>
              <p className="text-4xl font-bold text-green-600">
                Positivo
              </p>
              <p className="text-sm text-green-700 mt-2">
                Você tem dinheiro para pagar tudo que está pendente! 👍
              </p>
            </>
          )}
        </div>
      </div>

      {/* Alerta Crítico */}
      {primeiroDiaNegativo && (
        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
            <h3 className="text-lg font-bold text-red-900">
              ⚠️ Atenção! Vai faltar dinheiro
            </h3>
          </div>
          <p className="text-red-800 mb-3">
            Se você pagar tudo que está pendente, seu caixa vai ficar negativo em{' '}
            <strong>{formatarData(primeiroDiaNegativo.data)}</strong>, faltando{' '}
            <strong>R$ {Math.abs(primeiroDiaNegativo.saldoAcumulado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>.
          </p>
          <p className="text-red-800 font-medium">
            O que você pode fazer:
          </p>
          <ul className="list-disc list-inside text-red-800 mt-2 space-y-1">
            <li>Negociar para empurrar alguns pagamentos para frente</li>
            <li>Acelerar as vendas (promoção, liquidação)</li>
            <li>Ver se algum cliente deve e pode te pagar antes</li>
            <li>Avaliar se é possível adiar algum pagamento menos urgente</li>
          </ul>
        </div>
      )}

      {/* Tabela de Fluxo */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b">
          <h3 className="font-bold text-gray-900">
            Previsão Detalhada dos Próximos Dias
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Mostra como seu saldo vai mudar considerando os pagamentos pendentes
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Saídas Previstas
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Saldo do Dia
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Saldo Acumulado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Detalhes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {datasFluxo.map((fluxo, index) => {
                const temMovimento = fluxo.saidas > 0;
                const isNegativo = fluxo.saldoAcumulado < 0;
                
                if (!temMovimento && index > 7) return null;

                return (
                  <tr
                    key={fluxo.data}
                    className={`${
                      isNegativo ? 'bg-red-50' : temMovimento ? 'bg-orange-50' : ''
                    } ${!temMovimento ? 'opacity-50' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="font-medium text-gray-900">
                        {formatarData(fluxo.data)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(fluxo.data + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {fluxo.saidas > 0 ? (
                        <div className="flex items-center justify-end gap-1">
                          <TrendingDown className="h-4 w-4 text-red-600" />
                          <span className="font-medium text-red-600">
                            R$ {fluxo.saidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`font-medium ${
                        fluxo.saldo < 0 ? 'text-red-600' : fluxo.saldo === 0 ? 'text-gray-500' : 'text-gray-900'
                      }`}>
                        R$ {fluxo.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`font-bold text-lg ${
                        isNegativo ? 'text-red-600' : 'text-green-600'
                      }`}>
                        R$ {fluxo.saldoAcumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {fluxo.detalhes.length > 0 ? (
                        <ul className="text-sm space-y-1">
                          {fluxo.detalhes.map((detalhe, i) => (
                            <li key={i} className="text-gray-700">
                              • {detalhe.descricao}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-gray-400 text-sm">Sem movimentação</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explicação */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <h3 className="font-bold text-blue-900 mb-2">
          📚 Como funciona o Fluxo de Caixa?
        </h3>
        <div className="text-sm text-blue-800 space-y-2">
          <p>
            <strong>Saldo Atual:</strong> É o dinheiro que você tem AGORA, baseado em tudo que já entrou e saiu.
          </p>
          <p>
            <strong>Saldo Acumulado:</strong> Mostra quanto dinheiro você vai ter em cada dia futuro, 
            considerando os pagamentos pendentes que você cadastrou.
          </p>
          <p>
            <strong>Se ficar negativo:</strong> Significa que vai faltar dinheiro naquele dia. 
            Você precisa tomar uma ação antes disso acontecer!
          </p>
          <p className="font-medium pt-2">
            💡 Este é um cálculo automático. Você não precisa preencher nada aqui, 
            apenas analisar e tomar decisões.
          </p>
        </div>
      </div>

      {/* Exportar PDF */}
      <ExportarPDF lancamentos={lancamentos} passivos={passivos} />
    </div>
  );
}