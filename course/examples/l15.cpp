#include <iostream>
#include <array>

int main() {
    std::array<int, 3> values{4, 5, 6};
    std::size_t index{3};
    if (index < values.size())
        std::cout << values[index] << "\n";
    else
        std::cout << "Out of range\n";
}
