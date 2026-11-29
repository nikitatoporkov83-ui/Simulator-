#include <iostream>

struct Session {
    int minutes;
    int solved;
};

int main() {
    Session session{25, 3};
    std::cout << session.minutes << "\n";
}
