const companions = require('../assets/companion_data.json').companions;
const config = require('../config');

/**
 * Get pet by ID
 */
function getPetById(id) {
  return companions.find(c => c.id === id);
}

/**
 * Get pet by name (fuzzy search)
 */
function getPetByName(name) {
  const lowerName = name.toLowerCase().replace(/_/g, ' ');
  
  // Try exact match first
  let pet = companions.find(c => 
    c.name.toLowerCase().replace(/_/g, ' ') === lowerName
  );
  
  // If no exact match, try partial match
  if (!pet) {
    pet = companions.find(c => 
      c.name.toLowerCase().replace(/_/g, ' ').includes(lowerName)
    );
  }
  
  return pet;
}

/**
 * Search pets by name
 */
function searchPets(query) {
  const lowerQuery = query.toLowerCase().replace(/_/g, ' ');
  return companions.filter(c => 
    c.name.toLowerCase().replace(/_/g, ' ').includes(lowerQuery)
  );
}

/**
 * Get all pets sorted by rarity
 */
function getPetsByRarity(minRarity = 0) {
  return companions
    .filter(c => c.rarity >= minRarity)
    .sort((a, b) => b.rarity - a.rarity);
}

/**
 * Get color based on rarity
 */
function getRarityColor(rarity) {
  const rarityColors = config.colors.rarity;
  
  // Find closest rarity tier
  const tiers = Object.keys(rarityColors).map(Number).sort((a, b) => a - b);
  let tier = tiers[0];
  
  for (const t of tiers) {
    if (rarity >= t) tier = t;
    else break;
  }
  
  return rarityColors[tier] || config.colors.primary;
}

/**
 * Get rarity tier name
 */
function getRarityTier(rarity) {
  if (rarity >= 200) return 'Special';
  if (rarity >= 150) return 'Mythic';
  if (rarity >= 140) return 'Divine';
  if (rarity >= 130) return 'Legendary';
  if (rarity >= 120) return 'Epic';
  if (rarity >= 110) return 'Rare';
  if (rarity >= 100) return 'Uncommon';
  if (rarity >= 80) return 'Unusual';
  if (rarity >= 15) return 'Common';
  return 'Ultra Rare';
}

/**
 * Format pet description (replace underscores)
 */
function formatDescription(description) {
  return description.replace(/_/g, ' ');
}

/**
 * Format pet name (replace underscores)
 */
function formatName(name) {
  return name.replace(/_/g, ' ');
}

/**
 * Get autocomplete choices for pet names
 */
function getAutocompleteChoices(query) {
  if (!query) {
    // Return top 25 rarest pets if no query
    return companions
      .sort((a, b) => b.rarity - a.rarity)
      .slice(0, 25)
      .map(c => ({
        name: formatName(c.name),
        value: formatName(c.name)
      }));
  }

  // Search and return matches
  const matches = searchPets(query).slice(0, 25);
  return matches.map(c => ({
    name: formatName(c.name),
    value: formatName(c.name)
  }));
}

/**
 * Format relative time (e.g., "5 minutes ago")
 */
function formatRelativeTime(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'Just now';
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  
  const months = Math.floor(days / 30);
  return `${months} month${months !== 1 ? 's' : ''} ago`;
}

module.exports = {
  getPetById,
  getPetByName,
  searchPets,
  getPetsByRarity,
  getRarityColor,
  getRarityTier,
  formatDescription,
  formatName,
  getAutocompleteChoices,
  formatRelativeTime
};
