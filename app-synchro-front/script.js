let animals = [];
let archetypes = [];
let buttons = [];

let animalClicked = false;
let archetypeClicked = false;

const fetchAllData = async () => {
	try {
		console.log("🔄 Chargement des données depuis Strapi...");

		const [animalsResponse, archetypesResponse, btnResponse] =
			await Promise.all([
				fetch(
					"http://localhost:1337/api/animals?populate=carteAnimal.img&pagination[pageSize]=50"
				),
				fetch(
					"http://localhost:1337/api/archetypes?populate=carteArchetype.img&pagination[pageSize]=50"
				),
				fetch("http://localhost:1337/api/buttons?populate=Btn"),
			]);

		// Vérifier les réponses
		if (!animalsResponse.ok) {
			throw new Error(`Erreur API Animals: ${animalsResponse.status}`);
		}
		if (!archetypesResponse.ok) {
			throw new Error(`Erreur API Archetypes: ${archetypesResponse.status}`);
		}
		if (!btnResponse.ok) {
			throw new Error(`Erreur API Buttons: ${btnResponse.status}`);
		}

		const animalsData = await animalsResponse.json();
		const archetypesData = await archetypesResponse.json();
		const btnData = await btnResponse.json();

		// Vérifier les données
		if (!animalsData.data || !Array.isArray(animalsData.data)) {
			throw new Error("Données Animals invalides");
		}
		if (!archetypesData.data || !Array.isArray(archetypesData.data)) {
			throw new Error("Données Archetypes invalides");
		}

		// Met à jour les variables globales
		animals = animalsData.data.map((item) => ({
			title: item.carteAnimal.title,
			description: item.carteAnimal.description,
			number: item.carteAnimal.number,
			image: item.carteAnimal.img,
		}));

		archetypes = archetypesData.data.map((item) => ({
			title: item.carteArchetype.title,
			description: item.carteArchetype.description,
			number: item.carteArchetype.number,
			image: item.carteArchetype.img,
		}));

		// Accéder aux labels dans le tableau Btn
		buttons = btnData.data.flatMap((item) =>
			item.Btn.map((btn) => ({
				label: btn.label,
			}))
		);

		console.log(
			`✅ Données chargées: ${animals.length} animaux, ${archetypes.length} archétypes, ${buttons.length} boutons`
		);
	} catch (error) {
		console.error("❌ Erreur lors de la récupération des données:", error);

		// Données de fallback
		animals = [];
		archetypes = [];
		buttons = [{ label: "Tirer un animal" }, { label: "Tirer un archétype" }];

		// Afficher un message d'erreur à l'utilisateur
		alert(
			"⚠️ Impossible de charger les données depuis Strapi. Vérifiez que le serveur est démarré sur http://localhost:1337"
		);
	}
};

// Fonction pour fermer la modale avec transition
function closeModal() {
	const modalContent = document.getElementById("modalContent");
	modalContent.classList.remove("scale-100", "opacity-100");
	modalContent.classList.add("scale-95", "opacity-0");

	setTimeout(() => {
		document.getElementById("modal").classList.add("hidden");
	}, 300);
}

// Fonction pour mettre à jour le contenu des cartes
function updateContent(
	titleElementId,
	descriptionElementId,
	imageElementId,
	data
) {
	const titleElement = document.getElementById(titleElementId);
	const descriptionElement = document.getElementById(descriptionElementId);
	const imageElement = document.getElementById(imageElementId);

	if (titleElement) {
		titleElement.textContent = data.title || ""; // Update the title
	}
	if (descriptionElement) {
		descriptionElement.textContent = data.description || ""; // Update the description
	}
	if (imageElement) {
		if (data.image && data.image.url) {
			const baseUrl = "http://localhost:1337";
			imageElement.src = baseUrl + data.image.url; // Update image with URL
			imageElement.alt = data.image.alternativeText || ""; // Add alt text if available
			imageElement.style.display = "block"; // Afficher l'image
		} else {
			// Cacher l'image si pas de données
			imageElement.style.display = "none";
		}
	}
}

// Appelle fetchAllData
fetchAllData().then(() => {
	console.log("🚀 Initialisation de l'interface...");

	// Fonction pour mettre à jour le titre et la description
	function displayButtonLabels(buttons) {
		const buttonIds = ["animalButton", "archetypeButton"];

		buttonIds.forEach((id, index) => {
			const button = document.getElementById(id);
			if (button) {
				button.textContent = buttons[index]?.label || `Bouton ${index + 1}`;
			} else {
				console.warn(`⚠️ Bouton ${id} non trouvé`);
			}
		});
	}
	displayButtonLabels(buttons);

	// Initialiser les cartes vides au chargement
	updateContent("animalTitle", "animalDescription", "animalImg", {
		title: "",
		description: "",
		image: { url: null },
	});
	updateContent("archetypeTitle", "archetypeDescription", "archetypeImg", {
		title: "",
		description: "",
		image: { url: null },
	});

	// Écouteur d'événements pour le bouton d'animal
	document.getElementById("animalButton").addEventListener("click", () => {
		if (animals.length === 0) {
			alert(
				"⚠️ Aucun animal disponible. Vérifiez que Strapi est démarré et contient des données."
			);
			return;
		}

		const randomAnimal = getRandomData(animals);
		animalClicked = true;
		updateContent(
			"animalTitle",
			"animalDescription",
			"animalImg",
			randomAnimal
		);
		toggleOverlay("backgroundContainerAnimals", true);
		toggleButton("animalButton", false);
		checkBothBtnClicked();
	});

	// Écouteur d'événements pour le bouton d'archétype
	document.getElementById("archetypeButton").addEventListener("click", () => {
		if (archetypes.length === 0) {
			alert(
				"⚠️ Aucun archétype disponible. Vérifiez que Strapi est démarré et contient des données."
			);
			return;
		}

		const randomArchetype = getRandomData(archetypes);
		archetypeClicked = true;
		updateContent(
			"archetypeTitle",
			"archetypeDescription",
			"archetypeImg",
			randomArchetype
		);
		toggleOverlay("backgroundContainerArchetypes", true);
		toggleButton("archetypeButton", false);
		checkBothBtnClicked();
	});

	// Gestionnaire du bouton "Voir les résultats"
	document.getElementById("resultsButton").addEventListener("click", () => {
		window.location.href = "results.html";
	});

	resetButton.addEventListener("click", () => {
		animalClicked = false;
		archetypeClicked = false;
		const animalImgElement = document.getElementById("animalImg");
		const archetypeImgElement = document.getElementById("archetypeImg");
		modal.classList.add("hidden");
		toggleOverlay("backgroundContainerArchetypes", false);
		toggleOverlay("backgroundContainerAnimals", false);
		updateContent("animalTitle", "animalDescription", "animalImg", {
			title: "",
			description: "",
			image: { url: null },
		});
		updateContent("archetypeTitle", "archetypeDescription", "archetypeImg", {
			title: "",
			description: "",
			image: { url: null },
		});
		toggleButton("archetypeButton", true);
		toggleButton("animalButton", true);
		animalImgElement.style.display = "none";
		archetypeImgElement.style.display = "none";
	});
});

// Fonction pour sauvegarder un résultat
function saveResult(animal, archetype, duration = 7, unit = "days") {
	const results = JSON.parse(
		localStorage.getItem("synchronicityResults") || "[]"
	);
	const result = {
		id: Date.now(),
		animal: animal,
		archetype: archetype,
		startDate: new Date().toISOString(),
		duration: duration,
		unit: unit, // "hours", "days", "months"
		status: "active",
		notes: "",
	};
	results.unshift(result);
	localStorage.setItem("synchronicityResults", JSON.stringify(results));
}

// Fonction pour récupérer un élément aléatoire avec vrai hasard amélioré
const getRandomData = (dataArray) => {
	if (dataArray.length === 0) return null;

	// Utilise crypto.getRandomValues() pour un vrai hasard cryptographique
	const array = new Uint32Array(1);
	crypto.getRandomValues(array);

	// Évite le biais modulo en utilisant une méthode plus équitable
	const maxValidValue =
		Math.floor(0x100000000 / dataArray.length) * dataArray.length;
	let randomValue = array[0];

	// Rejette les valeurs qui créent un biais
	while (randomValue >= maxValidValue) {
		crypto.getRandomValues(array);
		randomValue = array[0];
	}

	const randomIndex = randomValue % dataArray.length;
	const randomItem = dataArray[randomIndex];

	// Log pour debug
	console.log(
		`🎲 Tirage équitable: index ${randomIndex} sur ${dataArray.length} éléments`
	);

	return randomItem;
};
// Fonction toggle
function toggleOverlay(idContainer, shouldAdd) {
	const container = document.getElementById(idContainer);
	if (container) {
		if (shouldAdd) {
			container.classList.add("dark-overlay");
		} else {
			container.classList.remove("dark-overlay");
		}
	} else {
		console.error(`Element with ID ${idContainer} not found.`);
	}
}

function toggleButton(idBtn, shouldShow) {
	const button = document.getElementById(idBtn);

	if (button) {
		if (shouldShow) {
			button.style.visibility = "visible"; // Rendre l'élément visible
			button.classList.remove("opacity-0"); // Enlève l'opacité 0
			button.classList.add("opacity-100"); // Ajoute l'opacité pleine

			// Pour permettre une transition douce
			setTimeout(() => {
				button.style.transition = "opacity 0.5s"; // Configurez la durée de la transition ici
			}, 0); // Appliquez la transition immédiatement après avoir rendu le bouton visible
		} else {
			button.classList.remove("opacity-100"); // Enlève l'opacité pleine
			button.classList.add("opacity-0"); // Ajoute l'opacité 0 pour le fondu
			setTimeout(() => {
				button.style.visibility = "hidden"; // Rendre l'élément invisible après l'effet de fondu
			}, 500);
		}
	} else {
		console.error(`Element with ID ${idBtn} not found.`);
	}
}

// Regarde bien si les deux click (tirage) on été fait
function checkBothBtnClicked() {
	if (animalClicked && archetypeClicked) {
		const animalTitle = document.getElementById("animalTitle").textContent;
		const animalDescription =
			document.getElementById("animalDescription").textContent;
		const archetypeTitle =
			document.getElementById("archetypeTitle").textContent;
		const archetypeDescription = document.getElementById(
			"archetypeDescription"
		).textContent;
		document.getElementById(
			"modalTitle"
		).textContent = `${animalTitle} & ${archetypeTitle}`;
		document.getElementById("modalDescription").innerHTML = `
			<div style="margin-bottom: 20px;">
				<p style="font-weight: bold; margin-bottom: 15px; font-size: 18px; text-align: center;">🎯 Votre tirage :</p>
				<div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; display: flex; justify-content: space-around; align-items: center; flex-wrap: wrap; gap: 15px;">
					<p style="margin: 0; font-size: 16px; text-align: center;">🐾 <strong>Animal :</strong><br><span style="color: #2d3748; font-size: 18px;">${animalTitle}</span></p>
					<p style="margin: 0; font-size: 16px; text-align: center;">🔮 <strong>Archétype :</strong><br><span style="color: #2d3748; font-size: 18px;">${archetypeTitle}</span></p>
				</div>
			</div>
			
			<div style="margin-bottom: 20px; padding: 15px; background: #f0f4f8; border-radius: 8px; border: 2px solid #d4af8c;">
				<p style="font-weight: bold; margin-bottom: 10px; color: #2d3748; text-align: center;">⏰ Choisissez la durée de votre synchronicité :</p>
				<div style="display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; justify-content: center;">
					<input type="number" id="durationInput" min="1" max="8760" value="7" 
						style="flex: 1; min-width: 80px; padding: 8px; border: 1px solid #cbd5e0; border-radius: 4px; text-align: center;">
					<select id="unitSelect" style="padding: 8px; border: 1px solid #cbd5e0; border-radius: 4px; background: white;">
						<option value="hours">Heures</option>
						<option value="days" selected>Jours</option>
						<option value="months">Mois</option>
					</select>
				</div>
				<p style="font-size: 12px; color: #718096; text-align: center; margin: 0;">Exemples: 24 heures, 7 jours, 1 mois</p>
			</div>
			
			<div style="line-height: 1.6; font-size: 15px;">
				<p style="font-weight: bold; margin-bottom: 12px; color: #2d3748;">📋 Instructions :</p>
				<p style="margin-bottom: 12px;">Émettez l'intention de percevoir ces deux symboles réunis dans la matière sous le délai choisi.</p>
				<p style="margin-bottom: 12px;">Prenez un moment pour réfléchir à la signification de ces symboles dans votre vie. Notez-le dans un carnet, puis ne pensez plus à cela.</p>
				<p style="margin-bottom: 12px;">Si des idées ou des inspirations émergent, n'hésitez pas à les noter ou à les mettre en pratique.</p>
				<p style="margin-bottom: 12px;">Restez ouvert aux signes et aux synchronicités qui pourraient se manifester.</p>
				<p style="font-style: italic; color: #718096; font-size: 14px; margin-top: 15px; padding: 10px; background: #edf2f7; border-radius: 6px;">
					💡 Rappelez-vous que la synchronicité peut se manifester de manière inattendue et qu'il est important d'être patient.
				</p>
			</div>
		`;

		// Ajouter les boutons de validation
		document.getElementById("modalButtons").innerHTML = `
			<button id="confirmTirage" class="py-2 px-4 rounded-lg transition-opacity duration-500 opacity-100 w-full sm:w-auto"
				style="background-color: #f1dbc3; color: #262e42">
				Confirmer le tirage
			</button>
			<button id="resetTirageButton" class="py-2 px-4 rounded-lg transition-opacity duration-500 opacity-100 w-full sm:w-auto"
				style="background-color: #262e42; color: #f1dbc3">
				Recommencer
			</button>
		`;

		// Gérer la confirmation du tirage
		document.getElementById("confirmTirage").addEventListener("click", () => {
			const duration = parseInt(document.getElementById("durationInput").value);
			const unit = document.getElementById("unitSelect").value;

			// Validation
			let maxValue = 365;
			if (unit === "hours") maxValue = 8760; // 1 an en heures
			else if (unit === "days") maxValue = 365;
			else if (unit === "months") maxValue = 12;

			if (isNaN(duration) || duration < 1 || duration > maxValue) {
				alert(
					`Veuillez entrer un nombre valide entre 1 et ${maxValue} ${
						unit === "hours" ? "heures" : unit === "days" ? "jours" : "mois"
					}.`
				);
				return;
			}

			// Sauvegarder le résultat
			saveResult(animalTitle, archetypeTitle, duration, unit);

			// Fermer la modale avec transition
			closeModal();

			// Rediriger vers les résultats
			setTimeout(() => {
				window.location.href = "results.html";
			}, 300);
		});

		// Gérer le reset dans la modale
		document
			.getElementById("resetTirageButton")
			.addEventListener("click", () => {
				animalClicked = false;
				archetypeClicked = false;
				closeModal();

				// Reset des cartes - vider le contenu
				updateContent("animalTitle", "animalDescription", "animalImg", {
					title: "",
					description: "",
					image: { url: null },
				});
				updateContent(
					"archetypeTitle",
					"archetypeDescription",
					"archetypeImg",
					{
						title: "",
						description: "",
						image: { url: null },
					}
				);

				// Reset des overlays et boutons
				document
					.getElementById("backgroundContainerAnimals")
					.classList.remove("dark-overlay");
				document
					.getElementById("backgroundContainerArchetypes")
					.classList.remove("dark-overlay");

				// Réactiver les boutons
				const animalBtn = document.getElementById("animalButton");
				const archetypeBtn = document.getElementById("archetypeButton");

				if (animalBtn) {
					animalBtn.style.visibility = "visible";
					animalBtn.classList.remove("opacity-0");
					animalBtn.classList.add("opacity-100");
				}

				if (archetypeBtn) {
					archetypeBtn.style.visibility = "visible";
					archetypeBtn.classList.remove("opacity-0");
					archetypeBtn.classList.add("opacity-100");
				}
			});

		// Attendre un peu avant d'afficher le loader pour laisser voir les cartes
		setTimeout(() => {
			// Afficher le loader
			document.getElementById("loader").classList.remove("hidden");

			setTimeout(() => {
				// Cacher le loader
				document.getElementById("loader").classList.add("hidden");

				// Afficher la modale avec transition
				modal.classList.remove("hidden");

				// Animation d'entrée
				setTimeout(() => {
					const modalContent = document.getElementById("modalContent");
					modalContent.classList.remove("scale-95", "opacity-0");
					modalContent.classList.add("scale-100", "opacity-100");
				}, 10);
			}, 5000);
		}, 3000);
	}
}

// Gestion des boutons de la modale initiale
document.addEventListener("DOMContentLoaded", function () {
	document.addEventListener("click", function (e) {
		// Bouton voir les résultats
		if (e.target.id === "resultsButton") {
			window.location.href = "results.html";
		}

		// Bouton recommencer de la modale initiale
		if (e.target.id === "resetButton") {
			animalClicked = false;
			archetypeClicked = false;
			closeModal();

			// Reset des cartes - vider le contenu
			updateContent("animalTitle", "animalDescription", "animalImg", {
				title: "",
				description: "",
				image: { url: null },
			});
			updateContent("archetypeTitle", "archetypeDescription", "archetypeImg", {
				title: "",
				description: "",
				image: { url: null },
			});

			// Reset des overlays et boutons
			document
				.getElementById("backgroundContainerAnimals")
				.classList.remove("dark-overlay");
			document
				.getElementById("backgroundContainerArchetypes")
				.classList.remove("dark-overlay");

			// Réactiver les boutons
			const animalBtn = document.getElementById("animalButton");
			const archetypeBtn = document.getElementById("archetypeButton");

			if (animalBtn) {
				animalBtn.style.visibility = "visible";
				animalBtn.classList.remove("opacity-0");
				animalBtn.classList.add("opacity-100");
			}

			if (archetypeBtn) {
				archetypeBtn.style.visibility = "visible";
				archetypeBtn.classList.remove("opacity-0");
				archetypeBtn.classList.add("opacity-100");
			}
		}
	});
});
