const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Get help with bot commands'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('📚 IdleOn Pet Market - Help')
      .setDescription('Trade companion pets with other IdleOn players!')
      .addFields(
        {
          name: '📤 Creating Trades',
          value: '`/trade-offer` - Create a new trade listing (10 offering + 10 wanting slots with autocomplete)\n' +
                 '`/my-trades` - View your active trades\n' +
                 '`/trade-cancel` - Cancel a specific trade listing\n' +
                 '`/trade-clear` - Delete all your trade listings',
          inline: false
        },
        {
          name: '🔍 Finding Trades',
          value: '`/trade-search` - Search available trades\n' +
                 '`/trade-contact` - Contact a trader\n' +
                 '`/pet-info` - Look up pet information',
          inline: false
        },
        {
          name: '👤 Profile & Ratings',
          value: '`/profile` - View trader profile\n' +
                 '`/rate-user` - Rate a trader after completing a trade\n' +
                 '`/preferences` - Set your trading preferences',
          inline: false
        },
        {
          name: '💡 How to Trade',
           value: '1. Use `/pet-info` to browse pets (names or IDs both work)\n' +
             '2. Create a listing with `/trade-offer` (fill offering1/wanting1 plus optional slots using autocomplete)\n' +
             '3. Wait for traders to contact you, or search with `/trade-search`\n' +
             '4. Use `/trade-contact` to message traders\n' +
                 '5. Negotiate via DMs and complete the trade in-game\n' +
                 '6. Rate each other with `/rate-user`',
          inline: false
        },
        {
           name: '📋 Picking Pets',
           value: 'Every offering/wanting field has autocomplete; start typing and select a pet.\n' +
             'Prefer IDs? You can type ID numbers (0-49) in any slot instead of names.',
          inline: false
        }
      )
      .setFooter({ text: 'Happy trading!' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
