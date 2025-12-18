const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPetById, getRarityColor, getRarityTier, formatName, formatDescription } = require('../utils/petHelper');
const companions = require('../assets/companion_data.json').companions;
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pet-info')
    .setDescription('List all companion pets with their information'),

  async execute(interaction) {
    // Sort pets by rarity (highest first)
    const sortedPets = [...companions].sort((a, b) => b.rarity - a.rarity);
    
    // Create multiple embeds (Discord limit is 25 fields per embed)
    const embeds = [];
    const petsPerEmbed = 25;
    
    for (let i = 0; i < sortedPets.length; i += petsPerEmbed) {
      const chunk = sortedPets.slice(i, i + petsPerEmbed);
      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(i === 0 ? '🐾 All Companion Pets' : `🐾 Companion Pets (continued)`)
        .setDescription(i === 0 ? 'All available pets sorted by rarity' : null);
      
      chunk.forEach(pet => {
        embed.addFields({
          name: `${formatName(pet.name)} - ${getRarityTier(pet.rarity)}`,
          value: `${formatDescription(pet.description)}\n*ID: ${pet.id} | Cost: ${pet.cost} 💎*`,
          inline: false
        });
      });
      
      if (i === 0) {
        embed.setFooter({ text: 'Use pet names or IDs when creating trades' });
      }
      
      embeds.push(embed);
    }

    await interaction.reply({ embeds: embeds.slice(0, 10) }); // Discord allows max 10 embeds
  },
};
