"""Illustrated icons for the twelve existing editorial facts; no runtime dependency."""
import re

ICONS = [
    [
        '<path d="M12 16h40v39H12zM12 26h40M22 10v12M42 10v12"/><path d="M20 35h6m-6 9h6m8-9h9"/><circle class="dato-icon__accent" cx="42" cy="46" r="11"/><path class="dato-icon__accent" d="M42 39v7l5 3"/>',
        '<path d="M8 23 32 9l24 14H8ZM12 27h40M10 53h44M7 58h50M17 28v20m10-20v20m10-20v20m10-20v20M13 49h38"/><path class="dato-icon__accent" d="M28 18h8M32 5V2m23 13 4-3M9 15l-4-3"/>',
        '<path d="M8 17q12-5 24 2 12-7 24-2v34q-12-5-24 2-12-7-24-2V17ZM32 19v34M15 26l10 2m-10 5 10 2m-10 5 10 2m14-14 10-2m-10 9 10-2"/><path class="dato-icon__accent" d="M42 6v13l5-3 5 3V6H42Z"/>',
    ],
    [
        '<path d="M6 54h52M9 53V24q23-11 46 0v29M9 33q23-10 46 0M9 43q23-9 46 0M16 52v-6a3 3 0 0 1 6 0v6m7 0v-8a3 3 0 0 1 6 0v8m7 0v-6a3 3 0 0 1 6 0v6M16 31v-4m13 1v-5m13 5v-5m6 8v-4M13 59h38"/><path class="dato-icon__accent" d="M32 7v8m-4-4h8M14 16l-3-4m39 4 3-4"/>',
        '<path d="M9 55h46M14 55V40h36v15M16 40c0-15 8-23 16-27 8 4 16 12 16 27M32 13v27M23 20c-3 6-4 13-4 20m22-20c3 6 4 13 4 20M28 14V8h8v6M32 8V3M25 55v-8a7 7 0 0 1 14 0v8"/><path class="dato-icon__accent" d="M8 40h48M8 59h48"/>',
        '<path d="m24 8 8 3 6-3 4 8-5 5 3 7 9 6 3 8-5 4-5-8-8-2-4-7-7-3-2-8-7-1 3-6 7-3ZM33 43l8 6-5 6-11-4 8-8ZM14 34l4 4-1 11-5-1-1-9 3-5Z"/><path class="dato-icon__accent" d="M46 10a8 8 0 1 1 12 7l-6 7-6-7a8 8 0 0 1 0-7Z"/><circle class="dato-icon__accent" cx="52" cy="13" r="2"/>',
    ],
    [
        '<path d="M12 55C26 43 28 24 48 10M23 42C12 43 8 36 9 31c9-1 15 3 14 11ZM30 31c-10 1-14-6-13-11 9-1 15 3 13 11ZM31 30c2-11 9-15 15-13-1 9-6 14-15 13ZM23 43c3-10 10-13 16-10-2 8-7 12-16 10Z"/><path class="dato-icon__accent" d="M49 33c-3 5-8 11-8 16a8 8 0 0 0 16 0c0-5-5-11-8-16Z"/>',
        '<path d="M7 32h32c0 12-5 20-16 20S7 44 7 32ZM6 56h35M12 38c5-3 15-3 21 0M19 27c-7-5 6-8 0-14m9 14c-7-5 6-8 0-14"/><path class="dato-icon__accent" d="M41 54V27a9 9 0 0 1 18 0v27H41ZM45 29l7-5m-7 14 7-5m-7 14 7-5"/>',
        '<path d="M8 28h24l-2 26H10L8 28ZM9 27c-5-8 1-15 7-13 2-8 12-7 13 0 7 0 11 9 3 13M15 35v11m10-11v11M6 58h29"/><path class="dato-icon__accent" d="M43 9h12l3 16a10 10 0 0 1-20 0l5-16ZM39 23h18M48 35v19m-7 3h14"/>',
    ],
    [
        '<path d="M7 56h50M11 55V17h42v38M9 17h46M15 11h34M19 55V35a13 13 0 0 1 26 0v20M15 22h6m22 0h6M15 29h4m26 0h4M15 38h4m26 0h4M15 47h4m26 0h4"/><path class="dato-icon__accent" d="M28 16v-5h8v5M30 58h4M22 6h20"/>',
        '<circle cx="30" cy="31" r="20"/><path d="M10 31h40M30 11c-12 12-12 28 0 40 12-12 12-28 0-40ZM15 19c9 5 21 5 30 0M15 43c9-5 21-5 30 0"/><path class="dato-icon__accent" d="M47 8c12 2 16 10 9 17M49 25l7 1 2-7M13 55C1 53-3 45 4 38m7 0-7-1-2 7"/>',
        '<path d="M12 30h31v12a13 13 0 0 1-13 13h-5a13 13 0 0 1-13-13V30ZM43 33h5a7 7 0 0 1 0 14h-6M8 59h43M20 24c-6-5 5-8 0-13m10 13c-6-5 5-8 0-13"/><path class="dato-icon__accent" d="M41 16a7 7 0 0 1 13 0m-6-12V1m10 6 3-3m-22 3-3-3M58 16h4"/>',
    ],
]

def replace_fact_icons(html, page):
    icons = iter(ICONS[page])
    def replace(_):
        content = next(icons)
        return '<div class="dato-icon" aria-hidden="true"><svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + content + '</svg></div>'
    html, count = re.subn(r'<div class="dato-icon" aria-hidden="true">.*?</div>', replace, html, flags=re.S)
    if count != 3:
        raise ValueError(f'Expected three fact icons on page {page}, found {count}')
    return html
