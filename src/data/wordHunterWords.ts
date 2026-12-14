import type { Difficulty } from '../types/game';

export interface WordHunterConfig {
  gridSize: number;
  wordCount: number;
  allowDiagonal: boolean;
  allowReverse: boolean;
  label: string;
  subtitle: string;
  detail: string;
  pointsPerWord: number;
  completionBonus: number;
}

export const WORD_HUNTER_CONFIG: Record<Difficulty, WordHunterConfig> = {
  easy: {
    gridSize: 8,
    wordCount: 5,
    allowDiagonal: false,
    allowReverse: false,
    label: 'Easy',
    subtitle: '8 × 8 Grid · 5 Words',
    detail: 'Horizontal & vertical directions',
    pointsPerWord: 20,
    completionBonus: 100,
  },
  medium: {
    gridSize: 10,
    wordCount: 8,
    allowDiagonal: true,
    allowReverse: false,
    label: 'Medium',
    subtitle: '10 × 10 Grid · 8 Words',
    detail: 'Horizontal, vertical & diagonal',
    pointsPerWord: 25,
    completionBonus: 150,
  },
  hard: {
    gridSize: 12,
    wordCount: 10,
    allowDiagonal: true,
    allowReverse: true,
    label: 'Hard',
    subtitle: '12 × 12 Grid · 10 Words',
    detail: 'All directions, forward & backward',
    pointsPerWord: 30,
    completionBonus: 200,
  },
};

export const WORD_HUNTER_WORDS: Record<Difficulty, string[]> = {
  easy: [
    'LEAF', 'TREE', 'BIRD', 'WIND', 'RAIN', 'STAR', 'MOON', 'LAKE',
    'HILL', 'PATH', 'BOOK', 'LAMP', 'DESK', 'DOOR', 'HOME', 'WALL',
    'MILK', 'CAKE', 'PEAR', 'PLUM', 'RICE', 'SALT', 'SOUP', 'MINT',
    'FISH', 'FROG', 'DEER', 'BEAR', 'WOLF', 'DUCK', 'SWAN', 'SEAL',
    'GOLD', 'JADE', 'CLAY', 'SAND', 'WAVE', 'TIDE', 'BOAT', 'SAIL',
    'SONG', 'DRUM', 'HARP', 'BELL', 'NOTE', 'POEM', 'CARD', 'GIFT',
    'COAT', 'RING', 'SILK', 'WOOL', 'BLUE', 'SAGE', 'ROSE', 'FERN',
    'SEED', 'ROOT', 'BARK', 'PINE', 'MOSS', 'MIST', 'DAWN', 'DUSK',
  ],
  medium: [
    'FOREST', 'GARDEN', 'MEADOW', 'VALLEY', 'STREAM', 'BRIDGE', 'ISLAND', 'HARBOR',
    'CANYON', 'DESERT', 'GLACIER', 'SUMMIT', 'PEBBLE', 'TIMBER', 'ORCHARD', 'WILLOW',
    'SILVER', 'COPPER', 'MARBLE', 'QUARTZ', 'AMBER', 'COBALT', 'VELVET', 'LINEN',
    'PLANET', 'COMET', 'ORBIT', 'GALAXY', 'NEBULA', 'SOLAR', 'METEOR', 'ECLIPSE',
    'BREEZE', 'AUTUMN', 'WINTER', 'SPRING', 'SUMMER', 'FROST', 'THUNDER', 'CLOUD',
    'LANTERN', 'COMPASS', 'ANCHOR', 'VOYAGE', 'JOURNAL', 'CANVAS', 'SKETCH', 'PRISM',
    'FALCON', 'BADGER', 'OTTER', 'OSPREY', 'HERON', 'SALMON', 'TURTLE', 'ALPACA',
    'CINEMA', 'MELODY', 'RHYTHM', 'CHORUS', 'SONATA', 'VIOLIN', 'FLUTE', 'BALLAD',
  ],
  hard: [
    'LABYRINTH', 'SYMPHONY', 'HORIZON', 'SOLSTICE', 'SPECTRUM', 'MONOLITH', 'CATALYST', 'PARADOX',
    'SERENITY', 'VELOCITY', 'GEOMETRY', 'ALCHEMY', 'MOSAIC', 'TAPESTRY', 'CHRONICLE', 'ODYSSEY',
    'EQUINOX', 'PENDULUM', 'ARTIFACTS', 'CATHEDRAL', 'MERIDIAN', 'OBSIDIAN', 'SAPPHIRE', 'EMERALD',
    'AMETHYST', 'CITADEL', 'FORTRESS', 'PAVILION', 'TERRACE', 'COURTYARD', 'BOTANICAL', 'EVERGREEN',
    'DRIFTWOOD', 'WATERFALL', 'PENINSULA', 'ARCHIPELAGO', 'TUNDRA', 'SAVANNAH', 'MONSOON', 'CYCLONE',
    'AURORA', 'ZENITH', 'NADIR', 'PARALLAX', 'QUASAR', 'STARLIGHT', 'TELESCOPE', 'ASTEROID',
    'CONCERTO', 'HARMONIC', 'CADENCE', 'OVERTURE', 'CRESCENDO', 'PRELUDE', 'NOCTURNE', 'LIBRETTO',
    'ALACRITY', 'CLARITY', 'RESILIENT', 'LUMINOUS', 'ETHEREAL', 'VERDANT', 'TRANQUIL', 'SOLITUDE',
  ].filter((w) => w.length <= 10),
};
