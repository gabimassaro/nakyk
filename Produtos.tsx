import { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Edit2, Trash2, AlertCircle, Package, TrendingUp, Calculator, X, Clock } from 'lucide-react';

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

interface MaterialUtilizado {
  materialId: string;
  materialNome: string;
  quantidade: number;
  unidade: string;
  precoUnitario: number;
  custoTotal: number;
}

interface FichaTecnica {
  id: string;
  nomeProduto: string;
  categoria: string;
  descricao: string;
  sku: string;
  materiais: MaterialUtilizado[];
  custoProducao: number;
  tempoProducao?: string; // Em horas/minutos
  observacoes?: string;
  ultimaAtualizacao: string;
}

interface ItemEstoque {
  id: string;
  categoria: string;
  nome: string;
  quantidade: number;
  unidade: string;
  precoUnitario: number;
  aplicacoes?: string[];
}

const CATEGORIAS_PRODUTO = [
  'Camiseta', 'Moletom', 'Calça', 'Shorts', 'Jaqueta', 'Vestido', 'Saia', 'Meia', 'Cueca', 'Calcinha', 'Sutiã', 'Boné', 'Acessório'
];

export function Produtos() {
  const [fichasTecnicas, setFichasTecnicas] = useState<FichaTecnica[]>([]);
  const [estoque, setEstoque] = useState<ItemEstoque[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [fichaEditando, setFichaEditando] = useState<FichaTecnica | null>(null);
  const [produtoSelecionado, setProdutoSelecionado] = useState<string | null>(null);

  // Carregar dados
  useEffect(() => {
    const fichasSalvas = localStorage.getItem('fichas_tecnicas');
    const estoqueSalvo = localStorage.getItem('estoque');
    
    if (fichasSalvas) setFichasTecnicas(JSON.parse(fichasSalvas));
    if (estoqueSalvo) setEstoque(JSON.parse(estoqueSalvo));
  }, []);

  // Salvar fichas técnicas
  useEffect(() => {
    localStorage.setItem('fichas_tecnicas', JSON.stringify(fichasTecnicas));
  }, [fichasTecnicas]);

  const adicionarFicha = (ficha: Omit<FichaTecnica, 'id' | 'ultimaAtualizacao'>) => {
    const nova: FichaTecnica = {
      ...ficha,
      id: Date.now().toString(),
      ultimaAtualizacao: new Date().toISOString(),
    };
    setFichasTecnicas([...fichasTecnicas, nova]);
    setMostrarFormulario(false);
  };

  const atualizarFicha = (id: string, dados: Partial<FichaTecnica>) => {
    setFichasTecnicas(fichasTecnicas.map(f => 
      f.id === id 
        ? { ...f, ...dados, ultimaAtualizacao: new Date().toISOString() } 
        : f
    ));
    setFichaEditando(null);
    setMostrarFormulario(false);
  };

  const removerFicha = (id: string) => {
    if (confirm('Remover esta ficha técnica?')) {
      setFichasTecnicas(fichasTecnicas.filter(f => f.id !== id));
    }
  };

  // Calcular quantas peças posso produzir
  const calcularCapacidadeProducao = (ficha: FichaTecnica): number => {
    if (ficha.materiais.length === 0) return 0;
    
    const capacidades = ficha.materiais.map(material => {
      const itemEstoque = estoque.find(e => e.id === material.materialId);
      if (!itemEstoque) return 0;
      
      const quantidadePorPeca = material.quantidade;
      if (quantidadePorPeca === 0) return 0;
      
      return Math.floor(itemEstoque.quantidade / quantidadePorPeca);
    });
    
    return Math.min(...capacidades);
  };

  // Calcular margem sugerida
  const calcularMargemSugerida = (custoProducao: number): { minimo: number; ideal: number; premium: number } => {
    return {
      minimo: custoProducao * 2.5,  // 150% markup
      ideal: custoProducao * 3.5,   // 250% markup
      premium: custoProducao * 4.5, // 350% markup
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          🏷️ Produtos e Fichas Técnicas
        </h2>
        <p className="text-purple-100">
          Configure quanto de cada matéria-prima é necessário para produzir cada tipo de peça
        </p>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">📋 Fichas Cadastradas</h3>
          <p className="text-3xl font-bold text-gray-900">{fichasTecnicas.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">📦 Materiais Disponíveis</h3>
          <p className="text-3xl font-bold text-blue-600">{estoque.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">💰 Custo Médio</h3>
          <p className="text-3xl font-bold text-green-600">
            R$ {fichasTecnicas.length > 0 
              ? (fichasTecnicas.reduce((sum, f) => sum + f.custoProducao, 0) / fichasTecnicas.length).toFixed(2)
              : '0.00'
            }
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">🎯 Capacidade Total</h3>
          <p className="text-3xl font-bold text-orange-600">
            {fichasTecnicas.reduce((sum, f) => sum + calcularCapacidadeProducao(f), 0)} peças
          </p>
        </div>
      </div>

      {/* Botão Adicionar */}
      <div className="flex justify-end">
        <button
          onClick={() => {
            setFichaEditando(null);
            setMostrarFormulario(true);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition shadow-lg"
        >
          <Plus className="h-5 w-5" />
          Nova Ficha Técnica
        </button>
      </div>

      {/* Alerta se não houver materiais no estoque */}
      {estoque.length === 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-lg">
          <div className="flex items-center mb-2">
            <AlertCircle className="h-6 w-6 text-orange-500 mr-2" />
            <h3 className="text-lg font-bold text-orange-800">
              ⚠️ Nenhum material cadastrado no estoque
            </h3>
          </div>
          <p className="text-orange-700">
            Para criar fichas técnicas, primeiro cadastre materiais na página de <strong>Estoque</strong> 
            (tecidos, linhas, aviamentos, etc).
          </p>
        </div>
      )}

      {/* Formulário */}
      {mostrarFormulario && (
        <FormularioFichaTecnica
          ficha={fichaEditando}
          estoque={estoque}
          onSalvar={(dados) => {
            if (fichaEditando) {
              atualizarFicha(fichaEditando.id, dados);
            } else {
              adicionarFicha(dados);
            }
          }}
          onCancelar={() => {
            setMostrarFormulario(false);
            setFichaEditando(null);
          }}
        />
      )}

      {/* Lista de Fichas Técnicas */}
      <div className="space-y-4">
        {fichasTecnicas.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Nenhuma ficha técnica cadastrada
            </h3>
            <p className="text-gray-600 mb-6">
              Crie sua primeira ficha técnica para começar a calcular custos de produção
            </p>
          </div>
        ) : (
          fichasTecnicas.map((ficha) => {
            const capacidade = calcularCapacidadeProducao(ficha);
            const margemSugerida = calcularMargemSugerida(ficha.custoProducao);
            const expandido = produtoSelecionado === ficha.id;

            return (
              <div key={ficha.id} className="bg-white rounded-lg shadow overflow-hidden">
                {/* Header do Produto */}
                <div 
                  onClick={() => setProdutoSelecionado(expandido ? null : ficha.id)}
                  className="bg-gradient-to-r from-purple-50 to-blue-50 px-6 py-4 cursor-pointer hover:from-purple-100 hover:to-blue-100 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{ficha.nomeProduto}</h3>
                        <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                          {ficha.categoria}
                        </span>
                        {ficha.sku && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-mono">
                            SKU: {ficha.sku}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Custo de Produção:</p>
                          <p className="font-bold text-green-600 text-lg">
                            R$ {ficha.custoProducao.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Materiais Usados:</p>
                          <p className="font-bold text-blue-600 text-lg">{ficha.materiais.length}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Posso Produzir:</p>
                          <p className={`font-bold text-lg ${capacidade > 0 ? 'text-purple-600' : 'text-red-600'}`}>
                            {capacidade} unidades
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Preço Sugerido:</p>
                          <p className="font-bold text-orange-600 text-lg">
                            R$ {margemSugerida.ideal.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFichaEditando(ficha);
                          setMostrarFormulario(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 p-2"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removerFicha(ficha.id);
                        }}
                        className="text-red-600 hover:text-red-800 p-2"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Detalhes Expandidos */}
                {expandido && (
                  <div className="p-6 space-y-6">
                    {/* Tabela de Materiais */}
                    <div>
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <Package className="h-5 w-5 text-purple-600" />
                        Materiais Utilizados (Ficha Técnica)
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full border rounded-lg">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Qtd/Peça</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Unidade</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Preço Unit.</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Custo Total</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Em Estoque</th>
                              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Rende</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {ficha.materiais.map((material, index) => {
                              const itemEstoque = estoque.find(e => e.id === material.materialId);
                              const rendimento = itemEstoque && material.quantidade > 0
                                ? Math.floor(itemEstoque.quantidade / material.quantidade)
                                : 0;
                              
                              return (
                                <tr key={index} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {material.materialNome}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center font-bold">
                                    {material.quantidade}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center text-gray-600">
                                    {material.unidade}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center text-gray-600">
                                    R$ {material.precoUnitario.toFixed(2)}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center font-bold text-green-600">
                                    R$ {material.custoTotal.toFixed(2)}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center">
                                    <span className={`font-medium ${itemEstoque && itemEstoque.quantidade > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                                      {itemEstoque ? `${itemEstoque.quantidade} ${itemEstoque.unidade}` : 'Sem estoque'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-center">
                                    <span className={`font-bold ${rendimento > 0 ? 'text-purple-600' : 'text-red-600'}`}>
                                      {rendimento} peças
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                            <tr className="bg-green-50 font-bold">
                              <td colSpan={4} className="px-4 py-3 text-sm text-right">
                                CUSTO TOTAL DE PRODUÇÃO:
                              </td>
                              <td className="px-4 py-3 text-sm text-center text-green-700 text-lg">
                                R$ {ficha.custoProducao.toFixed(2)}
                              </td>
                              <td colSpan={2} className="px-4 py-3 text-sm text-center text-purple-700 text-lg">
                                = {capacidade} peças
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Análise de Precificação */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Margens Sugeridas */}
                      <div className="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
                        <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                          <TrendingUp className="h-5 w-5" />
                          💡 Sugestão de Preços (Baseado no Custo)
                        </h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-3 bg-white rounded border border-yellow-200">
                            <div>
                              <p className="font-medium text-gray-900">Preço Mínimo</p>
                              <p className="text-xs text-gray-600">Markup 150% | Margem 60%</p>
                            </div>
                            <p className="text-lg font-bold text-yellow-600">
                              R$ {margemSugerida.minimo.toFixed(2)}
                            </p>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-white rounded border-2 border-green-400">
                            <div>
                              <p className="font-medium text-gray-900">💚 Preço Ideal (Recomendado)</p>
                              <p className="text-xs text-gray-600">Markup 250% | Margem 71%</p>
                            </div>
                            <p className="text-lg font-bold text-green-600">
                              R$ {margemSugerida.ideal.toFixed(2)}
                            </p>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-white rounded border border-purple-300">
                            <div>
                              <p className="font-medium text-gray-900">Preço Premium</p>
                              <p className="text-xs text-gray-600">Markup 350% | Margem 78%</p>
                            </div>
                            <p className="text-lg font-bold text-purple-600">
                              R$ {margemSugerida.premium.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Capacidade de Produção */}
                      <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                        <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                          <Calculator className="h-5 w-5" />
                          📊 Análise de Capacidade
                        </h4>
                        <div className="space-y-3">
                          <div className="bg-white p-4 rounded border border-blue-200">
                            <p className="text-sm text-gray-600 mb-1">Com o estoque atual, você pode produzir:</p>
                            <p className="text-4xl font-bold text-blue-600 mb-2">{capacidade}</p>
                            <p className="text-sm text-gray-600">unidades de {ficha.nomeProduto}</p>
                          </div>
                          
                          {capacidade === 0 && (
                            <div className="bg-red-50 border border-red-200 p-3 rounded">
                              <p className="text-sm text-red-800 font-medium">
                                ⚠️ Não é possível produzir. Verifique os materiais em falta.
                              </p>
                            </div>
                          )}

                          {capacidade > 0 && (
                            <div className="bg-green-50 border border-green-200 p-3 rounded">
                              <p className="text-sm text-green-800 mb-2">
                                <strong>💰 Potencial de Faturamento:</strong>
                              </p>
                              <p className="text-xs text-gray-700">
                                {capacidade} peças × R$ {margemSugerida.ideal.toFixed(2)} = 
                                <span className="font-bold text-green-700 text-lg ml-1">
                                  R$ {(capacidade * margemSugerida.ideal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                              </p>
                            </div>
                          )}

                          {ficha.tempoProducao && (
                            <div className="bg-white p-3 rounded border border-gray-200">
                              <p className="text-sm text-gray-600">Tempo de Produção:</p>
                              <p className="font-bold text-gray-900">{ficha.tempoProducao}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Observações */}
                    {ficha.observacoes && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-bold text-gray-900 mb-2">📝 Observações:</h4>
                        <p className="text-gray-700 text-sm">{ficha.observacoes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// Formulário de Ficha Técnica
interface FormularioFichaTecnicaProps {
  ficha: FichaTecnica | null;
  estoque: ItemEstoque[];
  onSalvar: (dados: Omit<FichaTecnica, 'id' | 'ultimaAtualizacao'>) => void;
  onCancelar: () => void;
}

function FormularioFichaTecnica({ ficha, estoque, onSalvar, onCancelar }: FormularioFichaTecnicaProps) {
  const [dados, setDados] = useState<Omit<FichaTecnica, 'id' | 'ultimaAtualizacao'>>({
    nomeProduto: ficha?.nomeProduto || '',
    categoria: ficha?.categoria || 'Camiseta',
    descricao: ficha?.descricao || '',
    sku: ficha?.sku || '',
    materiais: ficha?.materiais || [],
    custoProducao: ficha?.custoProducao || 0,
    tempoProducao: ficha?.tempoProducao || '',
    observacoes: ficha?.observacoes || '',
  });

  const [materialSelecionadoId, setMaterialSelecionadoId] = useState<string>('');
  const [quantidadeMaterial, setQuantidadeMaterial] = useState<number>(0);

  // Recalcular custo de produção quando materiais mudarem
  useEffect(() => {
    const custoTotal = dados.materiais.reduce((sum, m) => sum + m.custoTotal, 0);
    setDados(prev => ({ ...prev, custoProducao: custoTotal }));
  }, [dados.materiais]);

  const adicionarMaterial = () => {
    if (!materialSelecionadoId || quantidadeMaterial <= 0) {
      alert('Selecione um material e defina a quantidade');
      return;
    }

    const itemEstoque = estoque.find(e => e.id === materialSelecionadoId);
    if (!itemEstoque) return;

    // Verificar se já existe
    if (dados.materiais.some(m => m.materialId === materialSelecionadoId)) {
      alert('Este material já foi adicionado');
      return;
    }

    const novoMaterial: MaterialUtilizado = {
      materialId: itemEstoque.id,
      materialNome: itemEstoque.nome,
      quantidade: quantidadeMaterial,
      unidade: itemEstoque.unidade,
      precoUnitario: itemEstoque.precoUnitario,
      custoTotal: quantidadeMaterial * itemEstoque.precoUnitario,
    };

    setDados({
      ...dados,
      materiais: [...dados.materiais, novoMaterial],
    });

    setMaterialSelecionadoId('');
    setQuantidadeMaterial(0);
  };

  const removerMaterial = (materialId: string) => {
    setDados({
      ...dados,
      materiais: dados.materiais.filter(m => m.materialId !== materialId),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados.nomeProduto || dados.materiais.length === 0) {
      alert('Preencha o nome do produto e adicione pelo menos um material');
      return;
    }
    onSalvar(dados);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        {ficha ? 'Editar Ficha Técnica' : 'Nova Ficha Técnica'}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Produto *</label>
            <input
              type="text"
              value={dados.nomeProduto}
              onChange={(e) => setDados({ ...dados, nomeProduto: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ex: Camiseta NAKYK Básica Preta"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categoria *</label>
            <select
              value={dados.categoria}
              onChange={(e) => setDados({ ...dados, categoria: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            >
              {CATEGORIAS_PRODUTO.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SKU / Código</label>
            <input
              type="text"
              value={dados.sku}
              onChange={(e) => setDados({ ...dados, sku: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ex: NK-CAM-BAS-BLK"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
            <textarea
              value={dados.descricao}
              onChange={(e) => setDados({ ...dados, descricao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows={2}
              placeholder="Descrição do produto..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tempo de Produção</label>
            <input
              type="text"
              value={dados.tempoProducao}
              onChange={(e) => setDados({ ...dados, tempoProducao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ex: 2 horas, 30 minutos..."
            />
          </div>
        </div>

        {/* Adicionar Materiais */}
        <div className="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
          <h4 className="font-bold text-purple-900 mb-4">📦 Adicionar Materiais à Ficha Técnica</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Material do Estoque</label>
              <select
                value={materialSelecionadoId}
                onChange={(e) => setMaterialSelecionadoId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Selecione um material</option>
                {estoque.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.nome} ({item.quantidade} {item.unidade}) - R$ {item.precoUnitario.toFixed(2)}/{item.unidade}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade por Peça</label>
              <input
                type="number"
                value={quantidadeMaterial || ''}
                onChange={(e) => setQuantidadeMaterial(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="0"
                step="0.01"
                min="0"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={adicionarMaterial}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition flex items-center justify-center gap-2"
              >
                <Plus className="h-5 w-5" />
                Adicionar Material
              </button>
            </div>
          </div>
        </div>

        {/* Lista de Materiais Adicionados */}
        {dados.materiais.length > 0 && (
          <div>
            <h4 className="font-bold text-gray-900 mb-3">Materiais Adicionados:</h4>
            <div className="border rounded-lg overflow-hidden">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Material</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Qtd/Peça</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Preço Unit.</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Custo</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {dados.materiais.map((material) => (
                    <tr key={material.materialId}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{material.materialNome}</td>
                      <td className="px-4 py-3 text-sm text-center">
                        {material.quantidade} {material.unidade}
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        R$ {material.precoUnitario.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-center font-bold text-green-600">
                        R$ {material.custoTotal.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        <button
                          type="button"
                          onClick={() => removerMaterial(material.materialId)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-green-50 font-bold">
                    <td colSpan={3} className="px-4 py-3 text-sm text-right">CUSTO TOTAL:</td>
                    <td className="px-4 py-3 text-sm text-center text-green-700 text-lg">
                      R$ {dados.custoProducao.toFixed(2)}
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Observações */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Observações</label>
          <textarea
            value={dados.observacoes}
            onChange={(e) => setDados({ ...dados, observacoes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            rows={3}
            placeholder="Observações sobre a produção, processos especiais, etc..."
          />
        </div>

        {/* Botões */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancelar}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            {ficha ? 'Salvar Alterações' : 'Criar Ficha Técnica'}
          </button>
        </div>
      </form>
    </div>
  );
}