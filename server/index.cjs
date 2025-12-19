// Arquivo: server/index.cjs
const express = require('express');
const cors = require('cors');
const multer = require('multer'); // Importa o uploader
const path = require('path');
const fs = require('fs');
const db = require('./db.cjs');

const app = express();
app.use(express.json());
app.use(cors());

// --- CONFIGURAÇÃO DE UPLOAD ---
// Define onde salvar as imagens (pasta public/uploads)
const uploadDir = path.join(__dirname, '../public/uploads');

// Cria a pasta se não existir
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Gera um nome único: data_nome-original.jpg
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// ROTA DE UPLOAD: Recebe o arquivo e devolve o link
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }
    // Retorna o caminho para salvar no banco (ex: /uploads/foto.jpg)
    res.json({ url: `/uploads/${req.file.filename}` });
});

// --- ROTAS DO BANCO DE DADOS (Mantivemos iguais) ---

app.get('/api/categories', (req, res) => {
  db.all("SELECT * FROM categories", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/categories/:id', (req, res) => {
    db.get("SELECT * FROM categories WHERE id = ?", [req.params.id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    });
});

app.post('/api/categories', (req, res) => {
  const { name, bg_image } = req.body;
  const finalImage = bg_image || '/bg-tree.jpg'; 
  db.run("INSERT INTO categories (name, bg_image) VALUES (?, ?)", [name, finalImage], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name, bg_image: finalImage });
  });
});

app.put('/api/categories/:id', (req, res) => {
    const { name, bg_image } = req.body;
    db.run("UPDATE categories SET name = ?, bg_image = ? WHERE id = ?", [name, bg_image, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- SKILLS ---
app.get('/api/skills/:categoryId', (req, res) => {
  db.all("SELECT * FROM skills WHERE category_id = ?", [req.params.categoryId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/skills', (req, res) => {
  const { category_id, label, x, y, parents, status } = req.body;
  const finalStatus = status || ((parents === '') ? 'unlocked' : 'locked');
  
  db.run("INSERT INTO skills (category_id, label, x, y, parents, status) VALUES (?, ?, ?, ?, ?, ?)", 
    [category_id, label, x, y, parents, finalStatus], 
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
  });
});

app.put('/api/skills/:id', (req, res) => {
    const { label, x, y, parents, status } = req.body;
    db.run("UPDATE skills SET label = ?, x = ?, y = ?, parents = ?, status = ? WHERE id = ?", 
        [label, x, y, parents, status, req.params.id], 
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
    });
});

app.post('/api/update-skill', (req, res) => {
  const { id, status } = req.body;
  db.run("UPDATE skills SET status = ? WHERE id = ?", [status, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(3000, () => {
  console.log('Servidor com Upload rodando na porta 3000');
});