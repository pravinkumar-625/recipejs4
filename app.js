(() => {

  // ============================================
  // DATA
  // ============================================

  const recipes = [
    {
      id: 1,
      title: "Veg Fried Rice",
      description: "Quick and tasty fried rice.",
      ingredients: ["rice", "carrot", "beans", "soy sauce"],
      steps: ["Boil rice", "Stir fry vegetables", "Mix rice and sauce"],
    },
    {
      id: 2,
      title: "Paneer Butter Masala",
      description: "Rich and creamy paneer curry.",
      ingredients: ["paneer", "tomato", "butter", "cream"],
      steps: ["Prepare gravy", "Add paneer", "Simmer and serve"],
    },
    {
      id: 3,
      title: "Masala Omelette",
      description: "Spicy Indian omelette.",
      ingredients: ["egg", "onion", "chilli", "salt"],
      steps: ["Beat eggs", "Add veggies", "Cook on pan"],
    },
    {
      id: 4,
      title: "Fruit Salad",
      description: "Healthy fresh fruit mix.",
      ingredients: ["apple", "banana", "grapes", "orange"],
      steps: ["Chop fruits", "Mix well", "Serve chilled"],
    }
  ];

  // ============================================
  // STATE
  // ============================================

  let currentFilter = 'all';
  let searchQuery = '';
  let favorites = loadFavorites();

  // ============================================
  // DOM
  // ============================================

  const recipesContainer = document.getElementById('recipes-container');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const recipeCountDisplay = document.getElementById('recipe-count');

  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search');

  // ============================================
  // FILTERS
  // ============================================

  const filterBySearch = (recipes, query) => {
    if (!query) return recipes;

    const lowerQuery = query.toLowerCase().trim();

    return recipes.filter(recipe => {
      const titleMatch =
        recipe.title.toLowerCase().includes(lowerQuery);

      const ingredientMatch =
        recipe.ingredients.some(ing =>
          ing.toLowerCase().includes(lowerQuery)
        );

      const descriptionMatch =
        recipe.description.toLowerCase().includes(lowerQuery);

      return titleMatch || ingredientMatch || descriptionMatch;
    });
  };

  const filterFavorites = (recipes) => {
    return recipes.filter(recipe =>
      favorites.includes(recipe.id)
    );
  };

  const applyFilter = (recipes, filterType) => {
    switch (filterType) {
      case 'favorites':
        return filterFavorites(recipes);
      case 'all':
      default:
        return recipes;
    }
  };

  // ============================================
  // UI HELPERS
  // ============================================

  const updateActiveButtons = () => {
    filterButtons.forEach(btn => {
      btn.classList.toggle(
        'active',
        btn.dataset.filter === currentFilter
      );
    });
  };

  const updateRecipeCounter = (showing, total) => {
    recipeCountDisplay.textContent =
      `Showing ${showing} of ${total} recipes`;
  };

  // ============================================
  // RENDER
  // ============================================

  const createRecipeCard = (recipe) => {
    return `
      <div class="recipe-card">
        <button
          class="favorite-btn ${favorites.includes(recipe.id) ? 'active' : ''}"
          data-recipe-id="${recipe.id}">
          ♥
        </button>

        <h3>${recipe.title}</h3>
        <p>${recipe.description}</p>

        <strong>Ingredients:</strong>
        <p>${recipe.ingredients.join(', ')}</p>

        <button class="toggle-btn" data-toggle-id="${recipe.id}">
          Show Steps
        </button>

        <div class="steps" id="steps-${recipe.id}">
          <ol>
            ${recipe.steps.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>
      </div>
    `;
  };

  const renderRecipes = (recipesToRender) => {
    recipesContainer.innerHTML =
      recipesToRender.map(createRecipeCard).join('');
  };

  // ============================================
  // DISPLAY PIPELINE
  // ============================================

  const updateDisplay = () => {
    let recipesToDisplay = recipes;

    recipesToDisplay = filterBySearch(recipesToDisplay, searchQuery);
    recipesToDisplay = applyFilter(recipesToDisplay, currentFilter);

    updateRecipeCounter(recipesToDisplay.length, recipes.length);
    renderRecipes(recipesToDisplay);
    updateActiveButtons();
  };

  // ============================================
  // FAVORITES
  // ============================================

  function loadFavorites() {
    return JSON.parse(
      localStorage.getItem('recipeFavorites')
    ) || [];
  }

  const saveFavorites = () => {
    localStorage.setItem(
      'recipeFavorites',
      JSON.stringify(favorites)
    );
  };

  const toggleFavorite = (recipeId) => {
    const id = Number(recipeId);

    if (favorites.includes(id)) {
      favorites = favorites.filter(fid => fid !== id);
    } else {
      favorites.push(id);
    }

    saveFavorites();
    updateDisplay();
  };

  // ============================================
  // EVENTS
  // ============================================

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      updateDisplay();
    });
  });

  recipesContainer.addEventListener('click', (e) => {

    const favBtn = e.target.closest('.favorite-btn');
    if (favBtn) {
      toggleFavorite(favBtn.dataset.recipeId);
      return;
    }

    const toggleBtn = e.target.closest('.toggle-btn');
    if (toggleBtn) {
      const id = toggleBtn.dataset.toggleId;
      const stepsEl = document.getElementById(`steps-${id}`);

      const isOpen = stepsEl.style.display === 'block';
      stepsEl.style.display = isOpen ? 'none' : 'block';
      toggleBtn.textContent = isOpen ? 'Show Steps' : 'Hide Steps';
    }

  });

  let debounceTimer = null;

  const handleSearchInput = (e) => {
    const value = e.target.value;

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
      searchQuery = value;
      updateDisplay();
    }, 300);

    clearSearchBtn.style.display = value ? 'inline-block' : 'none';
  };

  const handleClearSearch = () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    updateDisplay();
  };

  searchInput.addEventListener('input', handleSearchInput);
  clearSearchBtn.addEventListener('click', handleClearSearch);

  // ============================================
  // INIT
  // ============================================

  const init = () => {
    console.log('RecipeJS Part 4 initialized');
    updateDisplay();
  };

  init();

})();
