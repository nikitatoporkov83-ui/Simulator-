#include <iostream>

int main() {
    int total = 0;
    for (unsigned index = 0; index < 5; ++index) {
        total += static_cast<int>(index);
    }
    std::cout << total << "\n";
}
