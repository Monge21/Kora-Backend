import express from 'express';
const router = express.Router();

// TODO: conectar con modelo Goal
router.get('/', (req, res) => {
  res.json({ msg: "Lista de metas (demo)" });
});

export default router; // <- cambio clave para ESM

