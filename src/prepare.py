"""Read the public log once and keep only the last 22 days on disk locally."""

import sys, hashlib, json
from pathlib import Path
from zipfile import ZipFile
import pandas as pd

root = Path(__file__).resolve().parents[1]
zpath = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / "tmall.zip"
with zpath.open("rb") as f:
    digest = hashlib.file_digest(f, "sha256").hexdigest()
cols = ["user_id", "seller_id", "item_id", "cat_id", "time_stamp", "action_type"]
n = 0
with ZipFile(zpath) as z:
    with (
        z.open("tmall_user_log_.csv") as file,
        (root / "data/window.csv").open("w", newline="") as out,
    ):
        for part in pd.read_csv(file, usecols=cols, dtype="int32", chunksize=750000):
            part.loc[part.time_stamp.between(1021, 1111), cols].to_csv(
                out, index=False, header=not n
            )
            n += len(part)
(root / "data/source.json").write_text(
    json.dumps(dict(rows=n, sha256=digest)), encoding="utf8"
)
print(n, digest)
