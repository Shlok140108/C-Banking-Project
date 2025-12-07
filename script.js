// ======================= SETTINGS =======================
const MIN_BALANCE = 500;

// LocalStorage key
const STORAGE_KEY = "bank_users";
const CURRENT_USER_KEY = "bank_current_user";

// ======================= HELPERS =======================

function loadUsers() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return {};
    try {
        return JSON.parse(data);
    } catch (e) {
        return {};
    }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function setCurrentUser(username) {
    localStorage.setItem(CURRENT_USER_KEY, username);
}

function getCurrentUser() {
    return localStorage.getItem(CURRENT_USER_KEY);
}

function clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

// ======================= UI FUNCTIONS =======================

function showMessage(element, text, type) {
    element.textContent = text;
    element.classList.remove("error", "success");
    if (type) element.classList.add(type);
}

function switchToDashboard(username) {
    const authSection = document.getElementById("auth-section");
    const dashboardSection = document.getElementById("dashboard-section");
    const nameSpan = document.getElementById("user-name");

    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    nameSpan.textContent = username;

    updateDashboard();
}

function switchToAuth() {
    const authSection = document.getElementById("auth-section");
    const dashboardSection = document.getElementById("dashboard-section");

    dashboardSection.classList.add("hidden");
    authSection.classList.remove("hidden");
}

// Update balance & transactions on dashboard
function updateDashboard() {
    const users = loadUsers();
    const username = getCurrentUser();
    if (!username || !users[username]) return;

    const user = users[username];

    // Update balance
    const balanceSpan = document.getElementById("user-balance");
    balanceSpan.textContent = "₹" + user.balance;

    // Update transaction table
    const tbody = document.getElementById("transactions-body");
    const noTrans = document.getElementById("no-transactions");
    tbody.innerHTML = "";

    if (!user.transactions || user.transactions.length === 0) {
        noTrans.style.display = "block";
        return;
    }

    noTrans.style.display = "none";

    user.transactions.forEach((t, index) => {
        const tr = document.createElement("tr");

        const tdIndex = document.createElement("td");
        tdIndex.textContent = index + 1;
        tr.appendChild(tdIndex);

        const tdType = document.createElement("td");
        tdType.textContent = t.type;
        tr.appendChild(tdType);

        const tdAmount = document.createElement("td");
        tdAmount.textContent = t.amount;
        tr.appendChild(tdAmount);

        const tdBalance = document.createElement("td");
        tdBalance.textContent = t.balanceAfter;
        tr.appendChild(tdBalance);

        const tdTime = document.createElement("td");
        tdTime.textContent = t.time;
        tr.appendChild(tdTime);

        tbody.appendChild(tr);
    });
}

// Add a transaction
function addTransaction(username, type, amount, balanceAfter) {
    const users = loadUsers();
    if (!users[username]) return;

    if (!users[username].transactions) {
        users[username].transactions = [];
    }

    const now = new Date();
    const timeString = now.toLocaleString();

    users[username].transactions.push({
        type,
        amount,
        balanceAfter,
        time: timeString
    });

    saveUsers(users);
}

// ======================= MAIN LOGIC =======================

document.addEventListener("DOMContentLoaded", () => {
    // Tabs
    const loginTab = document.getElementById("show-login");
    const signupTab = document.getElementById("show-signup");
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");

    // Forms
    const loginMessage = document.getElementById("login-message");
    const signupMessage = document.getElementById("signup-message");
    const depositMessage = document.getElementById("deposit-message");
    const withdrawMessage = document.getElementById("withdraw-message");

    // Dashboard
    const logoutBtn = document.getElementById("logout-btn");
    const depositForm = document.getElementById("deposit-form");
    const withdrawForm = document.getElementById("withdraw-form");

    // ========== TAB SWITCHING ==========
    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        signupTab.classList.remove("active");
        loginForm.classList.add("active");
        signupForm.classList.remove("active");
        showMessage(loginMessage, "", null);
        showMessage(signupMessage, "", null);
    });

    signupTab.addEventListener("click", () => {
        signupTab.classList.add("active");
        loginTab.classList.remove("active");
        signupForm.classList.add("active");
        loginForm.classList.remove("active");
        showMessage(loginMessage, "", null);
        showMessage(signupMessage, "", null);
    });

    // ========== SIGNUP ==========
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const username = document.getElementById("signup-username").value.trim();
        const password = document.getElementById("signup-password").value;
        const depositValue = document.getElementById("signup-deposit").value;
        const startingDeposit = parseInt(depositValue, 10);

        if (!username || !password || isNaN(startingDeposit)) {
            showMessage(signupMessage, "Please fill all fields correctly.", "error");
            return;
        }

        if (username.indexOf(" ") !== -1) {
            showMessage(signupMessage, "Username must not contain spaces.", "error");
            return;
        }

        if (startingDeposit < MIN_BALANCE) {
            showMessage(
                signupMessage,
                "Minimum starting deposit is ₹" + MIN_BALANCE + ".",
                "error"
            );
            return;
        }

        const users = loadUsers();
        if (users[username]) {
            showMessage(signupMessage, "Username already exists. Choose another.", "error");
            return;
        }

        users[username] = {
            password: password,
            balance: startingDeposit,
            transactions: []
        };

        // Initial transaction: "Account Opened"
        const now = new Date();
        users[username].transactions.push({
            type: "Account Opened",
            amount: startingDeposit,
            balanceAfter: startingDeposit,
            time: now.toLocaleString()
        });

        saveUsers(users);

        showMessage(signupMessage, "Account created successfully! You can login now.", "success");

        // Optional: switch to login tab
        signupForm.reset();
    });

    // ========== LOGIN ==========
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;

        const users = loadUsers();

        if (!users[username]) {
            showMessage(loginMessage, "No such user. Please signup first.", "error");
            return;
        }

        if (users[username].password !== password) {
            showMessage(loginMessage, "Incorrect password.", "error");
            return;
        }

        showMessage(loginMessage, "Login successful!", "success");
        setCurrentUser(username);
        switchToDashboard(username);
    });

    // ========== LOGOUT ==========
    logoutBtn.addEventListener("click", () => {
        clearCurrentUser();
        switchToAuth();
    });

    // ========== DEPOSIT ==========
    depositForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showMessage(depositMessage, "", null);

        const username = getCurrentUser();
        if (!username) return;

        let amount = parseInt(document.getElementById("deposit-amount").value, 10);
        if (isNaN(amount) || amount <= 0) {
            showMessage(depositMessage, "Amount must be greater than 0.", "error");
            return;
        }

        const users = loadUsers();
        const user = users[username];

        user.balance += amount;
        saveUsers(users);

        addTransaction(username, "Deposit", amount, user.balance);
        updateDashboard();

        showMessage(depositMessage, "₹" + amount + " deposited successfully!", "success");
        depositForm.reset();
    });

    // ========== WITHDRAW ==========
    withdrawForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showMessage(withdrawMessage, "", null);

        const username = getCurrentUser();
        if (!username) return;

        let amount = parseInt(document.getElementById("withdraw-amount").value, 10);
        if (isNaN(amount) || amount <= 0) {
            showMessage(withdrawMessage, "Amount must be greater than 0.", "error");
            return;
        }

        const users = loadUsers();
        const user = users[username];

        if (amount > user.balance - MIN_BALANCE) {
            showMessage(
                withdrawMessage,
                "You must keep at least ₹" + MIN_BALANCE + " in your account.",
                "error"
            );
            return;
        }

        user.balance -= amount;
        saveUsers(users);

        addTransaction(username, "Withdrawal", amount, user.balance);
        updateDashboard();

        showMessage(withdrawMessage, "₹" + amount + " withdrawn successfully!", "success");
        withdrawForm.reset();
    });

    // ========== AUTO-LOGIN IF USER ALREADY LOGGED IN ==========
    const existingUser = getCurrentUser();
    if (existingUser) {
        switchToDashboard(existingUser);
    }
});
