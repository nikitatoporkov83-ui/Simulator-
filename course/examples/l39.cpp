#include <iostream>

int main() {
    unsigned value{42};
    unsigned key{13};
    unsigned encoded = value ^ key;
    unsigned decoded = encoded ^ key;
    std::cout << decoded << "\n";
}
