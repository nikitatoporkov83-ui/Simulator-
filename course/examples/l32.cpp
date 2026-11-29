#include <iostream>
#include <array>

int main() {
    std::array<unsigned char, 2> bytes{0x34, 0x12};
    unsigned value = static_cast<unsigned>(bytes[0])
        | (static_cast<unsigned>(bytes[1]) << 8);
    std::cout << value << "\n";
}
