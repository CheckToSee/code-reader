// Used by check_questions.py to print results, because C++'s standard library
// can't write JSON. It also includes everything the questions need.
#include <algorithm>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <unordered_map>
#include <variant>
#include <vector>

using namespace std;

string to_json(bool value) { return value ? "true" : "false"; }
string to_json(int value) { return to_string(value); }
string to_json(long long value) { return to_string(value); }
string to_json(const string& value) {
    string result = "\"";
    for (char ch : value) {
        if (ch == '"' || ch == '\\') result += '\\';
        result += ch;
    }
    return result + '"';
}

// Declared first so that lists and maps can contain each other.
template <typename T>
string to_json(const vector<T>& items);
template <typename K, typename V>
string to_json(const map<K, V>& items);

template <typename T>
string to_json(const vector<T>& items) {
    string result;
    for (const T& item : items) {
        if (!result.empty()) result += ",";
        result += to_json(item);
    }
    return "[" + result + "]";
}

// JSON keys are always text, so number keys get quotes added.
string to_key(int key) { return to_json(to_string(key)); }
string to_key(const string& key) { return to_json(key); }

template <typename K, typename V>
string to_json(const map<K, V>& items) {
    string result;
    for (const auto& [key, value] : items) {
        if (!result.empty()) result += ",";
        result += to_key(key) + ":" + to_json(value);
    }
    return "{" + result + "}";
}
