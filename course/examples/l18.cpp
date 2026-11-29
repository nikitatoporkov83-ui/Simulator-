#include <iostream>

int main() {
    int value{42};
    int* pointer = nullptr;
    pointer = &value;
    if (pointer != nullptr)
        std::cout << *pointer << "\n";
}
