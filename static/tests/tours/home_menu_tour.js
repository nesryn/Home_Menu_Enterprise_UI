import { registry } from "@web/core/registry";

registry.category("web_tour.tours").add("nes_web_home_menu_tour", {
    steps: () => [
        {
            content: "Landing on /odoo shows the home menu with the apps",
            trigger: ".o_nes_home_menu .o_nes_app[data-menu-xmlid='base.menu_administration']",
        },
        {
            content: "Search a menu",
            trigger: ".o_nes_home_search_input",
            run: "edit users",
        },
        {
            content: "Menus inside apps are found",
            trigger: ".o_nes_menu_result:contains(Users)",
        },
        {
            trigger: ".o_nes_home_search_input",
            run: "press Escape",
        },
        {
            content: "Escape clears the search",
            trigger: ".o_nes_home_search_input:value()",
        },
        {
            content: "Open Settings",
            trigger: ".o_nes_app[data-menu-xmlid='base.menu_administration']",
            run: "click",
        },
        {
            content: "The home menu is closed",
            trigger: "body:not(:has(.o_nes_home_menu)) .o_menu_brand:contains(Settings)",
        },
        {
            content: "The apps button opens it again",
            trigger: ".o_nes_home_toggle",
            run: "click",
        },
        {
            trigger: ".o_nes_home_menu .o_nes_app",
        },
        {
            content: "Escape closes it",
            trigger: ".o_nes_home_search_input",
            run: "press Escape",
        },
        {
            trigger: "body:not(:has(.o_nes_home_menu))",
        },
    ],
});
