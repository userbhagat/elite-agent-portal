import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(bodyParser.json());

// Initialize dummy DB if not exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }));
}

const getDB = () => JSON.parse(fs.readFileSync(DB_FILE));
const saveDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- Auth Endpoints ---

// Registration
app.post('/api/register', (req, res) => {
    const { username, email, password, age, bgmiId, bgmiName, avatar } = req.body;
    const db = getDB();

    if (db.users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already taken' });
    }

    const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        age: age || '',
        bgmiId: bgmiId || '',
        bgmiName: bgmiName || '',
        avatar: avatar || 'https://api.dicebear.com/7.x/pixel-art/svg?seed=' + username,
        stats: {
            wins: 0,
            matches: 0,
            kills: 0,
            rank: 'Rookie'
        },
        history: []
    };

    db.users.push(newUser);
    saveDB(db);

    const { password: _, ...userWithoutPass } = newUser;
    res.json({ user: userWithoutPass });
});

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const db = getDB();

    const user = db.users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { password: _, ...userWithoutPass } = user;
    res.json({ user: userWithoutPass });
});

// Get User Profile
app.get('/api/profile/:userId', (req, res) => {
    const { userId } = req.params;
    const db = getDB();

    const user = db.users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { password: _, ...userWithoutPass } = user;
    res.json(userWithoutPass);
});

// Update User Profile
app.post('/api/profile/update/:userId', (req, res) => { // Changed to POST for compatibility or kept as PUT, let's keep it robust
    const { userId } = req.params;
    const { username, email, age, bgmiId, bgmiName, avatar } = req.body;
    const db = getDB();

    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

    if (db.users.find(u => u.username === username && u.id !== userId)) {
        return res.status(400).json({ error: 'Username already taken' });
    }

    db.users[userIndex].username = username;
    db.users[userIndex].email = email;
    db.users[userIndex].age = age;
    db.users[userIndex].bgmiId = bgmiId;
    db.users[userIndex].bgmiName = bgmiName;
    if (avatar) db.users[userIndex].avatar = avatar;
    saveDB(db);

    const { password: _, ...updatedUser } = db.users[userIndex];
    res.json({ user: updatedUser });
});

// Fallback for PUT if needed
app.put('/api/profile/:userId', (req, res) => {
    const { userId } = req.params;
    const { username, email, age, bgmiId, bgmiName, avatar } = req.body;
    // ... same logic ...
    const db = getDB();
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
    db.users[userIndex].username = username;
    db.users[userIndex].email = email;
    db.users[userIndex].age = age;
    db.users[userIndex].bgmiId = bgmiId;
    db.users[userIndex].bgmiName = bgmiName;
    if (avatar) db.users[userIndex].avatar = avatar;
    saveDB(db);
    const { password: _, ...updatedUser } = db.users[userIndex];
    res.json({ user: updatedUser });
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
