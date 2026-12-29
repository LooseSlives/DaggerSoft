export const MODULE_ID = "daggersoft";

export const DEFAULT_TOKEN_ICON = `modules/${MODULE_ID}/icons/adversary/default.png`;
export const DEFAULT_FEATURE_ICON = `modules/${MODULE_ID}/icons/feature/default.png`;
export const BASIC_ATTACK_ID = "basicAttack";
export const MINIONS_ATTACK_ID = "minionsAttack";

export const ROLE_TO_SHEET_TYPE = {
  minion: "adversary",
  standard: "adversary",
  veteran: "adversary",
  boss: "adversary",
};

export const ROLE_TO_ADVERSARY_ROLE = {
  minion: "minion",
  standard: "standard",
  veteran: "bruiser",
  boss: "solo",
};

export function resolveActorType(role) {
  return ROLE_TO_SHEET_TYPE[role];
}

export function resolveRoleType(role) {
  return ROLE_TO_ADVERSARY_ROLE[role];
}

// Таблицы из вложения
export const TABLES = {
  hp: { minion: 1, standard: 5, veteran: 10, boss: 20 },
  stress: { minion: 1, standard: 3, veteran: 6, boss: 12 },
  difficulty: {
    1: { minion: 9, standard: 11, veteran: 13, boss: 12 },
    2: { minion: 12, standard: 14, veteran: 16, boss: 15 },
    3: { minion: 15, standard: 17, veteran: 19, boss: 18 },
    4: { minion: 18, standard: 20, veteran: 22, boss: 21 }
  },
  experience: {
    1: { minion: 1, standard: 2, veteran: 3, boss: 4 },
    2: { minion: 1, standard: 2, veteran: 3, boss: 4 },
    3: { minion: 2, standard: 3, veteran: 4, boss: 5 },
    4: { minion: 2, standard: 3, veteran: 4, boss: 5 }
  },
  thresholds: {
    1: { minion: [1, 1], standard: [6, 12], veteran: [6, 12], boss: [6, 12] },
    2: { minion: [1, 1], standard: [10, 20], veteran: [10, 20], boss: [10, 20] },
    3: { minion: [1, 1], standard: [18, 35], veteran: [18, 35], boss: [18, 35] },
    4: { minion: [1, 1], standard: [25, 45], veteran: [25, 45], boss: [25, 45]}
  },
  damage: { //[множитель, кубик, бонус]
    1: { F: "1d6", C: "1d6+2", A: "1d8+3", S: "1d10+4"},
    2: { F: "2d6", C: "2d6+3", A: "2d8+4", S: "2d10+5" },
    3: { F: "3d6", C: "3d8+3", A: "3d10+4", S: "3d12+5" },
    4: { F: "4d6", C: "4d8+3", A: "4d12+6", S: "4d16+9" },
  },
  accuracy: {
    1: { minion: -2, standard: 1, veteran: 2, boss: 2 },
    2: { minion: 0, standard: 3, veteran: 4, boss: 4 },
    3: { minion: 0, standard: 5, veteran: 6, boss: 6 },
    4: { minion: 2, standard: 7, veteran: 9, boss: 9 }
  },
  minionsDamage: { 1: 2, 2: 5, 3: 7, 4: 11 }
};

// Урон2: [weak, normal, strong] -> ключ таблицы damage
export const DAMAGE2_MAP = {
  minion:   { weak: "F", normal: "F", strong: "F" },
  standard: { weak: "F", normal: "C", strong: "A" },
  veteran:  { weak: "C", normal: "A", strong: "S" },
  boss:     { weak: "C", normal: "A", strong: "S" },
  environment: { weak: "F", normal: "C", strong: "A" }
};

export const COST_ORDER = { base: 0, stress: 1, fear: 2 };

