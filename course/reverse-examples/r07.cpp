#include <iostream>
#include <cstdint>
#include <iomanip>

int main() {
    const std::uint64_t before = 0xffffffffffffffffULL;
    const std::uint32_t eax = 42;
    const std::uint64_t after = eax;
    std::cout << std::hex << "0x" << std::setw(16) << std::setfill('0')
              << after << "\n";
    (void)before;
}
