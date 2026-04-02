// Gestion des résultats des synchronicités
let allResults = [];
let currentFilter = "all";
let currentEditingId = null;

// Charger les résultats depuis le localStorage
function loadResults() {
	const saved = localStorage.getItem("synchronicityResults");
	if (saved) {
		allResults = JSON.parse(saved);
	}
	updateDisplay();
}

// Sauvegarder les résultats dans le localStorage
function saveResults() {
	localStorage.setItem("synchronicityResults", JSON.stringify(allResults));
}

// Ajouter un nouveau résultat
function addResult(animal, archetype, duration = 7) {
	const result = {
		id: Date.now(),
		animal: animal,
		archetype: archetype,
		startDate: new Date().toISOString(),
		duration: duration, // en jours
		status: "active",
		notes: "",
	};

	allResults.unshift(result); // Ajouter au début
	saveResults();
	updateDisplay();
}

// Calculer le statut d'un résultat
function getResultStatus(result) {
	const startDate = new Date(result.startDate);
	let endDate;

	// Calculer la date de fin selon l'unité
	if (result.unit === "hours") {
		endDate = new Date(startDate.getTime() + result.duration * 60 * 60 * 1000);
	} else if (result.unit === "days") {
		endDate = new Date(
			startDate.getTime() + result.duration * 24 * 60 * 60 * 1000
		);
	} else if (result.unit === "months") {
		endDate = new Date(startDate);
		endDate.setMonth(endDate.getMonth() + result.duration);
	} else {
		// Fallback pour les anciens résultats
		endDate = new Date(
			startDate.getTime() + result.duration * 24 * 60 * 60 * 1000
		);
	}

	const now = new Date();
	if (now >= endDate) {
		return "completed";
	}
	return "active";
}

// Calculer le temps restant
function getTimeRemaining(result) {
	const startDate = new Date(result.startDate);
	let endDate;

	// Calculer la date de fin selon l'unité
	if (result.unit === "hours") {
		endDate = new Date(startDate.getTime() + result.duration * 60 * 60 * 1000);
	} else if (result.unit === "days") {
		endDate = new Date(
			startDate.getTime() + result.duration * 24 * 60 * 60 * 1000
		);
	} else if (result.unit === "months") {
		endDate = new Date(startDate);
		endDate.setMonth(endDate.getMonth() + result.duration);
	} else {
		// Fallback pour les anciens résultats
		endDate = new Date(
			startDate.getTime() + result.duration * 24 * 60 * 60 * 1000
		);
	}

	const now = new Date();
	const diffTime = endDate - now;

	if (result.unit === "hours") {
		const diffHours = Math.round(diffTime / (1000 * 60 * 60));
		return { value: Math.max(0, diffHours), unit: "heure" };
	} else if (result.unit === "days") {
		const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
		return { value: Math.max(0, diffDays), unit: "jour" };
	} else if (result.unit === "months") {
		// Calcul plus précis pour les mois
		const startDate = new Date(result.startDate);
		const now = new Date();
		const endDate = new Date(startDate);
		endDate.setMonth(endDate.getMonth() + result.duration);

		let diffMonths = 0;
		let tempDate = new Date(now);
		while (tempDate < endDate) {
			tempDate.setMonth(tempDate.getMonth() + 1);
			diffMonths++;
		}
		return { value: Math.max(0, diffMonths), unit: "mois" };
	} else {
		// Fallback
		const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
		return { value: Math.max(0, diffDays), unit: "jour" };
	}
}

// Mettre à jour l'affichage
function updateDisplay() {
	// Mettre à jour les statuts
	allResults.forEach((result) => {
		result.status = getResultStatus(result);
	});

	// Filtrer les résultats
	let filteredResults = allResults;
	if (currentFilter === "active") {
		filteredResults = allResults.filter((r) => r.status === "active");
	} else if (currentFilter === "completed") {
		filteredResults = allResults.filter((r) => r.status === "completed");
	}

	// Mettre à jour les statistiques
	document.getElementById("totalCount").textContent = allResults.length;
	document.getElementById("activeCount").textContent = allResults.filter(
		(r) => r.status === "active"
	).length;
	document.getElementById("completedCount").textContent = allResults.filter(
		(r) => r.status === "completed"
	).length;

	// Afficher la liste
	const resultsList = document.getElementById("resultsList");
	const noResults = document.getElementById("noResults");

	if (filteredResults.length === 0) {
		resultsList.innerHTML = "";
		noResults.classList.remove("hidden");
	} else {
		noResults.classList.add("hidden");
		resultsList.innerHTML = filteredResults
			.map((result) => createResultCard(result))
			.join("");
	}

	// Mettre à jour les boutons de filtre
	updateFilterButtons();
}

// Créer une carte de résultat
function createResultCard(result) {
	const timeRemaining = getTimeRemaining(result);
	const statusClass =
		result.status === "active" ? "status-active" : "status-completed";
	const statusText = result.status === "active" ? "En cours" : "Terminée";
	const statusIcon = result.status === "active" ? "⏳" : "✅";

	// Déterminer l'unité d'affichage
	const unitDisplay =
		result.unit === "hours"
			? "heures"
			: result.unit === "days"
			? "jours"
			: result.unit === "months"
			? "mois"
			: "jours";

	return `
		<div class="p-6 rounded-lg ${statusClass} card-shadow">
			<div class="flex justify-between items-start mb-6">
				<div class="flex-1">
					<div class="flex items-center gap-6 mb-4">
						<div class="flex items-center gap-2">
							<span class="text-3xl">🐾</span>
							<span class="text-2xl font-bold">${result.animal}</span>
						</div>
						<div class="flex items-center gap-2">
							<span class="text-3xl">🔮</span>
							<span class="text-2xl font-bold">${result.archetype}</span>
						</div>
					</div>
					<p class="text-base text-gray-600 font-medium">
						📅 Tiré le ${new Date(result.startDate).toLocaleDateString("fr-FR")}
					</p>
					${
						result.notes
							? `
						<div class="mt-3 p-3 bg-gray-100 rounded-lg">
							<p class="text-sm font-medium text-gray-700 mb-1">📝 Notes :</p>
							<p class="text-sm text-gray-600">${result.notes}</p>
						</div>
					`
							: ""
					}
				</div>
				<div class="text-right">
					<div class="flex items-center gap-3 mb-2">
						<span class="text-2xl">${statusIcon}</span>
						<span class="text-lg font-bold">${statusText}</span>
					</div>
					${
						result.status === "active"
							? `<p class="text-base font-semibold text-orange-600">⏰ ${
									timeRemaining.value
							  } ${timeRemaining.unit}${
									timeRemaining.value > 1 ? "s" : ""
							  } restant${timeRemaining.value > 1 ? "s" : ""} (sur ${
									result.duration
							  } ${unitDisplay})</p>`
							: `<p class="text-base font-semibold text-gray-600">✅ Terminé (durée: ${result.duration} ${unitDisplay})</p>`
					}
				</div>
			</div>
			
			<div class="flex gap-3 pt-4 border-t border-gray-300">
				${
					result.status === "active"
						? `<button onclick="markAsCompleted(${result.id})" class="px-4 py-2 text-sm rounded-lg font-medium transition-colors" style="background-color: #10b981; color: white;">
							✅ Terminer
						</button>`
						: ""
				}
				<button onclick="editNotes(${
					result.id
				})" class="px-4 py-2 text-sm rounded-lg font-medium transition-colors" style="background-color: #262e42; color: #f1dbc3;">
					📝 Notes
				</button>
				<button onclick="deleteResult(${
					result.id
				})" class="px-4 py-2 text-sm rounded-lg font-medium transition-colors bg-red-500 hover:bg-red-600 text-white">
					🗑️ Supprimer
				</button>
			</div>
		</div>
	`;
}

// Mettre à jour les boutons de filtre
function updateFilterButtons() {
	const buttons = ["filterAll", "filterActive", "filterCompleted"];
	buttons.forEach((buttonId) => {
		const button = document.getElementById(buttonId);
		if (
			buttonId ===
			`filter${currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}`
		) {
			button.classList.add("ring-2", "ring-white");
		} else {
			button.classList.remove("ring-2", "ring-white");
		}
	});
}

// Éditer les notes
function editNotes(resultId) {
	const result = allResults.find((r) => r.id === resultId);
	if (result) {
		currentEditingId = resultId;
		document.getElementById("notesInput").value = result.notes || "";
		document.getElementById("notesModal").classList.remove("hidden");
	}
}

// Marquer comme terminé
function markAsCompleted(resultId) {
	const result = allResults.find((r) => r.id === resultId);
	if (result) {
		result.status = "completed";
		saveResults();
		updateDisplay();
	}
}

// Supprimer un résultat
function deleteResult(resultId) {
	currentEditingId = resultId;
	document.getElementById("deleteModal").classList.remove("hidden");
}

// Gestion des filtres
document.getElementById("filterAll").addEventListener("click", () => {
	currentFilter = "all";
	updateDisplay();
});

document.getElementById("filterActive").addEventListener("click", () => {
	currentFilter = "active";
	updateDisplay();
});

document.getElementById("filterCompleted").addEventListener("click", () => {
	currentFilter = "completed";
	updateDisplay();
});

// Gestionnaires des modales

document.getElementById("saveNotes").addEventListener("click", () => {
	const result = allResults.find((r) => r.id === currentEditingId);
	if (result) {
		result.notes = document.getElementById("notesInput").value;
		saveResults();
		updateDisplay();
	}
	document.getElementById("notesModal").classList.add("hidden");
});

document.getElementById("cancelNotes").addEventListener("click", () => {
	document.getElementById("notesModal").classList.add("hidden");
});

document.getElementById("confirmDelete").addEventListener("click", () => {
	allResults = allResults.filter((r) => r.id !== currentEditingId);
	saveResults();
	updateDisplay();
	document.getElementById("deleteModal").classList.add("hidden");
});

document.getElementById("cancelDelete").addEventListener("click", () => {
	document.getElementById("deleteModal").classList.add("hidden");
});

// Initialisation
document.addEventListener("DOMContentLoaded", () => {
	loadResults();

	// Mettre à jour l'affichage toutes les minutes
	setInterval(updateDisplay, 60000);
});
