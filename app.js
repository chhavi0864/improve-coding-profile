// State management
let state = {
  goals: [],
  activeGoalId: null,
  memoryLog: [],
  selectedModel: 'gemini-2.5-flash',
  customModel: '',
  chatMessages: [],
  selectedDayNumber: null // Tracks which day's problems/chat are currently selected
};

// Global Problem Bank
let problemBank = [];

// Comprehensive DSA Roadmap Hierarchy
const DSA_ROADMAP_HIERARCHY = [
  {
    id: 1,
    name: "Programming Fundamentals",
    topics: ["Time Complexity", "Space Complexity", "Big O Analysis", "Recursion Basics", "Bit Manipulation"],
    weight: 1.2
  },
  {
    id: 2,
    name: "Arrays",
    topics: ["Array Traversal", "Prefix Sum", "Difference Arrays", "Kadane's Algorithm", "Matrix Operations"],
    weight: 1.5
  },
  {
    id: 3,
    name: "Strings",
    topics: ["String Manipulation", "Pattern Matching", "Hashing", "Rabin-Karp", "KMP Algorithm", "Trie Basics"],
    weight: 1.3
  },
  {
    id: 4,
    name: "Hashing",
    topics: ["Hash Maps", "Hash Sets", "Frequency Counting", "Custom Hashing"],
    weight: 1.2
  },
  {
    id: 5,
    name: "Two Pointers",
    topics: ["Opposite Direction", "Same Direction", "Fast & Slow Pointers"],
    weight: 1.0
  },
  {
    id: 6,
    name: "Sliding Window",
    topics: ["Fixed Window", "Variable Window", "Monotonic Window"],
    weight: 1.0
  },
  {
    id: 7,
    name: "Searching",
    topics: ["Linear Search", "Binary Search", "Binary Search on Answer", "Ternary Search"],
    weight: 1.1
  },
  {
    id: 8,
    name: "Sorting",
    topics: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort", "Heap Sort", "Counting/Radix Sort"],
    weight: 1.4
  },
  {
    id: 9,
    name: "Linked Lists",
    topics: ["Singly Linked List", "Doubly Linked List", "Circular Linked List", "Fast & Slow Pointer Techniques"],
    weight: 1.2
  },
  {
    id: 10,
    name: "Stacks",
    topics: ["Stack Operations", "Monotonic Stack", "Expression Evaluation", "Next Greater Element"],
    weight: 1.1
  },
  {
    id: 11,
    name: "Queues",
    topics: ["Simple Queue", "Circular Queue", "Deque", "Priority Queue"],
    weight: 1.0
  },
  {
    id: 12,
    name: "Trees",
    topics: ["Binary Trees", "Tree Traversals", "Binary Search Trees", "Balanced Trees", "AVL Trees", "Segment Trees", "Fenwick Trees"],
    weight: 2.0
  },
  {
    id: 13,
    name: "Heaps",
    topics: ["Min Heap", "Max Heap", "Heap Operations", "Top-K Problems"],
    weight: 1.0
  },
  {
    id: 14,
    name: "Greedy Algorithms",
    topics: ["Interval Problems", "Scheduling Problems", "Activity Selection", "Huffman Coding"],
    weight: 1.1
  },
  {
    id: 15,
    name: "Backtracking",
    topics: ["Subsets", "Permutations", "Combinations", "N-Queens", "Sudoku Solver"],
    weight: 1.2
  },
  {
    id: 16,
    name: "Graphs",
    topics: ["Graph Representation", "BFS", "DFS", "Connected Components", "Topological Sort", "Shortest Paths", "Minimum Spanning Trees", "Strongly Connected Components"],
    weight: 2.0
  },
  {
    id: 17,
    name: "Advanced Graph Algorithms",
    topics: ["Dijkstra's Algorithm", "Bellman-Ford", "Floyd-Warshall", "Union-Find (DSU)", "Kruskal's Algorithm", "Prim's Algorithm"],
    weight: 1.4
  },
  {
    id: 18,
    name: "Dynamic Programming",
    topics: ["Memoization", "Tabulation", "1D DP", "2D DP", "Knapsack Pattern", "LIS Pattern", "DP on Trees", "DP on Graphs", "Bitmask DP"],
    weight: 2.5
  },
  {
    id: 19,
    name: "Advanced Data Structures",
    topics: ["Trie", "Segment Tree", "Fenwick Tree (BIT)", "Sparse Table", "Disjoint Set Union", "Ordered Sets/Maps"],
    weight: 1.3
  },
  {
    id: 20,
    name: "Mathematical Algorithms",
    topics: ["Number Theory", "Prime Numbers", "Sieve of Eratosthenes", "GCD/LCM", "Modular Arithmetic", "Combinatorics"],
    weight: 1.2
  },
  {
    id: 21,
    name: "Advanced Topics",
    topics: ["Divide and Conquer", "Meet in the Middle", "Bitmasking", "String Algorithms", "Computational Geometry"],
    weight: 1.3
  }
];

// DOM Elements
const modelSelect = document.getElementById('modelSelect');
const customModelInput = document.getElementById('customModelInput');
const checkOllamaBtn = document.getElementById('checkOllamaBtn');
const connectionState = document.getElementById('connectionState');
const goalInput = document.getElementById('goalInput');
const durationInput = document.getElementById('durationInput');
const generateBtn = document.getElementById('generateBtn');
const activeGoalsList = document.getElementById('activeGoalsList');
const activeGoalTitle = document.getElementById('activeGoalTitle');
const activeGoalProgressLabel = document.getElementById('activeGoalProgressLabel');
const activeGoalStatusBadge = document.getElementById('activeGoalStatusBadge');
const roadmapProgressFill = document.getElementById('roadmapProgressFill');
const roadmapTimeline = document.getElementById('roadmapTimeline');
const problemTopicLabel = document.getElementById('problemTopicLabel');
const problemsList = document.getElementById('problemsList');
const chatHistory = document.getElementById('chatHistory');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');
const memoryPillList = document.getElementById('memoryPillList');
const clearStateBtn = document.getElementById('clearStateBtn');

// Modal Elements
const replanModal = document.getElementById('replanModal');
const replanTriggerText = document.getElementById('replanTriggerText');
const prereqIdentifiedList = document.getElementById('prereqIdentifiedList');
const replanExplanation = document.getElementById('replanExplanation');
const replanPreview = document.getElementById('replanPreview');
const applyReplanBtn = document.getElementById('applyReplanBtn');

// Local Storage Keys
const STORAGE_GOALS = 'pathfinder_goals';
const STORAGE_MEMORY = 'pathfinder_memory';
const STORAGE_ACTIVE_GOAL_ID = 'pathfinder_active_goal_id';
const STORAGE_SELECTED_MODEL = 'pathfinder_selected_model';
const STORAGE_CUSTOM_MODEL = 'pathfinder_custom_model';
const STORAGE_CHAT_MESSAGES = 'pathfinder_chat_messages';

// Initialize App
window.addEventListener('DOMContentLoaded', async () => {
  // Load data from Local Storage
  loadStateFromLocalStorage();
  
  // Set initial UI values
  modelSelect.value = state.selectedModel;
  customModelInput.value = state.customModel;
  if (state.selectedModel === 'custom') {
    customModelInput.style.display = 'inline-block';
  } else {
    customModelInput.style.display = 'none';
  }
  
  // Load static problemBank.json
  try {
    const response = await fetch('problemBank.json');
    if (!response.ok) throw new Error("Could not load problem bank JSON");
    problemBank = await response.json();
    console.log("Problem Bank Loaded:", problemBank);
  } catch (error) {
    console.error("Failed to load static problem bank:", error);
    showNotification("Error loading problem bank static JSON file. Some features may be disabled.", "danger");
  }

  // Setup Event Listeners
  setupEventListeners();

  // Initial Render
  renderActiveGoalsList();
  
  if (state.activeGoalId) {
    selectActiveGoal(state.activeGoalId);
  } else {
    renderRoadmapEmptyState();
  }

  // Check status on startup
  checkOllamaStatus();

  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
});

// Event Listeners Setup
function setupEventListeners() {
  // Model Select change
  modelSelect.addEventListener('change', (e) => {
    state.selectedModel = e.target.value;
    localStorage.setItem(STORAGE_SELECTED_MODEL, state.selectedModel);
    if (state.selectedModel === 'custom') {
      customModelInput.style.display = 'inline-block';
      state.customModel = customModelInput.value.trim();
      localStorage.setItem(STORAGE_CUSTOM_MODEL, state.customModel);
    } else {
      customModelInput.style.display = 'none';
    }
    checkOllamaStatus();
  });

  // Custom Model Input change
  customModelInput.addEventListener('input', (e) => {
    state.customModel = e.target.value.trim();
    localStorage.setItem(STORAGE_CUSTOM_MODEL, state.customModel);
  });

  // Check Ollama button click
  checkOllamaBtn.addEventListener('click', checkOllamaStatus);

  // Generate Goal
  generateBtn.addEventListener('click', handleGenerateGoal);

  // Clear roadmap/problems when goal input is cleared
  goalInput.addEventListener('input', () => {
    if (!goalInput.value.trim()) {
      // If input is empty, clear the active goal and show empty states
      state.activeGoalId = null;
      localStorage.removeItem(STORAGE_ACTIVE_GOAL_ID);
      renderRoadmapEmptyState();
      renderProblemsEmptyState();
      renderActiveGoalsList();
      renderMemoryPills();
    }
  });

  // Send Chat message
  chatSendBtn.addEventListener('click', handleSendMessage);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
  });

  // Clear State
  clearStateBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to delete all goals, memory logs, and saved configurations?")) {
      localStorage.removeItem(STORAGE_GOALS);
      localStorage.removeItem(STORAGE_MEMORY);
      localStorage.removeItem(STORAGE_ACTIVE_GOAL_ID);
      localStorage.removeItem(STORAGE_SELECTED_MODEL);
      localStorage.removeItem(STORAGE_CUSTOM_MODEL);
      localStorage.removeItem(STORAGE_CHAT_MESSAGES);
      
      state = {
        goals: [],
        activeGoalId: null,
        memoryLog: [],
        selectedModel: 'gemini-2.5-flash',
        customModel: '',
        chatMessages: [],
        selectedDayNumber: null
      };
      
      modelSelect.value = 'gemini-2.5-flash';
      customModelInput.value = '';
      customModelInput.style.display = 'none';
      renderActiveGoalsList();
      renderRoadmapEmptyState();
      renderProblemsEmptyState();
      renderMemoryPills();
      
      chatHistory.innerHTML = `<div class="chat-bubble assistant">Hello! Pathfinder's state has been reset. Set a goal above to get started.</div>`;
      showNotification("All local data cleared.", "success");
      checkOllamaStatus();
    }
  });
}

// Local Storage Handlers
function loadStateFromLocalStorage() {
  try {
    const goalsJSON = localStorage.getItem(STORAGE_GOALS);
    state.goals = goalsJSON ? JSON.parse(goalsJSON) : [];
  } catch (e) { state.goals = []; }

  try {
    const memoryJSON = localStorage.getItem(STORAGE_MEMORY);
    state.memoryLog = memoryJSON ? JSON.parse(memoryJSON) : [];
  } catch (e) { state.memoryLog = []; }

  try {
    const chatJSON = localStorage.getItem(STORAGE_CHAT_MESSAGES);
    state.chatMessages = chatJSON ? JSON.parse(chatJSON) : [];
  } catch (e) { state.chatMessages = []; }

  state.activeGoalId = localStorage.getItem(STORAGE_ACTIVE_GOAL_ID) || null;
  state.selectedModel = localStorage.getItem(STORAGE_SELECTED_MODEL) || 'gemini-2.5-flash';
  state.customModel = localStorage.getItem(STORAGE_CUSTOM_MODEL) || '';
}

function saveGoalsToLocalStorage() {
  localStorage.setItem(STORAGE_GOALS, JSON.stringify(state.goals));
}

function saveMemoryToLocalStorage() {
  localStorage.setItem(STORAGE_MEMORY, JSON.stringify(state.memoryLog));
  renderMemoryPills();
}

function saveChatToLocalStorage() {
  localStorage.setItem(STORAGE_CHAT_MESSAGES, JSON.stringify(state.chatMessages));
}

// Ollama Server Connection Handler
let ollamaModelsList = [];
let isOllamaOnline = false;

async function checkOllamaStatus() {
  connectionState.className = "badge badge-warning";
  connectionState.innerText = "Checking...";
  checkOllamaBtn.disabled = true;
  
  try {
    const response = await fetch('/api/models');
    if (!response.ok) throw new Error("Backend connection failed.");
    const data = await response.json();
    
    if (data.running) {
      isOllamaOnline = true;
      ollamaModelsList = data.models || [];
      
      const modelToCheck = state.selectedModel === 'custom' ? state.customModel : state.selectedModel;
      
      if (!modelToCheck) {
        connectionState.className = "badge badge-info";
        connectionState.innerText = "Gemini Online / Select Model";
      } else {
        const isInstalled = ollamaModelsList.some(m => 
          m.name.toLowerCase() === modelToCheck.toLowerCase() ||
          m.name.toLowerCase().startsWith(modelToCheck.toLowerCase() + ":")
        );
        
        if (isInstalled) {
          connectionState.className = "badge badge-success";
          connectionState.innerText = `Gemini Online: ${modelToCheck}`;
        } else {
          connectionState.className = "badge badge-danger";
          connectionState.innerText = `${modelToCheck} NOT supported`;
          showNotification(`Model '${modelToCheck}' is not supported by Gemini API. Check your model name.`, 'danger');
        }
      }
    } else {
      isOllamaOnline = false;
      connectionState.className = "badge badge-danger";
      connectionState.innerText = "Gemini Offline";
      showNotification(data.error || "Gemini API key is missing or invalid.", "danger");
    }
  } catch (error) {
    isOllamaOnline = false;
    connectionState.className = "badge badge-danger";
    connectionState.innerText = "Server Offline";
    showNotification("Cannot connect to Pathfinder backend server. Make sure it is running.", "danger");
  } finally {
    checkOllamaBtn.disabled = false;
    if (window.lucide) window.lucide.createIcons();
  }
}

// Notification Helper
function showNotification(message, type = 'info') {
  // Simple toast creator
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.zIndex = '9999';
  toast.style.padding = '0.75rem 1.5rem';
  toast.style.borderRadius = '8px';
  toast.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)';
  toast.style.fontWeight = '600';
  toast.style.fontSize = '0.9rem';
  toast.style.display = 'flex';
  toast.style.alignItems = 'center';
  toast.style.gap = '0.5rem';
  toast.style.animation = 'spin 0.3s ease-out'; // just generic pop
  
  let icon = 'info';
  if (type === 'success') {
    toast.style.background = 'rgba(16, 185, 129, 0.9)';
    toast.style.color = '#fff';
    icon = 'check-circle';
  } else if (type === 'danger') {
    toast.style.background = 'rgba(239, 68, 68, 0.9)';
    toast.style.color = '#fff';
    icon = 'alert-triangle';
  } else {
    toast.style.background = 'rgba(59, 130, 246, 0.9)';
    toast.style.color = '#fff';
    icon = 'info';
  }

  toast.innerHTML = `<i data-lucide="${icon}" style="width:16px; height:16px;"></i><span>${message}</span>`;
  document.body.appendChild(toast);
  
  if (window.lucide) window.lucide.createIcons();
  
  setTimeout(() => {
    toast.style.transition = 'opacity 0.5s ease';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 500);
  }, 3000);
}

// Empty State Renderers
function renderRoadmapEmptyState() {
  roadmapTimeline.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">
        <i data-lucide="map" style="width: 48px; height: 48px;"></i>
      </div>
      <h3>Your Study Roadmap</h3>
      <p>Once you define a learning goal (e.g. "Learn Arrays and DP in 5 days"), Pathfinder will design a customized day-by-day roadmap here.</p>
    </div>
  `;
  activeGoalTitle.innerText = "No Goal Selected";
  activeGoalProgressLabel.innerText = "Progress: 0%";
  roadmapProgressFill.style.width = '0%';
  activeGoalStatusBadge.innerHTML = `<span class="badge badge-muted">Inactive</span>`;
  if (window.lucide) window.lucide.createIcons();
}

function renderProblemsEmptyState() {
  problemsList.innerHTML = `
    <div class="empty-state" style="padding: 2rem; min-height: 200px;">
      <p>Select a day in your roadmap to view matched practice problems.</p>
    </div>
  `;
  problemTopicLabel.innerText = "Current Topic: None Selected";
}

// Memory Log Pill list renderer
function renderMemoryPills() {
  // Get last 10 entries
  const last10 = state.memoryLog.slice(-10).reverse();
  if (last10.length === 0) {
    memoryPillList.innerHTML = `<span style="color: var(--text-muted); font-size: 0.7rem;">No memory yet</span>`;
    return;
  }
  
  memoryPillList.innerHTML = last10.map(item => {
    let emoji = '🧠';
    if (item.event === 'solved') emoji = '✅';
    if (item.event === 'struggled') emoji = '⚠️';
    if (item.event === 'roadmap_created') emoji = '🗺️';
    if (item.event === 'roadmap_adapted') emoji = '⚡';
    
    // Short label
    const label = `${emoji} ${item.target}`;
    return `<span class="memory-pill" title="${item.event} on ${item.target} (Day ${item.day})">${label}</span>`;
  }).join('');
}

// Render list of Active Goals in Sidebar
function renderActiveGoalsList() {
  if (state.goals.length === 0) {
    activeGoalsList.innerHTML = `
      <div class="empty-state" style="padding: 1rem; min-height: auto;">
        <p style="font-size: 0.8rem;">No active roadmaps. Create one above.</p>
      </div>
    `;
    return;
  }
  
  activeGoalsList.innerHTML = state.goals.map(goal => {
    // Calculate progress percentage
    const completedDays = goal.roadmap.filter(d => d.status === 'completed').length;
    const progressPercent = goal.roadmap.length > 0 ? Math.round((completedDays / goal.roadmap.length) * 100) : 0;
    const isActive = goal.id === state.activeGoalId ? 'active' : '';
    
    return `
      <div class="goal-item ${isActive}" onclick="selectActiveGoal('${goal.id}')">
        <div class="goal-item-header">
          <span class="goal-item-title">${escapeHTML(goal.title)}</span>
          <span class="badge badge-info">${progressPercent}%</span>
        </div>
        <div class="goal-item-meta">
          ${goal.roadmap.length} Days • Created ${new Date(goal.createdAt).toLocaleDateString()}
        </div>
      </div>
    `;
  }).join('');
}

// Switch Tabs in the Right Panel (Problems vs Chat)
function switchTab(tabId) {
  const probBtn = document.getElementById('tabProblemsBtn');
  const chatBtn = document.getElementById('tabChatBtn');
  const probPane = document.getElementById('problemsPane');
  const chatPane = document.getElementById('chatPane');
  
  if (tabId === 'problems') {
    probBtn.classList.add('active');
    chatBtn.classList.remove('active');
    probPane.classList.add('active');
    chatPane.classList.remove('active');
  } else {
    chatBtn.classList.add('active');
    probBtn.classList.remove('active');
    chatPane.classList.add('active');
    probPane.classList.remove('active');
  }
}

// Clean response strings for json parser
function parseJsonFromResponse(responseString) {
  let clean = responseString.trim();
  // Strip code block wrappers
  if (clean.startsWith('```json')) {
    clean = clean.substring(7);
  } else if (clean.startsWith('```')) {
    clean = clean.substring(3);
  }
  if (clean.endsWith('```')) {
    clean = clean.substring(0, clean.length - 3);
  }
  
  // Sometimes models output text before/after JSON. Let's find first '[' or '{' and last ']' or '}'
  const startIdx = Math.min(
    clean.indexOf('[') === -1 ? Infinity : clean.indexOf('['),
    clean.indexOf('{') === -1 ? Infinity : clean.indexOf('{')
  );
  const endIdx = Math.max(
    clean.lastIndexOf(']'),
    clean.lastIndexOf('}')
  );
  
  if (startIdx !== Infinity && endIdx !== -1 && endIdx > startIdx) {
    clean = clean.substring(startIdx, endIdx + 1);
  }
  
  return JSON.parse(clean.trim());
}

// Call Gemini API
async function callBackendGenerate(prompt, systemInstruction = null) {
  const modelToCheck = state.selectedModel === 'custom' ? state.customModel : state.selectedModel;
  
  if (!modelToCheck) {
    throw new Error("Please select or enter a model name first.");
  }

  const requestBody = {
    prompt,
    systemInstruction,
    model: modelToCheck
  };

  console.groupCollapsed('[Pathfinder Ollama] Request payload');
  console.log('Payload:', requestBody);
  console.groupEnd();

  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const errorMsg = data.error || `HTTP Error ${response.status}`;
    throw new Error(errorMsg);
  }

  const data = await response.json();
  return data.text;
}

// Generate Goal logic
async function handleGenerateGoal() {
  const goalText = goalInput.value.trim();
  const duration = parseInt(durationInput.value) || 20;

  if (!goalText) {
    showNotification("Please enter a learning goal first.", "danger");
    return;
  }

  setGenerateButtonLoading(true);
  
  try {
    let roadmapData = [];
    
    // Build DSA hierarchy summary for context
    const dsaHierarchySummary = DSA_ROADMAP_HIERARCHY.map(h => 
      `${h.id}. ${h.name}: ${h.topics.join(", ")}`
    ).join("\n");

    const prompt = `You are Pathfinder, a specialized action-oriented AI study assistant for DSA (Data Structures & Algorithms).

COMPREHENSIVE DSA ROADMAP HIERARCHY:
${dsaHierarchySummary}

User Goal: "${goalText}"
Duration: ${duration} days

Your task: Generate a day-by-day learning roadmap that:
1. Aligns with the user's goal (e.g., "interview prep" = focus on practical patterns; "complete DSA" = comprehensive coverage)
2. Progresses from fundamentals to advanced concepts
3. Allocates topics proportionally (more days for important sections like Trees, Graphs, DP)
4. Selects specific topics/subtopics from the hierarchy above

Return ONLY a valid JSON array of ${duration} objects with:
- "day": Number (1 to ${duration})
- "topic": String (specific topic from the hierarchy, e.g., "Arrays - Prefix Sum" or "Dynamic Programming - Knapsack Pattern")

Guidelines:
- Start with Programming Fundamentals if duration > 10 days
- Include 2-3 related subtopics per day for reinforcement
- For interview prep: emphasize Arrays, Hashing, Two Pointers, Sliding Window, Trees, Graphs, DP
- For complete course: include all 21 sections proportionally
- No markdown, code blocks, or extra text. Return raw JSON only.`;
    
    const responseText = await callBackendGenerate(prompt);
    roadmapData = parseJsonFromResponse(responseText);
    
    if (!Array.isArray(roadmapData) || roadmapData.length === 0) {
      throw new Error("Invalid roadmap format. Needs to be a non-empty array.");
    }
    
    // Create new goal object
    const newGoal = {
      id: 'goal_' + Date.now(),
      title: goalText,
      targetDays: duration,
      roadmap: roadmapData.map(item => ({
        day: item.day,
        topic: item.topic,
        status: 'pending' // 'pending' | 'completed' | 'struggled'
      })),
      createdAt: Date.now()
    };
    
    state.goals.push(newGoal);
    saveGoalsToLocalStorage();
    
    // Add memory log
    addMemoryLogEntry(1, goalText, 'roadmap_created', `Generated ${duration}-day study roadmap`);
    
    // Set active
    selectActiveGoal(newGoal.id);
    renderActiveGoalsList();
    goalInput.value = '';
    showNotification("Roadmap generated successfully!", "success");
    
  } catch (error) {
    console.error(error);
    showNotification(error.message || "Failed to generate roadmap. Make sure Ollama and backend are running.", "danger");
  } finally {
    setGenerateButtonLoading(false);
  }
}

function setGenerateButtonLoading(isLoading) {
  if (isLoading) {
    generateBtn.disabled = true;
    const spanEl = generateBtn.querySelector('span');
    if (spanEl) spanEl.innerText = "Generating Roadmap...";
    generateBtn.classList.add('btn-loading');
  } else {
    generateBtn.disabled = false;
    const spanEl = generateBtn.querySelector('span');
    if (spanEl) spanEl.innerText = "Generate Roadmap";
    generateBtn.classList.remove('btn-loading');
  }
  if (window.lucide) window.lucide.createIcons();
}

// Select active goal
function selectActiveGoal(goalId) {
  state.activeGoalId = goalId;
  localStorage.setItem(STORAGE_ACTIVE_GOAL_ID, goalId);
  
  const activeGoal = state.goals.find(g => g.id === goalId);
  if (!activeGoal) {
    renderRoadmapEmptyState();
    return;
  }
  
  // Set default selected day to the first incomplete day, or day 1 if all complete
  const firstIncomplete = activeGoal.roadmap.find(d => d.status === 'pending' || d.status === 'struggled');
  state.selectedDayNumber = firstIncomplete ? firstIncomplete.day : 1;
  
  // Render Roadmap & Problems
  renderRoadmap();
  const selectedDay = activeGoal.roadmap.find(d => d.day === state.selectedDayNumber);
  if (selectedDay) {
    renderProblems(selectedDay.topic);
    focusChatOnTopic(selectedDay.day, selectedDay.topic);
  }
  
  // Render Sidebar lists active highlight
  renderActiveGoalsList();
  renderMemoryPills();
}

// Get active goal helper
function getActiveGoal() {
  return state.goals.find(g => g.id === state.activeGoalId) || null;
}

// Render active roadmap
function renderRoadmap() {
  const activeGoal = getActiveGoal();
  if (!activeGoal) return;
  
  activeGoalTitle.innerText = activeGoal.title;
  activeGoalStatusBadge.innerHTML = `<span class="badge badge-success">Active</span>`;
  
  const totalDays = activeGoal.roadmap.length;
  const completedCount = activeGoal.roadmap.filter(d => d.status === 'completed').length;
  const progressPercent = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;
  
  activeGoalProgressLabel.innerText = `Progress: ${progressPercent}% (${completedCount}/${totalDays} days)`;
  roadmapProgressFill.style.width = `${progressPercent}%`;
  
  let html = '';
  activeGoal.roadmap.forEach(dayItem => {
    let dayClass = '';
    let statusText = 'Pending';
    let badgeClass = 'badge-muted';
    
    if (dayItem.status === 'completed') {
      dayClass = 'completed';
      statusText = 'Completed';
      badgeClass = 'badge-success';
    } else if (dayItem.status === 'struggled') {
      dayClass = 'struggled';
      statusText = 'Struggling';
      badgeClass = 'badge-danger';
    }
    
    if (dayItem.day === state.selectedDayNumber) {
      dayClass += ' active-day';
    }
    
    html += `
      <div class="day-card ${dayClass}" onclick="selectDay(${dayItem.day})">
        <div class="day-badge-container">
          <div class="day-badge-number">${dayItem.day}</div>
          <div class="day-badge-label">Day</div>
        </div>
        <div class="day-content">
          <div class="day-topic">${escapeHTML(dayItem.topic)}</div>
          <div><span class="badge ${badgeClass}">${statusText}</span></div>
        </div>
        <div class="day-card-actions" onclick="event.stopPropagation();">
          <button class="complete-toggle ${dayItem.status === 'completed' ? 'active' : ''}" 
                  onclick="toggleDayStatus(${dayItem.day}, 'completed')" 
                  title="Mark Completed">
            <i data-lucide="check" style="width: 14px; height: 14px;"></i>
          </button>
          <button class="struggle-toggle ${dayItem.status === 'struggled' ? 'active' : ''}" 
                  onclick="toggleDayStatus(${dayItem.day}, 'struggled')" 
                  title="Mark Struggled">
            <i data-lucide="frown" style="width: 14px; height: 14px;"></i>
          </button>
        </div>
      </div>
    `;
  });
  
  roadmapTimeline.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();
}

// Select a specific day of the roadmap
function selectDay(dayNumber) {
  state.selectedDayNumber = dayNumber;
  renderRoadmap();
  
  const activeGoal = getActiveGoal();
  if (activeGoal) {
    const dayItem = activeGoal.roadmap.find(d => d.day === dayNumber);
    if (dayItem) {
      renderProblems(dayItem.topic);
      focusChatOnTopic(dayItem.day, dayItem.topic);
    }
  }
}

// Mark topic/day as completed or struggled
function toggleDayStatus(dayNumber, targetStatus) {
  const activeGoal = getActiveGoal();
  if (!activeGoal) return;
  
  const dayItem = activeGoal.roadmap.find(d => d.day === dayNumber);
  if (!dayItem) return;
  
  // Toggle status
  const originalStatus = dayItem.status;
  const newStatus = originalStatus === targetStatus ? 'pending' : targetStatus;
  dayItem.status = newStatus;
  
  saveGoalsToLocalStorage();
  renderRoadmap();
  
  // Log event in memory
  if (newStatus === 'completed') {
    addMemoryLogEntry(dayNumber, dayItem.topic, 'solved', 'Mastered the topic');
    showNotification(`Day ${dayNumber} topic marked as Completed!`, "success");
  } else if (newStatus === 'struggled') {
    addMemoryLogEntry(dayNumber, dayItem.topic, 'struggled', 'Struggling with this topic');
    showNotification(`Day ${dayNumber} marked as Struggled. Replanning recommended!`, "danger");
    
    // Trigger adaptive replanning flow for this topic
    triggerReplanning(dayItem.topic, false, dayNumber);
  } else {
    // Reverted to pending
    addMemoryLogEntry(dayNumber, dayItem.topic, 'reverted', 'Returned topic to pending');
  }
}

// Deterministic prerequisites lookup from static JSON
function findPrerequisitesForTopic(topicName) {
  // Find all problems matching this topic
  const topicProblems = problemBank.filter(p => p.topic.toLowerCase() === topicName.toLowerCase());
  
  // Collect all prerequisite IDs
  const prereqIds = new Set();
  topicProblems.forEach(p => {
    if (p.prerequisites && Array.isArray(p.prerequisites)) {
      p.prerequisites.forEach(id => prereqIds.add(id));
    }
  });
  
  // Return problem details
  return Array.from(prereqIds).map(id => problemBank.find(p => p.id === id)).filter(Boolean);
}

function findPrerequisitesForProblem(problemId) {
  const problem = problemBank.find(p => p.id === problemId);
  if (!problem || !problem.prerequisites) return [];
  
  return problem.prerequisites.map(id => problemBank.find(p => p.id === id)).filter(Boolean);
}

// Add memory entries
function addMemoryLogEntry(day, target, event, result) {
  state.memoryLog.push({
    day: day,
    target: target,
    event: event,
    result: result,
    timestamp: Date.now()
  });
  saveMemoryToLocalStorage();
}

// Render dynamic problems list matching the active day's topic
// Extract canonical topic keyword from a roadmap-generated topic string
// e.g. "Hashing Search (Two Sum) - Day 2 focus" → "arrays & hashing"
function extractTopicKeyword(topicName) {
  const cleaned = String(topicName || 'general').toLowerCase();
  const t = cleaned
    // Strip trailing boilerplate like "- Day N focus"
    .replace(/-?\s*day\s*\d+.*$/i, '')
    .replace(/\(.*?\)/g, '') // strip parenthesised problem names
    .trim();
  
  // Map aliases to canonical topic names
  const aliases = [
    { keys: ['array', 'hash', 'hashing', 'hashmap', 'frequency'], canonical: 'arrays & hashing' },
    { keys: ['two pointer', 'two-pointer', 'palindrome'], canonical: 'two pointers' },
    { keys: ['sliding window', 'window', 'substring'], canonical: 'sliding window' },
    { keys: ['stack', 'parenthes', 'min stack'], canonical: 'stack' },
    { keys: ['binary search', 'search 2d', 'search matrix'], canonical: 'binary search' },
    { keys: ['linked list', 'reverse linked', 'merge two'], canonical: 'linked list' },
    { keys: ['tree', 'bst', 'binary tree', 'invert', 'depth', 'subtree'], canonical: 'trees' },
    { keys: ['graph', 'island', 'bfs', 'dfs', 'connected'], canonical: 'graphs' },
    { keys: ['dynamic', 'dp', 'climbing', 'memoiz', 'tabul'], canonical: 'dynamic programming' },
  ];
  
  for (const { keys, canonical } of aliases) {
    if (keys.some(k => t.includes(k))) return canonical;
  }
  return t; // fallback: use cleaned topic
}

function renderProblems(topicName) {
  problemTopicLabel.innerText = `Current Topic: ${topicName}`;
  
  const canonical = extractTopicKeyword(topicName);
  
  const matchedProblems = problemBank.filter(p => {
    const pTopic = p.topic.toLowerCase();
    // Match against extracted canonical OR any keyword overlap
    return pTopic.includes(canonical) || canonical.includes(pTopic) ||
           pTopic.split(' ').some(word => word.length > 3 && canonical.includes(word));
  });
  
  if (matchedProblems.length === 0) {
    problemsList.innerHTML = `
      <div class="empty-state" style="padding: 2rem; min-height: 200px;">
        <p>No curated problems matched <strong>${escapeHTML(topicName)}</strong>.</p>
        <p style="font-size: 0.8rem; margin-top: 0.5rem; color: var(--text-muted);">Supported topics: Arrays &amp; Hashing, Two Pointers, Sliding Window, Stack, Binary Search, Linked List, Trees, Graphs, Dynamic Programming.</p>
      </div>
    `;
    return;
  }
  
  let html = '';
  matchedProblems.forEach(problem => {
    const isSolved   = state.memoryLog.some(m => m.target === problem.title && m.event === 'solved');
    const isStruggled = state.memoryLog.some(m => m.target === problem.title && m.event === 'struggled');
    
    let cardBorder = '';
    let statusBadge = '<span class="badge badge-muted">Unsolved</span>';
    if (isSolved) {
      cardBorder = 'border-color: rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.03);';
      statusBadge = '<span class="badge badge-success">✓ Solved</span>';
    } else if (isStruggled) {
      cardBorder = 'border-color: rgba(239, 68, 68, 0.45); background: rgba(239, 68, 68, 0.03);';
      statusBadge = '<span class="badge badge-danger">⚠ Struggling</span>';
    }
    
    // Prerequisite section
    const prereqs = findPrerequisitesForProblem(problem.id);
    let prereqHtml = '';
    let hasUnsolved = false;
    
    if (prereqs.length > 0) {
      const prereqPills = prereqs.map(p => {
        const solved = state.memoryLog.some(m => m.target === p.title && m.event === 'solved');
        if (!solved) hasUnsolved = true;
        const solvedStyle = solved
          ? 'background:rgba(16,185,129,0.12);border-color:rgba(16,185,129,0.3);color:#34d399;'
          : 'background:rgba(245,158,11,0.08);border-color:rgba(245,158,11,0.25);color:#fbbf24;';
        return `<a href="${p.url}" target="_blank"
                   style="${solvedStyle} padding:0.15rem 0.5rem; border-radius:4px; font-size:0.7rem;
                          font-weight:600; border:1px solid; text-decoration:none; display:inline-flex;
                          align-items:center; gap:0.25rem;">
          ${solved ? '✓' : '→'} ${escapeHTML(p.title)}
        </a>`;
      }).join('');
      
      prereqHtml = `
        <div class="prereq-warning" style="margin-top:0.6rem;">
          <span style="font-size:0.72rem; font-weight:600;">Solve first:</span>
          <div class="prereq-list-inline" style="margin-top:0.35rem;">${prereqPills}</div>
          ${hasUnsolved ? '<span style="font-size:0.65rem;color:#f87171;margin-top:0.3rem;display:block;">⚠ Complete prerequisites before attempting this problem.</span>' : ''}
        </div>
      `;
    }
    
    // Difficulty colour
    const diffColour = problem.difficulty === 'Easy'
      ? 'badge-success' : problem.difficulty === 'Medium'
      ? 'badge-warning' : 'badge-danger';
    
    html += `
      <div class="problem-card" style="${cardBorder}">
        
        <!-- Title row -->
        <div class="problem-header">
          <span class="problem-title" style="font-size:0.95rem; font-weight:700;">
            ${escapeHTML(problem.title)}
          </span>
          ${statusBadge}
        </div>
        
        <!-- Meta badges -->
        <div class="problem-meta" style="margin-top:0.4rem;">
          <span class="badge badge-info"  style="text-transform:none;">${escapeHTML(problem.pattern)}</span>
          <span class="badge ${diffColour}" style="text-transform:none;">${escapeHTML(problem.difficulty)}</span>
        </div>
        
        ${prereqHtml}
        
        <!-- Action row: LeetCode link + solve/struggle buttons -->
        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:0.85rem; flex-wrap:wrap; gap:0.4rem;">
          
          <!-- Open on LeetCode -->
          <a href="${problem.url}" target="_blank"
             style="display:inline-flex; align-items:center; gap:0.35rem;
                    padding:0.4rem 0.75rem; border-radius:6px;
                    background:rgba(255,160,0,0.1); border:1px solid rgba(255,160,0,0.3);
                    color:#fbbf24; font-size:0.78rem; font-weight:600;
                    text-decoration:none; transition:all 0.2s;"
             onmouseover="this.style.background='rgba(255,160,0,0.2)'"
             onmouseout="this.style.background='rgba(255,160,0,0.1)'">
            <i data-lucide="code-2" style="width:13px; height:13px;"></i>
            LeetCode →
          </a>
          
          <!-- Solve status buttons -->
          <div style="display:flex; gap:0.4rem;">
            <button class="btn btn-secondary btn-sm ${isStruggled ? 'btn-danger' : ''}"
                    onclick="toggleProblemStatus('${problem.id}', 'struggled')">
              <i data-lucide="frown" style="width:12px; height:12px;"></i>
              <span>Struggled</span>
            </button>
            <button class="btn btn-secondary btn-sm ${isSolved ? 'btn-primary' : ''}"
                    onclick="toggleProblemStatus('${problem.id}', 'solved')">
              <i data-lucide="check-circle" style="width:12px; height:12px;"></i>
              <span>Solved</span>
            </button>
          </div>
        </div>
      </div>
    `;
  });
  
  problemsList.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();
}

// Mark problem solved / struggled
function toggleProblemStatus(problemId, targetStatus) {
  const problem = problemBank.find(p => p.id === problemId);
  if (!problem) return;
  
  // Find currently selected day index
  const activeGoal = getActiveGoal();
  const dayNumber = state.selectedDayNumber || 1;
  
  // Check if already has status BEFORE removing from log
  const isCurrentlySolved = state.memoryLog.some(m => m.target === problem.title && m.event === 'solved');
  const isCurrentlyStruggled = state.memoryLog.some(m => m.target === problem.title && m.event === 'struggled');
  
  // Remove existing records for this problem to prevent duplicate state representation
  state.memoryLog = state.memoryLog.filter(m => m.target !== problem.title);
  
  let newStatus = 'unsolved';
  if (targetStatus === 'solved') {
    if (!isCurrentlySolved) {
      // First time marking as solved
      newStatus = 'solved';
      addMemoryLogEntry(dayNumber, problem.title, 'solved', `Solved problem: ${problem.title}`);
      showNotification(`Problem "${problem.title}" marked as Solved!`, "success");
    } else {
      // Already solved, toggle back to unsolved
      addMemoryLogEntry(dayNumber, problem.title, 'unsolved', `Reset problem status: ${problem.title}`);
      showNotification(`Problem "${problem.title}" reset to Unsolved.`, "info");
    }
  } else if (targetStatus === 'struggled') {
    if (!isCurrentlyStruggled) {
      // First time marking as struggled
      newStatus = 'struggled';
      addMemoryLogEntry(dayNumber, problem.title, 'struggled', `Failed to solve problem: ${problem.title}`);
      showNotification(`Problem "${problem.title}" marked as Struggled. Replanning recommended!`, "danger");
      
      // Trigger replanning based on problem prerequisites
      triggerReplanning(problem.title, true, dayNumber, problem.id);
    } else {
      // Already struggled, toggle back to unsolved
      addMemoryLogEntry(dayNumber, problem.title, 'unsolved', `Reset problem status: ${problem.title}`);
      showNotification(`Problem "${problem.title}" reset to Unsolved.`, "info");
    }
  }
  
  saveMemoryToLocalStorage();
  renderProblems(problem.topic);
}

// Focus the AI chat window context on a specific roadmap topic
function focusChatOnTopic(dayNumber, topicName) {
  // Replace previous topic-focus note so the chat stays current without clutter.
  const existingNote = chatHistory.querySelector('.chat-topic-note');
  if (existingNote) {
    existingNote.remove();
  }

  const sysMsg = document.createElement('div');
  sysMsg.className = 'chat-bubble assistant chat-topic-note';
  sysMsg.innerHTML = `<i data-lucide="compass" style="width:10px; height:10px; vertical-align:middle; margin-right:4px;"></i> Chat context focused on Day ${dayNumber}: ${escapeHTML(topicName)}`;
  
  chatHistory.appendChild(sysMsg);
  chatHistory.scrollTop = chatHistory.scrollHeight;
  if (window.lucide) window.lucide.createIcons();
}

// Chat Sending logic
async function handleSendMessage() {
  const queryText = chatInput.value.trim();
  if (!queryText) return;
  
  const activeGoal = getActiveGoal();
  
  // Append user message to UI
  appendChatBubble(queryText, 'user');
  chatInput.value = '';
  
  // Scroll
  chatHistory.scrollTop = chatHistory.scrollHeight;
  
  // Add user message to history state
  state.chatMessages.push({ role: 'user', content: queryText });
  if (state.chatMessages.length > 14) {
    state.chatMessages = state.chatMessages.slice(-14);
  }
  saveChatToLocalStorage();
  
  // Get active topic info if available
  const activeDay = activeGoal ? activeGoal.roadmap.find(d => d.day === state.selectedDayNumber) || activeGoal.roadmap[0] : null;
  const activeTopic = activeDay?.topic || activeGoal?.title || null;
  const activeDayNumber = activeDay?.day || 0;
  
  const modelToCheck = state.selectedModel === 'custom' ? state.customModel : state.selectedModel;
  
  console.groupCollapsed('[Pathfinder AI Tutor] Sending user query');
  console.log('Model:', modelToCheck);
  console.log('Query text:', queryText);
  console.log('Active goal:', activeGoal?.title || 'none');
  console.log('Active topic:', activeTopic || 'none');
  console.groupEnd();
  
  // Append typing bubble
  const typingId = 'typing_' + Date.now();
  const typingBubble = document.createElement('div');
  typingBubble.className = 'chat-bubble assistant';
  typingBubble.id = typingId;
  typingBubble.innerHTML = `<i data-lucide="loader-2" class="spinner" style="width:14px; height:14px; vertical-align:middle; margin-right:6px;"></i> Pathfinder is typing...`;
  chatHistory.appendChild(typingBubble);
  chatHistory.scrollTop = chatHistory.scrollHeight;
  if (window.lucide) window.lucide.createIcons();

  try {
    const last10Mem = state.memoryLog.slice(-10);
    const memoryString = last10Mem.map(m => `- Day ${m.day} on "${m.target}": Result of event is "${m.event}" (${m.result})`).join('\n');
    
    const goalContext = activeGoal
      ? `The student's current goal is: "${activeGoal.title}" (a ${activeGoal.targetDays}-day study plan).`
      : 'The student does not currently have an active roadmap. Answer as a general AI study tutor when needed.';
    const topicContext = activeDay
      ? `The student is currently focusing on Day ${activeDay.day}: "${activeDay.topic}".`
      : activeGoal
        ? `No specific day is selected, but the roadmap focus is still available.`
        : '';
    const roadmapContext = activeGoal ? `
Here is the context of the student's study memory log (which records completed and struggle events):
${memoryString || "No memory entries logged yet."}` : '';

    // Create system instruction to guide Ollama
    const systemInstruction = `You are Pathfinder's expert study assistant, a helpful and highly encouraging AI Tutor for Data Structures and Algorithms (DSA).
${goalContext}
${topicContext}
${roadmapContext}

Persona and Guidelines:
1. Act as a patient, encouraging AI Tutor. Provide clear, step-by-step explanations of DSA concepts.
2. Answer any coding or DSA questions directly and clearly. Use concise paragraphs and short, formatted code blocks (in javascript, python, cpp, or java) where appropriate.
3. Crucial hint-giving policy: If the user asks for code debugging, help, or a solution to a problem, do NOT write out the full solution code immediately. Instead, explain the logic, point out the bug, suggest an approach, and give hints/guided clues. Only provide the full solution code if the user explicitly demands it (e.g. "tell me the solution", "give me the code", or "I'm stuck, show me the code").
4. Incorporate the student's history or struggles in your tone (e.g. referencing if they previously struggled with related topics, or praising recent completions). Keep your answer action-oriented and practical.`;

    // Construct full message history to send to backend, prefixing with a system message
    const requestMessages = [
      { role: 'system', content: systemInstruction },
      ...state.chatMessages
    ];

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: requestMessages,
        model: modelToCheck
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Server responded with ${response.status}`);
    }

    const data = await response.json();
    const replyText = data.text || '';

    if (!replyText.trim()) {
      throw new Error("Received an empty response from Ollama server.");
    }
    
    // Remove typing indicator & append actual reply
    document.getElementById(typingId).remove();
    appendChatBubble(replyText, 'assistant');
    console.log('[Pathfinder AI Tutor] Assistant reply:', replyText);
    
    // Save assistant reply to state history
    state.chatMessages.push({ role: 'assistant', content: replyText });
    if (state.chatMessages.length > 14) {
      state.chatMessages = state.chatMessages.slice(-14);
    }
    saveChatToLocalStorage();
    
    // Log chat query in memory log
    addMemoryLogEntry(activeDayNumber, "chat_tutor", "chat_query", `Asked: ${queryText.substring(0, 30)}...`);
    
  } catch (error) {
    console.error(error);
    document.getElementById(typingId).remove();
    appendChatBubble(`Error: ${error.message}. Please verify local Ollama server status and model installation.`, 'assistant');
    // Remove the user's last message on failure so history stays clean
    state.chatMessages.pop();
    saveChatToLocalStorage();
  } finally {
    chatHistory.scrollTop = chatHistory.scrollHeight;
  }
}

function appendChatBubble(text, sender) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  
  if (sender === 'assistant') {
    bubble.innerHTML = parseSimpleMarkdown(text);
  } else {
    bubble.innerText = text;
  }
  
  chatHistory.appendChild(bubble);
}

function parseSimpleMarkdown(text) {
  // Escape HTML tags to prevent XSS
  let escaped = escapeHTML(text);
  
  // Format code blocks ```javascript ... ```
  escaped = escaped.replace(/```(?:javascript|js|python|cpp|java)?\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Format inline code `code`
  escaped = escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Format bold **bold**
  escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // Format line breaks
  escaped = escaped.replace(/\n/g, '<br>');
  
  return escaped;
}

// ADAPTIVE REPLANNING TRIGGER FLOW
// struggledItem: Topic title or Problem title
// isProblem: Boolean
// dayNumber: Current active Day
// problemId: Optional ID
let pendingReplanData = null;

async function triggerReplanning(struggledItem, isProblem, dayNumber, problemId = null) {
  const activeGoal = getActiveGoal();
  if (!activeGoal) return;
  
  // 1. Identify prerequisites deterministically from static JSON
  let prereqs = [];
  if (isProblem && problemId) {
    prereqs = findPrerequisitesForProblem(problemId);
  } else {
    // Topic struggle
    prereqs = findPrerequisitesForTopic(struggledItem);
  }

  // Render overlay immediately with loading state
  openReplanModal();
  replanTriggerText.innerHTML = `You marked <strong>${escapeHTML(struggledItem)}</strong> as a struggle area. Let's adapt your path!`;
  
  if (prereqs.length > 0) {
    prereqIdentifiedList.innerHTML = prereqs.map(p => {
      const solved = state.memoryLog.some(m => m.target === p.title && m.event === 'solved');
      return `<span class="badge ${solved ? 'badge-success' : 'badge-danger'}">
        <i data-lucide="${solved ? 'check' : 'alert-circle'}" style="width:10px; height:10px; vertical-align:middle; margin-right:3px;"></i>
        ${escapeHTML(p.title)} (${solved ? 'Solved' : 'Unsolved'})
      </span>`;
    }).join('');
  } else {
    prereqIdentifiedList.innerHTML = `<span class="badge badge-muted">No explicit prerequisites listed in problemBank.json. Reviewing core topic fundamentals instead.</span>`;
  }
  
  replanExplanation.innerHTML = `
    <div style="display:flex; align-items:center; gap:0.5rem; justify-content:center; padding:1rem;">
      <i data-lucide="loader-2" class="spinner" style="width:20px; height:20px;"></i>
      <span>Ollama is tailoring an adapted learning path...</span>
    </div>
  `;
  replanPreview.innerHTML = '';
  
  if (window.lucide) window.lucide.createIcons();
  
  // Calculate remaining roadmap day list
  const nextDay = dayNumber + 1;
  const remainingRoadmap = activeGoal.roadmap.filter(d => d.day >= nextDay);
  
  try {
    let replanResult = null;
    const prereqTitles = prereqs.map(p => p.title);
    const remainingRoadmapText = remainingRoadmap.map(d => `- Day ${d.day}: ${d.topic}`).join('\n');
    const prereqText = prereqTitles.length > 0 ? prereqTitles.join(', ') : "None (Focus on fundamentals of the struggled topic)";
    
    const prompt = `You are Pathfinder's adaptive learning planner.
The student is studying for the goal: "${activeGoal.title}".
They are currently on Day ${dayNumber}: "${activeGoal.roadmap.find(d => d.day === dayNumber).topic}".
They just flagged a struggle with: "${struggledItem}" (isProblem: ${isProblem}).
We deterministically found these prerequisite problems they might need to review:
${prereqText}

Here is their remaining roadmap starting from Day ${nextDay}:
${remainingRoadmapText || "None (this was the last day)"}

We want to insert a review step immediately on Day ${nextDay} to review the prerequisites and fundamentals, shifting the remaining topics forward.

Please return a JSON object with two fields:
1. "explanation": A 1-2 paragraph description explaining why reviewing these specific prerequisites (and their related concepts) is crucial to solving the current struggle, and how it will prepare them for the remaining roadmap.
2. "updatedRoadmap": A JSON array of objects starting from Day ${nextDay} representing the updated remaining roadmap. The first item in this array should be the review step (e.g., {"day": ${nextDay}, "topic": "Review & Prerequisites: [Prerequisite Titles/Fundamentals]"}). Follow this with the remaining topics, incrementing their day numbers.

Output MUST be a single raw JSON object matching this schema:
{
  "explanation": "string",
  "updatedRoadmap": [
    { "day": number, "topic": "string" }
  ]
}
Do not write any markdown wrappers (like \`\`\`json) or explanation outside the JSON.`;

    const responseText = await callBackendGenerate(prompt);
    replanResult = parseJsonFromResponse(responseText);
    
    if (!replanResult || !replanResult.explanation || !Array.isArray(replanResult.updatedRoadmap)) {
      throw new Error("Invalid response schema from Ollama replanning.");
    }
    
    // Save to pending replan state
    pendingReplanData = {
      dayNumber: dayNumber,
      explanation: replanResult.explanation,
      updatedRoadmap: replanResult.updatedRoadmap,
      struggledItem: struggledItem
    };
    
    // Render explanation
    replanExplanation.innerHTML = parseSimpleMarkdown(replanResult.explanation);
    
    // Render Preview Comparison
    let previewHtml = '';
    replanResult.updatedRoadmap.forEach((item, idx) => {
      const isInserted = idx === 0;
      previewHtml += `
        <div class="replan-preview-item ${isInserted ? 'inserted' : ''}">
          <span>Day ${item.day}: ${escapeHTML(item.topic)}</span>
          <span class="badge ${isInserted ? 'badge-success' : 'badge-muted'}">${isInserted ? 'Review Inserted' : 'Shifted'}</span>
        </div>
      `;
    });
    
    replanPreview.innerHTML = previewHtml;
    if (window.lucide) window.lucide.createIcons();
    
    // Enable Apply button
    applyReplanBtn.onclick = applyReplan;
    
  } catch (error) {
    console.error(error);
    replanExplanation.innerHTML = `<span style="color:var(--color-danger);"><i data-lucide="alert-triangle"></i> Replanning API Error: ${escapeHTML(error.message)}. Please verify Ollama connection.</span>`;
    if (window.lucide) window.lucide.createIcons();
  }
}

function openReplanModal() {
  replanModal.classList.add('active');
}

function closeReplanModal() {
  replanModal.classList.remove('active');
  pendingReplanData = null;
}

function applyReplan() {
  if (!pendingReplanData) return;
  
  const activeGoal = getActiveGoal();
  if (!activeGoal) return;
  
  const dayNumber = pendingReplanData.dayNumber;
  
  // Split roadmap: keep days up to dayNumber, drop the rest, append new updatedRoadmap
  const keptRoadmap = activeGoal.roadmap.filter(d => d.day <= dayNumber);
  const formattedNewDays = pendingReplanData.updatedRoadmap.map(item => ({
    day: item.day,
    topic: item.topic,
    status: 'pending'
  }));
  
  activeGoal.roadmap = [...keptRoadmap, ...formattedNewDays];
  saveGoalsToLocalStorage();
  
  // Log adaptation in memory log
  addMemoryLogEntry(dayNumber, pendingReplanData.struggledItem, 'roadmap_adapted', `Adapted roadmap: inserted review day for prerequisites.`);
  
  // Re-render
  renderRoadmap();
  closeReplanModal();
  showNotification("Study Roadmap successfully adapted!", "success");
  
  // Switch to chat tab to discuss the review step
  switchTab('chat');
  appendChatBubble(`I have adjusted your roadmap. Let's focus on the review topics: ${pendingReplanData.updatedRoadmap[0].topic}. What concept would you like to review first?`, 'assistant');
}



// Helpers
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
