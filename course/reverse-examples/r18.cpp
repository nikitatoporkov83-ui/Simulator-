#include <iostream>

int transform(int value, int delta) {
    return (value - delta) * 3;
}

int main() {
    std::cout << "LAB_OK " << transform(9, 2) << "\n";
}
