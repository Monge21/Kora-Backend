const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json([
        "💰 Reserva al menos el 20% de tus ingresos.",
        "📊 Haz presupuestos semanales.",
        "🎯 Evita compras impulsivas."
    ]);
});

module.exports = router;
