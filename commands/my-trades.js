const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');
const { getPetById, formatName, getRarityTier } = require('../utils/petHelper');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('my-trades')
    .setDescription('View your active trade listings'),

  async execute(interaction) {
    const trades = db.getUserTrades(interaction.user.id);

    if (trades.length === 0) {
      return interaction.reply({ 
        content: '❌ You have no active trades. Create one with `/trade-offer`!', 
        ephemeral: true 
      });
    }

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`${interaction.user.username}'s Active Trades`)
      .setDescription(`You have ${trades.length} active trade(s)`)
      .setTimestamp();

    trades.forEach(trade => {
      const offeringPets = trade.offering.map(id => getPetById(id)).filter(p => p);
      const wantingPets = trade.wanting.map(id => getPetById(id)).filter(p => p);

      embed.addFields({
        name: `Trade ID: ${trade.id}`,
        value: `📤 **Offering:** ${offeringPets.map(p => formatName(p.name)).join(', ')}\n` +
               `📥 **Wanting:** ${wantingPets.map(p => formatName(p.name)).join(', ')}\n` +
               `📝 **Notes:** ${trade.notes}\n` +
               `🕒 Created: <t:${Math.floor(trade.createdAt / 1000)}:R>`,
        inline: false
      });
    });

    embed.setFooter({ text: 'Use /trade-cancel <id> to remove a trade' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
