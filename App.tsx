import { useState, useEffect } from 'react';
import { Menu, X, CloudOff, Cloud } from 'lucide-react';
import { DashboardInicio } from '@/app/components/DashboardInicio';
import { Lancamentos } from '@/app/components/Lancamentos';
import { Passivos } from '@/app/components/Passivos';
import { FluxoCaixa } from '@/app/components/FluxoCaixa';
import { Decisoes } from '@/app/components/Decisoes';
import { Contatos } from '@/app/components/Contatos';
import { Estoque } from '@/app/components/Estoque';
import { Produtos } from '@/app/components/Produtos';
import { Grades } from '@/app/components/Grades';
import { Margens } from '@/app/components/Margens';
import { DRE } from '@/app/components/DRE';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import * as api from '/src/utils/api';

export interface Lancamento {
  id: string;
  data: string;
  tipo: 'entrada' | 'saida';
  categoria: string;
  canal?: string;
  valor: number;
  descricao: string;
}

export interface Passivo {
  id: string;
  nome: string;
  categoria: 'costureira' | 'fornecedor' | 'folha' | 'boleto' | 'outro';
  valor: number;
  dataVencimento: string;
  status: 'pendente' | 'pago' | 'atrasado';
  parcela?: string;
}

type AbaType = 'inicio' | 'lancamentos' | 'passivos' | 'fluxo' | 'decisoes' | 'contatos' | 'estoque' | 'produtos' | 'grades' | 'margens' | 'dre';

function App() {
  const [menuAberto, setMenuAberto] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState<AbaType>('inicio');
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [passivos, setPassivos] = useState<Passivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sincronizado, setSincronizado] = useState(false);

  // Carregar dados do servidor
  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setCarregando(true);
      
      // Verificar se há dados no localStorage para migrar
      const temDadosLocal = localStorage.getItem('lancamentos') || 
                           localStorage.getItem('passivos') || 
                           localStorage.getItem('contatos') ||
                           localStorage.getItem('estoque') ||
                           localStorage.getItem('fichas_tecnicas') ||
                           localStorage.getItem('grades');
      
      if (temDadosLocal) {
        console.log('🔄 Detectados dados no localStorage, iniciando migração...');
        await api.migrarDadosLocalStorage();
        console.log('✅ Migração concluída!');
      }
      
      // Carregar dados do servidor
      const [lancsData, passivsData] = await Promise.all([
        api.getLancamentos(),
        api.getPassivos(),
      ]);
      
      setLancamentos(lancsData);
      setPassivos(passivsData);
      setSincronizado(true);
      
      console.log('✅ Dados carregados do servidor!');
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      alert('Erro ao conectar com o servidor. Verifique sua conexão.');
      setSincronizado(false);
    } finally {
      setCarregando(false);
    }
  };

  const adicionarLancamento = async (lancamento: Omit<Lancamento, 'id'>) => {
    try {
      const novoLancamento = await api.createLancamento(lancamento);
      setLancamentos([...lancamentos, novoLancamento]);
    } catch (error) {
      console.error('Erro ao adicionar lançamento:', error);
      alert('Erro ao salvar lançamento. Tente novamente.');
    }
  };

  const removerLancamento = async (id: string) => {
    try {
      await api.deleteLancamento(id);
      setLancamentos(lancamentos.filter(l => l.id !== id));
    } catch (error) {
      console.error('Erro ao remover lançamento:', error);
      alert('Erro ao remover lançamento. Tente novamente.');
    }
  };

  const adicionarPassivo = async (passivo: Omit<Passivo, 'id'>) => {
    try {
      const novoPassivo = await api.createPassivo(passivo);
      setPassivos([...passivos, novoPassivo]);
    } catch (error) {
      console.error('Erro ao adicionar passivo:', error);
      alert('Erro ao salvar passivo. Tente novamente.');
    }
  };

  const atualizarPassivo = async (id: string, dados: Partial<Passivo>) => {
    try {
      const passivoAtualizado = { ...passivos.find(p => p.id === id)!, ...dados };
      await api.updatePassivo(id, passivoAtualizado);
      setPassivos(passivos.map(p => p.id === id ? passivoAtualizado : p));
    } catch (error) {
      console.error('Erro ao atualizar passivo:', error);
      alert('Erro ao atualizar passivo. Tente novamente.');
    }
  };

  const removerPassivo = async (id: string) => {
    try {
      await api.deletePassivo(id);
      setPassivos(passivos.filter(p => p.id !== id));
    } catch (error) {
      console.error('Erro ao remover passivo:', error);
      alert('Erro ao remover passivo. Tente novamente.');
    }
  };

  const menuItens = [
    { id: 'inicio', label: 'Dashboard', icon: '📊', secao: 'geral' },
    // Área Financeira
    { id: 'separador-financeiro', label: 'ÁREA FINANCEIRA', tipo: 'separador' },
    { id: 'lancamentos', label: 'Lançamentos', icon: '📝', descricao: 'O que aconteceu', secao: 'financeiro' },
    { id: 'passivos', label: 'A Pagar', icon: '📋', descricao: 'O que vou pagar', secao: 'financeiro' },
    { id: 'fluxo', label: 'Fluxo de Caixa', icon: '💰', descricao: 'Visão geral', secao: 'financeiro' },
    { id: 'dre', label: 'DRE', icon: '📈', descricao: 'Demonstração de Resultados', secao: 'financeiro' },
    { id: 'decisoes', label: 'Alertas', icon: '💡', descricao: 'Decisões importantes', secao: 'financeiro' },
    // Área de Controle
    { id: 'separador-controle', label: 'ÁREA DE CONTROLE', tipo: 'separador' },
    { id: 'estoque', label: 'Estoque', icon: '📦', descricao: 'Materiais e produtos', secao: 'controle' },
    { id: 'produtos', label: 'Produtos', icon: '🛍️', descricao: 'Fichas técnicas', secao: 'controle' },
    { id: 'grades', label: 'Grades', icon: '📏', descricao: 'Planejamento de coleções', secao: 'controle' },
    { id: 'margens', label: 'Margens', icon: '⚖️', descricao: 'Precificação e lucro', secao: 'controle' },
    { id: 'contatos', label: 'Contatos', icon: '📞', descricao: 'Fornecedores', secao: 'controle' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`${menuAberto ? 'w-64' : 'w-20'} bg-gray-900 text-white transition-all duration-300 flex flex-col fixed h-full z-20`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          {menuAberto && (
            <div>
              <h1 className="text-xl font-bold">NAKYK</h1>
              <p className="text-xs text-gray-400">Gestão Completa</p>
            </div>
          )}
          <button
            onClick={() => setMenuAberto(!menuAberto)}
            className="p-2 hover:bg-gray-800 rounded-lg transition"
          >
            {menuAberto ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItens.map((item) => {
            // Renderizar separador
            if (item.tipo === 'separador') {
              return menuAberto ? (
                <div key={item.id} className="pt-4 pb-2">
                  <div className="border-t border-gray-700 mb-2"></div>
                  <p className="text-xs font-bold text-gray-400 px-3">{item.label}</p>
                </div>
              ) : (
                <div key={item.id} className="py-2">
                  <div className="border-t border-gray-700"></div>
                </div>
              );
            }

            // Renderizar item normal
            return (
              <button
                key={item.id}
                onClick={() => setAbaAtiva(item.id as AbaType)}
                className={`w-full text-left p-3 rounded-lg transition ${
                  abaAtiva === item.id
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-800 text-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  {menuAberto && (
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.label}</p>
                      {item.descricao && (
                        <p className="text-xs text-gray-400 truncate">{item.descricao}</p>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        {menuAberto && (
          <div className="p-4 border-t border-gray-700">
            <p className="text-xs text-gray-400 text-center">
              Streetwear Management System
            </p>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={`flex-1 ${menuAberto ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {menuItens.find(item => item.id === abaAtiva)?.label}
                </h2>
                {menuItens.find(item => item.id === abaAtiva)?.descricao && (
                  <p className="text-sm text-gray-600">
                    {menuItens.find(item => item.id === abaAtiva)?.descricao}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date().toLocaleDateString('pt-BR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                <div className="flex items-center gap-2 justify-end mt-1">
                  {carregando ? (
                    <span className="text-xs text-gray-400">Carregando...</span>
                  ) : sincronizado ? (
                    <>
                      <Cloud className="h-4 w-4 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Sincronizado</span>
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-4 w-4 text-red-500" />
                      <span className="text-xs text-red-600 font-medium">Offline</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          {/* Loading State */}
          {carregando ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg font-medium">Carregando seus dados...</p>
                <p className="text-gray-400 text-sm mt-2">Conectando ao servidor</p>
              </div>
            </div>
          ) : (
            <>
              {/* Banner de Boas-Vindas - Sistema com Banco de Dados */}
              {sincronizado && abaAtiva === 'inicio' && (
                <div className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-lg p-6 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <Cloud className="h-12 w-12 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        🎉 Sistema Agora com Banco de Dados em Nuvem!
                      </h3>
                      <div className="space-y-2 text-sm text-gray-700">
                        <p>
                          <strong className="text-green-700">✅ Seus dados estão seguros!</strong> Tudo que você cadastrar agora fica salvo permanentemente em um banco de dados profissional na nuvem.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                          <div className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span><strong>Backup automático:</strong> Seus dados nunca serão perdidos</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span><strong>Acesso de qualquer lugar:</strong> PC, notebook ou celular</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span><strong>Sincronização automática:</strong> Dados sempre atualizados</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span><strong>Segurança profissional:</strong> Servidor protegido</span>
                          </div>
                        </div>
                        <div className="mt-4 p-3 bg-blue-100 rounded border border-blue-300">
                          <p className="text-blue-900 font-medium">
                            💡 <strong>Pode usar tranquilo no dia a dia!</strong> Mesmo se limpar o cache do navegador, seus dados estarão seguros na nuvem.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {abaAtiva === 'inicio' && (
                <DashboardInicio 
                  lancamentos={lancamentos} 
                  passivos={passivos}
                  onNavigate={setAbaAtiva}
                />
              )}
              {abaAtiva === 'lancamentos' && (
                <Lancamentos
                  lancamentos={lancamentos}
                  onAdicionar={adicionarLancamento}
                  onRemover={removerLancamento}
                />
              )}
              {abaAtiva === 'passivos' && (
                <Passivos
                  passivos={passivos}
                  onAdicionar={adicionarPassivo}
                  onAtualizar={atualizarPassivo}
                  onRemover={removerPassivo}
                />
              )}
              {abaAtiva === 'fluxo' && (
                <FluxoCaixa
                  lancamentos={lancamentos}
                  passivos={passivos}
                />
              )}
              {abaAtiva === 'decisoes' && (
                <Decisoes
                  lancamentos={lancamentos}
                  passivos={passivos}
                />
              )}
              {abaAtiva === 'estoque' && (
                <Estoque />
              )}
              {abaAtiva === 'produtos' && (
                <Produtos />
              )}
              {abaAtiva === 'grades' && (
                <Grades />
              )}
              {abaAtiva === 'margens' && (
                <Margens />
              )}
              {abaAtiva === 'contatos' && (
                <Contatos />
              )}
              {abaAtiva === 'dre' && (
                <DRE />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;