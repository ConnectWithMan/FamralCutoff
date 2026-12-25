#!/usr/bin/env python3
"""
Build script for Famral Cutoff:
- Normalizes JoSAA (2023-2026) and CSAB (2024-2026) JSON datasets
- Generates /assets/data/institutes.json
- Generates /institutes/index.html and /institutes/<slug>.html with pre-rendered
  branch-wise cutoffs and historical comparisons
- Regenerates the 7 cutoff year pages with pre-rendered SEO table rows,
  round comparison controls, CSV/Excel/JSON downloads, and transparency info
- Updates sitemap.xml
"""

import html
import json
import os
import re
from collections import defaultdict

BASE_URL = "https://cutoff.famral.com"
LAST_UPDATED = "2026-11-25"

TYPE_LABELS = {
    "IIT": "IIT",
    "NIT": "NIT",
    "3IT": "IIIT",
    "CFI": "Other GFTI",
}

QUOTA_LABELS = {
    "AI": "All India",
    "HS": "Home State",
    "OS": "Other State",
    "GO": "Goa",
    "JK": "Jammu and Kashmir",
    "LA": "Ladakh",
    "DC": "DASA-CIWG",
    "AD": "DASA-Non CIWG",
}

DATASETS = [
    ("josaa", 2026, "josaa/2026.json", "josaa/2026.html", [1, 5], True),
    ("josaa", 2025, "josaa/2025.json", "josaa/2025.html", [1, 6], False),
    ("josaa", 2024, "josaa/2024.json", "josaa/2024.html", [1, 5], False),
    ("josaa", 2023, "josaa/2023.json", "josaa/2023.html", [1, 6], False),
    ("josaa", 2022, "josaa/2022.json", "josaa/2022.html", [1, 6], True),
    ("csab", 2026, "csab/2026.json", "csab/2026.html", [1, 2], False),
    ("csab", 2025, "csab/2025.json", "csab/2025.html", [1, 2, 3], False),
    ("csab", 2024, "csab/2024.json", "csab/2024.html", [1, 2], False),
    ("csab", 2023, "csab/2023.json", "csab/2023.html", [1, 2], False),
    ("csab", 2022, "csab/2022.json", "csab/2022.html", [1, 2], False),
    ("wbjee", 2026, "wbjee/2026.json", "wbjee/2026.html", [1, 2], False),
    ("wbjee", 2025, "wbjee/2025.json", "wbjee/2025.html", [1, 2, 3], False),
    ("wbjee", 2024, "wbjee/2024.json", "wbjee/2024.html", [1, 2, 3], False),
    ("wbjee", 2023, "wbjee/2023.json", "wbjee/2023.html", [1, 2, 3], False),
    ("wbjee", 2022, "wbjee/2022.json", "wbjee/2022.html", [1, 2], False),
    ("acpc", 2026, "acpc/2026.json", "acpc/2026.html", [1, 2, 3], False),
    ("bitsat", 2026, "bitsat/2026.json", "bitsat/2026.html", [], False),
    ("bitsat", 2025, "bitsat/2025.json", "bitsat/2025.html", [], False),
    ("bitsat", 2024, "bitsat/2024.json", "bitsat/2024.html", [], False),
    ("bitsat", 2023, "bitsat/2023.json", "bitsat/2023.html", [], False),
    ("bitsat", 2022, "bitsat/2022.json", "bitsat/2022.html", [], False),
    ("ras-pre", 2026, "ras/pre/2026.json", "ras/pre/2026.html", [], False),
    ("ras-pre", 2024, "ras/pre/2024.json", "ras/pre/2024.html", [], False),
    ("ras-pre", 2023, "ras/pre/2023.json", "ras/pre/2023.html", [], False),
    ("ras-pre", 2021, "ras/pre/2021.json", "ras/pre/2021.html", [], False),
    ("ras-pre", 2018, "ras/pre/2018.json", "ras/pre/2018.html", [], False),
    ("ras-mains", 2024, "ras/mains/2024.json", "ras/mains/2024.html", [], False),
    ("ras-mains", 2023, "ras/mains/2023.json", "ras/mains/2023.html", [], False),
    ("ras-mains", 2021, "ras/mains/2021.json", "ras/mains/2021.html", [], False),
    ("ras-mains", 2018, "ras/mains/2018.json", "ras/mains/2018.html", [], False),
    ("upsc-cse", 2025, "upsc/cse/2025.json", "upsc/cse/2025.html", [], False),
    ("upsc-cse", 2024, "upsc/cse/2024.json", "upsc/cse/2024.html", [], False),
    ("upsc-cse", 2023, "upsc/cse/2023.json", "upsc/cse/2023.html", [], False),
    ("upsc-cse", 2022, "upsc/cse/2022.json", "upsc/cse/2022.html", [], False),
    ("upsc-cse", 2021, "upsc/cse/2021.json", "upsc/cse/2021.html", [], False),
    ("upsc-cse", 2020, "upsc/cse/2020.json", "upsc/cse/2020.html", [], False),
    ("upsc-cse", 2019, "upsc/cse/2019.json", "upsc/cse/2019.html", [], False),
    ("upsc-cse", 2018, "upsc/cse/2018.json", "upsc/cse/2018.html", [], False),
    ("upsc-cse", 2017, "upsc/cse/2017.json", "upsc/cse/2017.html", [], False),
    ("upsc-cse", 2016, "upsc/cse/2016.json", "upsc/cse/2016.html", [], False),
    ("upsc-cse", 2015, "upsc/cse/2015.json", "upsc/cse/2015.html", [], False),
    ("upsc-cse", 2014, "upsc/cse/2014.json", "upsc/cse/2014.html", [], False),
    ("upsc-cse", 2013, "upsc/cse/2013.json", "upsc/cse/2013.html", [], False),
    ("upsc-cse", 2012, "upsc/cse/2012.json", "upsc/cse/2012.html", [], False),
    ("upsc-cse", 2011, "upsc/cse/2011.json", "upsc/cse/2011.html", [], False),
    ("upsc-cse", 2010, "upsc/cse/2010.json", "upsc/cse/2010.html", [], False),
    ("upsc-cse", 2009, "upsc/cse/2009.json", "upsc/cse/2009.html", [], False),
    ("upsc-cse", 2008, "upsc/cse/2008.json", "upsc/cse/2008.html", [], False),
    ("upsc-cse", 2007, "upsc/cse/2007.json", "upsc/cse/2007.html", [], False),
    ("upsc-cse", 2006, "upsc/cse/2006.json", "upsc/cse/2006.html", [], False),
    ("upsc-cse", 2005, "upsc/cse/2005.json", "upsc/cse/2005.html", [], False),
]

URL_PREFIX = {
    "ras-pre": "ras/pre",
    "ras-mains": "ras/mains",
    "upsc-cse": "upsc/cse",
}

COUNSELLING_META = {
    "josaa": {
        "name": "JoSAA Counselling",
        "short": "JoSAA",
        "official_name": "Joint Seat Allocation Authority (JoSAA)",
        "official_url": "https://josaa.nic.in/",
        "methodology": (
            "JoSAA uses JEE (Advanced) ranks for IITs (and IISc Bangalore) and JEE (Main) ranks for NITs, IIITs, and other GFTIs. "
            "OPEN seats use Common Rank List (CRL) ranks, while reserved categories (EWS, OBC-NCL, SC, ST, and PwD) use category ranks."
        ),
    },
    "csab": {
        "name": "CSAB Special Counselling",
        "short": "CSAB",
        "official_name": "Central Seat Allocation Board (CSAB)",
        "official_url": "https://csab.nic.in/",
        "methodology": (
            "CSAB Special rounds use All India CRL (Common Rank List) ranks of JEE (Main) for all categories across NITs, IIITs, and other GFTIs. "
            "IITs do not participate in CSAB Special counselling."
        ),
    },
    "wbjee": {
        "name": "WBJEE Counselling",
        "short": "WBJEE",
        "official_name": "West Bengal Joint Entrance Examinations Board (WBJEEB)",
        "official_url": "https://wbjeeb.nic.in/",
        "methodology": (
            "WBJEEB conducts centralized counselling for B.E./B.Tech, B.Pharm, and B.Arch seats across West Bengal universities and colleges. "
            "WBJEE Seats use WBJEE General Merit Rank (GMR) or Pharmacy Merit Rank (PMR), while JEE(Main) Seats use JEE (Main) CRL ranks."
        ),
    },
    "acpc": {
        "name": "ACPC Counselling",
        "short": "ACPC",
        "official_name": "Admission Committee for Professional Courses (ACPC), Gujarat",
        "official_url": "https://acpc.gujarat.gov.in/",
        "methodology": (
            "ACPC Gujarat conducts centralized counselling for B.E./B.Tech admissions across government, grant-in-aid (GIA), and self-financed (SFI) "
            "engineering institutes in Gujarat based on ACPC merit ranks (GUJCET + Board / JEE Main). Cutoff ranks are published category-wise "
            "(TFWS, OPEN, EWS, SEBC, SC, ST) for each round."
        ),
    },
    "bitsat": {
        "name": "BITSAT Cutoffs",
        "short": "BITSAT",
        "official_name": "Birla Institute of Technology & Science (BITS Pilani)",
        "official_url": "https://admissions.bits-pilani.ac.in/FD/BITSAT_cutOffs.html",
        "methodology": (
            "BITSAT admissions are based on BITSAT scores (out of 390 marks) across Pilani, K.K. Birla Goa, and Hyderabad campuses. "
            "Higher score indicates higher merit. If there are more candidates at a particular cut-off score than seats available, "
            "BITS Pilani applies the bracketing rule using PCM (Physics, Chemistry, Mathematics) scores."
        ),
    },
    "ras-pre": {
        "name": "RAS Pre Cutoffs",
        "short": "RAS Pre",
        "official_name": "Rajasthan Public Service Commission (RPSC), Ajmer",
        "official_url": "https://rpsc.rajasthan.gov.in/",
        "methodology": (
            "RPSC conducts the Rajasthan State and Subordinate Services Combined Competitive Preliminary Examination (RAS Pre) "
            "out of 200 marks with 1/3 negative marking. Cut-off marks are published category-wise across General & Women "
            "(GEN / GEN. WE), Widow (WD), Divorcee (DV), Ex-Serviceman (Ex. Ser.), and Horizontal Reservation categories."
        ),
    },
    "ras-mains": {
        "name": "RAS Mains Cutoffs",
        "short": "RAS Mains",
        "official_name": "Rajasthan Public Service Commission (RPSC), Ajmer",
        "official_url": "https://rpsc.rajasthan.gov.in/",
        "methodology": (
            "RPSC conducts the Rajasthan State and Subordinate Services Combined Competitive (Mains) Examination out of 800 marks "
            "(4 papers of 200 marks each). Cut-off marks for Personality & Viva-Voce Test qualification are published category-wise across "
            "General & Women (GEN / GEN. WE), Widow (WD), Divorcee (DV), Ex-Serviceman (Ex. Ser.), and Horizontal Reservation categories."
        ),
    },
    "upsc-cse": {
        "name": "UPSC CSE Cutoffs",
        "short": "UPSC CSE",
        "official_name": "Union Public Service Commission (UPSC)",
        "official_url": "https://upsc.gov.in/",
        "methodology": (
            "The UPSC Civil Services Examination (CSE) has three stages: Preliminary (Prelims), Mains (Written), and Final (Mains + Interview/Personality Test). "
            "Maximum marks changed over time: 2005–2010 (Prelims 450, Mains 2000, Final 2300), 2011–2012 (Prelims 400 including Paper II Aptitude, Mains 2000, Final 2300), "
            "2013–2014 (Prelims 400, Mains 1750, Final 2025), and 2015–2025 (Prelims 200 from GS Paper I only, Mains 1750, Final 2025)."
        ),
    },
}

UPSC_STAGES = [("prelims", "Prelims"), ("mains", "Mains"), ("final", "Final")]
UPSC_UPDATED = "2026-12-26"


def flatten_upsc_rows(ds: dict) -> list[dict]:
    out = []
    for skey, slabel in UPSC_STAGES:
        block = ds.get(skey)
        if not block or not isinstance(block.get("cutoff"), dict):
            continue
        mx = block.get("max")
        for cat, val in block["cutoff"].items():
            is_num = isinstance(val, (int, float)) and not isinstance(val, bool)
            pct = (val / mx * 100) if (is_num and mx) else None
            out.append({
                "stage_key": skey,
                "stage": slabel,
                "category": cat,
                "marks": val,
                "is_num": is_num,
                "max": mx,
                "pct": pct,
                "note": block.get("note", ""),
            })
    return out


def fmt_upsc_marks(v) -> str:
    if v is None:
        return "—"
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        if float(v).is_integer():
            return f"{int(v):,}"
        return f"{v:.2f}"
    return str(v)

FAVICON = (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E"
    "%3Crect width='32' height='32' rx='6' fill='%230f6cbd'/%3E"
    "%3Ctext x='16' y='23' font-family='Segoe UI,Arial' font-size='20' font-weight='700' "
    "text-anchor='middle' fill='white'%3EF%3C/text%3E%3C/svg%3E"
)


def slugify(name: str) -> str:
    s = name.lower().replace("&", " and ")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def esc(s) -> str:
    return html.escape(str(s), quote=True)


def fmt_num(v) -> str:
    if v is None or v < 0:
        return "—"
    if isinstance(v, float) and not v.is_integer():
        return f"{v:,.1f}"
    return f"{int(v):,}"


def gen_label(g: str) -> str:
    return "Gender-neutral" if g == "Gender-Neutral" else g


def load_normalized(path: str, rounds: list[int], has_prep: bool):
    with open(path, "r", encoding="utf-8") as f:
        raw = json.load(f)

    if "seats" in raw:
        inst, prog, quota, cat, gen = [], [], [], [], []
        im, pm, qm, cm, gm = {}, {}, {}, {}, {}
        rows = []
        for s in raw["seats"]:
            ik = (s["institute"], s.get("type", "CFI"))
            if ik not in im:
                im[ik] = len(inst)
                inst.append(list(ik))
            pk = (s["program"], "")
            if pk not in pm:
                pm[pk] = len(prog)
                prog.append(list(pk))
            q = s["quota"]
            if q not in qm:
                qm[q] = len(quota)
                quota.append(q)
            c = s["category"]
            if c not in cm:
                cm[c] = len(cat)
                cat.append(c)
            g = s["gender"]
            if g not in gm:
                gm[g] = len(gen)
                gen.append(g)
            r1 = s.get("round1") or {}
            rf = s.get(f"round{rounds[-1]}") or {}
            rows.append([
                im[ik], pm[pk], qm[q], cm[c], gm[g],
                r1.get("opening") if r1.get("opening") is not None else -1,
                r1.get("closing") if r1.get("closing") is not None else -1,
                rf.get("opening") if rf.get("opening") is not None else -1,
                rf.get("closing") if rf.get("closing") is not None else -1,
            ])
        return {"inst": inst, "prog": prog, "quota": quota, "cat": cat, "gen": gen, "rows": rows, "rounds": rounds, "has_prep": False}

    if isinstance(raw.get("rounds"), list) and raw["rounds"] and isinstance(raw["rounds"][0], dict):
        raw["rounds_meta"] = raw["rounds"]
    if all(k in raw for k in ("prelims", "mains", "final")):
        raw["rows"] = flatten_upsc_rows(raw)
    raw["rounds"] = rounds
    raw["has_prep"] = has_prep
    return raw


def render_preview_rows(ds: dict, limit: int = 25) -> str:
    if all(k in ds for k in ("prelims", "mains", "final")):
        rows = ds.get("rows", [])
        out = []
        for r in rows[:limit]:
            m_str = fmt_upsc_marks(r["marks"])
            pct_html = '<span class="dash">—</span>' if r["pct"] is None else f"{r['pct']:.2f}%"
            pill_cls = f'stage-pill {r["stage_key"]}' if r["stage_key"] in ("mains", "final") else "stage-pill"
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="{pill_cls}">{esc(r["stage"])}</span></td>'
                f'<td class="prog"><span class="name">{esc(r["category"])}</span></td>'
                f'<td class="num sep" data-label="Cutoff Marks">{esc(m_str)}</td>'
                f'<td class="num" data-label="Max Marks">{fmt_num(r["max"])}</td>'
                f'<td class="num" data-label="% of Max">{pct_html}</td>'
                f'</tr>'
            )
        return "\n        ".join(out)

    if "groups" in ds and "exam" in ds:
        groups, rows = ds["groups"], ds["rows"]
        max_marks = fmt_num(ds.get("max_marks", 200))
        out = []
        for r in rows[:limit]:
            gname = groups[r["group"]] if 0 <= r["group"] < len(groups) else ""
            m = r.get("marks")
            if m is None:
                score_html = f'<span class="dash">{esc(r.get("note", "—"))}</span>'
            else:
                score_html = f"{m:.2f}"
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="name">{esc(gname)}</span></td>'
                f'<td class="prog"><span class="name">{esc(r.get("category", ""))}</span></td>'
                f'<td class="nowrap" data-label="Sub-Category">{esc(r.get("sub_category", ""))}</td>'
                f'<td class="num sep" data-label="Cutoff Marks">{score_html}</td>'
                f'<td class="num" data-label="Max Marks">{max_marks}</td>'
                f'</tr>'
            )
        return "\n        ".join(out)


    if "campus" in ds and "prog" in ds:
        campus, prog, rows = ds["campus"], ds["prog"], ds["rows"]
        max_marks = fmt_num(ds.get("max_marks", 390))
        out = []
        for r in rows[:limit]:
            cname = f"BITS {campus[r[0]]}"
            pname = prog[r[1]]
            score_html = '<span class="dash">—</span>' if (r[2] is None or r[2] < 0) else fmt_num(r[2])
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="name">{esc(cname)}</span></td>'
                f'<td class="prog"><span class="name">{esc(pname)}</span></td>'
                f'<td class="num sep" data-label="Cutoff Score">{score_html}</td>'
                f'<td class="num" data-label="Max Marks">{max_marks}</td>'
                f'</tr>'
            )
        return "\n        ".join(out)


    if "rounds_meta" in ds:
        inst, prog, cat, rows = ds["inst"], ds["prog"], ds["cat"], ds["rows"]
        n_cat = len(cat)
        out = []
        for r in rows[:limit]:
            icode, iname = inst[r[0]][0], inst[r[0]][1]
            pname = prog[r[1]]
            cells = []
            for ci in range(n_cat):
                idx = 2 + ci
                v = r[idx] if idx < len(r) else -1
                sep = " sep" if ci == 0 else ""
                val_html = '<span class="dash">—</span>' if (v is None or v < 0) else fmt_num(v)
                cells.append(f'<td class="num{sep}" data-label="{esc(cat[ci])}">{val_html}</td>')
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="name">{esc(iname)}</span><span class="sub">Code: {esc(icode)}</span></td>'
                f'<td class="prog"><span class="name">{esc(pname)}</span></td>'
                f'{"".join(cells)}'
                f'</tr>'
            )
        return "\n        ".join(out)


    is_wbjee = "stream" in ds and "seat" in ds
    inst, prog, quota, cat, rows = ds["inst"], ds["prog"], ds["quota"], ds["cat"], ds["rows"]
    n_rounds = len(ds["rounds"])
    rank_offset = 6 if is_wbjee else 5
    out = []
    for r in rows[:limit]:
        r1_lbl = f"R{ds['rounds'][0]}"
        rf_lbl = f"R{ds['rounds'][-1]}"
        o1, c1 = r[rank_offset], r[rank_offset + 1]
        o_last, c_last = r[rank_offset + (n_rounds - 1) * 2], r[rank_offset + 1 + (n_rounds - 1) * 2]
        shift_html = '<span class="dash">—</span>'
        if o1 >= 0 and c1 >= 0 and c_last >= 0:
            sh = c_last - c1
            if sh > 0:
                shift_html = f'<span class="pos">+{fmt_num(sh)}</span>'
            elif sh < 0:
                shift_html = f'<span class="neg">−{fmt_num(-sh)}</span>'
            else:
                shift_html = "0"

        if is_wbjee:
            iname = inst[r[0]]
            pname = prog[r[1]]
            sname = ds["stream"][r[2]]
            seat_name = ds["seat"][r[3]] if (0 <= r[3] < len(ds["seat"])) else "—"
            q = quota[r[4]]
            c = cat[r[5]]
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="name">{esc(iname)}</span></td>'
                f'<td class="prog"><span class="name">{esc(pname)}</span><span class="sub">{esc(sname)}</span></td>'
                f'<td class="nowrap" data-label="Seat">{esc(seat_name)}</td>'
                f'<td class="nowrap" data-label="Quota">{esc(q)}</td>'
                f'<td class="nowrap" data-label="Category">{esc(c)}</td>'
                f'<td class="num sep" data-label="{r1_lbl} Opening">{fmt_num(o1)}</td>'
                f'<td class="num" data-label="{r1_lbl} Closing">{fmt_num(c1)}</td>'
                f'<td class="num sep" data-label="{rf_lbl} Opening">{fmt_num(o_last)}</td>'
                f'<td class="num" data-label="{rf_lbl} Closing">{fmt_num(c_last)}</td>'
                f'<td class="num sep" data-label="Closing Shift">{shift_html}</td>'
                f'</tr>'
            )
        else:
            gen = ds["gen"]
            iname, itype = inst[r[0]][0], inst[r[0]][1]
            pname, pdeg = prog[r[1]][0], prog[r[1]][1]
            q = quota[r[2]]
            c = cat[r[3]]
            g = gen_label(gen[r[4]])
            deg_html = f'<span class="sub">{esc(pdeg)}</span>' if pdeg else ""
            out.append(
                f'<tr>'
                f'<td class="inst"><span class="name">{esc(iname)}</span><span class="sub">{esc(TYPE_LABELS.get(itype, itype))}</span></td>'
                f'<td class="prog"><span class="name">{esc(pname)}</span>{deg_html}</td>'
                f'<td class="nowrap" data-label="Quota">{esc(q)}</td>'
                f'<td class="nowrap" data-label="Category">{esc(c)}</td>'
                f'<td class="nowrap" data-label="Gender">{esc(g)}</td>'
                f'<td class="num sep" data-label="{r1_lbl} Opening">{fmt_num(o1)}</td>'
                f'<td class="num" data-label="{r1_lbl} Closing">{fmt_num(c1)}</td>'
                f'<td class="num sep" data-label="{rf_lbl} Opening">{fmt_num(o_last)}</td>'
                f'<td class="num" data-label="{rf_lbl} Closing">{fmt_num(c_last)}</td>'
                f'<td class="num sep" data-label="Closing Shift">{shift_html}</td>'
                f'</tr>'
            )
    return "\n        ".join(out)


def build_seo_sections(ds: dict, counselling: str, year: int, cmeta: dict, rounds: list[int], url_prefix: str):
    """Build computed key highlights and FAQ sections (plus FAQPage pairs) for SEO."""
    if counselling == "upsc-cse":
        p_blk = ds.get("prelims", {})
        m_blk = ds.get("mains", {})
        f_blk = ds.get("final", {})
        p_gen = p_blk.get("cutoff", {}).get("General")
        m_gen = m_blk.get("cutoff", {}).get("General")
        f_gen = f_blk.get("cutoff", {}).get("General")
        p_max, m_max, f_max = p_blk.get("max"), m_blk.get("max"), f_blk.get("max")
        cats = []
        for r in ds.get("rows", []):
            if r["category"] not in cats:
                cats.append(r["category"])
        cat_label = ", ".join(cats) if len(cats) > 1 else "General category"
        summary_line = (
            f"Prelims: {fmt_upsc_marks(p_gen)}/{p_max} · "
            f"Mains: {fmt_upsc_marks(m_gen)}/{m_max} · "
            f"Final: {fmt_upsc_marks(f_gen)}/{f_max}"
        )
        notes_list = list(ds.get("notes") or [])
        stage_notes_html = ""
        note_parts = []
        if m_blk.get("note"):
            note_parts.append(f"<strong>Mains note:</strong> {esc(m_blk['note'])}")
        if f_blk.get("note"):
            note_parts.append(f"<strong>Final note:</strong> {esc(f_blk['note'])}")
        for n in notes_list:
            note_parts.append(esc(n))
        if note_parts:
            stage_notes_html = "\n    <p>" + " ".join(note_parts) + "</p>"

        highlights_html = f"""  <section class="card methodology" aria-label="Key cutoff highlights">
    <h2>UPSC CSE {year} key highlights</h2>
    <p>Covers <strong>{len(ds['rows'])}</strong> cutoff entries across Prelims (out of <strong>{fmt_num(p_max)}</strong>), Mains (out of <strong>{fmt_num(m_max)}</strong>), and Final (out of <strong>{fmt_num(f_max)}</strong>) stages for {esc(cat_label)}.</p>
    <p><strong>General category cutoffs:</strong> {esc(summary_line)}. <a href="/upsc/cse/">Compare all UPSC CSE years (2005–2025)</a>.</p>{stage_notes_html}
  </section>"""

        pattern_note = (
            "From 2011 to 2014, Prelims Paper II (Aptitude/CSAT) marks were also counted for Mains shortlisting."
            if 2011 <= year <= 2014
            else "From 2015 onwards, Prelims Paper II (CSAT) became qualifying and cut-offs are calculated out of 200 marks (GS Paper I only)."
            if year >= 2015
            else f"In {year}, Prelims was evaluated out of {p_max} marks, Mains out of {m_max} marks, and Final (Mains + Interview) out of {f_max} marks."
        )
        faq_items = [
            (
                f"What was the General category cutoff for UPSC CSE {year}?",
                f"In UPSC CSE {year}, the General category cutoffs were {fmt_upsc_marks(p_gen)} out of {p_max} in Prelims, {fmt_upsc_marks(m_gen)} out of {m_max} in Mains, and {fmt_upsc_marks(f_gen)} out of {f_max} in the Final merit list."
            ),
            (
                f"What were the maximum marks for UPSC CSE {year}?",
                f"UPSC CSE {year} carried maximum marks of {p_max} for Prelims, {m_max} for Mains (Written), and {f_max} for Final (Mains + Personality Test/Interview)."
            ),
            (
                f"Which categories are included in the UPSC CSE {year} cutoff dataset?",
                f"This dataset covers {cat_label} across Prelims, Mains, and Final stages ({len(ds['rows'])} total entries)."
            ),
            (
                f"How was UPSC CSE {year} Prelims scored?",
                pattern_note
            ),
        ]
    elif counselling in ("ras-pre", "ras-mains"):
        max_marks = ds.get("max_marks", 200)
        qualified = fmt_num(ds.get("total_candidates_qualified", 0))
        exam_date = ds.get("exam_date", "")
        result_date = ds.get("result_date", "")
        rows = ds.get("rows", [])
        groups = ds.get("groups", [])
        stage = "Mains" if counselling == "ras-mains" else "Preliminary (Pre)"
        other_stage = "RAS Pre" if counselling == "ras-mains" else "RAS Mains"
        other_href = "/ras/pre/" if counselling == "ras-mains" else "/ras/mains/"

        # Extract key Non-TSP GEN/OBC/EWS/SC/ST cutoffs for summary
        summary_bits = []
        for r in rows:
            cat_name = r.get("category", "")
            sub = r.get("sub_category", "")
            m = r.get("marks")
            if m is None:
                continue
            if cat_name in ("GEN", "GEN.", "GEN. (UR)", "Gen") and sub in ("GEN", "GEN.", "Gen") and "(TSP)" not in cat_name and "(SA)" not in cat_name:
                if not any(b.startswith("General") for b in summary_bits):
                    summary_bits.append(f"General: {m:.2f}/{max_marks}")
            elif cat_name in ("OBC",) and sub in ("GEN", "GEN.", "Gen"):
                if not any(b.startswith("OBC") for b in summary_bits):
                    summary_bits.append(f"OBC: {m:.2f}/{max_marks}")
            elif cat_name in ("EWS",) and sub in ("GEN", "GEN.", "Gen"):
                if not any(b.startswith("EWS") for b in summary_bits):
                    summary_bits.append(f"EWS: {m:.2f}/{max_marks}")
            elif cat_name in ("SC",) and sub in ("GEN", "GEN.", "Gen"):
                if not any(b.startswith("SC") for b in summary_bits):
                    summary_bits.append(f"SC: {m:.2f}/{max_marks}")
            elif cat_name in ("ST",) and sub in ("GEN", "GEN.", "Gen"):
                if not any(b.startswith("ST") for b in summary_bits):
                    summary_bits.append(f"ST: {m:.2f}/{max_marks}")

        summary_line = " · ".join(summary_bits) if summary_bits else f"{len(rows)} category & horizontal cutoffs"
        highlights_html = f"""  <section class="card methodology" aria-label="Key cutoff highlights">
    <h2>{esc(cmeta['short'])} {year} key highlights</h2>
    <p>RPSC conducted the {esc(cmeta['short'])} {year} {stage} examination on <strong>{esc(exam_date)}</strong> and declared the result on <strong>{esc(result_date)}</strong>. A total of <strong>{qualified}</strong> candidates qualified for the next stage across <strong>{len(groups)}</strong> reservation groups and <strong>{len(rows)}</strong> category/post rows.</p>
    <p><strong>Key Non-TSP cutoffs (out of {max_marks}):</strong> {esc(summary_line)}. Looking for the other stage? <a href="{other_href}">Explore {other_stage} cutoffs</a> or <a href="/ras/">compare all RAS Pre &amp; Mains years</a>.</p>
  </section>"""

        gen_val = next((b.split(": ")[1] for b in summary_bits if b.startswith("General:")), f"published category-wise out of {max_marks}")
        faq_items = [
            (
                f"What was the General category cutoff for {cmeta['short']} {year}?",
                f"For {cmeta['short']} {year}, the Non-TSP General (Male/GEN) cutoff mark was {gen_val} (declared by RPSC Ajmer on {result_date})."
            ),
            (
                f"How many candidates qualified in {cmeta['short']} {year}?",
                f"A total of {qualified} candidates were declared provisionally qualified in {cmeta['short']} {year} across TSP and Non-TSP areas."
            ),
            (
                f"What are the maximum marks for {cmeta['short']} {year}?",
                f"{cmeta['short']} {year} is evaluated out of {max_marks} marks. {'Negative marking of 1/3 applies to objective questions.' if counselling == 'ras-pre' else 'Marks are totalled across four descriptive papers of 200 marks each.'}"
            ),
            (
                f"Can I download {cmeta['short']} {year} cutoff marks as PDF, Excel, or JSON?",
                f"Yes. Use the Download menu at the top of this page to export the filtered or complete {cmeta['short']} {year} cutoff table as PDF, Excel (.xlsx), CSV, or raw JSON."
            ),
        ]
    elif counselling == "bitsat":
        acad_year = ds.get("year", str(year))
        max_marks = ds.get("max_marks", 390)
        campuses = ds.get("campus", [])
        progs = ds.get("prog", [])
        rows = ds.get("rows", [])
        valid = [(campuses[r[0]], progs[r[1]], r[2]) for r in rows if len(r) >= 3 and r[2] is not None and r[2] >= 0]
        top_item = max(valid, key=lambda x: x[2]) if valid else None
        low_item = min(valid, key=lambda x: x[2]) if valid else None
        hi_str = f"BITS {top_item[0]} — {top_item[1]} ({top_item[2]}/{max_marks})" if top_item else "—"
        lo_str = f"BITS {low_item[0]} — {low_item[1]} ({low_item[2]}/{max_marks})" if low_item else "—"
        highlights_html = f"""  <section class="card methodology" aria-label="Key cutoff highlights">
    <h2>BITSAT {esc(acad_year)} key highlights</h2>
    <p>This dataset covers <strong>{len(rows)}</strong> degree programmes across <strong>{len(campuses)}</strong> campuses ({', '.join('BITS ' + esc(c) for c in campuses)}) evaluated out of <strong>{max_marks}</strong> marks.</p>
    <p><strong>Highest cutoff score:</strong> {esc(hi_str)} · <strong>Lowest cutoff score:</strong> {esc(lo_str)}. <a href="/bitsat/">Browse all BITSAT years (2022–2026)</a>.</p>
  </section>"""
        faq_items = [
            (
                f"What was the highest BITSAT {acad_year} cutoff score?",
                f"The highest cutoff score in BITSAT {acad_year} was {hi_str}."
            ),
            (
                f"Which campuses are included in BITSAT {acad_year} cutoffs?",
                f"Official cutoffs cover all three Indian campuses: {', '.join('BITS ' + c for c in campuses)} across B.E., M.Sc., and B.Pharm programmes."
            ),
            (
                "How does BITS Pilani resolve tie scores at the cutoff?",
                "When multiple candidates score at the exact cut-off mark, BITS Pilani applies a bracketing rule using PCM (Physics, Chemistry, Mathematics) scores."
            ),
            (
                f"Can I download BITSAT {acad_year} cutoffs as PDF, Excel, or CSV?",
                "Yes. Click Download at the top of the page to export the table in PDF, Excel (.xlsx), CSV, or JSON format."
            ),
        ]
    else:
        insts = ds.get("inst", [])
        rows = ds.get("rows", [])
        round_str = f"Round {rounds[0]} to Round {rounds[-1]}" if len(rounds) > 1 else f"Round {rounds[0]}"
        type_counts = defaultdict(int)
        for it in insts:
            type_counts[TYPE_LABELS.get(it[1], it[1])] += 1
        type_summary = ", ".join(f"{cnt} {lbl}" for lbl, cnt in type_counts.items())
        inst_link = f' <a href="/{url_prefix}/">Browse all {esc(cmeta["short"])} years</a>.'
        highlights_html = f"""  <section class="card methodology" aria-label="Key cutoff highlights">
    <h2>{esc(cmeta['short'])} {year} key highlights</h2>
    <p>Includes <strong>{fmt_num(len(rows))}</strong> seat rows across <strong>{fmt_num(len(insts))}</strong> participating institutes ({esc(type_summary)}) covering <strong>{esc(round_str)}</strong>.</p>
    <p>Use the filters above to narrow by institute type, quota, category, or gender, and compare opening and closing ranks across rounds.{inst_link}</p>
  </section>"""
        faq_items = [
            (
                f"How many institutes and seats are covered in {cmeta['short']} {year}?",
                f"{cmeta['short']} {year} covers {fmt_num(len(rows))} seat rows across {fmt_num(len(insts))} participating institutes ({type_summary}) from {round_str}."
            ),
            (
                f"Which rank is shown in {cmeta['short']} {year} cutoffs?",
                cmeta["methodology"]
            ),
            (
                "What does 'Closing shift' mean in the comparison table?",
                "Closing shift is the target round closing rank minus the starting round closing rank. A positive value means the closing rank moved higher (easier admission) in the later round."
            ),
            (
                f"How can I export {cmeta['short']} {year} cutoff data?",
                "Use the Download dropdown at the top right to download the filtered or full dataset in PDF, Excel (.xlsx), CSV, or JSON format."
            ),
        ]

    faq_blocks = "\n".join(
        f'    <div style="margin-top:12px"><h3 style="font-size:15px;margin-bottom:4px">{esc(q)}</h3><p style="margin:0">{esc(a)}</p></div>'
        for q, a in faq_items
    )
    faq_html = f"""  <section class="card methodology" aria-label="Frequently asked questions">
    <h2>Frequently asked questions</h2>
{faq_blocks}
  </section>"""
    return highlights_html, faq_html, faq_items


def build_cutoff_page(counselling: str, year: int, ds: dict, html_path: str, json_path: str):
    cmeta = COUNSELLING_META[counselling]
    rounds = ds["rounds"]
    if len(rounds) == 0:
        round_str = ""
    elif len(rounds) == 2:
        round_str = " and ".join(f"Round {r}" for r in rounds)
    else:
        round_str = ", ".join(f"Round {r}" for r in rounds[:-1]) + f" and Round {rounds[-1]}"
    if counselling == "josaa":
        inst_scope = "IIT, NIT, IIIT and other GFTI"
    elif counselling == "csab":
        inst_scope = "NIT, IIIT and other GFTI"
    elif counselling == "acpc":
        inst_scope = "Gujarat B.E./B.Tech"
    elif counselling == "bitsat":
        inst_scope = "BITS Pilani, Goa and Hyderabad"
    elif counselling in ("ras-pre", "ras-mains"):
        inst_scope = "RPSC Rajasthan State and Subordinate Services"
    else:
        inst_scope = "West Bengal B.E./B.Tech, B.Pharm and B.Arch"
    is_wbjee = counselling == "wbjee"
    is_acpc = counselling == "acpc"
    is_bitsat = counselling == "bitsat"
    is_ras = counselling in ("ras-pre", "ras-mains")
    is_upsc = counselling == "upsc-cse"
    url_prefix = URL_PREFIX.get(counselling, counselling)
    page_updated = UPSC_UPDATED if is_upsc else LAST_UPDATED
    if is_upsc:
        p_blk = ds.get("prelims", {})
        m_blk = ds.get("mains", {})
        f_blk = ds.get("final", {})
        p_max = p_blk.get("max", 200)
        m_max = m_blk.get("max", 1750)
        f_max = f_blk.get("max", 2025)
        p_gen = p_blk.get("cutoff", {}).get("General")
        m_gen = m_blk.get("cutoff", {}).get("General")
        f_gen = f_blk.get("cutoff", {}).get("General")
        title = f"UPSC CSE {year} Cutoff Marks: Prelims, Mains & Final | Famral Cutoff"
        desc = (
            f"UPSC CSE {year} cutoff marks — General: Prelims {fmt_upsc_marks(p_gen)}/{p_max}, "
            f"Mains {fmt_upsc_marks(m_gen)}/{m_max}, Final {fmt_upsc_marks(f_gen)}/{f_max}. "
            f"Filter by stage or category and download CSV, Excel, PDF or JSON."
        )
    elif is_ras:
        max_marks = ds.get("max_marks", 200)
        stage_label = "Mains Exam" if counselling == "ras-mains" else "Preliminary Exam"
        title = f"{cmeta['short']} {year} Cutoff Marks: Category-Wise RPSC Result | Famral Cutoff"
        desc = f"Search and filter {cmeta['short']} {year} category-wise cutoff marks (out of {max_marks}) for {inst_scope} {stage_label}. Filter by reservation group or sub-category and download CSV, Excel, PDF or JSON."
    elif is_bitsat:
        acad_year = ds.get("year", str(year))
        max_marks = ds.get("max_marks", 390)
        title = f"{cmeta['short']} {acad_year} Cutoff: Scores by Campus & Programme | Famral Cutoff"
        desc = f"Search and filter {cmeta['short']} {acad_year} cut-off scores (out of {max_marks}) for {inst_scope} campuses across B.E., M.Sc. and B.Pharm programmes. Download CSV, Excel, PDF or JSON."
    elif is_acpc:
        title = f"{cmeta['short']} {year} Cutoff: Category-Wise Closing Ranks | Famral Cutoff"
        desc = f"Search and filter {cmeta['short']} {year} category-wise closing ranks ({round_str}) for {inst_scope} engineering colleges. Filter by institute, branch or category and download CSV, Excel, PDF or JSON."
    else:
        title = f"{cmeta['short']} {year} Cutoff: Opening & Closing Ranks | Famral Cutoff"
        desc = f"Search and filter {cmeta['short']} {year} opening and closing ranks ({round_str}) for {inst_scope} seats. Compare rounds, view historical trends and download CSV, Excel or JSON."
    canonical = f"{BASE_URL}/{url_prefix}/{year}"
    json_url = f"{BASE_URL}/{json_path}"

    if is_upsc:
        ds_name = f"UPSC CSE {year} cutoff marks: Prelims, Mains and Final"
        ds_keywords = ["UPSC", "UPSC CSE", f"UPSC {year} cutoff", "Civil Services Examination", "Prelims cutoff", "Mains cutoff", "Final cutoff", str(year)]
    elif is_ras:
        ds_name = f"{cmeta['short']} {year} cutoff marks: category-wise RPSC result"
        ds_keywords = [cmeta["short"], f"{cmeta['short']} {year} cutoff", "RPSC", "cutoff marks", str(year), "Rajasthan"]
    elif is_bitsat:
        acad_year = ds.get("year", str(year))
        ds_name = f"{cmeta['short']} {acad_year} cutoff scores by campus and programme"
        ds_keywords = ["BITSAT", f"BITSAT {acad_year} cutoff", "BITS Pilani", "BITS Goa", "BITS Hyderabad", "cutoff score"]
    elif is_acpc:
        ds_name = f"{cmeta['short']} {year} cutoffs: category-wise closing ranks"
        ds_keywords = ["ACPC", f"ACPC {year} cutoff", "Gujarat engineering", "closing rank", str(year)]
    else:
        ds_name = f"{cmeta['short']} {year} cutoffs: opening and closing ranks"
        ds_keywords = [cmeta["short"], f"{cmeta['short']} {year} cutoff", "opening rank", "closing rank", str(year)]

    highlights_html, faq_html, faq_items = build_seo_sections(ds, counselling, year, cmeta, rounds, url_prefix)

    schema = [
        {
            "@context": "https://schema.org",
            "@type": "Dataset",
            "name": ds_name,
            "description": desc,
            "url": canonical,
            "license": "https://creativecommons.org/licenses/by/4.0/",
            "isAccessibleForFree": True,
            "dateModified": page_updated,
            "creator": {"@type": "Organization", "name": "Famral", "url": "https://www.famral.com/"},
            "publisher": {"@type": "Organization", "name": "Famral", "url": "https://www.famral.com/"},
            "temporalCoverage": str(year),
            "keywords": ds_keywords,
            "distribution": [{"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": json_url}],
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": (
                [
                    {"@type": "ListItem", "position": 1, "name": "Famral Cutoff", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": "UPSC", "item": f"{BASE_URL}/upsc/"},
                    {"@type": "ListItem", "position": 3, "name": "CSE", "item": f"{BASE_URL}/{url_prefix}/"},
                    {"@type": "ListItem", "position": 4, "name": str(year), "item": canonical},
                ]
                if is_upsc
                else [
                    {"@type": "ListItem", "position": 1, "name": "Famral Cutoff", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": cmeta["short"], "item": f"{BASE_URL}/{url_prefix}/"},
                    {"@type": "ListItem", "position": 3, "name": str(year), "item": canonical},
                ]
            ),
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": {"@type": "Answer", "text": a},
                }
                for q, a in faq_items
            ],
        },
    ]

    preview_rows = render_preview_rows(ds, limit=50 if is_upsc else 25)
    same_years = [y for c, y, _, _, _, _ in DATASETS if c == counselling]
    year_links = []
    for y in same_years:
        cls = ' class="btn sm primary"' if y == year else ' class="btn sm ghost"'
        year_links.append(f'<a{cls} href="/{url_prefix}/{y}">{y}</a>')

    same_years_asc = sorted(same_years)
    cur_idx = same_years_asc.index(year) if year in same_years_asc else -1
    prev_year = same_years_asc[cur_idx - 1] if cur_idx > 0 else None
    next_year = same_years_asc[cur_idx + 1] if (0 <= cur_idx < len(same_years_asc) - 1) else None
    pager_parts = []
    if prev_year is not None:
        pager_parts.append(f'<a class="btn" href="/{url_prefix}/{prev_year}">&larr; {prev_year} Cutoffs</a>')
    pager_parts.append(f'<a class="btn ghost" href="/{url_prefix}/">All {esc(cmeta["short"])} Years</a>')
    if next_year is not None:
        pager_parts.append(f'<a class="btn" href="/{url_prefix}/{next_year}">{next_year} Cutoffs &rarr;</a>')
    year_pager_html = (
        f'\n  <nav class="year-pager" aria-label="Year navigation">\n    ' + "\n    ".join(pager_parts) + "\n  </nav>"
        if len(same_years) > 1
        else ""
    )

    kpi_html = ""
    if is_upsc:
        kpi_cards = []
        for skey, slabel in UPSC_STAGES:
            blk = ds.get(skey, {})
            mx = blk.get("max")
            val = blk.get("cutoff", {}).get("General")
            pct = f"{val / mx * 100:.2f}% of {fmt_num(mx)}" if (isinstance(val, (int, float)) and not isinstance(val, bool) and mx) else f"Max {fmt_num(mx)}"
            cls = f"kpi-card {skey}" if skey in ("mains", "final") else "kpi-card"
            kpi_cards.append(
                f'    <div class="{cls}">'
                f'<div class="kpi-label">{slabel} (Gen)</div>'
                f'<div class="kpi-value">{esc(fmt_upsc_marks(val))}</div>'
                f'<div class="kpi-sub">{esc(pct)}</div>'
                f'</div>'
            )
        kpi_html = '\n  <section class="kpi-grid" aria-label="General category cutoff summary">\n' + "\n".join(kpi_cards) + "\n  </section>\n"

    if is_upsc:
        p_max = ds.get("prelims", {}).get("max", 200)
        m_max = ds.get("mains", {}).get("max", 1750)
        f_max = ds.get("final", {}).get("max", 2025)
        search_placeholder = "For example: General, OBC, EWS, SC, ST, PwBD, Prelims, or Final"
        filter_selects = """      <div class="field"><label for="f-stage">Exam stage</label><select id="f-stage"></select></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat"></select></div>"""
        round_controls = ""
        grp_header = """          <th class="seat" colspan="2" scope="colgroup">Stage &amp; Category</th>
          <th class="sep" colspan="3" scope="colgroup">Cutoff Marks &amp; Percentage</th>"""
        col_headers_full = """          <th scope="col">Stage</th>
          <th scope="col">Category</th>
          <th scope="col" class="num sep">Cutoff Marks</th>
          <th scope="col" class="num">Max Marks</th>
          <th scope="col" class="num">% of Max</th>"""
        hero_h1 = f"UPSC CSE {year} cutoff marks"
        hero_p = f"UPSC Civil Services Examination {year} cut-off marks for Prelims (out of {p_max}), Mains (out of {m_max}), and Final merit list (out of {f_max}). Filter by stage or category and export to CSV, Excel, PDF or JSON."
        row_noun = "entries"
        extra_notes = " ".join(esc(n) for n in (ds.get("notes") or []))
        source_url = ds.get("source") or cmeta["official_url"]
        conflicts = ds.get("source_conflicts") or []
        conflict_note = ""
        if conflicts:
            items = ", ".join(
                f"{c.get('stage', '').title()} {c.get('category', '')} (used {fmt_upsc_marks(c.get('used'))}; trend table {fmt_upsc_marks(c.get('trend_table'))})"
                for c in conflicts
            )
            conflict_note = f" <strong>Source discrepancy note:</strong> The year-wise table and trend table on the source page differ for: {esc(items)}."
        method_note = f'Higher marks indicate higher merit. {extra_notes}{conflict_note} Official source: <a href="{esc(source_url)}" target="_blank" rel="noopener noreferrer">{esc(source_url)}</a>.'
    elif is_ras:
        max_marks = ds.get("max_marks", 200)
        search_placeholder = "For example: GEN, OBC, Widow, Ex. Ser., or Sports Person"
        filter_selects = """      <div class="field"><label for="f-group">Reservation group</label><select id="f-group"></select></div>
      <div class="field"><label for="f-sub">Sub-category</label><select id="f-sub"></select></div>"""
        round_controls = ""
        grp_header = f"""          <th class="seat" colspan="3" scope="colgroup">Category &amp; Reservation</th>
          <th class="sep" colspan="2" scope="colgroup">{esc(cmeta['short'])} Marks (Out of {max_marks})</th>"""
        col_headers_full = """          <th scope="col">Reservation Group</th>
          <th scope="col">Category / Post</th>
          <th scope="col">Sub-Category</th>
          <th scope="col" class="num sep">Cutoff Marks</th>
          <th scope="col" class="num">Max Marks</th>"""
        hero_h1 = f"{cmeta['short']} {year} category-wise cutoff marks"
        hero_p = f"Official RPSC {cmeta['short']} {year} cut-off marks (out of {max_marks}, exam held on {ds.get('exam_date', '2026-12-06')}, {fmt_num(ds.get('total_candidates_qualified', 12744))} candidates qualified). Filter by reservation group or sub-category and export to CSV, Excel, PDF or JSON."
        row_noun = "categories"
        method_note = f'Higher marks indicate higher merit (negative marks reflect 1/3 negative marking in reserved/horizontal categories). Official source: <a href="{esc(cmeta["official_url"])}" target="_blank" rel="noopener noreferrer">{esc(cmeta["official_url"])}</a>.'
    elif is_bitsat:
        acad_year = ds.get("year", str(year))
        max_marks = ds.get("max_marks", 390)
        search_placeholder = "For example: Pilani Computer Science, Goa ECE, or M.Sc. Economics"
        filter_selects = """      <div class="field"><label for="f-campus">Campus</label><select id="f-campus"></select></div>
      <div class="field"><label for="f-deg">Degree</label><select id="f-deg"></select></div>
      <div class="field"><label for="f-prog">Programme</label><select id="f-prog"></select></div>"""
        round_controls = ""
        grp_header = f"""          <th class="seat" colspan="2" scope="colgroup">Campus &amp; Program</th>
          <th class="sep" colspan="2" scope="colgroup">BITSAT Score (Out of {max_marks})</th>"""
        col_headers_full = """          <th scope="col">Campus</th>
          <th scope="col">Program</th>
          <th scope="col" class="num sep">Cutoff Score</th>
          <th scope="col" class="num">Max Marks</th>"""
        hero_h1 = f"{cmeta['short']} {acad_year} cutoff scores"
        hero_p = f"Official cut-off scores (out of {max_marks} marks) for BITS Pilani, K.K. Birla Goa, and Hyderabad campuses. Filter by campus or degree and export to CSV, Excel, PDF or JSON."
        row_noun = "programmes"
        method_note = f'Higher BITSAT score indicates higher merit. {esc(ds.get("note", ""))} Official source: <a href="{esc(cmeta["official_url"])}" target="_blank" rel="noopener noreferrer">{esc(cmeta["official_url"])}</a>.'
    elif is_acpc:
        search_placeholder = "For example: LDCE Computer, DAIICT, Nirma, or Civil"
        filter_selects = """      <div class="field"><label for="f-round">Round</label><select id="f-round"></select></div>
      <div class="field"><label for="f-inst">Institute</label><select id="f-inst"></select></div>
      <div class="field"><label for="f-prog">Branch</label><select id="f-prog"></select></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat"></select></div>"""
        round_controls = ""
        first_round_meta = ds["rounds_meta"][0]
        grp_header = f"""          <th class="seat" colspan="2" scope="colgroup">Institute &amp; Program</th>
          <th class="sep" colspan="{len(ds['cat'])}" scope="colgroup" id="grp-round">{esc(first_round_meta['label'])} — {esc(first_round_meta.get('note', ''))}</th>"""
        cat_ths = "\n".join(
            f'          <th scope="col" class="num{" sep" if i == 0 else ""}">{esc(c)}</th>'
            for i, c in enumerate(ds["cat"])
        )
        col_headers_full = f"""          <th scope="col">Institute</th>
          <th scope="col">Program</th>
{cat_ths}"""
        hero_h1 = f"{cmeta['short']} {year} category-wise closing ranks"
        hero_p = f"{round_str} cutoffs for Gujarat B.E./B.Tech colleges. Search by institute or branch, switch rounds, and export to CSV, Excel, PDF or JSON."
        row_noun = "programmes"
        method_note = f'Lower rank indicates higher merit. “—” indicates that no seat was allotted or no cutoff was published for that category in the selected round. Official source: <a href="{esc(cmeta["official_url"])}" target="_blank" rel="noopener noreferrer">{esc(cmeta["official_url"])}</a>.'
    else:
        search_placeholder = "For example: Jadavpur University CSE, Heritage, or B.Pharm" if is_wbjee else "For example: NIT Trichy CSE, IITB, or Computer Science"
        if is_wbjee:
            filter_selects = """      <div class="field"><label for="f-stream">Stream</label><select id="f-stream"></select></div>
      <div class="field"><label for="f-seat">Seat type</label><select id="f-seat"></select></div>
      <div class="field"><label for="f-quota">Quota</label><select id="f-quota"></select></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat"></select></div>"""
            col_headers = """          <th scope="col">Institute</th>
          <th scope="col">Program</th>
          <th scope="col">Seat</th>
          <th scope="col">Quota</th>
          <th scope="col">Category</th>"""
        else:
            filter_selects = """      <div class="field"><label for="f-type">Institute type</label><select id="f-type"></select></div>
      <div class="field"><label for="f-quota">Quota</label><select id="f-quota"></select></div>
      <div class="field"><label for="f-cat">Seat type / Category</label><select id="f-cat"></select></div>
      <div class="field"><label for="f-gen">Gender</label><select id="f-gen"></select></div>"""
            col_headers = """          <th scope="col">Institute</th>
          <th scope="col">Program</th>
          <th scope="col">Quota</th>
          <th scope="col">Category</th>
          <th scope="col">Gender</th>"""
        round_controls = """      <div class="field"><label for="f-ra">Compare from</label><select id="f-ra"></select></div>
      <div class="field"><label for="f-rb">Compare to</label><select id="f-rb"></select></div>"""
        grp_header = f"""          <th class="seat" colspan="5" scope="colgroup">Seat</th>
          <th class="sep" colspan="2" scope="colgroup" id="grp-ra">Round {rounds[0]}</th>
          <th class="sep" colspan="2" scope="colgroup" id="grp-rb">Round {rounds[-1]}</th>
          <th class="sep" scope="col"></th>"""
        col_headers_full = f"""{col_headers}
          <th scope="col" class="num sep">Opening</th>
          <th scope="col" class="num">Closing</th>
          <th scope="col" class="num sep">Opening</th>
          <th scope="col" class="num">Closing</th>
          <th scope="col" class="num sep">Closing shift</th>"""
        hero_h1 = f"{cmeta['short']} {year} opening and closing ranks"
        hero_p = f"{round_str} cutoffs for every {inst_scope} seat. Search by college or branch, compare rounds or historical years, and export to CSV, Excel or JSON."
        row_noun = "seats"
        method_note = f'Lower rank indicates higher merit. “Closing shift” is the compared target round closing rank minus the starting round closing rank: a positive number means the seat closed at a higher rank (easier to get) in the later round. Official source: <a href="{esc(cmeta["official_url"])}" target="_blank" rel="noopener noreferrer">{esc(cmeta["official_url"])}</a>.'

    if is_upsc:
        info_mid = (
            f'<span><strong>Year:</strong> {year}</span>\n'
            f'      <span><strong>Prelims Max:</strong> {fmt_num(ds.get("prelims", {}).get("max", 200))}</span>\n'
            f'      <span><strong>Mains Max:</strong> {fmt_num(ds.get("mains", {}).get("max", 1750))}</span>\n'
            f'      <span><strong>Final Max:</strong> {fmt_num(ds.get("final", {}).get("max", 2025))}</span>'
        )
    elif is_ras:
        info_mid = (
            f'<span><strong>Exam Date:</strong> {esc(ds.get("exam_date", ""))}</span>\n'
            f'      <span><strong>Qualified:</strong> {fmt_num(ds.get("total_candidates_qualified", 0))}</span>\n'
            f'      <span><strong>Max Marks:</strong> {fmt_num(ds.get("max_marks", 200))}</span>'
        )
    elif is_bitsat:
        info_mid = (
            f'<span><strong>Academic Year:</strong> {esc(ds.get("year", str(year)))}</span>\n'
            f'      <span><strong>Max Marks:</strong> {fmt_num(ds.get("max_marks", 390))}</span>'
        )
    else:
        info_mid = (
            f'<span><strong>Year:</strong> {year}</span>\n'
            f'      <span><strong>Rounds:</strong> {esc(", ".join(f"Round {r}" for r in rounds))}</span>'
        )

    crumb_html = (
        f'<a href="/">Famral Cutoff</a> / <a href="/upsc/">UPSC</a> / <a href="/{url_prefix}/">CSE</a> / <span>{year}</span>'
        if is_upsc
        else f'<a href="/">Famral Cutoff</a> / <a href="/{url_prefix}/">{cmeta["short"]}</a> / <span>{year}</span>'
    )
    page_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#0f6cbd">
<link rel="canonical" href="{esc(canonical)}">
<link rel="icon" href="{FAVICON}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Famral Cutoff">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<script type="application/ld+json">
{json.dumps(schema, indent=2)}
</script>
<link rel="stylesheet" href="/assets/css/site.css?v=20261227">
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-P9H9FV83"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
</head>
<body>

<header id="site-header" class="top" data-active="{counselling}"></header>

<section class="hero">
  <div>
    <nav class="crumb" aria-label="Breadcrumb">{crumb_html}</nav>
    <h1>{hero_h1}</h1>
    <p>{hero_p}</p>
  </div>
  <div class="hero-actions">
    <div class="dropdown">
      <button class="btn primary" id="dl-toggle" type="button" aria-haspopup="true" aria-expanded="false">Download ▾</button>
      <div class="dropdown-menu" id="dl-menu" role="menu" hidden>
        <button class="dropdown-item" id="dl-pdf" type="button" role="menuitem"><span>Download PDF</span><small>.pdf</small></button>
        <button class="dropdown-item" id="dl-xls" type="button" role="menuitem"><span>Download Excel</span><small>.xlsx</small></button>
        <button class="dropdown-item" id="dl-csv" type="button" role="menuitem"><span>Download CSV</span><small>.csv</small></button>
        <a class="dropdown-item" href="{year}.json" download role="menuitem"><span>Download JSON</span><small>.json</small></a>
      </div>
    </div>
    <button class="btn" id="share-btn" type="button">Share link</button>
  </div>
</section>

<main>
  <section class="card info-strip" aria-label="Dataset transparency">
    <div class="info-items">
      <span><strong>{"Exam" if (is_ras or is_upsc) else "Counselling"}:</strong> {esc(cmeta['name'])}</span>
      {info_mid}
      <span><strong>{"Entries" if is_upsc else "Categories" if is_ras else "Programmes" if (is_acpc or is_bitsat) else "Seats"}:</strong> {fmt_num(len(ds['rows']))}</span>
      <span><strong>Updated:</strong> {page_updated}</span>
      <span><strong>Source:</strong> <a href="{esc(ds.get('source', cmeta['official_url']) if is_upsc else cmeta['official_url'])}" target="_blank" rel="noopener noreferrer">{esc(cmeta['official_name'])}</a></span>
    </div>
    <div class="year-strip" role="navigation" aria-label="Switch year">
      {' '.join(year_links)}
    </div>
  </section>{kpi_html}

  <section class="card filters" aria-label="Filters">
    <div class="field">
      <label for="q">{"Search stage or category" if is_upsc else "Search category, post, or reservation group" if is_ras else "Search institute or academic branch"}</label>
      <input id="q" type="search" placeholder="{esc(search_placeholder)}" autocomplete="off">
    </div>
    <div class="row-selects">
{filter_selects}
{round_controls}
      <div class="field"><button class="btn" id="clear" type="button">Clear filters</button></div>
    </div>
  </section>

  <div class="meta" aria-live="polite">
    <span id="count">Showing 1–{min(50 if is_upsc else 25, len(ds['rows']))} of {fmt_num(len(ds['rows']))} {row_noun} (preview)</span>
    <div class="meta-right">
      <label for="f-pagesize">Rows per page</label>
      <select id="f-pagesize">
        <option value="50" selected>50</option>
        <option value="100">100</option>
        <option value="200">200</option>
      </select>
    </div>
  </div>

  <div class="card scroller" id="tablewrap">
    <table>
      <thead>
        <tr class="groups">
{grp_header}
        </tr>
        <tr class="cols" id="cols">
{col_headers_full}
        </tr>
      </thead>
      <tbody id="body">
        {preview_rows}
      </tbody>
    </table>
    <div class="empty" id="empty" hidden></div>
  </div>

  <div class="pager">
    <button class="btn" id="prev" type="button" disabled>Previous</button>
    <span id="pageinfo">Page 1</span>
    <button class="btn" id="next" type="button" disabled>Next</button>
  </div>{year_pager_html}

  <section class="card methodology" aria-label="Rank methodology">
    <h2>Rank methodology &amp; data notes</h2>
    <p>{esc(cmeta['methodology'])}</p>
    <p>{method_note}</p>
  </section>
{highlights_html}
{faq_html}
</main>

<footer id="site-footer" data-counselling="{counselling}"></footer>

<script>
window.CUTOFF_PAGE = {{ counselling: "{counselling}", year: {year} }};
</script>
<script src="/assets/js/layout.js?v=20261227"></script>
<script src="/assets/js/counselling-config.js"></script>
<script src="/assets/js/pdf-export.js"></script>
<script src="/assets/js/cutoff-app.js?v=20261226"></script>
</body>
</html>
"""
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(page_html)


def build_institute_pages(all_data: dict):
    os.makedirs("institutes", exist_ok=True)
    os.makedirs("assets/data", exist_ok=True)

    # Aggregate by institute slug
    inst_map = {}
    for (counselling, year), ds in all_data.items():
        inst, prog, quota, cat, gen, rows = ds["inst"], ds["prog"], ds["quota"], ds["cat"], ds["gen"], ds["rows"]
        n_rounds = len(ds["rounds"])
        for r in rows:
            iname, itype = inst[r[0]][0], inst[r[0]][1]
            slug = slugify(iname)
            if slug not in inst_map:
                inst_map[slug] = {
                    "name": iname,
                    "slug": slug,
                    "type": itype,
                    "typeLabel": TYPE_LABELS.get(itype, itype),
                    "josaaYears": set(),
                    "csabYears": set(),
                    "branches": set(),
                    "records": [],
                }
            entry = inst_map[slug]
            if counselling == "josaa":
                entry["josaaYears"].add(year)
            else:
                entry["csabYears"].add(year)
            pname = prog[r[1]][0]
            entry["branches"].add(pname)
            entry["records"].append({
                "c": counselling,
                "y": year,
                "p": pname,
                "deg": prog[r[1]][1],
                "q": quota[r[2]],
                "cat": cat[r[3]],
                "g": gen[r[4]],
                "o1": r[5],
                "c1": r[6],
                "oF": r[5 + (n_rounds - 1) * 2],
                "cF": r[6 + (n_rounds - 1) * 2],
                "rf": ds["rounds"][-1],
            })

    inst_list = sorted(inst_map.values(), key=lambda x: x["name"])

    # Write lightweight institutes.json for homepage & directory search
    index_payload = {
        "updated": LAST_UPDATED,
        "count": len(inst_list),
        "institutes": [
            {
                "name": x["name"],
                "slug": x["slug"],
                "type": x["type"],
                "typeLabel": x["typeLabel"],
                "josaa": sorted(x["josaaYears"], reverse=True),
                "csab": sorted(x["csabYears"], reverse=True),
                "branches": len(x["branches"]),
            }
            for x in inst_list
        ],
    }
    with open("assets/data/institutes.json", "w", encoding="utf-8") as f:
        json.dump(index_payload, f, separators=(",", ":"))

    # Build individual institute pages
    for inst_obj in inst_list:
        slug = inst_obj["slug"]
        iname = inst_obj["name"]
        itype_label = inst_obj["typeLabel"]
        j_years = sorted(inst_obj["josaaYears"], reverse=True)
        c_years = sorted(inst_obj["csabYears"], reverse=True)
        records = inst_obj["records"]

        # Historical summary for OPEN + Gender-Neutral across years (preferring JoSAA, fallback CSAB)
        hist_counselling = "josaa" if j_years else "csab"
        hist_years = j_years if j_years else c_years
        hist_by_branch = defaultdict(dict)
        for rec in records:
            if rec["c"] == hist_counselling and rec["cat"] == "OPEN" and rec["g"] == "Gender-Neutral":
                # Keep AI or OS (most representative) if multiple quotas exist
                prev = hist_by_branch[(rec["p"], rec["q"])].get(rec["y"])
                if prev is None:
                    hist_by_branch[(rec["p"], rec["q"])][rec["y"]] = rec["cF"]

        hist_rows_html = []
        for (bname, qcode) in sorted(hist_by_branch.keys())[:40]:
            cells = "".join(
                f'<td class="num">{fmt_num(hist_by_branch[(bname, qcode)].get(y))}</td>'
                for y in hist_years
            )
            hist_rows_html.append(
                f'<tr><td><span class="name">{esc(bname)}</span></td><td class="nowrap">{esc(qcode)}</td>{cells}</tr>'
            )

        # Latest dataset rows for pre-rendered table
        latest_c = "josaa" if j_years else "csab"
        latest_y = j_years[0] if j_years else c_years[0]
        latest_recs = [r for r in records if r["c"] == latest_c and r["y"] == latest_y]
        latest_preview = []
        for r in latest_recs[:60]:
            latest_preview.append(
                f'<tr>'
                f'<td class="prog"><span class="name">{esc(r["p"])}</span></td>'
                f'<td class="nowrap">{esc(r["q"])}</td>'
                f'<td class="nowrap">{esc(r["cat"])}</td>'
                f'<td class="nowrap">{esc(gen_label(r["g"]))}</td>'
                f'<td class="num sep">{fmt_num(r["o1"])}</td>'
                f'<td class="num">{fmt_num(r["c1"])}</td>'
                f'<td class="num sep">{fmt_num(r["oF"])}</td>'
                f'<td class="num">{fmt_num(r["cF"])}</td>'
                f'</tr>'
            )

        title = f"{iname} Cutoff {latest_y}: Branch-wise & Category Ranks | Famral Cutoff"
        desc = (
            f"Check {iname} ({itype_label}) JoSAA & CSAB opening and closing ranks across {len(inst_obj['branches'])} branches "
            f"and all categories with historical year-wise comparisons."
        )
        canonical = f"{BASE_URL}/institutes/{slug}"
        schema = [
            {
                "@context": "https://schema.org",
                "@type": "EducationalOrganization",
                "name": iname,
                "url": canonical,
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Famral Cutoff", "item": f"{BASE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": "Institutes", "item": f"{BASE_URL}/institutes/"},
                    {"@type": "ListItem", "position": 3, "name": iname, "item": canonical},
                ],
            },
        ]

        # Embed compact records for interactive filtering on this institute page
        compact_recs = [
            [r["c"], r["y"], r["p"], r["q"], r["cat"], r["g"], r["o1"], r["c1"], r["oF"], r["cF"], r["rf"]]
            for r in records
        ]

        inst_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#0f6cbd">
<link rel="canonical" href="{esc(canonical)}">
<link rel="icon" href="{FAVICON}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Famral Cutoff">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canonical)}">
<script type="application/ld+json">
{json.dumps(schema, indent=2)}
</script>
<link rel="stylesheet" href="/assets/css/site.css?v=20261227">
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-P9H9FV83"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
</head>
<body>

<header class="top">
  <div class="bar">
    <a class="brand" href="/">Famral <span>Cutoff</span></a>
    <nav aria-label="Primary navigation">
      <a href="/josaa/">JoSAA</a>
      <a href="/csab/">CSAB</a>
      <a href="/institutes/" aria-current="page">Institutes</a>
      <a href="https://www.famral.com/">famral.com</a>
      <a href="https://tools.famral.com/">Tools</a>
    </nav>
  </div>
</header>

<section class="hero">
  <div>
    <nav class="crumb" aria-label="Breadcrumb"><a href="/">Famral Cutoff</a> / <a href="/institutes/">Institutes</a> / <span>{esc(iname)}</span></nav>
    <h1>{esc(iname)}</h1>
    <p>{esc(itype_label)} · {len(inst_obj['branches'])} academic branches · Branch-wise JoSAA &amp; CSAB opening and closing ranks with historical comparisons.</p>
  </div>
  <div class="hero-actions">
    <button class="btn primary" id="inst-csv" type="button">Download CSV</button>
    {f'<a class="btn ghost" href="/josaa/{j_years[0]}?q={esc(iname.split("(")[0].strip())}">Open in JoSAA {j_years[0]}</a>' if j_years else ''}
    {f'<a class="btn ghost" href="/csab/{c_years[0]}?q={esc(iname.split("(")[0].strip())}">Open in CSAB {c_years[0]}</a>' if c_years else ''}
  </div>
</section>

<main>
  <section class="card info-strip" aria-label="Institute metadata">
    <div class="info-items">
      <span><strong>Institute Type:</strong> {esc(itype_label)}</span>
      <span><strong>JoSAA Years:</strong> {esc(', '.join(map(str, j_years)) if j_years else 'None')}</span>
      <span><strong>CSAB Special Years:</strong> {esc(', '.join(map(str, c_years)) if c_years else 'Not applicable')}</span>
      <span><strong>Updated:</strong> {LAST_UPDATED}</span>
    </div>
  </section>

  <h2>Historical Closing Rank Comparison ({COUNSELLING_META[hist_counselling]['short']} · OPEN · Gender-Neutral)</h2>
  <div class="card scroller" style="margin-bottom:24px">
    <table>
      <thead>
        <tr>
          <th>Branch</th>
          <th>Quota</th>
          {''.join(f'<th class="num">{y} Closing</th>' for y in hist_years)}
        </tr>
      </thead>
      <tbody>
        {''.join(hist_rows_html) if hist_rows_html else '<tr><td colspan="4" class="dash">No OPEN Gender-Neutral records available.</td></tr>'}
      </tbody>
    </table>
  </div>

  <h2>All Branch &amp; Category Cutoffs</h2>
  <section class="card filters" aria-label="Institute cutoff filters">
    <div class="row-selects">
      <div class="field"><label for="i-c">Counselling</label><select id="i-c"></select></div>
      <div class="field"><label for="i-y">Year</label><select id="i-y"></select></div>
      <div class="field"><label for="i-q">Search branch</label><input id="i-q" type="search" placeholder="e.g. Computer Science" autocomplete="off"></div>
      <div class="field"><label for="i-quota">Quota</label><select id="i-quota"></select></div>
      <div class="field"><label for="i-cat">Category</label><select id="i-cat"></select></div>
      <div class="field"><label for="i-gen">Gender</label><select id="i-gen"></select></div>
    </div>
  </section>

  <div class="meta" aria-live="polite"><span id="i-count">Showing {min(60, len(latest_recs))} of {len(latest_recs)} seats ({COUNSELLING_META[latest_c]['short']} {latest_y})</span></div>

  <div class="card scroller">
    <table>
      <thead>
        <tr class="groups">
          <th class="seat" colspan="4">Seat</th>
          <th class="sep" colspan="2">Round 1</th>
          <th class="sep" colspan="2">Final Round</th>
        </tr>
        <tr>
          <th>Program</th>
          <th>Quota</th>
          <th>Category</th>
          <th>Gender</th>
          <th class="num sep">Opening</th>
          <th class="num">Closing</th>
          <th class="num sep">Opening</th>
          <th class="num">Closing</th>
        </tr>
      </thead>
      <tbody id="i-body">
        {''.join(latest_preview)}
      </tbody>
    </table>
    <div class="empty" id="i-empty" hidden>No matching seats for the selected filters.</div>
  </div>

  <section class="card methodology">
    <h2>Rank Methodology</h2>
    <p>{esc(COUNSELLING_META['josaa']['methodology'])}</p>
    <p>{esc(COUNSELLING_META['csab']['methodology'])}</p>
  </section>
</main>

<footer>
  <div class="foot">
    <span>Data compiled from official JoSAA and CSAB releases.</span>
    <span><a href="/">Home</a> · <a href="/institutes/">All Institutes</a></span>
  </div>
</footer>

<script>
(function() {{
  var DATA = {json.dumps(compact_recs, separators=(',', ':'))};
  var fmt = new Intl.NumberFormat('en-IN');
  function esc(s) {{ return String(s).replace(/[&<>"]/g, function(c) {{ return {{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c]; }}); }}
  function fnum(v) {{ return v == null || v < 0 ? '<span class="dash">—</span>' : fmt.format(v); }}
  var cEl = document.getElementById('i-c'), yEl = document.getElementById('i-y'), qEl = document.getElementById('i-q'),
      qoEl = document.getElementById('i-quota'), caEl = document.getElementById('i-cat'), geEl = document.getElementById('i-gen');

  var cs = [...new Set(DATA.map(r => r[0]))];
  cEl.innerHTML = cs.map(c => '<option value="' + c + '">' + (c === 'josaa' ? 'JoSAA' : 'CSAB Special') + '</option>').join('');
  cEl.value = {json.dumps(latest_c)};

  function syncOptions() {{
    var c = cEl.value;
    var ys = [...new Set(DATA.filter(r => r[0] === c).map(r => r[1]))].sort((a, b) => b - a);
    yEl.innerHTML = ys.map(y => '<option value="' + y + '">' + y + '</option>').join('');
    var sub = DATA.filter(r => r[0] === c && r[1] === Number(yEl.value));
    var qos = [...new Set(sub.map(r => r[3]))].sort();
    var cas = [...new Set(sub.map(r => r[4]))].sort();
    var ges = [...new Set(sub.map(r => r[5]))].sort();
    qoEl.innerHTML = '<option value="">All quotas</option>' + qos.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('');
    caEl.innerHTML = '<option value="">All categories</option>' + cas.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('');
    geEl.innerHTML = '<option value="">All genders</option>' + ges.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('');
  }}

  function getFiltered() {{
    var c = cEl.value, y = Number(yEl.value), term = qEl.value.trim().toLowerCase(),
        qo = qoEl.value, ca = caEl.value, ge = geEl.value;
    return DATA.filter(r => r[0] === c && r[1] === y && (!qo || r[3] === qo) && (!ca || r[4] === ca) && (!ge || r[5] === ge) && (!term || r[2].toLowerCase().includes(term)));
  }}

  function render() {{
    var rows = getFiltered();
    document.getElementById('i-count').textContent = 'Showing ' + rows.length + ' seats (' + (cEl.value === 'josaa' ? 'JoSAA ' : 'CSAB ') + yEl.value + ')';
    document.getElementById('i-empty').hidden = rows.length > 0;
    document.getElementById('i-body').innerHTML = rows.slice(0, 300).map(r =>
      '<tr><td class="prog"><span class="name">' + esc(r[2]) + '</span></td>' +
      '<td class="nowrap">' + esc(r[3]) + '</td><td class="nowrap">' + esc(r[4]) + '</td><td class="nowrap">' + esc(r[5] === 'Gender-Neutral' ? 'Gender-neutral' : r[5]) + '</td>' +
      '<td class="num sep">' + fnum(r[6]) + '</td><td class="num">' + fnum(r[7]) + '</td>' +
      '<td class="num sep">' + fnum(r[8]) + '</td><td class="num">' + fnum(r[9]) + '</td></tr>'
    ).join('');
  }}

  cEl.addEventListener('change', function() {{ syncOptions(); render(); }});
  [yEl, qoEl, caEl, geEl].forEach(el => el.addEventListener('change', render));
  qEl.addEventListener('input', render);

  document.getElementById('inst-csv').addEventListener('click', function() {{
    var rows = getFiltered();
    var lines = ['Counselling,Year,Program,Quota,Category,Gender,R1 Opening,R1 Closing,Final Opening,Final Closing'];
    rows.forEach(r => lines.push([r[0].toUpperCase(), r[1], '"' + r[2].replace(/"/g, '""') + '"', r[3], r[4], r[5], r[6] < 0 ? '' : r[6], r[7] < 0 ? '' : r[7], r[8] < 0 ? '' : r[8], r[9] < 0 ? '' : r[9]].join(',')));
    var blob = new Blob(['\\uFEFF' + lines.join('\\r\\n')], {{ type: 'text/csv;charset=utf-8;' }});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '{slug}-cutoffs.csv';
    a.click();
  }});

  syncOptions();
  render();
}})();
</script>
</body>
</html>
"""
        with open(f"institutes/{slug}.html", "w", encoding="utf-8") as f:
            f.write(inst_html)

    # Build /institutes/index.html
    cards_html = []
    for x in inst_list:
        j_str = f"JoSAA: {', '.join(map(str, sorted(x['josaaYears'], reverse=True)))}" if x["josaaYears"] else ""
        c_str = f"CSAB: {', '.join(map(str, sorted(x['csabYears'], reverse=True)))}" if x["csabYears"] else ""
        search_txt = f"{x['name']} {x['typeLabel']} {j_str} {c_str}".lower()
        cards_html.append(
            f'<article class="card dataset-card inst-card" data-type="{esc(x["type"])}" data-search="{esc(search_txt)}">'
            f'<h3><a href="/institutes/{x["slug"]}">{esc(x["name"])}</a></h3>'
            f'<ul class="tags"><li class="tag">{esc(x["typeLabel"])}</li><li class="tag neutral">{len(x["branches"])} branches</li></ul>'
            f'<p class="card-meta">{esc(" · ".join(p for p in [j_str, c_str] if p))}</p>'
            f'<div class="actions"><a class="btn sm primary" href="/institutes/{x["slug"]}">View cutoffs</a></div>'
            f'</article>'
        )

    dir_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>IIT, NIT, IIIT &amp; GFTI Institute Cutoffs Directory | Famral Cutoff</title>
<meta name="description" content="Browse {len(inst_list)} IITs, NITs, IIITs and GFTIs with branch-wise JoSAA and CSAB opening and closing ranks and historical comparisons.">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#0f6cbd">
<link rel="canonical" href="{BASE_URL}/institutes/">
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="/assets/css/site.css?v=20261227">
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-P9H9FV83"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
</head>
<body>
<header class="top">
  <div class="bar">
    <a class="brand" href="/">Famral <span>Cutoff</span></a>
    <nav aria-label="Primary navigation">
      <a href="/josaa/">JoSAA</a>
      <a href="/csab/">CSAB</a>
      <a href="/institutes/" aria-current="page">Institutes</a>
      <a href="https://www.famral.com/">famral.com</a>
      <a href="https://tools.famral.com/">Tools</a>
    </nav>
  </div>
</header>

<section class="hero">
  <div>
    <nav class="crumb" aria-label="Breadcrumb"><a href="/">Famral Cutoff</a> / <span>Institutes</span></nav>
    <h1>Institute-wise JoSAA &amp; CSAB cutoffs</h1>
    <p>Browse all {len(inst_list)} participating IITs, NITs, IIITs and GFTIs. Open any institute page for branch-wise cutoffs and historical comparisons.</p>
  </div>
</section>

<main>
  <section class="card filters" aria-label="Filter institutes">
    <div class="row-selects">
      <div class="field"><label for="d-q">Search institute name</label><input id="d-q" type="search" placeholder="e.g. NIT Trichy, IIT Bombay, IIIT Hyderabad" autocomplete="off"></div>
      <div class="field"><label for="d-t">Institute type</label>
        <select id="d-t">
          <option value="">All types</option>
          <option value="IIT">IIT</option>
          <option value="NIT">NIT</option>
          <option value="3IT">IIIT</option>
          <option value="CFI">Other GFTI</option>
        </select>
      </div>
    </div>
  </section>
  <div class="meta"><span id="d-count">Showing {len(inst_list)} institutes</span></div>
  <div class="grid" id="d-grid">
    {''.join(cards_html)}
  </div>
  <div class="empty-box" id="d-empty">No institute matches your search.</div>
</main>

<footer>
  <div class="foot">
    <span>Data compiled from official JoSAA and CSAB releases.</span>
    <span><a href="/">Home</a> · <a href="/josaa/">JoSAA</a> · <a href="/csab/">CSAB</a></span>
  </div>
</footer>

<script>
(function() {{
  var q = document.getElementById('d-q'), t = document.getElementById('d-t'),
      cards = [...document.querySelectorAll('.inst-card')], empty = document.getElementById('d-empty'),
      count = document.getElementById('d-count');
  function filter() {{
    var term = q.value.trim().toLowerCase(), tv = t.value, shown = 0;
    cards.forEach(c => {{
      var hit = (!tv || c.dataset.type === tv) && (!term || c.dataset.search.includes(term));
      c.hidden = !hit;
      if (hit) shown++;
    }});
    count.textContent = 'Showing ' + shown + ' institutes';
    empty.style.display = shown ? 'none' : 'block';
  }}
  q.addEventListener('input', filter);
  t.addEventListener('change', filter);
}})();
</script>
</body>
</html>
"""
    with open("institutes/index.html", "w", encoding="utf-8") as f:
        f.write(dir_html)

    return inst_list


def build_sitemap():
    urls = [
        (f"{BASE_URL}/", LAST_UPDATED),
        (f"{BASE_URL}/josaa/", LAST_UPDATED),
        (f"{BASE_URL}/csab/", LAST_UPDATED),
        (f"{BASE_URL}/wbjee/", LAST_UPDATED),
        (f"{BASE_URL}/acpc/", LAST_UPDATED),
        (f"{BASE_URL}/bitsat/", LAST_UPDATED),
        (f"{BASE_URL}/ras/", LAST_UPDATED),
        (f"{BASE_URL}/ras/pre/", LAST_UPDATED),
        (f"{BASE_URL}/ras/mains/", LAST_UPDATED),
        (f"{BASE_URL}/upsc/", UPSC_UPDATED),
        (f"{BASE_URL}/upsc/cse/", UPSC_UPDATED),
    ]
    for c, y, _, _, _, _ in DATASETS:
        mod = UPSC_UPDATED if c == "upsc-cse" else LAST_UPDATED
        urls.append((f"{BASE_URL}/{URL_PREFIX.get(c, c)}/{y}", mod))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, mod in urls:
        lines.append(f"  <url><loc>{esc(loc)}</loc><lastmod>{mod}</lastmod></url>")
    lines.append("</urlset>")
    with open("sitemap.xml", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return len(urls)


def main():
    for counselling, year, json_path, html_path, rounds, has_prep in DATASETS:
        ds = load_normalized(json_path, rounds, has_prep)
        build_cutoff_page(counselling, year, ds, html_path, json_path)

    sitemap_count = build_sitemap()
    print(f"Built {len(DATASETS)} cutoff pages and sitemap.xml ({sitemap_count} URLs).")


if __name__ == "__main__":
    main()
