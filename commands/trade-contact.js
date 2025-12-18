const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');
const { getPetById, formatName, getRarityTier } = require('../utils/petHelper');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trade-contact')
    .setDescription('Contact a trader about their listing')
    .addStringOption(option =>
      option.setName('trade-id')
        .setDescription('The ID of the trade you want to inquire about')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Your message to the trader')
        .setRequired(true)),

  async execute(interaction) {
    const tradeId = interaction.options.getString('trade-id');
    const message = interaction.options.getString('message');
    
    const trades = db.getTrades();
    const trade = trades.find(t => t.id === tradeId);

    if (!trade) {
      return interaction.reply({ 
        content: '❌ Trade not found or no longer available.', 
        ephemeral: true 
      });
    }

    if (trade.userId === interaction.user.id) {
      return interaction.reply({ 
        content: '❌ You cannot contact yourself about your own trade!', 
        ephemeral: true 
      });
    }

    // Get the trader
    const trader = await interaction.client.users.fetch(trade.userId).catch(() => null);
    
    if (!trader) {
      return interaction.reply({ 
        content: '❌ Unable to contact trader. They may have left the server.', 
        ephemeral: true 
      });
    }

    // Create trade details embed
    const offeringPets = trade.offering.map(id => getPetById(id)).filter(p => p);
    const wantingPets = trade.wanting.map(id => getPetById(id)).filter(p => p);

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('📬 New Trade Inquiry!')
      .setDescription(`**${interaction.user.tag}** is interested in your trade!`)
      .addFields(
        {
          name: '💬 Their Message',
          value: message,
          inline: false
        },
        {
          name: '📤 Your Offering',
          value: offeringPets.map(p => `${formatName(p.name)} (${getRarityTier(p.rarity)})`).join('\n'),
          inline: true
        },
        {
          name: '📥 You Want',
          value: wantingPets.map(p => `${formatName(p.name)} (${getRarityTier(p.rarity)})`).join('\n'),
          inline: true
        },
        {
          name: 'Trade ID',
          value: `\`${tradeId}\``,
          inline: false
        }
      )
      .setFooter({ text: `Reply to this DM to negotiate with ${interaction.user.tag}` })
      .setTimestamp();

    // Try to send DM
    try {
      await trader.send({ embeds: [embed] });
      await interaction.reply({ 
        content: `✅ Your message has been sent to **${trader.tag}**! They will receive a DM.`, 
        ephemeral: true 
      });
    } catch (error) {
      await interaction.reply({ 
        content: `❌ Unable to send DM to trader. Their DMs may be closed.\n\nTry messaging them directly: **${trader.tag}**`, 
        ephemeral: true 
      });
    }
  },
};
