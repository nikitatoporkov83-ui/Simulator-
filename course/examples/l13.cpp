#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores{10, 20};
    scores.push_back(30);
    std::cout << scores.size() << " " << scores.back() << "\n";
}
