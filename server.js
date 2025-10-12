// server.js
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import MongoSessionStorage from './shopifySessionStorage.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import goalRoutes from './routes/goals.js';
import tipRoutes from './routes/tips.js';
import '@shopify/shopify-api/adapters/node';
import { shopifyApi, ApiVersion } from '@shopify/shopify-api';

dotenv.config();

// ====== Inicializar Shopify (versión moderna, NO adaptadores) ======
const Shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: process.env.SCOPES.split(','),
  hostName: process.env.SHOPIFY_APP_URL.replace(/https?:\/\//, ''),
  apiVersion: ApiVersion.October25,
  isEmbeddedApp: false,
  sessionStorage: new MongoSessionStorage(), // tu almacenamiento personalizado en MongoDB
});

// ====== Express ======
const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// ====== Shopify OAuth ======
app.get('/shopify', async (req, res) => {
  try {
    const authRoute = await Shopify.auth.begin({
      shop: req.query.shop,
      callbackPath: '/shopify/callback',
      isOnline: false,
      rawRequest: req,
      rawResponse: res,
    });
    return res.redirect(authRoute);
  } catch (err) {
    console.error('❌ Error en begin auth:', err);
    res.status(500).send(err.message);
  }
});


app.get('/shopify/callback', async (req, res) => {
  try {
    const callbackResponse = await Shopify.auth.callback({
      rawRequest: req,
      rawResponse: res,
    });

    const session = callbackResponse.session;
    console.log('✅ Shopify session creada:', session);

    res.send('✅ App instalada correctamente en Shopify!');
  } catch (err) {
    console.error('❌ Error en callback:', err);
    res.status(500).send(err.message);
  }
});

// ====== Ruta protegida de ejemplo ======
app.get('/api/shopify/products', async (req, res) => {
  try {
    const session = await Shopify.auth.loadCurrentSession({
      rawRequest: req,
      rawResponse: res,
      isOnline: false,
    });

    if (!session) {
      return res.status(401).json({ error: 'No hay sesión activa' });
    }

    const client = new Shopify.clients.Rest({
      session,
    });

    const products = await client.get({ path: 'products' });
    res.json(products.body.products);
  } catch (err) {
    console.error('❌ Error al obtener productos:', err);
    res.status(500).json({ error: err.message });
  }
});


// ====== Conexión a MongoDB ======
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// ====== Rutas existentes ======
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/tips', tipRoutes);

// ====== Servidor ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));




