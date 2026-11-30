#include <iostream>

int checksum(int value) {
    return value + 7;
}

int inspect(int value) {
    return checksum(value);
}

int main() {
    std::cout << inspect(5) << "\n";
}
