const fs = require('fs');
const path = require('path');

class Database {
  constructor() {
    this.dbPath = path.join(__dirname, '../database');
    this.tradesFile = path.join(this.dbPath, 'trades.json');
    this.usersFile = path.join(this.dbPath, 'users.json');
    
    // Ensure database directory exists
    if (!fs.existsSync(this.dbPath)) {
      fs.mkdirSync(this.dbPath, { recursive: true });
    }
    
    // Initialize files if they don't exist
    if (!fs.existsSync(this.tradesFile)) {
      fs.writeFileSync(this.tradesFile, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(this.usersFile)) {
      fs.writeFileSync(this.usersFile, JSON.stringify({}, null, 2));
    }
  }

  // === TRADES ===
  
  getTrades() {
    const data = fs.readFileSync(this.tradesFile, 'utf8');
    return JSON.parse(data);
  }

  saveTrades(trades) {
    fs.writeFileSync(this.tradesFile, JSON.stringify(trades, null, 2));
  }

  addTrade(trade) {
    const trades = this.getTrades();
    trade.id = this.generateId();
    trade.createdAt = Date.now();
    trades.push(trade);
    this.saveTrades(trades);
    return trade;
  }

  updateTrade(tradeId, updates) {
    const trades = this.getTrades();
    const index = trades.findIndex(t => t.id === tradeId);
    if (index !== -1) {
      trades[index] = { ...trades[index], ...updates };
      this.saveTrades(trades);
      return trades[index];
    }
    return null;
  }

  deleteTrade(tradeId) {
    const trades = this.getTrades();
    const filtered = trades.filter(t => t.id !== tradeId);
    this.saveTrades(filtered);
    return filtered.length < trades.length;
  }

  getUserTrades(userId) {
    const trades = this.getTrades();
    return trades.filter(t => t.userId === userId && t.status === 'active');
  }

  searchTrades(filters) {
    let trades = this.getTrades().filter(t => t.status === 'active');

    if (filters.offering) {
      trades = trades.filter(t => 
        t.offering.some(petId => petId === filters.offering)
      );
    }

    if (filters.wanting) {
      trades = trades.filter(t => 
        t.wanting.some(petId => petId === filters.wanting)
      );
    }

    if (filters.minRarity) {
      trades = trades.filter(t => 
        t.offering.some(petId => this.getPetRarity(petId) >= filters.minRarity)
      );
    }

    if (filters.userId) {
      trades = trades.filter(t => t.userId !== filters.userId); // Exclude own trades
    }

    return trades;
  }

  getPetRarity(petId) {
    const companions = require('../assets/companion_data.json').companions;
    const pet = companions.find(c => c.id === petId);
    return pet ? pet.rarity : 0;
  }

  // === USERS ===

  getUsers() {
    const data = fs.readFileSync(this.usersFile, 'utf8');
    return JSON.parse(data);
  }

  saveUsers(users) {
    fs.writeFileSync(this.usersFile, JSON.stringify(users, null, 2));
  }

  getUser(userId) {
    const users = this.getUsers();
    if (!users[userId]) {
      users[userId] = {
        id: userId,
        ratings: [],
        totalRating: 0,
        tradeCount: 0,
        lastActive: Date.now(),
        preferences: {
          equalRarity: false,
          multiPet: false
        }
      };
      this.saveUsers(users);
    }
    return users[userId];
  }

  updateLastActive(userId) {
    const users = this.getUsers();
    const user = this.getUser(userId);
    user.lastActive = Date.now();
    users[userId] = user;
    this.saveUsers(users);
  }

  updateUser(userId, updates) {
    const users = this.getUsers();
    users[userId] = { ...users[userId], ...updates };
    this.saveUsers(users);
    return users[userId];
  }

  addRating(userId, rating, reviewerId) {
    const users = this.getUsers();
    const user = this.getUser(userId);
    
    // Check if reviewer already rated this user
    const existingRating = user.ratings.find(r => r.reviewerId === reviewerId);
    if (existingRating) {
      return { success: false, message: 'You have already rated this user.' };
    }

    user.ratings.push({
      reviewerId,
      rating,
      timestamp: Date.now()
    });

    // Calculate average rating
    const sum = user.ratings.reduce((acc, r) => acc + r.rating, 0);
    user.totalRating = sum / user.ratings.length;

    users[userId] = user;
    this.saveUsers(users);
    return { success: true, user };
  }

  // === UTILITY ===

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Clean up old trades (called periodically)
  cleanupExpiredTrades(daysToExpire = 30) {
    const trades = this.getTrades();
    const expirationTime = Date.now() - (daysToExpire * 24 * 60 * 60 * 1000);
    const activeTrades = trades.filter(t => t.createdAt > expirationTime);
    this.saveTrades(activeTrades);
    return trades.length - activeTrades.length; // Return number of deleted trades
  }
}

module.exports = new Database();
