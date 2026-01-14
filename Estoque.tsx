import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Scissors, Zap, ShoppingBag, AlertTriangle, X, Clock } from 'lucide-react';

// Helper para formatar data/hora
const formatarDataHora = (dataISO: string): string => {
  const data = new Date(dataISO);
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

interface ItemEstoque {
  id: string;
  categoria: 'materia-prima' | 'produto-acabado' | 'aviamentos' | 'embalagens' | 'cores';
  nome: string;
  descricao: string;
  quantidade: number;
  unidade: string;
  precoUnitario: number;
  estoqueMinimo: number;
  fornecedor?: string;
  localizacao?: string;
  cor?: string; // Cor específica do item (para produtos acabados)
  codigoReferencia?: string; // Código de referência/SKU
  aplicacoes?: string[]; // Para quais tipos de peças será usada (múltipla seleção)
  ultimaAtualizacao: string;
}

// Cores pré-definidas
const CORES_PADRAO = [
  'Preto', 'Branco', 'Cinza', 'Azul Marinho', 'Azul Royal', 'Vermelho',
  'Verde', 'Amarelo', 'Rosa', 'Laranja', 'Roxo', 'Bege', 'Marrom'
];

// Aplicações/Tipos de Peças pré-definidos
const APLICACOES_PADRAO = [
  'Camiseta', 'Calça', 'Shorts', 'Moletom', 'Jaqueta', 'Vestido',
  'Saia', 'Meia', 'Cueca', 'Calcinha', 'Sutiã', 'Boné', 'Bone'
];

export function Estoque() {
  const [itens, setItens] = useState<ItemEstoque[]>([]);
  const [categoriaAtiva, setCategoriaAtiva] = useState<'todas' | 'materia-prima' | 'produto-acabado' | 'aviamentos' | 'embalagens' | 'cores'>('todas');
  const [busca, setBusca] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [itemEditando, setItemEditando] = useState<ItemEstoque | null>(null);

  // Carregar dados do localStorage
  useEffect(() => {
    const estoquesSalvos = localStorage.getItem('estoque');
    if (estoquesSalvos) {
      setItens(JSON.parse(estoquesSalvos));
    }
  }, []);

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem('estoque', JSON.stringify(itens));
  }, [itens]);

  const categorias = [
    { id: 'todas', label: 'Todos os Itens', icon: <Package className="h-5 w-5" />, color: 'blue' },
    { id: 'materia-prima', label: 'Matéria-Prima', icon: <Scissors className="h-5 w-5" />, color: 'green' },
    { id: 'produto-acabado', label: 'Produto Acabado', icon: <ShoppingBag className="h-5 w-5" />, color: 'purple' },
    { id: 'aviamentos', label: 'Aviamentos', icon: <Zap className="h-5 w-5" />, color: 'orange' },
    { id: 'embalagens', label: 'Embalagens', icon: <Package className="h-5 w-5" />, color: 'pink' },
    { id: 'cores', label: 'Cores', icon: <div className="h-5 w-5 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500" />, color: 'indigo' },
  ];

  const unidadesMedida = ['unidade', 'metro', 'kg', 'par', 'rolo', 'caixa', 'pacote'];

  const adicionarItem = (item: Omit<ItemEstoque, 'id' | 'ultimaAtualizacao'>) => {
    const novoItem: ItemEstoque = {
      ...item,
      id: Date.now().toString(),
      ultimaAtualizacao: new Date().toISOString(),
    };
    setItens([...itens, novoItem]);
    setMostrarFormulario(false);
  };

  const atualizarItem = (id: string, dados: Partial<ItemEstoque>) => {
    setItens(itens.map(item => 
      item.id === id 
        ? { ...item, ...dados, ultimaAtualizacao: new Date().toISOString() } 
        : item
    ));
    setItemEditando(null);
    setMostrarFormulario(false);
  };

  const removerItem = (id: string) => {
    if (confirm('Tem certeza que deseja remover este item do estoque?')) {
      setItens(itens.filter(item => item.id !== id));
    }
  };

  // Filtrar itens
  const itensFiltrados = itens.filter(item => {
    const matchCategoria = categoriaAtiva === 'todas' || item.categoria === categoriaAtiva;
    const matchBusca = busca === '' || 
      item.nome.toLowerCase().includes(busca.toLowerCase()) ||
      item.descricao.toLowerCase().includes(busca.toLowerCase());
    return matchCategoria && matchBusca;
  });

  // Calcular estatísticas
  const itensAbaixoMinimo = itens.filter(item => item.quantidade <= item.estoqueMinimo);
  const valorTotalEstoque = itens.reduce((sum, item) => sum + (item.quantidade * item.precoUnitario), 0);

  const getCategoriaColor = (categoria: string) => {
    const colors: Record<string, string> = {
      'materia-prima': 'green',
      'produto-acabado': 'purple',
      'aviamentos': 'orange',
      'embalagens': 'pink',
      'cores': 'indigo',
    };
    return colors[categoria] || 'gray';
  };

  return (
    <div className="space-y-6">
      {/* Header com Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Itens</h3>
          <p className="text-3xl font-bold text-gray-900">{itens.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Abaixo do Mínimo</h3>
          <p className="text-3xl font-bold text-orange-600">{itensAbaixoMinimo.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Total em Estoque</h3>
          <p className="text-3xl font-bold text-green-600">
            R$ {valorTotalEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Alertas */}
      {itensAbaixoMinimo.length > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
            <p className="text-orange-800">
              <strong>{itensAbaixoMinimo.length}</strong> {itensAbaixoMinimo.length === 1 ? 'item está' : 'itens estão'} abaixo do estoque mínimo!
            </p>
          </div>
        </div>
      )}

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-6">
          <div className="flex-1 w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome ou descrição..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <button
            onClick={() => {
              setItemEditando(null);
              setMostrarFormulario(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition whitespace-nowrap"
          >
            <Plus className="h-5 w-5" />
            Adicionar Item
          </button>
        </div>

        {/* Categorias */}
        <div className="flex flex-wrap gap-2">
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaAtiva(cat.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                categoriaAtiva === cat.id
                  ? `bg-${cat.color}-100 text-${cat.color}-700 border-2 border-${cat.color}-500`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Formulário de Adicionar/Editar */}
      {mostrarFormulario && (
        <FormularioItem
          item={itemEditando}
          onSalvar={(dados) => {
            if (itemEditando) {
              atualizarItem(itemEditando.id, dados);
            } else {
              adicionarItem(dados);
            }
          }}
          onCancelar={() => {
            setMostrarFormulario(false);
            setItemEditando(null);
          }}
          unidades={unidadesMedida}
        />
      )}

      {/* Lista de Itens */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {itensFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhum item encontrado</p>
            <p className="text-gray-400 text-sm mt-2">
              {busca ? 'Tente ajustar sua busca' : 'Adicione itens ao estoque para começar'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantidade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Preço Unit.
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {itensFiltrados.map((item) => {
                  const valorTotal = item.quantidade * item.precoUnitario;
                  const abaixoMinimo = item.quantidade <= item.estoqueMinimo;
                  const color = getCategoriaColor(item.categoria);
                  
                  return (
                    <tr key={item.id} className={abaixoMinimo ? 'bg-orange-50' : ''}>
                      <td className="px-6 py-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">{item.nome}</p>
                            {item.cor && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-700">
                                🎨 {item.cor}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{item.descricao}</p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {item.fornecedor && (
                              <p className="text-xs text-gray-400">
                                Fornecedor: {item.fornecedor}
                              </p>
                            )}
                            {item.codigoReferencia && (
                              <p className="text-xs text-gray-400">
                                SKU: {item.codigoReferencia}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
                          {item.categoria.replace('-', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className={`font-medium ${abaixoMinimo ? 'text-orange-600' : 'text-gray-900'}`}>
                            {item.quantidade} {item.unidade}
                          </p>
                          {abaixoMinimo && (
                            <p className="text-xs text-orange-600 flex items-center gap-1 mt-1">
                              <AlertTriangle className="h-3 w-3" />
                              Mín: {item.estoqueMinimo}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-900">
                        R$ {item.precoUnitario.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        R$ {valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setItemEditando(item);
                              setMostrarFormulario(true);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => removerItem(item.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de Formulário
interface FormularioItemProps {
  item: ItemEstoque | null;
  onSalvar: (dados: Omit<ItemEstoque, 'id' | 'ultimaAtualizacao'>) => void;
  onCancelar: () => void;
  unidades: string[];
}

function FormularioItem({ item, onSalvar, onCancelar, unidades }: FormularioItemProps) {
  const [dados, setDados] = useState<Omit<ItemEstoque, 'id' | 'ultimaAtualizacao'>>({
    categoria: item?.categoria || 'materia-prima',
    nome: item?.nome || '',
    descricao: item?.descricao || '',
    quantidade: item?.quantidade || 0,
    unidade: item?.unidade || 'unidade',
    precoUnitario: item?.precoUnitario || 0,
    estoqueMinimo: item?.estoqueMinimo || 0,
    fornecedor: item?.fornecedor || '',
    localizacao: item?.localizacao || '',
    cor: item?.cor || '',
    codigoReferencia: item?.codigoReferencia || '',
    aplicacoes: item?.aplicacoes || [],
  });

  // Estados para cores e objetivos customizados
  const [coresDisponiveis, setCoresDisponiveis] = useState<string[]>(CORES_PADRAO);
  const [aplicacoesDisponiveis, setAplicacoesDisponiveis] = useState<string[]>(APLICACOES_PADRAO);
  const [novaCor, setNovaCor] = useState('');
  const [novoObjetivo, setNovoObjetivo] = useState('');
  const [mostrarCampoCor, setMostrarCampoCor] = useState(false);
  const [mostrarCampoObjetivo, setMostrarCampoObjetivo] = useState(false);

  // Carregar cores e objetivos customizados do localStorage
  useEffect(() => {
    const coresSalvas = localStorage.getItem('cores_customizadas');
    const objetivosSalvos = localStorage.getItem('objetivos_customizados');
    
    if (coresSalvas) {
      const coresCustomizadas = JSON.parse(coresSalvas);
      setCoresDisponiveis([...CORES_PADRAO, ...coresCustomizadas]);
    }
    if (objetivosSalvos) {
      const objetivosCustomizados = JSON.parse(objetivosSalvos);
      setAplicacoesDisponiveis([...APLICACOES_PADRAO, ...objetivosCustomizados]);
    }
  }, []);

  const adicionarNovaCor = () => {
    if (novaCor.trim() && !coresDisponiveis.includes(novaCor.trim())) {
      const novasC = [...coresDisponiveis, novaCor.trim()];
      setCoresDisponiveis(novasC);
      setDados({ ...dados, cor: novaCor.trim() });
      
      // Salvar cores customizadas
      const coresCustomizadas = novasC.filter(c => !CORES_PADRAO.includes(c));
      localStorage.setItem('cores_customizadas', JSON.stringify(coresCustomizadas));
      
      setNovaCor('');
      setMostrarCampoCor(false);
    }
  };

  const adicionarNovoObjetivo = () => {
    if (novoObjetivo.trim() && !aplicacoesDisponiveis.includes(novoObjetivo.trim())) {
      const novosObj = [...aplicacoesDisponiveis, novoObjetivo.trim()];
      setAplicacoesDisponiveis(novosObj);
      setDados({ ...dados, aplicacoes: [...(dados.aplicacoes || []), novoObjetivo.trim()] });
      
      // Salvar objetivos customizados
      const objetivosCustomizados = novosObj.filter(o => !APLICACOES_PADRAO.includes(o));
      localStorage.setItem('objetivos_customizados', JSON.stringify(objetivosCustomizados));
      
      setNovoObjetivo('');
      setMostrarCampoObjetivo(false);
    }
  };

  // Cálculo de custo por peça (será atualizado quando integrar com produtos)
  const valorTotal = dados.quantidade * dados.precoUnitario;
  const custoPorPeca = dados.quantidade > 0 ? valorTotal / dados.quantidade : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados.nome || dados.quantidade < 0 || dados.precoUnitario < 0) {
      alert('Por favor, preencha todos os campos obrigatórios corretamente.');
      return;
    }
    onSalvar(dados);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        {item ? 'Editar Item' : 'Adicionar Novo Item'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Categoria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoria *
            </label>
            <select
              value={dados.categoria}
              onChange={(e) => setDados({ ...dados, categoria: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="materia-prima">Matéria-Prima</option>
              <option value="produto-acabado">Produto Acabado</option>
              <option value="aviamentos">Aviamentos</option>
              <option value="embalagens">Embalagens</option>
              <option value="cores">Cores</option>
            </select>
          </div>

          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Item *
            </label>
            <input
              type="text"
              value={dados.nome}
              onChange={(e) => setDados({ ...dados, nome: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Tecido Moletom Premium"
              required
            />
          </div>

          {/* Descrição */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <input
              type="text"
              value={dados.descricao}
              onChange={(e) => setDados({ ...dados, descricao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Tecido 100% algodão, cor preta"
            />
          </div>

          {/* Quantidade */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantidade *
            </label>
            <input
              type="number"
              value={dados.quantidade}
              onChange={(e) => setDados({ ...dados, quantidade: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          {/* Unidade */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unidade *
            </label>
            <select
              value={dados.unidade}
              onChange={(e) => setDados({ ...dados, unidade: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {unidades.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          {/* Preço Unitário */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preço Unitário (R$) *
            </label>
            <input
              type="number"
              value={dados.precoUnitario}
              onChange={(e) => setDados({ ...dados, precoUnitario: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          {/* Estoque Mínimo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estoque Mínimo *
            </label>
            <input
              type="number"
              value={dados.estoqueMinimo}
              onChange={(e) => setDados({ ...dados, estoqueMinimo: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          {/* Fornecedor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fornecedor
            </label>
            <input
              type="text"
              value={dados.fornecedor}
              onChange={(e) => setDados({ ...dados, fornecedor: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nome do fornecedor"
            />
          </div>

          {/* Localização */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Localização no Estoque
            </label>
            <input
              type="text"
              value={dados.localizacao}
              onChange={(e) => setDados({ ...dados, localizacao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Prateleira A3, Sala 2"
            />
          </div>

          {/* Cor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor
            </label>
            <div className="flex gap-2">
              <select
                value={mostrarCampoCor ? 'custom' : dados.cor}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setMostrarCampoCor(true);
                  } else {
                    setDados({ ...dados, cor: e.target.value });
                    setMostrarCampoCor(false);
                  }
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione uma cor</option>
                {coresDisponiveis.map(cor => (
                  <option key={cor} value={cor}>{cor}</option>
                ))}
                <option value="custom">➕ Adicionar Nova Cor</option>
              </select>
            </div>
            {mostrarCampoCor && (
              <div className="mt-2 flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <input
                  type="text"
                  value={novaCor}
                  onChange={(e) => setNovaCor(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Digite a nova cor"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), adicionarNovaCor())}
                />
                <button
                  type="button"
                  onClick={adicionarNovaCor}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarCampoCor(false);
                    setNovaCor('');
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Código de Referência/SKU */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Código de Referência/SKU
            </label>
            <input
              type="text"
              value={dados.codigoReferencia}
              onChange={(e) => setDados({ ...dados, codigoReferencia: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: SKU12345"
            />
          </div>

          {/* Aplicações/Tipos de Peças (Seleção Múltipla) */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Aplicações / Tipos de Peças (Selecione múltiplas opções)
            </label>
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
              {/* Checkboxes para seleção múltipla */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                {aplicacoesDisponiveis.map(app => (
                  <label key={app} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(dados.aplicacoes || []).includes(app)}
                      onChange={(e) => {
                        const novasAplicacoes = e.target.checked
                          ? [...(dados.aplicacoes || []), app]
                          : (dados.aplicacoes || []).filter(a => a !== app);
                        setDados({ ...dados, aplicacoes: novasAplicacoes });
                      }}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{app}</span>
                  </label>
                ))}
              </div>

              {/* Botão para adicionar nova aplicação */}
              {!mostrarCampoObjetivo && (
                <button
                  type="button"
                  onClick={() => setMostrarCampoObjetivo(true)}
                  className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 font-medium"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar Nova Aplicação
                </button>
              )}

              {/* Campo para adicionar nova aplicação */}
              {mostrarCampoObjetivo && (
                <div className="mt-2 flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <input
                    type="text"
                    value={novoObjetivo}
                    onChange={(e) => setNovoObjetivo(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Digite a nova aplicação"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), adicionarNovoObjetivo())}
                  />
                  <button
                    type="button"
                    onClick={adicionarNovoObjetivo}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarCampoObjetivo(false);
                      setNovoObjetivo('');
                    }}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Tags selecionadas */}
              {dados.aplicacoes && dados.aplicacoes.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-600 mb-2">Aplicações selecionadas:</p>
                  <div className="flex flex-wrap gap-2">
                    {dados.aplicacoes.map(app => (
                      <span key={app} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        {app}
                        <button
                          type="button"
                          onClick={() => setDados({ ...dados, aplicacoes: (dados.aplicacoes || []).filter(a => a !== app) })}
                          className="hover:bg-blue-200 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card de Cálculo Automático */}
        {dados.quantidade > 0 && dados.precoUnitario > 0 && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <h4 className="font-bold text-green-900 mb-2">💰 Cálculo Automático</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-green-700">Valor Total em Estoque:</p>
                <p className="text-lg font-bold text-green-900">
                  R$ {valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-green-700">Custo por {dados.unidade}:</p>
                <p className="text-lg font-bold text-green-900">
                  R$ {dados.precoUnitario.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-green-700">Em estoque:</p>
                <p className="text-lg font-bold text-green-900">
                  {dados.quantidade} {dados.unidade}
                </p>
              </div>
            </div>
            <div className="mt-3 p-3 bg-white rounded border border-green-200">
              <p className="text-xs text-gray-600">
                💡 <strong>Próximo passo:</strong> Vá até a página "Produtos" para cadastrar quantas unidades 
                desta matéria-prima são necessárias para fabricar cada peça (ex: 1 camiseta usa 1,5 metros de tecido).
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={onCancelar}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            {item ? 'Salvar Alterações' : 'Adicionar Item'}
          </button>
        </div>
      </form>
    </div>
  );
}