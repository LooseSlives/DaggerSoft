import {
    COST_ORDER,
    DEFAULT_FEATURE_ICON,
    BASIC_ATTACK_ID,
    MINIONS_ATTACK_ID,
    MODULE_ID,
    TABLES,
    DAMAGE2_MAP
} from "./tables.js";
import { getActionSlotsForRole } from "./settings.js";

const { ApplicationV2 } = foundry.applications.api;

class SelectedTokenWindow extends ApplicationV2 {
    static DEFAULT_OPTIONS = {
        id: "daggersoft-actions-dialog",
        tag: "form",
        window: {
            title: "DAGGERSOFT.ACTIONS.TITLE",
            icon: "fa-solid fa-bolt",
        },
        position: {
            width: "auto",
            height: "auto",
        },
        classes: ["daggersoft-window"]
    };

    token = null;
    actor = null;
    draft = {
        img: DEFAULT_FEATURE_ICON,
        name: "",
        description: "",
        cost: "base",       // base | stress | fear
        type: "attack",     // Attack | Damage | Healing | Feature
        range: "melee",     // melee | veryClose | close | far | veryFar
        damage: "normal"    // weak | normal | strong
    };


    _getFeatures() {
        const items = this.actor.items.filter(i => i.flags?.[MODULE_ID]?.isActionFeature || i.type === "feature");
        return items;
    }

    _getAction(featureId) {
        const features = this._getFeatures();
        for (let feature of features) { // items
            if (featureId === feature._id) {
                return feature?.system?.actions?.values().next().value ?? null;
            }
        }
        return null; // special cases: basic attack, minion's mob attack
    }

    async _prepareContext(_options) {

        const controlled = canvas.tokens.controlled;
        this.token = controlled?.[0] ?? null;
        this.actor = this.token?.document.baseActor;
        if (!this.actor) return null;
        if (controlled.length > 1 && !controlled.every(t => getRole(t.actor) === "minion")) return null;

        const t = (k) => game.i18n.localize(`DAGGERSOFT.${k}`);
        const role = getRole(this.actor);
        const tier = Number(game.settings.get(MODULE_ID, "TIER") || this.actor.system?.tier);
        const maxSlots = getActionSlotsForRole(role);
        const stressVal = this.token?.actor?.system?.resources?.stress?.value;
        const stressMax = this.token?.actor?.system?.resources?.stress?.max;

        const firstFeature = {
            formula: this.actor.system.attack.damage.parts[0].value.custom.formula,
            range: this.actor.system.attack.range,
            img: DEFAULT_FEATURE_ICON,
            id: BASIC_ATTACK_ID,
            name: this.actor.system.attack.name,
            description: this.actor.system.attack.description,
            costBadge: `<span class="ds-cost cost-base">-</span>`,
        }

        if (controlled.length > 1) {
            firstFeature.formula = `${controlled.length}*${TABLES.minionsDamage[tier]}`;
            firstFeature.costBadge = `<span class="ds-cost cost-fear">F</span>`;
            firstFeature.id = MINIONS_ATTACK_ID;
        };

        const itemFeatures = this._getFeatures().map((item) => {
            const id = item._id;
            const action = this._getAction(id);
            const cost = action?.cost[0]?.key ?? "base";
            const range = action?.range ?? "";
            const formula = action?.damage?.parts[0]?.value?.custom?.formula || "";
            const costBadge =
                cost === "stress"
                    ? `<span class="ds-cost cost-stress">S</span>`
                    : cost === "fear"
                        ? `<span class="ds-cost cost-fear">F</span>`
                        : `<span class="ds-cost cost-base">-</span>`;

            return {
                formula: `${formula}`,
                range: `${range}`,
                img: item.img || DEFAULT_FEATURE_ICON,
                id: item._id,
                name: item.name,
                description: item.system?.description ?? "",
                costBadge: costBadge,
            };

        });

        const emptySlotsCount = Math.max(0, maxSlots - itemFeatures.length);

        return {
            actorName: this.actor.name,
            stressLabel: `${t("ACTIONS.STRESS")}: ${stressVal}/${stressMax}`,
            features: [firstFeature, ...itemFeatures],
            emptySlots: Array.from({ length: emptySlotsCount }),
            draft: this.draft,
            labels: {
                namePlaceholder: t("ACTIONS.NAME_PLACEHOLDER"),
                descriptionPlaceholder: t("ACTIONS.DESCRIPTION_PLACEHOLDER"),
                costBase: t("ACTIONS.COST_BASE"),
                costStress: t("ACTIONS.COST_STRESS"),
                costFear: t("ACTIONS.COST_FEAR"),
                typeAttack: t("ACTIONS.TYPE_ATTACK"),
                typeDamage: t("ACTIONS.TYPE_DAMAGE"),
                typeHealing: t("ACTIONS.TYPE_HEALING"),
                typeFeature: t("ACTIONS.TYPE_FEATURE"),
                dmgWeak: t("ACTIONS.DAMAGE_WEAK"),
                dmgNormal: t("ACTIONS.DAMAGE_NORMAL"),
                dmgStrong: t("ACTIONS.DAMAGE_STRONG"),
                dmgNone: t("ACTIONS.DAMAGE_NONE"),
                cancel: t("ACTIONS.CANCEL"),
                save: t("ACTIONS.SAVE"),
                melee: t("CREATE.RANGE.melee"),
                veryClose: t("CREATE.RANGE.veryClose"),
                close: t("CREATE.RANGE.close"),
                far: t("CREATE.RANGE.far"),
                veryFar: t("CREATE.RANGE.veryFar"),
            }
        };

    }

    async _renderHTML(context) {
        if (!context) {
            return "<p>No token</p>";
        }

        const sel = (a, b) => (a === b ? "selected" : "");
        return `
      <div class="ds-actions-header">
        <div class="ds-actor-name">${foundry.utils.escapeHTML(context.actorName)}</div>
        <div class="ds-stress-badge">${context.stressLabel}</div>
      </div>

      <div class="ds-feature-list">
        ${context.features.map(f => `
          <button type="button" class="ds-feature-btn" data-action="trigger-feature" data-id="${f.id}">
            <img src="${f.img}" alt=""/>
            ${f.costBadge}
            <span class="ds-feature-meta"><big>${foundry.utils.escapeHTML(f.formula)}</big><br><small>${context.labels[f.range]}</small></span>
            <span class="ds-feature-name">${foundry.utils.escapeHTML(f.name)}</span>
            <span class="ds-feature-description">${foundry.utils.escapeHTML(f.description)}</span>
          </button>
        `).join("")}

        ${context.emptySlots.map(() => `
          <div class="ds-slot-empty">
            <span class="ds-slot-img">img</span>
            <span class="ds-slot-cell"></span>
            <span class="ds-slot-cell"></span>
            <span class="ds-slot-cell"></span>
            <span class="ds-slot-cell"></span>
          </div>
        `).join("")}
      </div>

      <div class="ds-create-feature">
        <div class="ds-cf-top">
          <button type="button" class="ds-cf-img" data-action="pick-feature-icon">
            <img src="${context.draft.img}" alt="icon"/>
          </button>
          <input type="text" name="fname" value="${foundry.utils.escapeHTML(context.draft.name)}" placeholder="${context.labels.namePlaceholder}"/>
          <input type="text" name="fdescription" value="${foundry.utils.escapeHTML(context.draft.description)}" placeholder="${context.labels.descriptionPlaceholder}"/>
        </div>
        <div class="ds-cf-row">
          <select name="cost">
            <option value="base" ${sel(context.draft.cost, "base")}>${context.labels.costBase}</option>
            <option value="stress" ${sel(context.draft.cost, "stress")}>${context.labels.costStress}</option>
            <option value="fear" ${sel(context.draft.cost, "fear")}>${context.labels.costFear}</option>
          </select>
          <select name="type">
            <option value="attack" ${sel(context.draft.type, "Attack")}>${context.labels.typeAttack}</option>
            <option value="damage" ${sel(context.draft.type, "Damage")}>${context.labels.typeDamage}</option>
            <option value="feature" ${sel(context.draft.type, "Feature")}>${context.labels.typeFeature}</option>
          </select>
          <select name="range">
            <option value="melee" ${sel(context.draft.range, "melee")}>${context.labels.melee}</option>
            <option value="veryClose" ${sel(context.draft.range, "veryClose")}>${context.labels.veryClose}</option>
            <option value="close" ${sel(context.draft.range, "close")}>${context.labels.close}</option>
            <option value="far" ${sel(context.draft.range, "far")}>${context.labels.far}</option>
            <option value="veryFar" ${sel(context.draft.range, "veryFar")}>${context.labels.veryFar}</option>
          </select>
          <select name="damage">
            <option value="weak" ${sel(context.draft.damage, "weak")}>${context.labels.dmgWeak}</option>
            <option value="normal" ${sel(context.draft.damage, "normal")}>${context.labels.dmgNormal}</option>
            <option value="strong" ${sel(context.draft.damage, "strong")}>${context.labels.dmgStrong}</option>
            <option value="none" ${sel(context.draft.damage, "none")}>${context.labels.dmgNone}</option>
          </select>
        </div>
        <div class="ds-footer-actions">
          <button type="button" class="ds-btn" data-action="reset-draft">${context.labels.cancel}</button>
          <button type="button" class="ds-btn primary" data-action="save-feature">${context.labels.save}</button>
        </div>
      </div>
    `;
    }

    _replaceHTML(result, content) {
        content.innerHTML = result;
        this._bindEvents(content);
    }

    _bindEvents(root) {
        // Прочитать name
        root.querySelector('input[name="fname"]')?.addEventListener("input", (e) => {
            this.draft.name = e.target.value;
        });

        // Прочитать description
        root.querySelector('input[name="fdescription"]')?.addEventListener("input", (e) => {
            this.draft.description = e.target.value;
        });

        // Прочитать cost, type, range, damage
        for (const field of ["cost", "type", "range", "damage"]) {
            root.querySelector(`select[name="${field}"]`)?.addEventListener("change", (e) => {
                this.draft[field] = e.target.value;
            });
        }

        root.querySelector('[data-action="pick-feature-icon"]')?.addEventListener("click", () => {
            const fp = new FilePicker({
                type: "image",
                current: game.settings.get(MODULE_ID, "ACTION_ICON_FOLDER") || `modules/${MODULE_ID}/icons/feature`,
                callback: (path) => {
                    this.draft.img = path;
                    this.render();
                }
            });
            fp.browse(game.settings.get(MODULE_ID, "ACTION_ICON_FOLDER") || `modules/${MODULE_ID}/icons/feature`);
        });

        root.querySelector('[data-action="reset-draft"]')?.addEventListener("click", () => {
            this.draft = {
                img: DEFAULT_FEATURE_ICON,
                name: "",
                description: "",
                cost: "base",
                type: "Attack",
                range: "melee",
                damage: "normal"
            };
            this.render();
        });




        // clicked SAVE
        root.querySelector('[data-action="save-feature"]')?.addEventListener("click", async () => {
            const name = this.draft.name.trim() || "Action";
            const description = this.draft.description.trim() || ""
            const actor = this.actor;
            const type = this.draft.type;
            const cost = [];
            switch (this.draft.cost) {
                case "stress":
                    cost.push({
                        "key": "stress",
                        "value": 1,
                    });
                    break;
                case "fear":
                    cost.push({
                        "key": "fear",
                        "value": 1,
                    });
                    break;
            };

            // 2. Генерируем уникальный ID для будущего действия
            const actionId = foundry.utils.randomID();

            // 3. Описываем данные предмета типа "feature"
            const actionData = {
                name: name,
                type: "feature",
                img: this.draft.img,
                system: {
                    description: description,
                    featureForm: "action", // "passive", "action"
                    actions: {
                        [actionId]: {
                            _id: actionId,
                            type: type,
                            name: name,
                            range: this.draft.range,
                            cost: cost,
                            img: this.draft.img,
                            description: description,
                        }
                    }
                }
            };

            const roll = {
                type: "attack",
            };
            const damage = {
                parts: [
                    {
                        value: {
                            custom: {
                                enabled: true,
                                formula: resolveDamageFormula(actor.system.type, actor.system.tier, this.draft.damage),
                            }
                        },
                        type: ["physical"]
                    }
                ]
            };

            if (type === "attack") {
                actionData.system.actions[actionId]["roll"] = roll;
                actionData.system.actions[actionId]["damage"] = damage;
            }
            if (type === "damage") {
                actionData.system.actions[actionId]["damage"] = damage;
            }

            // 4. Создаем предмет в инвентаре/способностях актера
            await actor.createEmbeddedDocuments("Item", [actionData]);

            this.draft.name = "";
            this.draft.description = "";
            this.render();
        });



        // clicked FEATURE. Make action
        root.querySelectorAll('[data-action="trigger-feature"]').forEach((btn) => {
            btn.addEventListener("click", async () => {
                const id = btn.dataset.id;
                const action = this._getAction(id) || this.actor.system.attack;

                // Сохраняем оригинальные части урона, чтобы вернуть их после броска
                const originalParts = foundry.utils.deepClone(action.damage?.parts ?? []);
                const originalCost = foundry.utils.deepClone(action.cost ?? []);

                if (id == MINIONS_ATTACK_ID) {
                    const actor = this.actor;
                    const tier = Number(game.settings.get(MODULE_ID, "TIER") || this.actor.system?.tier);
                    const numberOfMinions = canvas.tokens.controlled.length;
                    const newDamageFormula = `${numberOfMinions}*${TABLES.minionsDamage[tier]}`;
                    if (action.damage?.parts?.length > 0) {
                        action.damage.parts[0].value.custom.formula = newDamageFormula;
                        action.damage.parts[0].value.custom.enabled = true;
                        action.damage.parts = [action.damage.parts[0]];

                        // Добавляем цену за Страх
                        action.cost = [{ "key": "fear", "value": 1, }];
                    }
                }
                try {
                    await action.use({ shiftKey: false });
                }
                finally {
                    // Восстанавливаем исходную формулу в памяти, чтобы не сломать обычный лист актора
                    if (action.damage) {
                        action.damage.parts = originalParts;
                    };
                    action.cost = originalCost;
                };
            });
        });
    }
}

let tokenWindow = null;


function getRole(actor) {
    return actor?.flags?.[MODULE_ID]?.role ?? actor?.system?.role ?? actor?.type ?? "standard";
}

function resolveDamageFormula(role, tier, damageLevel, minionCount = 1) {
    const mapping = DAMAGE2_MAP[role]?.[damageLevel] ?? "C";


    const damage = TABLES.damage[tier]?.[mapping];

    return damage;
}

async function postActionCard({ actor, name, img, cost, range, attackBonus, formula }) {
    let attackHtml = "";
    if (typeof attackBonus === "number") {
        const sign = attackBonus >= 0 ? `+${attackBonus}` : `${attackBonus}`;
        const roll = await new Roll(`1d20${sign}`).evaluate();
        attackHtml = `<div><b>Attack:</b> ${roll.total} <code>(${roll.formula})</code></div>`;
    }

    let damageHtml = "";
    if (formula) {
        const dmgRoll = await new Roll(String(formula)).evaluate();
        damageHtml = `<div><b>Damage:</b> ${dmgRoll.total} <code>(${dmgRoll.formula})</code></div>`;
    }

    const content = `
    <div class="ds-chat-card">
      <header style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        <img src="${img}" width="32" height="32" style="object-fit:cover;border-radius:4px;"/>
        <div>
          <div style="font-weight:700;">${foundry.utils.escapeHTML(name)}</div>
          <div style="font-size:12px;opacity:0.8;">${cost.toUpperCase()}${range ? ` · ${range}` : ""}</div>
        </div>
      </header>
      ${attackHtml}
      ${damageHtml}
    </div>
  `;

    await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content
    });
}

export function getTokenWindow() {
    tokenWindow ??= new SelectedTokenWindow();
    return tokenWindow;
}

export function setHooks() {

    Hooks.on("controlToken", () => {
        if (tokenWindow?.rendered) {
            tokenWindow.render({ force: false });
        }
    });

    Hooks.on("updateToken", (tokenDoc, change) => {
        if (!tokenWindow?.rendered) return;
        if (!("name" in change)) return;

        const isSelected = canvas?.tokens?.controlled?.some((t) => t.document.id === tokenDoc.id);
        if (isSelected) {
            tokenWindow.render({ force: false });
        }

    });

    Hooks.on("canvasTearDown", () => {
        if (tokenWindow?.rendered) {
            tokenWindow.render({ force: false });
        }
    });
}

