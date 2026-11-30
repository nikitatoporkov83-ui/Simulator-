#include <iostream>
#include <cstdint>

int main() {
    constexpr std::int64_t start = 0x401020;
    constexpr std::int64_t length = 5;
    constexpr std::int64_t displacement = -0x15;
    constexpr auto target = start + length + displacement;
    std::cout << std::hex << "0x" << target << "\n";
}
