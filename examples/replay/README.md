# RV-01 · 传感器数据回放

用标准输入和输出连接两个进程。Python 从 CSV 读取传感器记录，检查时序，再把坐标送入 C++，最后逐行比较两种语言的计算结果。全部输入是合成数据，无需机器人。

## 运行

在 Linux 或 macOS 的终端进入本目录，准备 Python 3.8+、CMake 3.16+ 和支持 C++17 的编译器。

```sh
cmake -S . -B build
cmake --build build
python3 compare.py ./build/replay
(cd build && ctest --output-on-failure)
```

没有 CMake 时，可以直接编译。

```sh
c++ -std=c++17 replay.cpp -o replay
python3 compare.py ./replay
```

## 读懂输入

时间戳以毫秒表示，传感器原点和基座原点重合。局部点用毫米表示，偏航角用度表示，逆时针为正。基座固定在地图 (1, 1) 米处。先旋转局部点，再加上基座平移。

默认的 4 帧应输出三个间隔 10、10、20 ms，第一帧的地图位置是 (1, 3) 米。最后一段超过 15 ms，说明出现异常间隔。单看间隔还无法区分漏采和时间抖动。

## 动手排错

1. 在独立的练习目录用 Git 记录起始文件。可用 `git init`、`git add README.md sensor.csv replay.cpp compare.py CMakeLists.txt` 和 `git commit -m "Baseline replay"`。已经在 RoboVellum 工作树中时跳过初始化。
2. 将第二行数据的角度改为 90，先手算新位置，再运行对比。用 `git diff -- sensor.csv` 核对改动。
3. 只在 C++ 中将角度取反，重新构建并观察首次报错的时间戳。改回后再次运行。两种实现一致只说明相互吻合，因此还需要独立手算的基准点。
4. 将 CSV 的最后一个时间戳改为 20，观察时序检查。改成 30，确认异常间隔消失。
