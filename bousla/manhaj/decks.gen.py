#!/usr/bin/env python3
"""قائمة العروض لزر «ارفع كل العروض» في لوحة المشرف. شغّله من bousla/ بعد إضافة عرض أو حذفه."""
import glob, json
ids = sorted(f[len("slides/web/"):-len(".json")] for f in glob.glob("slides/web/*.json") + glob.glob("slides/web/ar4/*.json"))
json.dump(ids, open("slides/decks.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(ids))
