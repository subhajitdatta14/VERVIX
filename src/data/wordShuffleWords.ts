import type { Difficulty } from '../types/game';

export interface WordShuffleConfig {
  label: string;
  subtitle: string;
  detail: string;
  maxHints: number;
  baseScore: number;
  hintBonus: number;
}

export const WORD_SHUFFLE_CONFIG: Record<Difficulty, WordShuffleConfig> = {
  easy: {
    label: 'Easy',
    subtitle: '4–5 Letters',
    detail: 'Familiar words · 2 hints',
    maxHints: 2,
    baseScore: 100,
    hintBonus: 25,
  },
  medium: {
    label: 'Medium',
    subtitle: '6–7 Letters',
    detail: 'Moderate words · 2 hints',
    maxHints: 2,
    baseScore: 150,
    hintBonus: 35,
  },
  hard: {
    label: 'Hard',
    subtitle: '8–10 Letters',
    detail: 'Advanced words · 3 hints',
    maxHints: 3,
    baseScore: 200,
    hintBonus: 40,
  },
};

export const WORD_SHUFFLE_WORDS: Record<Difficulty, string[]> = {
  easy: [
    'LEAF', 'WIND', 'RAIN', 'STAR', 'MOON', 'LAKE', 'BOOK', 'HOME',
    'GOLD', 'SALT', 'PINE', 'ROSE', 'WAVE', 'SONG', 'TIME', 'MIND',
    'HAND', 'PATH', 'BLUE', 'WARM', 'CALM', 'SOFT', 'KIND', 'PURE',
    'APPLE', 'BREAD', 'CHAIR', 'CLOUD', 'DREAM', 'EARTH', 'FLAME', 'FROST',
    'GLASS', 'GRACE', 'GREEN', 'HEART', 'HONEY', 'LIGHT', 'MAPLE', 'MUSIC',
    'OCEAN', 'OLIVE', 'PEACE', 'PEARL', 'PLANT', 'QUIET', 'RIVER', 'SHADE',
    'SHINE', 'SMILE', 'SNOWY', 'SOUND', 'SPACE', 'SPARK', 'STONE', 'STORM',
    'SUGAR', 'SUNNY', 'SWEET', 'TABLE', 'TIGER', 'TRAIL', 'WATER', 'WHEAT',
    'WORLD', 'BLOOM', 'CRISP', 'FRESH', 'AMBER', 'CEDAR', 'CORAL', 'IVORY',
  ],
  medium: [
    'AUTUMN', 'BRIDGE', 'BREEZE', 'CANDLE', 'CANVAS', 'CASTLE', 'CIRCLE', 'CLOVER',
    'COBALT', 'COPPER', 'DESERT', 'FABRIC', 'FALCON', 'FOREST', 'GARDEN', 'GENTLE',
    'GOLDEN', 'HARBOR', 'HONEST', 'ISLAND', 'JUNGLE', 'MARBLE', 'MEADOW', 'MELODY',
    'MEMORY', 'MIRROR', 'MODERN', 'MOMENT', 'NATURE', 'ORCHID', 'PALACE', 'PEBBLE',
    'PLANET', 'POCKET', 'QUARTZ', 'RHYTHM', 'RIBBON', 'SHADOW', 'SILENT', 'SILVER',
    'SIMPLE', 'SPIRIT', 'SPRING', 'STREAM', 'SUMMER', 'SUMMIT', 'TIMBER', 'TRAVEL',
    'VALLEY', 'VELVET', 'VIOLET', 'VOYAGE', 'WILLOW', 'WINDOW', 'WINTER', 'WISDOM',
    'WONDER', 'BALANCE', 'BLOSSOM', 'COMPASS', 'CRYSTAL', 'DOLPHIN', 'EMERALD', 'FEATHER',
    'GLACIER', 'HARMONY', 'HORIZON', 'JOURNAL', 'LANTERN', 'MORNING', 'ORCHARD', 'SHELTER',
  ],
  hard: [
    'ADVENTURE', 'ALGORITHM', 'AMETHYST', 'ARCHITECT', 'ASTRONOMY', 'ATMOSPHERE',
    'AVALANCHE', 'BOTANICAL', 'BRILLIANT', 'BUTTERFLY', 'CATHEDRAL', 'CELEBRATE',
    'CHALLENGE', 'CHAMPION', 'CHARACTER', 'CHOCOLATE', 'CHRONICLE', 'CINNAMON',
    'COMPASSION', 'CONFIDENT', 'COURTYARD', 'CRESCENDO', 'DANDELION', 'DAYLIGHT',
    'DISCOVERY', 'DRAGONFLY', 'DRIFTWOOD', 'ELEVATION', 'ENCHANTED', 'ENDURANCE',
    'EQUILIBRIUM', 'ESSENTIAL', 'EVERGREEN', 'EVOLUTION', 'EXQUISITE', 'FIREWORKS',
    'FLOURISH', 'FOOTPRINT', 'FOUNDATION', 'FRAGRANCE', 'GEOGRAPHY', 'GRATITUDE',
    'HARMONIZE', 'HEARTBEAT', 'HERITAGE', 'HONEYCOMB', 'ILLUMINATE', 'IMAGINARY',
    'INCEPTION', 'INSPIRING', 'INTEGRITY', 'KNOWLEDGE', 'LABYRINTH', 'LANDSCAPE',
    'LIGHTHOUSE', 'LIMESTONE', 'LITERATURE', 'MAGNITUDE', 'MARIGOLDS', 'MELODIOUS',
    'METEORITE', 'MILESTONE', 'MOONLIGHT', 'MOUNTAINS', 'MYSTERIOUS', 'NAVIGATOR',
    'NOSTALGIA', 'OBSERVANT', 'ORCHESTRA', 'PAVILION', 'PENINSULA', 'PERENNIAL',
    'PINEAPPLE', 'PORTFOLIO', 'PRECISION', 'QUICKSAND', 'RADIANCE', 'RAINWATER',
    'REFLECTION', 'RESILIENT', 'SANCTUARY', 'SANDSTONE', 'SAPPHIRE', 'SCULPTURE',
    'SERENITY', 'SILHOUETTE', 'SNOWFLAKE', 'SOLSTICE', 'SPOTLIGHT', 'STARLIGHT',
    'STORYBOOK', 'SUNFLOWER', 'SYMPHONY', 'TAPESTRY', 'TELESCOPE', 'THRESHOLD',
    'TIMELESS', 'TRANQUIL', 'TREASURED', 'WATERFALL', 'WHISPERED', 'WILDERNESS',
  ].filter((w) => w.length >= 8 && w.length <= 10),
};
