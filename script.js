
let cart = []
let allFoods = []
let lastCategoryId = null
let displayedFoodCount = 0


function closeMenus() {
  document.getElementById("mobile-categories").style.transform = "translateX(-100%)"

  document.getElementById("mobile-cart").style.transform = "translateX(100%)"

  document.getElementById("overlay").classList.remove("show")

}


async function loadCategory(isMobile = false) {

  const loadingEl = isMobile ? document.getElementById("mobile-category-loading") : document.getElementById("category-loading")

  const errorEl = isMobile ? document.getElementById("mobile-category-error") : document.getElementById("category-error")

  const containerEl = isMobile ? document.getElementById("mobile-category-container") : document.getElementById("category-container")
  console.log(containerEl)
  console.log(loadingEl)
  console.log(errorEl)


  loadingEl.classList.remove("hidden")

  errorEl.classList.add("hidden")

  containerEl.classList.add("hidden")


  try {
    const res = await fetch("https://taxi-kitchen-api.vercel.app/api/v1/categories")

    if (!res.ok) throw new Error("Failed to fetch categories")

    const data = await res.json()


    loadingEl.classList.add("hidden")

    containerEl.innerHTML = ""
    console.log(data.categories)

    data.categories.forEach(cat => {


      const btn = document.createElement("button");
      btn.className = "flex items-center gap-3 w-full p-3 border rounded-lg hover:bg-amber-100 transition";


      const img = document.createElement("img")

      img.src = cat.categoryImg || "https://via.placeholder.com/40"

      img.alt = cat.categoryName

      img.className = "w-10 h-10 object-cover rounded-full border"


      const span = document.createElement("span")

      span.textContent = cat.categoryName

      span.className = "font-semibold text-gray-700"


      btn.appendChild(img)

      btn.appendChild(span)


      btn.onclick = () => loadFoods(cat.id);


      containerEl.appendChild(btn);



    });

    containerEl.classList.remove("hidden");


    if (data.categories.length > 0) {

      loadFoods(data.categories[0].id);
    }

  } catch (err) {

    console.error(err);

    loadingEl.classList.add("hidden");

    errorEl.classList.remove("hidden");

  }
}


async function loadFoods(catId) {

  lastCategoryId = catId;

  displayedFoodCount = 0;

  document.getElementById("food-loading").classList.remove("hidden")

  document.getElementById("food-error").classList.add("hidden")

  document.getElementById("food-container").classList.add("hidden")


  try {
    const res = await fetch(`https://taxi-kitchen-api.vercel.app/api/v1/categories/${catId}`)
    if (!res.ok) throw new Error("Failed to fetch foods")

    const data = await res.json()

    allFoods = data.foods || []

    displayFoods(allFoods)

  } catch (err) {
    console.error(err)

    document.getElementById("food-loading").classList.add("hidden")

    document.getElementById("food-error").classList.remove("hidden")

  }
}


function retryFoods() {
  if (lastCategoryId) loadFoods(lastCategoryId);
}


function displayFoods(allFoods) {

  const container = document.getElementById("food-container")

  container.innerHTML = ""


  const foodsToShow = allFoods.slice(0, displayedFoodCount + 6)

  displayedFoodCount = foodsToShow.length


  foodsToShow.forEach(food => {
    const card = document.createElement("div");
    card.className = "card bg-white border rounded-2xl shadow-sm hover:shadow-xl transition p-4 flex flex-col";

    // Food image

    const img = document.createElement("img")

    img.src = food.foodImg

    img.alt = food.title

    img.className = "h-40 w-full object-cover rounded-xl mb-3"


    const title = document.createElement("h3")

    title.className = "font-bold text-lg mb-1 text-gray-800"

    title.textContent = food.title


    const price = document.createElement("p")

    price.className = "text-amber-600 font-semibold mb-3"

    price.textContent = `${food.price} BDT`



    const addBtn = document.createElement("button")

    addBtn.textContent = "Add to Cart"

    addBtn.className = "mt-auto bg-amber-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-amber-600 transition"

    addBtn.onclick = (e) => {

      e.stopPropagation()

      addToCart(food.id, food.title, food.foodImg, food.price)
    };


    card.appendChild(img)

    card.appendChild(title)

    card.appendChild(price)

    card.appendChild(addBtn)


    card.onclick = () => openFoodModal(food.id);


    container.appendChild(card);


  })

  document.getElementById("food-loading").classList.add("hidden")

  container.classList.remove("hidden")


  document.getElementById("load-more-container").classList.toggle(

    "hidden",

    displayedFoodCount >= allFoods.length
  );
}


function loadMoreFoods() {
  displayFoods(allFoods);
}


function openFoodModal(foodId) {

  const food = allFoods.find(f => String(f.id) === String(foodId))

  if (!food) return


  document.getElementById("modal-img").src = food.foodImg

  document.getElementById("modal-title").textContent = food.title

  document.getElementById("modal-price").textContent = food.price + " BDT"

  document.getElementById("modal-desc").textContent = food.description || "No description available."

  document.getElementById("modal-add").onclick = () => addToCart(food.id, food.title, food.foodImg, food.price)

  document.getElementById("food-modal").showModal()
}


function addToCart(id, title, img, price) {

  const item = cart.find(i => i.id === id)

  if (item) item.qty++

  else cart.push({ id, title, img, price, qty: 1 })

  updateCart()

}

function updateCart() {

  const emptyCartDesktop = document.getElementById("empty-cart")

  const cartContainerDesktop = document.getElementById("cart-container")

  const cartSummaryDesktop = document.getElementById("cart-summary")


  const emptyCartMobile = document.getElementById("mobile-empty-cart")

  const cartContainerMobile = document.getElementById("mobile-cart-container")

  const cartSummaryMobile = document.getElementById("mobile-cart-summary")

  if (cart.length === 0) {

    emptyCartDesktop.classList.remove("hidden")
    cartContainerDesktop.classList.add("hidden")

    cartSummaryDesktop.classList.add("hidden")



    emptyCartMobile.classList.remove("hidden")

    cartContainerMobile.classList.add("hidden")


    cartSummaryMobile.classList.add("hidden");
    return;
  }

  [cartContainerDesktop, cartContainerMobile].forEach(el => el.innerHTML = "")
  let subtotal = 0


  cart.forEach(item => {
    subtotal += item.price * item.qty

    const itemHtml = `
      <div class="flex items-center justify-between border p-2 rounded">
        <div>
          <h4 class="font-semibold">${item.title}</h4>
          <p class="text-sm">${item.qty} x ${item.price} BDT</p>
        </div>
        <div class="flex gap-1">
          <button onclick="changeQty(${item.id}, -1)" class="btn btn-xs">-</button>
          <button onclick="changeQty(${item.id}, 1)" class="btn btn-xs">+</button>
        </div>
      </div>
    `;
    cartContainerDesktop.innerHTML += itemHtml

    cartContainerMobile.innerHTML += itemHtml

  });

  const tax = subtotal * 0.05
  const total = subtotal + tax

  document.getElementById("cart-subtotal").textContent = subtotal.toFixed(2)
  document.getElementById("cart-tax").textContent = tax.toFixed(2)

  document.getElementById("cart-total").textContent = total.toFixed(2)


  document.getElementById("mobile-cart-subtotal").textContent = subtotal.toFixed(2)

  document.getElementById("mobile-cart-tax").textContent = tax.toFixed(2)

  document.getElementById("mobile-cart-total").textContent = total.toFixed(2)

  emptyCartDesktop.classList.add("hidden")

  cartContainerDesktop.classList.remove("hidden")

  cartSummaryDesktop.classList.remove("hidden")

  emptyCartMobile.classList.add("hidden")
  cartContainerMobile.classList.remove("hidden")

  cartSummaryMobile.classList.remove("hidden")
}

function changeQty(id, delta) {

  const item = cart.find(i => i.id === id)
  if (!item) return

  item.qty += delta

  if (item.qty <= 0) cart = cart.filter(i => i.id !== id)

  updateCart();
}



// Toggle Functions
function toggleCategories() {
  const cat = document.getElementById("mobile-categories")

  const cart = document.getElementById("mobile-cart")

  cat.classList.toggle("-translate-x-full")

  cat.classList.toggle("translate-x-0")


  // Hide cart if open
  cart.classList.add("translate-x-full")

  cart.classList.remove("translate-x-0")

  loadCategory(true)
}

function toggleCart() {
  const cart = document.getElementById("mobile-cart")

  const cat = document.getElementById("mobile-categories")

  cart.classList.toggle("translate-x-full")

  cart.classList.toggle("translate-x-0")


  // Hide categories if open
  cat.classList.add("-translate-x-full")

  cat.classList.remove("translate-x-0")


}

function closeCategories() {
  const cat = document.getElementById("mobile-categories")

  cat.classList.add("-translate-x-full")

  cat.classList.remove("translate-x-0")

}

function closeCart() {
  const cart = document.getElementById("mobile-cart")

  cart.classList.add("translate-x-full")

  cart.classList.remove("translate-x-0")
}




  function closeModal() {
    document.getElementById("food-modal").close();
  }

// Initialize

loadCategory();
