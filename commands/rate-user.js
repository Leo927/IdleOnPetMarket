const { SlashCommandBuilder } = require('discord.js');
const db = require('../utils/database');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rate-user')
    .setDescription('Rate a user after completing a trade')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to rate')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('rating')
        .setDescription('Rating from 1-5 stars')
        .setRequired(true)
        .addChoices(
          { name: '⭐ (1 star)', value: 1 },
          { name: '⭐⭐ (2 stars)', value: 2 },
          { name: '⭐⭐⭐ (3 stars)', value: 3 },
          { name: '⭐⭐⭐⭐ (4 stars)', value: 4 },
          { name: '⭐⭐⭐⭐⭐ (5 stars)', value: 5 }
        )),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user');
    const rating = interaction.options.getInteger('rating');

    if (targetUser.id === interaction.user.id) {
      return interaction.reply({ 
        content: '❌ You cannot rate yourself!', 
        ephemeral: true 
      });
    }

    const result = db.addRating(targetUser.id, rating, interaction.user.id);

    if (!result.success) {
      return interaction.reply({ 
        content: `❌ ${result.message}`, 
        ephemeral: true 
      });
    }

    const stars = '⭐'.repeat(rating);
    await interaction.reply({ 
      content: `✅ You rated **${targetUser.tag}** ${stars}\n\nTheir new average rating: **${result.user.totalRating.toFixed(2)}/5** (${result.user.ratings.length} reviews)`, 
      ephemeral: true 
    });
  },
};
