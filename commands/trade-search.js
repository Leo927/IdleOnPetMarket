const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../utils/database');
const { getPetById, getPetByName, getRarityColor, getRarityTier, formatName, formatDescription, formatRelativeTime, getAutocompleteChoices } = require('../utils/petHelper');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trade-search')
    .setDescription('Search for available trades')
    .addStringOption(option =>
      option.setName('offering')
        .setDescription('Find trades offering this pet (name or ID)')
        .setRequired(false)
        .setAutocomplete(true))
    .addStringOption(option =>
      option.setName('wanting')
        .setDescription('Find trades wanting this pet (name or ID)')
        .setRequired(false)
        .setAutocomplete(true))
    .addIntegerOption(option =>
      option.setName('min-rarity')
        .setDescription('Minimum rarity tier')
        .setRequired(false)
        .addChoices(
          { name: 'Common (15)', value: 15 },
          { name: 'Uncommon (100)', value: 100 },
          { name: 'Rare (110)', value: 110 },
          { name: 'Epic (120)', value: 120 },
          { name: 'Legendary (130)', value: 130 },
          { name: 'Divine (140)', value: 140 },
          { name: 'Mythic (150)', value: 150 }
        )),

  async autocomplete(interaction) {
    const focusedOption = interaction.options.getFocused(true);
    const choices = getAutocompleteChoices(focusedOption.value || '');
    await interaction.respond(choices);
  },

  async execute(interaction) {
    const offeringInput = interaction.options.getString('offering');
    const wantingInput = interaction.options.getString('wanting');

    // Convert names to IDs
    let offeringId = null;
    let wantingId = null;

    if (offeringInput) {
      const id = parseInt(offeringInput);
      const pet = !isNaN(id) ? getPetById(id) : getPetByName(offeringInput);
      if (!pet) {
        return interaction.reply({ content: `❌ Pet "${offeringInput}" not found.`, ephemeral: true });
      }
      offeringId = pet.id;
    }

    if (wantingInput) {
      const id = parseInt(wantingInput);
      const pet = !isNaN(id) ? getPetById(id) : getPetByName(wantingInput);
      if (!pet) {
        return interaction.reply({ content: `❌ Pet "${wantingInput}" not found.`, ephemeral: true });
      }
      wantingId = pet.id;
    }

    const filters = {
      offering: offeringId,
      wanting: wantingId,
      minRarity: interaction.options.getInteger('min-rarity'),
      userId: interaction.user.id // Exclude own trades
    };

    // Search trades
    let trades = db.searchTrades(filters);

    if (trades.length === 0) {
      return interaction.reply({ 
        content: '❌ No trades found matching your criteria.', 
        ephemeral: true 
      });
    }

    // Sort trades by user activity (online first, then by last active time)
    const sortedTrades = await Promise.all(trades.map(async trade => {
      const user = db.getUser(trade.userId);
      const discordUser = await interaction.client.users.fetch(trade.userId).catch(() => null);
      const presence = discordUser ? interaction.client.guilds.cache.first()?.members.cache.get(trade.userId)?.presence : null;
      
      return {
        ...trade,
        lastActive: user.lastActive || 0,
        isOnline: presence?.status === 'online',
        status: presence?.status || 'offline'
      };
    }));

    // Sort: online first, then by last active (most recent first)
    sortedTrades.sort((a, b) => {
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      return b.lastActive - a.lastActive;
    });

    // Create embeds for trades (show first 5)
    const embeds = sortedTrades.slice(0, 5).map(trade => {
      const offeringPets = trade.offering.map(id => getPetById(id)).filter(p => p);
      const wantingPets = trade.wanting.map(id => getPetById(id)).filter(p => p);
      const user = db.getUser(trade.userId);

      // Determine status indicator
      let statusIndicator = '';
      let statusText = '';
      if (trade.isOnline) {
        statusIndicator = '🟢';
        statusText = 'Online now';
      } else if (trade.status === 'idle') {
        statusIndicator = '🟡';
        statusText = 'Idle';
      } else if (trade.status === 'dnd') {
        statusIndicator = '🔴';
        statusText = 'Do Not Disturb';
      } else {
        statusIndicator = '⚫';
        statusText = `Last active: ${formatRelativeTime(trade.lastActive)}`;
      }

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`${statusIndicator} Trade by ${trade.username}`)
        .setDescription(`Trade ID: \`${trade.id}\` • ${statusText}`)
        .addFields(
          {
            name: '📤 Offering',
            value: offeringPets.map(p => 
              `**${formatName(p.name)}** - ${getRarityTier(p.rarity)} (ID: ${p.id})`
            ).join('\n') || 'None',
            inline: false
          },
          {
            name: '📥 Wanting',
            value: wantingPets.map(p => 
              `**${formatName(p.name)}** - ${getRarityTier(p.rarity)} (ID: ${p.id})`
            ).join('\n') || 'None',
            inline: false
          },
          {
            name: '📝 Notes',
            value: trade.notes,
            inline: false
          }
        )
        .setFooter({ text: `Contact: /trade-contact ${trade.id}` })
        .setTimestamp(trade.createdAt);

      // Add rating
      if (user.ratings.length > 0) {
        const stars = '⭐'.repeat(Math.round(user.totalRating));
        embed.addFields({
          name: '👤 Trader Rating',
          value: `${stars} (${user.totalRating.toFixed(1)}/5 - ${user.ratings.length} reviews)`,
          inline: false
        });
      }

      return embed;
    });

    const resultText = trades.length > 5 
      ? `Found ${trades.length} trades. Showing first 5:` 
      : `Found ${trades.length} trade(s):`;

    await interaction.reply({ 
      content: resultText,
      embeds: embeds 
    });
  },
};
