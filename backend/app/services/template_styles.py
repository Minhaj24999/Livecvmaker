"""Style metadata registry for all 54 CV templates used by backend exporters."""
from typing import Dict, TypedDict


class TemplateExportStyle(TypedDict):
    font_group: str      # "sans" | "serif" | "mono"
    header_style: str    # "standard" | "centered" | "banner_solid" | "banner_dark" | "left_bar" | "boxed"
    layout: str          # "single" | "sidebar_left" | "sidebar_right" | "split"
    heading_style: str   # "underline" | "double_rule" | "shaded" | "mono" | "minimal" | "badge"
    sidebar_dark: bool   # True for solid accent-colored sidebar, False for tinted/minimal sidebar


DEFAULT_STYLE: TemplateExportStyle = {
    "font_group": "sans",
    "header_style": "standard",
    "layout": "single",
    "heading_style": "underline",
    "sidebar_dark": False,
}

TEMPLATE_STYLES: Dict[str, TemplateExportStyle] = {
    # 1. Modern & Corporate
    "modern": {"font_group": "sans", "header_style": "standard", "layout": "single", "heading_style": "underline", "sidebar_dark": False},
    "corporate-edge": {"font_group": "sans", "header_style": "left_bar", "layout": "sidebar_left", "heading_style": "shaded", "sidebar_dark": False},
    "metropolitan": {"font_group": "sans", "header_style": "banner_dark", "layout": "split", "heading_style": "underline", "sidebar_dark": False},
    "horizon-clean": {"font_group": "sans", "header_style": "standard", "layout": "single", "heading_style": "shaded", "sidebar_dark": False},
    "vanguard-corp": {"font_group": "sans", "header_style": "boxed", "layout": "sidebar_right", "heading_style": "underline", "sidebar_dark": False},
    "apex-business": {"font_group": "sans", "header_style": "banner_solid", "layout": "single", "heading_style": "underline", "sidebar_dark": False},

    # 2. Executive & Leadership
    "classic": {"font_group": "serif", "header_style": "centered", "layout": "single", "heading_style": "double_rule", "sidebar_dark": False},
    "boardroom-monogram": {"font_group": "serif", "header_style": "centered", "layout": "single", "heading_style": "double_rule", "sidebar_dark": False},
    "director-prestige": {"font_group": "serif", "header_style": "left_bar", "layout": "sidebar_left", "heading_style": "underline", "sidebar_dark": True},
    "chancellor-serif": {"font_group": "serif", "header_style": "standard", "layout": "split", "heading_style": "minimal", "sidebar_dark": False},
    "summit-vp": {"font_group": "serif", "header_style": "banner_dark", "layout": "single", "heading_style": "shaded", "sidebar_dark": False},
    "regent-partner": {"font_group": "serif", "header_style": "standard", "layout": "sidebar_right", "heading_style": "underline", "sidebar_dark": True},

    # 3. Minimalist & Clean
    "minimal": {"font_group": "sans", "header_style": "standard", "layout": "single", "heading_style": "minimal", "sidebar_dark": False},
    "nordic-air": {"font_group": "sans", "header_style": "standard", "layout": "split", "heading_style": "minimal", "sidebar_dark": False},
    "swiss-grid": {"font_group": "sans", "header_style": "standard", "layout": "split", "heading_style": "badge", "sidebar_dark": False},
    "zen-whitespace": {"font_group": "sans", "header_style": "centered", "layout": "single", "heading_style": "minimal", "sidebar_dark": False},
    "mono-line": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_left", "heading_style": "minimal", "sidebar_dark": False},
    "pure-slate": {"font_group": "sans", "header_style": "boxed", "layout": "single", "heading_style": "minimal", "sidebar_dark": False},

    # 4. Two-Column & Sidebar
    "two-column": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_left", "heading_style": "underline", "sidebar_dark": False},
    "obsidian-rail": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_left", "heading_style": "shaded", "sidebar_dark": True},
    "right-anchor": {"font_group": "sans", "header_style": "left_bar", "layout": "sidebar_right", "heading_style": "underline", "sidebar_dark": False},
    "dual-balance": {"font_group": "sans", "header_style": "standard", "layout": "split", "heading_style": "shaded", "sidebar_dark": False},
    "cascade-sidebar": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_left", "heading_style": "badge", "sidebar_dark": True},
    "mirror-column": {"font_group": "sans", "header_style": "boxed", "layout": "sidebar_right", "heading_style": "underline", "sidebar_dark": True},

    # 5. Tech & Engineering
    "tech": {"font_group": "mono", "header_style": "standard", "layout": "single", "heading_style": "mono", "sidebar_dark": False},
    "silicon-stack": {"font_group": "mono", "header_style": "left_bar", "layout": "sidebar_left", "heading_style": "mono", "sidebar_dark": False},
    "devops-matrix": {"font_group": "mono", "header_style": "banner_dark", "layout": "split", "heading_style": "mono", "sidebar_dark": False},
    "cloud-architect": {"font_group": "sans", "header_style": "boxed", "layout": "split", "heading_style": "shaded", "sidebar_dark": False},
    "fullstack-grid": {"font_group": "mono", "header_style": "standard", "layout": "sidebar_right", "heading_style": "mono", "sidebar_dark": False},
    "quantum-data": {"font_group": "mono", "header_style": "banner_solid", "layout": "single", "heading_style": "underline", "sidebar_dark": False},

    # 6. Creative & Design
    "creative": {"font_group": "sans", "header_style": "banner_solid", "layout": "single", "heading_style": "underline", "sidebar_dark": False},
    "studio-atelier": {"font_group": "sans", "header_style": "banner_solid", "layout": "split", "heading_style": "badge", "sidebar_dark": False},
    "prism-portfolio": {"font_group": "sans", "header_style": "centered", "layout": "sidebar_left", "heading_style": "underline", "sidebar_dark": True},
    "aurora-gradient": {"font_group": "sans", "header_style": "banner_solid", "layout": "single", "heading_style": "shaded", "sidebar_dark": False},
    "canvas-ux": {"font_group": "sans", "header_style": "standard", "layout": "split", "heading_style": "badge", "sidebar_dark": False},
    "mosaic-brand": {"font_group": "sans", "header_style": "banner_solid", "layout": "sidebar_right", "heading_style": "shaded", "sidebar_dark": True},

    # 7. Bold & Editorial
    "vogue-editorial": {"font_group": "serif", "header_style": "standard", "layout": "single", "heading_style": "double_rule", "sidebar_dark": False},
    "broadsheet-press": {"font_group": "serif", "header_style": "centered", "layout": "split", "heading_style": "double_rule", "sidebar_dark": False},
    "headline-impact": {"font_group": "sans", "header_style": "banner_dark", "layout": "single", "heading_style": "badge", "sidebar_dark": False},
    "monolith-bold": {"font_group": "sans", "header_style": "left_bar", "layout": "sidebar_left", "heading_style": "badge", "sidebar_dark": False},
    "magazine-feature": {"font_group": "serif", "header_style": "banner_solid", "layout": "split", "heading_style": "underline", "sidebar_dark": False},
    "poster-modern": {"font_group": "sans", "header_style": "banner_solid", "layout": "split", "heading_style": "underline", "sidebar_dark": False},

    # 8. Academic & Healthcare
    "oxford-academic": {"font_group": "serif", "header_style": "centered", "layout": "single", "heading_style": "underline", "sidebar_dark": False},
    "harvard-scholar": {"font_group": "serif", "header_style": "standard", "layout": "single", "heading_style": "double_rule", "sidebar_dark": False},
    "clinical-care": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_left", "heading_style": "shaded", "sidebar_dark": False},
    "lex-counsel": {"font_group": "serif", "header_style": "centered", "layout": "split", "heading_style": "double_rule", "sidebar_dark": False},
    "research-fellow": {"font_group": "serif", "header_style": "standard", "layout": "sidebar_left", "heading_style": "underline", "sidebar_dark": False},
    "educator-grace": {"font_group": "sans", "header_style": "boxed", "layout": "single", "heading_style": "shaded", "sidebar_dark": False},

    # 9. Compact & Entry-Level
    "startup-spark": {"font_group": "sans", "header_style": "banner_solid", "layout": "split", "heading_style": "underline", "sidebar_dark": False},
    "campus-fresh": {"font_group": "sans", "header_style": "standard", "layout": "single", "heading_style": "shaded", "sidebar_dark": False},
    "launchpad-one": {"font_group": "sans", "header_style": "standard", "layout": "sidebar_right", "heading_style": "shaded", "sidebar_dark": False},
    "velocity-dense": {"font_group": "sans", "header_style": "left_bar", "layout": "single", "heading_style": "badge", "sidebar_dark": False},
    "catalyst-intern": {"font_group": "sans", "header_style": "centered", "layout": "sidebar_left", "heading_style": "underline", "sidebar_dark": False},
    "sprint-agile": {"font_group": "sans", "header_style": "banner_solid", "layout": "split", "heading_style": "badge", "sidebar_dark": False},
}


def get_template_style(template_id: str) -> TemplateExportStyle:
    """Return export style metadata for any template_id, falling back safely."""
    if not template_id:
        return DEFAULT_STYLE
    return TEMPLATE_STYLES.get(template_id.strip().lower(), DEFAULT_STYLE)
