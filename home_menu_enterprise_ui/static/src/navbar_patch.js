import { useListener } from "@odoo/owl";
import { patch } from "@web/core/utils/patch";
import { useService } from "@web/core/utils/hooks";
import { render } from "@web/owl2/utils";
import { NavBar } from "@web/webclient/navbar/navbar";

patch(NavBar.prototype, {
    setup() {
        super.setup();
        this.nesHomeMenu = useService("nes_home_menu");
        useListener(this.env.bus, "NES-HOME-MENU:CHANGED", () => render(this));
    },
});
