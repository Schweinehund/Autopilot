import sys, yaml, glob, os, json
repo = sys.argv[1]
base = yaml.safe_load(open(f"{repo}/src/mscp/data/baselines/macos/cis_lvl1_macos_27.0.yaml", encoding="utf-8"))
idx = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob(f"{repo}/src/mscp/data/rules/**/*.y*ml", recursive=True)}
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
        rows.append(dict(section=sec["section"], id=rid, title=r.get("title","").strip(),
            cis=";".join(cis27) if cis27 else "", profile=" | ".join(payload),
            ddm=(ddm.get("declarationtype","") if isinstance(ddm,dict) else ""),
            check=bool((enf.get("check") or {}).get("shell")), fix=bool((enf.get("fix") or {}).get("shell")),
            odv=str(odv.get("cis_lvl1", odv.get("recommended","")))))
json.dump(rows, open(sys.argv[2],"w",encoding="utf-8"), indent=1)
from collections import Counter
print(len(rows), Counter(r["section"] for r in rows))
print("profile", sum(1 for r in rows if r["profile"]), "ddm", sum(1 for r in rows if r["ddm"]), "script-fix", sum(1 for r in rows if not r["profile"] and not r["ddm"] and r["fix"]), "neither", sum(1 for r in rows if not r["profile"] and not r["ddm"] and not r["fix"]))
for r in rows: print(f'{r["id"]}\t{r["cis"]}\tP[{r["profile"]}]\tD[{r["ddm"]}]\tfix={r["fix"]}\todv={r["odv"]}')
