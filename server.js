const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'agri_db',
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('Connected to Agri-Hub MySQL Database successfully!');
});

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
    destination: './public/uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- API ROUTES ---

// 1. Marketplace: Post Item
app.post('/api/marketplace', upload.single('image'), (req, res) => {
    const { seller_name, item_title, category, price, location, contact } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const query = 'INSERT INTO marketplace_items (seller_name, item_title, category, price, location, contact, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [seller_name, item_title, category, price, location, contact, image_url], (err) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true, message: 'Item listed successfully on marketplace!' });
    });
});

// 1b. Marketplace: Get All Items
app.get('/api/marketplace', (req, res) => {
    db.query('SELECT * FROM marketplace_items ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 2. Crop Disease Prediction (Simulated AI Engine)
app.post('/api/disease-scan', upload.single('image'), (req, res) => {
    const { farmer_name, crop_name } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Simulated intelligent fallback diagnosis rules based on crop name or random demo logic
    let diagnosis = "Healthy / No major pest detected";
    let remedy = "Maintain regular watering schedule and balanced organic fertilizer.";

    const cropLower = (crop_name || "").toLowerCase();
    if (cropLower.includes('tomato') || cropLower.includes('potato')) {
        diagnosis = "Early Blight (Fungal Infection)";
        remedy = "Apply copper-based fungicides and remove infected lower leaves immediately.";
    } else if (cropLower.includes('wheat') || cropLower.includes('rice')) {
        diagnosis = "Yellow Rust / Leaf Blight";
        remedy = "Ensure proper drainage and spray recommended systemic fungicides.";
    }

    const query = 'INSERT INTO disease_scans (farmer_name, crop_name, detected_disease, remedy, image_url) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [farmer_name, crop_name, diagnosis, remedy, image_url], (err) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true, diagnosis, remedy });
    });
});

// 3. Nagarpalika / Panchayat Support Tickets
app.post('/api/support', (req, res) => {
    const { applicant_name, scheme_type, village, description } = req.body;
    const query = 'INSERT INTO support_tickets (applicant_name, scheme_type, village, description) VALUES (?, ?, ?, ?)';
    db.query(query, [applicant_name, scheme_type, village, description], (err) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, message: 'Support request submitted to local administration!' });
    });
});

app.get('/api/support', (req, res) => {
    db.query('SELECT * FROM support_tickets ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 4. Community Help Board
app.post('/api/community', (req, res) => {
    const { author_name, topic, message } = req.body;
    const query = 'INSERT INTO community_posts (author_name, topic, message) VALUES (?, ?, ?)';
    db.query(query, [author_name, topic, message], (err) => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, message: 'Posted to community board!' });
    });
});

app.get('/api/community', (req, res) => {
    db.query('SELECT * FROM community_posts ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(PORT, () => {
    console.log(`Agri-Hub Server running live on http://localhost:${PORT}`);
});