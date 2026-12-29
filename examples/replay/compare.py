"""用同一组原始数据，逐帧核对 C++ 与 Python 的地图坐标。"""
import csv
import math
from pathlib import Path
import subprocess
import sys


def to_map(x_mm, y_mm, degrees):
    r = math.radians(degrees)
    c, s = math.cos(r), math.sin(r)
    return (1 + (x_mm*c - y_mm*s)/1000,
            1 + (x_mm*s + y_mm*c)/1000)


def main():
    with Path(__file__).with_name("sensor.csv").open() as file:
        data = list(csv.DictReader(file))
    stamps = [int(row["ms"]) for row in data]
    dt = [b - a for a, b in zip(stamps, stamps[1:])]
    if not data or any(t <= 0 for t in dt):
        raise ValueError("输入不能为空，且时间戳必须严格递增")
    print("周期 (ms)", dt, "超过 15 ms 的间隔数", sum(t > 15 for t in dt))
    samples = [tuple(float(r[k]) for k in ("x_mm", "y_mm", "yaw_deg"))
               for r in data]
    raw = "".join(f"{x} {y} {yaw}\n" for x, y, yaw in samples)
    runner = subprocess.run([sys.argv[1]], input=raw, text=True,
                            capture_output=True, check=True)
    points = [tuple(map(float, line.split())) for line in runner.stdout.splitlines()]
    if len(points) != len(samples):
        raise ValueError("返回帧数不一致")
    for ms, sample, actual in zip(stamps, samples, points):
        expected = to_map(*sample)
        error = math.dist(expected, actual)
        if not math.isfinite(error) or error > 1e-8:
            raise ValueError((ms, expected, actual))
        print(f"{ms:3} ms  map={actual}  error={error:.2e} m")
    if math.dist(to_map(2000, 0, 90), (1, 3)) > 1e-8:
        raise ValueError("坐标轴约定错误")
    print("PASS", len(points), "frames")


if __name__ == "__main__":
    main()
