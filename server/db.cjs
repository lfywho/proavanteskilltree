// Arquivo: server/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'skills.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabela de Categorias (ex: Sala de Aula, Secretaria)
  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    bg_image TEXT
  )`);

  // Tabela de Skills (agora guarda a Posição X, Y e o Pai aqui!)
  db.run(`CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    label TEXT,
    x INTEGER,
    y INTEGER,
    parents TEXT, -- Vamos salvar como texto separado por vírgula (ex: "1,2")
    status TEXT DEFAULT 'locked',
    FOREIGN KEY(category_id) REFERENCES categories(id)
  )`);

  // DADOS INICIAIS (Para não começar vazio)
  db.get("SELECT count(*) as count FROM categories", (err, row) => {
    if (row && row.count === 0) {
      console.log("Criando dados iniciais...");
      
      // 1. Cria a Categoria "Sala de Aula"
      db.run("INSERT INTO categories (name, bg_image) VALUES (?, ?)", ['Sala de Aula', '/bg-tree.jpg'], function(err) {
        const catId = this.lastID; // Pega o ID que acabou de ser criado (1)

        // 2. Cria as Skills dessa categoria
        const stmt = db.prepare("INSERT INTO skills (category_id, label, x, y, parents, status) VALUES (?, ?, ?, ?, ?, ?)");
        
        // (ID da Categoria, Nome, X, Y, Pais, Status)
        stmt.run(catId, 'Início', 50, 55, '', 'unlocked'); // Root
        stmt.run(catId, 'Kit Ryzen', 50, 12, 'Início', 'locked');
        stmt.run(catId, 'Reuniões', 38, 25, 'Início', 'available');
        stmt.run(catId, 'Equipamentos', 62, 25, 'Início', 'available');
        
        stmt.finalize();
      });
    }
  });
});

module.exports = db;