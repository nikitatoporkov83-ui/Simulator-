#include <iostream>
#include <vector>
#include <stdexcept>

int main() {
    std::vector<int> values{1, 2};
    try {
        std::cout << values.at(5);
    } catch (const std::out_of_range&) {
        std::cout << "Invalid index\n";
    }
}
