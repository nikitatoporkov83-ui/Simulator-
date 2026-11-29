#include <iostream>

int main() {
    int count{};
    if (!(std::cin >> count) || count < 0) {
        std::cout << "Invalid input\n";
        return 1;
    }
    std::cout << count * 10 << "\n";
}
