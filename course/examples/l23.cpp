#include <iostream>

class Progress {
    int done_{0};
public:
    bool try_set(int value) {
        if (value < 0) return false;
        done_ = value;
        return true;
    }
    int get() const { return done_; }
};

int main() {
    Progress progress;
    std::cout << std::boolalpha << progress.try_set(-2)
              << " " << progress.get() << "\n";
}
