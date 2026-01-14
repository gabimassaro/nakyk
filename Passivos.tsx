import { useState } from 'react';
import { Passivo } from '@/app/App';
import { Plus, Trash2, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

interface PassivosProps {
  passivos: Passivo[];
  onAdicionar: (passivo: Omit<Passivo, 'id'>) => void;
  onAtualizar: (id: string, dados: Partial<Passivo>) => void;
  onRemover: (id: string) => void;
}

export function Passivos({ passivos, onAdicionar, onAtualizar, onRemover }: PassivosProps) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState<'costureira' | 'fornecedor' | 'folha' | 'boleto' | 'outro'>('fornecedor');
  const [valor, setValor] = useState('');
  const [dataVencimento, setDataVencimento] = useState('');
  const [parcela, setParcela] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nome || !valor || !dataVencimento) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    onAdicionar({
      nome,
      categoria,
      valor: parseFloat(valor),
      dataVencimento,
      status: 'pendente',
      parcela: parcela || undefined,
    });

    // Limpar formulário
    setNome('');
    setValor('');
    setDataVencimento('');
    setParcela('');
    setMostrarFormulario(false);
  };

  const marcarComoPago = (id: string) => {
    onAtualizar(id, { status: 'pago' });
  };

  // Organizar passivos por status
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const passivosOrganizados = {
    atrasados: passivos.filter(p => {
      if (p.status === 'pago') return false;
      const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
      return dataVenc < hoje;
    }),
    proximos: passivos.filter(p => {
      if (p.status === 'pago') return false;
      const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
      const seteDias = new Date(hoje.getTime() + 7 * 24 * 60 * 60 * 1000);
      return dataVenc >= hoje && dataVenc <= seteDias;
    }),
    futuros: passivos.filter(p => {
      if (p.status === 'pago') return false;
      const dataVenc = new Date(p.dataVencimento + 'T00:00:00');
      const seteDias = new Date(hoje.getTime() + 7 * 24 * 60 * 60 * 1000);
      return dataVenc > seteDias;
    }),
    pagos: passivos.filter(p => p.status === 'pago'),
  };

  const formatarData = (dataString: string) => {
    const data = new Date(dataString + 'T00:00:00');
    return data.toLocaleDateString('pt-BR');
  };

  const getCategoriaIcon = (categoria: string) => {
    switch (categoria) {
      case 'costureira': return '✂️';
      case 'fornecedor': return '📦';
      case 'folha': return '👤';
      case 'boleto': return '📄';
      default: return '📌';
    }
  };

  const getCategoriaLabel = (categoria: string) => {
    switch (categoria) {
      case 'costureira': return 'Costureira';
      case 'fornecedor': return 'Fornecedor';
      case 'folha': return 'Salário';
      case 'boleto': return 'Boleto/Conta';
      default: return 'Outro';
    }
  };

  const PassivoCard = ({ passivo, destacar = false }: { passivo: Passivo; destacar?: boolean }) => {
    const dataVenc = new Date(passivo.dataVencimento + 'T00:00:00');
    const diasAteVencimento = Math.ceil((dataVenc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    
    return (
      <div
        className={`p-4 rounded-lg border-2 transition ${
          destacar ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{getCategoriaIcon(passivo.categoria)}</span>
              <div>
                <h4 className="font-bold text-gray-900">{passivo.nome}</h4>
                <p className="text-sm text-gray-600">{getCategoriaLabel(passivo.categoria)}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <p className="text-xs text-gray-500">Valor</p>
                <p className="font-bold text-lg text-gray-900">
                  R$ {passivo.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Vencimento</p>
                <p className="font-medium text-gray-900">{formatarData(passivo.dataVencimento)}</p>
                {passivo.status === 'pendente' && diasAteVencimento >= 0 && (
                  <p className="text-xs text-gray-600">
                    {diasAteVencimento === 0 ? 'Vence hoje!' : `Faltam ${diasAteVencimento} dias`}
                  </p>
                )}
              </div>
            </div>

            {passivo.parcela && (
              <p className="text-sm text-gray-600 mt-2">
                Parcela: {passivo.parcela}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 ml-4">
            {passivo.status !== 'pago' && (
              <button
                onClick={() => marcarComoPago(passivo.id)}
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                title="Marcar como pago"
              >
                <CheckCircle className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={() => {
                if (confirm('Tem certeza que deseja remover esta conta?')) {
                  onRemover(passivo.id);
                }
              }}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              title="Remover"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            📋 A Pagar - O que ainda vou pagar
          </h2>
          <p className="text-gray-600 mt-1">
            Controle tudo que você ainda precisa pagar (compromissos futuros)
          </p>
        </div>
        <button
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Nova Conta
        </button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h3 className="font-medium text-red-900">Atrasados</h3>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {passivosOrganizados.atrasados.length}
          </p>
          <p className="text-sm text-red-700 mt-1">
            R$ {passivosOrganizados.atrasados.reduce((sum, p) => sum + p.valor, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-5 w-5 text-orange-600" />
            <h3 className="font-medium text-orange-900">Próximos 7 dias</h3>
          </div>
          <p className="text-2xl font-bold text-orange-600">
            {passivosOrganizados.proximos.length}
          </p>
          <p className="text-sm text-orange-700 mt-1">
            R$ {passivosOrganizados.proximos.reduce((sum, p) => sum + p.valor, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <h3 className="font-medium text-blue-900">Futuros</h3>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {passivosOrganizados.futuros.length}
          </p>
          <p className="text-sm text-blue-700 mt-1">
            R$ {passivosOrganizados.futuros.reduce((sum, p) => sum + p.valor, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <h3 className="font-medium text-green-900">Pagos</h3>
          </div>
          <p className="text-2xl font-bold text-green-600">
            {passivosOrganizados.pagos.length}
          </p>
          <p className="text-sm text-green-700 mt-1">
            R$ {passivosOrganizados.pagos.reduce((sum, p) => sum + p.valor, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Formulário */}
      {mostrarFormulario && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Adicionar Conta a Pagar
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Categoria */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { value: 'fornecedor', label: 'Fornecedor', icon: '📦' },
                  { value: 'costureira', label: 'Costureira', icon: '✂️' },
                  { value: 'folha', label: 'Salário', icon: '👤' },
                  { value: 'boleto', label: 'Boleto/Conta', icon: '📄' },
                  { value: 'outro', label: 'Outro', icon: '📌' },
                ].map(cat => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategoria(cat.value as any)}
                    className={`p-3 rounded-lg border-2 transition ${
                      categoria === cat.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl block mb-1">{cat.icon}</span>
                    <span className="text-sm font-medium">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Nome */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome / Descrição *
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: João (costureiro), Fornecedor X, Salário Maria..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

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

            {/* Data de Vencimento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data de Vencimento *
              </label>
              <input
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Parcela */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parcela (opcional)
              </label>
              <input
                type="text"
                value={parcela}
                onChange={(e) => setParcela(e.target.value)}
                placeholder="Ex: 1/3, 2/5..."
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

      {/* Listas de Passivos */}
      <div className="space-y-6">
        {/* Atrasados */}
        {passivosOrganizados.atrasados.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <h3 className="text-xl font-bold text-red-900">
                🚨 Atrasados - Precisa pagar urgente!
              </h3>
            </div>
            <div className="grid gap-3">
              {passivosOrganizados.atrasados.map(passivo => (
                <PassivoCard key={passivo.id} passivo={passivo} destacar />
              ))}
            </div>
          </div>
        )}

        {/* Próximos */}
        {passivosOrganizados.proximos.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-6 w-6 text-orange-600" />
              <h3 className="text-xl font-bold text-orange-900">
                ⏰ Vence nos próximos 7 dias
              </h3>
            </div>
            <div className="grid gap-3">
              {passivosOrganizados.proximos.map(passivo => (
                <PassivoCard key={passivo.id} passivo={passivo} />
              ))}
            </div>
          </div>
        )}

        {/* Futuros */}
        {passivosOrganizados.futuros.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-6 w-6 text-blue-600" />
              <h3 className="text-xl font-bold text-blue-900">
                📅 Futuros (mais de 7 dias)
              </h3>
            </div>
            <div className="grid gap-3">
              {passivosOrganizados.futuros.map(passivo => (
                <PassivoCard key={passivo.id} passivo={passivo} />
              ))}
            </div>
          </div>
        )}

        {/* Pagos */}
        {passivosOrganizados.pagos.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <h3 className="text-xl font-bold text-green-900">
                ✅ Já pagos
              </h3>
            </div>
            <div className="grid gap-3">
              {passivosOrganizados.pagos.map(passivo => (
                <PassivoCard key={passivo.id} passivo={passivo} />
              ))}
            </div>
          </div>
        )}

        {passivos.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">
              Ainda não há contas cadastradas. Clique em "Nova Conta" para adicionar!
            </p>
          </div>
        )}
      </div>

      {/* Dica */}
      <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-lg">
        <p className="text-sm text-purple-800">
          💡 <strong>Importante:</strong> Cadastre aqui tudo que você ainda VAI pagar. 
          Quando você pagar de fato, marque como pago e depois lance na área de "Lançamentos" (o que já aconteceu).
        </p>
      </div>
    </div>
  );
}
