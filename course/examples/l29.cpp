#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> points{{"memory", 30}};
    auto it = points.find("memory");
    if (it != points.end()) std::cout << it->second << "\n";
}
