#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>

int main() {
    std::vector<int> minutes{20, 30, 40};
    if (minutes.empty() || std::any_of(minutes.begin(), minutes.end(),
        [](int n) { return n < 0; })) return 1;
    long long total = std::accumulate(minutes.begin(), minutes.end(), 0LL);
    double average = static_cast<double>(total) / minutes.size();
    std::cout << "Total: " << total << "\nAverage: " << average << "\n";
}
