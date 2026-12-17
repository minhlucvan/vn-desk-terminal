from pathlib import Path

import pytest

from app import registry


def test_all_sources_load_and_are_read_only():
    srcs = registry.load()
    assert "book" in srcs
    for s in srcs.values():
        registry.check_args(s.name, s.args)


@pytest.mark.parametrize("args", [
    ["order", "HPG"], ["tick"], ["inbox", "add", "x"], ["thesis", "amend", "T-1"], ["monthly", "build"],
    ["risk", "opportunity", "--record"], ["stock", "FPT", "--refresh"], ["news", "HPG"], ["event", "scan"],
    ["disclosures", "poll"], ["learn", "grade", "LOG"], ["fut", "order", "PB-x"],
])
def test_writes_are_refused(args):
    with pytest.raises(registry.RegistryError):
        registry.check_args("x", args)


def test_grade_is_allowed_top_level_only():
    registry.check_args("x", ["grade"])
    with pytest.raises(registry.RegistryError):
        registry.check_args("x", ["policy", "grade"])


def test_params_are_validated(tmp_path: Path):
    (tmp_path / "t.yml").write_text(
        "sources:\n  s: {args: 'stock {symbol}', params: {symbol: symbol}}\n"
        "  l: {args: 'liquidity show {layer}', params: {layer: [world, sbv]}}\n"
        "  o: {args: 'holders who --sym={symbol}', params: {symbol: symbol}}\n"
    )
    srcs = registry.load(tmp_path)
    assert srcs["s"].command({"symbol": "fpt"}) == ["stock", "FPT"]
    with pytest.raises(registry.RegistryError):
        srcs["s"].command({"symbol": "FPT; rm -rf"})
    with pytest.raises(registry.RegistryError):
        srcs["l"].command({"layer": "mars"})
    with pytest.raises(registry.RegistryError):
        srcs["s"].command({"other": "1"})
    assert srcs["o"].command({}) == ["holders", "who"]


def test_forbidden_entry_fails_load(tmp_path: Path):
    (tmp_path / "bad.yml").write_text("sources:\n  b: {args: 'order HPG 100'}\n")
    with pytest.raises(registry.RegistryError):
        registry.load(tmp_path)
