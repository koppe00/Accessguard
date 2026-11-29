"""Legt een versie vast: berekent de SHA-256 van app/index.html, werkt versies.json bij en bouwt de site opnieuw.
Gebruik: python3 tools/release.py           (versie uit APP_VERSIE in de app)
         python3 tools/release.py --check   (alleen controleren; exitcode 1 als versies.json niet klopt)"""
import hashlib, json, os, re, subprocess, sys, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "app", "index.html")
VF = os.path.join(ROOT, "versies.json")
data = open(APP, "rb").read()
sha = hashlib.sha256(data).hexdigest()
m = re.search(rb"const APP_VERSIE='([^']+)'", data)
versie = m.group(1).decode() if m else "onbekend"
vs = json.load(open(VF, encoding="utf-8")) if os.path.exists(VF) else {"bestand": "app/index.html", "actueel": None, "eerder": []}
if "--check" in sys.argv:
    a = vs.get("actueel") or {}
    fout = []
    if a.get("sha256") != sha: fout.append(f"SHA-256 van app/index.html ({sha}) staat niet in versies.json ({a.get('sha256')}). Draai tools/release.py.")
    if a.get("versie") != versie: fout.append(f"APP_VERSIE {versie} komt niet overeen met versies.json ({a.get('versie')}).")
    print("\n".join(fout) or f"Versie {versie} klopt: {sha}")
    sys.exit(1 if fout else 0)
a = vs.get("actueel")
if a and a.get("sha256") == sha:
    print(f"Ongewijzigd: versie {versie}, {sha}")
else:
    if a and a.get("versie") == versie:
        print(f"Let op: versie {versie} bestond al met een andere vingerafdruk; de oude waarde gaat naar 'eerder'.")
    if a: vs["eerder"] = [a] + vs.get("eerder", [])
    vs["actueel"] = {"versie": versie, "datum": datetime.date.today().isoformat(), "sha256": sha, "bytes": len(data)}
    json.dump(vs, open(VF, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Vastgelegd: versie {versie}, {sha}")
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "_build", "build.py")], check=True, stdout=subprocess.DEVNULL)
