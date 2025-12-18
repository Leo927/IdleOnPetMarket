const { SlashCommandBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trade-cancel')
    .setDescription('Cancel one of your trade listings')
    .addStringOption(option =>
      option.setName('trade-id')
        .setDescription('The ID of the trade to cancel')
        .setRequired(true)),

  async execute(interaction) {
    const tradeId = interaction.options.getString('trade-id');
    const trades = db.getTrades();
    const trade = trades.find(t => t.id === tradeId);

    if (!trade) {
      return interaction.reply({ 
        content: '❌ Trade not found.', 
        ephemeral: true 
      });
    }

    if (trade.userId !== interaction.user.id) {
      return interaction.reply({ 
        content: '❌ You can only cancel your own trades.', 
        ephemeral: true 
      });
    }

    db.deleteTrade(tradeId);

    await interaction.reply({ 
      content: `✅ Trade \`${tradeId}\` has been cancelled.`, 
      ephemeral: true 
    });
  },
};
