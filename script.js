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
    // 2. INTEGRACIÓN Y FILTRADO DE GITHUB API
    // ==========================================
    const GITHUB_USERNAME = "Albert-ca"; 
    const reposContainer = document.getElementById("github-repos");

    /**
     * TU LISTA BLANCA DE REPOSITORIOS (WHITELIST)
     * Modifica los strings de este arreglo con los nombres EXACTOS de tus 
     * carpetas en GitHub que deseas que aparezcan en tu portafolio.
     */
    const ALLOWED_REPOS = [
        "Credit_Scoring_SocialData", 
        "BCP_Next_Best_Action",
        "Data_Quality_Pipeline"
    ];

    async function fetchGitHubRepos() {
        if (!reposContainer) return;

        try {
            const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
            
            if (!response.ok) {
                throw new Error("Error al consultar la API de GitHub.");
            }

            const repos = await response.json();
            reposContainer.innerHTML = ""; // Remover el loader de carga

            // Filtro de seguridad: Debe ser repositorio propio (!repo.fork) y estar en la whitelist
            const verifiedRepos = repos.filter(repo => {
                const isOriginal = !repo.fork;
                const isApproved = ALLOWED_REPOS.includes(repo.name);
                return isOriginal && isApproved;
            });

            if (verifiedRepos.length === 0) {
                reposContainer.innerHTML = "<p class='loading-text'>Configurando la sincronización de repositorios analíticos específicos...</p>";
                return;
            }

            // Renderizado dinámico con la estructura UI de la referencia
            verifiedRepos.forEach(repo => {
                const description = repo.description ? repo.description : "Desarrollo de scripts analíticos, flujos automatizados y optimización estadística disponible en el código fuente.";
                
                const repoCard = document.createElement("div");
                repoCard.classList.add("project-showcase-card");

                repoCard.innerHTML = `
                    <div class="project-content">
                        <span class="project-badge"><i class='bx bx-code-block'></i> Repositorio Verificado</span>
                        <h3 class="project-title">${repo.name.replace(/_/g, ' ').replace(/-/g, ' ')}</h3>
                        <p class="project-description">${description}</p>
                        <div class="project-card-pills" style="margin-bottom: 1.25rem;">
                            <span>${repo.language || "Data Science"}</span>
                            <span><i class='bx bx-star'></i> ${repo.stargazers_count} Stars</span>
                        </div>
                        <a href="${repo.html_url}" target="_blank" class="contact-link" style="color: var(--accent); font-weight: 600; display: inline-flex; align-items: center; gap: 0.25rem; text-decoration: none;">
                            Inspeccionar Código Base <i class='bx bx-right-arrow-alt' style='font-size: 1.1rem;'></i>
                        </a>
                    </div>
                `;
                reposContainer.appendChild(repoCard);
            });

        } catch (error) {
            console.error("GitHub API Error:", error);
            reposContainer.innerHTML = "<p class='loading-text' style='color: #f87171;'>No se pudieron sincronizar los repositorios dinámicos de GitHub.</p>";
        }
    }

    fetchGitHubRepos();
});