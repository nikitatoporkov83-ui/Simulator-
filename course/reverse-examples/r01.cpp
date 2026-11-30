#include <iostream>

int calibrate(int gain, int bias) {
    return gain * 3 + bias;
}

int main() {
    std::cout << calibrate(4, 7) << "\n";
}
