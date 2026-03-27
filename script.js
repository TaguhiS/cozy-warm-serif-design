let posts = [];
let currentPage = 'home';

function loadPosts() {
    const saved = localStorage.getItem('blogPosts');
    if (saved) {
        posts = JSON.parse(saved);
    } else {
        posts = [
            {
                id: Date.now(),
                title: "The beginning of a journey",
                content: "This is my first post. I've always wanted to create a space where I can share thoughts, stories, and reflections. Writing helps me understand the world better. I hope these words find someone who needs them.",
                image: "",
                date: new Date().toISOString()
            },
            {
                id: Date.now() + 1,
                title: "Finding beauty in simple moments",
                content: "Sometimes the best moments are the quiet ones. A cup of coffee in the morning, the sound of rain on the window, a good book. These small things make life rich. Take time to notice them.",
                image: "",
                date: new Date(Date.now() - 86400000).toISOString()
            }
        ];
        savePosts();
    }
    renderAll();
}

function savePosts() {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function addPost(title, content, image) {
    const post = {
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        image: image || null,
        date: new Date().toISOString()
    };
    posts.unshift(post);
    savePosts();
    renderAll();
}

function deletePost(id) {
    if (confirm('Are you sure you want to delete this post?')) {
        posts = posts.filter(post => post.id !== id);
        savePosts();
        renderAll();
        if (currentPage === 'home') {
            renderHomePage();
        }
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
    });
}

function getExcerpt(content, maxLength = 120) {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
}

function countWords() {
    return posts.reduce((total, post) => {
        return total + post.content.split(/\s+/).filter(w => w.length > 0).length;
    }, 0);
}

function renderHomePage() {
    const grid = document.getElementById('postsGrid');
    
    if (posts.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
                <p>No posts yet</p>
                <span>Write your first story</span>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = posts.map(post => `
        <div class="post-card" onclick="openPost(${post.id})">
            ${post.image ? `<img class="post-card-image" src="${post.image}" alt="${escapeHtml(post.title)}">` : 
                `<div class="post-card-image" style="background: linear-gradient(135deg, #f5e6d3, #e8d4bc); display: flex; align-items: center; justify-content: center;">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#c9ad8a" stroke-width="1.5">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                        <line x1="8" y1="10" x2="16" y2="10"/>
                        <line x1="8" y1="14" x2="12" y2="14"/>
                    </svg>
                </div>`}
            <div class="post-card-content">
                <span class="post-card-date">${formatDate(post.date)}</span>
                <h3 class="post-card-title">${escapeHtml(post.title)}</h3>
                <p class="post-card-excerpt">${escapeHtml(getExcerpt(post.content))}</p>
            </div>
        </div>
    `).join('');
}

function openPost(id) {
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    const modal = document.getElementById('postModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <h2 class="modal-post-title">${escapeHtml(post.title)}</h2>
        <span class="modal-post-date">${formatDate(post.date)}</span>
        ${post.image ? `<img class="modal-post-image" src="${post.image}" alt="${escapeHtml(post.title)}">` : ''}
        <div class="modal-post-content">${escapeHtml(post.content).replace(/\n/g, '<br>')}</div>
        <div style="margin-top: 2rem; text-align: right;">
            <button onclick="deletePost(${post.id}); closeModal();" style="background: none; border: 1px solid #e8d9cc; padding: 0.5rem 1rem; border-radius: 2rem; cursor: pointer; color: #8b694c;">Delete Post</button>
        </div>
    `;
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('postModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function renderAboutPage() {
    document.getElementById('postCount').textContent = posts.length;
    document.getElementById('wordCount').textContent = countWords();
}

function renderAll() {
    if (currentPage === 'home') {
        renderHomePage();
    } else if (currentPage === 'about') {
        renderAboutPage();
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function switchPage(page) {
    currentPage = page;
    
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`${page}Page`).classList.add('active');
    
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.dataset.page === page) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    if (page === 'home') {
        renderHomePage();
    } else if (page === 'about') {
        renderAboutPage();
    }
}

document.getElementById('newPostForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const image = document.getElementById('postImage').value;
    
    if (!title || !content) {
        alert('Please fill in title and content');
        return;
    }
    
    addPost(title, content, image);
    
    document.getElementById('newPostForm').reset();
    switchPage('home');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        switchPage(link.dataset.page);
    });
});

window.onclick = function(event) {
    const modal = document.getElementById('postModal');
    if (event.target === modal) {
        closeModal();
    }
};

loadPosts();