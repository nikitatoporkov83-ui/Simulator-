#include <iostream>

class Lesson {
    int minutes_;
public:
    explicit Lesson(int minutes) : minutes_{minutes} {}
    int minutes() const { return minutes_; }
};

int main() {
    Lesson lesson{15};
    std::cout << lesson.minutes() << "\n";
}
