#include <iostream>
#include <cstdlib>

int main() {
    if (std::getenv("SIM_MODE") != nullptr) {
        std::cout << "ACTIVE\n";
    } else {
        std::cout << "IDLE\n";
    }
}
