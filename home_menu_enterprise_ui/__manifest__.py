{
    'name': 'Home Menu (app grid) | Enterprise Home Menu for Community',
    'version': '20.0.1.0.0',
    'category': 'web',
    'summary': 'Full-screen home menu with an app grid and a menu search, for Odoo Community',
    'description': """
Replaces the apps drop-down of the top bar with a full-screen home menu:
large app icons on a soft background, a search that finds apps and every
menu inside them, and keyboard navigation (type to search, arrows, Enter, Esc).
""",
    'author': 'Nesrine Essaies',
    'license': 'LGPL-3',
    'depends': ['web'],
    'assets': {
        'web.assets_backend': [
            'home_menu_enterprise_ui/static/src/**/*',
        ],
        'web.assets_tests': [
            'home_menu_enterprise_ui/static/tests/tours/**/*',
        ],
    },
    'images': [
        'static/description/thumbnail.jpg',
    ],
    'installable': True,
    'auto_install': False,
}
