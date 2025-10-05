const express = require('express');
const router = express.Router();

// TODO: conectar con modelo Goal
router.get('/', (req, res) => {
    res.json({msg: "Lista de metas (demo)"});
});

module.exports = router;
