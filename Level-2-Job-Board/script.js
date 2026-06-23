const defaultJobs = [
  {
    id: "job-1",
    title: "Frontend Developer",
    company: "NovaLabs",
    location: "Jaipur, India",
    category: "Development",
    type: "Full Time",
    salary: "₹4 - ₹6 LPA",
    logo: "NL",
    description: "Build responsive and modern web interfaces using HTML, CSS, JavaScript and React. Work with a collaborative product team.",
    requirements: ["Strong HTML, CSS and JavaScript", "Basic React knowledge", "Good communication skills"]
  },
  {
    id: "job-2",
    title: "UI/UX Designer",
    company: "PixelMint",
    location: "Remote",
    category: "Design",
    type: "Remote",
    salary: "₹3 - ₹5 LPA",
    logo: "PM",
    description: "Create user-friendly interfaces, wireframes and visual systems for web and mobile products.",
    requirements: ["Figma knowledge", "Understanding of UX principles", "Portfolio of design work"]
  },
  {
    id: "job-3",
    title: "Digital Marketing Intern",
    company: "GrowthSphere",
    location: "Delhi, India",
    category: "Marketing",
    type: "Internship",
    salary: "₹10,000/month",
    logo: "GS",
    description: "Support SEO, social media, content marketing and campaign reporting for a growing digital brand.",
    requirements: ["Basic SEO knowledge", "Social media understanding", "Good writing skills"]
  },
  {
    id: "job-4",
    title: "Data Analyst",
    company: "InsightCore",
    location: "Bengaluru, India",
    category: "Data",
    type: "Full Time",
    salary: "₹5 - ₹8 LPA",
    logo: "IC",
    description: "Analyze business data, prepare dashboards and turn numbers into useful insights.",
    requirements: ["Excel and SQL", "Basic Python knowledge", "Analytical thinking"]
  },
  {
    id: "job-5",
    title: "Business Development Executive",
    company: "OrbitWorks",
    location: "Mumbai, India",
    category: "Business",
    type: "Full Time",
    salary: "₹3 - ₹5 LPA",
    logo: "OW",
    description: "Build client relationships, identify opportunities and support revenue growth.",
    requirements: ["Communication skills", "Sales interest", "Confidence in presentations"]
  },
  {
    id: "job-6",
    title: "Web Development Intern",
    company: "CodeCraft Studio",
    location: "Remote",
    category: "Development",
    type: "Internship",
    salary: "₹8,000/month",
    logo: "CS",
    description: "Work on live web projects and learn frontend development with a supportive team.",
    requirements: ["HTML and CSS basics", "JavaScript fundamentals", "Willingness to learn"]
  }
];

const jobGrid = document.getElementById("jobGrid");
const jobSearch = document.getElementById("jobSearch");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");

const authModal = document.getElementById("authModal");
const jobDetailModal = document.getElementById("jobDetailModal");
const applyModal = document.getElementById("applyModal");
const postJobModal = document.getElementById("postJobModal");
const dashboardModal = document.getElementById("dashboardModal");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

let isSignupMode = false;
let selectedJobId = null;

function getPostedJobs() {
  return JSON.parse(localStorage.getItem("careerconnectJobs")) || [];
}

function savePostedJobs(jobs) {
  localStorage.setItem("careerconnectJobs", JSON.stringify(jobs));
}

function getAllJobs() {
  return [...getPostedJobs(), ...defaultJobs];
}

function getApplications() {
  return JSON.parse(localStorage.getItem("careerconnectApplications")) || [];
}

function saveApplications(applications) {
  localStorage.setItem("careerconnectApplications", JSON.stringify(applications));
}

function getSavedJobs() {
  return JSON.parse(localStorage.getItem("careerconnectSavedJobs")) || [];
}

function saveSavedJobs(jobs) {
  localStorage.setItem("careerconnectSavedJobs", JSON.stringify(jobs));
}

function openModal(modal) {
  modal.classList.add("show");
  document.body.classList.add("no-scroll");
}

function closeModal(modal) {
  modal.classList.remove("show");

  if (!document.querySelector(".modal.show")) {
    document.body.classList.remove("no-scroll");
  }
}

function showToast(message) {
  toastMessage.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function renderJobs() {
  const search = jobSearch.value.toLowerCase();
  const category = categoryFilter.value;
  const type = typeFilter.value;

  const jobs = getAllJobs().filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search) ||
      job.company.toLowerCase().includes(search) ||
      job.category.toLowerCase().includes(search) ||
      job.location.toLowerCase().includes(search);

    return matchesSearch &&
      (!category || job.category === category) &&
      (!type || job.type === type);
  });

  if (jobs.length === 0) {
    jobGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No jobs found</h3>
        <p>Try another search or filter.</p>
      </div>
    `;
    return;
  }

  const savedJobs = getSavedJobs();

  jobGrid.innerHTML = jobs.map((job) => {
    const isSaved = savedJobs.includes(job.id);

    return `
      <article class="job-card">
        <div class="job-card-top">
          <div class="company-logo">${job.logo}</div>
          <button class="save-job" data-id="${job.id}">
            <i class="${isSaved ? "fa-solid" : "fa-regular"} fa-bookmark"></i>
          </button>
        </div>

        <h3>${job.title}</h3>
        <p class="company-name">${job.company}</p>

        <div class="job-tags">
          <span>${job.category}</span>
          <span>${job.type}</span>
        </div>

        <div class="job-info">
          <span><i class="fa-solid fa-location-dot"></i>${job.location}</span>
          <span><i class="fa-solid fa-briefcase"></i>${job.type}</span>
        </div>

        <div class="job-card-footer">
          <span class="salary">${job.salary}</span>
          <button class="details-btn" data-id="${job.id}">
            Details <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".details-btn").forEach((button) => {
    button.addEventListener("click", () => showJobDetails(button.dataset.id));
  });

  document.querySelectorAll(".save-job").forEach((button) => {
    button.addEventListener("click", () => toggleSaveJob(button.dataset.id));
  });
}

function toggleSaveJob(jobId) {
  let saved = getSavedJobs();

  if (saved.includes(jobId)) {
    saved = saved.filter((id) => id !== jobId);
    showToast("Job removed from saved jobs");
  } else {
    saved.push(jobId);
    showToast("Job saved successfully!");
  }

  saveSavedJobs(saved);
  renderJobs();
}

function showJobDetails(jobId) {
  const job = getAllJobs().find((item) => item.id === jobId);

  if (!job) return;

  document.getElementById("jobDetailContent").innerHTML = `
    <div class="job-detail-head">
      <div class="job-detail-logo">${job.logo}</div>
      <div>
        <h2>${job.title}</h2>
        <p>${job.company} • ${job.location}</p>
      </div>
    </div>

    <div class="job-detail-meta">
      <span>${job.category}</span>
      <span>${job.type}</span>
      <span>${job.salary}</span>
    </div>

    <div class="job-detail-section">
      <h4>About this role</h4>
      <p>${job.description}</p>
    </div>

    <div class="job-detail-section">
      <h4>Requirements</h4>
      <ul>
        ${job.requirements.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>

    <button class="primary-btn full-btn" id="applyNowBtn">
      Apply Now <i class="fa-solid fa-paper-plane"></i>
    </button>
  `;

  document.getElementById("applyNowBtn").addEventListener("click", () => {
    selectedJobId = job.id;
    closeModal(jobDetailModal);

    document.getElementById("applyJobName").textContent =
      `Applying for: ${job.title} at ${job.company}`;

    document.getElementById("applicantName").value = "Aryan Mathur";
    openModal(applyModal);
  });

  openModal(jobDetailModal);
}

jobSearch.addEventListener("input", renderJobs);
categoryFilter.addEventListener("change", renderJobs);
typeFilter.addEventListener("change", renderJobs);

document.getElementById("heroSearchBtn").addEventListener("click", () => {
  jobSearch.value = document.getElementById("heroSearch").value;
  document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
  renderJobs();
});

document.querySelectorAll("[data-search]").forEach((button) => {
  button.addEventListener("click", () => {
    jobSearch.value = button.dataset.search;
    document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
    renderJobs();
  });
});

document.getElementById("showAllJobsBtn").addEventListener("click", () => {
  jobSearch.value = "";
  categoryFilter.value = "";
  typeFilter.value = "";
  renderJobs();
  showToast("Showing all available jobs");
});

function setAuthMode(signup) {
  isSignupMode = signup;

  document.getElementById("authTitle").textContent =
    signup ? "Create your account" : "Welcome back!";

  document.getElementById("authText").textContent = signup
    ? "Join CareerConnect and find your next opportunity."
    : "Log in to continue your career journey.";

  document.getElementById("authSubmitBtn").textContent =
    signup ? "Create Account" : "Log in";

  document.getElementById("authSwitchText").textContent =
    signup ? "Already have an account?" : "New here?";

  document.getElementById("switchAuthBtn").textContent =
    signup ? "Log in" : "Create an account";
}

document.getElementById("loginBtn").addEventListener("click", () => {
  setAuthMode(false);
  openModal(authModal);
});

document.getElementById("signupBtn").addEventListener("click", () => {
  setAuthMode(true);
  openModal(authModal);
});

document.getElementById("switchAuthBtn").addEventListener("click", () => {
  setAuthMode(!isSignupMode);
});

document.getElementById("authForm").addEventListener("submit", (event) => {
  event.preventDefault();

  localStorage.setItem("careerconnectUser", "Aryan Mathur");

  closeModal(authModal);
  event.target.reset();

  showToast(
    isSignupMode
      ? "Account created! Welcome, Aryan Mathur"
      : "Welcome back, Aryan Mathur!"
  );

  setAuthMode(false);
});

document.getElementById("applyForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const job = getAllJobs().find((item) => item.id === selectedJobId);
  const applications = getApplications();

  applications.unshift({
    id: Date.now(),
    jobTitle: job.title,
    company: job.company,
    applicant: "Aryan Mathur",
    email: document.getElementById("applicantEmail").value.trim(),
    date: new Date().toLocaleDateString(),
    status: "Application Submitted"
  });

  saveApplications(applications);
  event.target.reset();
  closeModal(applyModal);

  showToast(`Application submitted for ${job.title}!`);
});

document.getElementById("postJobBtn").addEventListener("click", () => {
  openModal(postJobModal);
});

document.getElementById("postJobForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const title = document.getElementById("postTitle").value.trim();
  const company = document.getElementById("postCompany").value.trim();
  const location = document.getElementById("postLocation").value.trim();
  const category = document.getElementById("postCategory").value;
  const type = document.getElementById("postType").value;
  const salary = document.getElementById("postSalary").value.trim();
  const description = document.getElementById("postDescription").value.trim();

  const postedJobs = getPostedJobs();

  postedJobs.unshift({
    id: `posted-${Date.now()}`,
    title,
    company,
    location,
    category,
    type,
    salary,
    logo: company.substring(0, 2).toUpperCase(),
    description,
    requirements: [
      "Good communication skills",
      "Relevant skills for this role",
      "Willingness to learn and grow"
    ]
  });

  savePostedJobs(postedJobs);
  event.target.reset();
  closeModal(postJobModal);
  renderJobs();

  showToast(`"${title}" job posted successfully!`);

  setTimeout(() => {
    document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
  }, 250);
});

function openCandidateDashboard() {
  const applications = getApplications();
  const saved = getSavedJobs();
  const savedJobDetails = getAllJobs().filter((job) => saved.includes(job.id));

  document.getElementById("dashboardTitle").textContent = "Candidate Dashboard";
  document.getElementById("dashboardSubtitle").textContent =
    "Aryan Mathur's applications and saved opportunities.";

  document.getElementById("dashboardContent").innerHTML = `
    <div class="dashboard-list">
      <div class="dashboard-item">
        <strong>Aryan Mathur</strong>
        <small>Web Developer • CareerConnect Candidate Profile</small>
      </div>

      <div class="dashboard-item">
        <strong>${applications.length} Applications Submitted</strong>
        <small>Your job application history is stored here.</small>
      </div>

      <div class="dashboard-item">
        <strong>${savedJobDetails.length} Saved Jobs</strong>
        <small>${savedJobDetails.map((job) => job.title).join(", ") || "No saved jobs yet."}</small>
      </div>

      ${applications.map((app) => `
        <div class="dashboard-item">
          <strong>${app.jobTitle} — ${app.company}</strong>
          <small>${app.status} • ${app.date}</small>
        </div>
      `).join("")}
    </div>
  `;

  openModal(dashboardModal);
}

function openEmployerDashboard() {
  const postedJobs = getPostedJobs();
  const applications = getApplications();

  document.getElementById("dashboardTitle").textContent = "Employer Dashboard";
  document.getElementById("dashboardSubtitle").textContent =
    "Manage jobs posted by Aryan Mathur and candidate activity.";

  document.getElementById("dashboardContent").innerHTML = `
    <div class="dashboard-list">
      <div class="dashboard-item">
        <strong>${postedJobs.length} Jobs Posted</strong>
        <small>Manage job openings created from this browser.</small>
      </div>

      <div class="dashboard-item">
        <strong>${applications.length} Candidate Applications</strong>
        <small>Applications submitted through CareerConnect.</small>
      </div>

      ${postedJobs.map((job) => `
        <div class="dashboard-item">
          <strong>${job.title} — ${job.company}</strong>
          <small>${job.location} • ${job.type}</small>
        </div>
      `).join("") || `
        <div class="dashboard-item">
          <strong>No jobs posted yet</strong>
          <small>Use the Post a Job button to create your first listing.</small>
        </div>
      `}
    </div>
  `;

  openModal(dashboardModal);
}

document.getElementById("candidateDashboardBtn").addEventListener("click", openCandidateDashboard);
document.getElementById("employerDashboardBtn").addEventListener("click", openEmployerDashboard);
document.getElementById("openDashboardBtn").addEventListener("click", openCandidateDashboard);

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light-mode");

  const icon = document.querySelector("#themeToggle i");

  if (document.body.classList.contains("light-mode")) {
    icon.className = "fa-solid fa-sun";
    localStorage.setItem("careerconnectTheme", "light");
    showToast("Light mode enabled");
  } else {
    icon.className = "fa-solid fa-moon";
    localStorage.setItem("careerconnectTheme", "dark");
    showToast("Dark mode enabled");
  }
});

document.getElementById("menuBtn").addEventListener("click", () => {
  const nav = document.getElementById("navLinks");
  nav.classList.toggle("mobile-open");

  const icon = document.querySelector("#menuBtn i");

  icon.className = nav.classList.contains("mobile-open")
    ? "fa-solid fa-xmark"
    : "fa-solid fa-bars";
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("mobile-open");
    document.querySelector("#menuBtn i").className = "fa-solid fa-bars";
  });
});

document.querySelectorAll(".close-modal").forEach((button) => {
  button.addEventListener("click", () => {
    closeModal(button.closest(".modal"));
  });
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal(modal);
  });
});

window.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("careerconnectTheme") === "light") {
    document.body.classList.add("light-mode");
    document.querySelector("#themeToggle i").className = "fa-solid fa-sun";
  }

  localStorage.setItem("careerconnectUser", "Aryan Mathur");
  renderJobs();
});