// Secret words for Challenge mode.
export const WORDS = {
  easy: ['CAT', 'DOG', 'SUN', 'MAP', 'HAT', 'TEA', 'SEA', 'EGG', 'BOX', 'CUP', 'KEY', 'OWL', 'FOX', 'BEE', 'ANT',
         'RAIN', 'SHIP', 'STAR', 'MOON', 'TREE', 'FISH', 'BIRD', 'SNOW', 'WIND', 'BELL', 'LAMP', 'SOS', 'NEST',
         'MILK', 'BOAT', 'KITE', 'FROG', 'GOLD', 'TIME', 'HOME', 'WAVE', 'NOTE', 'MAST', 'TIDE', 'SAND'],
  medium: ['TRAIN', 'RADIO', 'SIGNAL', 'ROCKET', 'PLANET', 'CASTLE', 'BRIDGE', 'GARDEN', 'ANCHOR', 'PIRATE',
           'SPARK', 'CLOCK', 'STORM', 'RIVER', 'TOWER', 'CABLE', 'PILOT', 'COMET', 'MAGIC', 'TIGER', 'OCEAN',
           'LEMON', 'PIANO', 'ROBOT', 'CANDLE', 'WINTER', 'SILVER', 'JUNGLE', 'BUTTON', 'PUZZLE', 'HARBOR',
           'BEACON', 'COPPER', 'ISLAND', 'VOYAGE', 'MARBLE', 'GALAXY', 'FLIGHT', 'KNIGHT', 'WIZARD'],
  hard: ['TELEGRAPH', 'LIGHTHOUSE', 'ADVENTURE', 'SUBMARINE', 'ASTRONAUT', 'BLIZZARD', 'QUICKSAND',
         'TREASURE', 'VOLCANO', 'MAGNETIC', 'JUKEBOX', 'ZEPPELIN', 'PENDULUM', 'LABYRINTH', 'SKYSCRAPER',
         'HURRICANE', 'TELESCOPE', 'XYLOPHONE', 'WATERFALL', 'MYSTERY', 'FREQUENCY', 'QUARTZ', 'JIGSAW',
         'KANGAROO', 'OCTOPUS', 'MOUNTAIN', 'COMPASS', 'DYNAMITE', 'EXPEDITION', 'TRANSMIT', 'PYRAMID',
         'CHAMPION', 'AVALANCHE', 'BLUEPRINT', 'CROSSWORD', 'FIREWORKS', 'GEOGRAPHY', 'NAVIGATOR', 'SATELLITE', 'WAVELENGTH'],
};

/** A random word, of the given length if there is one, and not the same as `avoid`. */
export function pickWord(diff, length, avoid) {
  const list = (WORDS[diff] || WORDS.easy).filter(w => w !== avoid && (!length || w.length === length));
  return list[Math.floor(Math.random() * list.length)];
}
