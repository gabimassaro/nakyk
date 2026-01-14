import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-7f99da97/health", (c) => {
  return c.json({ status: "ok" });
});

// ========== CONTATOS (Fornecedores/Funcionários) ==========

// Listar todos os contatos
app.get("/make-server-7f99da97/contatos", async (c) => {
  try {
    const contatos = await kv.getByPrefix("contato:");
    return c.json({ success: true, contatos });
  } catch (error) {
    console.log("Erro ao listar contatos:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar contato
app.post("/make-server-7f99da97/contatos", async (c) => {
  try {
    const body = await c.req.json();
    const id = `contato:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, contato: body });
  } catch (error) {
    console.log("Erro ao criar contato:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar contato
app.put("/make-server-7f99da97/contatos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, contato: body });
  } catch (error) {
    console.log("Erro ao atualizar contato:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar contato
app.delete("/make-server-7f99da97/contatos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar contato:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== LANÇAMENTOS ==========

// Listar todos os lançamentos
app.get("/make-server-7f99da97/lancamentos", async (c) => {
  try {
    const lancamentos = await kv.getByPrefix("lancamento:");
    return c.json({ success: true, lancamentos });
  } catch (error) {
    console.log("Erro ao listar lançamentos:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar lançamento
app.post("/make-server-7f99da97/lancamentos", async (c) => {
  try {
    const body = await c.req.json();
    const id = `lancamento:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, lancamento: body });
  } catch (error) {
    console.log("Erro ao criar lançamento:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar lançamento
app.delete("/make-server-7f99da97/lancamentos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar lançamento:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== PASSIVOS ==========

// Listar todos os passivos
app.get("/make-server-7f99da97/passivos", async (c) => {
  try {
    const passivos = await kv.getByPrefix("passivo:");
    return c.json({ success: true, passivos });
  } catch (error) {
    console.log("Erro ao listar passivos:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar passivo
app.post("/make-server-7f99da97/passivos", async (c) => {
  try {
    const body = await c.req.json();
    const id = `passivo:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, passivo: body });
  } catch (error) {
    console.log("Erro ao criar passivo:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar passivo
app.put("/make-server-7f99da97/passivos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, passivo: body });
  } catch (error) {
    console.log("Erro ao atualizar passivo:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar passivo
app.delete("/make-server-7f99da97/passivos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar passivo:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== ESTOQUE ==========

// Listar todos os itens do estoque
app.get("/make-server-7f99da97/estoque", async (c) => {
  try {
    const itens = await kv.getByPrefix("estoque:");
    return c.json({ success: true, itens });
  } catch (error) {
    console.log("Erro ao listar estoque:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar item do estoque
app.post("/make-server-7f99da97/estoque", async (c) => {
  try {
    const body = await c.req.json();
    const id = `estoque:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, item: body });
  } catch (error) {
    console.log("Erro ao criar item do estoque:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar item do estoque
app.put("/make-server-7f99da97/estoque/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, item: body });
  } catch (error) {
    console.log("Erro ao atualizar item do estoque:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar item do estoque
app.delete("/make-server-7f99da97/estoque/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar item do estoque:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== PRODUTOS (FICHAS TÉCNICAS) ==========

// Listar todas as fichas técnicas
app.get("/make-server-7f99da97/produtos", async (c) => {
  try {
    const fichas = await kv.getByPrefix("produto:");
    return c.json({ success: true, fichas });
  } catch (error) {
    console.log("Erro ao listar produtos:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar ficha técnica
app.post("/make-server-7f99da97/produtos", async (c) => {
  try {
    const body = await c.req.json();
    const id = `produto:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, ficha: body });
  } catch (error) {
    console.log("Erro ao criar produto:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar ficha técnica
app.put("/make-server-7f99da97/produtos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, ficha: body });
  } catch (error) {
    console.log("Erro ao atualizar produto:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar ficha técnica
app.delete("/make-server-7f99da97/produtos/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar produto:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== GRADES ==========

// Listar todas as grades
app.get("/make-server-7f99da97/grades", async (c) => {
  try {
    const grades = await kv.getByPrefix("grade:");
    return c.json({ success: true, grades });
  } catch (error) {
    console.log("Erro ao listar grades:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Criar grade
app.post("/make-server-7f99da97/grades", async (c) => {
  try {
    const body = await c.req.json();
    const id = `grade:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, grade: body });
  } catch (error) {
    console.log("Erro ao criar grade:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar grade
app.put("/make-server-7f99da97/grades/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, grade: body });
  } catch (error) {
    console.log("Erro ao atualizar grade:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar grade
app.delete("/make-server-7f99da97/grades/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar grade:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// ========== MARGENS ==========

// Listar todas as margens
app.get("/make-server-7f99da97/margens", async (c) => {
  try {
    const margens = await kv.getByPrefix("margem:");
    return c.json({ success: true, margens });
  } catch (error) {
    console.log("Erro ao listar margens:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Salvar margem
app.post("/make-server-7f99da97/margens", async (c) => {
  try {
    const body = await c.req.json();
    const id = `margem:${Date.now()}`;
    await kv.set(id, body);
    return c.json({ success: true, id, margem: body });
  } catch (error) {
    console.log("Erro ao salvar margem:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Atualizar margem
app.put("/make-server-7f99da97/margens/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    await kv.set(id, body);
    return c.json({ success: true, id, margem: body });
  } catch (error) {
    console.log("Erro ao atualizar margem:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Deletar margem
app.delete("/make-server-7f99da97/margens/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log("Erro ao deletar margem:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);