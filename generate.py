#!/usr/bin/env python3
"""generate.py – samlar EXAKT de meningar appen säger till stemmer.json,
byggda ur data.js precis som appen bygger dem."""
import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))

DUMP = r"""
global.window = {};
require('./public/data.js');
const DL = global.window.DL;
console.log(JSON.stringify(DL.allaMeningar()));
"""


def main():
    p = subprocess.run(["node", "-e", DUMP], cwd=HERE, capture_output=True, text=True)
    assert p.returncode == 0, p.stderr
    lines = json.loads(p.stdout)
    sedda, ut = set(), []
    for s in lines:
        if s and s not in sedda:
            sedda.add(s)
            ut.append(s)
    with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
        json.dump(ut, f, ensure_ascii=False, indent=1)
    fragor = sum(1 for s in ut if s.endswith("?"))
    print(f"{len(ut)} meningar -> stemmer.json ({fragor} frågor)")


main()
