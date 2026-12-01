import { proxy } from "@odoo/owl";
import { browser } from "@web/core/browser/browser";
import { registry } from "@web/core/registry";

/** Open/closed state of the home menu, shared by the navbar toggle and the overlay. */
export const homeMenuService = {
    dependencies: ["action"],
    start(env, { action }) {
        const path = browser.location.pathname.replace(/\/+$/, "");
        // like Odoo Enterprise, landing on /odoo (no app chosen) shows the home menu
        const state = proxy({ isOpen: path === "/odoo" || path === "/web" });
        const api = {
            state,
            get isOpen() {
                return state.isOpen;
            },
            open() {
                state.isOpen = true;
                env.bus.trigger("NES-HOME-MENU:CHANGED");
            },
            close() {
                // never leave an empty screen: keep the menu open until an action is shown
                if (!action.currentController && !document.querySelector(".o_action_manager .o_action")) {
                    return;
                }
                state.isOpen = false;
                env.bus.trigger("NES-HOME-MENU:CHANGED");
            },
            forceClose() {
                state.isOpen = false;
                env.bus.trigger("NES-HOME-MENU:CHANGED");
            },
            toggle() {
                state.isOpen ? api.close() : api.open();
            },
        };
        return api;
    },
};

registry.category("services").add("nes_home_menu", homeMenuService);
