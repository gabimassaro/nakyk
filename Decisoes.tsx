import { Lancamento, Passivo } from '@/app/App';
import { AlertCircle, TrendingUp, DollarSign, Calendar, Lightbulb } from 'lucide-react';

interface DecisoesProps {
  lancamentos: Lancamento[];
  passivos: Passivo[];
}

export function Decisoes({ lancamentos, passivos }: DecisoesProps) {
  // Calcular saldo atual
  const totalEntradas = lancamentos
    .filter(l => l.tipo === 'entrada')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const totalSaidas = lancamentos
    .filter(l => l.tipo === 'saida')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const saldoAtual = totalEntradas - totalSaidas;

  // Calcular total a pagar
  const passivosPendentes = passivos.filter(p => p.status === 'pendente' || p.status === 'atrasado');
  const totalAPagar = passivosPendentes.reduce((sum, p) => sum + p.valor, 0);

  // Previsão de saldo
  const previsaoSaldo = saldoAtual - totalAPagar;

  // Identificar alertas
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const passivosAtrasados = passivos.filter(p => {
    if (p.status === 'pago') return false;
    const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
    return dataVenc < hoje;
  });

  const vencimentosProximos = passivos.filter(p => {
    if (p.status !== 'pendente') return false;
    const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
    const seteDias = new Date(hoje.getTime() + 7 * 24 * 60 * 60 * 1000);
    return dataVenc >= hoje && dataVenc <= seteDias;
  });

  // Análise de vendas (últimos 7 dias)
  const seteDiasAtras = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
  const vendasRecentes = lancamentos.filter(l => {
    const dataLanc = new Date(l.data + 'T00:00:00');
    return l.tipo === 'entrada' && l.categoria === 'Vendas' && dataLanc >= seteDiasAtras;
  });
  const totalVendasSemana = vendasRecentes.reduce((sum, l) => sum + l.valor, 0);
  const mediaVendasDia = vendasRecentes.length > 0 ? totalVendasSemana / 7 : 0;

  // Calcular quantos dias de vendas precisa para cobrir o déficit
  const deficitCaixa = previsaoSaldo < 0 ? Math.abs(previsaoSaldo) : 0;
  const diasVendasNecessarios = mediaVendasDia > 0 ? Math.ceil(deficitCaixa / mediaVendasDia) : 0;

  const temAlerta = passivosAtrasados.length > 0 || vencimentosProximos.length > 0 || previsaoSaldo < 0;

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          💡 Alertas e Decisões
        </h2>
        <p className="text-gray-600 mt-1">
          Veja o que precisa da sua atenção e receba sugestões práticas
        </p>
      </div>

      {/* Status Geral */}
      <div className={`rounded-lg shadow-lg p-6 ${
        temAlerta ? 'bg-red-50 border-2 border-red-200' : 'bg-green-50 border-2 border-green-200'
      }`}>
        <div className="flex items-start gap-4">
          {temAlerta ? (
            <AlertCircle className="h-12 w-12 text-red-600 flex-shrink-0" />
          ) : (
            <Lightbulb className="h-12 w-12 text-green-600 flex-shrink-0" />
          )}
          <div className="flex-1">
            <h3 className={`text-2xl font-bold mb-2 ${temAlerta ? 'text-red-900' : 'text-green-900'}`}>
              {temAlerta ? '⚠️ Você precisa tomar uma ação!' : '✅ Tudo sob controle!'}
            </h3>
            <p className={`text-lg ${temAlerta ? 'text-red-800' : 'text-green-800'}`}>
              {temAlerta 
                ? 'Identifiquei alguns pontos que precisam da sua atenção urgente.' 
                : 'Seu caixa está saudável e você tem dinheiro para pagar tudo que está pendente.'}
            </p>
          </div>
        </div>
      </div>

      {/* Alertas Críticos */}
      {passivosAtrasados.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-900">
                🚨 Pagamentos Atrasados
              </h3>
              <p className="text-red-700">
                {passivosAtrasados.length} pagamento(s) atrasado(s)
              </p>
            </div>
          </div>

          <div className="bg-red-50 rounded-lg p-4 mb-4">
            <h4 className="font-bold text-red-900 mb-3">Quais estão atrasados:</h4>
            <ul className="space-y-2">
              {passivosAtrasados.map(p => (
                <li key={p.id} className="flex items-center justify-between">
                  <span className="text-red-800">
                    • {p.nome} - Venceu em {new Date(p.dataVencimento + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </span>
                  <span className="font-bold text-red-900">
                    R$ {p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
            <h4 className="font-bold text-yellow-900 mb-2">💡 O que fazer agora:</h4>
            <ol className="list-decimal list-inside space-y-2 text-yellow-800">
              <li>Entre em contato URGENTE com quem você deve</li>
              <li>Explique a situação e negocie uma nova data</li>
              <li>Se possível, pague pelo menos uma parte para mostrar boa vontade</li>
              <li>Não deixe a situação piorar - quanto mais tempo passa, pior fica a relação</li>
            </ol>
          </div>
        </div>
      )}

      {/* Vencimentos Próximos */}
      {vencimentosProximos.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-orange-900">
                ⏰ Vence nos Próximos 7 Dias
              </h3>
              <p className="text-orange-700">
                {vencimentosProximos.length} pagamento(s) próximo(s)
              </p>
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-4 mb-4">
            <h4 className="font-bold text-orange-900 mb-3">O que está para vencer:</h4>
            <ul className="space-y-2">
              {vencimentosProximos.map(p => {
                const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
                const diasAteVencimento = Math.ceil((dataVenc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <li key={p.id} className="flex items-center justify-between">
                    <span className="text-orange-800">
                      • {p.nome} - Vence em {diasAteVencimento === 0 ? 'HOJE' : `${diasAteVencimento} dia(s)`}
                    </span>
                    <span className="font-bold text-orange-900">
                      R$ {p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <h4 className="font-bold text-blue-900 mb-2">💡 Se prepare:</h4>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Separe o dinheiro desses pagamentos</li>
              <li>Confirme que você vai ter saldo suficiente</li>
              <li>Se não vai ter, negocie ANTES do vencimento</li>
            </ul>
          </div>
        </div>
      )}

      {/* Previsão Negativa */}
      {previsaoSaldo < 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-900">
                💸 Vai Faltar Dinheiro no Caixa
              </h3>
              <p className="text-red-700">
                Déficit previsto: R$ {Math.abs(previsaoSaldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Você tem agora</p>
              <p className="text-2xl font-bold text-gray-900">
                R$ {saldoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <p className="text-sm text-red-600 mb-1">Precisa pagar</p>
              <p className="text-2xl font-bold text-red-900">
                R$ {totalAPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-red-100 rounded-lg p-4">
              <p className="text-sm text-red-700 mb-1">Vai faltar</p>
              <p className="text-2xl font-bold text-red-900">
                R$ {Math.abs(previsaoSaldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {mediaVendasDia > 0 && (
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <h4 className="font-bold text-blue-900 mb-2">📊 Análise baseada nas suas vendas:</h4>
              <p className="text-blue-800 mb-2">
                Nos últimos 7 dias, você vendeu em média <strong>R$ {mediaVendasDia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/dia</strong>.
              </p>
              <p className="text-blue-800">
                Para cobrir o déficit, você precisaria de mais{' '}
                <strong className="text-lg">{diasVendasNecessarios} dias de vendas</strong> nesse ritmo.
              </p>
            </div>
          )}

          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
            <h4 className="font-bold text-yellow-900 mb-3">💡 Ações práticas que você pode tomar:</h4>
            
            <div className="space-y-4">
              <div>
                <h5 className="font-bold text-yellow-800 mb-1">1️⃣ Acelerar as entradas de dinheiro:</h5>
                <ul className="list-disc list-inside space-y-1 text-yellow-800 ml-4">
                  <li>Fazer uma promoção ou liquidação rápida</li>
                  <li>Oferecer desconto para pagamento à vista</li>
                  <li>Cobrar clientes que devem (se tiver recebíveis)</li>
                  <li>Vender estoque parado, mesmo com desconto</li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-yellow-800 mb-1">2️⃣ Empurrar as saídas para frente:</h5>
                <ul className="list-disc list-inside space-y-1 text-yellow-800 ml-4">
                  <li>Negociar com fornecedores para pagar depois</li>
                  <li>Conversar com costureiras sobre adiar pagamento</li>
                  <li>Ver se tem algum pagamento que não é tão urgente</li>
                  <li>Parcelar algum boleto maior, se possível</li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-yellow-800 mb-1">3️⃣ Reduzir custos temporariamente:</h5>
                <ul className="list-disc list-inside space-y-1 text-yellow-800 ml-4">
                  <li>Pausar investimentos não essenciais (marketing, etc)</li>
                  <li>Adiar compras de material/insumos que podem esperar</li>
                  <li>Cortar gastos que não são urgentes</li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-yellow-800 mb-1">4️⃣ Buscar recursos externos (última opção):</h5>
                <ul className="list-disc list-inside space-y-1 text-yellow-800 ml-4">
                  <li>Empréstimo de familiar ou sócio</li>
                  <li>Antecipar recebíveis de cartão (cuidado com as taxas!)</li>
                  <li>Linha de crédito de banco (avalie bem as condições)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Situação Saudável */}
      {!temAlerta && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-green-900">
                👏 Parabéns! Seu caixa está saudável
              </h3>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4 mb-4">
            <p className="text-green-800 mb-3">
              Você tem R$ {saldoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em caixa 
              e consegue pagar todos os compromissos pendentes (R$ {totalAPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}).
            </p>
            {previsaoSaldo > 0 && (
              <p className="text-green-800">
                Depois de pagar tudo, ainda vai sobrar R$ {previsaoSaldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}! 🎉
              </p>
            )}
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <h4 className="font-bold text-blue-900 mb-2">💡 Dicas para manter a saúde financeira:</h4>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Continue atualizando seus lançamentos todo dia</li>
              <li>Sempre cadastre novos compromissos assim que souber deles</li>
              <li>Tente manter sempre uma reserva de emergência</li>
              <li>Monitore o fluxo de caixa regularmente</li>
              <li>Planeje grandes gastos com antecedência</li>
            </ul>
          </div>
        </div>
      )}

      {/* Insights de Vendas */}
      {vendasRecentes.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            📈 Suas Vendas nos Últimos 7 Dias
          </h3>
          
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-purple-600 mb-1">Total vendido</p>
              <p className="text-2xl font-bold text-purple-900">
                R$ {totalVendasSemana.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-purple-600 mb-1">Média por dia</p>
              <p className="text-2xl font-bold text-purple-900">
                R$ {mediaVendasDia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-purple-600 mb-1">Dias com vendas</p>
              <p className="text-2xl font-bold text-purple-900">
                {vendasRecentes.length}
              </p>
            </div>
          </div>

          {/* Análise por canal */}
          {vendasRecentes.some(v => v.canal) && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-bold text-gray-900 mb-3">Vendas por canal:</h4>
              <div className="space-y-2">
                {['E-commerce', 'Loja Física', 'Atacado', 'Misto'].map(canal => {
                  const vendasCanal = vendasRecentes.filter(v => v.canal === canal);
                  const totalCanal = vendasCanal.reduce((sum, v) => sum + v.valor, 0);
                  if (totalCanal === 0) return null;
                  
                  return (
                    <div key={canal} className="flex justify-between items-center">
                      <span className="text-gray-700">{canal}</span>
                      <span className="font-bold text-gray-900">
                        R$ {totalCanal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dica */}
      <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-lg">
        <p className="text-sm text-purple-800">
          💡 <strong>Lembre-se:</strong> O melhor remédio é a prevenção! 
          Acompanhe seu caixa todo dia para nunca ser pego de surpresa. 
          Quanto antes você identificar um problema, mais fácil é resolver.
        </p>
      </div>
    </div>
  );
}
