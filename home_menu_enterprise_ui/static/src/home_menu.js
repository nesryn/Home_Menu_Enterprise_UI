import { Component, onMounted, onPatched, proxy, signal, useListener } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { fuzzyLookup } from "@web/core/utils/search";

/** Every menu that opens something, with its path ("Sales / Orders / Quotations"). */
export function flattenMenus(menuService) {
    const result = [];
    const visit = (menu, path, app) => {
        const label = path ? `${path} / ${menu.name}` : menu.name;
        if (menu.actionID && path) {
            result.push({ id: menu.id, label, menu, app });
        }
        for (const child of menu.childrenTree || []) {
            visit(child, label, app);
        }
    };
    for (const app of menuService.getApps()) {
        visit(menuService.getMenuAsTree(app.id), "", app);
    }
    return result;
}

export function appIcon(app) {
    if (app.webIconData) {
        return { image: app.webIconData };
    }
    const [icon, color, background] = (app.webIcon || "").split(",");
    return {
        icon: icon && !icon.includes("/") ? icon.replace(/^fa[ -]/, "") : "apps",
        color: color || "#ffffff",
        background: background || "#714B67",
    };
}

export class HomeMenu extends Component {
    static template = "nes_web_home_menu.HomeMenu";
    searchRef = signal.ref();
    gridRef = signal.ref();

    setup() {
        this.homeMenu = useService("nes_home_menu");
        this.menuService = useService("menu");
        this.state = proxy({ query: "", focus: 0 });
        this.wasOpen = false;
        useListener(window, "keydown", (ev) => this.onWindowKeydown(ev));
        const focusSearch = () => {
            if (this.homeMenu.isOpen && !this.wasOpen) {
                this.state.query = "";
                this.state.focus = 0;
                this.searchRef()?.focus();
            }
            this.wasOpen = this.homeMenu.isOpen;
        };
        onMounted(focusSearch);
        onPatched(focusSearch);
    }

    get apps() {
        return this.menuService.getApps().map((app) => ({ ...app, iconInfo: appIcon(app) }));
    }

    get filteredApps() {
        const query = this.state.query.trim();
        return query ? fuzzyLookup(query, this.apps, (app) => app.name) : this.apps;
    }

    get filteredMenus() {
        const query = this.state.query.trim();
        if (!query) {
            return [];
        }
        return fuzzyLookup(query, flattenMenus(this.menuService), (m) => m.label).slice(0, 20);
    }

    /** Apps then menus, in display order, for keyboard navigation. */
    get entries() {
        return [
            ...this.filteredApps.map((app) => ({ type: "app", key: `a${app.id}`, menu: app })),
            ...this.filteredMenus.map((m) => ({ type: "menu", key: `m${m.id}`, menu: m.menu })),
        ];
    }

    get placeholder() {
        return _t("Search apps and menus…");
    }

    columns() {
        const grid = this.gridRef();
        if (!grid) {
            return 1;
        }
        const tiles = grid.querySelectorAll(".o_nes_app");
        if (tiles.length < 2) {
            return 1;
        }
        const top = tiles[0].offsetTop;
        let count = 0;
        for (const tile of tiles) {
            if (tile.offsetTop !== top) {
                break;
            }
            count++;
        }
        return Math.max(count, 1);
    }

    async openMenu(menu) {
        await this.menuService.selectMenu(menu);
        this.homeMenu.forceClose();
    }

    onInput(ev) {
        this.state.query = ev.target.value;
        this.state.focus = 0;
    }

    move(delta) {
        const count = this.entries.length;
        if (!count) {
            return;
        }
        this.state.focus = Math.min(Math.max(this.state.focus + delta, 0), count - 1);
    }

    onWindowKeydown(ev) {
        if (!this.homeMenu.isOpen || ev.defaultPrevented) {
            return;
        }
        if (document.querySelector(".modal, .o-dropdown--menu")) {
            return;
        }
        const onApp = this.entries[this.state.focus]?.type === "app";
        switch (ev.key) {
            case "Escape":
                if (this.state.query) {
                    this.state.query = "";
                    this.state.focus = 0;
                } else {
                    this.homeMenu.close();
                }
                break;
            case "Enter": {
                const entry = this.entries[this.state.focus];
                if (entry) {
                    this.openMenu(entry.menu);
                }
                break;
            }
            case "ArrowRight":
                if (!onApp) {
                    return;
                }
                this.move(1);
                break;
            case "ArrowLeft":
                if (!onApp) {
                    return;
                }
                this.move(-1);
                break;
            case "ArrowDown":
                this.move(onApp && this.state.focus + this.columns() < this.filteredApps.length ? this.columns() : 1);
                break;
            case "ArrowUp":
                this.move(onApp ? -this.columns() : -1);
                break;
            default:
                // typing anywhere goes to the search box
                if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
                    const input = this.searchRef();
                    if (input && document.activeElement !== input) {
                        input.focus();
                    }
                }
                return;
        }
        ev.preventDefault();
    }
}

registry.category("main_components").add("NesHomeMenu", { Component: HomeMenu });
