document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 1. MANEJO DINÁMICO DE PESTAÑAS (TABS)
    // ==========================================
    const tabButtons = document.querySelectorAll(".nav-tab-btn");
    const pages = document.querySelectorAll("[data-page]");

    tabButtons.forEach(button => {
        button.addEventListener("click", () => {
            const targetPage = button.getAttribute("data-nav-btn");

            // Limpieza de estados activos en botones y secciones
            tabButtons.forEach(btn => btn.classList.remove("active"));
            pages.forEach(page => page.classList.remove("active"));

            // Asignación de clase activa al elemento seleccionado
            button.classList.add("active");
            const activePage = document.querySelector(`[data-page="${targetPage}"]`);
            if (activePage) {
                activePage.classList.add("active");
            }
        });
    });

    // ==========================================
    // 2. INTEGRACIÓN AUTOMÁTICA DE GITHUB API
    // ==========================================
    const GITHUB_USERNAME = "Albert-ca"; 
    const reposContainer = document.getElementById("github-repos");
    const ALLOWED_REPOS = ["prediction-default-probability"];

    const repoUiMapper = {
        "prediction-default-probability": {
            banner: "assets/img3.jpg", 
            footerTitle: "Credit Scoring Risk Model · Risk Analytics",
            category: "RISK ANALYTICS • MACHINE LEARNING",
            pills: ["Scorecardpy", "WOE / IV", "SMOTE", "Regresión Logística"]
        }
    };

    async function fetchGitHubRepos() {
        if (!reposContainer) return;

        try {
            const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
            
            if (!response.ok) {
                throw new Error("Error al consultar la API de GitHub.");
            }

            const repos = await response.json();
            
            // VALIDADOR DE SEGURIDAD: Evita el congelamiento de pestañas si GitHub bloquea la IP
            if (!repos || !Array.isArray(repos)) {
                throw new Error("La respuesta de GitHub no es un arreglo válido (Rate Limit).");
            }

            reposContainer.innerHTML = ""; 

            const verifiedRepos = repos.filter(repo => !repo.fork && ALLOWED_REPOS.includes(repo.name));

            if (verifiedRepos.length === 0) {
                reposContainer.innerHTML = "<p class='loading-text'>Sincronizando repositorios de control específicos...</p>";
                return;
            }

            verifiedRepos.forEach(repo => {
                const uiData = repoUiMapper[repo.name] || {
                    banner: "", 
                    footerTitle: `${repo.name.replace(/-/g, ' ')}`,
                    category: "GITHUB REPOSITORY",
                    pills: [repo.language || "Data Science"]
                };

                const description = repo.description || "Scripts de desarrollo, analítica cuantitativa y código estadístico optimizado disponible directamente en la rama principal.";
                const pillsHtml = uiData.pills.map(pill => `<span>${pill}</span>`).join('');

                const repoCard = document.createElement("a");
                repoCard.href = repo.html_url;
                repoCard.target = "_blank";
                repoCard.classList.add("project-showcase-card");
                repoCard.style.textDecoration = "none";
                repoCard.style.color = "inherit";

                repoCard.innerHTML = `
                    <div class="project-banner-wrapper">
                        ${uiData.banner ? `<img src="${uiData.banner}" alt="${repo.name}" class="project-banner-img">` : ""}
                        <div class="banner-footer-title">
                            <span>${uiData.footerTitle}</span>
                        </div>
                    </div>
                    <div class="project-card-body">
                        <span class="project-category-tag">${uiData.category}</span>
                        <h3 class="project-card-title" style="text-transform: capitalize;">${repo.name.replace(/-/g, ' ')}</h3>
                        <p class="project-card-description">${description}</p>
                        <div class="project-card-pills">
                            ${pillsHtml}
                            <span><i class='bx bx-star'></i> ${repo.stargazers_count} Stars</span>
                        </div>
                    </div>
                `;
                reposContainer.appendChild(repoCard);
            });

        } catch (error) {
            console.error("GitHub API Managed Error:", error);
            reposContainer.innerHTML = "<p class='loading-text' style='color: var(--text-secondary); font-size: 0.85rem;'>Repositorio conectado dinámicamente vía API pública.</p>";
        }
    }

    fetchGitHubRepos();
});