import {
  DEFAULT_TOKEN_ICON,
  MODULE_ID,
  TABLES,
  DAMAGE2_MAP,
  resolveActorType,
  resolveRoleType
} from "./tables.js";
import { getOrCreateAdversaryFolder } from "./settings.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CreateAdversaryDialog extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "daggersoft-create-adversary",
    tag: "div",
    window: { title: "DAGGERSOFT.CREATE.TITLE", icon: "fa-solid fa-user-plus" },
    position: { width: "auto", height: "auto" },
    classes: ["daggersoft-window"],
    actions: {
      create: CreateAdversaryDialog.#onCreate,
      cancel: CreateAdversaryDialog.#onCancel
    }
  };

  static async #onCancel() {
    await this.close();
  }

  static async #onCreate() {
    console.log("DaggerSoft | #onCreate triggered");
    await this._createAdversary();
  }

  constructor(options = {}) {
    super(options);
    this.formState = {
      img: DEFAULT_TOKEN_ICON,
      name: "",
      attackName: "",
      role: "standard",   // minion | standard | veteran | boss | environment
      size: "medium",     // medium | large | huge | gargantuan
      range: "melee",      // melee | veryClose | close | far | veryFar
      might: "normal",      // weak | normal | strong
    };
  }

  async _prepareContext() {
    const t = (k) => game.i18n.localize(`DAGGERSOFT.${k}`);
    return {
      formState: this.formState,
      roles: [
        { id: "minion", label: t("CREATE.ROLE.minion") },
        { id: "standard", label: t("CREATE.ROLE.standard") },
        { id: "veteran", label: t("CREATE.ROLE.veteran") },
        { id: "boss", label: t("CREATE.ROLE.boss") },
      ],
      sizes: [
        { id: "medium", label: t("CREATE.SIZE.medium") },
        { id: "large", label: t("CREATE.SIZE.large") },
        { id: "huge", label: t("CREATE.SIZE.huge") },
        { id: "gargantuan", label: t("CREATE.SIZE.gargantuan") }
      ],
      ranges: [
        { id: "melee", label: t("CREATE.RANGE.melee") },
        { id: "veryClose", label: t("CREATE.RANGE.veryClose") },
        { id: "close", label: t("CREATE.RANGE.close") },
        { id: "far", label: t("CREATE.RANGE.far") },
        //{ id: "veryFar", label: t("CREATE.RANGE.veryFar") },
      ],
      might: [
        { id: "weak", label: t("ACTIONS.DAMAGE_WEAK") },
        { id: "normal", label: t("ACTIONS.DAMAGE_NORMAL") },
        { id: "strong", label: t("ACTIONS.DAMAGE_STRONG") },
      ],
      labels: {
        pickToken: t("CREATE.PICK_TOKEN"),
        header: t("CREATE.HEADER"),
        namePlaceholder: t("CREATE.NAME_PLACEHOLDER"),
        attackNamePlaceholder: t("CREATE.ATTACK_NAME_PLACEHOLDER"),
        cancel: t("CREATE.CANCEL"),
        create: t("CREATE.CREATE_BTN")
      }
    };
  }

  async _renderHTML(context) {
    const active = (a, b) => (a === b ? "is-active" : "");
    return `
      <div class="ds-create-grid">
        <button type="button" class="ds-token-picker" data-action="pick-token" title="${context.labels.pickToken}">
          <img src="${context.formState.img}" alt="token"/>
        </button>
        <div class="ds-name-block">
          <input type="text" name="name" value="${foundry.utils.escapeHTML(context.formState.name)}" placeholder="${context.labels.namePlaceholder}"/>
          <input type="text" name="attackName" value="${foundry.utils.escapeHTML(context.formState.attackName)}" placeholder="${context.labels.attackNamePlaceholder}"/>
          <div class="ds-btn-group" data-group="might">
            ${context.might.map(m => `<button type="button" class="ds-toggle ${active(context.formState.might, m.id)}" data-value="${m.id}">${m.label}</button>`).join("")}
          </div>
          </div>
      </div>

      <div class="ds-btn-group" data-group="role">
        ${context.roles.map(r => `<button type="button" class="ds-toggle ${active(context.formState.role, r.id)}" data-value="${r.id}">${r.label}</button>`).join("")}
      </div>

      <div class="ds-btn-group" data-group="range">
        ${context.ranges.map(r => `<button type="button" class="ds-toggle ${active(context.formState.range, r.id)}" data-value="${r.id}">${r.label}</button>`).join("")}
      </div>

      <div class="ds-btn-group" data-group="size">
        ${context.sizes.map(s => `<button type="button" class="ds-toggle ${active(context.formState.size, s.id)}" data-value="${s.id}">${s.label}</button>`).join("")}
      </div>

      <div class="ds-footer-actions">
        <button type="button" class="ds-btn" data-action="cancel">${context.labels.cancel}</button>
        <button type="button" class="ds-btn primary" data-action="create">${context.labels.create}</button>
      </div>
    `;
  }

  _replaceHTML(result, content) {
    content.innerHTML = result;
    this._bindEvents(content);
  }

  _bindEvents(root) {
    // get name
    root.querySelector('input[name="name"]')?.addEventListener("input", (e) => {
      this.formState.name = e.target.value;
    });

    //get attackName
    root.querySelector('input[name="attackName"]')?.addEventListener("input", (e) => {
      this.formState.attackName = e.target.value;
    });


    //get image
    root.querySelector('[data-action="pick-token"]')?.addEventListener("click", async () => {
      const fp = new FilePicker({
        type: "image",
        current: game.settings.get(MODULE_ID, "ADVERSARY_ICON_FOLDER") || `modules/${MODULE_ID}/icons/adversary`,
        callback: (path) => {
          this.formState.img = path;
          this.render();
        }
      });
      fp.browse(game.settings.get(MODULE_ID, "ADVERSARY_ICON_FOLDER") || `modules/${MODULE_ID}/icons/adversary`);
    });

    //set buttons
    root.querySelectorAll(".ds-btn-group").forEach((group) => {
      const key = group.dataset.group;
      group.querySelectorAll(".ds-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.formState[key] = btn.dataset.value;
          this.render();
        });
      });
    });

    //close save
    root.querySelector('[data-action="cancel"]')?.addEventListener("click", () => this.close());
    root.querySelector('[data-action="create"]')?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._createAdversary();
    });
  }

  async _createAdversary() {
    const cleanName = this.formState.name.trim();
    if (!cleanName) {
      ui.notifications.warn(game.i18n.localize("DAGGERSOFT.CREATE.ERR_NO_NAME"));
      return;
    }

    const attackName = this.formState.attackName.trim() || game.i18n.localize("DAGGERSOFT.ACTIONS.TYPE_ATTACK");

    const tier = Number(game.settings.get(MODULE_ID, "TIER") || 1);
    const folder = await getOrCreateAdversaryFolder();
    const role = this.formState.role;

    const difficulty = TABLES.difficulty[tier]?.[role];
    const fullName = game.settings.get(MODULE_ID, "SHOW_DIFFICULTY") ? `${difficulty} ${cleanName}` : `${cleanName}`;

    let hpMax = TABLES.hp[role];
    const stressMax = TABLES.stress[role];
    const [major, severe] = TABLES.thresholds[tier]?.[role];
    const attackBonus = TABLES.accuracy[tier]?.[role];
    const range = this.formState.range;

    const might = this.formState.might;
    const damage = TABLES.damage[tier]?.[DAMAGE2_MAP?.[role][might]];

    if (might === "strong") hpMax -= 1; // some balance

    const damageData = {
      "parts": [
        {
          "value": {
            "custom": {
              "enabled": true,
              "formula": damage,
            },
          },
        }
      ],
    };

    const attackData = {
      "name": attackName,
      "img": `modules/${MODULE_ID}/icons/feature/default.png`,
      "systemPath": "attack",
      "chatDisplay": false,
      "type": "attack",
      "range": range,
      "roll": {
        "type": "attack",
        "bonus": attackBonus,
      },
      "damage": damageData,
    };

    const size = this.formState.size;

    const exp1Id = foundry.utils.randomID();
    const exp2Id = foundry.utils.randomID();

    const experiences = {
      exp1Id: {
        name: game.i18n.localize(`DAGGERSOFT.CREATE.EXPERIENCE.BATTLE.${role}.name`),
        value: TABLES.experience[tier][role],
        description: game.i18n.localize(`DAGGERSOFT.CREATE.EXPERIENCE.BATTLE.${role}.description`),
      },
      exp2Id: {
        name: game.i18n.localize(`DAGGERSOFT.CREATE.EXPERIENCE.SOCIAL.${role}.name`),
        value: TABLES.experience[tier][role],
        description: game.i18n.localize(`DAGGERSOFT.CREATE.EXPERIENCE.SOCIAL.${role}.description`),
      },
    };

    const actorData = {
      name: fullName,
      type: resolveActorType(role),
      folder: folder.id,
      img: this.formState.img,
      system: {
        tier,
        role,
        range: this.formState.range,
        difficulty,
        attack: attackData,
        resources: {
          hitPoints: { value: 0, max: hpMax },
          stress: { value: 0, max: stressMax }
        },
        damageThresholds: { major, severe },
        type: resolveRoleType(role),
        size: size,
        experiences: experiences,
      },
      prototypeToken: {
        name: fullName,
        texture: { src: this.formState.img },
      },
      flags: {
        [MODULE_ID]: {
          role,
          range: this.formState.range,
          tier,
        }
      }
    };

    const actor = await Actor.create(actorData);

    if (role === "minion") {
      const minionAction = {
        name: `${game.i18n.localize("DAGGERSOFT.CREATE.ROLE.minion")} (${TABLES.minionsDamage[tier]})`,
        type: "feature",
        img: `modules / ${MODULE_ID} /icons/feature / player - next.png`,
        system: {
          description: `${game.i18n.localize("DAGGERSOFT.ACTIONS.MINION_FEATURE")} `,
          featureForm: "passive", // "passive", "action"
        }
      };
      await actor.createEmbeddedDocuments("Item", [minionAction]);
    }
    actor?.sheet?.render(true);
    await this.close();
  }
}

export async function openCreateAdversaryDialog() {
  if (!game.user?.isGM) return;
  new CreateAdversaryDialog().render(true);
}

