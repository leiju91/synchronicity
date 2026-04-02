// Gestion des cartes
let allCards = [];
let currentFilter = "all";
let searchTerm = "";
let currentZoomCard = null;

// Charger les données depuis Strapi
async function loadCards() {
	try {
		console.log("🔄 Chargement des cartes depuis Strapi...");

		const [animalsResponse, archetypesResponse] = await Promise.all([
			fetch(
				"http://localhost:1337/api/animals?populate=carteAnimal.img&pagination[pageSize]=50"
			),
			fetch(
				"http://localhost:1337/api/archetypes?populate=carteArchetype.img&pagination[pageSize]=50"
			),
		]);

		if (!animalsResponse.ok || !archetypesResponse.ok) {
			throw new Error("Erreur lors du chargement des données");
		}

		const animalsData = await animalsResponse.json();
		const archetypesData = await archetypesResponse.json();

		// Combiner toutes les cartes
		allCards = [
			...animalsData.data.map((item) => ({
				id: `animal-${item.id}`,
				title: item.carteAnimal.title,
				description: item.carteAnimal.description,
				number: item.carteAnimal.number,
				image: item.carteAnimal.img,
				type: "animal",
			})),
			...archetypesData.data.map((item) => ({
				id: `archetype-${item.id}`,
				title: item.carteArchetype.title,
				description: item.carteArchetype.description,
				number: item.carteArchetype.number,
				image: item.carteArchetype.img,
				type: "archetype",
			})),
		];

		console.log(`✅ ${allCards.length} cartes chargées`);
		displayCards();
	} catch (error) {
		console.error("❌ Erreur lors du chargement:", error);
		document.getElementById("cardsGrid").innerHTML = `
            <div class="col-span-full text-center py-12">
                <p class="text-red-400 text-lg">Erreur lors du chargement des cartes</p>
                <p class="text-gray-400 text-sm mt-2">Vérifiez que Strapi est démarré sur http://localhost:1337</p>
            </div>
        `;
	}
}

// Afficher les cartes
function displayCards() {
	const filteredCards = allCards.filter((card) => {
		const matchesFilter =
			currentFilter === "all" || card.type === currentFilter;
		const matchesSearch =
			searchTerm === "" ||
			card.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			card.description.toLowerCase().includes(searchTerm.toLowerCase());

		return matchesFilter && matchesSearch;
	});

	const cardsGrid = document.getElementById("cardsGrid");
	const noCards = document.getElementById("noCards");

	if (filteredCards.length === 0) {
		cardsGrid.innerHTML = "";
		noCards.classList.remove("hidden");
		return;
	}

	noCards.classList.add("hidden");

	cardsGrid.innerHTML = filteredCards
		.map((card) => createCardHTML(card))
		.join("");
}

// Créer le HTML d'une carte
function createCardHTML(card) {
	const cardClass = card.type === "animal" ? "animal-card" : "archetype-card";
	const imageUrl =
		card.image && card.image.url
			? `http://localhost:1337${card.image.url}`
			: "https://via.placeholder.com/200";

	return `
        <div class="flip-card" onclick="openZoomModal('${card.id}')">
            <div class="flip-card-inner">
                <!-- Face avant -->
                <div class="flip-card-front ${cardClass} card-shadow">
                    <div class="text-center">
                        <div class="text-6xl mb-4">
                            ${card.type === "animal" ? "🐾" : "🔮"}
                        </div>
                        <h3 class="text-2xl font-bold mb-2">${card.title}</h3>
                        <p class="text-sm opacity-80">Cliquez pour agrandir</p>
                    </div>
                </div>
                
                <!-- Face arrière -->
                <div class="flip-card-back ${cardClass} card-shadow">
                    <div class="text-center">
                        <img src="${imageUrl}" alt="${card.title}" 
                            class="w-24 h-24 mx-auto mb-4 rounded-lg object-cover">
                        <h3 class="text-xl font-bold mb-3">${card.title}</h3>
                        <p class="text-sm leading-relaxed">${
													card.description
												}</p>
                        ${
													card.number
														? `<p class="text-xs mt-3 opacity-70">N° ${card.number}</p>`
														: ""
												}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Gestion des filtres
function setupFilters() {
	document.getElementById("filterAll").addEventListener("click", () => {
		currentFilter = "all";
		updateFilterButtons();
		displayCards();
	});

	document.getElementById("filterAnimals").addEventListener("click", () => {
		currentFilter = "animal";
		updateFilterButtons();
		displayCards();
	});

	document.getElementById("filterArchetypes").addEventListener("click", () => {
		currentFilter = "archetype";
		updateFilterButtons();
		displayCards();
	});
}

// Mettre à jour les boutons de filtre
function updateFilterButtons() {
	const buttons = [
		{ id: "filterAll", active: currentFilter === "all" },
		{ id: "filterAnimals", active: currentFilter === "animal" },
		{ id: "filterArchetypes", active: currentFilter === "archetype" },
	];

	buttons.forEach((button) => {
		const element = document.getElementById(button.id);
		if (button.active) {
			element.classList.add("ring-2", "ring-white");
		} else {
			element.classList.remove("ring-2", "ring-white");
		}
	});
}

// Gestion de la recherche
function setupSearch() {
	const searchInput = document.getElementById("searchInput");

	searchInput.addEventListener("input", (e) => {
		searchTerm = e.target.value;
		displayCards();
	});
}

// Ouvrir la modal de zoom
function openZoomModal(cardId) {
	const card = allCards.find((c) => c.id === cardId);
	if (!card) return;

	currentZoomCard = card;
	const modal = document.getElementById("zoomModal");
	const cardInner = document.getElementById("zoomCardInner");
	const cardClass = card.type === "animal" ? "animal-card" : "archetype-card";
	const imageUrl =
		card.image && card.image.url
			? `http://localhost:1337${card.image.url}`
			: "https://via.placeholder.com/200";

	cardInner.innerHTML = `
		<!-- Face avant -->
		<div class="zoom-card-front ${cardClass}">
			<div class="text-center">
				<div class="text-8xl mb-6">
					${card.type === "animal" ? "🐾" : "🔮"}
				</div>
				<h3 class="text-4xl font-bold mb-4">${card.title}</h3>
				<p class="text-lg opacity-80">Cliquez sur "Retourner" pour voir la description</p>
			</div>
		</div>
		
		<!-- Face arrière -->
		<div class="zoom-card-back ${cardClass}">
			<div class="text-center">
				<img src="${imageUrl}" alt="${card.title}" 
					class="w-32 h-32 mx-auto mb-6 rounded-lg object-cover">
				<h3 class="text-3xl font-bold mb-4">${card.title}</h3>
				<p class="text-lg leading-relaxed">${card.description}</p>
				${card.number ? `<p class="text-sm mt-4 opacity-70">N° ${card.number}</p>` : ""}
			</div>
		</div>
	`;

	modal.classList.add("show");
	document.body.style.overflow = "hidden";
}

// Fermer la modal de zoom
function closeZoomModal() {
	const modal = document.getElementById("zoomModal");
	modal.classList.remove("show");
	document.body.style.overflow = "auto";
	currentZoomCard = null;
}

// Retourner la carte dans la modal
function flipZoomCard() {
	const zoomCard = document.getElementById("zoomCard");
	zoomCard.classList.toggle("flipped");
}

// Gestion des événements de la modal
function setupZoomModal() {
	document
		.getElementById("closeZoom")
		.addEventListener("click", closeZoomModal);
	document
		.getElementById("flipZoomBtn")
		.addEventListener("click", flipZoomCard);

	// Fermer en cliquant sur le fond
	document.getElementById("zoomModal").addEventListener("click", (e) => {
		if (e.target.id === "zoomModal") {
			closeZoomModal();
		}
	});

	// Fermer avec Escape
	document.addEventListener("keydown", (e) => {
		if (
			e.key === "Escape" &&
			document.getElementById("zoomModal").classList.contains("show")
		) {
			closeZoomModal();
		}
	});
}

// Initialisation
document.addEventListener("DOMContentLoaded", () => {
	loadCards();
	setupFilters();
	setupSearch();
	setupZoomModal();
});
