import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, User, Building2, Package } from 'lucide-react';
import { projectId, publicAnonKey } from '@/utils/supabase/info';

export interface Contato {
  id: string;
  tipo: 'pessoa_fisica' | 'pessoa_juridica';
  nome: string;
  sobrenome?: string;
  razaoSocial?: string;
  cpf?: string;
  cnpj?: string;
  email?: string;
  telefone?: string;
  categoria: 'costureira' | 'fornecedor' | 'funcionario' | 'outro';
  oQueEntrega?: string;
  
  // Dados bancários
  formaPagamento?: 'pix' | 'transferencia' | 'dinheiro' | 'boleto';
  chavePix?: string;
  tipoPix?: 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria';
  banco?: string;
  agencia?: string;
  conta?: string;
  
  notas?: string;
}

interface ContatosProps {
  onNavigate?: (aba: string) => void;
}

export function Contatos({ onNavigate }: ContatosProps) {
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [contatoEditando, setContatoEditando] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Estados do formulário
  const [tipo, setTipo] = useState<'pessoa_fisica' | 'pessoa_juridica'>('pessoa_fisica');
  const [nome, setNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [razaoSocial, setRazaoSocial] = useState('');
  const [cpf, setCpf] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [categoria, setCategoria] = useState<'costureira' | 'fornecedor' | 'funcionario' | 'outro'>('fornecedor');
  const [oQueEntrega, setOQueEntrega] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<'pix' | 'transferencia' | 'dinheiro' | 'boleto'>('pix');
  const [chavePix, setChavePix] = useState('');
  const [tipoPix, setTipoPix] = useState<'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria'>('cpf');
  const [banco, setBanco] = useState('');
  const [agencia, setAgencia] = useState('');
  const [conta, setConta] = useState('');
  const [notas, setNotas] = useState('');

  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7f99da97`;

  // Carregar contatos
  useEffect(() => {
    carregarContatos();
  }, []);

  const carregarContatos = async () => {
    try {
      setCarregando(true);
      const response = await fetch(`${API_URL}/contatos`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        // Converter array de objetos {key, value} para array de contatos
        const contatosFormatados = data.contatos.map((item: any) => ({
          id: item.key,
          ...item.value,
        }));
        setContatos(contatosFormatados);
      }
    } catch (error) {
      console.error('Erro ao carregar contatos:', error);
      alert('Erro ao carregar contatos. Verifique o console.');
    } finally {
      setCarregando(false);
    }
  };

  const limparFormulario = () => {
    setTipo('pessoa_fisica');
    setNome('');
    setSobrenome('');
    setRazaoSocial('');
    setCpf('');
    setCnpj('');
    setEmail('');
    setTelefone('');
    setCategoria('fornecedor');
    setOQueEntrega('');
    setFormaPagamento('pix');
    setChavePix('');
    setTipoPix('cpf');
    setBanco('');
    setAgencia('');
    setConta('');
    setNotas('');
    setContatoEditando(null);
  };

  const abrirEdicao = (contato: Contato) => {
    setContatoEditando(contato.id);
    setTipo(contato.tipo);
    setNome(contato.nome);
    setSobrenome(contato.sobrenome || '');
    setRazaoSocial(contato.razaoSocial || '');
    setCpf(contato.cpf || '');
    setCnpj(contato.cnpj || '');
    setEmail(contato.email || '');
    setTelefone(contato.telefone || '');
    setCategoria(contato.categoria);
    setOQueEntrega(contato.oQueEntrega || '');
    setFormaPagamento(contato.formaPagamento || 'pix');
    setChavePix(contato.chavePix || '');
    setTipoPix(contato.tipoPix || 'cpf');
    setBanco(contato.banco || '');
    setAgencia(contato.agencia || '');
    setConta(contato.conta || '');
    setNotas(contato.notas || '');
    setMostrarFormulario(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome) {
      alert('Por favor, preencha o nome');
      return;
    }

    const contatoData = {
      tipo,
      nome,
      sobrenome: tipo === 'pessoa_fisica' ? sobrenome : undefined,
      razaoSocial: tipo === 'pessoa_juridica' ? razaoSocial : undefined,
      cpf: tipo === 'pessoa_fisica' ? cpf : undefined,
      cnpj: tipo === 'pessoa_juridica' ? cnpj : undefined,
      email,
      telefone,
      categoria,
      oQueEntrega,
      formaPagamento,
      chavePix: formaPagamento === 'pix' ? chavePix : undefined,
      tipoPix: formaPagamento === 'pix' ? tipoPix : undefined,
      banco: formaPagamento === 'transferencia' ? banco : undefined,
      agencia: formaPagamento === 'transferencia' ? agencia : undefined,
      conta: formaPagamento === 'transferencia' ? conta : undefined,
      notas,
    };

    try {
      if (contatoEditando) {
        // Atualizar
        const response = await fetch(`${API_URL}/contatos/${contatoEditando}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(contatoData),
        });
        const data = await response.json();
        if (data.success) {
          await carregarContatos();
        }
      } else {
        // Criar
        const response = await fetch(`${API_URL}/contatos`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(contatoData),
        });
        const data = await response.json();
        if (data.success) {
          await carregarContatos();
        }
      }
      limparFormulario();
      setMostrarFormulario(false);
    } catch (error) {
      console.error('Erro ao salvar contato:', error);
      alert('Erro ao salvar contato. Verifique o console.');
    }
  };

  const removerContato = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este contato?')) return;

    try {
      const response = await fetch(`${API_URL}/contatos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        await carregarContatos();
      }
    } catch (error) {
      console.error('Erro ao remover contato:', error);
      alert('Erro ao remover contato. Verifique o console.');
    }
  };

  const getCategoriaIcon = (cat: string) => {
    switch (cat) {
      case 'costureira': return '✂️';
      case 'fornecedor': return '📦';
      case 'funcionario': return '👤';
      default: return '📌';
    }
  };

  const getCategoriaLabel = (cat: string) => {
    switch (cat) {
      case 'costureira': return 'Costureira';
      case 'fornecedor': return 'Fornecedor';
      case 'funcionario': return 'Funcionário';
      default: return 'Outro';
    }
  };

  const formatarCPF = (valor: string) => {
    return valor
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatarCNPJ = (valor: string) => {
    return valor
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatarTelefone = (valor: string) => {
    return valor
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  if (carregando) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Carregando contatos...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            📇 Cadastro de Contatos
          </h2>
          <p className="text-gray-600 mt-1">
            Fornecedores, costureiras, funcionários e parceiros
          </p>
        </div>
        <button
          onClick={() => {
            limparFormulario();
            setMostrarFormulario(!mostrarFormulario);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Novo Contato
        </button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Package className="h-5 w-5 text-purple-600" />
            <h3 className="font-medium text-purple-900">Fornecedores</h3>
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {contatos.filter(c => c.categoria === 'fornecedor').length}
          </p>
        </div>

        <div className="bg-pink-50 border-2 border-pink-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">✂️</span>
            <h3 className="font-medium text-pink-900">Costureiras</h3>
          </div>
          <p className="text-2xl font-bold text-pink-600">
            {contatos.filter(c => c.categoria === 'costureira').length}
          </p>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <User className="h-5 w-5 text-blue-600" />
            <h3 className="font-medium text-blue-900">Funcionários</h3>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {contatos.filter(c => c.categoria === 'funcionario').length}
          </p>
        </div>

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-5 w-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">Total</h3>
          </div>
          <p className="text-2xl font-bold text-gray-600">
            {contatos.length}
          </p>
        </div>
      </div>

      {/* Formulário */}
      {mostrarFormulario && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {contatoEditando ? 'Editar Contato' : 'Novo Contato'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tipo de pessoa */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Pessoa *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTipo('pessoa_fisica')}
                  className={`p-3 rounded-lg border-2 transition ${
                    tipo === 'pessoa_fisica'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <User className="h-6 w-6 mx-auto mb-2" />
                  <span className="text-sm font-medium">Pessoa Física</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTipo('pessoa_juridica')}
                  className={`p-3 rounded-lg border-2 transition ${
                    tipo === 'pessoa_juridica'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Building2 className="h-6 w-6 mx-auto mb-2" />
                  <span className="text-sm font-medium">Pessoa Jurídica</span>
                </button>
              </div>
            </div>

            {/* Categoria */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: 'fornecedor', label: 'Fornecedor', icon: '📦' },
                  { value: 'costureira', label: 'Costureira', icon: '✂️' },
                  { value: 'funcionario', label: 'Funcionário', icon: '👤' },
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

            {/* Dados pessoais/empresariais */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tipo === 'pessoa_fisica' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sobrenome
                    </label>
                    <input
                      type="text"
                      value={sobrenome}
                      onChange={(e) => setSobrenome(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CPF
                    </label>
                    <input
                      type="text"
                      value={cpf}
                      onChange={(e) => setCpf(formatarCPF(e.target.value))}
                      maxLength={14}
                      placeholder="000.000.000-00"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Razão Social *
                    </label>
                    <input
                      type="text"
                      value={razaoSocial}
                      onChange={(e) => setRazaoSocial(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome Fantasia
                    </label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CNPJ
                    </label>
                    <input
                      type="text"
                      value={cnpj}
                      onChange={(e) => setCnpj(formatarCNPJ(e.target.value))}
                      maxLength={18}
                      placeholder="00.000.000/0000-00"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone
                </label>
                <input
                  type="text"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  maxLength={15}
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  O que entrega / Serviço
                </label>
                <input
                  type="text"
                  value={oQueEntrega}
                  onChange={(e) => setOQueEntrega(e.target.value)}
                  placeholder="Ex: Tecidos, Camisetas prontas, Costura de peças..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Dados de pagamento */}
            <div className="border-t pt-6">
              <h4 className="font-bold text-gray-900 mb-4">💰 Dados de Pagamento</h4>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Forma de Pagamento Preferencial
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { value: 'pix', label: 'PIX' },
                    { value: 'transferencia', label: 'Transferência' },
                    { value: 'dinheiro', label: 'Dinheiro' },
                    { value: 'boleto', label: 'Boleto' },
                  ].map(forma => (
                    <button
                      key={forma.value}
                      type="button"
                      onClick={() => setFormaPagamento(forma.value as any)}
                      className={`p-3 rounded-lg border-2 transition ${
                        formaPagamento === forma.value
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-sm font-medium">{forma.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {formaPagamento === 'pix' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Chave PIX
                    </label>
                    <select
                      value={tipoPix}
                      onChange={(e) => setTipoPix(e.target.value as any)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="cpf">CPF</option>
                      <option value="cnpj">CNPJ</option>
                      <option value="email">Email</option>
                      <option value="telefone">Telefone</option>
                      <option value="aleatoria">Chave Aleatória</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chave PIX
                    </label>
                    <input
                      type="text"
                      value={chavePix}
                      onChange={(e) => setChavePix(e.target.value)}
                      placeholder="Digite a chave PIX"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              {formaPagamento === 'transferencia' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Banco
                    </label>
                    <input
                      type="text"
                      value={banco}
                      onChange={(e) => setBanco(e.target.value)}
                      placeholder="Nome do banco"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Agência
                    </label>
                    <input
                      type="text"
                      value={agencia}
                      onChange={(e) => setAgencia(e.target.value)}
                      placeholder="0000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Conta
                    </label>
                    <input
                      type="text"
                      value={conta}
                      onChange={(e) => setConta(e.target.value)}
                      placeholder="00000-0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observações
              </label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                placeholder="Anotações adicionais sobre este contato..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
              >
                {contatoEditando ? 'Salvar Alterações' : 'Adicionar Contato'}
              </button>
              <button
                type="button"
                onClick={() => {
                  limparFormulario();
                  setMostrarFormulario(false);
                }}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Contatos */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-900">Todos os Contatos</h3>
        
        {contatos.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">
              Ainda não há contatos cadastrados. Clique em "Novo Contato" para adicionar!
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {contatos.map(contato => (
              <div key={contato.id} className="bg-white rounded-lg shadow-md p-6 border-2 border-gray-200 hover:border-blue-300 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{getCategoriaIcon(contato.categoria)}</span>
                      <div>
                        <h4 className="font-bold text-lg text-gray-900">
                          {contato.tipo === 'pessoa_fisica' 
                            ? `${contato.nome} ${contato.sobrenome || ''}`
                            : contato.razaoSocial || contato.nome
                          }
                        </h4>
                        <p className="text-sm text-gray-600">{getCategoriaLabel(contato.categoria)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      {contato.cpf && (
                        <div>
                          <p className="text-gray-500">CPF</p>
                          <p className="font-medium">{contato.cpf}</p>
                        </div>
                      )}
                      {contato.cnpj && (
                        <div>
                          <p className="text-gray-500">CNPJ</p>
                          <p className="font-medium">{contato.cnpj}</p>
                        </div>
                      )}
                      {contato.email && (
                        <div>
                          <p className="text-gray-500">Email</p>
                          <p className="font-medium">{contato.email}</p>
                        </div>
                      )}
                      {contato.telefone && (
                        <div>
                          <p className="text-gray-500">Telefone</p>
                          <p className="font-medium">{contato.telefone}</p>
                        </div>
                      )}
                      {contato.oQueEntrega && (
                        <div className="md:col-span-2">
                          <p className="text-gray-500">Fornece</p>
                          <p className="font-medium">{contato.oQueEntrega}</p>
                        </div>
                      )}
                    </div>

                    {contato.formaPagamento && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-xs text-gray-500 mb-2">💰 Forma de Pagamento</p>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            {contato.formaPagamento === 'pix' && 'PIX'}
                            {contato.formaPagamento === 'transferencia' && 'Transferência'}
                            {contato.formaPagamento === 'dinheiro' && 'Dinheiro'}
                            {contato.formaPagamento === 'boleto' && 'Boleto'}
                          </span>
                          {contato.chavePix && (
                            <span className="text-sm text-gray-600">
                              Chave: {contato.chavePix}
                            </span>
                          )}
                          {contato.banco && (
                            <span className="text-sm text-gray-600">
                              {contato.banco} - Ag: {contato.agencia} - Cc: {contato.conta}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {contato.notas && (
                      <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                        <p className="text-xs text-yellow-800 font-medium mb-1">📝 Observações</p>
                        <p className="text-sm text-gray-700">{contato.notas}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => abrirEdicao(contato)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Editar"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => removerContato(contato.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Remover"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dica */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Dica:</strong> Mantenha os dados dos seus contatos sempre atualizados. 
          Quando for adicionar uma conta a pagar, você poderá selecionar rapidamente o fornecedor ou funcionário aqui cadastrado.
        </p>
      </div>
    </div>
  );
}
