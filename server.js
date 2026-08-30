const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const PASS_FILE = 'admin_pass.json';

function getAdminPassword() {
    if (fs.existsSync(PASS_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(PASS_FILE));
            if (data && data.password) return data.password;
        } catch (e) {}
    }
    return "Sattu@7233"; // डिफ़ॉल्ट पासवर्ड
}

function saveAdminPassword(newPass) {
    fs.writeFileSync(PASS_FILE, JSON.stringify({ password: newPass }, null, 2));
}

app.use(express.static(__dirname));

// 1. एडमिन लॉगिन एपीआई
app.post('/api/admin-login', (req, res) => {
    const { password } = req.body;
    const currentPass = getAdminPassword();
    if (password === currentPass) {
        res.json({ success: true, message: "लॉगिन सफल!" });
    } else {
        res.json({ success: false, message: "गलत पासवर्ड!" });
    }
});

// 2. पासवर्ड बदलने की एपीआई
app.post('/api/change-password', (req, res) => {
    const { oldPass, newPass } = req.body;
    const currentPass = getAdminPassword();

    if (oldPass !== currentPass) {
        return res.json({ success: false, message: "पुराना पासवर्ड गलत है!" });
    }

    saveAdminPassword(newPass);
    res.json({ success: true, message: "पासवर्ड सफलतापूर्वक बदल दिया गया है!" });
});

// 3. ग्राहक के RCC आर्डर सेव करने की एपीआई
app.post('/api/order', (req, res) => {
    const newOrder = req.body;
    newOrder.orderDate = new Date().toLocaleString();
    let orders = [];
    if (fs.existsSync('database.json')) {
        orders = JSON.parse(fs.readFileSync('database.json'));
    }
    orders.push(newOrder);
    fs.writeFileSync('database.json', JSON.stringify(orders, null, 2));
    res.json({ message: "सफलतापूर्वक सेव हो गया!" });
});

// 4. आर्डर फेच करने की एपीआई
app.get('/api/get-orders', (req, res) => {
    if (fs.existsSync('database.json')) {
        res.json(JSON.parse(fs.readFileSync('database.json')));
    } else {
        res.json([]);
    }
});

app.listen(3000, () => {
    console.log("🚀 सर्वर पोर्ट 3000 पर चालू है!");
    console.log("👉 एडमिन पैनल लिंक: http://localhost:3000/admin.html");
});