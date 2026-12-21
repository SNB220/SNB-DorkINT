// ===== Dork Descriptions Database =====
const dorkDescriptions = {
  'site:': 'Limit results to a specific domain or website.',
  'inurl:': 'Find pages with specified words in the URL.',
  'intitle:': 'Find pages with specified words in the title.',
  'intext:': 'Find pages containing specified words in their visible text.',
  'allintitle:': 'Require all specified words to appear in the page title.',
  'allintext:': 'Require all specified words to appear in the page text.',
  'allinurl:': 'Require all specified words to appear in the URL.',
  'related:': 'Discover public websites related to a specified domain.',
  'filetype:pdf': 'Locate PDF documents.',
  'filetype:doc': 'Locate legacy Microsoft Word documents.',
  'filetype:docx': 'Locate modern Microsoft Word documents.',
  'filetype:xls': 'Locate legacy Microsoft Excel workbooks.',
  'filetype:xlsx': 'Locate modern Microsoft Excel workbooks.',
  'filetype:ppt': 'Locate legacy Microsoft PowerPoint presentations.',
  'filetype:pptx': 'Locate modern Microsoft PowerPoint presentations.',
  'filetype:txt': 'Locate plain-text documents.',
  'filetype:csv': 'Locate comma-separated data files.',
  'filetype:json': 'Locate JSON data or configuration files.',
  'filetype:yaml': 'Locate YAML configuration files.',
  'filetype:sql': 'Locate SQL export or database script files.',
  'filetype:xml': 'Locate XML documents and structured data.',
  'filetype:conf': 'Locate configuration files.',
  'filetype:log': 'Locate log files for public or authorized analysis.',
  'filetype:bak': 'Locate backup file types.',
  'filetype:ics': 'Locate calendar events and scheduling exports.',
  'filetype:vcard': 'Locate vCard contact export files.',
  'index of': 'Find public directory-listing pages.',
  'cache:': 'Search for a cached copy of a page where supported.',
  'info:': 'Request search-engine information about a website.',
  'define:': 'Show dictionary definitions for a term.',
  'weather': 'Search for weather information.',
  'weather ': 'Search for weather information.',
  'stocks': 'Search for public stock and market information.',
  'stocks ': 'Search for public stock and market information.',
  'map:': 'Search for location-focused map information.',
  '-': 'Exclude a term or scope from search results.',
  'site:linkedin.com/in': 'Discover publicly indexed LinkedIn profile pages.',
  'site:github.com': 'Find public GitHub profiles and repositories.',
  "site:company.com \"@\"": 'Search a company domain for indexed email-address patterns.',
  'filetype:pdf "resume"': 'Find publicly indexed PDF resume documents.',
  'intitle:"about" "contact"': 'Find public About and Contact pages.',
  'site:docs.google.com': 'Find publicly shared Google Docs content.',
  'site:docs.microsoft.com': 'Find Microsoft documentation pages.',
  'site:s3.amazonaws.com': 'Discover publicly indexed Amazon S3 resource URLs.',
  'site:storage.googleapis.com': 'Discover publicly indexed Google Cloud Storage URLs.',
  'site:blob.core.windows.net': 'Discover publicly indexed Azure Blob Storage URLs.',
  'site:storage.cloud.google.com': 'Discover URLs from the legacy Google Cloud Storage domain.',
  'site:drive.google.com': 'Find publicly indexed Google Drive share links.',
  'site:dropbox.com/s': 'Find publicly indexed Dropbox share links.',
  'site:onedrive.live.com': 'Find publicly indexed Microsoft OneDrive links.',
  'site:1drv.ms': 'Find publicly indexed Microsoft OneDrive short links.',
  'filetype:env "DB_PASSWORD"': 'Find environment-file patterns for authorized security review.',
  'filetype:config "password"': 'Find configuration-file patterns containing password terms.',
  'intitle:"index of" "passwords"': 'Find directory listings with password-related filenames for authorized review.',
  'filetype:sql "password"': 'Find SQL files containing password-related terms.',
  'filetype:bak "password"': 'Find backup files containing password-related terms.',
  '"api_key"': 'Search for public text where an API-key term appears.',
  '"private key"': 'Search for public text containing a private-key phrase.',
  'inurl:"admin"': 'Find indexed URLs containing an admin path.',
  'inurl:"login"': 'Find indexed URLs containing a login path.',
  'inurl:"signin"': 'Find indexed URLs containing a sign-in path.',
  'intitle:"login"': 'Find pages with login text in the title.',
  'intitle:"admin panel"': 'Find pages titled as an administration panel.',
  'inurl:"user/login"': 'Find URLs containing a user-login path.',
  'inurl:"webadmin"': 'Find URLs containing a web-administration path.'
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
    renderDorkTypeOptions();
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
  document.getElementById("dorkType").dispatchEvent(new Event("change", { bubbles: true }));
  document.getElementById("keyword").value = "";
  document.getElementById("currentQuery").textContent = "No query yet";
  document.getElementById("dorkDescription").textContent = "Select a dork type to see description";
  document.getElementById("dorkType").focus();
}

function renderDorkTypeOptions() {
  const select = document.getElementById("dorkType");
  const menu = document.getElementById("dorkTypeMenu");
  menu.replaceChildren();

  Array.from(select.children).forEach(group => {
    if (group.tagName === "OPTGROUP") {
      const heading = document.createElement("div");
      heading.className = "dork-select-group";
      heading.textContent = group.label;
      menu.appendChild(heading);
      group.querySelectorAll("option").forEach(option => appendDorkTypeOption(menu, option));
    } else if (group.tagName === "OPTION" && group.value) {
      appendDorkTypeOption(menu, group);
    }
  });
}

function appendDorkTypeOption(menu, option) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dork-select-option";
  button.setAttribute("role", "option");
  button.setAttribute("aria-selected", String(option.value === document.getElementById("dorkType").value));
  button.textContent = option.textContent;
  button.addEventListener("click", () => {
    const select = document.getElementById("dorkType");
    select.value = option.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    closeDorkTypeMenu();
    document.getElementById("dorkTypeTrigger").focus();
  });
  menu.appendChild(button);
}

function syncDorkTypeControl() {
  const select = document.getElementById("dorkType");
  const selectedOption = select.options[select.selectedIndex];
  document.getElementById("dorkTypeLabel").textContent =
    selectedOption && select.value ? selectedOption.textContent : "🔍 Select Dork Type";
  renderDorkTypeOptions();
}

function openDorkTypeMenu(focusSelected) {
  const menu = document.getElementById("dorkTypeMenu");
  const trigger = document.getElementById("dorkTypeTrigger");
  menu.hidden = false;
  trigger.setAttribute("aria-expanded", "true");
  const options = Array.from(menu.querySelectorAll(".dork-select-option"));
  const selected = options.find(option => option.getAttribute("aria-selected") === "true");
  (focusSelected && selected ? selected : options[0]).focus();
}

function closeDorkTypeMenu() {
  const menu = document.getElementById("dorkTypeMenu");
  menu.hidden = true;
  document.getElementById("dorkTypeTrigger").setAttribute("aria-expanded", "false");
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
  renderDorkTypeOptions();
  
  // Add event listeners
  const dorkType = document.getElementById("dorkType");
  const dorkTypeControl = document.getElementById("dorkTypeControl");
  const dorkTypeTrigger = document.getElementById("dorkTypeTrigger");

  dorkType.addEventListener("change", () => {
    syncDorkTypeControl();
    updateDorkInfo();
  });
  dorkTypeTrigger.addEventListener("click", () => {
    if (dorkTypeTrigger.getAttribute("aria-expanded") === "true") {
      closeDorkTypeMenu();
    } else {
      openDorkTypeMenu(true);
    }
  });
  dorkTypeTrigger.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDorkTypeMenu(true);
    }
  });
  document.getElementById("dorkTypeMenu").addEventListener("keydown", event => {
    const options = Array.from(document.querySelectorAll("#dorkTypeMenu .dork-select-option"));
    const index = options.indexOf(document.activeElement);
    if (event.key === "Escape") {
      closeDorkTypeMenu();
      dorkTypeTrigger.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      options[(index + direction + options.length) % options.length].focus();
    }
  });
  document.getElementById("keyword").addEventListener("input", updateDorkInfo);
  
  // Close modals when clicking outside
  window.onclick = (event) => {
    if (!dorkTypeControl.contains(event.target)) {
      closeDorkTypeMenu();
    }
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
