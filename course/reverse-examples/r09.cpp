#include <iostream>

int main() {
    const unsigned byte = 0xfe;
    const int sign_extended = byte < 128 ? static_cast<int>(byte)
                                        : static_cast<int>(byte) - 256;
    const unsigned zero_extended = byte;
    std::cout << sign_extended << " " << zero_extended << "\n";
}
