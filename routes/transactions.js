import express from 'express';
const router = express.Router();

// TODO: conectar con modelo Transaction
router.get('/', (req, res) => {
  res.json({ msg: "Lista de transacciones (demo)" });
});

export default router;

