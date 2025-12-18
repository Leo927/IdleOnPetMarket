require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  
  // Bot configuration
  colors: {
    primary: 0x5865F2,
    success: 0x57F287,
    warning: 0xFEE75C,
    error: 0xED4245,
    rarity: {
      10: 0x808080,    // Gray - Ultra Rare
      15: 0x00FF00,    // Green - Common
      80: 0x00FFFF,    // Cyan
      100: 0x0099FF,   // Blue - Uncommon
      110: 0x9933FF,   // Purple - Rare
      120: 0xFF00FF,   // Magenta - Epic
      125: 0xFF6600,   // Orange
      130: 0xFF3333,   // Red - Legendary
      135: 0xFFD700,   // Gold
      140: 0xFFFFFF,   // White - Mythic
      150: 0xFF1493,   // Deep Pink
      200: 0x00FFAA    // Aqua - Special
    }
  },
  
  // Pagination
  tradesPerPage: 5,
  
  // Trade expiration (in days)
  tradeExpirationDays: 30,
  
  // Rating system
  maxRating: 5,
  minRating: 1
};
