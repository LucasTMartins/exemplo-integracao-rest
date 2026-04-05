const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Verifica se o diretório para persistência do banco de dados local existe
const dbDir = path.resolve(__dirname, 'local_db');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Inicializa ou conecta ao arquivo SQLite
const dbPath = path.join(dbDir, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error("Erro ao abrir banco de dados SQLite", err.message);
    else console.log("Conectado ao banco de dados SQLite.");
});

// Cria tabela se não existir
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    email TEXT,
    cep TEXT,
    logradouro TEXT,
    localidade TEXT,
    uf TEXT
  )`);
});

// Rota para listar clientes do SQLite
app.get('/api/clientes', (req, res) => {
    db.all("SELECT * FROM clientes ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const clientesFormatados = rows.map(r => ({
            id: r.id,
            nome: r.nome,
            email: r.email,
            cep: r.cep,
            endereco: {
                logradouro: r.logradouro,
                localidade: r.localidade,
                uf: r.uf
            }
        }));
        res.json(clientesFormatados);
    });
});

// Rota para salvar cliente no SQLite
app.post('/api/clientes', (req, res) => {
    const { nome, email, cep, logradouro, localidade, uf } = req.body;

    if (!nome || !email || !cep) {
        return res.status(400).json({ error: 'Campos obrigatórios ausentes: nome, email ou cep' });
    }

    const stmt = db.prepare(`INSERT INTO clientes (nome, email, cep, logradouro, localidade, uf) VALUES (?, ?, ?, ?, ?, ?)`);
    stmt.run([nome, email, cep, logradouro || '', localidade || '', uf || ''], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({
            mensagem: 'Cliente salvo no SQLite com sucesso!',
            cliente: { id: this.lastID, nome, email, cep }
        });
    });
    stmt.finalize();
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Backend rodando na porta ${PORT} usando SQLite`);
});
