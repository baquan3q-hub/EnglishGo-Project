const menuButton = document.querySelector('.site-header__menu-button');
const mainNavigation = document.querySelector('.main-nav');
const navigationLinks = document.querySelectorAll('.main-nav__link');
const currentPage = document.body.dataset.page || 'home';
const hashNavigationLinks = document.querySelectorAll('.main-nav__link[href^="#"]');
const lessonFilterButtons = document.querySelectorAll('.lesson-filter__button');
const lessonSearchInput = document.querySelector('.lesson-search__input');
const courseCards = document.querySelectorAll('.course-card');
const lessonEmptyMessage = document.querySelector('.lesson-browser__empty');
const revealItems = document.querySelectorAll('.reveal');
const navigationTargetIds = currentPage === 'lessons' ? ['lessons', 'contact'] : currentPage === 'unit' ? ['unit-top', 'contact'] : currentPage === 'tests' ? ['tests-top', 'contact'] : ['top', 'lessons', 'tests', 'contact'];
const navigationTargets = navigationTargetIds
  .map((targetId) => document.getElementById(targetId))
  .filter(Boolean);

let scrollTicking = false;

function closeMobileMenu() {
  if (!mainNavigation || !menuButton) return;

  mainNavigation.classList.remove('main-nav--open');
  menuButton.classList.remove('site-header__menu-button--open');
  menuButton.setAttribute('aria-expanded', 'false');
}

function toggleMobileMenu() {
  if (!mainNavigation || !menuButton) return;

  const isOpen = mainNavigation.classList.toggle('main-nav--open');
  menuButton.classList.toggle('site-header__menu-button--open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
}

function getNavigationLinkTargetId(link) {
  const explicitTarget = link.dataset.navTarget;

  if (explicitTarget) return explicitTarget;

  const href = link.getAttribute('href') || '';
  if (href.startsWith('#')) return href.replace('#', '');

  return '';
}

function setActiveNavigationLink(activeTargetId) {
  navigationLinks.forEach((link) => {
    link.classList.toggle('main-nav__link--active', getNavigationLinkTargetId(link) === activeTargetId);
  });
}

function revealVisibleSections() {
  if (!('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('reveal--visible'));
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('reveal--visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 55, 220)}ms`;
    revealObserver.observe(item);
  });
}

function getDocumentTopPosition(element) {
  return element.getBoundingClientRect().top + window.scrollY;
}

function getCurrentNavigationTargetId() {
  const headerOffset = document.querySelector('.site-header')?.offsetHeight || 0;
  const documentHeight = document.documentElement.scrollHeight;
  const viewportHeight = window.innerHeight;
  const scrollBottom = window.scrollY + viewportHeight;

  if (window.scrollY <= 8) {
    return currentPage === 'lessons' || currentPage === 'unit' ? 'lessons' : currentPage === 'tests' ? 'tests' : 'top';
  }

  if (scrollBottom >= documentHeight - 12) {
    return 'contact';
  }

  /*
    Menu active logic:
    - Dùng một đường kích hoạt nằm ngay dưới header, không chờ kéo qua sâu mới active.
    - Lấy thêm 18% chiều cao màn hình để khi phần mới bước vào vùng đọc chính,
      menu đổi trạng thái đúng cảm giác người dùng đang xem phần đó.
  */
  const activationLine = window.scrollY + headerOffset + Math.min(viewportHeight * 0.18, 150);
  let currentTargetId = currentPage === 'unit' ? 'lessons' : currentPage === 'tests' ? 'tests' : 'top';

  navigationTargets.forEach((target) => {
    const targetTop = getDocumentTopPosition(target);

    if (targetTop <= activationLine) {
      currentTargetId = target.id === 'unit-top' ? 'lessons' : target.id === 'tests-top' ? 'tests' : target.id;
    }
  });

  return currentTargetId;
}

function updateActiveNavigationLink() {
  setActiveNavigationLink(getCurrentNavigationTargetId());
}

function requestActiveNavigationUpdate() {
  if (scrollTicking) return;

  scrollTicking = true;
  window.requestAnimationFrame(() => {
    updateActiveNavigationLink();
    scrollTicking = false;
  });
}

function scrollToNavigationTarget(targetId) {
  if (targetId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const targetElement = document.getElementById(targetId);
  if (!targetElement) return;

  const headerOffset = document.querySelector('.site-header')?.offsetHeight || 0;
  const targetPosition = getDocumentTopPosition(targetElement) - headerOffset - 8;

  window.scrollTo({ top: Math.max(targetPosition, 0), behavior: 'smooth' });
}

if (menuButton) {
  menuButton.addEventListener('click', toggleMobileMenu);
}

hashNavigationLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const clickedTargetId = link.getAttribute('href').replace('#', '');
    const targetExistsOnCurrentPage = Boolean(document.getElementById(clickedTargetId));

    if (!targetExistsOnCurrentPage) return;

    event.preventDefault();
    setActiveNavigationLink(clickedTargetId);
    closeMobileMenu();
    scrollToNavigationTarget(clickedTargetId);
  });
});

navigationLinks.forEach((link) => {
  if (link.getAttribute('href').startsWith('#')) return;

  link.addEventListener('click', () => {
    closeMobileMenu();
  });
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  if (anchor.classList.contains('main-nav__link')) return;

  anchor.addEventListener('click', (event) => {
    const targetId = anchor.getAttribute('href').replace('#', '');
    if (!targetId) return;

    event.preventDefault();
    scrollToNavigationTarget(targetId);

    if (navigationTargetIds.includes(targetId)) {
      setActiveNavigationLink(targetId);
    }
  });
});

window.addEventListener('scroll', requestActiveNavigationUpdate, { passive: true });
window.addEventListener('load', () => {
  revealVisibleSections();
  updateActiveNavigationLink();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 860) {
    closeMobileMenu();
  }
  updateActiveNavigationLink();
});


function getActiveLessonFilter() {
  const activeFilterButton = document.querySelector('.lesson-filter__button--active');
  return activeFilterButton?.dataset.filter || 'all';
}

function filterLessonCards() {
  if (!courseCards.length) return;

  const activeFilter = getActiveLessonFilter();
  const searchValue = (lessonSearchInput?.value || '').trim().toLowerCase();
  let visibleCardCount = 0;

  courseCards.forEach((card) => {
    const cardStatus = card.dataset.status || '';
    const cardTitle = card.dataset.title || '';
    const cardText = card.textContent.toLowerCase();
    const isMatchedFilter = activeFilter === 'all' || cardStatus === activeFilter;
    const isMatchedSearch = !searchValue || cardTitle.includes(searchValue) || cardText.includes(searchValue);
    const isVisible = isMatchedFilter && isMatchedSearch;

    card.hidden = !isVisible;
    if (isVisible) visibleCardCount += 1;
  });

  if (lessonEmptyMessage) {
    lessonEmptyMessage.hidden = visibleCardCount > 0;
  }
}

lessonFilterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    lessonFilterButtons.forEach((item) => item.classList.remove('lesson-filter__button--active'));
    button.classList.add('lesson-filter__button--active');
    filterLessonCards();
  });
});

if (lessonSearchInput) {
  lessonSearchInput.addEventListener('input', filterLessonCards);
}

const unitTabButtons = document.querySelectorAll('.unit-tabs__button');
const unitPanels = document.querySelectorAll('.unit-panel');

function activateUnitTab(tabName) {
  if (!unitTabButtons.length || !unitPanels.length) return;

  unitTabButtons.forEach((button) => {
    const isActive = button.dataset.tab === tabName;
    button.classList.toggle('unit-tabs__button--active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  unitPanels.forEach((panel) => {
    const isActive = panel.dataset.panel === tabName;
    panel.classList.toggle('unit-panel--active', isActive);
    panel.hidden = !isActive;
  });
}

unitTabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activateUnitTab(button.dataset.tab);
  });
});

if (currentPage === 'unit') {
  const initialUnitTab = window.location.hash.replace('#', '');
  if (['content', 'documents', 'notes'].includes(initialUnitTab)) {
    activateUnitTab(initialUnitTab);
  }
}

document.querySelectorAll('.unit-resource-item').forEach((resourceLink) => {
  resourceLink.addEventListener('click', (event) => {
    event.preventDefault();
  });
});


const quickQuiz = document.getElementById('quick-quiz');
const quickQuizOpenButtons = document.querySelectorAll('[data-quick-quiz-open]');
const quickQuizCloseButtons = document.querySelectorAll('[data-quick-quiz-close]');
const quickQuizNextButton = document.querySelector('[data-quick-quiz-next]');
const quickQuizPreviousButton = document.querySelector('[data-quick-quiz-previous]');
const quickQuizCounter = document.querySelector('[data-quick-quiz-counter]');
const quickQuizQuestion = document.querySelector('[data-quick-quiz-question]');
const quickQuizForm = document.querySelector('[data-quick-quiz-form]');
const quickQuizProgress = document.querySelector('[data-quick-quiz-progress]');
const quickQuizQuestionPanel = document.querySelector('[data-quick-quiz-question-panel]');
const quickQuizResult = document.querySelector('[data-quick-quiz-result]');
const quickQuizResultButtons = document.querySelectorAll('.quick-quiz__result-button');
const quickQuizQuestions = [
  {
    question: 'What do you say when you meet someone?',
    answers: ['Hello', 'Bye Bye', 'Thank you', 'Nice']
  },
  {
    question: 'What does the word "thank you" mean?',
    answers: ['Xin chào', 'Cảm ơn', 'Xin lỗi', 'Vui lòng']
  },
  {
    question: "When you've wronged someone, what should you say?",
    answers: ['Thank you', 'Sorry', 'Nice to meet you', 'See you again']
  },
  {
    question: 'What should you say when you meet a new friend?',
    answers: ['Thank you', 'Sorry', 'Nice to meet you', 'See you again']
  },
  {
    question: 'What does the word "Nice to meet you" mean?',
    answers: ['Xin lỗi', 'Cảm ơn', 'Rất vui khi được gặp bạn', 'Hẹn gặp lại']
  }
];
let quickQuizIndex = 0;
let lastFocusedElement = null;
let isQuickQuizResultVisible = false;
const quickQuizSelectedAnswers = new Array(quickQuizQuestions.length).fill('');

function renderQuickQuizQuestion() {
  if (!quickQuiz || !quickQuizQuestion || !quickQuizCounter || !quickQuizForm || !quickQuizProgress) return;

  const currentQuestion = quickQuizQuestions[quickQuizIndex];
  isQuickQuizResultVisible = false;
  quickQuizQuestionPanel?.removeAttribute('hidden');
  quickQuizResult?.setAttribute('hidden', '');
  quickQuizResultButtons.forEach((button) => button.setAttribute('hidden', ''));

  quickQuizCounter.textContent = `Câu ${quickQuizIndex + 1}/${quickQuizQuestions.length}`;
  quickQuizQuestion.textContent = currentQuestion.question;
  quickQuizProgress.style.width = `${((quickQuizIndex + 1) / quickQuizQuestions.length) * 100}%`;
  quickQuizForm.innerHTML = currentQuestion.answers.map((answer) => {
    const isChecked = quickQuizSelectedAnswers[quickQuizIndex] === answer ? 'checked' : '';
    return `
      <label class="quick-quiz__option">
        <input class="quick-quiz__radio" type="radio" name="quick-quiz-answer" value="${answer}" ${isChecked}/>
        <span class="quick-quiz__radio-mark" aria-hidden="true"></span>
        <span class="quick-quiz__answer">${answer}</span>
      </label>
    `;
  }).join('');

  quickQuizForm.querySelectorAll('.quick-quiz__radio').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      quickQuizSelectedAnswers[quickQuizIndex] = event.target.value;
    });
  });

  if (quickQuizNextButton) {
    quickQuizNextButton.removeAttribute('hidden');
    quickQuizNextButton.querySelector('span').textContent = 'Câu tiếp theo';
  }

  if (quickQuizPreviousButton) {
    quickQuizPreviousButton.hidden = quickQuizIndex === 0;
  }

  quickQuiz?.classList.toggle('quick-quiz--has-previous', quickQuizIndex > 0);
  quickQuiz?.classList.remove('quick-quiz--result-mode');
}

function renderQuickQuizResult() {
  if (!quickQuiz || !quickQuizProgress) return;

  isQuickQuizResultVisible = true;
  quickQuizQuestionPanel?.setAttribute('hidden', '');
  quickQuizResult?.removeAttribute('hidden');
  quickQuizProgress.style.width = '100%';
  quickQuizNextButton?.setAttribute('hidden', '');
  quickQuizPreviousButton?.setAttribute('hidden', '');
  quickQuizResultButtons.forEach((button) => button.removeAttribute('hidden'));
  quickQuiz.classList.add('quick-quiz--has-previous', 'quick-quiz--result-mode');
}

function openQuickQuiz() {
  if (!quickQuiz) return;

  lastFocusedElement = document.activeElement;
  quickQuizIndex = 0;
  quickQuizSelectedAnswers.fill('');
  renderQuickQuizQuestion();
  quickQuiz.classList.add('quick-quiz--open');
  quickQuiz.setAttribute('aria-hidden', 'false');
  document.body.classList.add('quick-quiz-open');
  quickQuiz.querySelector('.quick-quiz__back-button')?.focus();
}

function closeQuickQuiz() {
  if (!quickQuiz) return;

  quickQuiz.classList.remove('quick-quiz--open', 'quick-quiz--has-previous', 'quick-quiz--result-mode');
  quickQuiz.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('quick-quiz-open');

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

quickQuizOpenButtons.forEach((button) => {
  button.addEventListener('click', openQuickQuiz);
});

quickQuizCloseButtons.forEach((button) => {
  button.addEventListener('click', closeQuickQuiz);
});

if (quickQuizPreviousButton) {
  quickQuizPreviousButton.addEventListener('click', () => {
    if (isQuickQuizResultVisible) {
      quickQuizIndex = quickQuizQuestions.length - 1;
      renderQuickQuizQuestion();
      return;
    }

    if (quickQuizIndex <= 0) return;
    quickQuizIndex -= 1;
    renderQuickQuizQuestion();
  });
}

if (quickQuizNextButton) {
  quickQuizNextButton.addEventListener('click', () => {
    if (quickQuizIndex >= quickQuizQuestions.length - 1) {
      renderQuickQuizResult();
      return;
    }

    quickQuizIndex += 1;
    renderQuickQuizQuestion();
  });
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && quickQuiz?.classList.contains('quick-quiz--open')) {
    closeQuickQuiz();
  }
});


function normalizeExamSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function initializeExamSearch() {
  const examSearchInput = document.querySelector('.exam-search__input');
  const examCards = Array.from(document.querySelectorAll('.exam-card'));

  if (!examSearchInput || !examCards.length) return;

  function filterExamCards() {
    const searchValue = normalizeExamSearchText(examSearchInput.value);

    examCards.forEach((card) => {
      const searchableText = normalizeExamSearchText([
        card.dataset.examTitle,
        card.dataset.search,
        card.textContent
      ].join(' '));

      const isMatched = !searchValue || searchableText.includes(searchValue);
      card.classList.toggle('exam-card--hidden', !isMatched);
      card.hidden = !isMatched;
    });
  }

  examSearchInput.addEventListener('input', filterExamCards);
  examSearchInput.addEventListener('search', filterExamCards);
  filterExamCards();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExamSearch);
} else {
  initializeExamSearch();
}


/* ===============================
   TEST TAKING PAGE - 15 MINUTES
   =============================== */

const TEST_TOTAL_QUESTIONS = 15;
const TEST_DEMO_QUESTIONS = [
  {
    id: 1,
    question: 'How do you say “Xin chào” in English?',
    options: ['Bye', 'Hello', 'Thank you', 'Good morning'],
    correctAnswer: 1
  },
  {
    id: 2,
    question: 'Which greeting is used in the morning?',
    options: ['Good afternoon', 'Good night', 'Good morning', 'Good evening'],
    correctAnswer: 2
  },
  {
    id: 3,
    question: 'What is a polite response to “Nice to meet you”?',
    options: ['Nice to meet you too', 'Goodbye', 'I am sorry', 'Thank you'],
    correctAnswer: 0
  },
  {
    id: 4,
    question: 'When you want to ask someone\'s name, what do you say?',
    options: ['How are you?', 'Where are you from?', 'What is your name?', 'How old are you?'],
    correctAnswer: 2
  },
  {
    id: 5,
    question: 'What do you say before going to bed?',
    options: ['Good morning', 'Good night', 'Good afternoon', 'Hello'],
    correctAnswer: 1
  },
  {
    id: 6,
    question: 'What is a common response to “How are you?”?',
    options: ['I am fine, thank you.', 'I am ten years old.', 'My name is Peter.', 'Goodbye.'],
    correctAnswer: 0
  },
  {
    id: 7,
    question: 'Which greeting is used in the afternoon?',
    options: ['Good morning', 'Good evening', 'Good afternoon', 'Good night'],
    correctAnswer: 2
  },
  {
    id: 8,
    question: 'What do you say when you want to leave or say goodbye?',
    options: ['Hi', 'Goodbye', 'Welcome', 'Good morning'],
    correctAnswer: 1
  },
  {
    id: 9,
    question: 'If someone says “Thank you,” what is a polite reply?',
    options: ['You are welcome.', 'I am sorry.', 'Yes, please.', 'Goodbye.'],
    correctAnswer: 0
  },
  {
    id: 10,
    question: 'Which phrase is used to introduce yourself?',
    options: ['What is your name?', 'My name is...', 'How are you?', 'Nice to meet you.'],
    correctAnswer: 1
  },
  {
    id: 11,
    question: 'What is a casual way to say “Goodbye”?',
    options: ['See you later', 'Good morning', 'Thank you', 'Excuse me'],
    correctAnswer: 0
  },
  {
    id: 12,
    question: 'What do you say when you want to greet someone politely in the evening?',
    options: ['Good morning', 'Good afternoon', 'Good evening', 'Good night'],
    correctAnswer: 2
  },
  {
    id: 13,
    question: 'How do you ask someone about their well-being?',
    options: ['What is your name?', 'How are you?', 'Where do you live?', 'How old are you?'],
    correctAnswer: 1
  },
  {
    id: 14,
    question: 'What is a friendly, informal way of saying “Hello”?',
    options: ['Goodbye', 'Hi', 'Good night', 'Nice to meet you'],
    correctAnswer: 1
  },
  {
    id: 15,
    question: 'If someone asks “How do you do?”, what is the traditional response?',
    options: ['I am fine.', 'How do you do?', 'My name is John.', 'Goodbye.'],
    correctAnswer: 1
  }
];

function initializeTestTakingPage() {
  const questionPanel = document.querySelector('[data-question-panel]');
  const questionNav = document.querySelector('[data-question-nav]');
  const progressBar = document.querySelector('[data-test-progress-bar]');
  const progressText = document.querySelector('[data-test-progress-text]');
  const prevButton = document.querySelector('[data-prev-question]');
  const nextButton = document.querySelector('[data-next-question]');
  const timerElement = document.querySelector('[data-test-timer]');
  const submitButtons = document.querySelectorAll('[data-open-submit]');
  const submitModal = document.querySelector('[data-submit-modal]');
  const closeSubmitButtons = document.querySelectorAll('[data-close-submit]');
  const confirmSubmitButton = document.querySelector('[data-confirm-submit]');
  const doingScreen = document.querySelector('[data-test-screen="doing"]');
  const resultScreen = document.querySelector('[data-test-screen="result"]');
  const redoButton = document.querySelector('[data-redo-test]');

  if (!questionPanel || !questionNav) return;

  let currentQuestionIndex = 0;
  let remainingSeconds = 15 * 60;
  let elapsedSeconds = 0;
  let timerId = null;

  const questionStates = Array.from({ length: TEST_TOTAL_QUESTIONS }, (_, index) => ({
    id: index + 1,
    status: 'unseen',
    selectedAnswer: null
  }));

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  function renderTimer() {
    if (!timerElement) return;
    timerElement.textContent = formatTime(remainingSeconds);
  }

  function startTimer() {
    renderTimer();
    timerId = window.setInterval(() => {
      if (remainingSeconds <= 0) {
        window.clearInterval(timerId);
        submitTest();
        return;
      }

      remainingSeconds -= 1;
      elapsedSeconds += 1;
      renderTimer();
    }, 1000);
  }

  function getCompletionPercent() {
    const touchedQuestions = questionStates.filter((question) => question.status === 'answered' || question.status === 'skipped').length;
    return Math.floor((touchedQuestions / TEST_TOTAL_QUESTIONS) * 100);
  }

  function markCurrentQuestionSkippedIfNeeded() {
    const state = questionStates[currentQuestionIndex];

    if (state.status !== 'answered') {
      state.status = 'skipped';
    }
  }

  function renderQuestionNavigation() {
    questionNav.innerHTML = questionStates.map((state, index) => {
      const classes = ['test-question-nav__item'];
      if (index === currentQuestionIndex) {
        classes.push('test-question-nav__item--current');
      } else if (state.status === 'answered') {
        classes.push('test-question-nav__item--answered');
      } else if (state.status === 'skipped') {
        classes.push('test-question-nav__item--skipped');
      }

      return `<button class="${classes.join(' ')}" type="button" data-question-number="${index}" aria-label="Câu ${index + 1}">${index + 1}</button>`;
    }).join('');

    questionNav.querySelectorAll('[data-question-number]').forEach((button) => {
      button.addEventListener('click', () => {
        markCurrentQuestionSkippedIfNeeded();
        currentQuestionIndex = Number(button.dataset.questionNumber);

        if (currentQuestionIndex >= TEST_DEMO_QUESTIONS.length) {
          currentQuestionIndex = TEST_DEMO_QUESTIONS.length - 1;
        }

        renderTestQuestion();
      });
    });
  }

  function renderProgress() {
    const percent = getCompletionPercent();
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressText) progressText.textContent = `${percent}%`;
  }

  function renderTestQuestion() {
    const question = TEST_DEMO_QUESTIONS[currentQuestionIndex];
    const state = questionStates[currentQuestionIndex];

    questionPanel.innerHTML = `
      <p class="test-question-card__number">Câu ${question.id}</p>
      <h2 class="test-question-card__title">${question.question}</h2>
      <div class="test-question-card__options">
        ${question.options.map((option, optionIndex) => {
          const optionLetter = String.fromCharCode(65 + optionIndex);
          const optionId = `question-${question.id}-option-${optionIndex}`;
          const checked = state.selectedAnswer === optionIndex ? 'checked' : '';

          return `
            <label class="test-question-option" for="${optionId}">
              <input class="test-question-option__input" id="${optionId}" name="question-${question.id}" type="radio" value="${optionIndex}" ${checked}/>
              <span class="test-question-option__radio" aria-hidden="true"></span>
              <span>${optionLetter}. ${option}</span>
            </label>
          `;
        }).join('')}
      </div>
    `;

    questionPanel.querySelectorAll('.test-question-option__input').forEach((input) => {
      input.addEventListener('change', () => {
        state.selectedAnswer = Number(input.value);
        state.status = 'answered';
        renderQuestionNavigation();
        renderProgress();
      });
    });

    if (prevButton) {
      prevButton.classList.toggle('test-question-card__button--visible', currentQuestionIndex > 0);
    }

    if (nextButton) {
      nextButton.innerHTML = 'Câu tiếp theo <img src="./icons/test15-prev.svg" alt=""/>';
    }

    const actionsContainer = document.querySelector('.test-question-card__actions');
    if (actionsContainer) {
      actionsContainer.classList.toggle('test-question-card__actions--single', currentQuestionIndex === 0);
      actionsContainer.classList.toggle('test-question-card__actions--double', currentQuestionIndex > 0);
    }

    renderQuestionNavigation();
    renderProgress();
  }

  function openSubmitModal() {
    if (!submitModal) return;
    submitModal.classList.add('test-submit-modal--open');
    submitModal.setAttribute('aria-hidden', 'false');
  }

  function closeSubmitModal() {
    if (!submitModal) return;
    submitModal.classList.remove('test-submit-modal--open');
    submitModal.setAttribute('aria-hidden', 'true');
  }

  function submitTest() {
    window.clearInterval(timerId);
    closeSubmitModal();

    questionStates.forEach((state, index) => {
      if (index < TEST_DEMO_QUESTIONS.length && state.status !== 'answered') {
        state.status = 'skipped';
      }
    });

    const correctCount = questionStates.filter((state, index) => {
      if (index < TEST_DEMO_QUESTIONS.length) {
        return state.status === 'answered' && state.selectedAnswer === TEST_DEMO_QUESTIONS[index].correctAnswer;
      }
      return false;
    }).length;
    const wrongCount = TEST_TOTAL_QUESTIONS - correctCount;
    const score = Math.min(10, Math.round((correctCount / TEST_TOTAL_QUESTIONS) * 10 * 10) / 10);
    const completionPercent = Math.floor((questionStates.filter((state) => state.status === 'answered' || state.status === 'skipped').length / TEST_TOTAL_QUESTIONS) * 100);

    const setText = (selector, value) => {
      const element = document.querySelector(selector);
      if (element) element.textContent = value;
    };

    setText('[data-result-score]', score.toFixed(1));
    setText('[data-result-correct]', correctCount);
    setText('[data-result-wrong]', wrongCount);
    setText('[data-result-time]', formatTime(elapsedSeconds));
    setText('[data-result-progress]', `${completionPercent}%`);

    // Dynamically update the score circle's conic gradient
    const scoreCircle = document.querySelector('.test-result-score-card__circle');
    if (scoreCircle) {
      const degree = (score / 10) * 360;
      scoreCircle.style.background = `conic-gradient(#2f66e8 0deg ${degree}deg, #d9dee8 ${degree}deg 360deg)`;
    }

    // Section 1: "Từ vựng chào hỏi" (Questions 1-10)
    const correctCountSectionOne = questionStates.slice(0, 10).filter((state, index) => {
      return state.status === 'answered' && state.selectedAnswer === TEST_DEMO_QUESTIONS[index].correctAnswer;
    }).length;

    // Section 2: "Mẫu câu giao tiếp" (Questions 11-15)
    const correctCountSectionTwo = questionStates.slice(10, 15).filter((state, index) => {
      return state.status === 'answered' && state.selectedAnswer === TEST_DEMO_QUESTIONS[index + 10].correctAnswer;
    }).length;

    setText('[data-result-section-one]', `${correctCountSectionOne} / 10`);
    setText('[data-result-section-two]', `${correctCountSectionTwo} / 5`);
    setText('[data-result-percent-one]', `${Math.floor((correctCountSectionOne / 10) * 100)}%`);
    setText('[data-result-percent-two]', `${Math.floor((correctCountSectionTwo / 5) * 100)}%`);

    const barOne = document.querySelector('[data-result-bar-one]');
    const barTwo = document.querySelector('[data-result-bar-two]');
    if (barOne) barOne.style.setProperty('--result-width', `${Math.floor((correctCountSectionOne / 10) * 100)}%`);
    if (barTwo) barTwo.style.setProperty('--result-width', `${Math.floor((correctCountSectionTwo / 5) * 100)}%`);

    if (doingScreen) doingScreen.classList.remove('test-taking__screen--active');
    if (resultScreen) resultScreen.classList.add('test-taking__screen--active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      markCurrentQuestionSkippedIfNeeded();

      if (currentQuestionIndex >= TEST_DEMO_QUESTIONS.length - 1) {
        openSubmitModal();
        renderQuestionNavigation();
        renderProgress();
        return;
      }

      currentQuestionIndex += 1;
      renderTestQuestion();
    });
  }

  if (prevButton) {
    prevButton.addEventListener('click', () => {
      markCurrentQuestionSkippedIfNeeded();
      currentQuestionIndex = Math.max(0, currentQuestionIndex - 1);
      renderTestQuestion();
    });
  }

  submitButtons.forEach((button) => {
    button.addEventListener('click', openSubmitModal);
  });

  closeSubmitButtons.forEach((button) => {
    button.addEventListener('click', closeSubmitModal);
  });

  if (confirmSubmitButton) {
    confirmSubmitButton.addEventListener('click', submitTest);
  }

  if (redoButton) {
    redoButton.addEventListener('click', () => {
      window.location.reload();
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSubmitModal();
  });

  renderTestQuestion();
  startTimer();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTestTakingPage);
} else {
  initializeTestTakingPage();
}
