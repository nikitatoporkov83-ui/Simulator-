#include <iostream>

int main() {
    int score{10};
    int* pointer = &score;
    *pointer = 20;
    std::cout << score << "\n";
}
