#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> scores{20, 70, 90};
    int limit{60};
    auto count = std::count_if(scores.begin(), scores.end(),
        [limit](int score) { return score > limit; });
    std::cout << count << "\n";
}
