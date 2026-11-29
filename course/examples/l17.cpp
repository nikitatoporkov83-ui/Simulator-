#include <iostream>

void increase(int& value) {
    ++value;
}

int main() {
    int score{10};
    increase(score);
    std::cout << score << "\n";
}
