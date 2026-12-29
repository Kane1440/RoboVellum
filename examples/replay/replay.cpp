#include <cmath>
#include <iomanip>
#include <iostream>
#include <utility>

// 平面旋转在前，地图坐标下的平移在后。基座位于 (1, 1) 米。
std::pair<double, double> to_map(double x_mm, double y_mm, double degrees) {
    const double angle = degrees * std::acos(-1.0) / 180.0;
    const double c = std::cos(angle), s = std::sin(angle);
    return {1 + (c * x_mm - s * y_mm) / 1000,
            1 + (s * x_mm + c * y_mm) / 1000};
}

int main() {
    double x, y, yaw;
    std::cout << std::fixed << std::setprecision(10);
    while (std::cin >> x >> y >> yaw) {
        const auto [mx, my] = to_map(x, y, yaw);
        std::cout << mx << ' ' << my << '\n';
    }
}
