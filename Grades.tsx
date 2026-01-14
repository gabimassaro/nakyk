import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Grid3x3, ChevronDown, ChevronUp, Copy } from 'lucide-react';

interface ItemGrade {
  id: string;
  colecao: string;
  modelo: string;
  modelagem: string;
  cor: string;
  tamanho: string;
  lojaFisica: number;
  ecommerceBrasil: number;
  ecommerceUSA: number;
  atacado: number;
  observacoes?: string;
  criacao: string;
}

interface Colecao {
  id: string;
  nome: string;
  periodo: string;
  status: 'planejamento' | 'producao' | 'lancada' | 'finalizada';
}

const TAMANHOS_PADRAO = ['PP', 'P', 'M', 'G', 'GG', 'XG', '2XG', '3XG'];
const MODELAGENS_PADRAO = ['Slim Fit', 'Regular Fit', 'Oversized', 'Cropped', 'Longline', 'Boxy'];

export function Grades() {
  const [grades, setGrades] = useState<ItemGrade[]>([]);
  const [colecoes, setColecoes] = useState<Colecao[]>([]);
  const [colecaoSelecionada, setColecaoSelecionada] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarFormularioColecao, setMostrarFormularioColecao] = useState(false);
  const [itemEditando, setItemEditando] = useState<ItemGrade | null>(null);
  const [agrupadoPor, setAgrupadoPor] = useState<'modelo' | 'cor' | 'tamanho'>('modelo');
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());

  // Carregar dados
  useEffect(() => {
    const gradesSalvas = localStorage.getItem('grades');
    const colecoesSalvas = localStorage.getItem('colecoes');
    
    if (gradesSalvas) setGrades(JSON.parse(gradesSalvas));
    if (colecoesSalvas) setColecoes(JSON.parse(colecoesSalvas));
  }, []);

  // Salvar dados
  useEffect(() => {
    localStorage.setItem('grades', JSON.stringify(grades));
  }, [grades]);

  useEffect(() => {
    localStorage.setItem('colecoes', JSON.stringify(colecoes));
  }, [colecoes]);

  const adicionarColecao = (colecao: Omit<Colecao, 'id'>) => {
    const nova: Colecao = { ...colecao, id: Date.now().toString() };
    setColecoes([...colecoes, nova]);
    setMostrarFormularioColecao(false);
  };

  const adicionarGrade = (grade: Omit<ItemGrade, 'id' | 'criacao'>) => {
    const nova: ItemGrade = {
      ...grade,
      id: Date.now().toString(),
      criacao: new Date().toISOString(),
    };
    setGrades([...grades, nova]);
    setMostrarFormulario(false);
  };

  const atualizarGrade = (id: string, dados: Partial<ItemGrade>) => {
    setGrades(grades.map(g => g.id === id ? { ...g, ...dados } : g));
    setItemEditando(null);
    setMostrarFormulario(false);
  };

  const removerGrade = (id: string) => {
    if (confirm('Remover este item da grade?')) {
      setGrades(grades.filter(g => g.id !== id));
    }
  };

  const duplicarGrade = (item: ItemGrade) => {
    const duplicado: ItemGrade = {
      ...item,
      id: Date.now().toString(),
      criacao: new Date().toISOString(),
    };
    setGrades([...grades, duplicado]);
  };

  // Filtrar grades pela coleção selecionada
  const gradesFiltradas = colecaoSelecionada 
    ? grades.filter(g => g.colecao === colecaoSelecionada)
    : grades;

  // Calcular totais
  const calcularTotais = (items: ItemGrade[]) => {
    return {
      lojaFisica: items.reduce((sum, i) => sum + i.lojaFisica, 0),
      ecommerceBrasil: items.reduce((sum, i) => sum + i.ecommerceBrasil, 0),
      ecommerceUSA: items.reduce((sum, i) => sum + i.ecommerceUSA, 0),
      atacado: items.reduce((sum, i) => sum + i.atacado, 0),
      total: items.reduce((sum, i) => sum + i.lojaFisica + i.ecommerceBrasil + i.ecommerceUSA + i.atacado, 0),
    };
  };

  const totaisGerais = calcularTotais(gradesFiltradas);

  // Agrupar dados
  const agruparGrades = () => {
    const grupos: { [key: string]: ItemGrade[] } = {};
    
    gradesFiltradas.forEach(item => {
      const chave = item[agrupadoPor];
      if (!grupos[chave]) grupos[chave] = [];
      grupos[chave].push(item);
    });
    
    return grupos;
  };

  const toggleExpandido = (chave: string) => {
    const novos = new Set(expandidos);
    if (novos.has(chave)) {
      novos.delete(chave);
    } else {
      novos.add(chave);
    }
    setExpandidos(novos);
  };

  const gruposAgrupados = agruparGrades();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          📐 Planejamento de Grades
        </h2>
        <p className="text-indigo-100">
          Planeje suas coleções por modelo, cor, tamanho e distribua entre canais de venda
        </p>
      </div>

      {/* Estatísticas Gerais */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-purple-500">
          <h3 className="text-xs font-medium text-gray-600 mb-1">🏪 Loja Física</h3>
          <p className="text-2xl font-bold text-gray-900">{totaisGerais.lojaFisica}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
          <h3 className="text-xs font-medium text-gray-600 mb-1">🇧🇷 E-com BR</h3>
          <p className="text-2xl font-bold text-gray-900">{totaisGerais.ecommerceBrasil}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
          <h3 className="text-xs font-medium text-gray-600 mb-1">🇺🇸 E-com USA</h3>
          <p className="text-2xl font-bold text-gray-900">{totaisGerais.ecommerceUSA}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-orange-500">
          <h3 className="text-xs font-medium text-gray-600 mb-1">📦 Atacado</h3>
          <p className="text-2xl font-bold text-gray-900">{totaisGerais.atacado}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-indigo-500">
          <h3 className="text-xs font-medium text-gray-600 mb-1">🎯 Total Geral</h3>
          <p className="text-2xl font-bold text-indigo-600">{totaisGerais.total}</p>
        </div>
      </div>

      {/* Controles */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-3 flex-1">
            {/* Seletor de Coleção */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Coleção</label>
              <select
                value={colecaoSelecionada}
                onChange={(e) => setColecaoSelecionada(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todas as coleções</option>
                {colecoes.map(col => (
                  <option key={col.id} value={col.nome}>
                    {col.nome} - {col.periodo}
                  </option>
                ))}
              </select>
            </div>

            {/* Agrupar por */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Agrupar por</label>
              <select
                value={agrupadoPor}
                onChange={(e) => setAgrupadoPor(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="modelo">Modelo</option>
                <option value="cor">Cor</option>
                <option value="tamanho">Tamanho</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setMostrarFormularioColecao(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition whitespace-nowrap"
            >
              + Nova Coleção
            </button>
            <button
              onClick={() => {
                setItemEditando(null);
                setMostrarFormulario(true);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition whitespace-nowrap"
            >
              <Plus className="h-5 w-5" />
              Adicionar à Grade
            </button>
          </div>
        </div>
      </div>

      {/* Formulário Nova Coleção */}
      {mostrarFormularioColecao && (
        <FormularioColecao
          onSalvar={adicionarColecao}
          onCancelar={() => setMostrarFormularioColecao(false)}
        />
      )}

      {/* Formulário Grade */}
      {mostrarFormulario && (
        <FormularioGrade
          item={itemEditando}
          colecoes={colecoes}
          onSalvar={(dados) => {
            if (itemEditando) {
              atualizarGrade(itemEditando.id, dados);
            } else {
              adicionarGrade(dados);
            }
          }}
          onCancelar={() => {
            setMostrarFormulario(false);
            setItemEditando(null);
          }}
        />
      )}

      {/* Tabela de Grades Agrupada */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {gradesFiltradas.length === 0 ? (
          <div className="text-center py-12">
            <Grid3x3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhuma grade planejada ainda</p>
            <p className="text-gray-400 text-sm mt-2">
              Comece criando uma coleção e adicionando itens à grade
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {Object.entries(gruposAgrupados).map(([grupo, items]) => {
              const totaisGrupo = calcularTotais(items);
              const expandido = expandidos.has(grupo);

              return (
                <div key={grupo} className="border-b border-gray-200">
                  {/* Header do Grupo */}
                  <div
                    onClick={() => toggleExpandido(grupo)}
                    className="bg-gray-50 px-6 py-4 cursor-pointer hover:bg-gray-100 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {expandido ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                        <h3 className="font-bold text-gray-900 text-lg">{grupo}</h3>
                        <span className="text-sm text-gray-500">({items.length} variações)</span>
                      </div>
                      <div className="flex gap-6 text-sm">
                        <div className="text-center">
                          <p className="text-gray-500">Loja</p>
                          <p className="font-bold">{totaisGrupo.lojaFisica}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">E-com BR</p>
                          <p className="font-bold">{totaisGrupo.ecommerceBrasil}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">E-com USA</p>
                          <p className="font-bold">{totaisGrupo.ecommerceUSA}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">Atacado</p>
                          <p className="font-bold">{totaisGrupo.atacado}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">Total</p>
                          <p className="font-bold text-indigo-600">{totaisGrupo.total}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Itens do Grupo */}
                  {expandido && (
                    <table className="min-w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Modelo</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tam</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Modelagem</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Loja</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">E-com BR</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">E-com USA</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Atacado</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {items.map(item => {
                          const total = item.lojaFisica + item.ecommerceBrasil + item.ecommerceUSA + item.atacado;
                          return (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-6 py-3 text-sm font-medium text-gray-900">{item.modelo}</td>
                              <td className="px-6 py-3 text-sm">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100">
                                  {item.cor}
                                </span>
                              </td>
                              <td className="px-6 py-3 text-sm font-medium">{item.tamanho}</td>
                              <td className="px-6 py-3 text-sm text-gray-600">{item.modelagem}</td>
                              <td className="px-6 py-3 text-sm text-center">{item.lojaFisica}</td>
                              <td className="px-6 py-3 text-sm text-center">{item.ecommerceBrasil}</td>
                              <td className="px-6 py-3 text-sm text-center">{item.ecommerceUSA}</td>
                              <td className="px-6 py-3 text-sm text-center">{item.atacado}</td>
                              <td className="px-6 py-3 text-sm text-center font-bold text-indigo-600">{total}</td>
                              <td className="px-6 py-3 text-sm">
                                <div className="flex gap-2 justify-center">
                                  <button
                                    onClick={() => duplicarGrade(item)}
                                    className="text-blue-600 hover:text-blue-800"
                                    title="Duplicar"
                                  >
                                    <Copy className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setItemEditando(item);
                                      setMostrarFormulario(true);
                                    }}
                                    className="text-indigo-600 hover:text-indigo-800"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => removerGrade(item.id)}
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
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Formulário de Coleção
interface FormularioColecaoProps {
  onSalvar: (dados: Omit<Colecao, 'id'>) => void;
  onCancelar: () => void;
}

function FormularioColecao({ onSalvar, onCancelar }: FormularioColecaoProps) {
  const [dados, setDados] = useState<Omit<Colecao, 'id'>>({
    nome: '',
    periodo: '',
    status: 'planejamento',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados.nome || !dados.periodo) {
      alert('Preencha nome e período da coleção');
      return;
    }
    onSalvar(dados);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Nova Coleção</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Coleção *</label>
            <input
              type="text"
              value={dados.nome}
              onChange={(e) => setDados({ ...dados, nome: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ex: Verão 2024"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Período *</label>
            <input
              type="text"
              value={dados.periodo}
              onChange={(e) => setDados({ ...dados, periodo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ex: Jan-Mar 2024"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={dados.status}
              onChange={(e) => setDados({ ...dados, status: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="planejamento">Planejamento</option>
              <option value="producao">Produção</option>
              <option value="lancada">Lançada</option>
              <option value="finalizada">Finalizada</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onCancelar} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition">
            Criar Coleção
          </button>
        </div>
      </form>
    </div>
  );
}

// Formulário de Grade
interface FormularioGradeProps {
  item: ItemGrade | null;
  colecoes: Colecao[];
  onSalvar: (dados: Omit<ItemGrade, 'id' | 'criacao'>) => void;
  onCancelar: () => void;
}

function FormularioGrade({ item, colecoes, onSalvar, onCancelar }: FormularioGradeProps) {
  const [dados, setDados] = useState<Omit<ItemGrade, 'id' | 'criacao'>>({
    colecao: item?.colecao || '',
    modelo: item?.modelo || '',
    modelagem: item?.modelagem || 'Regular Fit',
    cor: item?.cor || '',
    tamanho: item?.tamanho || 'M',
    lojaFisica: item?.lojaFisica || 0,
    ecommerceBrasil: item?.ecommerceBrasil || 0,
    ecommerceUSA: item?.ecommerceUSA || 0,
    atacado: item?.atacado || 0,
    observacoes: item?.observacoes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dados.colecao || !dados.modelo || !dados.cor) {
      alert('Preencha coleção, modelo e cor');
      return;
    }
    onSalvar(dados);
  };

  const total = dados.lojaFisica + dados.ecommerceBrasil + dados.ecommerceUSA + dados.atacado;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">
        {item ? 'Editar Item da Grade' : 'Adicionar à Grade'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Coleção *</label>
            <select
              value={dados.colecao}
              onChange={(e) => setDados({ ...dados, colecao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              <option value="">Selecione</option>
              {colecoes.map(col => (
                <option key={col.id} value={col.nome}>{col.nome}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Modelo *</label>
            <input
              type="text"
              value={dados.modelo}
              onChange={(e) => setDados({ ...dados, modelo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Ex: Camiseta Básica"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cor *</label>
            <input
              type="text"
              value={dados.cor}
              onChange={(e) => setDados({ ...dados, cor: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Ex: Preto"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tamanho *</label>
            <select
              value={dados.tamanho}
              onChange={(e) => setDados({ ...dados, tamanho: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              {TAMANHOS_PADRAO.map(tam => (
                <option key={tam} value={tam}>{tam}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Modelagem</label>
            <select
              value={dados.modelagem}
              onChange={(e) => setDados({ ...dados, modelagem: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {MODELAGENS_PADRAO.map(mod => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">🏪 Loja Física</label>
            <input
              type="number"
              value={dados.lojaFisica}
              onChange={(e) => setDados({ ...dados, lojaFisica: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">🇧🇷 E-commerce Brasil</label>
            <input
              type="number"
              value={dados.ecommerceBrasil}
              onChange={(e) => setDados({ ...dados, ecommerceBrasil: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">🇺🇸 E-commerce USA</label>
            <input
              type="number"
              value={dados.ecommerceUSA}
              onChange={(e) => setDados({ ...dados, ecommerceUSA: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">📦 Atacado</label>
            <input
              type="number"
              value={dados.atacado}
              onChange={(e) => setDados({ ...dados, atacado: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min="0"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Observações</label>
          <textarea
            value={dados.observacoes}
            onChange={(e) => setDados({ ...dados, observacoes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={2}
            placeholder="Observações sobre esta variação..."
          />
        </div>

        {total > 0 && (
          <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded">
            <p className="text-indigo-900 font-bold">
              Total desta variação: <span className="text-2xl">{total}</span> unidades
            </p>
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onCancelar} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition">
            {item ? 'Salvar Alterações' : 'Adicionar'}
          </button>
        </div>
      </form>
    </div>
  );
}
