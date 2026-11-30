#include <iostream>
#include <cstdint>

int main() {
    constexpr std::uint64_t file_offset = 0x2000;
    constexpr std::uint64_t virtual_start = 0x402000;
    constexpr std::uint64_t string_address = 0x402034;
    const auto offset = file_offset + (string_address - virtual_start);
    std::cout << std::hex << "0x" << offset << "\n";
}
