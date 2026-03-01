/**
 * twiter_Jose - El Alma (Lógica con Supabase)
 * Refactorizado para mayor robustez y depuración.
 */

let sb;
let DEVICE_ID;

// 1. Inicialización Segura
async function initApp() {
    try {
        console.log("🛠️ Iniciando aplicación...");

        // Verificar si la librería Supabase cargó
        if (typeof supabase === 'undefined') {
            throw new Error("La librería Supabase no se cargó correctamente desde el CDN. Revisa tu conexión a internet.");
        }

        // Verificar si config.js cargó
        if (!window.CONFIG || !window.CONFIG.url || window.CONFIG.url === "TU_SUPABASE_URL_AQUI") {
            throw new Error("Faltan las credenciales en config.js o no son válidas.");
        }

        // Crear cliente
        sb = supabase.createClient(window.CONFIG.url, window.CONFIG.key);
        console.log("✅ Conectado a Supabase.");

        // Identificarse
        DEVICE_ID = getDeviceId();
        console.log("👤 Identidad:", DEVICE_ID);

        // Arrancar router
        router();

    } catch (err) {
        console.error("❌ Error Fatal:", err.message);
        document.getElementById('view-container').innerHTML = `
            <div style="padding: 2rem; border: 1px solid var(--danger); border-radius: 12px; background: rgba(244, 33, 46, 0.1);">
                <h2 style="color: var(--danger);">Error de Inicio</h2>
                <p style="margin-top: 1rem;">${err.message}</p>
                <p style="margin-top: 1rem; font-size: 0.8rem; color: var(--text-secondary);">
                    Sugerencia: Abre la consola (F12) para más detalles.
                </p>
            </div>
        `;
    }
}

function getDeviceId() {
    let id = localStorage.getItem('twiter_jose_device_id');
    if (!id) {
        id = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('twiter_jose_device_id', id);
    }
    return id;
}

// 2. Enrutador SPA
function router() {
    const hash = window.location.hash || '#';
    const container = document.getElementById('view-container');

    container.innerHTML = '<div class="loader">Sincronizando con la nube...</div>';

    if (hash === '#new') {
        showNewPostView();
    } else {
        showFeedView();
    }
}

// 3. Vistas
async function showFeedView() {
    const container = document.getElementById('view-container');
    container.innerHTML = `<div id="feed-content"></div>`;
    updateActiveNavItem('#');

    const feedContent = document.getElementById('feed-content');

    try {
        // Consulta simplificada para evitar errores de sintaxis en versiones específicas
        const { data: posts, error } = await sb
            .from('posts')
            .select('*, likes(device_id)')
            .order('created_at', { ascending: false });

        if (error) throw error;

        if (!posts || posts.length === 0) {
            feedContent.innerHTML = `
                <div style="text-align:center; padding: 4rem; color: var(--text-secondary);">
                    <p>La galaxia está vacía. 🌌</p>
                    <p>Sé el primero en decir algo.</p>
                </div>`;
            return;
        }

        feedContent.innerHTML = posts.map(post => {
            const likesCount = post.likes ? post.likes.length : 0;
            const isLiked = post.likes ? post.likes.some(l => l.device_id === DEVICE_ID) : false;
            const isAuthor = post.author_id === DEVICE_ID;
            const timeAgo = formatTime(post.created_at);

            return `
                <div class="post-card" id="post-${post.id}">
                    <div class="post-header">
                        <span class="author-id">${post.author_id === DEVICE_ID ? 'Tú (Autor)' : '@' + post.author_id.slice(0, 8)}</span>
                        <span class="post-time">${timeAgo}</span>
                    </div>
                    <p class="post-content">${escapeHTML(post.content)}</p>
                    <div class="post-actions">
                        <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="handleLike('${post.id}', ${isLiked})">
                            ${isLiked ? '❤️' : '🤍'} <span>${likesCount}</span>
                        </button>
                        ${isAuthor ? `<button class="action-btn delete" onclick="handleDelete('${post.id}')">🗑️</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');

    } catch (err) {
        console.error("Error al cargar posts:", err);
        feedContent.innerHTML = `
            <div style="padding: 1rem; border: 1px solid var(--glass-border); border-radius: 12px; text-align: center;">
                <p style="color:var(--danger);">Error al conectar con la base de datos.</p>
                <p style="font-size: 0.8rem; margin-top: 0.5rem; color: var(--text-secondary);">${err.message}</p>
                <p style="font-size: 0.7rem; margin-top: 1rem;">¿Has creado las tablas en Supabase con el código SQL?</p>
            </div>
        `;
    }
}

function showNewPostView() {
    const container = document.getElementById('view-container');
    container.innerHTML = `
        <div class="post-form-card">
            <textarea id="post-content" placeholder="¿Qué está pasando?" maxlength="280"></textarea>
            <div class="form-footer">
                <span id="char-count">0 / 280</span>
                <button id="btn-publish" class="btn-primary" disabled onclick="handlePublish()">Publicar</button>
            </div>
        </div>
    `;

    const textarea = document.getElementById('post-content');
    const count = document.getElementById('char-count');
    const btn = document.getElementById('btn-publish');

    textarea.focus();
    textarea.addEventListener('input', (e) => {
        const len = e.target.value.trim().length;
        count.textContent = `${len} / 280`;
        btn.disabled = len === 0;
        count.style.color = len > 260 ? 'var(--danger)' : 'var(--text-secondary)';
    });

    updateActiveNavItem('#new');
}

// 4. Acciones
async function handlePublish() {
    const textarea = document.getElementById('post-content');
    const content = textarea.value.trim();
    const btn = document.getElementById('btn-publish');

    if (!content) return;

    btn.disabled = true;
    const originalText = btn.innerText;
    btn.innerText = 'Enviando...';

    try {
        const { error } = await sb.from('posts').insert([
            { content, author_id: DEVICE_ID }
        ]);

        if (error) throw error;
        window.location.hash = '#';
    } catch (err) {
        alert("Error al publicar: " + err.message);
        btn.disabled = false;
        btn.innerText = originalText;
    }
}

async function handleLike(postId, alreadyLiked) {
    try {
        if (alreadyLiked) {
            await sb.from('likes').delete().match({ post_id: postId, device_id: DEVICE_ID });
        } else {
            await sb.from('likes').insert([{ post_id: postId, device_id: DEVICE_ID }]);
        }
        showFeedView();
    } catch (err) {
        console.error("Error al gestionar like:", err);
    }
}

async function handleDelete(postId) {
    if (confirm("¿Seguro que quieres eliminar este post?")) {
        try {
            const { error } = await sb.from('posts').delete().eq('id', postId);
            if (error) throw error;
            showFeedView();
        } catch (err) {
            alert("Vaya, no se pudo borrar: " + err.message);
        }
    }
}

// 5. Helpers
function updateActiveNavItem(hash) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === hash) item.classList.add('active');
    });
}

function escapeHTML(str) {
    return str.replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[m]);
}

function formatTime(dateStr) {
    const now = new Date();
    const then = new Date(dateStr);
    const diff = Math.floor((now - then) / 1000);

    if (diff < 60) return 'ahora';
    if (diff < 60 * 60) return `hace ${Math.floor(diff / 60)}m`;
    if (diff < 60 * 60 * 24) return `hace ${Math.floor(diff / 3600)}h`;
    return then.toLocaleDateString();
}

// Inicialización
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', initApp);
