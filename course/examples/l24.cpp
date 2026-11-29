#include <iostream>

struct Lesson {
    virtual int points() const { return 10; }
    virtual ~Lesson() = default;
};
struct Practice : Lesson {
    int points() const override { return 20; }
};

int main() {
    Practice practice;
    const Lesson& lesson = practice;
    std::cout << lesson.points() << "\n";
}
