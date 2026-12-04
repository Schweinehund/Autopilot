import sys, yaml, glob, os, json, re
# usage: python -I ruletable.py <dir> <out.json>
# <dir> is an mSCP checkout or this phase's saved sources/ directory; the baseline file and every rule YAML are found under it.
repo = sys.argv[1]
base_path = glob.glob(f"{repo}/**/cis_lvl1_macos_27.0.yaml", recursive=True)[0]
base = yaml.safe_load(open(base_path, encoding="utf-8"))
idx = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob(f"{repo}/**/*.y*ml", recursive=True)}
rows = []
for sec in base["profile"]:
    for rid in sec["rules"]:
        r = yaml.safe_load(open(idx[rid], encoding="utf-8"))
        plat = r.get("platforms", {}).get("macOS", {})
        enf = plat.get("enforcement_info", {}) or {}
        cis = (r.get("references", {}).get("cis", {}) or {}).get("benchmark", {}) or {}
        cis27 = cis.get("macos_27", []) if isinstance(cis, dict) else cis
        mc = r.get("mobileconfig_info") or []
        payload = []
        for p in mc:
            keys = []
            for kv in p.get("PayloadContent", []) or []:
                if isinstance(kv, dict):
                    for k, v in kv.items():
                        keys.append(f"{k}={json.dumps(v) if not isinstance(v,(dict,list)) else '{..}'}")
            payload.append(f"{p.get('PayloadType')}: " + ", ".join(keys))
        ddm = r.get("ddm_info")
        odv = r.get("odv") or {}
        # OS overrides: version keys under platforms.macOS whose mapping holds anything besides benchmarks
        os_over = sorted({str(k) for k, v in plat.items() if re.fullmatch(r"\d+\.\d+", str(k)) and isinstance(v, dict) and any(x != "benchmarks" for x in v)},
                         key=lambda s: tuple(int(n) for n in s.split(".")), reverse=True)
        rows.append(dict(section=sec["section"], id=rid, title=r.get("title","").strip(),
            cis=";".join(cis27) if cis27 else "", profile=" | ".join(payload),
            ddm=(ddm.get("declarationtype","") if isinstance(ddm,dict) else ""),
            check=bool((enf.get("check") or {}).get("shell")), fix=bool((enf.get("fix") or {}).get("shell")),
            odv=str(odv.get("cis_lvl1", odv.get("recommended",""))), os=os_over))
json.dump(rows, open(sys.argv[2],"w",encoding="utf-8"), indent=1)
from collections import Counter
print(len(rows), Counter(r["section"] for r in rows))
print("profile", sum(1 for r in rows if r["profile"]), "ddm", sum(1 for r in rows if r["ddm"]), "script-fix", sum(1 for r in rows if not r["profile"] and not r["ddm"] and r["fix"]), "no fix, no profile", sum(1 for r in rows if not r["profile"] and not r["ddm"] and not r["fix"]))
print("check shell", sum(1 for r in rows if r["check"]), "no check shell", sum(1 for r in rows if not r["check"]), "os 26.0", sum(1 for r in rows if "26.0" in r["os"]), "os 15.0", sum(1 for r in rows if "15.0" in r["os"]))
for r in rows: print(f'{r["id"]}\t{r["cis"]}\tP[{r["profile"]}]\tD[{r["ddm"]}]\tfix={r["fix"]}\tcheck={r["check"]}\tos={",".join(r["os"])}\todv={r["odv"]}')
