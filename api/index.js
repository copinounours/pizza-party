const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { PrismaClient } = require('@prisma/client');
const path = require('path');

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(bodyParser.json());


app.post('/register', async (req, res) => {
    const { name, signature } = req.body;
    try {
        const newUser = await prisma.user.create({
            data: { name, signature }
        });
        res.json({ success: true, message: "Compte créé avec succès !" });
    } catch (error) {
        if (error.code === 'P2002') {
            res.status(400).json({ success: false, message: "Ce nom est déjà pris !" });
        } else {
            res.status(500).json({ success: false, message: "Erreur serveur." });
        }
    }
});

app.post('/login', async (req, res) => {
    const { name, signature } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { name } });
        if (!user) return res.status(404).json({ success: false, message: "Chef inconnu." });
        
        if (user.signature === signature) {
            res.json({ success: true, message: `Bienvenue Chef ${user.name} !` });
        } else {
            res.status(401).json({ success: false, message: "Mauvaise recette !" });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Erreur serveur." });
    }
});

module.exports = app;