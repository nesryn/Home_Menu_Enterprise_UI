from odoo.tests import HttpCase, tagged


@tagged('post_install', '-at_install')
class TestHomeMenu(HttpCase):

    def test_home_menu_tour(self):
        self.start_tour('/odoo', 'nes_web_home_menu_tour', login='admin')
