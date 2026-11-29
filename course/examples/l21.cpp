#include <iostream>

class Counter {
    int value_{0};
public:
    void add() { ++value_; }
    int get() const { return value_; }
};

int main() {
    Counter counter;
    counter.add();
    std::cout << counter.get() << "\n";
}
