// shopifySessionStorage.js
const mongoose = require('mongoose');

const ShopifySessionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  shop: { type: String, required: true },
  state: { type: String },
  isOnline: { type: Boolean },
  accessToken: { type: String, required: true },
  scope: { type: String },
  expires: { type: Date },
  onlineAccessInfo: { type: Object },
}, { timestamps: true });

const ShopifySession = mongoose.model('ShopifySession', ShopifySessionSchema);

class MongoSessionStorage {
  async storeSession(session) {
    await ShopifySession.findOneAndUpdate(
      { id: session.id },
      session,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return session;
  }

  async loadSession(id) {
    return await ShopifySession.findOne({ id });
  }

  async deleteSession(id) {
    return await ShopifySession.deleteOne({ id });
  }
}

module.exports = MongoSessionStorage;
