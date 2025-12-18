const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View a user profile and trading stats')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to view (defaults to yourself)')
        .setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const userData = db.getUser(targetUser.id);

    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle(`${targetUser.username}'s Trading Profile`)
      .setThumbnail(targetUser.displayAvatarURL())
      .addFields(
        { 
          name: '📊 Trading Stats', 
          value: `Completed Trades: **${userData.tradeCount}**\nActive Listings: **${db.getUserTrades(targetUser.id).length}**`, 
          inline: true 
        }
      )
      .setTimestamp();

    // Add rating if available
    if (userData.ratings.length > 0) {
      const stars = '⭐'.repeat(Math.round(userData.totalRating));
      embed.addFields({
        name: '⭐ Rating',
        value: `${stars}\n**${userData.totalRating.toFixed(2)}/5** (${userData.ratings.length} reviews)`,
        inline: true
      });
    } else {
      embed.addFields({
        name: '⭐ Rating',
        value: 'No ratings yet',
        inline: true
      });
    }

    // Add preferences
    const prefs = [];
    if (userData.preferences.equalRarity) prefs.push('✅ Prefers equal rarity trades');
    if (userData.preferences.multiPet) prefs.push('✅ Open to multi-pet trades');
    
    if (prefs.length > 0) {
      embed.addFields({
        name: '⚙️ Trading Preferences',
        value: prefs.join('\n'),
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed] });
  },
};
