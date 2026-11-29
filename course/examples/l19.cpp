#include <iostream>

struct Guard {
    Guard() { std::cout << "open\n"; }
    ~Guard() { std::cout << "close\n"; }
};

int main() {
    {
        Guard guard;
        std::cout << "work\n";
    }
    std::cout << "done\n";
}
