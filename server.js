// serve.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const goalRoutes = require('./routes/goals');
const tipRoutes = require('./routes/tips');

const { shopifyApi, ApiVersion } = require('@shopify/shopify-api');
const MongoSessionStorage = require('./shopifySessionStorage');
const { nodeFetch, NodeRuntime } = require('@shopify/shopify-api/dist/cjs/runtime/node');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// ====== Conexión a MongoDB ======
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// ====== Configuración Shopify ======
const Shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: process.env.SCOPES.split(','),
  hostName: process.env.SHOPIFY_APP_URL.replace(/https?:\/\//, ''),
  apiVersion: ApiVersion.October25,
  isEmbeddedApp: false,
  sessionStorage: new MongoSessionStorage(), // <- almacenamiento persistente
  runtime: new NodeRuntime({ fetch: nodeFetch }) 
});

// ====== Rutas OAuth Shopify ======
app.get('/shopify', async (req, res) => {
  try {
    const authRoute = await Shopify.Auth.beginAuth(
      req,
      res,
      req.query.shop,
      '/shopify/callback',
      false // online tokens
    );
    return res.redirect(authRoute);
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

app.get('/shopify/callback', async (req, res) => {
  try {
    const session = await Shopify.Auth.validateAuthCallback(req, res, req.query);
    console.log('Shopify session', session);
    res.send('App instalada correctamente en Shopify!');
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
});

// ====== Ruta protegida de ejemplo ======
app.get('/api/shopify/products', async (req, res) => {
  try {
    const session = await Shopify.Utils.loadCurrentSession(req, res, false); // online token
    const client = new Shopify.Clients.Rest(session.shop, session.accessToken);
    const products = await client.get({ path: 'products' });
    res.json(products.body.products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ====== Tus rutas existentes ======
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/tips', tipRoutes);

// ====== Iniciar servidor ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


