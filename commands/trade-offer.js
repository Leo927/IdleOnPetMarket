const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');
const { getPetById, getPetByName, getRarityTier, formatName, getAutocompleteChoices } = require('../utils/petHelper');
const config = require('../config');

const MAX_PETS_PER_SIDE = 10;

const tradeOfferCommand = new SlashCommandBuilder()
  .setName('trade-offer')
  .setDescription('Create a new trade listing with up to 10 pets per side');

addPetOption(tradeOfferCommand, 'offering1', 'Offering pet #1', true);
addPetOption(tradeOfferCommand, 'wanting1', 'Wanting pet #1', true);
addOptionalPetOptions(tradeOfferCommand, 'offering', 2, MAX_PETS_PER_SIDE, 'Offering pet');
addOptionalPetOptions(tradeOfferCommand, 'wanting', 2, MAX_PETS_PER_SIDE, 'Wanting pet');

tradeOfferCommand.addStringOption(option =>
  option.setName('notes')
    .setDescription('Additional notes about your trade')
    .setRequired(false)
);

module.exports = {
  data: tradeOfferCommand,

  async autocomplete(interaction) {
    const focusedOption = interaction.options.getFocused(true);
    const choices = getAutocompleteChoices(focusedOption.value || '');
    await interaction.respond(choices);
  },

  async execute(interaction) {
    const offeringInputs = collectInputValues(interaction, 'offering');
    const wantingInputs = collectInputValues(interaction, 'wanting');
    const notes = interaction.options.getString('notes') || 'No additional notes';

    if (offeringInputs.length === 0 || wantingInputs.length === 0) {
      return interaction.reply({
        content: '❌ Add at least one offering and one wanting pet.',
        ephemeral: true
      });
    }

    const { pets: offeringPets, invalid: invalidOffering } = resolvePets(offeringInputs);
    const { pets: wantingPets, invalid: invalidWanting } = resolvePets(wantingInputs);

    if (invalidOffering.length || invalidWanting.length) {
      const parts = [];
      if (invalidOffering.length) {
        parts.push(`Offering: ${invalidOffering.join(', ')}`);
      }
      if (invalidWanting.length) {
        parts.push(`Wanting: ${invalidWanting.join(', ')}`);
      }
      return interaction.reply({
        content: `❌ Some pets were not found. Double-check the spelling or ID.\n${parts.join('\n')}`,
        ephemeral: true
      });
    }

    if (offeringPets.length === 0 || wantingPets.length === 0) {
      return interaction.reply({
        content: '❌ Unable to create the trade. Ensure all pets are valid.',
        ephemeral: true
      });
    }

    const trade = db.addTrade({
      userId: interaction.user.id,
      username: interaction.user.tag,
      offering: offeringPets.map(p => p.id),
      wanting: wantingPets.map(p => p.id),
      notes,
      status: 'active'
    });

    const user = db.getUser(interaction.user.id);

    const embed = new EmbedBuilder()
      .setColor(config.colors.success)
      .setTitle('✅ Trade Listing Created!')
      .setDescription(`Trade ID: \`${trade.id}\``)
      .addFields(
        {
          name: '📤 Offering',
          value: formatPetList(offeringPets),
          inline: true
        },
        {
          name: '📥 Wanting',
          value: formatPetList(wantingPets),
          inline: true
        },
        {
          name: '📝 Notes',
          value: notes,
          inline: false
        }
      )
      .setFooter({ text: `Posted by ${interaction.user.tag}` })
      .setTimestamp();

    if (user.ratings.length > 0) {
      const stars = '⭐'.repeat(Math.round(user.totalRating));
      embed.addFields({
        name: '👤 Trader Rating',
        value: `${stars} (${user.totalRating.toFixed(1)}/5 - ${user.ratings.length} reviews)`,
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed] });
  }
};

function addPetOption(builder, name, description, required = false) {
  builder.addStringOption(option =>
    option
      .setName(name)
      .setDescription(description)
      .setAutocomplete(true)
      .setRequired(required)
  );
}

function addOptionalPetOptions(builder, prefix, startIndex, endIndex, label) {
  for (let i = startIndex; i <= endIndex; i += 1) {
    addPetOption(builder, `${prefix}${i}`, `${label} #${i}`, false);
  }
}

function collectInputValues(interaction, prefix) {
  const values = [];
  for (let i = 1; i <= MAX_PETS_PER_SIDE; i += 1) {
    const value = interaction.options.getString(`${prefix}${i}`);
    if (value && value.trim().length > 0) {
      values.push(value.trim());
    }
  }
  return values;
}

function resolvePets(values) {
  const pets = [];
  const invalid = [];

  for (const value of values) {
    const id = Number(value);
    const pet = !Number.isNaN(id) ? getPetById(id) : getPetByName(value);
    if (pet) {
      pets.push(pet);
    } else {
      invalid.push(value);
    }
  }

  return { pets, invalid };
}

function formatPetList(pets) {
  return pets
    .map(p => `**${formatName(p.name)}** (${getRarityTier(p.rarity)})`)
    .join('\n');
}
