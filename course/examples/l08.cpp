#include <iostream>

int main() {
    int n{3};
    while (n > 0) {
        std::cout << n;
        --n;
    }
    std::cout << "\n";
}
