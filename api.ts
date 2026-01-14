import { supabaseUrl, publicAnonKey } from '@/utils/supabase/info';

const API_BASE = import.meta.env.VITE_SUPABASE_FUNCTIONS_BASE || `${supabaseUrl}/functions/v1/make-server-7f99da97`;

// Helper genérico para fazer requisições
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// ========== LANÇAMENTOS ==========

export async function getLancamentos() {
  const data = await fetchAPI('/lancamentos');
  return data.lancamentos || [];
}

export async function createLancamento(lancamento: any) {
  const data = await fetchAPI('/lancamentos', {
    method: 'POST',
    body: JSON.stringify(lancamento),
  });
  return { ...lancamento, id: data.id };
}

export async function deleteLancamento(id: string) {
  await fetchAPI(`/lancamentos/${id}`, { method: 'DELETE' });
}

// ========== PASSIVOS ==========

export async function getPassivos() {
  const data = await fetchAPI('/passivos');
  return data.passivos || [];
}

export async function createPassivo(passivo: any) {
  const data = await fetchAPI('/passivos', {
    method: 'POST',
    body: JSON.stringify(passivo),
  });
  return { ...passivo, id: data.id };
}

export async function updatePassivo(id: string, passivo: any) {
  await fetchAPI(`/passivos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(passivo),
  });
}

export async function deletePassivo(id: string) {
  await fetchAPI(`/passivos/${id}`, { method: 'DELETE' });
}

// ========== CONTATOS ==========

export async function getContatos() {
  const data = await fetchAPI('/contatos');
  return data.contatos || [];
}

export async function createContato(contato: any) {
  const data = await fetchAPI('/contatos', {
    method: 'POST',
    body: JSON.stringify(contato),
  });
  return { ...contato, id: data.id };
}

export async function updateContato(id: string, contato: any) {
  await fetchAPI(`/contatos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(contato),
  });
}

export async function deleteContato(id: string) {
  await fetchAPI(`/contatos/${id}`, { method: 'DELETE' });
}

// ========== ESTOQUE ==========

export async function getEstoque() {
  const data = await fetchAPI('/estoque');
  return data.itens || [];
}

export async function createItemEstoque(item: any) {
  const data = await fetchAPI('/estoque', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return { ...item, id: data.id };
}

export async function updateItemEstoque(id: string, item: any) {
  await fetchAPI(`/estoque/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  });
}

export async function deleteItemEstoque(id: string) {
  await fetchAPI(`/estoque/${id}`, { method: 'DELETE' });
}

// ========== PRODUTOS (FICHAS TÉCNICAS) ==========

export async function getProdutos() {
  const data = await fetchAPI('/produtos');
  return data.fichas || [];
}

export async function createProduto(ficha: any) {
  const data = await fetchAPI('/produtos', {
    method: 'POST',
    body: JSON.stringify(ficha),
  });
  return { ...ficha, id: data.id };
}

export async function updateProduto(id: string, ficha: any) {
  await fetchAPI(`/produtos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(ficha),
  });
}

export async function deleteProduto(id: string) {
  await fetchAPI(`/produtos/${id}`, { method: 'DELETE' });
}

// ========== GRADES ==========

export async function getGrades() {
  const data = await fetchAPI('/grades');
  return data.grades || [];
}

export async function createGrade(grade: any) {
  const data = await fetchAPI('/grades', {
    method: 'POST',
    body: JSON.stringify(grade),
  });
  return { ...grade, id: data.id };
}

export async function updateGrade(id: string, grade: any) {
  await fetchAPI(`/grades/${id}`, {
    method: 'PUT',
    body: JSON.stringify(grade),
  });
}

export async function deleteGrade(id: string) {
  await fetchAPI(`/grades/${id}`, { method: 'DELETE' });
}

// ========== MARGENS ==========

export async function getMargens() {
  const data = await fetchAPI('/margens');
  return data.margens || [];
}

export async function createMargem(margem: any) {
  const data = await fetchAPI('/margens', {
    method: 'POST',
    body: JSON.stringify(margem),
  });
  return { ...margem, id: data.id };
}

export async function updateMargem(id: string, margem: any) {
  await fetchAPI(`/margens/${id}`, {
    method: 'PUT',
    body: JSON.stringify(margem),
  });
}

export async function deleteMargem(id: string) {
  await fetchAPI(`/margens/${id}`, { method: 'DELETE' });
}

// ========== MIGRAÇÃO DO LOCALSTORAGE ==========

export async function migrarDadosLocalStorage() {
  console.log('🔄 Iniciando migração de dados do localStorage para o banco...');
  
  try {
    // Migrar lançamentos
    const lancamentosLocal = localStorage.getItem('lancamentos');
    if (lancamentosLocal) {
      const lancamentos = JSON.parse(lancamentosLocal);
      console.log(`📝 Migrando ${lancamentos.length} lançamentos...`);
      for (const lanc of lancamentos) {
        await createLancamento(lanc);
      }
      localStorage.removeItem('lancamentos');
    }

    // Migrar passivos
    const passivosLocal = localStorage.getItem('passivos');
    if (passivosLocal) {
      const passivos = JSON.parse(passivosLocal);
      console.log(`📋 Migrando ${passivos.length} passivos...`);
      for (const pass of passivos) {
        await createPassivo(pass);
      }
      localStorage.removeItem('passivos');
    }

    // Migrar contatos
    const contatosLocal = localStorage.getItem('contatos');
    if (contatosLocal) {
      const contatos = JSON.parse(contatosLocal);
      console.log(`📞 Migrando ${contatos.length} contatos...`);
      for (const cont of contatos) {
        await createContato(cont);
      }
      localStorage.removeItem('contatos');
    }

    // Migrar estoque
    const estoqueLocal = localStorage.getItem('estoque');
    if (estoqueLocal) {
      const estoque = JSON.parse(estoqueLocal);
      console.log(`📦 Migrando ${estoque.length} itens do estoque...`);
      for (const item of estoque) {
        await createItemEstoque(item);
      }
      localStorage.removeItem('estoque');
    }

    // Migrar fichas técnicas
    const fichasLocal = localStorage.getItem('fichas_tecnicas');
    if (fichasLocal) {
      const fichas = JSON.parse(fichasLocal);
      console.log(`🛍️ Migrando ${fichas.length} fichas técnicas...`);
      for (const ficha of fichas) {
        await createProduto(ficha);
      }
      localStorage.removeItem('fichas_tecnicas');
    }

    // Migrar grades
    const gradesLocal = localStorage.getItem('grades');
    if (gradesLocal) {
      const grades = JSON.parse(gradesLocal);
      console.log(`📏 Migrando ${grades.length} grades...`);
      for (const grade of grades) {
        await createGrade(grade);
      }
      localStorage.removeItem('grades');
    }

    console.log('✅ Migração concluída com sucesso!');
    return true;
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    return false;
  }
}
