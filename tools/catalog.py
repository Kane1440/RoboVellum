"""Rebuild compact kinematic trees from the pinned URDF index, without ROS."""
import argparse
import hashlib
import json
import math
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CAT = ROOT / "src/catalog"


def vector(el, attr, default="0 0 0"):
    values = [float(x) for x in (el.get(attr, default) if el is not None else default).split()]
    if len(values) != 3 or not all(map(math.isfinite, values)):
        raise ValueError("invalid vector")
    return values


def parse(data, mars=False):
    if b"<!ENTITY" in data.upper() or b"<!DOCTYPE" in data.upper():
        raise ValueError("DTD")
    robot = ET.fromstring(data)
    links = {link.attrib["name"] for link in robot.findall("link")}
    if robot.tag != "robot" or len(links) != len(robot.findall("link")):
        raise ValueError("invalid links")
    edges = {}
    children = set()
    for joint in robot.findall("joint"):
        parent = joint.find("parent").attrib["link"]
        child = joint.find("child").attrib["link"]
        if child in children or not {parent, child} <= links:
            raise ValueError("invalid topology")
        edges.setdefault(parent, []).append((child, joint))
        children.add(child)
    root, = links - children
    joints = []
    queue = [(root, -1)]
    for parent, index in queue:
        for child, joint in edges.get(parent, []):
            joint_type = joint.get("type")
            # JPL's MHS camera has no joint type. Keep it rigidly attached.
            if mars and not joint_type and joint.get("name") == "MHS_NAVCAM":
                joint_type = "fixed"
            kind = {"floating": "F", "planar": "F", "fixed": "F", "revolute": "R", "continuous": "C",
                    "prismatic": "P"}[joint_type]
            origin = joint.find("origin")
            row = [index, child, joint.attrib["name"], kind,
                   vector(origin, "xyz"), vector(origin, "rpy")]
            if kind != "F":
                axis = vector(joint.find("axis"), "xyz", "1 0 0")
                if not any(axis):
                    raise ValueError("invalid axis")
                row.append(axis)
                limit = joint.find("limit")
                if kind != "C" and limit is not None and "lower" in limit.attrib and "upper" in limit.attrib:
                    low, high = float(limit.get("lower")), float(limit.get("upper"))
                    if not (math.isfinite(low) and math.isfinite(high) and low <= high):
                        raise ValueError("invalid limits")
                    # Wheel joints sometimes use huge placeholders for unlimited travel.
                    if max(abs(low), abs(high)) * (1000 if kind == "P" else 180 / math.pi) <= 1e6:
                        row.extend([low, high])
            queue.append((child, len(joints)))
            joints.append(row)
    if not joints or len(queue) != len(links):
        raise ValueError("disconnected tree")
    return {"root": root, "joints": joints, **({"zDown": True} if mars else {}),
            "collisions": len(robot.findall("link/collision")),
            "meshes": len(robot.findall("link/visual/geometry/mesh")),
            "inertials": len(robot.findall("link/inertial")),
            "mimic": len(robot.findall("joint/mimic"))}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=ROOT / ".tmp/catalog/raw")
    cli.add_argument("--fetch", action="store_true", help="fetch absent URDFs from GitHub")
    args = cli.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    repos = json.loads((CAT / "sources.json").read_text())["repos"]
    models = json.loads((CAT / "models.json").read_text())

    def read(model):
        # Keep file indices stable: previously saved poses refer to them.
        for i in sorted(range(len(model["files"])), key=lambda i: i != model.get("preferred", 0)):
            repo, path, fmt, *override = model["files"][i]
            if fmt != "URDF":
                continue
            rev = (override or repos[repo])[0]
            if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo) or not re.fullmatch("[a-f0-9]{40}", rev):
                raise ValueError(repo)
            cache = args.cache / hashlib.sha1(f"{repo}@{rev}/{path}".encode()).hexdigest()
            if not cache.exists() and args.fetch:
                url = f"https://raw.githubusercontent.com/{repo}/{rev}/{quote(path)}"
                with urlopen(url, timeout=35) as resp:
                    data = resp.read(5_000_001)
                    if len(data) > 5_000_000:
                        raise ValueError(path)
                    cache.write_bytes(data)
            try:
                return model["id"], {"file": i, **parse(cache.read_bytes(), repo == "nasa-jpl/m2020-urdf-models")}
            except (ET.ParseError, ValueError, KeyError, AttributeError) as err:
                print(model["id"], path, err)
        return model["id"], None

    with ThreadPoolExecutor(6) as pool:
        rows = [(k, v) for k, v in pool.map(read, models) if v]
    lines = [json.dumps(k) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":"))
             for k, v in rows]
    (CAT / "trees.json").write_text("{\n" + ",\n".join(lines) + "\n}\n")
    print(len(rows), "kinematic trees from", len(models), "model entries")


if __name__ == "__main__":
    main()
