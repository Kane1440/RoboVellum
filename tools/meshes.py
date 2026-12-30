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
import re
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
    existing = local.get(rev, CACHE / "trees" / (rev + ".json"))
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


@lru_cache(maxsize=8)
def upstream(repo, rev):
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo) or not re.fullmatch("[a-f0-9]{40}", rev):
        raise ValueError(repo)
    data = cached(CACHE / "upstream" / (rev + ".json"),
                  f"https://api.github.com/repos/{repo}/git/trees/{rev}?recursive=1")
    tree = json.loads(data)
    if tree["sha"] != rev or tree.get("truncated"):
        raise ValueError("Incomplete tree: " + repo)
    return {x["path"]: x["size"] for x in tree["tree"] if x["type"] == "blob"}


def hand_meshes(repo, rev, path, visuals):
    base = "/".join(path.split("/")[:3])
    manifest = json.loads(raw(repo, rev, base + "/meshes.json"))
    source, commit = manifest["repo"], manifest["commit"]
    sizes = upstream(source, commit)
    by_path = {x["path"]: x["source"] for x in manifest["files"]
               if sizes.get(x["source"]) == x["size"] and ".." not in x["source"].split("/")}
    return {"repo": source, "commit": commit,
            "paths": [by_path.get(posixpath.normpath(posixpath.join(
                posixpath.relpath(posixpath.dirname(path), base), v.get("filename", "")))) for v in visuals]}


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
    paths, stats, coverage = {}, Counter(), {}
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
            if repo == "whats-lab/RoboticsHandURDF_Assets" and visuals:
                entries[i] = hand_meshes(repo, rev, path, visuals)
                resolved = entries[i]["paths"]
            else:
                if rev != repos[repo][0]:
                    names = defaultdict(list)
                    for p in upstream(repo, rev):
                        names[posixpath.basename(p).lower()].append(p)
                else:
                    names = directory(repo, rev)
                resolved = [resolve(names, path, mesh.get("filename", "")) for mesh in visuals]
                if resolved:
                    parent = posixpath.dirname(path)
                    entries[i] = [posixpath.relpath(p, parent) if p else None for p in resolved]
            if i == trees.get(mid, {}).get("file"):
                # This checks references, not network availability or successful decoding.
                geometry = urdf.findall("link/visual/geometry")
                primitives = sum(g.tag in ("box", "cylinder", "sphere") for geo in geometry for g in geo)
                matched = sum(bool(p and p.lower().endswith((".obj", ".stl", ".dae", ".glb", ".gltf", ".3ds")))
                              for p in resolved)
                coverage[mid] = [primitives + matched, len(geometry)]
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
    (CAT / "coverage.json").write_text(json.dumps(coverage, separators=(",", ":")) + "\n")
    print(stats)
