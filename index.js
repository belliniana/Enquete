const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const dbConfig = { host: 'localhost', user: 'root', password: '', database: 'enquete_db' };

app.get('/api/votos', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT opcao_nome, total_votos FROM tbl_votos');
        await connection.end();
        res.json(rows);
    } catch (error) {
        console.error('Erro ao buscar votos:', error);
        res.status(500).json({ message: 'Erro ao buscar votos.' });
    }
});

app.post('/api/votar/:opcao', async (req, res) => {
    const opcao = req.params.opcao;
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [result] = await connection.execute(
            'UPDATE tbl_votos SET total_votos = total_votos + 1 WHERE opcao_nome = ?',
            [opcao]
        );
        await connection.end();
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Opção não encontrada.' });
        res.status(200).json({ message: `Voto registrado para ${opcao}` });
    } catch (error) {
        console.error('Erro ao registrar voto:', error);
        res.status(500).json({ message: 'Erro ao registrar voto.' });
    }
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});