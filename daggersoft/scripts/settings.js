import { MODULE_ID } from "./tables.js";

export function registerSettings() {
  game.settings.register(MODULE_ID, "language", {
    name: "DAGGERSOFT.SETTINGS.LANGUAGE.name",
    hint: "DAGGERSOFT.SETTINGS.LANGUAGE.hint",
    scope: "client",
    config: true,
    type: String,
    choices: { en: "English", ru: "Русский" },
    default: game.i18n.lang?.startsWith("ru") ? "ru" : "en",
    onChange: async (value) => {
      await game.settings.set("core", "language", value);
      foundry.utils.debouncedReload();
    }
  });

  game.settings.register(MODULE_ID, "TIER", {
    name: "DAGGERSOFT.SETTINGS.TIER.name",
    hint: "DAGGERSOFT.SETTINGS.TIER.hint",
    scope: "world",
    config: true,
    type: Number,
    choices: { 1: "1", 2: "2", 3: "3", 4: "4" },
    default: 1
  });

  game.settings.register(MODULE_ID, "FOLDER", {
    name: "DAGGERSOFT.SETTINGS.FOLDER.name",
    hint: "DAGGERSOFT.SETTINGS.FOLDER.hint",
    scope: "world",
    config: true,
    type: String,
    default: "Adversaries"
  });

  game.settings.register(MODULE_ID, "ADVERSARY_ICON_FOLDER", {
    name: "DAGGERSOFT.SETTINGS.ADVERSARY_ICON_FOLDER.name",
    hint: "DAGGERSOFT.SETTINGS.ADVERSARY_ICON_FOLDER.hint",
    scope: "world",
    config: true,
    type: String,
    default: `modules/${MODULE_ID}/icons/adversary`
  });

  game.settings.register(MODULE_ID, "ACTION_ICON_FOLDER", {
    name: "DAGGERSOFT.SETTINGS.ACTION_ICON_FOLDER.name",
    hint: "DAGGERSOFT.SETTINGS.ACTION_ICON_FOLDER.hint",
    scope: "world",
    config: true,
    type: String,
    default:  `modules/${MODULE_ID}/icons/feature`
  });

  game.settings.register(MODULE_ID, "STATUSES", {
    name: "DAGGERSOFT.SETTINGS.STATUSES.name",
    hint: "DAGGERSOFT.SETTINGS.STATUSES.hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.BooleanField(),
    default: "true",
    requiresReload: true,
  });

  game.settings.register(MODULE_ID, "SHOW_DIFFICULTY", {
    name: "DAGGERSOFT.SETTINGS.SHOW_DIFFICULTY.name",
    hint: "DAGGERSOFT.SETTINGS.SHOW_DIFFICULTY.hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.BooleanField(),
    default: "true",
    requiresReload: true,
  });
}

export async function getOrCreateAdversaryFolder() {
  const folderName = game.settings.get(MODULE_ID, "FOLDER") || "DaggerSoft Adversaries";
  let folder = game.folders.find(f => f.type === "Actor" && f.name === folderName);
  if (!folder) {
    folder = await Folder.create({ name: folderName, type: "Actor" });
  }
  return folder;
}

export function getActionSlotsForRole(role) {
  switch (role) {
    case "minion": return 0;
    case "standard": return 2;
    case "veteran": return 4;
    case "boss": return 6;
  };

  console.error("Uknown role ${role}");
}