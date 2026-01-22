// Category mappings
const categoryMappings = {
  'job_categories': 'Job Categories',
  'project_categories': 'Project Categories',
  'customer_categories': 'Customer Categories',
  'part_categories': 'Part Categories',
  'product_locations': 'Product Locations',
  'asset_categories': 'Asset Categories',
  'payment_modes': 'Payment Modes',
  'payment_terms': 'Payment Terms',
  'service_tasks': 'Service Tasks',
  'timeoff_types': 'Timeoff Types',
  'teams': 'Teams',
  'skills': 'Skills',
  'access_role': 'User Access Roles',
  'trade_types': 'Trade Types'
};

let currentData = null;

// Initialize event listeners
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('fetch-btn').addEventListener('click', fetchCategories);
  
  // Search functionality
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }
});

// Fetch categories from API
async function fetchCategories() {
  const regionSelect = document.getElementById('region-select');
  const fetchBtn = document.getElementById('fetch-btn');
  const content = document.getElementById('content');
  const selectedRegion = regionSelect.value;

  if (!selectedRegion) {
    alert('Please select a region first');
    return;
  }

  fetchBtn.disabled = true;
  fetchBtn.textContent = 'Fetching...';
  content.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Fetching categories from ${selectedRegion === 'staging' ? 'Zuper Staging' : 'Zuper Live'}...</p>
    </div>
  `;

  try {
    const webhookUrl = location.hostname === 'localhost'
      ? '/api/webhook/4af052e8-ce83-4fe9-a2f6-919703ee50a4'
      : 'https://internalwf-dev.zuper.co/webhook/4af052e8-ce83-4fe9-a2f6-919703ee50a4';

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ region: selectedRegion })
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data = await response.json();
    currentData = data[0] || data;
    displayCategories(currentData);
    showSearchAndNav();
  } catch (error) {
    content.innerHTML = `
      <div class="error">
        <h3>Error fetching categories</h3>
        <p>${error.message}</p>
        <p>Please try again or contact support if the problem persists.</p>
      </div>
    `;
  } finally {
    fetchBtn.disabled = false;
    fetchBtn.textContent = 'Fetch Categories';
  }
}

// Show search bar and navigation after data is loaded
function showSearchAndNav() {
  const searchContainer = document.querySelector('.search-container');
  const categoryNav = document.querySelector('.category-nav');
  
  if (searchContainer) searchContainer.classList.add('active');
  if (categoryNav) {
    categoryNav.classList.add('active');
    populateNavigation();
  }
}

// Populate navigation buttons
function populateNavigation() {
  const navButtons = document.querySelector('.nav-buttons');
  if (!navButtons || !currentData) return;

  navButtons.innerHTML = '';

  Object.keys(categoryMappings).forEach(key => {
    if (currentData[key] && currentData[key].length > 0) {
      const isUnavailable = currentData[key].length === 1 && currentData[key][0] === "Category not available";
      const count = isUnavailable ? 0 : currentData[key].length;
      
      const button = document.createElement('button');
      button.className = 'nav-btn';
      button.innerHTML = `
        ${categoryMappings[key]}
        ${count > 0 ? `<span class="count">${count}</span>` : ''}
      `;
      button.onclick = () => scrollToCategory(key);
      navButtons.appendChild(button);
    }
  });
}

// Scroll to specific category
function scrollToCategory(categoryKey) {
  const section = document.getElementById(`section-${categoryKey}`);
  if (section) {
    // Expand if collapsed
    section.classList.remove('collapsed');
    
    // Smooth scroll with offset for better visibility
    const offset = 100;
    const elementPosition = section.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });

    // Add highlight effect
    section.style.boxShadow = '0 0 0 3px rgba(0, 113, 227, 0.3)';
    setTimeout(() => {
      section.style.boxShadow = '';
    }, 2000);
  }
}

// Handle search functionality
function handleSearch(event) {
  const searchTerm = event.target.value.toLowerCase().trim();
  const sections = document.querySelectorAll('.category-section');

  sections.forEach(section => {
    const categoryName = section.querySelector('.category-title').textContent.toLowerCase();
    const tableRows = section.querySelectorAll('.category-table tbody tr');
    let hasVisibleRows = false;

    if (!searchTerm) {
      // Show all if search is empty
      section.classList.remove('hidden');
      tableRows.forEach(row => {
        row.style.display = '';
      });
      return;
    }

    // Check if category name matches
    if (categoryName.includes(searchTerm)) {
      section.classList.remove('hidden');
      tableRows.forEach(row => {
        row.style.display = '';
      });
      hasVisibleRows = true;
    } else {
      // Check individual rows
      tableRows.forEach(row => {
        const name = row.querySelector('.category-name')?.textContent.toLowerCase() || '';
        const uuid = row.querySelector('.uuid')?.textContent.toLowerCase() || '';
        
        if (name.includes(searchTerm) || uuid.includes(searchTerm)) {
          row.style.display = '';
          hasVisibleRows = true;
        } else {
          row.style.display = 'none';
        }
      });

      // Show/hide section based on whether it has visible rows
      if (hasVisibleRows) {
        section.classList.remove('hidden');
      } else {
        section.classList.add('hidden');
      }
    }
  });
}

// Display categories
function displayCategories(data) {
  const content = document.getElementById('content');
  
  let html = '<div class="results">';

  Object.keys(categoryMappings).forEach(key => {
    if (data[key] && data[key].length > 0) {
      const isUnavailable = data[key].length === 1 && data[key][0] === "Category not available";
      const count = isUnavailable ? 0 : data[key].length;

      html += `
        <div class="category-section" id="section-${key}">
          <div class="category-header" onclick="toggleSection('${key}')">
            <div class="category-title-wrapper">
              <h2 class="category-title">${categoryMappings[key]}</h2>
              ${count > 0 ? `<span class="category-count">${count} items</span>` : ''}
            </div>
            <span class="collapse-icon">▼</span>
          </div>
          <div class="category-content">
      `;

      if (isUnavailable) {
        html += `<div class="not-available">Category not available</div>`;
      } else {
        html += `
          <table class="category-table">
            <thead>
              <tr>
                <th style="width: 40%;">Category Name</th>
                <th style="width: 60%;">UID</th>
              </tr>
            </thead>
            <tbody>
        `;

        data[key].forEach(item => {
          const categoryName = Object.keys(item)[0];
          const uuid = item[categoryName];

          html += `
            <tr>
              <td class="category-name">${categoryName}</td>
              <td>
                <div class="uuid-container">
                  <span class="uuid">${uuid}</span>
                  <button class="copy-btn" onclick="copyToClipboard('${uuid}', this)">Copy</button>
                </div>
              </td>
            </tr>
          `;
        });

        html += `
            </tbody>
          </table>
        `;
      }

      html += `
          </div>
        </div>
      `;
    }
  });

  html += '</div>';
  content.innerHTML = html;
}

// Toggle section collapse
function toggleSection(key) {
  const section = document.getElementById(`section-${key}`);
  if (section) {
    section.classList.toggle('collapsed');
  }
}

// Copy to clipboard with visual feedback
function copyToClipboard(text, button) {
  navigator.clipboard.writeText(text).then(() => {
    const originalText = button.textContent;
    button.textContent = '✓ Copied';
    button.classList.add('copied');
    
    setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove('copied');
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard');
  });
}

// Make functions globally available
window.toggleSection = toggleSection;
window.copyToClipboard = copyToClipboard;
