#include <iostream>
#include <cstdint>

int main() {
    constexpr std::uint64_t rbp = 0x7fffffffe120ULL;
    constexpr std::uint64_t offset = 0x14;
    constexpr auto address = rbp - offset;
    std::cout << std::hex << "0x" << address << "\n";
}
