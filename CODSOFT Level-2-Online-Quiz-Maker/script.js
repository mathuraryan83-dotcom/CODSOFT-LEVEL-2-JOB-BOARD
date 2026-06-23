const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const loginModal = document.getElementById("loginModal");
const createModal = document.getElementById("createModal");
const playQuizModal = document.getElementById("playQuizModal");
const resultModal = document.getElementById("resultModal");

const createQuizBtn = document.getElementById("createQuizBtn");
const openCreateForm = document.getElementById("openCreateForm");
const startQuizBtn = document.getElementById("startQuizBtn");
const themeToggle = document.getElementById("themeToggle");
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

const loginForm = document.getElementById("loginForm");
const quizForm = document.getElementById("quizForm");
const quizGrid = document.getElementById("quizGrid");
const quizSearch = document.getElementById("quizSearch");
const viewAllBtn = document.getElementById("viewAllBtn");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const authTitle = document.getElementById("authTitle");
const authText = document.getElementById("authText");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const switchToSignup = document.getElementById("switchToSignup");

const playQuizTitle = document.getElementById("playQuizTitle");
const quizTimer = document.getElementById("quizTimer");
const quizProgress = document.getElementById("quizProgress");
const playQuestionCount = document.getElementById("playQuestionCount");
const playQuestion = document.getElementById("playQuestion");
const realQuizOptions = document.getElementById("realQuizOptions");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");

const resultText = document.getElementById("resultText");
const resultScore = document.getElementById("resultScore");
const resultDetails = document.getElementById("resultDetails");
const playAgainBtn = document.getElementById("playAgainBtn");

let isSignupMode = false;
let activeQuiz = null;
let currentQuestionIndex = 0;
let selectedAnswer = null;
let score = 0;
let timerInterval = null;
let secondsLeft = 60;

/* -------------------- Default Quizzes -------------------- */

const defaultQuizzes = [
  {
    id: "science-quiz",
    title: "Science & Space Explorer",
    category: "Science",
    description: "Test your knowledge of planets, discoveries and the universe.",
    creator: "Sarah",
    icon: "⚛",
    theme: "science",
    questions: [
      {
        question: "Which planet is known as the Red Planet?",
        options: ["Mars", "Venus", "Jupiter", "Mercury"],
        correctAnswer: 0
      },
      {
        question: "What is the closest star to Earth?",
        options: ["Sirius", "The Sun", "Polaris", "Betelgeuse"],
        correctAnswer: 1
      },
      {
        question: "Which gas do plants mainly absorb from the atmosphere?",
        options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
        correctAnswer: 2
      }
    ]
  },
  {
    id: "web-quiz",
    title: "Web Development Basics",
    category: "Technology",
    description: "HTML, CSS and JavaScript fundamentals for modern creators.",
    creator: "Alex",
    icon: "</>",
    theme: "tech",
    questions: [
      {
        question: "Which language is used to structure a web page?",
        options: ["CSS", "HTML", "JavaScript", "Python"],
        correctAnswer: 1
      },
      {
        question: "Which CSS property changes text color?",
        options: ["font-style", "background", "color", "text-size"],
        correctAnswer: 2
      },
      {
        question: "Which symbol is used for an ID selector in CSS?",
        options: [".", "#", "*", "@"],
        correctAnswer: 1
      }
    ]
  },
  {
    id: "history-quiz",
    title: "World History Challenge",
    category: "History",
    description: "Travel through important events, civilizations and legends.",
    creator: "Maya",
    icon: "🏛",
    theme: "history",
    questions: [
      {
        question: "Which ancient civilization built the pyramids of Giza?",
        options: ["Romans", "Egyptians", "Greeks", "Mayans"],
        correctAnswer: 1
      },
      {
        question: "Who was the first President of India?",
        options: ["Dr. Rajendra Prasad", "Jawaharlal Nehru", "Sardar Patel", "Dr. A.P.J. Abdul Kalam"],
        correctAnswer: 0
      },
      {
        question: "The Taj Mahal was built by which Mughal emperor?",
        options: ["Akbar", "Babur", "Shah Jahan", "Aurangzeb"],
        correctAnswer: 2
      }
    ]
  }
];

/* -------------------- Helper Functions -------------------- */

function getCustomQuizzes() {
  return JSON.parse(localStorage.getItem("quizcraftQuizzes")) || [];
}

function saveCustomQuizzes(quizzes) {
  localStorage.setItem("quizcraftQuizzes", JSON.stringify(quizzes));
}

function getAllQuizzes() {
  return [...defaultQuizzes, ...getCustomQuizzes()];
}

function openModal(modal) {
  modal.classList.add("show");
  document.body.classList.add("no-scroll");
}

function closeModal(modal) {
  modal.classList.remove("show");

  const anyModalOpen = document.querySelector(".modal.show");
  if (!anyModalOpen) {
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

function getCategoryIcon(category) {
  const icons = {
    Science: "fa-flask",
    Technology: "fa-code",
    History: "fa-landmark",
    Sports: "fa-futbol",
    "General Knowledge": "fa-lightbulb",
    Other: "fa-wand-magic-sparkles"
  };

  return icons[category] || "fa-wand-magic-sparkles";
}

function getAvatarClass(index) {
  const avatarClasses = ["purple-avatar", "blue-avatar", "orange-avatar"];
  return avatarClasses[index % avatarClasses.length];
}

function getThemeClass(category) {
  if (category === "Science") return "science";
  if (category === "Technology") return "tech";
  if (category === "History") return "history";
  return "custom";
}

/* -------------------- Render Quiz Cards -------------------- */

function renderQuizzes(searchText = "") {
  const quizzes = getAllQuizzes();

  const filteredQuizzes = quizzes.filter((quiz) => {
    const search = searchText.toLowerCase();
    return (
      quiz.title.toLowerCase().includes(search) ||
      quiz.category.toLowerCase().includes(search) ||
      quiz.description.toLowerCase().includes(search)
    );
  });

  if (filteredQuizzes.length === 0) {
    quizGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No quizzes found</h3>
        <p>Try searching with another keyword.</p>
      </div>
    `;
    return;
  }

  quizGrid.innerHTML = filteredQuizzes
    .map((quiz, index) => {
      const firstLetter = quiz.creator.charAt(0).toUpperCase();

      return `
        <article class="quiz-card">
          <div class="quiz-card-image ${quiz.theme || getThemeClass(quiz.category)}">
            <span class="category-pill">
              <i class="fa-solid ${getCategoryIcon(quiz.category)}"></i>
              ${quiz.category}
            </span>

            <button class="heart" data-id="${quiz.id}" title="Add to favourites">
              <i class="fa-regular fa-heart"></i>
            </button>

            <div class="card-art">${quiz.icon || "?"}</div>
          </div>

          <div class="quiz-card-content">
            <div class="quiz-meta">
              <span>${quiz.questions.length} Question${quiz.questions.length > 1 ? "s" : ""}</span>
              <span>•</span>
              <span>${Math.max(1, quiz.questions.length * 1)} min</span>
            </div>

            <h3>${quiz.title}</h3>
            <p>${quiz.description}</p>

            <div class="card-footer">
              <div class="creator">
                <span class="avatar ${getAvatarClass(index)}">${firstLetter}</span>
                By ${quiz.creator}
              </div>

              <button class="play-btn" data-id="${quiz.id}">
                Play <i class="fa-solid fa-play"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  addQuizCardEvents();
}

function addQuizCardEvents() {
  document.querySelectorAll(".play-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const quizId = button.dataset.id;
      startQuiz(quizId);
    });
  });

  document.querySelectorAll(".heart").forEach((heart) => {
    heart.addEventListener("click", () => {
      const icon = heart.querySelector("i");

      if (icon.classList.contains("fa-regular")) {
        icon.className = "fa-solid fa-heart";
        heart.style.color = "#ff6b9c";
        showToast("Quiz added to favourites!");
      } else {
        icon.className = "fa-regular fa-heart";
        heart.style.color = "#ffffff";
        showToast("Removed from favourites");
      }
    });
  });
}

/* -------------------- Authentication -------------------- */

function setAuthMode(signup) {
  isSignupMode = signup;

  if (signup) {
    authTitle.textContent = "Create your account";
    authText.textContent = "Join QuizCraft and start your learning journey.";
    authSubmitBtn.textContent = "Create Account";
    switchToSignup.textContent = "Already have an account? Log in";
  } else {
    authTitle.textContent = "Welcome back!";
    authText.textContent = "Log in to continue your learning journey.";
    authSubmitBtn.textContent = "Log in";
    switchToSignup.textContent = "Create an account";
  }
}

loginBtn.addEventListener("click", () => {
  setAuthMode(false);
  openModal(loginModal);
});

signupBtn.addEventListener("click", () => {
  setAuthMode(true);
  openModal(loginModal);
});

switchToSignup.addEventListener("click", () => {
  setAuthMode(!isSignupMode);
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const username = email.split("@")[0];

  localStorage.setItem("quizcraftUser", username);

  closeModal(loginModal);
  loginForm.reset();

  showToast(
    isSignupMode
      ? `Account created successfully. Welcome, ${username}!`
      : `Welcome back, ${username}!`
  );

  setAuthMode(false);
});

/* -------------------- Create Quiz -------------------- */

function openCreateQuizModal() {
  openModal(createModal);
}

createQuizBtn.addEventListener("click", openCreateQuizModal);
openCreateForm.addEventListener("click", openCreateQuizModal);

quizForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = document.getElementById("quizTitle").value.trim();
  const category = document.getElementById("quizCategory").value;
  const question = document.getElementById("quizQuestion").value.trim();

  const options = [
    document.getElementById("optionA").value.trim(),
    document.getElementById("optionB").value.trim(),
    document.getElementById("optionC").value.trim(),
    document.getElementById("optionD").value.trim()
  ];

  const correctAnswer = Number(document.getElementById("correctAnswer").value);

  const username = localStorage.getItem("quizcraftUser") || "You";

  const newQuiz = {
    id: `custom-${Date.now()}`,
    title,
    category,
    description: `A custom ${category.toLowerCase()} quiz created by ${username}.`,
    creator: username,
    icon: category === "Technology" ? "</>" : category === "Science" ? "⚛" : category === "History" ? "🏛" : "✦",
    theme: getThemeClass(category),
    questions: [
      {
        question,
        options,
        correctAnswer
      }
    ]
  };

  const customQuizzes = getCustomQuizzes();
  customQuizzes.unshift(newQuiz);
  saveCustomQuizzes(customQuizzes);

  quizForm.reset();
  closeModal(createModal);
  renderQuizzes();

  showToast(`"${title}" quiz published successfully!`);

  setTimeout(() => {
    document.getElementById("quizzes").scrollIntoView({ behavior: "smooth" });
  }, 300);
});

/* -------------------- Quiz Search -------------------- */

quizSearch.addEventListener("input", (event) => {
  renderQuizzes(event.target.value);
});

viewAllBtn.addEventListener("click", () => {
  quizSearch.value = "";
  renderQuizzes();
  showToast("Showing all available quizzes");
});

/* -------------------- Play Quiz -------------------- */

function startQuiz(quizId) {
  const quizzes = getAllQuizzes();
  activeQuiz = quizzes.find((quiz) => quiz.id === quizId);

  if (!activeQuiz) {
    showToast("Quiz not found.");
    return;
  }

  currentQuestionIndex = 0;
  selectedAnswer = null;
  score = 0;
  secondsLeft = activeQuiz.questions.length * 60;

  playQuizTitle.textContent = activeQuiz.title;

  openModal(playQuizModal);
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  const questionData = activeQuiz.questions[currentQuestionIndex];

  selectedAnswer = null;
  nextQuestionBtn.disabled = true;

  playQuestionCount.textContent = `Question ${currentQuestionIndex + 1} of ${activeQuiz.questions.length}`;
  playQuestion.textContent = questionData.question;

  const progressPercentage =
    ((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100;

  quizProgress.style.width = `${progressPercentage}%`;

  realQuizOptions.innerHTML = questionData.options
    .map(
      (option, index) => `
        <button class="real-option" data-index="${index}">
          <strong>${String.fromCharCode(65 + index)}.</strong> ${option}
        </button>
      `
    )
    .join("");

  document.querySelectorAll(".real-option").forEach((optionButton) => {
    optionButton.addEventListener("click", () => {
      document.querySelectorAll(".real-option").forEach((button) => {
        button.classList.remove("selected");
      });

      optionButton.classList.add("selected");
      selectedAnswer = Number(optionButton.dataset.index);
      nextQuestionBtn.disabled = false;
    });
  });

  if (currentQuestionIndex === activeQuiz.questions.length - 1) {
    nextQuestionBtn.innerHTML = `Finish Quiz <i class="fa-solid fa-flag-checkered"></i>`;
  } else {
    nextQuestionBtn.innerHTML = `Next Question <i class="fa-solid fa-arrow-right"></i>`;
  }
}

nextQuestionBtn.addEventListener("click", () => {
  if (selectedAnswer === null) return;

  const currentQuestion = activeQuiz.questions[currentQuestionIndex];

  if (selectedAnswer === currentQuestion.correctAnswer) {
    score++;
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < activeQuiz.questions.length) {
    renderQuestion();
  } else {
    finishQuiz();
  }
});

/* -------------------- Timer -------------------- */

function startTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    secondsLeft--;
    updateTimerDisplay();

    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      showToast("Time is up! Your quiz has been submitted.");
      finishQuiz();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  quizTimer.innerHTML = `
    <i class="fa-regular fa-clock"></i>
    ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}
  `;
}

/* -------------------- Results -------------------- */

function finishQuiz() {
  clearInterval(timerInterval);

  closeModal(playQuizModal);

  const totalQuestions = activeQuiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  resultScore.textContent = `${percentage}%`;
  resultText.textContent = `You answered ${score} out of ${totalQuestions} questions correctly.`;

  resultDetails.innerHTML = activeQuiz.questions
    .map((question, index) => {
      return `
        <div class="result-answer">
          <span>Q${index + 1}. ${question.question}</span><br>
          <strong>Correct Answer: ${question.options[question.correctAnswer]}</strong>
        </div>
      `;
    })
    .join("");

  const resultHistory = JSON.parse(localStorage.getItem("quizcraftResults")) || [];

  resultHistory.unshift({
    quizTitle: activeQuiz.title,
    score,
    totalQuestions,
    percentage,
    date: new Date().toLocaleDateString()
  });

  localStorage.setItem("quizcraftResults", JSON.stringify(resultHistory));

  openModal(resultModal);
}

playAgainBtn.addEventListener("click", () => {
  closeModal(resultModal);

  if (activeQuiz) {
    setTimeout(() => {
      startQuiz(activeQuiz.id);
    }, 250);
  }
});

/* -------------------- Theme Toggle -------------------- */

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");

  const icon = themeToggle.querySelector("i");

  if (document.body.classList.contains("light-mode")) {
    icon.className = "fa-solid fa-sun";
    localStorage.setItem("quizcraftTheme", "light");
    showToast("Light mode enabled");
  } else {
    icon.className = "fa-solid fa-moon";
    localStorage.setItem("quizcraftTheme", "dark");
    showToast("Dark mode enabled");
  }
});

/* -------------------- Mobile Menu -------------------- */

menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("mobile-open");

  const icon = menuBtn.querySelector("i");

  if (navLinks.classList.contains("mobile-open")) {
    icon.className = "fa-solid fa-xmark";
  } else {
    icon.className = "fa-solid fa-bars";
  }
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("mobile-open");
    menuBtn.querySelector("i").className = "fa-solid fa-bars";
  });
});

/* -------------------- Close Modals -------------------- */

document.querySelectorAll(".close-modal").forEach((button) => {
  button.addEventListener("click", () => {
    const modal = button.closest(".modal");

    if (modal === playQuizModal) {
      clearInterval(timerInterval);
    }

    closeModal(modal);
  });
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      if (modal === playQuizModal) {
        clearInterval(timerInterval);
      }

      closeModal(modal);
    }
  });
});

/* -------------------- Start Button -------------------- */

startQuizBtn.addEventListener("click", () => {
  document.getElementById("quizzes").scrollIntoView({
    behavior: "smooth"
  });
});

/* -------------------- Initial Load -------------------- */

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("quizcraftTheme");

  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    themeToggle.querySelector("i").className = "fa-solid fa-sun";
  }

  renderQuizzes();
});