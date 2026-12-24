"""Tmall: predict shortlist coverage using only seven days preceding each test day."""

from pathlib import Path
import sys
import json
import pandas as pd

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "src"))
from ecominsight.semantic import MetricRegistry
from ecominsight.analytics import driver_tree_decompose

reg = MetricRegistry.from_yaml(root / "configs/tmall.yaml")
tree = dict(metric="buyers", children=[dict(metric="leads"), dict(metric="conversion")])
out = json.loads((root / "data/source.json").read_text())
out["periods"] = {}
windows = [(1021, 1028), (1028, 1104), (1104, 1111)]


def run(df, start, end):
    assert df.seller_id.between(0, 99999).all()
    df["pair"] = df.user_id.astype("int64") * 100000 + df.seller_id
    warm = df[(df.time_stamp < end) & (df.action_type != 2)]
    results = df[(df.time_stamp == end) & (df.action_type == 2)]
    assert warm.time_stamp.nunique() == 7 and len(results)
    q = warm.groupby("pair", sort=False).agg(
        first=("time_stamp", "min"),
        last=("time_stamp", "max"),
        intent=("action_type", "max"),
    )
    q["repeat"] = (q["first"] != q["last"]).astype("int8")
    q["intent"] = (q.intent > 0).astype("int8")
    q["buy"] = q.index.isin(results.pair).astype("int8")
    q["id"] = q.index % 100000
    q["group"] = q.intent * 2 + q.repeat
    assert q.buy.sum() == results.pair.drop_duplicates().isin(q.index).sum()
    g = q.groupby("id").agg(
        n=("buy", "size"),
        buy=("buy", "sum"),
        intent=("intent", "sum"),
        repeat=("repeat", "sum"),
    )
    # Main category and most visited SKU are selected before seeing purchases.
    for col, name in [("cat_id", "cat"), ("item_id", "sku")]:
        count = (
            warm.groupby(["seller_id", col]).user_id.nunique().reset_index(name="uv")
        )
        top = count.loc[count.groupby("seller_id").uv.idxmax()].set_index("seller_id")
        g[name] = top[col]
        g[name + "UV"] = top.uv
        if name == "sku":
            leads = warm[warm.item_id == warm.seller_id.map(g.sku)].drop_duplicates(
                ["seller_id", "user_id"]
            )
            matches = leads.merge(
                results[["seller_id", "item_id", "user_id"]].drop_duplicates(),
                on=["seller_id", "item_id", "user_id"],
            )
            g["skuBuy"] = (
                matches.groupby("seller_id").size().reindex(g.index, fill_value=0)
            )
    g["id"] = g.index
    g.index.name = None
    assert (g.skuBuy <= g.buy).all()
    groups = q.groupby("group").buy.agg(["size", "sum"]).reindex(range(4), fill_value=0)
    daily = warm.groupby("time_stamp").pair.nunique()
    total = reg.compute_many(g, ["leads", "buyers", "conversion"])
    assert total["leads"] == len(q) and total["buyers"] == int(q.buy.sum())
    view = dict(
        total=total,
        users=int((q.index // 100000).nunique()),
        daily=daily.tolist(),
        dates=daily.index.tolist(),
        groups=groups.to_numpy().tolist(),
        shops=g.to_dict("records"),
    )
    print(end, len(df), total, len(g), view["groups"], flush=True)
    for k in ["n", "intent", "repeat"]:
        t = (
            g[g.n >= 100]
            .sort_values([k, "n", "id"], ascending=[False, False, True])
            .head(20)
        )
        print(k, len(t), t.buy.sum(), t.n.sum(), flush=True)
    # Date strings used solely for the engine's period comparison.
    g["event_time"] = pd.Timestamp("2014-" + str(end // 100) + "-" + str(end % 100))
    return view, g


f = pd.read_csv(root / "data/window.csv", dtype="int32")
assert set(f.action_type.unique()) <= {0, 1, 2, 3}
out["window"] = len(f)
prev = None
for start, end in windows:
    v, g = run(f[f.time_stamp.between(start, end)].copy(), start, end)
    if prev is not None:
        z = driver_tree_decompose(
            reg,
            pd.concat([prev, g]),
            tree,
            [str(g.event_time.iloc[0].date())] * 2,
            [str(prev.event_time.iloc[0].date())] * 2,
        )
        assert abs(z["reconciliation_error"]) < 0.001
        v["drivers"] = z["drivers"]
    prev = g
    out["periods"][end] = v
(root / "data/metrics.json").write_text(
    json.dumps(out, separators=(",", ":"), allow_nan=False), encoding="utf8"
)
