const { SlashCommandBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trade-clear')
    .setDescription('Delete all of your active trade listings'),

  async execute(interaction) {
    const userTrades = db.getUserTrades(interaction.user.id);

    if (userTrades.length === 0) {
      return interaction.reply({ 
        content: '❌ You have no active trades to delete.', 
        ephemeral: true 
      });
    }

    const tradeCount = userTrades.length;

    // Delete all user's trades
    userTrades.forEach(trade => {
      db.deleteTrade(trade.id);
    });

    await interaction.reply({ 
      content: `✅ Successfully deleted ${tradeCount} trade${tradeCount !== 1 ? 's' : ''}.`, 
      ephemeral: true 
    });
  },
};
