#include <iostream>

int main() {
    int solved{7};
    int days{2};
    std::cout << "Average: "
              << static_cast<double>(solved) / days << "\n";
}
