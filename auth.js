const USERS_DB_KEY = 'devcareers_registered_users';
const SESSION_USER_KEY = 'devcareers_active_user';

let registeredUsers = JSON.parse(localStorage.getItem(USERS_DB_KEY)) || [];
let activeUser = JSON.parse(localStorage.getItem(SESSION_USER_KEY)) || null;

function renderLoginForm(role = 'seeker') {
    const isSeeker = role === 'seeker';
    const container = document.getElementById('authModalContent');
    
    container.innerHTML = `
        <div class="text-center mb-6">
            <div class="w-12 h-12 mx-auto rounded-full ${isSeeker ? 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'} flex items-center justify-center text-xl mb-2">
                <i class="fa-solid ${isSeeker ? 'fa-user' : 'fa-briefcase'}"></i>
            </div>
            <h3 class="text-2xl font-bold">Sign In as ${isSeeker ? 'Job Seeker' : 'Recruiter'}</h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm">Access your customized portal</p>
        </div>

        <form id="loginForm" class="space-y-4" onsubmit="handleUserLogin(event, '${role}')">
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input type="email" id="authEmail" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input type="password" id="authPassword" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div class="text-right">
                <button type="button" onclick="renderForgotPasswordForm('${role}')" class="text-sm text-blue-600 dark:text-blue-400 hover:underline">Forgot Password?</button>
            </div>
            <button type="submit" class="w-full ${isSeeker ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-900 hover:bg-gray-800'} text-white py-2.5 rounded-lg font-bold transition">
                Sign In
            </button>
        </form>

        <div class="mt-6 border-t dark:border-gray-700 pt-4 text-center text-sm text-gray-600 dark:text-gray-400">
            Don't have an account? 
            <button onclick="renderSignupForm('${role}')" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Create Account</button>
        </div>
        <div class="mt-4 text-center text-xs">
            <button onclick="renderRoleSelectionMenu()" class="text-gray-400 hover:text-gray-500"><i class="fa-solid fa-arrow-left-long"></i> Switch Role Selection</button>
        </div>
    `;
}

function renderSignupForm(role = 'seeker') {
    const container = document.getElementById('authModalContent');
    container.innerHTML = `
        <div class="text-center mb-6">
            <h3 class="text-2xl font-bold">Create ${role === 'seeker' ? 'Seeker' : 'Recruiter'} Account</h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm">Join the platform to unlock full features</p>
        </div>

        <form id="signupForm" class="space-y-4" onsubmit="handleUserSignup(event, '${role}')">
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name / Organization</label>
                <input type="text" id="regName" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                <input type="email" id="regEmail" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input type="password" id="regPassword" placeholder="Minimum 4 characters" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <button type="submit" class="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-bold transition">
                Register Now
            </button>
        </form>

        <div class="mt-6 border-t dark:border-gray-700 pt-4 text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account? 
            <button onclick="renderLoginForm('${role}')" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Sign In</button>
        </div>
    `;
}

function renderForgotPasswordForm(role = 'seeker') {
    const container = document.getElementById('authModalContent');
    container.innerHTML = `
        <div class="text-center mb-6">
            <h3 class="text-2xl font-bold">Recover Password</h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm">Verify registered email database records</p>
        </div>

        <form id="forgotForm" class="space-y-4" onsubmit="handlePasswordRecovery(event, '${role}')">
            <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Registered Email</label>
                <input type="email" id="recoverEmail" required class="w-full px-4 py-2 border dark:border-gray-600 dark:bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-bold transition">
                Find My Password
            </button>
        </form>

        <div class="mt-6 text-center text-sm">
            <button onclick="renderLoginForm('${role}')" class="text-blue-600 dark:text-blue-400 hover:underline">Back to Login</button>
        </div>
    `;
}

function renderRoleSelectionMenu() {
    const container = document.getElementById('authModalContent');
    container.innerHTML = `
        <div class="text-center mb-6">
            <div class="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xl mb-2">
                <i class="fa-solid fa-shield-halved"></i>
            </div>
            <h2 class="text-2xl font-bold mb-1">Welcome to DevCareers</h2>
            <p class="text-gray-500 dark:text-gray-400 text-sm">Please pick your target portal type</p>
        </div>
        <div class="space-y-3">
            <button onclick="renderLoginForm('seeker')" class="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                <i class="fa-solid fa-user"></i> Sign In as Job Seeker
            </button>
            <button onclick="renderLoginForm('recruiter')" class="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition flex items-center justify-center gap-2">
                <i class="fa-solid fa-briefcase"></i> Sign In as Recruiter
            </button>
        </div>
    `;
}

function handleUserSignup(e, role) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;

    if (password.length < 4) {
        alert("Security restriction: Password must be at least 4 characters long.");
        return;
    }

    const userExists = registeredUsers.some(u => u.email === email && u.role === role);
    if (userExists) {
        alert("Account already exists with this email address for this user role.");
        return;
    }

    const newUser = { name, email, password, role };
    registeredUsers.push(newUser);
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(registeredUsers));

    alert("Registration Successful! Proceeding to Login.");
    renderLoginForm(role);
}

function handleUserLogin(e, role) {
    e.preventDefault();
    const email = document.getElementById('authEmail').value.trim().toLowerCase();
    const password = document.getElementById('authPassword').value;

    const matchedUser = registeredUsers.find(u => u.email === email && u.password === password && u.role === role);

    if (!matchedUser) {
        alert("Invalid Email or Password combination. Please re-check credentials.");
        return;
    }

    activeUser = { name: matchedUser.name, email: matchedUser.email, role: matchedUser.role };
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(activeUser));

    closeModal('authModal');
    alert(`Welcome back, ${activeUser.name}!`);
    if (typeof render === "function") render();
}

function handlePasswordRecovery(e, role) {
    e.preventDefault();
    const email = document.getElementById('recoverEmail').value.trim().toLowerCase();
    const account = registeredUsers.find(u => u.email === email && u.role === role);

    if (!account) {
        alert("No registered matching account found under this email address.");
        return;
    }

    alert(`[Password Recovery Engine]\nAccount Owner: ${account.name}\nYour Password is: ${account.password}`);
    renderLoginForm(role);
}

function runLogoutSequence() {
    activeUser = null;
    localStorage.removeItem(SESSION_USER_KEY);
    alert("Logged out of session profiles cleanly.");
    if (typeof render === "function") render();
}

renderRoleSelectionMenu();