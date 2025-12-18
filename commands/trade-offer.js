const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');
const { getPetById, getPetByName, getRarityColor, getRarityTier, formatName, formatDescription, getAutocompleteChoices } = require('../utils/petHelper');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trade-offer')
    .setDescription('Create a new trade listing')
    .addStringOption(option =>
      option.setName('offering')
        .setDescription('Pet names you are offering (separate multiple with commas)')
        .setRequired(true)
        .setAutocomplete(true))
    .addStringOption(option =>
      option.setName('wanting')
        .setDescription('Pet names you want (separate multiple with commas)')
        .setRequired(true)
        .setAutocomplete(true))
    .addStringOption(option =>
      option.setName('notes')
        .setDescription('Additional notes about your trade')
        .setRequired(false)),

  async autocomplete(interaction) {
    const focusedOption = interaction.options.getFocused(true);
    const choices = getAutocompleteChoices(focusedOption.value || '');
    await interaction.respond(choices);
  },

  async execute(interaction) {
    const offeringInput = interaction.options.getString('offering');
    const wantingInput = interaction.options.getString('wanting');
    const notes = interaction.options.getString('notes') || 'No additional notes';

    // Parse pet names (can be IDs or names)
    const offeringNames = offeringInput.split(',').map(s => s.trim());
    const wantingNames = wantingInput.split(',').map(s => s.trim());

    // Convert to pet objects
    const offeringPets = offeringNames.map(name => {
      const id = parseInt(name);
      return !isNaN(id) ? getPetById(id) : getPetByName(name);
    }).filter(p => p !== undefined);

    const wantingPets = wantingNames.map(name => {
      const id = parseInt(name);
      return !isNaN(id) ? getPetById(id) : getPetByName(name);
    }).filter(p => p !== undefined);

    // Validate
    if (offeringPets.length === 0 || wantingPets.length === 0) {
      return interaction.reply({ 
        content: '❌ Invalid pet names. Use `/pet-info` to find correct names.', 
        ephemeral: true 
      });
    }

    if (offeringPets.length !== offeringNames.length || wantingPets.length !== wantingNames.length) {
      return interaction.reply({ 
        content: '❌ Some pets were not found. Use `/pet-info` to verify pet names.', 
        ephemeral: true 
      });
    }

    const offeringIds = offeringPets.map(p => p.id);
    const wantingIds = wantingPets.map(p => p.id);

    // Get user preferences
    const user = db.getUser(interaction.user.id);

    // Create trade
    const trade = db.addTrade({
      userId: interaction.user.id,
      username: interaction.user.tag,
      offering: offeringIds,
      wanting: wantingIds,
      notes: notes,
      status: 'active'
    });

    // Create embed
    const embed = new EmbedBuilder()
      .setColor(config.colors.success)
      .setTitle('✅ Trade Listing Created!')
      .setDescription(`Trade ID: \`${trade.id}\``)
      .addFields(
        {
          name: '��� Offering',
          value: offeringPets.map(p => 
            `**${formatName(p.name)}** (${getRarityTier(p.rarity)})`
          ).join('\n'),
          inline: true
        },
        {
          name: '��� Wanting',
          value: wantingPets.map(p => 
            `**${formatName(p.name)}** (${getRarityTier(p.rarity)})`
          ).join('\n'),
          inline: true
        },
        {
          name: '��� Notes',
          value: notes,
          inline: false
        }
      )
      .setFooter({ text: `Posted by ${interaction.user.tag}` })
      .setTimestamp();

    // Add user rating if available
    if (user.ratings.length > 0) {
      const stars = '⭐'.repeat(Math.round(user.totalRating));
      embed.addFields({
        name: '��� Trader Rating',
        value: `${stars} (${user.totalRating.toFixed(1)}/5 - ${user.ratings.length} reviews)`,
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed] });
  },
};
