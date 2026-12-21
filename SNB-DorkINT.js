// ===== Dork Descriptions Database =====
const dorkDescriptions = {
  'site:': 'Search for results from a specific website.',
  'inurl:': 'Find pages where the URL contains a specific word.',
  'intitle:': 'Find pages where the title contains specific words.',
  'intext:': 'Find pages where the body text contains specific words.',
  'allintitle:': 'All words must appear in the title.',
  'allintext:': 'All words must appear in the page text.',
  'allinurl:': 'All words must appear in the URL.',
  'related:': 'Find sites similar to a specified website.',
  'filetype:pdf': 'Search for PDF documents.',
  'filetype:doc': 'Search for Word documents.',
  'filetype:xls': 'Search for Excel spreadsheets.',
  'filetype:ppt': 'Search for PowerPoint presentations.',
  'filetype:txt': 'Search for plain text files.',
  'filetype:sql': 'Search for SQL database files.',
  'filetype:xml': 'Search for XML files.',
  'filetype:conf': 'Search for configuration files.',
  'filetype:log': 'Search for log files.',
  'index of': 'Find directory listings with browsable folders.',
  'cache:': 'View the cached version of a page.',
  'info:': 'Get information about a website.',
  'define:': 'Get definitions of a word.',
  'weather': 'Get weather information for a location.',
  'stocks': 'Get stock information.',
  '-': 'Exclude a word from results (NOT operator).'
};

function readJsonArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return [];
  }
}

function writeJsonArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    alert('❌ Could not save data. Browser storage may be unavailable or full.');
    return false;
  }
}

function buildFullQuery() {
  const dorkType = document.getElementById("dorkType").value.trim();
  const keyword = document.getElementById("keyword").value.trim();
  return dorkType ? `${dorkType}${keyword ? ` ${keyword}` : ''}` : keyword;
}

// ===== Local Storage Management =====
function saveSearchHistory(query) {
  let history = readJsonArray('searchHistory').filter(item => typeof item === 'string');
  if (!history.includes(query)) {
    history.unshift(query);
    if (history.length > 20) history.pop();
    writeJsonArray('searchHistory', history);
  }
}

function getSearchHistory() {
  return readJsonArray('searchHistory').filter(item => typeof item === 'string');
}

function saveFavorite(query) {
  let favorites = readJsonArray('favorites').filter(item => typeof item === 'string');
  if (!favorites.includes(query)) {
    favorites.unshift(query);
    if (writeJsonArray('favorites', favorites)) {
      alert('✅ Added to favorites!');
    }
  } else {
    alert('⚠️ Already in favorites!');
  }
}

function getFavorites() {
  return readJsonArray('favorites').filter(item => typeof item === 'string');
}

// ===== Custom Dorks Management =====
function getCustomDorks() {
  return readJsonArray('customDorks').filter(dork =>
    dork &&
    typeof dork.operator === 'string' &&
    typeof dork.description === 'string'
  );
}

function saveCustomDorks(dorks) {
  if (writeJsonArray('customDorks', dorks)) {
    displayCustomDorks();
    return true;
  }
  return false;
}

function openSaveDorkModal() {
  document.getElementById("saveDorkModal").style.display = "block";
  document.getElementById("customDorkOperator").value = "";
  document.getElementById("customDorkDesc").value = "";
  document.getElementById("customDorkOperator").focus();
}

function closeSaveDorkModal() {
  document.getElementById("saveDorkModal").style.display = "none";
}

function saveCustomDork() {
  const operator = document.getElementById("customDorkOperator").value.trim();
  const description = document.getElementById("customDorkDesc").value.trim();
  
  if (!operator) {
    alert('⚠️ Please enter a dork operator!');
    return;
  }
  
  if (!description) {
    alert('⚠️ Please enter a description!');
    return;
  }
  
  const customDorks = getCustomDorks();
  
  // Check if already exists
  if (customDorks.some(d => d.operator === operator)) {
    alert('⚠️ This dork operator already exists!');
    return;
  }
  
  customDorks.push({
    operator: operator,
    description: description
  });
  
  if (saveCustomDorks(customDorks)) {
    closeSaveDorkModal();
    alert('✅ Custom dork saved successfully!');
  }
}

function displayCustomDorks() {
  const customDorks = getCustomDorks();
  const container = document.getElementById("customDorksContainer");
  const section = document.getElementById("customDorksSection");
  
  if (customDorks.length === 0) {
    section.style.display = "none";
    container.replaceChildren();
    return;
  }
  
  section.style.display = "block";
  container.replaceChildren();

  customDorks.forEach((dork, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "custom-dork-wrapper";

    const useButton = document.createElement("button");
    useButton.type = "button";
    useButton.className = "custom-dork-btn";
    useButton.addEventListener("click", () => useCustomDorkByIndex(index));

    const operator = document.createElement("strong");
    operator.textContent = dork.operator;
    const description = document.createElement("small");
    description.textContent = dork.description;
    useButton.append(operator, description);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "custom-dork-delete";
    deleteButton.title = "Remove this dork";
    deleteButton.textContent = "✕";
    deleteButton.addEventListener("click", () => removeCustomDork(index));

    wrapper.append(useButton, deleteButton);
    container.appendChild(wrapper);
  });
}

function useCustomDorkByIndex(index) {
  const customDorks = getCustomDorks();
  if (index >= 0 && index < customDorks.length) {
    useCustomDork(customDorks[index].operator);
  }
}

function useCustomDork(operator) {
  console.log('Using custom dork:', operator);
  const dorkTypeSelect = document.getElementById("dorkType");
  
  // Check if option exists, if not create it
  let option = Array.from(dorkTypeSelect.options).find(opt => opt.value === operator);
  if (!option) {
    option = document.createElement('option');
    option.value = operator;
    option.text = operator + ' (Custom)';
    dorkTypeSelect.appendChild(option);
  }
  
  dorkTypeSelect.value = operator;
  
  // Trigger change event to update the form
  const event = new Event('change', { bubbles: true });
  dorkTypeSelect.dispatchEvent(event);
  
  document.getElementById("keyword").value = "";
  updateDorkInfo();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => {
    document.getElementById("keyword").focus();
  }, 500);
}

function removeCustomDork(index) {
  if (confirm('⚠️ Remove this custom dork?')) {
    const customDorks = getCustomDorks();
    customDorks.splice(index, 1);
    saveCustomDorks(customDorks);
  }
}

// ===== Export Custom Dorks =====
function exportCustomDorks() {
  const customDorks = getCustomDorks();
  
  if (customDorks.length === 0) {
    alert('⚠️ No custom dorks to export!');
    return;
  }
  
  const dataStr = JSON.stringify(customDorks, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `SNB-CustomDorks-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  alert('✅ Custom dorks exported successfully!');
}

// ===== Import Custom Dorks =====
function importCustomDorks(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const importedDorks = JSON.parse(e.target.result);
      
      // Validate the data
      if (!Array.isArray(importedDorks)) {
        alert('❌ Invalid file format! Expected an array of dorks.');
        return;
      }
      
      // Check if all items have operator and description
      const isValid = importedDorks.every(d =>
        d && d.operator && typeof d.operator === 'string' &&
        d.description && typeof d.description === 'string'
      );
      
      if (!isValid) {
        alert('❌ Invalid dork format! Each dork must have operator and description.');
        return;
      }
      
      const currentDorks = getCustomDorks();
      const mergedDorks = [...currentDorks];
      let addedCount = 0;
      
      // Add imported dorks (avoid duplicates)
      importedDorks.forEach(importedDork => {
        const operator = importedDork.operator.trim();
        const description = importedDork.description.trim();
        if (operator && description && !mergedDorks.some(d => d.operator === operator)) {
          mergedDorks.push({ operator, description });
          addedCount++;
        }
      });
      
      saveCustomDorks(mergedDorks);
      alert(`✅ Import successful! Added ${addedCount} dork(s).`);
    } catch (error) {
      alert('❌ Error reading file: ' + error.message);
    }
  };
  
  reader.readAsText(file);
  
  // Reset file input
  event.target.value = '';
}

// ===== Main Search Function =====
function searchDork(event) {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  const searchEngine = document.getElementById("searchEngine").value;
  const fullQuery = buildFullQuery();
  
  if (!fullQuery || fullQuery.trim() === '') {
    alert('⚠️ Please enter a search query!');
    return;
  }
  
  saveSearchHistory(fullQuery);
  const encodedQuery = encodeURIComponent(fullQuery);
  
  // Search engine URLs
  const searchEngines = {
    google: `https://www.google.com/search?q=${encodedQuery}`,
    bing: `https://www.bing.com/search?q=${encodedQuery}`,
    duckduckgo: `https://duckduckgo.com/?q=${encodedQuery}`,
    brave: `https://search.brave.com/search?q=${encodedQuery}`,
    yahoo: `https://search.yahoo.com/search?p=${encodedQuery}`,
    yandex: `https://yandex.com/search/?text=${encodedQuery}`
  };
  
  const searchUrl = searchEngines[searchEngine] || searchEngines.google;
  window.open(searchUrl, "_blank");
}

// ===== Update Search Engine Selection =====
function updateSearchEngine() {
  try {
    localStorage.setItem('selectedEngine', document.getElementById("searchEngine").value);
  } catch (error) {
    console.warn("Could not save the selected search engine.", error);
  }
}

// ===== Template Usage =====
function useTemplate(template) {
  document.getElementById("dorkType").value = "";
  document.getElementById("keyword").value = template;
  updateDorkInfo(); // Update the query display immediately
  document.getElementById("dorkForm").scrollIntoView({ behavior: 'smooth' });
}

// ===== Dork Info Update =====
function updateDorkInfo() {
  const dorkType = document.getElementById("dorkType").value;
  const fullQuery = buildFullQuery();
  document.getElementById("currentQuery").textContent = fullQuery || 'No query yet';
  
  // Check if dorkType is a custom dork
  const customDorks = getCustomDorks();
  const customDork = customDorks.find(d => d.operator === dorkType);
  
  if (customDork) {
    document.getElementById("dorkDescription").textContent = customDork.description;
  } else {
    document.getElementById("dorkDescription").textContent = dorkDescriptions[dorkType] || 'Select a dork type to see description';
  }
}

// ===== Copy Query to Clipboard =====
function copyQuery() {
  const fullQuery = buildFullQuery();
  if (!fullQuery || fullQuery.trim() === '') {
    alert('⚠️ Please complete the query first!');
    return;
  }

  const copyText = () => navigator.clipboard && navigator.clipboard.writeText
    ? navigator.clipboard.writeText(fullQuery)
    : new Promise((resolve, reject) => {
        const textarea = document.createElement("textarea");
        textarea.value = fullQuery;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        copied ? resolve() : reject(new Error("Copy command failed"));
      });

  copyText().then(() => {
    alert('✅ Query copied to clipboard!');
  }).catch(() => {
    alert('❌ Failed to copy!');
  });
}

// ===== Add to Favorites =====
function addToFavorites() {
  const fullQuery = buildFullQuery();
  if (!fullQuery || fullQuery.trim() === '') {
    alert('⚠️ Please complete the query first!');
    return;
  }
  
  saveFavorite(fullQuery);
}

// ===== History Modal =====
function openHistoryModal() {
  const modal = document.getElementById("historyModal");
  const historyList = document.getElementById("historyList");
  const history = getSearchHistory();

  historyList.replaceChildren();
  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No search history yet";
    historyList.appendChild(empty);
  } else {
    history.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "search-item";
      const text = document.createElement("span");
      text.textContent = item;
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => removeHistory(index));
      row.append(text, deleteButton);
      historyList.appendChild(row);
    });
  }
  
  modal.style.display = "block";
}

function closeHistoryModal() {
  document.getElementById("historyModal").style.display = "none";
}

function removeHistory(index) {
  let history = getSearchHistory();
  history.splice(index, 1);
  if (writeJsonArray('searchHistory', history)) {
    openHistoryModal();
  }
}

// ===== Favorites Modal =====
function openFavoritesModal() {
  const modal = document.getElementById("favoritesModal");
  const favoritesList = document.getElementById("favoritesList2");
  const favorites = getFavorites();

  favoritesList.replaceChildren();
  if (favorites.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No favorites yet";
    favoritesList.appendChild(empty);
  } else {
    favorites.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "favorite-item";
      const text = document.createElement("span");
      text.textContent = item;
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => removeFavorite(index));
      row.append(text, deleteButton);
      favoritesList.appendChild(row);
    });
  }
  
  modal.style.display = "block";
}

function closeFavoritesModal() {
  document.getElementById("favoritesModal").style.display = "none";
}

function removeFavorite(index) {
  let favorites = getFavorites();
  favorites.splice(index, 1);
  if (writeJsonArray('favorites', favorites)) {
    openFavoritesModal();
  }
}

// ===== Dark Mode Toggle =====
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  try {
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  } catch (error) {
    console.warn("Could not save the theme preference.", error);
  }
}

// ===== Clear All Data =====
function clearAllData() {
  if (confirm('⚠️ Clear search history, favorites, and custom dorks?')) {
    ['searchHistory', 'favorites', 'customDorks'].forEach(key => localStorage.removeItem(key));
    displayCustomDorks();
    alert('✅ Saved search data cleared!');
    closeHistoryModal();
    closeFavoritesModal();
  }
}

// ===== Refresh Form =====
function refreshForm() {
  document.getElementById("dorkType").value = "";
  document.getElementById("keyword").value = "";
  document.getElementById("currentQuery").textContent = "No query yet";
  document.getElementById("dorkDescription").textContent = "Select a dork type to see description";
  document.getElementById("dorkType").focus();
}

// ===== Initialization =====
window.onload = () => {
  // Load theme preference
  try {
    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark');
    }

    // Load previously selected search engine
    const savedEngine = localStorage.getItem('selectedEngine') || 'google';
    document.getElementById("searchEngine").value = savedEngine;
  } catch (error) {
    console.warn("Could not read local preferences.", error);
  }
  
  // Display custom dorks
  displayCustomDorks();
  
  // Add event listeners
  document.getElementById("dorkType").addEventListener("change", updateDorkInfo);
  document.getElementById("keyword").addEventListener("input", updateDorkInfo);
  
  // Close modals when clicking outside
  window.onclick = (event) => {
    const historyModal = document.getElementById("historyModal");
    const favoritesModal = document.getElementById("favoritesModal");
    const saveDorkModal = document.getElementById("saveDorkModal");
    
    if (event.target === historyModal) {
      historyModal.style.display = "none";
    }
    if (event.target === favoritesModal) {
      favoritesModal.style.display = "none";
    }
    if (event.target === saveDorkModal) {
      saveDorkModal.style.display = "none";
    }
  };
};

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Ctrl/Cmd + Enter to search
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    document.getElementById("dorkForm").dispatchEvent(new Event("submit"));
  }
  // Ctrl/Cmd + S to save favorite
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    addToFavorites();
  }
});
