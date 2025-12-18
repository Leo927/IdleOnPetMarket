# IdleOn Pet Market Discord Bot

A Discord bot for trading companion pets in the game IdleOn. Find fair trades, browse listings, and build your pet collection!

## Features

- 📤 **Create Trade Listings** - Advertise pets you want to trade
- 🧩 **Autocomplete Trade Slots** - Fill up to 10 offering/wanting pets with type-ahead search
- 🔍 **Search Trades** - Find specific pets or browse by rarity
- 💬 **Contact Traders** - DM system for trade negotiations
- ⭐ **Rating System** - Build trust with user ratings
- 👤 **User Profiles** - Track trading stats and preferences
- 🎨 **Rich Embeds** - Beautiful displays with rarity colors
- 📊 **50 Companion Pets** - Complete pet database with stats

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) v16.9.0 or higher
- A Discord account
- A Discord server where you have admin permissions

### 1. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" tab and click "Add Bot"
4. Under "Privileged Gateway Intents", enable:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
5. Click "Reset Token" and copy your bot token (keep this secret!)
6. Go to the "OAuth2" tab and copy your "Application ID"

### 2. Install the Bot

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and add your credentials:
   ```env
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_application_id_here
   GUILD_ID=your_test_server_id_here  # Optional: for faster testing
   ```

### 3. Invite the Bot to Your Server

1. Go to Discord Developer Portal > OAuth2 > URL Generator
2. Select scopes:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

### 4. Start the Bot

```bash
npm start
```

You should see:
```
✅ Logged in as YourBotName#1234!
📊 Serving 1 guilds
Started refreshing X application (/) commands.
Successfully reloaded X application (/) commands.
```

## Commands

### Trading Commands

- `/trade-offer` - Create a new trade listing
  - **offering1** (required) + `offering2-10` (optional): Pick up to 10 pets you're offering; each slot has autocomplete or accept IDs
  - **wanting1** (required) + `wanting2-10` (optional): Pick up to 10 pets you're looking for (autocomplete/IDs)
  - **notes**: Additional trade information

- `/trade-search` - Search for trades
  - **offering**: Find trades offering this pet name
  - **wanting**: Find trades wanting this pet name
  - **min-rarity**: Filter by minimum rarity tier

- `/my-trades` - View your active trade listings

- `/trade-cancel` - Cancel a trade by ID

- `/trade-clear` - Delete all your active trade listings

- `/trade-contact` - Send a message to a trader
  - **trade-id**: The trade you're interested in
  - **message**: Your message to the trader

### Pet Information

- `/pet-info` - Look up pet details
  - **search**: Pet name or ID

### User Commands

- `/profile` - View a user's trading profile and stats
  - **user**: User to view (optional, defaults to yourself)

- `/rate-user` - Rate a trader after completing a trade
  - **user**: User to rate
  - **rating**: 1-5 stars

- `/preferences` - Set your trading preferences
  - **equal-rarity**: Only trade pets of equal rarity
  - **multi-pet**: Open to multi-pet trades

- `/help` - Display help information

## How to Trade

1. **Find Pets**: Use `/pet-info <name>` to search for pet names
2. **Create a Listing**: Use `/trade-offer`
  - Fill `offering1`/`wanting1` and any additional slots (up to 10) using the autocomplete dropdowns
  - You can still type exact names or IDs if you prefer
3. **Browse Trades**: Use `/trade-search` to find offers
4. **Contact Traders**: Use `/trade-contact` to DM interested parties
5. **Complete Trade**: Negotiate via DMs and trade in-game
6. **Leave Feedback**: Use `/rate-user` to build reputation

## Example Usage

```
# Search for a pet
/pet-info search:King Doot

# Create a simple 1-for-1 trade
/trade-offer offering1:King Doot wanting1:Rift Slug notes:Fair trade!

# Create a 3-for-1 trade
/trade-offer offering1:King Doot offering2:Sheepie offering3:Frog wanting1:Rift Slug notes:3 for 1

# Search for trades
/trade-search wanting:King Doot

# Contact someone about their trade
/trade-contact trade-id:abc123 message:Hi! I have the pet you're looking for

# Rate a trader after successful trade
/rate-user user:@ThatTrader rating:5
```

## Project Structure

```
IdleOnPetMarket/
├── assets/
│   └── companion_data.json    # Pet database
├── commands/                  # Slash commands
│   ├── help.js
│   ├── pet-info.js
│   ├── preferences.js
│   ├── profile.js
│   ├── rate-user.js
│   ├── trade-cancel.js
│   ├── trade-contact.js
│   ├── trade-offer.js
│   ├── trade-search.js
│   └── my-trades.js
├── database/                  # Local data storage
│   ├── trades.json           # Trade listings (auto-generated)
│   └── users.json            # User profiles (auto-generated)
├── utils/
│   ├── database.js           # Database operations
│   └── petHelper.js          # Pet lookup utilities
├── .env                      # Environment variables (you create this)
├── .env.example              # Environment template
├── .gitignore
├── config.js                 # Bot configuration
├── index.js                  # Main bot file
├── package.json
└── README.md
```

## Configuration

Edit [config.js](config.js) to customize:

- **Colors**: Embed colors for different rarity tiers
- **Pagination**: Number of trades per page
- **Expiration**: How long trades stay active (default: 30 days)
- **Ratings**: Min/max rating values

## Database

The bot uses simple JSON files for data storage:

- `database/trades.json` - Active trade listings
- `database/users.json` - User profiles and ratings

These files are automatically created when the bot starts.

## Development

Run in development mode with auto-restart:

```bash
npm run dev
```

This requires `nodemon` which is included in devDependencies.

## Troubleshooting

### Commands not appearing
- Make sure you've invited the bot with `applications.commands` scope
- Check that `CLIENT_ID` in `.env` is correct
- For instant updates during testing, set `GUILD_ID` in `.env`

### Bot not responding
- Verify the bot token is correct in `.env`
- Check the bot has proper permissions in your server
- Look for errors in the console

### DMs not working
- Users must have DMs enabled from server members
- Every offering/wanting slot has autocomplete—start typing the pet name and pick a result
- Pet names are case-insensitive
- You can still type IDs if you prefer (0-49)
- Check [companion_data.json](assets/companion_data.json) for the full list
- Use `/pet-info` to search for pet detail
- Pet IDs must be integers (0-49)
- Check [companion_data.json](assets/companion_data.json) for valid IDs
- Use `/pet-info` to search for correct IDs

## Future Enhancements

- Advanced search with multiple filters
- Trade history and completed trades
- Automated matching system
- Trade verification/escrow
- Integration with IdleOn API (if available)
- Web dashboard for browsing trades

## Contributing

Feel free to submit issues and pull requests!

## License

MIT License - See LICENSE file for details

---

**Note**: This bot facilitates trading coordination only. Actual pet trades must be completed in the IdleOn game. This is an unofficial fan project and is not affiliated with IdleOn or Lava Flame Studios.
