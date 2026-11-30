#include <iostream>
#include <cstdint>

int main() {
    const std::uint64_t before = 0x1122334455667788ULL;
    const std::uint64_t after = (before & ~0xffULL) | 0xaaULL;
    std::cout << std::hex << "0x" << after << "\n";
}
