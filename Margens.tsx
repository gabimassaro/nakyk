import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, DollarSign, TrendingUp, Calculator } from 'lucide-react';

interface ItemMargem {
  id: string;
  produto: string;
  categoria: string;
  custoProdução: number;
  // Preços por canal
  precoLojaFisica: number;
  precoEcommerceBrasil: number;
  precoEcommerceUSA: number;
  precoAtacado: number;
  // Custos adicionais por canal
  custoLojaFisica: number; // Aluguel, funcionário, etc
  custoEcommerceBrasil: number; // Frete, taxas, embalagem
  custoEcommerceUSA: number; // Frete internacional, taxas
  custoAtacado: number; // Desconto atacado
  observacoes?: string;
  ultimaAtualizacao: string;
}

const CATEGORIAS_PRODUTO = [
  'Camiseta', 'Moletom', 'Calça', 'Shorts', 'Jaqueta', 'Vestido', 'Acessório', 'Outros'
];

export function Margens() {
  const [margens, setMargens] = useState<ItemMargem[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [itemEditando, setItemEditando] = useState<ItemMargem | null>(null);
  const [calculadoraAberta, setCalculadoraAberta] = useState(false);

  // Carregar dados
  useEffect(() => {
    const margensSalvas = localStorage.getItem('margens');
    if (margensSalvas) setMargens(JSON.parse(margensSalvas));
  }, []);

  // Salvar dados
  useEffect(() => {
    localStorage.setItem('margens', JSON.stringify(margens));
  }, [margens]);

  const adicionarMargem = (margem: Omit<ItemMargem, 'id' | 'ultimaAtualizacao'>) => {
    const nova: ItemMargem = {
      ...margem,
      id: Date.now().toString(),
      ultimaAtualizacao: new Date().toISOString(),
    };
    setMargens([...margens, nova]);
    setMostrarFormulario(false);
  };

  const atualizarMargem = (id: string, dados: Partial<ItemMargem>) => {
    setMargens(margens.map(m => 
      m.id === id 
        ? { ...m, ...dados, ultimaAtualizacao: new Date().toISOString() } 
        : m
    ));
    setItemEditando(null);
    setMostrarFormulario(false);
  };

  const removerMargem = (id: string) => {
    if (confirm('Remover este produto da tabela de margens?')) {
      setMargens(margens.filter(m => m.id !== id));
    }
  };

  // Calcular métricas
  const calcularMetricas = (item: ItemMargem) => {
    return {
      lojaFisica: {
        custoTotal: item.custoProdução + item.custoLojaFisica,
        lucro: item.precoLojaFisica - (item.custoProdução + item.custoLojaFisica),
        margem: item.precoLojaFisica > 0 
          ? ((item.precoLojaFisica - (item.custoProdução + item.custoLojaFisica)) / item.precoLojaFisica) * 100 
          : 0,
        markup: (item.custoProdução + item.custoLojaFisica) > 0
          ? ((item.precoLojaFisica - (item.custoProdução + item.custoLojaFisica)) / (item.custoProdução + item.custoLojaFisica)) * 100
          : 0,
      },
      ecommerceBrasil: {
        custoTotal: item.custoProdução + item.custoEcommerceBrasil,
        lucro: item.precoEcommerceBrasil - (item.custoProdução + item.custoEcommerceBrasil),
        margem: item.precoEcommerceBrasil > 0
          ? ((item.precoEcommerceBrasil - (item.custoProdução + item.custoEcommerceBrasil)) / item.precoEcommerceBrasil) * 100
          : 0,
        markup: (item.custoProdução + item.custoEcommerceBrasil) > 0
          ? ((item.precoEcommerceBrasil - (item.custoProdução + item.custoEcommerceBrasil)) / (item.custoProdução + item.custoEcommerceBrasil)) * 100
          : 0,
      },
      ecommerceUSA: {
        custoTotal: item.custoProdução + item.custoEcommerceUSA,
        lucro: item.precoEcommerceUSA - (item.custoProdução + item.custoEcommerceUSA),
        margem: item.precoEcommerceUSA > 0
          ? ((item.precoEcommerceUSA - (item.custoProdução + item.custoEcommerceUSA)) / item.precoEcommerceUSA) * 100
          : 0,
        markup: (item.custoProdução + item.custoEcommerceUSA) > 0
          ? ((item.precoEcommerceUSA - (item.custoProdução + item.custoEcommerceUSA)) / (item.custoProdução + item.custoEcommerceUSA)) * 100
          : 0,
      },
      atacado: {
        custoTotal: item.custoProdução + item.custoAtacado,
        lucro: item.precoAtacado - (item.custoProdução + item.custoAtacado),
        margem: item.precoAtacado > 0
          ? ((item.precoAtacado - (item.custoProdução + item.custoAtacado)) / item.precoAtacado) * 100
          : 0,
        markup: (item.custoProdução + item.custoAtacado) > 0
          ? ((item.precoAtacado - (item.custoProdução + item.custoAtacado)) / (item.custoProdução + item.custoAtacado)) * 100
          : 0,
      },
    };
  };

  // Calcular médias gerais
  const mediasGerais = margens.length > 0 ? {
    margemMedia: margens.reduce((sum, item) => {
      const metricas = calcularMetricas(item);
      return sum + (metricas.lojaFisica.margem + metricas.ecommerceBrasil.margem + metricas.ecommerceUSA.margem + metricas.atacado.margem) / 4;
    }, 0) / margens.length,
    markupMedio: margens.reduce((sum, item) => {
      const metricas = calcularMetricas(item);
      return sum + (metricas.lojaFisica.markup + metricas.ecommerceBrasil.markup + metricas.ecommerceUSA.markup + metricas.atacado.markup) / 4;
    }, 0) / margens.length,
  } : { margemMedia: 0, markupMedio: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          💰 Margens e Markups
        </h2>
        <p className="text-green-100">
          Controle de precificação por canal de venda e análise de rentabilidade
        </p>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">📊 Produtos Cadastrados</h3>
          <p className="text-3xl font-bold text-gray-900">{margens.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">📈 Margem Média</h3>
          <p className="text-3xl font-bold text-blue-600">
            {mediasGerais.margemMedia.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
          <h3 className="text-sm font-medium text-gray-600 mb-2">🎯 Markup Médio</h3>
          <p className="text-3xl font-bold text-purple-600">
            {mediasGerais.markupMedio.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Controles */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="bg-blue-50 p-4 rounded-lg flex-1">
            <p className="text-sm text-blue-800">
              <strong>💡 Dica:</strong> Margem = (Preço - Custo) / Preço × 100 | Markup = (Preço - Custo) / Custo × 100
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCalculadoraAberta(!calculadoraAberta)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition whitespace-nowrap"
            >
              <Calculator className="h-5 w-5" />
              Calculadora
            </button>
            <button
              onClick={() => {
                setItemEditando(null);
                setMostrarFormulario(true);
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition whitespace-nowrap"
            >
              <Plus className="h-5 w-5" />
              Novo Produto
            </button>
          </div>
        </div>
      </div>

      {/* Calculadora Rápida */}
      {calculadoraAberta && <CalculadoraRapida />}

      {/* Formulário */}
      {mostrarFormulario && (
        <FormularioMargem
          item={itemEditando}
          onSalvar={(dados) => {
            if (itemEditando) {
              atualizarMargem(itemEditando.id, dados);
            } else {
              adicionarMargem(dados);
            }
          }}
          onCancelar={() => {
            setMostrarFormulario(false);
            setItemEditando(null);
          }}
        />
      )}

      {/* Tabela de Margens */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {margens.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhum produto cadastrado</p>
            <p className="text-gray-400 text-sm mt-2">
              Adicione produtos para controlar margens e markups
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {margens.map((item) => {
              const metricas = calcularMetricas(item);
              
              return (
                <div key={item.id} className="border-b border-gray-200 last:border-b-0">
                  {/* Header do Produto */}
                  <div className="bg-gray-50 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{item.produto}</h3>
                        <div className="flex gap-4 mt-1">
                          <span className="text-sm text-gray-600">Categoria: {item.categoria}</span>
                          <span className="text-sm font-medium text-green-600">
                            Custo de Produção: R$ {item.custoProdução.toFixed(2)}
                          </span>
                        </div>
                      </div>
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
                          onClick={() => removerMargem(item.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Tabela de Canais */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6">
                    {/* Loja Física */}
                    <div className="border rounded-lg p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        🏪 Loja Física
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Preço Venda:</span>
                          <span className="font-medium">R$ {item.precoLojaFisica.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Custo Total:</span>
                          <span className="font-medium">R$ {metricas.lojaFisica.custoTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-gray-600">Lucro:</span>
                          <span className={`font-bold ${metricas.lojaFisica.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            R$ {metricas.lojaFisica.lucro.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Margem:</span>
                          <span className="font-bold text-blue-600">{metricas.lojaFisica.margem.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Markup:</span>
                          <span className="font-bold text-purple-600">{metricas.lojaFisica.markup.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* E-commerce Brasil */}
                    <div className="border rounded-lg p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        🇧🇷 E-commerce BR
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Preço Venda:</span>
                          <span className="font-medium">R$ {item.precoEcommerceBrasil.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Custo Total:</span>
                          <span className="font-medium">R$ {metricas.ecommerceBrasil.custoTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-gray-600">Lucro:</span>
                          <span className={`font-bold ${metricas.ecommerceBrasil.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            R$ {metricas.ecommerceBrasil.lucro.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Margem:</span>
                          <span className="font-bold text-blue-600">{metricas.ecommerceBrasil.margem.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Markup:</span>
                          <span className="font-bold text-purple-600">{metricas.ecommerceBrasil.markup.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* E-commerce USA */}
                    <div className="border rounded-lg p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        🇺🇸 E-commerce USA
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Preço Venda:</span>
                          <span className="font-medium">R$ {item.precoEcommerceUSA.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Custo Total:</span>
                          <span className="font-medium">R$ {metricas.ecommerceUSA.custoTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-gray-600">Lucro:</span>
                          <span className={`font-bold ${metricas.ecommerceUSA.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            R$ {metricas.ecommerceUSA.lucro.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Margem:</span>
                          <span className="font-bold text-blue-600">{metricas.ecommerceUSA.margem.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Markup:</span>
                          <span className="font-bold text-purple-600">{metricas.ecommerceUSA.markup.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Atacado */}
                    <div className="border rounded-lg p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        📦 Atacado
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Preço Venda:</span>
                          <span className="font-medium">R$ {item.precoAtacado.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Custo Total:</span>
                          <span className="font-medium">R$ {metricas.atacado.custoTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-gray-600">Lucro:</span>
                          <span className={`font-bold ${metricas.atacado.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            R$ {metricas.atacado.lucro.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Margem:</span>
                          <span className="font-bold text-blue-600">{metricas.atacado.margem.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Markup:</span>
                          <span className="font-bold text-purple-600">{metricas.atacado.markup.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Calculadora Rápida
function CalculadoraRapida() {
  const [custo, setCusto] = useState<number>(0);
  const [preco, setPreco] = useState<number>(0);
  const [margemDesejada, setMargemDesejada] = useState<number>(0);
  const [markupDesejado, setMarkupDesejado] = useState<number>(0);

  const calcularPorMargem = () => {
    if (custo > 0 && margemDesejada > 0 && margemDesejada < 100) {
      const precoCalculado = custo / (1 - (margemDesejada / 100));
      setPreco(parseFloat(precoCalculado.toFixed(2)));
    }
  };

  const calcularPorMarkup = () => {
    if (custo > 0 && markupDesejado > 0) {
      const precoCalculado = custo * (1 + (markupDesejado / 100));
      setPreco(parseFloat(precoCalculado.toFixed(2)));
    }
  };

  const margem = preco > 0 ? ((preco - custo) / preco) * 100 : 0;
  const markup = custo > 0 ? ((preco - custo) / custo) * 100 : 0;
  const lucro = preco - custo;

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg shadow p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">🧮 Calculadora Rápida</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Entrada */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Custo Total (R$)</label>
            <input
              type="number"
              value={custo || ''}
              onChange={(e) => setCusto(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
              step="0.01"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preço de Venda (R$)</label>
            <input
              type="number"
              value={preco || ''}
              onChange={(e) => setPreco(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
              step="0.01"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Margem Desejada (%)</label>
              <input
                type="number"
                value={margemDesejada || ''}
                onChange={(e) => setMargemDesejada(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
            <button
              onClick={calcularPorMargem}
              className="mt-7 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            >
              Calcular
            </button>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Markup Desejado (%)</label>
              <input
                type="number"
                value={markupDesejado || ''}
                onChange={(e) => setMarkupDesejado(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="0"
              />
            </div>
            <button
              onClick={calcularPorMarkup}
              className="mt-7 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
            >
              Calcular
            </button>
          </div>
        </div>

        {/* Resultados */}
        <div className="bg-white rounded-lg p-6 shadow">
          <h4 className="font-bold text-gray-900 mb-4">📊 Resultados</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Lucro:</span>
              <span className={`text-xl font-bold ${lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                R$ {lucro.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">Margem:</span>
              <span className="text-xl font-bold text-blue-600">{margem.toFixed(2)}%</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Markup:</span>
              <span className="text-xl font-bold text-purple-600">{markup.toFixed(2)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Formulário de Margem
interface FormularioMargemProps {
  item: ItemMargem | null;
  onSalvar: (dados: Omit<ItemMargem, 'id' | 'ultimaAtualizacao'>) => void;
  onCancelar: () => void;
}

function FormularioMargem({ item, onSalvar, onCancelar }: FormularioMargemProps) {
  const [dados, setDados] = useState<Omit<ItemMargem, 'id' | 'ultimaAtualizacao'>>({
    produto: item?.produto || '',
    categoria: item?.categoria || 'Camiseta',
    custoProdução: item?.custoProdução || 0,
    precoLojaFisica: item?.precoLojaFisica || 0,
    precoEcommerceBrasil: item?.precoEcommerceBrasil || 0,
    precoEcommerceUSA: item?.precoEcommerceUSA || 0,
    precoAtacado: item?.precoAtacado || 0,
    custoLojaFisica: item?.custoLojaFisica || 0,
    custoEcommerceBrasil: item?.custoEcommerceBrasil || 0,
    custoEcommerceUSA: item?.custoEcommerceUSA || 0,
    custoAtacado: item?.custoAtacado || 0,
    observacoes: item?.observacoes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados.produto || dados.custoProdução <= 0) {
      alert('Preencha o nome do produto e o custo de produção');
      return;
    }
    onSalvar(dados);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">
        {item ? 'Editar Produto' : 'Novo Produto'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Básicas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Produto *</label>
            <input
              type="text"
              value={dados.produto}
              onChange={(e) => setDados({ ...dados, produto: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              placeholder="Ex: Camiseta NAKYK Básica"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
            <select
              value={dados.categoria}
              onChange={(e) => setDados({ ...dados, categoria: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              {CATEGORIAS_PRODUTO.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Custo de Produção (R$) *</label>
            <input
              type="number"
              value={dados.custoProdução}
              onChange={(e) => setDados({ ...dados, custoProdução: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>

        {/* Preços e Custos por Canal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Loja Física */}
          <div className="border rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-3">🏪 Loja Física</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                <input
                  type="number"
                  value={dados.precoLojaFisica}
                  onChange={(e) => setDados({ ...dados, precoLojaFisica: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Custos Adicionais (R$)</label>
                <input
                  type="number"
                  value={dados.custoLojaFisica}
                  onChange={(e) => setDados({ ...dados, custoLojaFisica: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                  placeholder="Aluguel, funcionário..."
                />
              </div>
            </div>
          </div>

          {/* E-commerce Brasil */}
          <div className="border rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-3">🇧🇷 E-commerce Brasil</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                <input
                  type="number"
                  value={dados.precoEcommerceBrasil}
                  onChange={(e) => setDados({ ...dados, precoEcommerceBrasil: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Custos Adicionais (R$)</label>
                <input
                  type="number"
                  value={dados.custoEcommerceBrasil}
                  onChange={(e) => setDados({ ...dados, custoEcommerceBrasil: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                  placeholder="Frete, taxas, embalagem..."
                />
              </div>
            </div>
          </div>

          {/* E-commerce USA */}
          <div className="border rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-3">🇺🇸 E-commerce USA</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                <input
                  type="number"
                  value={dados.precoEcommerceUSA}
                  onChange={(e) => setDados({ ...dados, precoEcommerceUSA: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Custos Adicionais (R$)</label>
                <input
                  type="number"
                  value={dados.custoEcommerceUSA}
                  onChange={(e) => setDados({ ...dados, custoEcommerceUSA: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                  placeholder="Frete internacional, taxas..."
                />
              </div>
            </div>
          </div>

          {/* Atacado */}
          <div className="border rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-3">📦 Atacado</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                <input
                  type="number"
                  value={dados.precoAtacado}
                  onChange={(e) => setDados({ ...dados, precoAtacado: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Custos Adicionais (R$)</label>
                <input
                  type="number"
                  value={dados.custoAtacado}
                  onChange={(e) => setDados({ ...dados, custoAtacado: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  step="0.01"
                  min="0"
                  placeholder="Desconto atacado..."
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Observações</label>
          <textarea
            value={dados.observacoes}
            onChange={(e) => setDados({ ...dados, observacoes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            rows={2}
            placeholder="Observações sobre margens e precificação..."
          />
        </div>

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
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
          >
            {item ? 'Salvar Alterações' : 'Adicionar Produto'}
          </button>
        </div>
      </form>
    </div>
  );
}
