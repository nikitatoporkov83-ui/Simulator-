#include <iostream>
#include <cmath>

int main() {
    double value = 0.1 + 0.2;
    bool close = std::abs(value - 0.3) < 1e-9;
    std::cout << std::boolalpha << close << "\n";
}
