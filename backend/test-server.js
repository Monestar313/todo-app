require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.static('../'));

// Test route
app.post('/api/auth/register', async (req, res) => {
    console.log('Register request received:', req.body);
    try {
        res.json({ 
            success: true, 
            message: 'Test successful',
            data: req.body 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    console.log('Login request received:', req.body);
    try {
        res.json({ 
            success: true, 
            message: 'Test successful',
            data: req.body 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Test server running on http://localhost:${PORT}`);
});
