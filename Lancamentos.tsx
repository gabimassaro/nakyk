import { useState } from 'react';
import { Lancamento } from '@/app/App';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';

interface LancamentosProps {
  lancamentos: Lancamento[];
  onAdicionar: (lancamento: Omit<Lancamento, 'id'>) => void;
  onRemover: (id: string) => void;
}

export function Lancamentos({ lancamentos, onAdicionar, onRemover }: LancamentosProps) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [tipo, setTipo] = useState<'entrada' | 'saida'>('entrada');
  const [categoria, setCategoria] = useState('');
  const [canal, setCanal] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [descricao, setDescricao] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!categoria || !valor) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    onAdicionar({
      tipo,
      categoria,
      canal: tipo === 'entrada' ? canal : undefined,
      valor: parseFloat(valor),
      data,
      descricao,
    });

    // Limpar formulário
    setCategoria('');
    setCanal('');
    setValor('');
    setDescricao('');
    setMostrarFormulario(false);
  };

  // Agrupar lançamentos por data
  const lancamentosPorData = lancamentos.reduce((acc, lancamento) => {
    const data = lancamento.data;
    if (!acc[data]) {
      acc[data] = [];
    }
    acc[data].push(lancamento);
    return acc;
  }, {} as Record<string, Lancamento[]>);

  const datasOrdenadas = Object.keys(lancamentosPorData).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  const formatarData = (dataString: string) => {
    const data = new Date(dataString + 'T00:00:00');
    return data.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            📝 Lançamentos - O que aconteceu
          </h2>
          <p className="text-gray-600 mt-1">
            Registre aqui o dinheiro que entrou e saiu (sempre consolidado: total do dia, da semana, etc.)
          </p>
        </div>
        <button
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Novo Lançamento
        </button>
      </div>

      {/* Formulário */}
      {mostrarFormulario && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Adicionar Lançamento
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Tipo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTipo('entrada')}
                  className={`p-4 rounded-lg border-2 transition ${
                    tipo === 'entrada'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <TrendingUp className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="font-medium">Entrou dinheiro</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTipo('saida')}
                  className={`p-4 rounded-lg border-2 transition ${
                    tipo === 'saida'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <TrendingDown className="h-6 w-6 text-red-600 mx-auto mb-2" />
                  <p className="font-medium">Saiu dinheiro</p>
                </button>
              </div>
            </div>

            {/* Data */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data *
              </label>
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Categoria */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {tipo === 'entrada' ? 'O que entrou?' : 'O que saiu?'} *
              </label>
              {tipo === 'entrada' ? (
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="Vendas">Vendas (total consolidado)</option>
                  <option value="Reembolso">Reembolso / Devolução</option>
                  <option value="Outro">Outro</option>
                </select>
              ) : (
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="Pagamento a fornecedor">Pagamento a fornecedor</option>
                  <option value="Pagamento a costureira">Pagamento a costureira</option>
                  <option value="Salário">Salário</option>
                  <option value="Aluguel">Aluguel</option>
                  <option value="Conta (luz, água, etc)">Conta (luz, água, etc)</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Frete">Frete</option>
                  <option value="Material">Material / Insumos</option>
                  <option value="Outro">Outro</option>
                </select>
              )}
            </div>

            {/* Canal (só para entradas) */}
            {tipo === 'entrada' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Por onde vendeu?
                </label>
                <select
                  value={canal}
                  onChange={(e) => setCanal(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione...</option>
                  <option value="E-commerce">E-commerce (loja online)</option>
                  <option value="Loja Física">Loja Física</option>
                  <option value="Atacado">Atacado</option>
                  <option value="Misto">Misto (vários canais)</option>
                </select>
              </div>
            )}

            {/* Valor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Descrição */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição / Observação
              </label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Total de vendas do dia 10/01, Pagamento boleto fornecedor X..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
              >
                Adicionar
              </button>
              <button
                type="button"
                onClick={() => setMostrarFormulario(false)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Lançamentos */}
      <div className="space-y-4">
        {datasOrdenadas.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">
              Ainda não há lançamentos. Clique em "Novo Lançamento" para começar!
            </p>
          </div>
        ) : (
          datasOrdenadas.map(dataStr => {
            const lancamentosData = lancamentosPorData[dataStr];
            const totalEntradas = lancamentosData
              .filter(l => l.tipo === 'entrada')
              .reduce((sum, l) => sum + l.valor, 0);
            const totalSaidas = lancamentosData
              .filter(l => l.tipo === 'saida')
              .reduce((sum, l) => sum + l.valor, 0);

            return (
              <div key={dataStr} className="bg-white rounded-lg shadow">
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <h3 className="font-bold text-gray-900">
                    {formatarData(dataStr)}
                  </h3>
                  <div className="flex gap-6 mt-2 text-sm">
                    <span className="text-green-600">
                      Entradas: R$ {totalEntradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-red-600">
                      Saídas: R$ {totalSaidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-gray-700 font-medium">
                      Saldo do dia: R$ {(totalEntradas - totalSaidas).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="divide-y">
                  {lancamentosData.map(lancamento => (
                    <div
                      key={lancamento.id}
                      className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`p-2 rounded-lg ${
                          lancamento.tipo === 'entrada' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {lancamento.tipo === 'entrada' ? (
                            <TrendingUp className="h-5 w-5 text-green-600" />
                          ) : (
                            <TrendingDown className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {lancamento.categoria}
                          </p>
                          <div className="flex gap-3 text-sm text-gray-600 mt-1">
                            {lancamento.canal && (
                              <span>📍 {lancamento.canal}</span>
                            )}
                            {lancamento.descricao && (
                              <span>{lancamento.descricao}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-lg font-bold ${
                            lancamento.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {lancamento.tipo === 'entrada' ? '+' : '-'} R$ {lancamento.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Tem certeza que deseja remover este lançamento?')) {
                            onRemover(lancamento.id);
                          }
                        }}
                        className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Dica */}
      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
        <p className="text-sm text-yellow-800">
          💡 <strong>Lembre-se:</strong> Sempre lance valores consolidados (ex: total do dia, total da semana), 
          nunca pedido por pedido. Isso facilita muito sua vida!
        </p>
      </div>
    </div>
  );
}
