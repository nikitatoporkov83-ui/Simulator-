#include <iostream>
#include <cstdint>

int main() {
    const std::int32_t signed_value = -1;
    const std::uint32_t unsigned_value = 0xffffffffu;
    std::cout << (signed_value > 1) << " "
              << (unsigned_value > 1u) << "\n";
}
