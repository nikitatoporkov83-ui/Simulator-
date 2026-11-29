#include <iostream>

int inner(int x) { return x * 2; }
int outer(int x) { return inner(x) + 1; }

int main() {
    std::cout << outer(5) << "\n";
}
