"""Resolve URDF visual mesh paths against pinned repository trees; pack G1 for Pages."""
import argparse
from collections import defaultdict, Counter
from functools import lru_cache
import gzip
import json
import hashlib
from pathlib import Path, PurePosixPath
import posixpath
import struct
from urllib.parse import quote, unquote
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CAT = ROOT / "src/catalog"
CACHE = ROOT / ".tmp/catalog"
ASSETS = ROOT / "docs/assets"
repos = json.loads((CAT / "sources.json").read_text())["repos"]


def cached(path, url):
    if not path.exists():
        if not args.fetch:
            raise FileNotFoundError(path)
        path.parent.mkdir(exist_ok=True, parents=True)
        with urlopen(url, timeout=60) as response:
            path.write_bytes(response.read())
    return path.read_bytes()


def raw(repo, rev, path):
    key = hashlib.sha1((repo + "@" + rev + "/" + path).encode()).hexdigest()
    return cached(CACHE / "raw" / key,
                  f"https://raw.githubusercontent.com/{repo}/{rev}/{quote(path)}")


@lru_cache(maxsize=12)
def directory(repo, rev):
    base = CACHE / "trees" / repo.replace("/", "_")
    existing = local.get(rev, base.parent / (rev + ".json"))
    if not existing.exists() or json.loads(existing.read_bytes())["sha"] != rev:
        existing = base.parent / (rev + ".json")
    entries = cached(existing, f"https://api.github.com/repos/{repo}/git/trees/{rev}?recursive=1")
    names = defaultdict(list)
    for obj in json.loads(entries)["tree"]:
        p = obj["path"]
        if obj["type"] == "blob":
            names[posixpath.basename(p).lower()].append(p)
    return names


def resolve(names, path, uri):
    # Prefer the package or nearest containing directory. Do not guess on ties.
    uri = unquote(uri).replace(chr(92), "/")
    pkg = uri.startswith(("package://", "model://"))
    ref = uri.split("://", 1)[-1].strip("/")
    choices = names.get(posixpath.basename(ref).lower(), [])
    if not choices:
        return None
    bases = PurePosixPath(path).parents
    for base in bases:
        for tail in ([ref, ref.partition("/")[2]] if pkg else [ref]):
            p = posixpath.normpath(str(base / tail))
            if p in choices:
                return p
    if len(choices) == 1:
        return choices[0]
    def score(candidate):
        parts = candidate.lower().split("/")
        suffix = 0
        for x, y in zip(reversed(parts), reversed(ref.lower().split("/"))):
            if x != y:
                break
            suffix += 1
        common = posixpath.commonpath([path, candidate])
        return suffix, len(common), candidate.endswith(posixpath.basename(ref))
    best = max(choices, key=score)
    if sum(score(c) == score(best) for c in choices) == 1:
        return best
    return None


def pack(repo, rev, xml, paths):
    # Index identical float32 vertices without simplifying or quantizing faces.
    buf = bytearray(struct.pack("<I", len(xml)) + xml)
    buf.extend(bytes(-len(buf) % 4))
    for path in paths:
        stl = raw(repo, rev, path)
        count, = struct.unpack_from("<I", stl, 80)
        assert len(stl) == 84 + 50 * count
        vertices, indices = {}, bytearray()
        for triangle in range(count):
            start = 96 + triangle * 50
            for i in (start, start+12, start+24):
                index = vertices.setdefault(stl[i:i+12], len(vertices))
                indices.extend(struct.pack("<I", index))
        buf.extend(struct.pack("<II", len(vertices), count * 3))
        buf.extend(b"".join(vertices))
        buf.extend(indices)
    (ASSETS / "g1-v1.bin").write_bytes(gzip.compress(buf, compresslevel=6, mtime=0))
    (ASSETS / "unitree-license.txt").write_bytes(
        f"https://github.com/{repo}/tree/{rev}/robots/g1_description\n\n".encode()
        + raw(repo, rev, "LICENSE").rstrip() + b"\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    local = {json.loads(p.read_bytes())["sha"]:p for p in (CACHE / "trees").glob("*.json")}
    models = json.loads((CAT / "models.json").read_text())
    trees = json.loads((CAT / "trees.json").read_text())
    paths, stats = {}, Counter()
    for model in models:
        mid = model["id"]
        entries = {}
        for i, (repo, path, fmt, *override) in enumerate(model["files"]):
            if fmt != "URDF":
                continue
            rev = (override or repos[repo])[0]
            xml = raw(repo, rev, path)
            urdf = ET.fromstring(xml)
            visuals = urdf.findall("link/visual/geometry/mesh")
            # Older alternate revisions can still use the runtime relative resolver.
            if rev != repos[repo][0]:
                continue
            names = directory(repo, rev)
            resolved = [resolve(names, path, mesh.get("filename", "")) for mesh in visuals]
            if resolved:
                parent = posixpath.dirname(path)
                entries[i] = [posixpath.relpath(p, parent) if p else None for p in resolved]
            if i == trees.get(mid, {}).get("file"):
                stats["missing" if None in resolved else "resolved"] += 1
                if None in resolved:
                    print(mid, resolved.count(None), visuals[resolved.index(None)].get("filename"))
                if mid == "unitreeg1":
                    assert len(resolved) == 35 and all(resolved)
                    pack(repo, rev, xml, resolved)
        if entries:
            paths[mid] = entries
    lines = [json.dumps(k) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":"))
             for k, v in paths.items()]
    (CAT / "meshPaths.json").write_text("{\n" + ",\n".join(lines) + "\n}\n")
    print(stats)
