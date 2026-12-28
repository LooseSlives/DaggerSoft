import { registerSettings } from "./settings.js";
import { openCreateAdversaryDialog } from "./create-adversary.js";
import { setHooks, getTokenWindow } from "./token-actions.js";
import { MODULE_ID } from "./tables.js";


Hooks.once("init", () => {
  registerSettings();
  const mod = game.modules.get(MODULE_ID);
  if (mod) {
    mod.api = {
      openCreateAdversaryDialog
    };
  };
});

Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user?.isGM) return;
  const t = (k) => game.i18n.localize(`DAGGERSOFT.${k}`);
  const tokenControls = controls?.tokens;
  if (!tokenControls) return;

  tokenControls.tools ??= {};
  tokenControls.tools["selected-token-viewer"] = {
    name: "selected-token-viewer",
    title: t("CREATE.TITLE"),
    icon: "fa-solid fa-skull-crossbones",
    button: true,
    order: Object.keys(tokenControls.tools).length,
    onChange: () => {
      const win = getTokenWindow();
      if (win.rendered) {
        win.close();
      } else {
        win.render(true);
      }
    }
  };
});

setHooks();

// set up custom status icons
Hooks.once("setup", () => {
  if (!game.settings.get(MODULE_ID, "STATUSES")) return;

  const customVulnIcon = `modules/${MODULE_ID}/icons/ui/falling.png`;
  const customDeadIcon = `modules/${MODULE_ID}/icons/ui/crossed.png`;

  // 1. Меняем иконки в меню токена (HUD) и конфиге
  for (let i = 0; i < CONFIG.statusEffects.length; i++) {
    if (CONFIG.statusEffects[i].id === "vulnerable") {
      CONFIG.statusEffects[i].img = customVulnIcon;
    }
    if (CONFIG.statusEffects[i].id === "dead") {
      CONFIG.statusEffects[i].img = customDeadIcon;
    }
  }

  // 2. Принудительно ставим вашу картинку и оверлей при наложении эффекта
  Hooks.on("preCreateActiveEffect", (effect, data, options, userId) => {
    const isVulnerable = effect.statuses?.has("vulnerable") || 
                         data.statuses?.includes("vulnerable");

    if (isVulnerable) {
      effect.updateSource({
        "img": customVulnIcon,
        "flags.core.overlay": true
      });
    }
  });
});

