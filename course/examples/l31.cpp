#include <iostream>

int main() {
    unsigned flags{0b0101};
    unsigned mask{0b0100};
    std::cout << std::boolalpha << ((flags & mask) != 0) << "\n";
}
