import { Lancamento, Passivo } from '@/app/App';
import { TrendingUp, TrendingDown, AlertCircle, Calendar, Package, Users, BookOpen, CheckCircle } from 'lucide-react';

type AbaType = 'inicio' | 'lancamentos' | 'passivos' | 'fluxo' | 'decisoes' | 'contatos' | 'estoque' | 'produtos' | 'grades' | 'margens';

interface DashboardInicioProps {
  lancamentos: Lancamento[];
  passivos: Passivo[];
  onNavigate: (aba: AbaType) => void;
}

export function DashboardInicio({ lancamentos, passivos, onNavigate }: DashboardInicioProps) {
  // Calcular totais financeiros
  const totalEntradas = lancamentos
    .filter(l => l.tipo === 'entrada')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const totalSaidas = lancamentos
    .filter(l => l.tipo === 'saida')
    .reduce((sum, l) => sum + l.valor, 0);
  
  const saldoAtual = totalEntradas - totalSaidas;

  // Passivos de hoje
  const hoje = new Date().toISOString().split('T')[0];
  const passivosHoje = passivos.filter(p => 
    p.status === 'pendente' && p.dataVencimento === hoje
  );
  const valorPagarHoje = passivosHoje.reduce((sum, p) => sum + p.valor, 0);

  // Próximos 7 dias
  const seteDiasDepois = new Date();
  seteDiasDepois.setDate(seteDiasDepois.getDate() + 7);
  const passivosProximos = passivos.filter(p => {
    if (p.status !== 'pendente') return false;
    const dataVenc = new Date(p.dataVencimento);
    const hj = new Date(hoje);
    return dataVenc > hj && dataVenc <= seteDiasDepois;
  });
  const valorProximos7Dias = passivosProximos.reduce((sum, p) => sum + p.valor, 0);

  // Atrasados
  const passivosAtrasados = passivos.filter(p => {
    if (p.status === 'pago') return false;
    const dataVenc = new Date(p.dataVencimento);
    const hj = new Date(hoje);
    return dataVenc < hj;
  });
  const valorAtrasado = passivosAtrasados.reduce((sum, p) => sum + p.valor, 0);

  // Total a pagar
  const totalAPagar = passivos
    .filter(p => p.status === 'pendente' || p.status === 'atrasado')
    .reduce((sum, p) => sum + p.valor, 0);

  return (
    <div className="space-y-6">
      {/* Boas-vindas */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Bem-vindo ao NAKYK 👋
        </h2>
        <p className="text-blue-100">
          Gestão completa para sua empresa de streetwear - Financeiro, Estoque e muito mais!
        </p>
      </div>

      {/* Cards de Resumo Financeiro */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">💰 Resumo Financeiro</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Saldo Atual */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-600">Dinheiro Disponível</h4>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              R$ {saldoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">Saldo atual em caixa</p>
          </div>

          {/* Pagar Hoje */}
          <div 
            onClick={() => onNavigate('passivos')}
            className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500 cursor-pointer hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-600">Pagar Hoje</h4>
              <AlertCircle className="h-5 w-5 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600">
              R$ {valorPagarHoje.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {passivosHoje.length} {passivosHoje.length === 1 ? 'pagamento' : 'pagamentos'}
            </p>
          </div>

          {/* Próximos 7 Dias */}
          <div 
            onClick={() => onNavigate('passivos')}
            className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500 cursor-pointer hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-600">Próximos 7 Dias</h4>
              <Calendar className="h-5 w-5 text-orange-500" />
            </div>
            <p className="text-2xl font-bold text-orange-600">
              R$ {valorProximos7Dias.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {passivosProximos.length} {passivosProximos.length === 1 ? 'pagamento' : 'pagamentos'}
            </p>
          </div>

          {/* Total a Pagar */}
          <div 
            onClick={() => onNavigate('passivos')}
            className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500 cursor-pointer hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-600">Total a Pagar</h4>
              <TrendingDown className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-blue-600">
              R$ {totalAPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">Todas as contas pendentes</p>
          </div>
        </div>
      </div>

      {/* Alertas Críticos */}
      {(passivosAtrasados.length > 0 || passivosHoje.length > 0) && (
        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
          <div className="flex items-center mb-3">
            <AlertCircle className="h-6 w-6 text-red-500 mr-2" />
            <h3 className="text-lg font-bold text-red-800">
              🚨 Atenção! Ação necessária
            </h3>
          </div>
          <ul className="space-y-2">
            {passivosAtrasados.length > 0 && (
              <li className="text-red-700">
                <strong>{passivosAtrasados.length}</strong> pagamento(s) atrasado(s) - 
                Total: R$ {valorAtrasado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                <button 
                  onClick={() => onNavigate('passivos')}
                  className="ml-2 underline hover:text-red-900 font-medium"
                >
                  Ver agora
                </button>
              </li>
            )}
            {passivosHoje.length > 0 && (
              <li className="text-red-700">
                <strong>{passivosHoje.length}</strong> pagamento(s) vence(m) hoje - 
                Total: R$ {valorPagarHoje.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                <button 
                  onClick={() => onNavigate('passivos')}
                  className="ml-2 underline hover:text-red-900 font-medium"
                >
                  Ver agora
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Cards de Acesso Rápido */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">⚡ Acesso Rápido</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Estoque */}
          <button
            onClick={() => onNavigate('estoque')}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-lg transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Package className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Estoque</h4>
                <p className="text-xs text-gray-500">Controle de produtos</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Gerencie matéria-prima, produtos acabados e aviamentos
            </p>
          </button>

          {/* Lançamentos */}
          <button
            onClick={() => onNavigate('lancamentos')}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-lg transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-green-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Lançamentos</h4>
                <p className="text-xs text-gray-500">Entradas e saídas</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Registre vendas, pagamentos e movimentações do dia
            </p>
          </button>

          {/* Contatos */}
          <button
            onClick={() => onNavigate('contatos')}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-lg transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Contatos</h4>
                <p className="text-xs text-gray-500">Fornecedores e funcionários</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Gerencie dados de pagamento, PIX e informações
            </p>
          </button>
        </div>
      </div>

      {/* Dica do Dia */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-l-4 border-purple-500 p-6 rounded-lg">
        <h3 className="text-lg font-bold text-purple-900 mb-2">
          💡 Dica do Dia
        </h3>
        <p className="text-purple-800">
          Mantenha seus dados atualizados diariamente! Atualize lançamentos no fim do expediente 
          e verifique contas a pagar toda segunda-feira para evitar surpresas.
        </p>
      </div>

      {/* Guia de Uso do Sistema - Para Funcionários */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-lg">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">
              📚 Guia Completo do Sistema NAKYK
            </h3>
            <p className="text-gray-600">
              Como usar todas as funcionalidades e ordem de cadastro recomendada
            </p>
          </div>
        </div>

        {/* Fluxo de Trabalho Recomendado */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg mb-6">
          <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            🔄 Ordem de Cadastro Recomendada (Para começar a usar o sistema)
          </h4>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">1</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">📞 Cadastre seus Contatos (Fornecedores e Funcionários)</p>
                <p className="text-sm text-gray-700 mt-1">
                  Primeiro, adicione todos os seus fornecedores de tecido, aviamentos, costureiras e funcionários. 
                  Cadastre dados bancários, PIX, CPF/CNPJ e formas de pagamento preferidas.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">2</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">📦 Cadastre seu Estoque (Matéria-Prima e Aviamentos)</p>
                <p className="text-sm text-gray-700 mt-1">
                  Adicione tecidos, linhas, zíperes, botões, etiquetas e embalagens. Defina quantidade em estoque, 
                  preço unitário, cor, SKU e quais peças podem ser feitas com cada material (seleção múltipla).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">3</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">🛍️ Crie suas Fichas Técnicas na página Produtos</p>
                <p className="text-sm text-gray-700 mt-1">
                  Defina quanto de cada material do estoque é usado em cada produto (ex: 1 camiseta = 1,5m de tecido + 
                  2 linhas + 1 etiqueta). O sistema calculará automaticamente o custo de produção.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">4</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">⚖️ Configure Preços e Margens</p>
                <p className="text-sm text-gray-700 mt-1">
                  Na página Margens, defina o preço de venda para cada canal (Loja Física, E-com BR, E-com USA, Atacado). 
                  O sistema mostra automaticamente margem, markup e lucro de cada produto.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">5</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">📏 Planeje suas Grades por Coleção</p>
                <p className="text-sm text-gray-700 mt-1">
                  Crie coleções (ex: Verão 2024) e planeje quantas peças de cada modelo, cor e tamanho você vai 
                  produzir para cada canal de venda. O sistema totaliza automaticamente.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">6</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">📋 Cadastre Contas a Pagar (A Pagar)</p>
                <p className="text-sm text-gray-700 mt-1">
                  Adicione boletos, salários de funcionários, pagamentos de fornecedores e costureiras. 
                  O sistema alerta automaticamente sobre vencimentos e pagamentos atrasados.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">7</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">📝 Registre Lançamentos Diários</p>
                <p className="text-sm text-gray-700 mt-1">
                  No fim do expediente, registre todas as entradas (vendas) e saídas (pagamentos feitos) do dia. 
                  Separe por canal (loja física, e-commerce, atacado).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-sm">8</span>
              <div className="flex-1">
                <p className="font-bold text-gray-900">💰 Acompanhe Fluxo de Caixa e Alertas</p>
                <p className="text-sm text-gray-700 mt-1">
                  Use diariamente para ver se tem dinheiro suficiente para pagar todas as contas pendentes. 
                  Os alertas mostram automaticamente decisões importantes.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Descrição Detalhada de Cada Módulo */}
        <div>
          <h4 className="font-bold text-gray-900 mb-4 text-xl">
            🗂️ O que cada módulo faz e para que serve:
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Dashboard */}
            <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
              <h5 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                📊 Dashboard (Tela Inicial)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Visão geral rápida da saúde financeira da empresa.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Mostra saldo disponível, pagamentos do dia, próximos vencimentos 
                e alertas urgentes. Use para começar o dia e tomar decisões rápidas.
              </p>
            </div>

            {/* Lançamentos */}
            <div className="border-2 border-green-200 rounded-lg p-4 bg-green-50">
              <h5 className="font-bold text-green-900 mb-2 flex items-center gap-2">
                📝 Lançamentos (O que aconteceu)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Registrar todas as movimentações financeiras do dia.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Cadastre vendas (entradas) e pagamentos feitos (saídas). 
                Separe por canal (loja, e-commerce, atacado) e categoria. Atualiza automaticamente o saldo.
              </p>
            </div>

            {/* A Pagar */}
            <div className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
              <h5 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                📋 A Pagar (O que ainda vou pagar)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Controlar todas as contas pendentes e vencimentos.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Adicione boletos, salários, fornecedores. O sistema alerta 
                automaticamente sobre vencimentos próximos e pagamentos atrasados. Marque como "pago" quando quitar.
              </p>
            </div>

            {/* Fluxo de Caixa */}
            <div className="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
              <h5 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                💰 Fluxo de Caixa (Visão geral automática)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Ver se tem dinheiro para pagar tudo que está pendente.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Cruza automaticamente o dinheiro disponível com as contas a pagar. 
                Mostra gráficos de entradas vs saídas e projeção futura.
              </p>
            </div>

            {/* Alertas */}
            <div className="border-2 border-orange-200 rounded-lg p-4 bg-orange-50">
              <h5 className="font-bold text-orange-900 mb-2 flex items-center gap-2">
                💡 Alertas (Decisões importantes)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Avisos automáticos sobre situações que precisam de atenção.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Alerta sobre estoque baixo, pagamentos atrasados, vencimentos próximos 
                e sugere ações para evitar problemas.
              </p>
            </div>

            {/* Estoque */}
            <div className="border-2 border-indigo-200 rounded-lg p-4 bg-indigo-50">
              <h5 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                📦 Estoque (Controle de materiais)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Gerenciar tudo que você tem guardado (tecidos, linhas, aviamentos).
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Cadastre matéria-prima, produtos acabados, aviamentos e embalagens. 
                Define quantidade, preço, cor, SKU e aplicações. Alerta quando estiver acabando.
              </p>
            </div>

            {/* Produtos */}
            <div className="border-2 border-pink-200 rounded-lg p-4 bg-pink-50">
              <h5 className="font-bold text-pink-900 mb-2 flex items-center gap-2">
                🛍️ Produtos (Fichas técnicas)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Definir quanto de cada material é usado em cada produto.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Crie fichas técnicas (ex: 1 camiseta = 1,5m tecido + 1 etiqueta). 
                O sistema calcula custo total de produção e quantas peças você pode fazer com o estoque atual.
              </p>
            </div>

            {/* Grades */}
            <div className="border-2 border-teal-200 rounded-lg p-4 bg-teal-50">
              <h5 className="font-bold text-teal-900 mb-2 flex items-center gap-2">
                📏 Grades (Planejamento de coleções)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Planejar quantas peças produzir por modelo/cor/tamanho.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Crie coleções (Verão 2024) e defina grades completas por canal de venda. 
                Agrupa por modelo, cor ou tamanho e totaliza automaticamente.
              </p>
            </div>

            {/* Margens */}
            <div className="border-2 border-emerald-200 rounded-lg p-4 bg-emerald-50">
              <h5 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                ⚖️ Margens (Precificação e lucro)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Definir preços de venda e calcular lucro de cada produto.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Configure preço de venda por canal (loja, e-commerce, atacado). 
                Calcula automaticamente margem, markup e lucro. Inclui calculadora rápida.
              </p>
            </div>

            {/* Contatos */}
            <div className="border-2 border-cyan-200 rounded-lg p-4 bg-cyan-50">
              <h5 className="font-bold text-cyan-900 mb-2 flex items-center gap-2">
                📞 Contatos (Fornecedores e funcionários)
              </h5>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Para que serve:</strong> Centralizar dados de todas as pessoas/empresas que você paga.
              </p>
              <p className="text-sm text-gray-600">
                <strong>O que faz:</strong> Cadastre fornecedores, costureiras, funcionários com dados completos: 
                PIX, dados bancários, CPF/CNPJ, email, telefone e forma de pagamento preferida.
              </p>
            </div>
          </div>
        </div>

        {/* Como o sistema funciona em harmonia */}
        <div className="mt-6 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-lg p-6">
          <h4 className="font-bold text-green-900 mb-3 text-xl">
            🔗 Como tudo se conecta e funciona junto:
          </h4>
          <div className="space-y-3 text-gray-800">
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">1.</span>
              <span>
                <strong>Contatos</strong> alimentam <strong>A Pagar</strong> (você seleciona o fornecedor ao criar uma conta)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">2.</span>
              <span>
                <strong>Estoque</strong> alimenta <strong>Produtos</strong> (fichas técnicas usam materiais do estoque)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">3.</span>
              <span>
                <strong>Produtos</strong> alimenta <strong>Margens</strong> (preços são definidos com base no custo de produção)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">4.</span>
              <span>
                <strong>Margens</strong> e <strong>Produtos</strong> alimentam <strong>Grades</strong> (planejamento de coleção baseado em preço e custo)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">5.</span>
              <span>
                <strong>Lançamentos</strong> e <strong>A Pagar</strong> alimentam <strong>Fluxo de Caixa</strong> (mostra se tem dinheiro pra pagar tudo)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">6.</span>
              <span>
                <strong>Todos os módulos</strong> alimentam <strong>Alertas</strong> (sistema cruza informações e sugere ações)
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-600 font-bold">7.</span>
              <span>
                <strong>Dashboard</strong> resume tudo em uma tela só (visão geral de toda a operação)
              </span>
            </p>
          </div>
        </div>

        {/* Dicas de Uso Diário */}
        <div className="mt-6 bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6">
          <h4 className="font-bold text-yellow-900 mb-3 text-xl">
            ⏰ Rotina Diária Recomendada:
          </h4>
          <div className="space-y-2 text-gray-800 text-sm">
            <p><strong>🌅 Manhã:</strong> Abra o Dashboard e veja alertas urgentes. Verifique pagamentos do dia em "A Pagar".</p>
            <p><strong>🌞 Durante o dia:</strong> Registre vendas conforme acontecem em "Lançamentos".</p>
            <p><strong>🌆 Fim do expediente:</strong> Finalize todos os lançamentos do dia e marque pagamentos feitos como "pago".</p>
            <p><strong>📅 Toda segunda-feira:</strong> Revise "A Pagar" da semana, cheque "Estoque" e analise "Fluxo de Caixa".</p>
            <p><strong>📊 Toda sexta-feira:</strong> Exporte relatórios em PDF da semana e analise margens dos produtos vendidos.</p>
          </div>
        </div>
      </div>
    </div>
  );
}