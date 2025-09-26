// Modern Todo App JavaScript

class TodoApp {
  constructor() {
    this.currentCategory = 'today';
    this.selectedTaskId = null;
    this.selectedListEmoji = '📝';
    this.listCounter = 0; // Counter for unique list keys
    this.listOrder = ['today', 'personal', 'work']; // Track order of lists
    this.lastProgressPercentage = 0; // Track progress for celebration trigger
    this.isEmojiPickerForNewTask = false; // Track emoji picker context
    this.currentTheme = 'light'; // Default theme
    
    // Focus Mode properties
    this.focusTimer = null;
    this.focusTimeLeft = 25 * 60; // 25 minutes in seconds
    this.focusTotalTime = 25 * 60;
    this.isFocusActive = false;
    this.focusSessionCount = 0;
    
    // DOM Cache for better performance
    this.domCache = {};
    
    // Event handlers cache
    this.boundHandlers = {};
    
    // Performance optimizations
    this.updateTaskStatsDebounced = this.debounce(this.updateTaskStats.bind(this), 100);
    this.listEmojis = [
      // Work & Productivity
      '📝', '📋', '📌', '📍', '🎯',
      '💼', '💻', '📊', '📈', '📉',
      '💡', '🚀', '⚡', '🔧', '⚙️',
      
      // Life & Home
      '🏠', '🍽️',
      '🛒', '🧹', '🧽', '🧴', '🎁',
      
      // Health & Fitness
      '🏃', '🏋️', '⚽', '🏀', '🎾',
      '🏐', '🧘', '💊', '🩺',
      
      // Education & Learning
      '📖', '✏️', '📐',
      '🔬', '🧪', '🎨', '🖌️', '🖍️',
      
      // Entertainment & Hobbies
      '🎵', '🎶', '🎸', '🎹', '🎤',
      '🎮', '🎯', '🎲', '🃏', '🧩',
      '📸', '🎬', '🎭', '🎨', '🎭',
      
      // Food & Cooking
      '🍕', '🍔', '🍝', '🍜', '🍳',
      '🥘', '🍰', '🧁', '☕',
      
      // Travel & Transportation
      '✈️', '🚗', '🚢', '🚂', '🚁',
      '🏖️', '🏔️', '🗺️', '🧳',
      
      // Special & Celebrations
      '❤️', '⭐', '🔥', '🌟', '💎',
      '🌈', '🎊', '🎉', '🥳', '🏆',
      
      // Nature & Weather
      '🌸', '🌺', '🌻', '🌹', '🌷',
      '🌞', '🌈', '⭐', '☀️', '🌧️',
      
      // Animals
      '🐶', '🐱', '🐰', '🦊', '🐻',
      '🐼', '🦁', '🐯', '🐸', '🦋'
    ];
    this.currentEditingListKey = null;
    this.emojiPickerContext = null; // 'task', 'newTask', 'list'
    this.lists = {
      today: { name: 'Today', emoji: '🌞' },
      personal: { name: 'Personal', emoji: '👤' },
      work: { name: 'Work', emoji: '💼' }
    };
    this.tasks = {
      today: [
        { id: 1, title: 'Studying JavaScript (tag, subtasks, date)', completed: false, subtasks: [
          { text: 'ES6', completed: false },
          { text: 'Arrow function', completed: false },
          { text: 'Destructuring', completed: true },
          { text: 'Spread', completed: false },
          { text: 'Rest', completed: false }
        ], dueDate: '2025-09-15', emoji: '💻', starred: true },
        { id: 2, title: 'NLP', completed: false, subtasks: [], dueDate: '2025-09-20', emoji: '🧠', starred: false },
        { id: 3, title: 'Data mining', completed: false, subtasks: [], dueDate: '2025-09-18', emoji: '🗃️', starred: false },
        { id: 4, title: 'computer graphic', completed: true, subtasks: [], dueDate: '2025-09-10', emoji: '🎨', starred: false }
      ],
      personal: [
        { id: 5, title: 'Buy groceries', completed: false, subtasks: [
          { text: 'Milk', completed: true },
          { text: 'Bread', completed: false },
          { text: 'Eggs', completed: false }
        ], dueDate: '2025-09-14', emoji: '🛒', starred: false },
        { id: 6, title: 'Exercise', completed: false, subtasks: [
          { text: 'Running', completed: false },
          { text: 'Push-ups', completed: true }
        ], dueDate: '2025-09-13', emoji: '🏃', starred: true }
      ],
      work: [
        { id: 7, title: 'Finish project presentation', completed: false, subtasks: [
          { text: 'Create slides', completed: true },
          { text: 'Practice speech', completed: false },
          { text: 'Prepare demo', completed: false }
        ], dueDate: '2025-09-16', emoji: '🖥️', starred: true },
        { id: 8, title: 'Team meeting', completed: true, subtasks: [], dueDate: '2025-09-12', emoji: '👥', starred: false }
      ]
    };
    
    this.loadFromStorage();
    this.init();
  }

  // Storage methods
  saveToStorage() {
    try {
      const data = {
        tasks: this.tasks,
        lists: this.lists,
        listOrder: this.listOrder,
        currentCategory: this.currentCategory,
        listCounter: this.listCounter,
        currentTheme: this.currentTheme,
        lastSaved: Date.now()
      };
      localStorage.setItem('todoApp', JSON.stringify(data));
    } catch (error) {
      console.warn('Could not save to localStorage:', error);
    }
  }

  loadFromStorage() {
    try {
      const data = localStorage.getItem('todoApp');
      if (data) {
        const parsed = JSON.parse(data);
        this.tasks = parsed.tasks || this.tasks;
        this.lists = parsed.lists || this.lists;
        // Enforce fixed emojis for built-in lists to prevent user overrides
        const builtInDefaults = {
          today: '🌞',
          personal: '👤',
          work: '💼'
        };
        for (const k of Object.keys(builtInDefaults)) {
          if (!this.lists[k]) this.lists[k] = { name: k.charAt(0).toUpperCase() + k.slice(1), emoji: builtInDefaults[k] };
          this.lists[k].emoji = builtInDefaults[k];
        }
        this.listOrder = parsed.listOrder || this.listOrder;
        this.currentCategory = parsed.currentCategory || 'today';
        this.listCounter = parsed.listCounter || this.listCounter;
        this.currentTheme = parsed.currentTheme || 'light';
      }
    } catch (error) {
      console.warn('Could not load from localStorage:', error);
    }
  }

  // Auto-save with debouncing
  autoSave = this.debounce(() => {
    this.saveToStorage();
  }, 500);

  // Cleanup method to prevent memory leaks
  cleanup() {
    // Remove event listeners
    document.removeEventListener('click', this.boundHandlers.globalClick);
    document.removeEventListener('keypress', this.boundHandlers.globalKeypress);
    document.removeEventListener('change', this.boundHandlers.globalChange);
    document.removeEventListener('dblclick', this.boundHandlers.globalDoubleClick);
    document.removeEventListener('blur', this.boundHandlers.globalBlur, true);

    if (this.domCache.addListForm) {
      this.domCache.addListForm.removeEventListener('submit', this.boundHandlers.addListFormSubmit);
    }

    // Clear intervals
    if (this.dateUpdateInterval) {
      clearInterval(this.dateUpdateInterval);
    }

    // Clear DOM cache
    this.domCache = {};
    this.boundHandlers = {};
  }

  // Utility methods
  debounce(func, wait) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  throttle(func, limit) {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  getLocalDate() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  }

  // Theme methods
  initTheme() {
    // Apply the saved theme
    this.applyTheme(this.currentTheme);
    
    // Add event listener for theme toggle
    if (this.domCache.themeToggleBtn) {
      this.domCache.themeToggleBtn.addEventListener('click', () => {
        this.toggleTheme();
      });
    }
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme(this.currentTheme);
    this.saveToStorage();
  }

  applyTheme(theme) {
    const body = document.body;
    const themeIcon = this.domCache.themeToggleBtn?.querySelector('.theme-icon');
    
    if (theme === 'dark') {
      body.setAttribute('data-theme', 'dark');
      if (themeIcon) {
        themeIcon.textContent = '☀️';
      }
    } else {
      body.removeAttribute('data-theme');
      if (themeIcon) {
        themeIcon.textContent = '🌙';
      }
    }
  }

  init() {
    this.cacheDOMElements();
    this.initTheme(); // Initialize theme before other elements
    this.initEventHandlers();
    this.bindEvents();
    this.renderNavigation();
    this.renderTasks();
    // Select first available task in the current category (avoid hardcoded id)
    const firstTask = this.tasks[this.currentCategory] && this.tasks[this.currentCategory][0];
    if (firstTask) {
      this.selectTask(firstTask.id);
    } else {
      // Clear detail panel if no tasks
      if (this.domCache.detailPanel) {
        this.domCache.detailPanel.querySelector('.task-detail').innerHTML = '<p>No tasks selected</p>';
      }
      this.selectedTaskId = null;
    }
    this.updateDateTime(); // Initialize real-time date
    this.updateTaskStats(); // Initialize task statistics
    this.initFocusMode(); // Initialize focus mode
    
    // Update date every minute to keep it current
    this.dateUpdateInterval = setInterval(() => {
      this.updateDateTime();
    }, 60000); // Update every 60 seconds
  }

  cacheDOMElements() {
    this.domCache = {
      mainHeader: document.querySelector('.main-header h1'),
      dateElement: document.querySelector('.date'),
      progressFill: document.getElementById('progress-fill'),
      progressText: document.getElementById('progress-text'),
      totalTasks: document.getElementById('total-tasks'),
      completedTasks: document.getElementById('completed-tasks'),
      pendingTasks: document.getElementById('pending-tasks'),
      tasksList: document.querySelector('.tasks-list'),
      addTaskInput: document.querySelector('.add-task-input'),
      sidebarNav: document.querySelector('.sidebar-nav ul'),
      detailPanel: document.querySelector('.detail-panel'),
      taskDetailEmoji: document.querySelector('.task-detail-emoji'),
      taskTitleDisplay: document.querySelector('.task-title-display'),
      taskTitleEditDetail: document.querySelector('.task-title-edit-detail'),
      mainTaskCheckbox: document.querySelector('.main-task-checkbox'),
      subtasksList: document.querySelector('.subtasks-list'),
      subtasksTitle: document.querySelector('.subtasks-section h4'),
      dueDateInput: document.querySelector('.due-date-input'),
      confettiContainer: document.getElementById('confetti-container'),
      congratulationsModal: document.getElementById('congratulations-modal'),
      emojiPickerModal: document.querySelector('.emoji-picker-modal'),
      addListModal: document.querySelector('.add-list-modal'),
      listNameInput: document.querySelector('.list-name-input'),
      selectedEmojiInput: document.querySelector('#selected-emoji'),
      addListForm: document.querySelector('.add-list-form'),
      // Expanded task form elements
      addTaskSimple: document.querySelector('.add-task-simple'),
      addTaskExpanded: document.querySelector('.add-task-expanded'),
      collapseTaskFormBtn: document.querySelector('.collapse-task-form-btn'),
      newTaskTitleInput: document.querySelector('.new-task-title-input'),
      newTaskDeadlineInput: document.querySelector('.new-task-deadline-input'),
      selectedEmojiNewTask: document.querySelector('.selected-emoji'),
      changeEmojiNewTaskBtn: document.querySelector('.change-emoji-new-task-btn'),
      cancelNewTaskBtn: document.querySelector('.cancel-new-task-btn'),
      createNewTaskBtn: document.querySelector('.create-new-task-btn'),
      themeToggleBtn: document.getElementById('theme-toggle'),
      // Focus Mode elements
      focusModeBtn: document.querySelector('.focus-mode-btn'),
      focusModeModal: document.querySelector('.focus-mode-modal'),
      closeFocusBtn: document.querySelector('.close-focus-btn'),
      focusTaskEmoji: document.querySelector('.focus-task-emoji'),
      focusTaskTitle: document.querySelector('.focus-task-title'),
      timerTime: document.querySelector('.timer-time'),
      timerLabel: document.querySelector('.timer-label'),
      timerStartBtn: document.querySelector('.timer-start-btn'),
      timerPauseBtn: document.querySelector('.timer-pause-btn'),
      timerResetBtn: document.querySelector('.timer-reset-btn'),
      presetBtns: document.querySelectorAll('.preset-btn'),
      progressFillFocus: document.querySelector('.focus-progress .progress-fill'),
      sessionInfo: document.querySelector('.session-info'),
      timeSlider: document.querySelector('.time-slider')
    };
  }

  initEventHandlers() {
    // Bind all event handlers once
    this.boundHandlers = {
      globalClick: this.handleGlobalClick.bind(this),
      globalKeypress: this.handleGlobalKeypress.bind(this),
      globalChange: this.handleGlobalChange.bind(this),
      globalInput: this.handleGlobalInput.bind(this),
      globalDoubleClick: this.handleGlobalDoubleClick.bind(this),
      globalBlur: this.handleGlobalBlur.bind(this),
      addListFormSubmit: this.handleAddListFormSubmit.bind(this)
    };
  }
  
  getCurrentDate() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}-${month}-${year}`;
  }
  
  updateDateTime() {
    const currentDate = this.getCurrentDate();
    if (this.domCache.mainHeader) {
      // Use the actual list name instead of category key
      const list = this.lists[this.currentCategory];
      const categoryName = list ? list.name : this.currentCategory.charAt(0).toUpperCase() + this.currentCategory.slice(1);
      this.domCache.mainHeader.innerHTML = `${categoryName}`;
    }
    // Update date separately
    if (this.domCache.dateElement) {
      this.domCache.dateElement.textContent = currentDate;
    }
    // Re-render tasks and detail panel so deadline labels update in real time
    if (typeof this.renderTasks === 'function') {
      this.renderTasks();
    }
    if (this.selectedTaskId) {
      const currentTask = this.findTaskById(this.selectedTaskId);
      if (currentTask && typeof this.renderTaskDetail === 'function') {
        this.renderTaskDetail(currentTask);
      }
    }
  }

  updateTaskStats() {
    const tasks = this.tasks[this.currentCategory] || [];
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const pendingTasks = totalTasks - completedTasks;

    // Calculate progress percentage
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const wasCompleted = this.lastProgressPercentage === 100;
    const isNowCompleted = progressPercentage === 100 && totalTasks > 0;

    // Update the display using cached elements
    if (this.domCache.totalTasks) this.domCache.totalTasks.textContent = totalTasks;
    if (this.domCache.completedTasks) this.domCache.completedTasks.textContent = completedTasks;
    if (this.domCache.pendingTasks) this.domCache.pendingTasks.textContent = pendingTasks;

    // Update progress bar using cached elements
    if (this.domCache.progressFill && this.domCache.progressText) {
      this.domCache.progressFill.style.width = `${progressPercentage}%`;
      this.domCache.progressText.textContent = `${progressPercentage}%`;
      
      // Change progress text color based on completion
      if (progressPercentage === 100) {
        this.domCache.progressText.style.color = '#22c55e';
      } else if (progressPercentage >= 50) {
        this.domCache.progressText.style.color = '#3b82f6';
      } else {
        this.domCache.progressText.style.color = '#f59e0b';
      }
    }

    // Trigger celebration if just reached 100%
    if (isNowCompleted && !wasCompleted) {
      this.showCelebration();
    }

    // Store current progress for next comparison
    this.lastProgressPercentage = progressPercentage;
  }

  showCelebration() {
    // Show confetti only using cached elements
    if (this.domCache.confettiContainer && this.domCache.congratulationsModal) {
      // Start confetti immediately
      this.domCache.confettiContainer.classList.add('active');
      
      // Show congratulations modal after a short delay
      setTimeout(() => {
        this.domCache.congratulationsModal.classList.add('active');
      }, 800);
      
      // Hide confetti after 4 seconds
      setTimeout(() => {
        this.domCache.confettiContainer.classList.remove('active');
      }, 4000);
    }
  }

  bindEvents() {
    // Use event delegation - only 5 event listeners instead of 20+
    document.addEventListener('click', this.boundHandlers.globalClick);
    document.addEventListener('keypress', this.boundHandlers.globalKeypress);
    document.addEventListener('change', this.boundHandlers.globalChange);
    document.addEventListener('input', this.boundHandlers.globalInput);
    document.addEventListener('dblclick', this.boundHandlers.globalDoubleClick);
    document.addEventListener('blur', this.boundHandlers.globalBlur, true);

    // Form submission event
    if (this.domCache.addListForm) {
      this.domCache.addListForm.addEventListener('submit', this.boundHandlers.addListFormSubmit);
    }
  }

  handleGlobalClick(e) {
    const target = e.target;
    const closest = (selector) => target.closest(selector);

    // Navigation events (but not when dragging or clicking drag handle, emoji, or buttons)
    if (closest('.nav-item a') && !closest('.edit-list-btn') && !closest('.delete-list-btn') && !target.closest('.drag-handle-list') && !target.matches('.clickable-emoji')) {
      // Don't navigate if we're dragging
      if (!closest('.nav-item').classList.contains('dragging')) {
        e.preventDefault();
        const link = closest('.nav-item a');
        this.switchCategory(link.dataset.category);
        return;
      }
    }

    // Task selection (but not when clicking buttons)
    if (closest('.task-item') && !closest('button') && !target.matches('input')) {
      const taskId = parseInt(closest('.task-item').dataset.taskId);
      this.selectTask(taskId);
      return;
    }

    // Button actions
    if (target.matches('.delete-task-main-btn') || closest('.delete-task-main-btn')) {
      e.stopPropagation();
      const button = target.matches('.delete-task-main-btn') ? target : closest('.delete-task-main-btn');
      this.deleteTaskFromMain({ target: button });
      return;
    }

    if (target.matches('.edit-task-main-btn') || closest('.edit-task-main-btn')) {
      e.stopPropagation();
      const button = target.matches('.edit-task-main-btn') ? target : closest('.edit-task-main-btn');
      this.editTaskFromMain({ target: button });
      return;
    }

    if (target.matches('.star-task-btn') || closest('.star-task-btn')) {
      e.preventDefault();
      e.stopPropagation();
      const button = target.matches('.star-task-btn') ? target : closest('.star-task-btn');
      const taskId = parseInt(button.closest('.task-item').dataset.taskId);
      this.toggleTaskStar(taskId);
      return;
    }

    if (target.matches('.remove-subtask')) {
      const subtaskItem = closest('.subtask-item');
      const subtaskIndex = parseInt(subtaskItem.dataset.subtaskIndex);
      this.removeSubtaskByIndex(subtaskIndex);
      return;
    }

    if (target.matches('.clickable-emoji')) {
      e.preventDefault();
      e.stopPropagation();
      const listKey = target.getAttribute('data-list');
      console.log('Clicking emoji for list:', listKey); // Debug log
      if (listKey) {
        this.showUniversalEmojiPicker(target, 'list', listKey);
      }
      return;
    }

    if (target.matches('.edit-list-btn') || closest('.edit-list-btn')) {
      e.preventDefault();
      e.stopPropagation();
      const button = target.matches('.edit-list-btn') ? target : closest('.edit-list-btn');
      const listKey = button.getAttribute('data-list');
      this.editListName(listKey);
      return;
    }

    if (target.matches('.delete-list-btn')) {
      e.preventDefault();
      e.stopPropagation();
      this.deleteList(target.dataset.list);
      return;
    }

    // Detail panel buttons
    if (target.matches('.save-changes-btn')) {
      this.saveChanges();
      return;
    }

    if (target.matches('.focus-mode-btn')) {
      this.showFocusMode();
      return;
    }

    if (target.matches('.close-focus-btn')) {
      this.closeFocusMode();
      return;
    }

    if (target.matches('.timer-start-btn')) {
      this.startFocusTimer();
      return;
    }

    if (target.matches('.timer-pause-btn')) {
      this.pauseFocusTimer();
      return;
    }

    if (target.matches('.timer-reset-btn')) {
      this.resetFocusTimer();
      return;
    }

    if (target.matches('.preset-btn')) {
      const minutes = parseInt(target.dataset.minutes);
      this.setFocusPreset(minutes);
      return;
    }



    if (target.matches('.delete-task-btn')) {
      this.deleteTask();
      return;
    }

    if (target.matches('.task-detail-emoji')) {
      this.showUniversalEmojiPicker(target, 'task');
      return;
    }

    if (target.matches('.edit-task-btn')) {
      this.toggleTaskEdit();
      return;
    }

    if (target.matches('.edit-subtask-btn')) {
      this.editSubtaskInline(closest('.subtask-item'));
      return;
    }

    // Modal events
    if (target.matches('.emoji-picker-modal')) {
      this.hideEmojiPicker();
      return;
    }

    if (target.matches('.emoji-option') && target.dataset.emoji) {
      this.changeTaskEmoji(target.dataset.emoji);
      return;
    }

    if (target.matches('.add-list-btn')) {
      this.showAddListModal();
      return;
    }

    if (target.matches('.add-list-modal')) {
      this.hideAddListModal();
      return;
    }

    if (target.matches('.cancel-list-btn')) {
      this.hideAddListModal();
      return;
    }

    if (target.matches('.list-emoji-option') && target.dataset.emoji) {
      this.selectListEmoji(target.dataset.emoji);
      return;
    }

    // Expanded task form events
    if (target.matches('.expand-task-form-btn')) {
      this.showExpandedTaskForm();
      return;
    }

    if (target.matches('.collapse-task-form-btn')) {
      this.hideExpandedTaskForm();
      return;
    }

    if (target.matches('.cancel-new-task-btn')) {
      this.hideExpandedTaskForm();
      return;
    }

    if (target.matches('.create-new-task-btn')) {
      this.createTaskFromExpandedForm();
      return;
    }

    if (target.matches('.change-emoji-new-task-btn')) {
      this.showUniversalEmojiPicker(target, 'newTask');
      return;
    }

    if (target.matches('.selected-emoji') && target.closest('.emoji-selector')) {
      this.showUniversalEmojiPicker(target, 'newTask');
      return;
    }

    // Handle emoji selection for new task
    if (target.matches('.emoji-option') && target.dataset.emoji && this.isEmojiPickerForNewTask) {
      this.selectEmojiForNewTask(target.dataset.emoji);
      return;
    }
  }

  handleGlobalKeypress(e) {
    const target = e.target;

    if (target.matches('.add-task-input') && e.key === 'Enter' && target.value.trim()) {
      this.addTask(target.value.trim());
      target.value = '';
      return;
    }

    if (target.matches('.add-subtask-input') && e.key === 'Enter' && target.value.trim()) {
      this.addSubtask(target.value.trim());
      target.value = '';
      return;
    }

    if (target.matches('.task-title-edit') && e.key === 'Enter') {
      this.saveTaskEdit();
      return;
    }

    if (target.matches('.subtask-edit')) {
      if (e.key === 'Enter') {
        this.saveSubtaskEdit(target.closest('.subtask-item'));
        return;
      } else if (e.key === 'Escape') {
        this.cancelSubtaskEdit(target.closest('.subtask-item'));
        return;
      }
    }
  }

  handleGlobalChange(e) {
    const target = e.target;

    if (target.matches('.task-checkbox')) {
      const taskId = parseInt(target.closest('.task-item').dataset.taskId);
      this.toggleTask(taskId);
      return;
    }

    if (target.matches('.main-task-checkbox')) {
      const task = this.findTaskById(this.selectedTaskId);
      if (task) {
        this.toggleMainTask(task, target.checked);
      }
      return;
    }

    if (target.matches('.subtask-checkbox')) {
      const subtaskItem = target.closest('.subtask-item');
      const subtaskIndex = parseInt(subtaskItem.dataset.subtaskIndex);
      this.toggleSubtask(subtaskIndex, target.checked);
      return;
    }
  }

  handleGlobalInput(e) {
    const target = e.target;

    if (target.matches('.time-slider')) {
      const minutes = parseInt(target.value);
      
      // Remove active state from preset buttons
      this.domCache.presetBtns.forEach(btn => {
        btn.classList.remove('active');
      });
      
      // Update timer immediately
      this.focusTimeLeft = minutes * 60;
      this.focusTotalTime = minutes * 60;
      
      // Update display
      this.updateTimerDisplay();
      this.updateProgress();
      
      // Pause if running
      if (this.isFocusActive) {
        this.pauseFocusTimer();
      }
      
      return;
    }
  }

  handleGlobalDoubleClick(e) {
    const target = e.target;

    if (target.matches('.task-title')) {
      e.stopPropagation();
      const taskId = parseInt(target.closest('.task-item').dataset.taskId);
      this.editTaskInline(taskId, target);
      return;
    }

    if (target.matches('.task-title-display')) {
      e.stopPropagation();
      this.editTaskTitleInDetail(target);
      return;
    }

    if (target.matches('.list-name')) {
      e.preventDefault();
      e.stopPropagation();
      const listKey = target.closest('a').getAttribute('data-category');
      // Prevent editing default lists
      if (!['today', 'personal', 'work'].includes(listKey)) {
        this.editListName(listKey);
      }
      return;
    }

    if (target.matches('.subtask-text')) {
      e.stopPropagation();
      const subtaskItem = target.closest('.subtask-item');
      this.editSubtaskInline(subtaskItem);
      return;
    }
  }

  handleGlobalBlur(e) {
    const target = e.target;

    if (target.matches('.task-title-edit')) {
      this.saveTaskEdit();
      return;
    }

    if (target.matches('.subtask-edit')) {
      // Small delay to check if focus moved to a button in the same subtask item
      setTimeout(() => {
        const activeElement = document.activeElement;
        const subtaskItem = target.closest('.subtask-item');
        
        // Don't save if focus moved to edit or remove button in same subtask
        if (!activeElement || 
            !subtaskItem.contains(activeElement) || 
            (!activeElement.matches('.edit-subtask-btn') && !activeElement.matches('.remove-subtask'))) {
          this.saveSubtaskEdit(subtaskItem);
        }
      }, 100);
      return;
    }
  }

  handleAddListFormSubmit(e) {
    e.preventDefault();
    this.createNewList();
  }

  switchCategory(category) {
    this.currentCategory = category;
    
    // Re-render navigation to ensure it's up to date
    this.renderNavigation();
    
    // Update header with real-time date
    this.updateDateTime();
    
    // Render tasks for selected category
    this.renderTasks();
    
    // Select first task of new category
    const firstTask = this.tasks[category][0];
    if (firstTask) {
      this.selectTask(firstTask.id);
    }
  }

  renderTasks() {
    if (!this.domCache.tasksList) return;
    const tasks = this.tasks[this.currentCategory] || [];
    
    // Separate completed and incomplete tasks
    const incompleteTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);
    
    // Sort incomplete tasks: starred first
    const sortedIncompleteTasks = incompleteTasks.sort((a, b) => {
      if (a.starred && !b.starred) return -1;
      if (!a.starred && b.starred) return 1;
      return 0;
    });
    
    let html = '';
    
    // Add incomplete tasks (draggable)
    html += sortedIncompleteTasks.map(task => `
      <div class="task-item" data-task-id="${task.id}" draggable="true">
        <span class="drag-handle">⋮⋮</span>
        <input type="checkbox" class="task-checkbox">
        <span class="task-emoji">${task.emoji}</span>
        <div class="task-content">
          <span class="task-title">${task.title}</span>
          ${this.formatDeadline(task.dueDate)}
        </div>
        <button class="star-task-btn ${task.starred ? 'starred' : ''}" data-task-id="${task.id}" title="${task.starred ? 'Bỏ đánh dấu quan trọng' : 'Đánh dấu quan trọng'}">
          ★
        </button>
        <button class="edit-task-main-btn" data-task-id="${task.id}" title="Chỉnh sửa task">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </button>
        <button class="delete-task-main-btn" data-task-id="${task.id}" title="Xóa task">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
        <span class="task-arrow">></span>
      </div>
    `).join('');
    
    // Add divider if there are both incomplete and completed tasks
    if (sortedIncompleteTasks.length > 0 && completedTasks.length > 0) {
      html += '<div class="tasks-divider"></div>';
    }
    
    // Add completed tasks (not draggable)
    html += completedTasks.map(task => `
      <div class="task-item completed" data-task-id="${task.id}">
        <input type="checkbox" class="task-checkbox" checked>
        <span class="task-emoji">${task.emoji}</span>
        <div class="task-content">
          <span class="task-title">${task.title}</span>
          ${this.formatDeadline(task.dueDate)}
        </div>
        <button class="star-task-btn ${task.starred ? 'starred' : ''}" data-task-id="${task.id}" title="${task.starred ? 'Bỏ đánh dấu quan trọng' : 'Đánh dấu quan trọng'}">
          ★
        </button>
        <button class="edit-task-main-btn" data-task-id="${task.id}" title="Chỉnh sửa task">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </button>
        <button class="delete-task-main-btn" data-task-id="${task.id}" title="Xóa task">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
        <span class="task-arrow">></span>
      </div>
    `).join('');
    
    this.domCache.tasksList.innerHTML = html;
    
    // Setup drag and drop events
    this.setupDragAndDrop();
    
    // Update task statistics (debounced for better performance)
    this.updateTaskStatsDebounced();
  }

  selectTask(taskId) {
    this.selectedTaskId = taskId;
    const task = this.findTaskById(taskId);
    
    if (!task) return;
    
    // Update detail panel
    this.renderTaskDetail(task);
    
    // Highlight selected task
    document.querySelectorAll('.task-item').forEach(item => {
      item.classList.remove('selected');
    });
    document.querySelector(`[data-task-id="${taskId}"]`)?.classList.add('selected');
  }

  renderTaskDetail(task) {
    // Update main task title and emoji using cached elements
    if (this.domCache.taskTitleDisplay) this.domCache.taskTitleDisplay.textContent = task.title;
    if (this.domCache.taskTitleEditDetail) this.domCache.taskTitleEditDetail.value = task.title;
    if (this.domCache.mainTaskCheckbox) this.domCache.mainTaskCheckbox.checked = task.completed;
    if (this.domCache.taskDetailEmoji) this.domCache.taskDetailEmoji.textContent = task.emoji;
    
    // Update star indicator in task header
    const taskHeader = document.querySelector('.task-header h3');
    if (taskHeader) {
      taskHeader.innerHTML = task.starred 
        ? 'Task: <span class="star-indicator" title="Task quan trọng">⭐</span>'
        : 'Task:';
    }
    
    // Update subtasks
    if (this.domCache.subtasksList) {
      this.domCache.subtasksList.innerHTML = task.subtasks.map((subtask, index) => {
        const subtaskText = typeof subtask === 'string' ? subtask : subtask.text;
        const isCompleted = typeof subtask === 'object' ? subtask.completed : false;
        
        return `
          <div class="subtask-item ${isCompleted ? 'completed' : ''}" data-subtask-index="${index}">
            <input type="checkbox" class="subtask-checkbox" ${isCompleted ? 'checked' : ''}>
            <span class="subtask-text">${subtaskText}</span>
            <input type="text" class="subtask-edit" style="display: none;" value="${subtaskText}">
            <button class="edit-subtask-btn" title="Edit subtask">✏️</button>
            <button class="remove-subtask" title="Remove subtask">×</button>
          </div>
        `;
      }).join('');
    }
    
    // Update subtasks count
    if (this.domCache.subtasksTitle) {
      const completedCount = task.subtasks.filter(s => {
        return typeof s === 'object' ? s.completed : false;
      }).length;
      this.domCache.subtasksTitle.textContent = `Subtasks: (${completedCount}/${task.subtasks.length})`;
    }
    
    // Update due date
    if (this.domCache.dueDateInput) {
      this.domCache.dueDateInput.value = task.dueDate || this.getLocalDate();
    }
  }

  // Render an empty but structurally-preserved detail panel when no task is selected
  renderEmptyDetail() {
    // If detailPanel and expected inner elements exist, populate them with default/empty values
    if (!this.domCache.detailPanel) return;

    // Attempt to preserve existing structure: fill in default values for known cached elements
    if (this.domCache.taskTitleDisplay) this.domCache.taskTitleDisplay.textContent = 'No task selected';
    if (this.domCache.taskTitleEditDetail) this.domCache.taskTitleEditDetail.value = '';
    if (this.domCache.mainTaskCheckbox) this.domCache.mainTaskCheckbox.checked = false;
    if (this.domCache.taskDetailEmoji) this.domCache.taskDetailEmoji.textContent = '📝';
    if (this.domCache.subtasksList) this.domCache.subtasksList.innerHTML = '';
    if (this.domCache.subtasksTitle) this.domCache.subtasksTitle.textContent = 'Subtasks: (0)';
    if (this.domCache.dueDateInput) this.domCache.dueDateInput.value = '';

    // If the .task-detail container is missing expected children (e.g., user replaced innerHTML),
    // re-render a minimal skeleton and then re-cache elements so future operations work.
    const detailContainer = this.domCache.detailPanel.querySelector('.task-detail');
    if (!detailContainer || detailContainer.children.length === 0) {
      // Rebuild minimal detail skeleton
      this.domCache.detailPanel.innerHTML = `
        <div class="task-detail">
          <div class="task-header">
            <h3>Task:</h3>
            <div class="task-main-title">
              <input type="checkbox" class="main-task-checkbox">
              <span class="task-detail-emoji">📝</span>
              <span class="task-title-display">No task selected</span>
              <input type="text" class="task-title-edit-detail" style="display: none;">
            </div>
          </div>
          <div class="focus-mode-section">
            <button class="focus-mode-btn">Focus Mode</button>
          </div>
          <div class="subtasks-section">
            <h4>Subtasks: (0)</h4>
            <div class="add-subtask-form">
              <input type="text" class="add-subtask-input" placeholder="+ Add subtask">
            </div>
            <div class="subtasks-list"></div>
          </div>
          <div class="due-date-section">
            <h4>Due date:</h4>
            <input type="date" class="due-date-input" value="">
          </div>
          <div class="task-actions">
            <button class="delete-task-btn">Delete task</button>
            <button class="save-changes-btn">Save changes</button>
          </div>
        </div>
      `;

      // Re-cache DOM elements that we rely on
      this.cacheDOMElements();
      // Re-bind any event listeners that depend on these elements (lightweight)
      this.bindEvents();
    }
  }

  addTask(title) {
    const newId = Math.max(...Object.values(this.tasks).flat().map(t => t.id)) + 1;
    const randomEmoji = this.listEmojis[Math.floor(Math.random() * this.listEmojis.length)];
    const newTask = {
      id: newId,
      title: title,
      completed: false,
      subtasks: [],
      dueDate: this.getLocalDate(),
      emoji: randomEmoji,
      starred: false
    };
    
    this.tasks[this.currentCategory].push(newTask);
    this.renderTasks();
    this.selectTask(newId);
    this.autoSave(); // Auto-save after adding task
  }

  toggleTask(taskId) {
    const task = this.findTaskById(taskId);
    if (task) {
      const newCompletedState = !task.completed;
      this.toggleMainTask(task, newCompletedState);
    }
  }

  toggleMainTask(task, isCompleted) {
    if (!task) return;
    
    const wasCompleted = task.completed;
    task.completed = isCompleted;
    
    // If task is being completed and has subtasks, auto-complete all subtasks
    if (isCompleted && !wasCompleted && task.subtasks && task.subtasks.length > 0) {
      task.subtasks.forEach(subtask => {
        if (typeof subtask === 'object') {
          subtask.completed = true;
        }
      });
      
      // Show notification for auto-completing subtasks
      this.showNotification(`✅ All subtasks auto-completed for "${task.title}"!`, 'success');
    }
    // If task is being uncompleted and has subtasks, auto-uncomplete all subtasks
    else if (!isCompleted && wasCompleted && task.subtasks && task.subtasks.length > 0) {
      task.subtasks.forEach(subtask => {
        if (typeof subtask === 'object') {
          subtask.completed = false;
        }
      });
      
      // Show notification for auto-uncompleting subtasks
      this.showNotification(`📝 All subtasks marked incomplete for "${task.title}"`, 'info');
    }
    
    this.renderTasks();
    this.renderTaskDetail(task);
    this.autoSave(); // Auto-save after toggling task
  }

  toggleTaskStar(taskId) {
    const task = this.findTaskById(taskId);
    if (!task) return;
    
    task.starred = !task.starred;
    this.autoSave();
    this.renderTasks();
    
    // Update detail panel if this task is currently shown
    if (this.selectedTaskId === taskId) {
      this.renderTaskDetail(task);
    }
    
    // Show notification
    const message = task.starred 
      ? `⭐ "${task.title}" đã được đánh dấu quan trọng!`
      : `📝 "${task.title}" đã bỏ đánh dấu quan trọng`;
    this.showNotification(message, task.starred ? 'success' : 'info');
  }

  addSubtask(subtaskText) {
    const task = this.findTaskById(this.selectedTaskId);
    if (task && subtaskText.trim()) {
      // Add as object with completed state
      task.subtasks.push({ text: subtaskText.trim(), completed: false });
      
      // If task was completed, mark it as incomplete since we added a new incomplete subtask
      if (task.completed) {
        task.completed = false;
        
        // Update the main task checkbox in the detail panel
        if (this.domCache.mainTaskCheckbox) {
          this.domCache.mainTaskCheckbox.checked = false;
        }
        
        // Re-render the task list to show the uncompleted state
        this.renderTasks();
        
        // Show an info message
        this.showNotification(`📝 Task "${task.title}" marked as incomplete - new subtask added`, 'info');
      }
      
      this.renderTaskDetail(task);
      this.autoSave(); // Auto-save after adding subtask
    }
  }

  toggleSubtask(subtaskIndex, isCompleted) {
    const task = this.findTaskById(this.selectedTaskId);
    if (task && !isNaN(subtaskIndex) && subtaskIndex >= 0 && subtaskIndex < task.subtasks.length) {
      // Handle both string and object formats
      if (typeof task.subtasks[subtaskIndex] === 'string') {
        // Convert string to object format
        task.subtasks[subtaskIndex] = {
          text: task.subtasks[subtaskIndex],
          completed: isCompleted
        };
      } else {
        // Update existing object
        task.subtasks[subtaskIndex].completed = isCompleted;
      }
      
      // Update UI immediately
      const subtaskItem = document.querySelector(`[data-subtask-index="${subtaskIndex}"]`);
      if (subtaskItem) {
        subtaskItem.classList.toggle('completed', isCompleted);
      }
      
      // Update subtasks counter immediately
      this.updateSubtasksCounter(task);
      
      // Check if all subtasks are completed and auto-complete the main task
      this.checkAndAutoCompleteTask(task);
      
      this.autoSave(); // Auto-save after toggling subtask
    }
  }

  updateSubtasksCounter(task) {
    if (this.domCache.subtasksTitle && task) {
      const completedCount = task.subtasks.filter(s => {
        return typeof s === 'object' ? s.completed : false;
      }).length;
      this.domCache.subtasksTitle.textContent = `Subtasks: (${completedCount}/${task.subtasks.length})`;
    }
  }

  checkAndAutoCompleteTask(task) {
    // Only process if task has subtasks
    if (task && task.subtasks && task.subtasks.length > 0) {
      const completedSubtasks = task.subtasks.filter(s => {
        return typeof s === 'object' ? s.completed : false;
      }).length;
      
      // If all subtasks are completed and task is not yet completed, auto-complete the main task
      if (completedSubtasks === task.subtasks.length && !task.completed) {
        task.completed = true;
        
        // Update the main task checkbox in the detail panel
        if (this.domCache.mainTaskCheckbox) {
          this.domCache.mainTaskCheckbox.checked = true;
        }
        
        // Re-render the task list to show the completed state
        this.renderTasks();
        
        // Re-render the task detail to update the UI
        this.renderTaskDetail(task);
        
        // Show a celebration message
        this.showNotification(`🎉 Task "${task.title}" auto-completed! All subtasks done!`, 'success');
      }
      // If some subtasks are incomplete and task is completed, auto-uncheck the main task
      else if (completedSubtasks < task.subtasks.length && task.completed) {
        task.completed = false;
        
        // Update the main task checkbox in the detail panel
        if (this.domCache.mainTaskCheckbox) {
          this.domCache.mainTaskCheckbox.checked = false;
        }
        
        // Re-render the task list to show the uncompleted state
        this.renderTasks();
        
        // Re-render the task detail to update the UI
        this.renderTaskDetail(task);
        
        // Show an info message
        this.showNotification(`📝 Task "${task.title}" marked as incomplete - subtasks remaining`, 'info');
      }
    }
  }

  removeSubtask(subtaskText) {
    const task = this.findTaskById(this.selectedTaskId);
    if (task) {
      task.subtasks = task.subtasks.filter(s => {
        const text = typeof s === 'string' ? s : s.text;
        return text !== subtaskText;
      });
      this.renderTaskDetail(task);
      this.autoSave(); // Auto-save after removing subtask
    }
  }

  removeSubtaskByIndex(subtaskIndex) {
    const task = this.findTaskById(this.selectedTaskId);
    if (task && !isNaN(subtaskIndex) && subtaskIndex >= 0 && subtaskIndex < task.subtasks.length) {
      task.subtasks.splice(subtaskIndex, 1);
      this.renderTaskDetail(task);
      this.autoSave(); // Auto-save after removing subtask
    }
  }

  editSubtaskInline(subtaskItem) {
    if (!subtaskItem) return;
    
    const textSpan = subtaskItem.querySelector('.subtask-text');
    const editInput = subtaskItem.querySelector('.subtask-edit');
    const editBtn = subtaskItem.querySelector('.edit-subtask-btn');
    
    if (!textSpan || !editInput || !editBtn) return;
    
    // If already editing, don't start another edit
    if (editInput.style.display !== 'none') return;
    
    // Store original value for cancel functionality
    editInput.dataset.originalValue = textSpan.textContent;
    
    // Add editing class to keep buttons visible
    subtaskItem.classList.add('editing');
    
    // Show input, hide text
    textSpan.style.display = 'none';
    editInput.style.display = 'inline';
    editInput.value = textSpan.textContent;
    
    // Change edit button to indicate editing mode
    editBtn.innerHTML = '💾';
    editBtn.title = 'Save subtask';
    
    // Focus and select text
    editInput.focus();
    editInput.select();
  }

  saveSubtaskEdit(subtaskItem) {
    if (!subtaskItem) return;
    
    const textSpan = subtaskItem.querySelector('.subtask-text');
    const editInput = subtaskItem.querySelector('.subtask-edit');
    const editBtn = subtaskItem.querySelector('.edit-subtask-btn');
    const subtaskIndex = parseInt(subtaskItem.dataset.subtaskIndex);
    
    if (!textSpan || !editInput || !editBtn || isNaN(subtaskIndex)) return;
    
    // If not in edit mode, ignore
    if (editInput.style.display === 'none') return;
    
    const newValue = editInput.value.trim();
    const originalValue = editInput.dataset.originalValue;
    
    if (newValue && newValue !== originalValue) {
      // Update the task data
      const task = this.findTaskById(this.selectedTaskId);
      if (task && task.subtasks[subtaskIndex] !== undefined) {
        // Handle both string and object formats
        if (typeof task.subtasks[subtaskIndex] === 'string') {
          task.subtasks[subtaskIndex] = { text: newValue, completed: false };
        } else {
          task.subtasks[subtaskIndex].text = newValue;
        }
        
        // Update UI
        textSpan.textContent = newValue;
        
        // Auto-save
        this.autoSave();
      }
    }
    
    // Exit edit mode
    this.exitSubtaskEditMode(subtaskItem);
  }

  cancelSubtaskEdit(subtaskItem) {
    if (!subtaskItem) return;
    
    const editInput = subtaskItem.querySelector('.subtask-edit');
    
    if (editInput && editInput.dataset.originalValue) {
      editInput.value = editInput.dataset.originalValue;
    }
    
    this.exitSubtaskEditMode(subtaskItem);
  }

  exitSubtaskEditMode(subtaskItem) {
    if (!subtaskItem) return;
    
    const textSpan = subtaskItem.querySelector('.subtask-text');
    const editInput = subtaskItem.querySelector('.subtask-edit');
    const editBtn = subtaskItem.querySelector('.edit-subtask-btn');
    
    if (!textSpan || !editInput || !editBtn) return;
    
    // Remove editing class
    subtaskItem.classList.remove('editing');
    
    // Show text, hide input
    textSpan.style.display = 'inline';
    editInput.style.display = 'none';
    
    // Reset edit button
    editBtn.innerHTML = '✏️';
    editBtn.title = 'Edit subtask';
    
    // Clear stored original value
    delete editInput.dataset.originalValue;
  }

  saveChanges() {
    const task = this.findTaskById(this.selectedTaskId);
    if (task) {
      // Update due date
      if (this.domCache.dueDateInput) {
        task.dueDate = this.domCache.dueDateInput.value || this.getLocalDate();
      }
      
      // Update title if changed - check both display and edit input
      const titleDisplay = this.domCache.taskTitleDisplay;
      const titleEditInput = this.domCache.taskTitleEditDetail;
      
      if (titleEditInput && titleEditInput.style.display !== 'none') {
        // Currently editing - save from input
        const newTitle = titleEditInput.value.trim();
        if (newTitle) {
          task.title = newTitle;
          titleDisplay.textContent = newTitle;
          // Switch back to display mode
          titleDisplay.style.display = 'inline-block';
          titleEditInput.style.display = 'none';
        }
      } else if (titleDisplay) {
        // Not editing - use display text
        task.title = titleDisplay.textContent;
      }
      
      if (this.domCache.mainTaskCheckbox) {
        task.completed = this.domCache.mainTaskCheckbox.checked;
      }
      
      this.renderTasks();
      this.autoSave(); // Auto-save after manual save
      
      // Show feedback
      const btn = document.querySelector('.save-changes-btn');
      if (btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Saved!';
        btn.style.background = '#22c55e';
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '#fbbf24';
        }, 1500);
      }
    }
  }

  deleteTask() {
    if (this.selectedTaskId && confirm('Are you sure you want to delete this task?')) {
      this.tasks[this.currentCategory] = this.tasks[this.currentCategory].filter(t => t.id !== this.selectedTaskId);
      this.renderTasks();
      this.saveToStorage(); // Persist immediately after deleting task to avoid debounce race
      
      // Select first available task
      const firstTask = this.tasks[this.currentCategory][0];
      if (firstTask) {
        this.selectTask(firstTask.id);
      } else {
        // Clear detail panel if no tasks (preserve DOM structure)
        if (this.domCache.detailPanel) {
          this.renderEmptyDetail();
        }
      }
    }
  }

  deleteTaskFromMain(e) {
    const taskId = parseInt(e.target.getAttribute('data-task-id'));
    if (taskId && confirm('Bạn có chắc chắn muốn xóa task này?')) {
      // Remove task from all categories
      for (let category in this.tasks) {
        this.tasks[category] = this.tasks[category].filter(t => t.id !== taskId);
      }
      
      // Re-render tasks
      this.renderTasks();
      this.saveToStorage(); // Persist immediately after deleting task to avoid debounce race
      
      // Update task stats and progress bar (already called in renderTasks)
      
      // If the deleted task was selected, clear detail panel or select another
      if (this.selectedTaskId === taskId) {
        const firstTask = this.tasks[this.currentCategory][0];
        if (firstTask) {
          this.selectTask(firstTask.id);
        } else {
          if (this.domCache.detailPanel) {
            this.renderEmptyDetail();
          }
          this.selectedTaskId = null;
        }
      }
    }
  }

  editTaskFromMain(e) {
    const taskId = parseInt(e.target.getAttribute('data-task-id'));
    const taskElement = e.target.closest('.task-item');
    const titleElement = taskElement.querySelector('.task-title');
    this.editTaskInline(taskId, titleElement);
  }

  editTaskInline(taskId, titleElement) {
    if (titleElement.querySelector('input')) {
      return; // Already editing this task
    }

    const task = this.findTaskById(taskId);
    if (!task) return;

    const originalTitle = task.title;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = originalTitle;
    input.className = 'task-edit-input';
    
    // Replace title with input
    titleElement.innerHTML = '';
    titleElement.appendChild(input);
    input.focus();
    input.select();

    // Save on Enter
    const saveEdit = () => {
      const newTitle = input.value.trim();
      if (newTitle && newTitle !== originalTitle) {
        task.title = newTitle;
        this.renderTasks();
        
        // Update detail panel if this task is selected
        if (this.selectedTaskId === taskId) {
          this.renderTaskDetail(task);
        }
      } else {
        // Restore original title
        titleElement.textContent = originalTitle;
      }
    };

    // Cancel on Escape
    const cancelEdit = () => {
      titleElement.textContent = originalTitle;
    };

    // Event listeners
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
      }
    });

    input.addEventListener('blur', saveEdit);
  }

  editTaskTitleInDetail(titleElement) {
    const editInput = titleElement.nextElementSibling; // .task-title-edit-detail
    if (!editInput || editInput.style.display !== 'none') {
      return; // Already editing
    }

    const currentText = titleElement.textContent.trim();
    editInput.value = currentText;
    
    // Hide display span and show input
    titleElement.style.display = 'none';
    editInput.style.display = 'inline-block';
    editInput.focus();
    editInput.select();

    const saveEdit = () => {
      const newTitle = editInput.value.trim();
        if (newTitle && newTitle !== currentText) {
        // Update the task data
        if (this.selectedTaskId) {
          const task = this.findTaskById(this.selectedTaskId);
          if (task) {
            task.title = newTitle;
            this.autoSave();
            
            // Update main task list
            this.renderTasks();
            
            // Update detail panel display
            titleElement.textContent = newTitle;
          }
        }
      }      // Show display span and hide input
      titleElement.style.display = 'inline-block';
      editInput.style.display = 'none';
    };

    const cancelEdit = () => {
      editInput.value = currentText;
      titleElement.style.display = 'inline-block';
      editInput.style.display = 'none';
    };

    // Event listeners
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
      }
    });

    editInput.addEventListener('blur', saveEdit);
  }

  findTaskById(taskId) {
    return Object.values(this.tasks).flat().find(task => task.id === taskId);
  }

  setupDragAndDrop() {
    if (!this.domCache.tasksList) return;
    
    const taskItems = this.domCache.tasksList.querySelectorAll('.task-item[draggable="true"]');
    
    taskItems.forEach(item => {
      item.addEventListener('dragstart', this.handleDragStart.bind(this));
      item.addEventListener('dragover', this.handleDragOver.bind(this));
      item.addEventListener('drop', this.handleDrop.bind(this));
      item.addEventListener('dragend', this.handleDragEnd.bind(this));
    });

    // Add dragover to the tasks list container for empty areas
    this.domCache.tasksList.addEventListener('dragover', (e) => {
      // Only handle if we're not over a specific task item
      if (!e.target.closest('.task-item')) {
        e.preventDefault();
        const dragging = document.querySelector('.dragging');
        if (dragging) {
          const divider = this.domCache.tasksList.querySelector('.tasks-divider');
          const firstCompleted = this.domCache.tasksList.querySelector('.task-item.completed');
          
          if (divider) {
            this.domCache.tasksList.insertBefore(dragging, divider);
          } else if (firstCompleted) {
            this.domCache.tasksList.insertBefore(dragging, firstCompleted);
          } else {
            this.domCache.tasksList.appendChild(dragging);
          }
        }
      }
    });
  }

  handleDragStart(e) {
    this.draggedElement = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
  }

  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    // Don't allow dropping on completed tasks
    if (e.currentTarget.classList.contains('completed')) {
      return;
    }
    
    const container = e.currentTarget.parentNode;
    const afterElement = this.getDragAfterElement(container, e.clientY);
    const dragging = document.querySelector('.dragging');
    
    if (afterElement == null) {
      // Find the position before divider or completed tasks
      const divider = container.querySelector('.tasks-divider');
      const firstCompleted = container.querySelector('.task-item.completed');
      
      if (divider) {
        container.insertBefore(dragging, divider);
      } else if (firstCompleted) {
        container.insertBefore(dragging, firstCompleted);
      } else {
        container.appendChild(dragging);
      }
    } else {
      container.insertBefore(dragging, afterElement);
    }
  }

  handleDrop(e) {
    e.preventDefault();
    this.updateTaskOrder();
  }

  handleDragEnd(e) {
    e.target.classList.remove('dragging');
    this.draggedElement = null;
  }

  getDragAfterElement(container, y) {
    // Only consider incomplete tasks for positioning
    const draggableElements = [...container.querySelectorAll('.task-item[draggable="true"]:not(.dragging):not(.completed)')];
    
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  updateTaskOrder() {
    const taskElements = document.querySelectorAll('.task-item[draggable="true"]');
    const newOrder = [];
    
    taskElements.forEach(element => {
      const taskId = parseInt(element.dataset.taskId);
      const task = this.findTaskById(taskId);
      if (task && !task.completed) {
        newOrder.push(task);
      }
    });
    
    // Update the tasks array with new order, keeping completed tasks at the end
    const completedTasks = this.tasks[this.currentCategory].filter(task => task.completed);
    this.tasks[this.currentCategory] = [...newOrder, ...completedTasks];
  }

  // List Drag and Drop Methods
  setupListDragAndDrop() {
    if (!this.domCache.sidebarNav) return;
    
    const listItems = this.domCache.sidebarNav.querySelectorAll('.nav-item[draggable="true"]');
    
    listItems.forEach(item => {
      item.addEventListener('dragstart', this.handleListDragStart.bind(this));
      item.addEventListener('dragover', this.handleListDragOver.bind(this));
      item.addEventListener('drop', this.handleListDrop.bind(this));
      item.addEventListener('dragend', this.handleListDragEnd.bind(this));
    });

    // Add dragover to the sidebar nav container for empty areas
    this.domCache.sidebarNav.addEventListener('dragover', (e) => {
      // Only handle if we're not over a specific nav item
      if (!e.target.closest('.nav-item')) {
        e.preventDefault();
        const dragging = document.querySelector('.nav-item.dragging');
        if (dragging) {
          this.domCache.sidebarNav.appendChild(dragging);
        }
      }
    });
  }

  handleListDragStart(e) {
    const listKey = e.currentTarget.querySelector('a').getAttribute('data-category');
    const builtInLists = ['today', 'personal', 'work'];
    
    // Prevent dragging built-in lists
    if (builtInLists.includes(listKey)) {
      e.preventDefault();
      return;
    }
    
    this.draggedListElement = e.currentTarget;
    this.draggedListElement.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.draggedListElement.outerHTML);
  }

  handleListDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const container = this.domCache.sidebarNav;
    const afterElement = this.getListDragAfterElement(container, e.clientY);
    const dragging = document.querySelector('.nav-item.dragging');
    
    if (afterElement == null) {
      container.appendChild(dragging);
    } else {
      container.insertBefore(dragging, afterElement);
    }
  }

  handleListDrop(e) {
    e.preventDefault();
    this.updateListOrder();
  }

  handleListDragEnd(e) {
    if (this.draggedListElement) {
      this.draggedListElement.classList.remove('dragging');
      this.draggedListElement = null;
    }
  }

  getListDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.nav-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  updateListOrder() {
    const listElements = this.domCache.sidebarNav.querySelectorAll('.nav-item a[data-category]');
    const newOrder = [];
    
    listElements.forEach(element => {
      const categoryKey = element.dataset.category;
      if (categoryKey && this.lists[categoryKey]) {
        newOrder.push(categoryKey);
      }
    });
    
    // Update the listOrder array
    this.listOrder = newOrder;
    
    // Auto-save the new order
    this.autoSave();
  }

  showEmojiPicker() {
    // Close add-list modal if open
    this.hideAddListModal();
    
    if (this.domCache.emojiPickerModal) {
      this.domCache.emojiPickerModal.style.display = 'flex';
    }
  }

  hideEmojiPicker() {
    if (this.domCache.emojiPickerModal) {
      this.domCache.emojiPickerModal.style.display = 'none';
    }
  }

  changeTaskEmoji(emoji) {
    const task = this.findTaskById(this.selectedTaskId);
    if (task) {
      task.emoji = emoji;
      
      // Update detail panel emoji
      if (this.domCache.taskDetailEmoji) {
        this.domCache.taskDetailEmoji.textContent = emoji;
      }
      
      // Re-render tasks to update the list
      this.renderTasks();
      
      // Hide emoji picker
      this.hideEmojiPicker();
      this.autoSave(); // Auto-save after changing emoji

    }
  }

  // Add List Methods
  showAddListModal() {
    // Close task emoji picker if open
    this.hideEmojiPicker();
    
    // Render dynamic emoji picker
    this.renderListEmojiPicker();
    
    if (this.domCache.addListModal) {
      this.domCache.addListModal.style.display = 'flex';
    }
    if (this.domCache.listNameInput) {
      this.domCache.listNameInput.focus();
    }
    this.selectedListEmoji = '📝'; // Set default emoji
    if (this.domCache.selectedEmojiInput) {
      this.domCache.selectedEmojiInput.value = '📝';
    }
    this.updateListEmojiSelection();
  }

  hideAddListModal() {
    if (this.domCache.addListModal) {
      this.domCache.addListModal.style.display = 'none';
    }
    if (this.domCache.listNameInput) {
      this.domCache.listNameInput.value = '';
    }
    if (this.domCache.selectedEmojiInput) {
      this.domCache.selectedEmojiInput.value = '📝';
    }
    this.selectedListEmoji = '📝'; // Default emoji
    this.updateListEmojiSelection();
  }

  selectListEmoji(emoji) {
    this.selectedListEmoji = emoji;
    if (this.domCache.selectedEmojiInput) {
      this.domCache.selectedEmojiInput.value = emoji;
    }
    this.updateListEmojiSelection();
  }

  renderListEmojiPicker() {
    const emojiPickerContainer = document.querySelector('.list-emoji-picker');
    if (!emojiPickerContainer) return;
    
    // Clear existing emojis
    emojiPickerContainer.innerHTML = '';
    
    // Render emojis from listEmojis array
    this.listEmojis.forEach(emoji => {
      const emojiSpan = document.createElement('span');
      emojiSpan.className = 'list-emoji-option';
      emojiSpan.dataset.emoji = emoji;
      emojiSpan.textContent = emoji;
      emojiPickerContainer.appendChild(emojiSpan);
    });
  }

  updateListEmojiSelection() {
    document.querySelectorAll('.list-emoji-option').forEach(option => {
      option.classList.remove('selected');
      if (option.dataset.emoji === this.selectedListEmoji) {
        option.classList.add('selected');
      }
    });
  }

  // Expanded task form methods
  showExpandedTaskForm() {
    this.DOM.expandedTaskForm.style.display = 'block';
    this.DOM.expandTaskFormBtn.style.display = 'none';
    this.DOM.taskTitleInput.focus();
    
    // Set default date to today
    this.DOM.taskDateInput.value = this.getLocalDate();
  }

  hideExpandedTaskForm() {
    this.DOM.expandedTaskForm.style.display = 'none';
    this.DOM.expandTaskFormBtn.style.display = 'block';
    
    // Reset form
    this.DOM.taskTitleInput.value = '';
    this.DOM.taskDateInput.value = '';
    this.resetNewTaskEmoji();
  }

  resetNewTaskEmoji() {
    if (this.DOM.selectedEmojiSpan) {
      this.DOM.selectedEmojiSpan.textContent = '📝';
    }
  }

  showEmojiPickerForNewTask() {
    this.isEmojiPickerForNewTask = true;
    this.DOM.emojiPicker.style.display = 'block';
  }

  selectEmojiForNewTask(emoji) {
    if (this.DOM.selectedEmojiSpan) {
      this.DOM.selectedEmojiSpan.textContent = emoji;
    }
    this.isEmojiPickerForNewTask = false;
    this.DOM.emojiPicker.style.display = 'none';
  }

  createTaskFromExpandedForm() {
    const title = this.DOM.taskTitleInput.value.trim();
    const date = this.DOM.taskDateInput.value;
    const emoji = this.DOM.selectedEmojiSpan ? this.DOM.selectedEmojiSpan.textContent : '📝';

    if (!title) {
      this.DOM.taskTitleInput.focus();
      return;
    }

    if (!this.currentList) {
      alert('Vui lòng chọn một danh sách trước!');
      return;
    }

    const newTask = {
      id: this.generateId(),
      title: title,
      completed: false,
      emoji: emoji,
      subtasks: [],
      dueDate: date && date.trim() ? date : this.getLocalDate(),
      starred: false
    };

    this.currentList.tasks.push(newTask);
    this.saveLists();
    this.renderTasks();
    this.hideExpandedTaskForm();
    // Show success message
    this.showMessage(`Đã thêm task "${title}" thành công!`);
  }

  formatDeadline(dueDate) {
    if (!dueDate) return '';
    
    const date = new Date(dueDate);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    // Reset time for comparison
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) {
      return '<span class="task-deadline today">Hôm nay</span>';
    } else if (date.getTime() === tomorrow.getTime()) {
      return '<span class="task-deadline tomorrow">Ngày mai</span>';
    } else if (date < today) {
      return '<span class="task-deadline overdue">Quá hạn</span>';
    } else {
      const options = { month: 'short', day: 'numeric' };
      return `<span class="task-deadline">${date.toLocaleDateString('vi-VN', options)}</span>`;
    }
  }

  createNewList() {
    const listName = this.domCache.listNameInput ? this.domCache.listNameInput.value.trim() : '';
    
    if (!listName) {
      alert('Please enter a list name');
      return;
    }

    // Create unique category key using counter to allow duplicate names
    this.listCounter++;
    const categoryKey = `list_${this.listCounter}`;
    
    // Use selected emoji or default to 📝 if none selected
    const listEmoji = this.selectedListEmoji || '📝';

    // Add new list
    this.lists[categoryKey] = {
      name: listName,
      emoji: listEmoji
    };
    
    // Initialize empty tasks array for new list
    this.tasks[categoryKey] = [];
    
    // Add to order array (new lists go to the end)
    this.listOrder.push(categoryKey);
    
    // Add to navigation
    this.renderNavigation();
    
    // Switch to new list
    this.switchCategory(categoryKey);
    
    // Hide modal
    this.hideAddListModal();
    
    // Auto-save after creating list
    this.autoSave();
    
    // Show success message
    this.showSuccessMessage(`List "${listName}" created successfully!`);
  }

  renderNavigation() {
    if (!this.domCache.sidebarNav) return;
    this.domCache.sidebarNav.innerHTML = '';
    
    // Use listOrder to maintain creation order
    this.listOrder.forEach(key => {
      const list = this.lists[key];
      if (!list) return;
      
      const navItem = document.createElement('li');
      navItem.className = 'nav-item';
      
      // Built-in lists (today, personal, work) cannot be dragged or deleted
      const builtInLists = ['today', 'personal', 'work'];
      const isBuiltIn = builtInLists.includes(key);
      
      // Only custom lists can be dragged
      if (!isBuiltIn) {
        navItem.draggable = true;
      }
      
      if (key === this.currentCategory) {
        navItem.classList.add('active');
      }
      
      navItem.innerHTML = `
        <a href="#" data-category="${key}">
          ${!isBuiltIn ? '<span class="drag-handle-list">⋮⋮</span>' : ''}
          ${!isBuiltIn
            ? `<span class="nav-emoji clickable-emoji" data-list="${key}">${list.emoji}</span>`
            : `<span class="nav-emoji" data-list="${key}">${list.emoji}</span>`}
          <span class="list-name">${list.name}</span>
          <div class="list-actions">
            ${!isBuiltIn ? `<button class="edit-list-btn" data-list="${key}" title="Chỉnh sửa tên list">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
            </button>` : ''}
            ${!isBuiltIn ? `<button class="delete-list-btn" data-list="${key}" title="Xóa list">×</button>` : ''}
          </div>
        </a>
      `;
      
      this.domCache.sidebarNav.appendChild(navItem);
    });
    
    // Setup drag and drop for list items
    this.setupListDragAndDrop();
  }

  deleteList(listKey) {
    // Prevent deleting built-in lists
    const builtInLists = ['today', 'personal', 'work'];
    if (builtInLists.includes(listKey)) {
      alert('Cannot delete built-in lists');
      return;
    }
    
    const listName = this.lists[listKey] ? this.lists[listKey].name : 'Unknown';
    
    if (confirm(`Are you sure you want to delete "${listName}" list? This action cannot be undone.`)) {
      // Delete the list and its tasks
      delete this.lists[listKey];
      delete this.tasks[listKey];
      
      // Remove from listOrder array
      this.listOrder = this.listOrder.filter(key => key !== listKey);
      
      // If current category is being deleted, switch to 'today'
      if (this.currentCategory === listKey) {
        this.switchCategory('today');
      } else {
        // Just re-render navigation
        this.renderNavigation();
      }
      
      // Auto-save after deleting list
      this.autoSave();
      
      this.showSuccessMessage(`List "${listName}" deleted successfully!`);
    }
  }

  editListName(listKey) {
    const list = this.lists[listKey];
    if (!list) return;

    const navItem = document.querySelector(`a[data-category="${listKey}"]`);
    const listNameElement = navItem.querySelector('.list-name');
    
    if (listNameElement.querySelector('input')) {
      return; // Already editing
    }

    const originalName = list.name;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = originalName;
    input.className = 'list-name-edit-input';
    
    // Replace name with input
    listNameElement.innerHTML = '';
    listNameElement.appendChild(input);
    input.focus();
    input.select();

    // Save on Enter
    const saveEdit = () => {
      const newName = input.value.trim();
      if (newName && newName !== originalName) {
        this.lists[listKey].name = newName;
        this.renderNavigation();
        
        // Update main content header if editing current list
        if (listKey === this.currentCategory) {
          this.updateDateTime();
        }
        
        // Auto-save changes
        this.autoSave();
      } else {
        // Restore original name
        listNameElement.textContent = originalName;
      }
    };

    // Cancel on Escape
    const cancelEdit = () => {
      listNameElement.textContent = originalName;
    };

    // Event listeners
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
      }
    });

    input.addEventListener('blur', saveEdit);
  }

  showUniversalEmojiPicker(triggerElement, context, contextData = null) {
    console.log('showUniversalEmojiPicker called:', context, contextData); // Debug log
    
    if (!triggerElement) {
      console.error('No trigger element provided');
      return;
    }
    
    // Hide old emoji picker modal if exists
    this.hideEmojiPicker();
    
    // Remove any existing universal emoji picker
    const existingPicker = document.querySelector('.universal-emoji-picker');
    if (existingPicker) {
      existingPicker.remove();
    }

    // Set context
    this.emojiPickerContext = context;
    if (context === 'list') {
      this.currentEditingListKey = contextData;
    }

    // Choose emoji set and header based on context
    let emojiSet, headerText;
    switch (context) {
      case 'list':
        emojiSet = this.listEmojis;
        headerText = 'Chọn icon cho list';
        break;
      case 'task':
      case 'newTask':
      default:
        emojiSet = this.listEmojis;
        headerText = 'Chọn emoji cho task';
        break;
    }

    // Create emoji picker
    const picker = document.createElement('div');
    picker.className = 'universal-emoji-picker';
    picker.innerHTML = `
      <div class="emoji-picker-header">${headerText}</div>
      <div class="emoji-grid">
        ${emojiSet.map(emoji => `
          <button class="emoji-option" data-emoji="${emoji}" data-context="${context}">${emoji}</button>
        `).join('')}
      </div>
    `;

    // Position picker near the trigger element
    const rect = triggerElement.getBoundingClientRect();
    
    // Calculate initial position
    let top = rect.bottom + 5;
    let left = rect.left;
    
    // Get picker dimensions (estimated)
    const pickerWidth = 280;
    const pickerHeight = 250;
    
    // Check if picker would overflow right edge
    if (left + pickerWidth > window.innerWidth) {
      left = window.innerWidth - pickerWidth - 10;
    }
    
    // Check if picker would overflow left edge
    if (left < 10) {
      left = 10;
    }
    
    // Check if picker would overflow bottom edge
    if (top + pickerHeight > window.innerHeight) {
      top = rect.top - pickerHeight - 5;
    }
    
    // Check if picker would overflow top edge (after moving above)
    if (top < 10) {
      top = 10;
    }
    
    picker.style.cssText = `
      position: fixed;
      top: ${top}px;
      left: ${left}px;
      z-index: 1000;
    `;

    document.body.appendChild(picker);

    // Add event listeners for emoji selection
    picker.addEventListener('click', (e) => {
      if (e.target.matches('.emoji-option')) {
        const selectedEmoji = e.target.getAttribute('data-emoji');
        this.handleEmojiSelection(selectedEmoji, context, contextData);
        picker.remove();
      }
    });

    // Close picker when clicking outside
    setTimeout(() => {
      document.addEventListener('click', (e) => {
        if (!picker.contains(e.target) && e.target !== triggerElement) {
          picker.remove();
        }
      }, { once: true });
    }, 100);
  }

  handleEmojiSelection(emoji, context, contextData) {
    switch (context) {
      case 'list':
        this.updateListEmoji(contextData, emoji);
        break;
      case 'task':
        this.changeTaskEmoji(emoji);
        break;
      case 'newTask':
        this.handleNewTaskEmojiSelection(emoji);
        break;
    }
  }

  handleNewTaskEmojiSelection(emoji) {
    // Update selected emoji for new task
    this.selectedListEmoji = emoji;
    if (this.domCache.selectedEmojiNewTask) {
      this.domCache.selectedEmojiNewTask.textContent = emoji;
    }
  }

  updateListEmoji(listKey, newEmoji) {
    if (!this.lists[listKey]) return;

    // Prevent changing emojis for built-in lists
    const builtInLists = ['today', 'personal', 'work'];
    if (builtInLists.includes(listKey)) {
      this.showNotification('Không thể thay đổi biểu tượng cho built-in lists.', 'info');
      return;
    }

    this.lists[listKey].emoji = newEmoji;
    this.renderNavigation();
    this.autoSave();

    // Show notification
    this.showNotification(`🎨 Icon list đã được cập nhật!`, 'success');
  }

  showSuccessMessage(message) {
    // Create temporary success message
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 500;
      z-index: 1001;
      animation: slideIn 0.3s ease;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }

  initFocusMode() {
    // Initialize timer display
    this.updateTimerDisplay();
    this.updateProgress();
    this.updateSessionInfo();
  }

  // Focus Mode Methods
  showFocusMode() {
    if (!this.selectedTaskId) {
      this.showNotification('Please select a task first!', 'info');
      return;
    }

    const task = this.findTaskById(this.selectedTaskId);
    if (!task) return;

    // Update focus modal with current task
    if (this.domCache.focusTaskEmoji) {
      this.domCache.focusTaskEmoji.textContent = task.emoji;
    }
    if (this.domCache.focusTaskTitle) {
      this.domCache.focusTaskTitle.textContent = task.title;
    }

    // Show modal
    if (this.domCache.focusModeModal) {
      this.domCache.focusModeModal.style.display = 'flex';
    }

    // Update session info
    this.updateSessionInfo();
  }

  closeFocusMode() {
    if (this.domCache.focusModeModal) {
      this.domCache.focusModeModal.style.display = 'none';
    }
    
    // Pause timer if running
    if (this.isFocusActive) {
      this.pauseFocusTimer();
    }
  }

  startFocusTimer() {
    this.isFocusActive = true;
    
    // Show/hide appropriate buttons
    if (this.domCache.timerStartBtn) this.domCache.timerStartBtn.style.display = 'none';
    if (this.domCache.timerPauseBtn) this.domCache.timerPauseBtn.style.display = 'inline-block';
    
    // Update timer label
    if (this.domCache.timerLabel) this.domCache.timerLabel.textContent = 'Focus Time - Stay Focused!';
    
    // Start countdown
    this.focusTimer = setInterval(() => {
      this.focusTimeLeft--;
      this.updateTimerDisplay();
      this.updateProgress();
      
      if (this.focusTimeLeft <= 0) {
        this.completeFocusSession();
      }
    }, 1000);
    
    this.showNotification('🎯 Focus session started! Stay focused!', 'success');
  }

  pauseFocusTimer() {
    this.isFocusActive = false;
    
    // Clear interval
    if (this.focusTimer) {
      clearInterval(this.focusTimer);
      this.focusTimer = null;
    }
    
    // Show/hide appropriate buttons
    if (this.domCache.timerStartBtn) this.domCache.timerStartBtn.style.display = 'inline-block';
    if (this.domCache.timerPauseBtn) this.domCache.timerPauseBtn.style.display = 'none';
    
    // Update timer label
    if (this.domCache.timerLabel) this.domCache.timerLabel.textContent = 'Focus Time - Paused';
    
    this.showNotification('⏸️ Focus session paused', 'info');
  }

  resetFocusTimer() {
    // Pause if running
    if (this.isFocusActive) {
      this.pauseFocusTimer();
    }
    
    // Reset time to selected preset
    const activePreset = document.querySelector('.preset-btn.active');
    const minutes = activePreset ? parseInt(activePreset.dataset.minutes) : 25;
    this.focusTimeLeft = minutes * 60;
    this.focusTotalTime = minutes * 60;
    
    // Update display
    this.updateTimerDisplay();
    this.updateProgress();
    
    // Reset timer label
    if (this.domCache.timerLabel) this.domCache.timerLabel.textContent = 'Focus Time';
    
    this.showNotification('🔄 Timer reset', 'info');
  }

  setFocusPreset(minutes) {
    // Update active preset button
    this.domCache.presetBtns.forEach(btn => {
      btn.classList.remove('active');
      if (parseInt(btn.dataset.minutes) === minutes) {
        btn.classList.add('active');
      }
    });
    
    // Reset timer with new duration
    this.focusTimeLeft = minutes * 60;
    this.focusTotalTime = minutes * 60;
    
    // Update display
    this.updateTimerDisplay();
    this.updateProgress();
    
    // Pause if running
    if (this.isFocusActive) {
      this.pauseFocusTimer();
    }
  }

  updateTimerDisplay() {
    const minutes = Math.floor(this.focusTimeLeft / 60);
    const seconds = this.focusTimeLeft % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (this.domCache.timerTime) {
      this.domCache.timerTime.textContent = timeString;
    }
  }

  updateProgress() {
    const progress = ((this.focusTotalTime - this.focusTimeLeft) / this.focusTotalTime) * 100;
    if (this.domCache.progressFillFocus) {
      this.domCache.progressFillFocus.style.width = `${progress}%`;
    }
  }



  completeFocusSession() {
    // Stop timer
    this.pauseFocusTimer();
    
    // Increment session count
    this.focusSessionCount++;
    this.updateSessionInfo();
    
    // Show completion notification
    this.showNotification('🎉 Focus session completed! Great work!', 'success');
    
    // Play completion sound (optional)
    this.playCompletionSound();

    // Auto-complete the currently selected task when a focus session finishes
    if (this.selectedTaskId) {
      const task = this.findTaskById(this.selectedTaskId);
      if (task && !task.completed) {
        // Use existing toggleMainTask to ensure subtasks and UI are handled
        this.toggleMainTask(task, true);
        // Additional notification to indicate auto-completion via Focus Mode
        this.showNotification(`✅ Task "${task.title}" được hoàn thành tự động bởi Focus Mode`, 'success');
      }
    }
    
    // Reset timer for next session
    setTimeout(() => {
      this.resetFocusTimer();
    }, 2000);
  }

  updateSessionInfo() {
    if (this.domCache.sessionInfo) {
      this.domCache.sessionInfo.textContent = `Session ${this.focusSessionCount + 1} of today`;
    }
  }

  playCompletionSound() {
    // Create audio context for completion sound
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.log('Audio not supported');
    }
  }

  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : '#3b82f6'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 10000;
      font-weight: 500;
      max-width: 300px;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.style.opacity = '1';
      notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}

// Global function to hide congratulations modal and confetti
function hideCongratulations() {
  const congratulationsModal = document.getElementById('congratulations-modal');
  const confettiContainer = document.getElementById('confetti-container');
  
  if (congratulationsModal) {
    congratulationsModal.classList.remove('active');
  }
  if (confettiContainer) {
    confettiContainer.classList.remove('active');
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new TodoApp();
});
document.head.appendChild(style);