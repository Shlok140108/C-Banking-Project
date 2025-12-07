#include <iostream>
#include <fstream>
#include <string>
#include <sstream>

using namespace std;

// ==================== SETTINGS ====================

// You can change this:
const int MIN_BALANCE = 500;   // minimum rupees that must remain in account

// ==================== HELPER FUNCTIONS ====================

// Make filename for a user: "username.csv"
string getUserFileName(const string &username) {
    return username + ".csv";
}

// Check if a file exists
bool fileExists(const string &filename) {
    ifstream file(filename.c_str());
    return file.good();
}

// Save account data (password and balance) into CSV file: password,balance
bool saveAccount(const string &username, const string &password, int balance) {
    string filename = getUserFileName(username);
    ofstream out(filename.c_str());
    if (!out) {
        cout << "Error: Could not save account data.\n";
        return false;
    }
    // CSV format: password,balance
    out << password << "," << balance << endl;
    out.close();
    return true;
}

// Load account data from CSV file
// Returns true if loaded successfully and fills password & balance
bool loadAccount(const string &username, string &password, int &balance) {
    string filename = getUserFileName(username);
    ifstream in(filename.c_str());
    if (!in) {
        return false;
    }

    string line;
    if (!getline(in, line)) {
        return false;
    }

    // Split "password,balance"
    stringstream ss(line);
    string balanceStr;

    if (!getline(ss, password, ',')) return false;
    if (!getline(ss, balanceStr, ',')) return false;

    balance = stoi(balanceStr);
    return true;
}

// ==================== BANKING MENU AFTER LOGIN ====================

void bankingMenu(const string &username) {
    string password;
    int balance;

    // Load account data
    if (!loadAccount(username, password, balance)) {
        cout << "Error: Could not load account data.\n";
        return;
    }

    int choice;
    do {
        cout << "\n==============================\n";
        cout << " Welcome, " << username << "!\n";
        cout << "==============================\n";
        cout << "1. Check Balance\n";
        cout << "2. Deposit Money\n";
        cout << "3. Withdraw Money\n";
        cout << "4. Logout\n";
        cout << "Enter your choice: ";
        cin >> choice;

        if (choice == 1) {
            // Check balance
            cout << "\nYour current balance is: ₹" << balance << endl;

        } else if (choice == 2) {
            // Deposit
            int amount;
            cout << "\nEnter amount to deposit: ₹";
            cin >> amount;

            if (amount <= 0) {
                cout << "Amount must be greater than 0.\n";
            } else {
                balance += amount;
                cout << "₹" << amount << " deposited successfully!\n";
                cout << "New balance: ₹" << balance << endl;
                saveAccount(username, password, balance);
            }

        } else if (choice == 3) {
            // Withdraw
            int amount;
            cout << "\nEnter amount to withdraw: ₹";
            cin >> amount;

            if (amount <= 0) {
                cout << "Amount must be greater than 0.\n";
            } else if (amount > balance - MIN_BALANCE) {
                cout << "Withdrawal failed! You must keep at least ₹"
                     << MIN_BALANCE << " in your account.\n";
                cout << "Current balance: ₹" << balance << endl;
            } else {
                balance -= amount;
                cout << "₹" << amount << " withdrawn successfully!\n";
                cout << "New balance: ₹" << balance << endl;
                saveAccount(username, password, balance);
            }

        } else if (choice == 4) {
            cout << "\nLogging out...\n";
        } else {
            cout << "Invalid choice. Please try again.\n";
        }

    } while (choice != 4);
}

// ==================== SIGNUP FUNCTION ====================

void signupUser() {
    string username, password;

    cout << "\n===== SIGNUP =====\n";
    cout << "Choose a username (no spaces): ";
    cin >> username;

    string filename = getUserFileName(username);

    if (fileExists(filename)) {
        cout << "Username already exists! Try a different one.\n";
        return;
    }

    cout << "Choose a password: ";
    cin >> password;

    int startingBalance;
    cout << "Enter starting deposit (minimum ₹" << MIN_BALANCE << "): ₹";
    cin >> startingBalance;

    if (startingBalance < MIN_BALANCE) {
        cout << "You must deposit at least ₹" << MIN_BALANCE << " to open an account.\n";
        return;
    }

    if (saveAccount(username, password, startingBalance)) {
        cout << "\nAccount created successfully!\n";
        cout << "You can now login.\n";
    } else {
        cout << "Signup failed due to a file error.\n";
    }
}

// ==================== LOGIN FUNCTION ====================

void loginUser() {
    string username, passwordInput;

    cout << "\n===== LOGIN =====\n";
    cout << "Enter username: ";
    cin >> username;

    string filename = getUserFileName(username);

    if (!fileExists(filename)) {
        cout << "No such user found. Please signup first.\n";
        return;
    }

    string actualPassword;
    int balance;
    if (!loadAccount(username, actualPassword, balance)) {
        cout << "Error reading account file.\n";
        return;
    }

    cout << "Enter password: ";
    cin >> passwordInput;

    if (passwordInput == actualPassword) {
        cout << "\nLogin successful! 🎉\n";
        bankingMenu(username);
    } else {
        cout << "Incorrect password.\n";
    }
}

// ==================== MAIN FUNCTION ====================

int main() {
    int choice;

    do {
        cout << "\n====================================\n";
        cout << "        SIMPLE BANKING SYSTEM       \n";
        cout << "====================================\n";
        cout << "1. Signup\n";
        cout << "2. Login\n";
        cout << "3. Exit\n";
        cout << "Enter your choice: ";
        cin >> choice;

        if (choice == 1) {
            signupUser();
        } else if (choice == 2) {
            loginUser();
        } else if (choice == 3) {
            cout << "Exiting program. Goodbye!\n";
        } else {
            cout << "Invalid choice. Please try again.\n";
        }

    } while (choice != 3);

    return 0;
}
