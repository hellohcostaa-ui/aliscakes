const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'users.json');

app.use(cors());
app.use(express.json());
// Serve frontend static files
app.use(express.static(__dirname));

// Ensure DB exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

function getUsers() {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
}

function saveUsers(users) {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

// Register Endpoint
app.post('/api/register', (req, res) => {
    const { username, email, phone, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Preencha todos os campos obrigatórios!' });
    }

    const users = getUsers();
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Este e-mail já está em uso.' });
    }

    const newUser = { id: Date.now(), username, email, phone, password };
    users.push(newUser);
    saveUsers(users);

    res.status(201).json({ message: 'Usuário registrado com sucesso!', user: newUser });
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Preencha e-mail e senha!' });
    }

    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({ error: 'E-mail ou senha incorretos!' });
    }

    res.status(200).json({ message: 'Login bem-sucedido!', user });
});

// Esqueci a Senha - Solicitar Código
app.post('/api/forgot-password/request', (req, res) => {
    const { contact, type } = req.body;
    const users = getUsers();
    const user = users.find(u => type === 'email' ? u.email === contact : u.phone === contact);
    
    if (!user) {
        return res.status(404).json({ error: 'Nenhuma conta encontrada com este ' + (type === 'email' ? 'e-mail' : 'telefone') + '!' });
    }
    
    res.status(200).json({ message: 'Código de segurança simulado para envio!', code: '123456' });
});

// Esqueci a Senha - Redefinir Senha Definitiva
app.post('/api/forgot-password/reset', (req, res) => {
    const { contact, type, newPassword } = req.body;
    const users = getUsers();
    const userIndex = users.findIndex(u => type === 'email' ? u.email === contact : u.phone === contact);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'Usuário não localizado.' });
    }
    
    users[userIndex].password = newPassword;
    saveUsers(users);
    
    res.status(200).json({ message: 'Senha atualizada com segurança!' });
});

app.listen(PORT, () => {
    console.log(`Backend de Ali Cake's rodando em http://localhost:${PORT}`);
});
