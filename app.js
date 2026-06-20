const baselineJobs = [
    { id: 1, title: "Senior Frontend Engineer", company: "TechCorp", type: "Full-time", location: "Remote", salary: "$120k - $140k", desc: "Seeking a Frontend Expert proficient in React, Tailwind CSS, and system architecture to scale our platform UI.", logoBg: "bg-blue-100" },
    { id: 2, title: "Product Designer", company: "CreativeStudio", type: "Part-time", location: "New York, NY", salary: "$70k - $90k", desc: "Join our design squad to shape product workflows. Expert Figma design system control required.", logoBg: "bg-purple-100" }
];

let jobs = JSON.parse(localStorage.getItem('portal_jobs')) || baselineJobs;
let bookmarks = JSON.parse(localStorage.getItem('portal_bookmarks')) || [];
let showOnlyBookmarks = false;

const jobListingsContainer = document.getElementById('jobListings');
const jobCountEl = document.getElementById('jobCount');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterCheckboxes = document.querySelectorAll('#jobTypeFilters input');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const navAuthSection = document.getElementById('navAuthSection');

// --- THEME AND NAVIGATION ENGINE MANAGEMENT ---
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleIcon = document.getElementById('themeToggleIcon');

// Initialize Active Theme on Bootstrap
if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
    themeToggleIcon.className = "fa-solid fa-sun text-yellow-400";
} else {
    document.documentElement.classList.remove('dark');
    themeToggleIcon.className = "fa-solid fa-moon";
}

themeToggleBtn.addEventListener('click', () => {
    if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('color-theme', 'light');
        themeToggleIcon.className = "fa-solid fa-moon";
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('color-theme', 'dark');
        themeToggleIcon.className = "fa-solid fa-sun text-yellow-400";
    }
});

// Single Page View Router Engine Toggle
window.navigateTo = function(pageId) {
    document.querySelectorAll('.page-view').forEach(view => view.classList.add('hidden'));
    document.getElementById(`page-${pageId}`).classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function saveJobsData() {
    localStorage.setItem('portal_jobs', JSON.stringify(jobs));
    localStorage.setItem('portal_bookmarks', JSON.stringify(bookmarks));
}

function updateNavbarAuth() {
    if (!activeUser) {
        navAuthSection.innerHTML = `
            <button onclick="openAuthenticationPortal()" class="text-gray-700 dark:text-gray-300 hover:text-blue-600 font-medium transition">Sign In</button>
            <button onclick="interceptProtectedAction('recruiter')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium transition">Post a Job</button>
        `;
    } else if (activeUser.role === 'seeker') {
        navAuthSection.innerHTML = `
            <button id="viewBookmarksBtn" class="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium flex items-center gap-1 transition">
                <i class="${showOnlyBookmarks ? 'fa-solid text-blue-600' : 'fa-regular'} fa-bookmark"></i> Saved (${bookmarks.length})
            </button>
            <span class="text-sm bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-3 py-1.5 rounded-full font-semibold">
                Hi, ${activeUser.name}
            </span>
            <button onclick="runLogoutSequence()" class="text-red-500 hover:text-red-700 font-semibold text-sm transition"><i class="fa-solid fa-right-from-bracket"></i></button>
        `;
        document.getElementById('viewBookmarksBtn').addEventListener('click', () => {
            navigateTo('home');
            showOnlyBookmarks = !showOnlyBookmarks;
            render();
        });
    } else if (activeUser.role === 'recruiter') {
        navAuthSection.innerHTML = `
            <button onclick="openModal('postModal')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium transition">Post a Job</button>
            <span class="text-sm bg-gray-900 text-white dark:bg-gray-700 px-3 py-1.5 rounded-full font-semibold">
                Corp: ${activeUser.name}
            </span>
            <button onclick="runLogoutSequence()" class="text-red-500 hover:text-red-700 font-semibold text-sm transition"><i class="fa-solid fa-right-from-bracket"></i></button>
        `;
    }
}

window.interceptProtectedAction = function(targetRequiredRole) {
    if (activeUser && activeUser.role === targetRequiredRole) return true;
    openAuthenticationPortal();
    return false;
}

window.openAuthenticationPortal = function() {
    if (typeof renderRoleSelectionMenu === "function") renderRoleSelectionMenu(); 
    openModal('authModal');
}

function render() {
    updateNavbarAuth();
    const searchTerm = searchInput.value.toLowerCase();
    const selectedTypes = Array.from(filterCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
    
    if (searchTerm || selectedTypes.length > 0 || showOnlyBookmarks) {
        clearFiltersBtn.classList.remove('hidden');
    } else {
        clearFiltersBtn.classList.add('hidden');
    }

    const viewingBookmarksFiltered = (activeUser && activeUser.role === 'seeker') ? showOnlyBookmarks : false;
    const arrayDatasetSource = viewingBookmarksFiltered ? jobs.filter(j => bookmarks.includes(j.id)) : jobs;

    const filteredJobs = arrayDatasetSource.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm) || job.company.toLowerCase().includes(searchTerm);
        const matchesType = selectedTypes.length === 0 || selectedTypes.includes(job.type);
        return matchesSearch && matchesType;
    });

    jobCountEl.textContent = filteredJobs.length;
    jobListingsContainer.innerHTML = '';

    if (filteredJobs.length === 0) {
        jobListingsContainer.innerHTML = `
            <div class="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 w-full">
                <p class="text-gray-500 dark:text-gray-400 text-lg">No active jobs match criteria.</p>
            </div>`;
        return;
    }

    filteredJobs.forEach(job => {
        const seekerLogged = activeUser && activeUser.role === 'seeker';
        const bookmarkIconClass = bookmarks.includes(job.id) ? 'fa-solid text-blue-600' : 'fa-regular text-gray-400 hover:text-blue-600';
        
        const bookmarkButtonMarkup = seekerLogged ? `
            <button onclick="toggleBookmark(${job.id})" class="focus:outline-none p-1 text-sm">
                <i class="${bookmarkIconClass} fa-bookmark"></i>
            </button>
        ` : '';

        const card = document.createElement('div');
        card.className = "bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4";
        card.innerHTML = `
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 ${job.logoBg || 'bg-gray-100'} dark:bg-gray-700 rounded-xl flex items-center justify-center font-bold text-gray-700 dark:text-gray-200 shrink-0">
                    ${job.company.charAt(0)}
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <h3 onclick="openDetailsModal(${job.id})" class="font-bold text-lg text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition">${job.title}</h3>
                        ${bookmarkButtonMarkup}
                    </div>
                    <p class="text-gray-600 dark:text-gray-400 text-sm mb-2">${job.company} • ${job.location}</p>
                    <div class="flex flex-wrap gap-2">
                        <span class="px-3 py-1 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-full">${job.type}</span>
                        <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-semibold rounded-full">${job.salary}</span>
                    </div>
                </div>
            </div>
            <button onclick="openDetailsModal(${job.id})" class="bg-gray-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-600 transition w-full sm:w-auto">
                View Details
            </button>
        `;
        jobListingsContainer.appendChild(card);
    });
}

window.toggleBookmark = function(id) {
    if (!interceptProtectedAction('seeker')) return;
    if (bookmarks.includes(id)) {
        bookmarks = bookmarks.filter(bId => bId !== id);
    } else {
        bookmarks.push(id);
    }
    saveJobsData();
    render();
}

window.openDetailsModal = function(id) {
    const job = jobs.find(j => j.id === id);
    if(!job) return;

    const modalContent = document.getElementById('modalContent');
    let CTAButtonHTML = '';
    
    if (activeUser && activeUser.role === 'seeker') {
        CTAButtonHTML = `<button onclick="alert('Application Sent to ${job.company}!')" class="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg">Submit Application</button>`;
    } else if (activeUser && activeUser.role === 'recruiter') {
        CTAButtonHTML = `<button disabled class="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed py-3 rounded-xl font-bold">Recruiters Cannot Apply</button>`;
    } else {
        CTAButtonHTML = `<button onclick="closeModal('detailsModal'); interceptProtectedAction('seeker');" class="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg">Sign In to Apply</button>`;
    }

    modalContent.innerHTML = `
        <div class="flex items-center gap-4 mb-6">
            <div class="w-16 h-16 ${job.logoBg || 'bg-gray-100'} dark:bg-gray-700 rounded-2xl flex items-center justify-center text-2xl font-bold text-gray-700 dark:text-gray-200">
                ${job.company.charAt(0)}
            </div>
            <div>
                <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">${job.title}</h2>
                <p class="text-blue-600 dark:text-blue-400 font-medium">${job.company}</p>
            </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-xl mb-6 text-sm">
            <div><span class="text-gray-500 dark:text-gray-400">Location:</span> <strong class="block text-gray-800 dark:text-gray-200">${job.location}</strong></div>
            <div><span class="text-gray-500 dark:text-gray-400">Job Type:</span> <strong class="block text-gray-800 dark:text-gray-200">${job.type}</strong></div>
            <div><span class="text-gray-500 dark:text-gray-400">Salary Package:</span> <strong class="block text-gray-800 dark:text-gray-200">${job.salary}</strong></div>
        </div>

        <div class="mb-8">
            <h4 class="font-bold text-lg mb-2">Job Description</h4>
            <p class="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">${job.desc || 'No specific description provided.'}</p>
        </div>

        <div class="flex gap-4">${CTAButtonHTML}</div>
    `;
    openModal('detailsModal');
}

window.openModal = function(id) { document.getElementById(id).classList.remove('hidden'); }
window.closeModal = function(id) { document.getElementById(id).classList.add('hidden'); }

document.getElementById('jobForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!interceptProtectedAction('recruiter')) return;

    const bgColors = ['bg-blue-100', 'bg-purple-100', 'bg-green-100', 'bg-yellow-100', 'bg-red-100'];
    const randomBg = bgColors[Math.floor(Math.random() * bgColors.length)];

    const newJob = {
        id: Date.now(),
        title: document.getElementById('formTitle').value,
        company: document.getElementById('formCompany').value,
        type: document.getElementById('formType').value,
        salary: document.getElementById('formSalary').value,
        location: document.getElementById('formLocation').value,
        desc: document.getElementById('formDescription').value,
        logoBg: randomBg
    };

    jobs.unshift(newJob);
    saveJobsData();
    e.target.reset();
    closeModal('postModal');
    render();
});

window.resetToHome = function() { navigateTo('home'); showOnlyBookmarks = false; render(); }
searchBtn.addEventListener('click', render);
searchInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') render(); });
filterCheckboxes.forEach(cb => cb.addEventListener('change', render));
clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterCheckboxes.forEach(cb => cb.checked = false);
    showOnlyBookmarks = false;
    render();
});

document.addEventListener('DOMContentLoaded', render);