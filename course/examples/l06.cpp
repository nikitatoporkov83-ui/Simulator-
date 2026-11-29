#include <iostream>

int main() {
    int score{80};
    if (score >= 70) {
        std::cout << "Passed\n";
    } else {
        std::cout << "Try again\n";
    }
}
