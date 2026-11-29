#include <iostream>
#include <vector>

int main() {
    std::vector<unsigned char> bytes{0x43, 0x50, 0x01};
    if (bytes.size() < 3) {
        std::cout << "Too short\n";
        return 1;
    }
    if (bytes[0] == 0x43 && bytes[1] == 0x50)
        std::cout << "Version " << static_cast<unsigned>(bytes[2]) << "\n";
}
