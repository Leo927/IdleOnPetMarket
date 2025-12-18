const { SlashCommandBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('preferences')
    .setDescription('Set your trading preferences')
    .addBooleanOption(option =>
      option.setName('equal-rarity')
        .setDescription('Only trade pets of equal rarity')
        .setRequired(false))
    .addBooleanOption(option =>
      option.setName('multi-pet')
        .setDescription('Open to multi-pet trades')
        .setRequired(false)),

  async execute(interaction) {
    const equalRarity = interaction.options.getBoolean('equal-rarity');
    const multiPet = interaction.options.getBoolean('multi-pet');

    if (equalRarity === null && multiPet === null) {
      return interaction.reply({ 
        content: '❌ Please set at least one preference.', 
        ephemeral: true 
      });
    }

    const user = db.getUser(interaction.user.id);
    const updates = { ...user };

    if (equalRarity !== null) {
      updates.preferences.equalRarity = equalRarity;
    }
    if (multiPet !== null) {
      updates.preferences.multiPet = multiPet;
    }

    db.updateUser(interaction.user.id, updates);

    const messages = [];
    if (equalRarity !== null) {
      messages.push(`Equal rarity only: **${equalRarity ? 'Yes' : 'No'}**`);
    }
    if (multiPet !== null) {
      messages.push(`Multi-pet trades: **${multiPet ? 'Yes' : 'No'}**`);
    }

    await interaction.reply({ 
      content: `✅ Preferences updated!\n\n${messages.join('\n')}`, 
      ephemeral: true 
    });
  },
};
