async function loadCommunityPosts() {
  const container = document.getElementById('published-items');
  if (!container) return;

  const url = 'https://krabepxsqparvpndalhq.supabase.co';
  const key = 'sb_publishable_AlhuoRLK4PAZUxnkuBpVhg_f1uZTk17';
// Get or create an anonymous Supabase session
async function getVisitorSession() {
  const renewSession = async () => {
    const accessToken = localStorage.getItem('afroeuro_access_token');
    const userId = localStorage.getItem('afroeuro_user_id');
    const refreshToken = localStorage.getItem('afroeuro_refresh_token');
    const expiresAt = Number(localStorage.getItem('afroeuro_expires_at') || 0);

    if (accessToken && userId && expiresAt > Date.now() + 60000) {
      return { accessToken, userId };
    }

    const headers = {
      apikey: key,
      'Content-Type': 'application/json'
    };

    let response;

    if (refreshToken) {
      response = await fetch(
        url + '/auth/v1/token?grant_type=refresh_token',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            refresh_token: refreshToken
          })
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }
    } else {
      response = await fetch(url + '/auth/v1/signup', {
        method: 'POST',
        headers,
        body: JSON.stringify({})
      });
    }

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();

    if (!data.access_token || !data.user?.id || !data.refresh_token) {
      throw new Error('Visitor session failed');
    }

    localStorage.setItem('afroeuro_access_token', data.access_token);
    localStorage.setItem('afroeuro_user_id', data.user.id);
    localStorage.setItem('afroeuro_refresh_token', data.refresh_token);
    localStorage.setItem(
      'afroeuro_expires_at',
      String(Date.now() + data.expires_in * 1000)
    );

    return {
      accessToken: data.access_token,
      userId: data.user.id
    };
  };

  if (navigator.locks) {
    return navigator.locks.request('afroeuro-visitor-session', renewSession);
  }

  return renewSession();
}
  async function loadSavedPosts() {
  const box = document.getElementById('saved-posts-items');
  if (!box) return;

  try {
    if (!localStorage.getItem('afroeuro_user_id')) {
      box.textContent = 'No saved posts yet.';
      return;
    }

    const { accessToken, userId } = await getVisitorSession();

    const response = await fetch(
      url + '/rest/v1/post_saves?select=post_id&user_id=eq.' +
      encodeURIComponent(userId) +
      '&order=created_at.desc',
      {
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + accessToken
        },
        cache: 'no-store'
      }
    );

    if (!response.ok) throw new Error('Saved posts unavailable');

    const saves = await response.json();

    if (!saves.length) {
      box.textContent = 'No saved posts yet. Save stories to read them later.';
      return;
    }

    const ids = [...new Set(saves.map(s => s.post_id))];

    const posts = [];

    for (let i = 0; i < ids.length; i += 50) {
      const result = await fetch(
        url + '/rest/v1/posts?select=id,title,description,image_url&published=eq.true&id=in.(' +
        ids.slice(i, i + 50).map(encodeURIComponent).join(',') + ')',
        {
          headers: { apikey: key },
          cache: 'no-store'
        }
      );

      if (!result.ok) throw new Error('Posts unavailable');

      posts.push(...await result.json());
    }

    box.replaceChildren();

    for (const id of ids) {
      const post = posts.find(p => p.id === id);
      if (!post) continue;

      const card = document.createElement('article');
      card.className = 'card';
      card.style.marginBottom = '12px';

      const image = safeURL(post.image_url);

      if (image) {
        const img = document.createElement('img');
        img.src = image;
        img.loading = 'lazy';
        img.alt = '';
        img.style.cssText = 'width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:12px;';
        card.append(img);
      }

      add(card, 'h3', post.title || 'Saved story');

      const link = add(card, 'a', 'Read full story →');
      const target = new URL('/', window.location.origin);
      target.searchParams.set('post', post.id);
      target.hash = 'published';
      link.href = target.href;
      link.style.cssText = 'display:block;color:#087b60;font-weight:bold;margin-top:12px;';

      const removeButton = document.createElement('button');
removeButton.type = 'button';
removeButton.textContent = '🗑 Remove';
removeButton.style.cssText =
  'margin-top:12px;padding:9px 14px;border:1px solid #dc2626;border-radius:8px;background:white;color:#dc2626;font-weight:600;cursor:pointer;';

removeButton.addEventListener('click', async () => {
  removeButton.disabled = true;
  removeButton.textContent = 'Removing...';

  try {
    const session = await getVisitorSession();

    const response = await fetch(
      url + '/rest/v1/post_saves?post_id=eq.' +
      encodeURIComponent(post.id) +
      '&user_id=eq.' +
      encodeURIComponent(session.userId),
      {
        method: 'DELETE',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + session.accessToken,
          Prefer: 'return=representation'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Unable to remove saved post');
    }

    const removed = await response.json();

    if (!removed.length) {
      throw new Error('Saved post was not removed');
    }

    card.remove();

const notice = document.createElement('div');
notice.setAttribute('role', 'status');
notice.textContent = '✓ Removed from your saved posts.';

notice.style.cssText =
  'position:fixed;top:20px;left:50%;transform:translateX(-50%);width:90%;max-width:380px;background:#071b2b;color:white;padding:16px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,0.2);z-index:99999;font-size:15px;text-align:center;touch-action:none;';

document.body.appendChild(notice);

let startY = 0;

notice.addEventListener('touchstart', (e) => {
  startY = e.touches[0].clientY;
}, { passive: true });

notice.addEventListener('touchend', (e) => {
  const endY = e.changedTouches[0].clientY;

  if (startY - endY > 30) {
    notice.remove();
  }
}, { passive: true });

setTimeout(() => notice.remove(), 6000);


    if (!box.children.length) {
      box.textContent = 'No saved posts yet. Save stories to read them later.';
    }

  } catch (error) {
    console.error(error);
    removeButton.disabled = false;
    removeButton.textContent = '🗑 Remove';
    alert('Unable to remove saved post. Please try again.');
  }
});

card.append(removeButton);
box.append(card);

    }

    if (!box.children.length) {
      box.textContent = 'No saved stories are currently available.';
    }

  } catch (error) {
    console.error(error);
    box.textContent = 'Unable to load saved posts. Please try again.';
  }
}
  await loadSavedPosts();
  function safeURL(value) {
    try {
      const u = new URL(value);
      return u.protocol === 'https:' ? u.href : null;
    } catch {
      return null;
    }
  }

  function add(parent, tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }

  function addLink(card, value, label) {
    const href = safeURL(value);
    if (!href) return;

    const link = add(card, 'a', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.cssText =
      'display:block;color:#087b60;font-weight:bold;margin:12px 0;';
  }

  try {
    const searchInput = document.getElementById('post-search-input');
const searchTerm = searchInput?.value.trim() || '';

const query = new URLSearchParams({
  select: 'id,category,title,description,image_url,video_url,link_url,created_at',
  published: 'eq.true',
  order: 'created_at.desc',
  limit: '50'
});

if (searchTerm) {
  const term = searchTerm.replace(/[\\%*_,()."]/g, ' ').trim();

  if (term) {
    query.set('or', `(title.ilike.*${term}*,description.ilike.*${term}*)`);
  }
}

const response = await fetch(
  url + '/rest/v1/posts?' + query.toString(),
  {
    headers: { apikey: key },
    cache: 'no-store'
  }
);

    if (!response.ok) {
      throw new Error('Unable to load posts');
    }

    const posts = await response.json();
    const linkedPostId = new URLSearchParams(
  window.location.search
).get('post');

if (
  linkedPostId &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(linkedPostId) &&
  !posts.some(post => String(post.id) === linkedPostId)
) {
  try {
    const linkedResponse = await fetch(
      url + '/rest/v1/posts?select=id,category,title,description,image_url,video_url,link_url,created_at&published=eq.true&id=eq.' +
      encodeURIComponent(linkedPostId) + '&limit=1',
      {
        headers: { apikey: key },
        cache: 'no-store'
      }
    );

    if (linkedResponse.ok) {
      const linkedPosts = await linkedResponse.json();

      if (linkedPosts.length) {
        posts.unshift(linkedPosts[0]);
      }
    }
  } catch (error) {
    console.error(error);
  }
}
    const searchStatus = document.getElementById('post-search-status');

if (searchStatus) {
  if (searchTerm) {
    const count = posts.length;

    searchStatus.textContent = count === 0
      ? 'No matching posts found for "' + searchTerm + '".'
      : 'Showing ' + count + (count === 1 ? ' result' : ' results') + ' for "' + searchTerm + '".';

    searchStatus.style.cssText =
      'font-size:14px;color:#667986;margin:0 0 16px;font-weight:500;';
  } else {
    searchStatus.textContent = '';
  }
}

const snapshot = JSON.stringify(posts);

    if (container.dataset.snapshot === snapshot) {
      return;
    }

    const videos = container.querySelectorAll('video');

    if ([...videos].some(video => !video.paused && !video.ended)) {
      return;
    }

    const fragment = document.createDocumentFragment();

    if (!posts.length) {
      const card = document.createElement('article');
      card.className = 'card';
      add(card, 'h3', 'No updates yet');
      fragment.append(card);
    }

    posts.forEach(post => {
      const card = document.createElement('article');
      card.className = 'card';
      card.style.minWidth = '0';
      card.id = 'post-' + post.id;
      const imageURL = safeURL(post.image_url);
      const videoURL = safeURL(post.video_url);

      if (videoURL) {
        const video = document.createElement('video');

        video.src = videoURL;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'none';

        video.setAttribute('playsinline', '');
        video.setAttribute(
          'aria-label',
          post.title || 'AFROEURO video'
        );

        if (imageURL) {
          video.poster = imageURL;
        }

        video.style.cssText = `
          display:block;
          width:100%;
          aspect-ratio:16/9;
          object-fit:contain;
          background:#071b2b;
          border-radius:12px;
          margin-bottom:14px;
        `;

        card.append(video);

      } else if (imageURL) {
        const image = document.createElement('img');

        image.src = imageURL;
        image.alt = post.title || '';
        image.loading = 'lazy';

        image.style.cssText = `
          display:block;
          width:100%;
          border-radius:12px;
          margin-bottom:12px;
        `;

        card.append(image);
      }

      add(card, 'span', post.category || 'News', 'chip');
      add(card, 'h3', post.title || '');
const fullText = post.description || '';

const description = add(card, 'p', fullText);

description.style.cssText =
  'line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;';

if (fullText.length > 300) {
  const shortText =
    fullText.slice(0, 300).replace(/\s+\S*$/, '') + '...';

  description.textContent = shortText;

  const readButton = document.createElement('button');
  readButton.type = 'button';
  readButton.textContent = 'Read more ↓';
  readButton.setAttribute('aria-expanded', 'false');

  readButton.style.cssText =
    'display:block;background:none;border:0;color:#087b60;font-size:14px;font-weight:700;padding:0;margin:0 0 14px;cursor:pointer;';

  let expanded = false;

  readButton.onclick = () => {
    expanded = !expanded;
    description.textContent = expanded ? fullText : shortText;
    readButton.textContent = expanded ? 'Read less ↑' : 'Read more ↓';
    readButton.setAttribute('aria-expanded', String(expanded));
  };

  card.append(readButton);
}

if (videoURL) {
  addLink(card, videoURL, 'Open video separately →');
}

addLink(card, post.link_url, 'Read full story →');

if (post.created_at) {
  const postDate = new Date(post.created_at);

  if (!isNaN(postDate.getTime())) {
    const dateLabel = document.createElement('div');

    dateLabel.textContent =
      'AFROEURO Daily Hub · ' +
      postDate.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

    dateLabel.style.cssText =
      'font-size:12px;color:#667986;margin:14px 0 8px;';

    card.append(dateLabel);
  }
}

// Post interaction buttons
const actions = document.createElement('div');

actions.style.cssText = `
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  align-items:center;
  gap:4px;
  margin-top:18px;
  padding-top:14px;
  border-top:1px solid #e5edf0;
`;

function actionButton(label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;

  button.style.cssText = `
  border:1px solid #d5e0e5;
  background:#ffffff;
  color:#142b3b;
  border-radius:999px;
  padding:10px 2px;
  font-size:12px;
  font-weight:600;
  width:100%;
  min-width:0;
  box-sizing:border-box;
  white-space:nowrap;
  cursor:pointer;
`;

  actions.append(button);
  return button;
}

const likeButton = actionButton('♡ Like');
const commentButton = actionButton('💬 Comment');
const saveButton = actionButton('🔖 Save');
const shareButton = actionButton('↗ Share');



// LIKE AND SAVE TOGGLE
async function toggleInteraction(table, button, offLabel, onLabel) {
  button.disabled = true;

  try {
    const { accessToken, userId } = await getVisitorSession();

    const endpoint = url + '/rest/v1/' + table;

    const filter =
      '?post_id=eq.' + encodeURIComponent(post.id) +
      '&user_id=eq.' + encodeURIComponent(userId);

    const headers = {
      apikey: key,
      Authorization: 'Bearer ' + accessToken,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    };

    const check = await fetch(endpoint + filter, {
      headers
    });

    if (!check.ok) throw new Error(await check.text());

    const rows = await check.json();
    const exists = rows.length > 0;

    const response = await fetch(
      exists ? endpoint + filter : endpoint,
      {
        method: exists ? 'DELETE' : 'POST',
        headers,
        ...(exists ? {} : {
          body: JSON.stringify({
            post_id: post.id,
            user_id: userId
          })
        })
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    button.textContent = exists ? offLabel : onLabel;
if (table === 'post_saves') {
  document.getElementById('save-notification')?.remove();

  const notice = document.createElement('div');
  notice.id = 'save-notification';
  notice.setAttribute('role', 'status');

  notice.style.cssText = `
    position:fixed;
    top:20px;
    left:50%;
    transform:translateX(-50%);
    width:90%;
    max-width:380px;
    background:#071b2b;
    color:white;
    padding:18px;
    border-radius:14px;
    box-shadow:0 6px 25px #0003;
    z-index:99999;
    font-size:15px;
  `;

  notice.innerHTML = exists
    ? '✓ Removed from your saved posts.'
    : '✓ Successfully saved!<br><br><a href="/saved.html" style="color:#16c79a;font-weight:bold;">View Saved Posts →</a>';

  document.body.appendChild(notice);

  notice.style.touchAction = 'none';

let startY = 0;

notice.addEventListener('touchstart', (e) => {
  startY = e.touches[0].clientY;
}, { passive: true });

notice.addEventListener('touchend', (e) => {
  const endY = e.changedTouches[0].clientY;

  if (startY - endY > 30) {
    notice.remove();
  }
}, { passive: true });

setTimeout(() => notice.remove(), 6000);
}
  } catch (error) {
    console.error(error);
    alert(error.message);
  } finally {
    button.disabled = false;
  }
}

async function loadLikeCount() {
  try {
    const response = await fetch(
      url + '/rest/v1/public_post_like_counts?post_id=eq.' +
      encodeURIComponent(post.id),
      { headers: { apikey: key }, cache: 'no-store' }
    );

    if (!response.ok) return;

    const rows = await response.json();
    const count = rows[0]?.like_count || 0;
    const liked = likeButton.textContent.includes('Liked');

    likeButton.textContent =
      (liked ? '♥ Liked' : '♡ Like') + ' (' + count + ')';
  } catch (error) {
    console.error(error);
  }
}

likeButton.addEventListener('click', async () => {
  await toggleInteraction(
    'post_likes',
    likeButton,
    '♡ Like',
    '♥ Liked'
  );
  await loadLikeCount();
});

async function loadSaveCount() {
  try {
    const response = await fetch(
      url + '/rest/v1/public_post_save_counts?select=save_count&post_id=eq.' +
      encodeURIComponent(post.id),
      {
        headers: { apikey: key },
        cache: 'no-store'
      }
    );

    if (!response.ok) return;

    const rows = await response.json();
    const count = Number(rows[0]?.save_count || 0);
    const saved = saveButton.textContent.includes('Saved');

    saveButton.textContent =
      (saved ? '✓ Saved' : '🔖 Save') + ' (' + count + ')';

  } catch (error) {
    console.error(error);
  }
}

saveButton.addEventListener('click', async () => {
  await toggleInteraction(
    'post_saves',
    saveButton,
    '🔖 Save',
    '✓ Saved'
  );

  await loadSaveCount();
await loadSavedPosts();
});

// RESTORE LIKES AND SAVES
async function restoreInteractions() {
  const accessToken = localStorage.getItem('afroeuro_access_token');
  const userId = localStorage.getItem('afroeuro_user_id');

  if (!accessToken || !userId) return;

  const headers = {
    apikey: key,
    Authorization: 'Bearer ' + accessToken
  };

  const filter =
    '?post_id=eq.' + encodeURIComponent(post.id) +
    '&user_id=eq.' + encodeURIComponent(userId);

  for (const [table, button, label] of [
    ['post_likes', likeButton, '♥ Liked'],
    ['post_saves', saveButton, '✓ Saved']
  ]) {
    try {
      const response = await fetch(
        url + '/rest/v1/' + table + filter,
        { headers }
      );

      if (response.ok) {
        const rows = await response.json();

        if (rows.length) {
          button.textContent = label;
        }
      }
    } catch (error) {
      console.error(error);
    }
  }
}

restoreInteractions().finally(() => {
  loadLikeCount();
  loadSaveCount();
});
// POST VIEW COUNTER
const viewLabel = document.createElement('span');
viewLabel.textContent = '👁 Views';
viewLabel.style.cssText =
  'display:block;font-size:13px;color:#667986;padding:8px 0;';

card.append(viewLabel);
viewLabel.style.marginBottom = '10px';
actions.style.flexWrap = 'wrap';

async function loadViewCount() {
  try {
    const response = await fetch(
      url + '/rest/v1/public_post_view_counts?post_id=eq.' +
      encodeURIComponent(post.id),
      {
        headers: { apikey: key },
        cache: 'no-store'
      }
    );

    if (!response.ok) return;

    const rows = await response.json();
    const count = rows[0]?.view_count || 0;
    viewLabel.textContent = '👁 ' + count + ' views';
  } catch (error) {
    console.error(error);
  }
}

async function registerView() {
  try {
    const { accessToken, userId } =
      await getVisitorSession();

    const response = await fetch(
      url + '/rest/v1/post_views',
      {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + accessToken,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          post_id: post.id,
          user_id: userId
        })
      }
    );

    if (!response.ok && response.status !== 409) {
      throw new Error(await response.text());
    }
  } catch (error) {
    console.error(error);
  } finally {
    await loadViewCount();
  }
}

const viewObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    viewObserver.disconnect();
    registerView();
  }
}, { threshold: 0.5 });

viewObserver.observe(viewLabel);
loadViewCount();
// COMMENT SECTION
const commentArea = document.createElement('div');

commentArea.style.cssText =
  'margin-top:16px;line-height:1.6;overflow-wrap:anywhere;';

const commentPanel = document.createElement('details');

const commentToggle = document.createElement('summary');

commentToggle.textContent = 'View comments';

commentToggle.style.cssText =
  'cursor:pointer;font-weight:700;padding:12px 0;color:#142b3b;';

commentPanel.append(commentToggle, commentArea);

const commentList = document.createElement('div');
const commentInput = document.createElement('textarea');
const submitComment = document.createElement('button');
const commentStatus = document.createElement('div');

commentInput.placeholder = 'Write your comment here...';
commentInput.setAttribute('aria-label', 'Write your comment');
commentInput.rows = 3;
commentInput.maxLength = 1000;

commentInput.style.cssText =
  'width:100%;box-sizing:border-box;padding:12px;border:1px solid #d5e0e5;border-radius:12px;font-size:16px;margin:12px 0;resize:vertical;';

submitComment.type = 'button';
submitComment.textContent = 'Post comment';

submitComment.style.cssText =
  'background:#087b60;color:white;border:0;border-radius:10px;padding:12px 20px;font-weight:700;cursor:pointer;width:100%;';

commentStatus.style.cssText =
  'font-size:13px;color:#667986;margin:10px 0;';

commentStatus.setAttribute('role', 'status');
commentStatus.textContent =
  'Comments are published instantly.';

const nameInput = document.createElement('input');

nameInput.type = 'text';
nameInput.placeholder = 'Your name (optional)';
nameInput.maxLength = 50;
nameInput.setAttribute('aria-label', 'Your name (optional)');

nameInput.style.cssText =
  'width:100%;box-sizing:border-box;padding:12px;border:1px solid #d5e0e5;border-radius:12px;font-size:16px;margin:12px 0 0;';

commentArea.append(
  commentList,
  nameInput,
  commentInput,
  submitComment,
  commentStatus
);

async function loadComments() {
  try {
    const { accessToken, userId } = await getVisitorSession();

    const response = await fetch(
      url + '/rest/v1/post_comments?select=id,user_id,content,display_name,created_at,edited_at,comment_likes(user_id),comment_replies(id,user_id,display_name,content,created_at,parent_reply_id)&post_id=eq.' +
      encodeURIComponent(post.id) +
      '&approved=eq.true',
      {
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + accessToken
        }
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const comments = await response.json();

    commentList.replaceChildren();

    const totalComments = comments.reduce(
  (total, comment) =>
    total + 1 + (comment.comment_replies || []).length,
  0
);

commentToggle.textContent =
  'View comments (' + totalComments + ')';
commentButton.textContent = '💬 ' + totalComments;
    if (!comments.length) {
      add(commentList, 'p', 'No comments yet.');
    }

    comments.forEach(comment => {
  const item = document.createElement('div');

  item.style.cssText =
   'background:#f4f7f8;padding:8px;border-radius:8px;margin:5px 0;overflow-wrap:anywhere;font-size:13px;line-height:1.35;'; 

  const displayName =
  (comment.display_name || '').trim() || 'Guest visitor';

const profile = document.createElement('div');

profile.style.cssText =
  'display:flex;align-items:center;gap:6px;margin-bottom:4px;';

const avatar = document.createElement('div');

avatar.textContent = displayName.charAt(0).toUpperCase();

avatar.style.cssText =
  'width:28px;height:28px;flex-shrink:0;border-radius:50%;background:#087b60;color:white;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;';
const avatarColor = (initial) => {
  const index = initial.toUpperCase().charCodeAt(0) - 65;
  const hue = index >= 0 && index < 26
    ? (index * 137.508) % 360
    : 200;
  return `hsl(${hue}, 65%, 35%)`;
};

avatar.style.background = avatarColor(avatar.textContent);
const name = document.createElement('strong');

name.textContent = displayName;

name.style.cssText =
  'color:#142b3b;font-size:13px;';

profile.append(avatar, name);
item.append(profile);

  const message = add(item, 'p',
    comment.content || '');

  message.style.cssText =
    'margin:3px 0;font-size:13px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;';

  if (comment.created_at) {
    const date = new Date(comment.created_at);

    if (!isNaN(date.getTime())) {
      const time = add(item, 'div',
        date.toLocaleString('en-GB'));

      time.style.cssText =
        'font-size:11px;color:#667986;';
    }
  }
if (comment.edited_at) {
  const edited = add(item, 'small', 'Edited');
  edited.style.cssText =
    'color:#667986;font-size:11px;';
}
const reactions = document.createElement('div');

reactions.style.cssText =
  'display:flex;gap:12px;margin-top:4px;align-items:center;flex-wrap:wrap;';

const likes = comment.comment_likes || [];

let liked = likes.some(like => like.user_id === userId);
let likeCount = likes.length;

const likeButton = document.createElement('button');
likeButton.type = 'button';

likeButton.style.cssText =
  'background:none;border:0;color:#087b60;font-size:12px;font-weight:600;cursor:pointer;padding:4px;min-height:24px;';

function updateLikeButton() {
  likeButton.textContent =
    (liked ? '❤️' : '🤍') + ' Like (' + likeCount + ')';
  likeButton.setAttribute('aria-pressed', String(liked));
}

updateLikeButton();

likeButton.onclick = async () => {
  likeButton.disabled = true;

  try {
    const session = await getVisitorSession();

    const headers = {
      apikey: key,
      Authorization: 'Bearer ' + session.accessToken,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    };

    const endpoint = url + '/rest/v1/comment_likes';

    const result = liked
      ? await fetch(
          endpoint + '?comment_id=eq.' +
          encodeURIComponent(comment.id) +
          '&user_id=eq.' +
          encodeURIComponent(session.userId),
          { method: 'DELETE', headers }
        )
      : await fetch(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            comment_id: comment.id,
            user_id: session.userId
          })
        });

    if (!result.ok) {
      throw new Error(await result.text());
    }

    const changed = await result.json();

    if (!changed.length) {
      throw new Error('Like not updated');
    }

    likeCount += liked ? -1 : 1;
    liked = !liked;

    updateLikeButton();

  } catch (error) {
    console.error(error);
    alert('Unable to update like. Please try again.');
  } finally {
    likeButton.disabled = false;
  }
};

reactions.append(likeButton);
item.append(reactions);
const replyButton = document.createElement('button');
replyButton.type = 'button';
replyButton.textContent = '↩ Reply';

replyButton.style.cssText =
  'background:none;border:0;color:#087b60;font-size:12px;font-weight:600;cursor:pointer;padding:4px;min-height:24px;';

reactions.append(replyButton);

const replyList = document.createElement('div');

replyList.style.cssText =
  'margin-left:10px;padding-left:8px;border-left:2px solid #d5e0e5;margin-top:5px;';

const replies = comment.comment_replies || [];
let parentReplyId = null;

replies.sort((a, b) =>
  new Date(a.created_at) - new Date(b.created_at)
);

replies.forEach(reply => {
  const replyItem = document.createElement('div');

  replyItem.style.cssText =
    'background:white;border-radius:8px;padding:8px;margin:4px 0;overflow-wrap:anywhere;font-size:13px;line-height:1.35;';

  const replyName =
    (reply.display_name || '').trim() || 'Guest visitor';

  const replyProfile = document.createElement('div');

  replyProfile.style.cssText =
    'display:flex;align-items:center;gap:6px;font-size:13px;';

  const replyAvatar = document.createElement('div');

  replyAvatar.textContent =
    replyName.charAt(0).toUpperCase();

  replyAvatar.style.cssText =
    'width:24px;height:24px;flex-shrink:0;border-radius:50%;color:white;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;';

  replyAvatar.style.background =
    avatarColor(replyAvatar.textContent);

  replyProfile.append(replyAvatar);
  add(replyProfile, 'strong', replyName);
  replyItem.append(replyProfile);

  const parentReply = replies.find(
    r => r.id === reply.parent_reply_id
  );

  const targetName = parentReply
    ? (parentReply.display_name || '').trim() || 'Guest visitor'
    : displayName;

  const replyingTo = add(
    replyItem,
    'div',
    'Replying to @' + targetName
  );

  replyingTo.style.cssText =
    'color:#087b60;font-size:11px;font-weight:600;margin:3px 0 2px;';

  const replyMessage =
    add(replyItem, 'p', reply.content || '');

  replyMessage.style.cssText =
    'margin:3px 0;font-size:13px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;';

  const replyTime = add(
    replyItem,
    'small',
    new Date(reply.created_at).toLocaleString('en-GB')
  );

  replyTime.style.cssText =
    'color:#667986;font-size:11px;';

  const nestedReplyButton =
    document.createElement('button');

  nestedReplyButton.type = 'button';
  nestedReplyButton.textContent = '↩ Reply';

  nestedReplyButton.style.cssText =
    'display:block;background:none;border:0;color:#087b60;font-size:12px;font-weight:600;cursor:pointer;padding:4px 0;min-height:24px;';

  nestedReplyButton.onclick = () => {
    if (sendReply.disabled) return;
    parentReplyId = reply.id;
    replyLabel.textContent = 'Replying to @' + replyName;
    replyInput.setAttribute('aria-label', 'Reply to ' + replyName);
    replyBox.style.display = 'block';
    replyInput.focus();
  };

  replyItem.append(nestedReplyButton);
  replyList.append(replyItem);
});

item.append(replyList);

const replyBox = document.createElement('div');

replyBox.style.cssText =
  'display:none;margin:12px 0;padding:12px;background:white;border:1px solid #d5e0e5;border-radius:12px;';

const replyLabel = add(
  replyBox,
  'div',
  'Replying to @' + displayName
);

replyLabel.style.cssText =
  'color:#087b60;font-size:13px;font-weight:700;margin-bottom:8px;';

const replyInput = document.createElement('textarea');

replyInput.placeholder = 'Write your reply...';
replyInput.setAttribute('aria-label', 'Reply to ' + displayName);

replyInput.style.cssText =
  'width:100%;box-sizing:border-box;min-height:80px;padding:12px;border:1px solid #d5e0e5;border-radius:10px;font-size:16px;resize:vertical;';

const replyControls = document.createElement('div');

replyControls.style.cssText =
  'display:flex;justify-content:flex-end;gap:10px;margin-top:8px;';

const cancelReply = document.createElement('button');
cancelReply.type = 'button';
cancelReply.textContent = 'Cancel';

cancelReply.style.cssText =
  'background:#f4f7f8;color:#142b3b;border:0;padding:10px 16px;border-radius:8px;cursor:pointer;';

const sendReply = document.createElement('button');
sendReply.type = 'button';
sendReply.textContent = 'Post reply';

sendReply.style.cssText =
  'background:#087b60;color:white;border:0;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;';

replyControls.append(cancelReply, sendReply);
replyBox.append(replyInput, replyControls);
item.append(replyBox);

replyButton.onclick = () => {
  if (sendReply.disabled) return;

  parentReplyId = null;
  replyLabel.textContent = 'Replying to @' + displayName;
  replyInput.setAttribute('aria-label', 'Reply to ' + displayName);
  replyBox.style.display = 'block';
  replyInput.focus();
};

cancelReply.onclick = () => {
  parentReplyId = null;
  replyBox.style.display = 'none';
  replyInput.value = '';
};

sendReply.onclick = async () => {
  const replyContent = replyInput.value.trim();

  if (!replyContent || sendReply.disabled) return;

  const visitorName =
    nameInput.value.trim() || 'Guest visitor';

  sendReply.disabled = true;
  cancelReply.disabled = true;
  replyInput.disabled = true;
  sendReply.textContent = 'Posting...';

  try {
    const session = await getVisitorSession();

    const result = await fetch(
      url + '/rest/v1/comment_replies',
      {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + session.accessToken,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          comment_id: comment.id,
parent_reply_id: parentReplyId,
user_id: session.userId,
display_name: visitorName,
content: replyContent
    })
    }
    );

    if (!result.ok) {
      throw new Error(await result.text());
    }

    replyInput.value = '';
    replyBox.style.display = 'none';

    await loadComments();

  } catch (error) {
    console.error(error);
    alert('Unable to publish reply. Please try again.');
  } finally {
    sendReply.disabled = false;
    cancelReply.disabled = false;
    replyInput.disabled = false;
    sendReply.textContent = 'Post reply';
  }
};



if (userId && comment.user_id === userId) {
  const controls = document.createElement('div');

  controls.style.cssText =
    'display:flex;gap:18px;margin-top:10px;';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.textContent = '✎ Edit';

  editButton.style.cssText =
    'background:none;border:0;color:#087b60;font-weight:600;cursor:pointer;padding:4px;';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = '🗑 Delete';

  deleteButton.style.cssText =
    'background:none;border:0;color:#c62828;font-weight:600;cursor:pointer;padding:4px;';

  editButton.onclick = async () => {
    const updated = prompt(
      'Edit your comment:',
      comment.content
    );

    if (updated === null) return;

    const content = updated.trim();

    if (!content || content.length > 1000) {
      alert('Enter between 1 and 1000 characters.');
      return;
    }

    try {
      const session = await getVisitorSession();

      const result = await fetch(
        url + '/rest/v1/rpc/edit_own_comment',
        {
          method: 'POST',
          headers: {
            apikey: key,
            Authorization: 'Bearer ' + session.accessToken,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            p_comment_id: comment.id,
            p_content: content
          })
        }
      );

      if (!result.ok || await result.json() !== true) {
        throw new Error('Edit failed');
      }

      await loadComments();

    } catch (error) {
      console.error(error);
      alert('Unable to edit comment. Please try again.');
    }
  };

  deleteButton.onclick = async () => {
    if (!confirm('Delete your comment permanently?')) {
      return;
    }

    try {
      const session = await getVisitorSession();

      const result = await fetch(
        url + '/rest/v1/post_comments?id=eq.' +
        encodeURIComponent(comment.id),
        {
          method: 'DELETE',
          headers: {
            apikey: key,
            Authorization: 'Bearer ' + session.accessToken,
            Prefer: 'return=representation'
          }
        }
      );

      if (!result.ok) {
        throw new Error('Delete failed');
      }

      const deleted = await result.json();

      if (!deleted.length) {
        throw new Error('Comment not deleted');
      }

      await loadComments();

    } catch (error) {
      console.error(error);
      alert('Unable to delete comment. Please try again.');
    }
  };

  controls.append(editButton, deleteButton);
  item.append(controls);
}
  commentList.append(item);
});

  } catch (error) {
    console.error(error);
    commentList.textContent =
      'Unable to load comments. Please try again.';
  }
}

commentButton.addEventListener('click', () => {
  commentPanel.open = true;
  commentInput.focus();
  loadComments();
});

commentPanel.addEventListener('toggle', () => {
  if (commentPanel.open) loadComments();
});

submitComment.addEventListener('click', async () => {
  const content = commentInput.value.trim();

  if (!content) {
    commentStatus.textContent =
      'Please write a comment first.';
    return;
  }

  submitComment.disabled = true;
  commentInput.disabled = true;
  submitComment.textContent = 'Posting...';

  try {
    const { accessToken, userId } =
      await getVisitorSession();

    const response = await fetch(
      url + '/rest/v1/post_comments',
      {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + accessToken,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          post_id: post.id,
          user_id: userId,
          content: content,
          display_name: nameInput.value.trim() || 'Guest visitor',
approved: true
        })
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    commentInput.value = '';
    commentStatus.style.color = '#087b60';
    commentStatus.textContent =
      'Your comment has been published successfully!';

    await loadComments();

  } catch (error) {
    console.error(error);
    commentStatus.style.color = '#c62828';
    commentStatus.textContent =
      'Unable to submit comment. Please try again.';
  } finally {
    submitComment.disabled = false;
    commentInput.disabled = false;
    submitComment.textContent = 'Post comment';
  }
});
shareButton.addEventListener('click', async () => {
  const postURL = new URL(window.location.href);
  postURL.searchParams.set('post', post.id);
  postURL.hash = '';

  const shareData = {
    title: post.title || 'AFROEURO Daily Hub',
    text: post.title || '',
    url: postURL.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(postURL.href);
      shareButton.textContent = '✓ Link copied';

      setTimeout(() => {
        loadShareCount();
      }, 2000);
    }
    const { accessToken, userId } = await getVisitorSession();

const shareResponse = await fetch(
  url + '/rest/v1/post_shares',
  {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + accessToken,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({
      post_id: post.id,
      user_id: userId
    })
  }
);

if (!shareResponse.ok) {
  console.error(await shareResponse.text());
} else {
  await loadShareCount();
}
  } catch (error) {
    console.error(error);
  }
});
      async function loadShareCount() {
  try {
    const response = await fetch(
      url + '/rest/v1/public_post_share_counts?select=share_count&post_id=eq.' +
      encodeURIComponent(post.id),
      {
        headers: {
          apikey: key
        }
      }
    );

    if (!response.ok) return;

    const rows = await response.json();
    const count = Number(rows[0]?.share_count || 0);

    shareButton.textContent = '↗ Share (' + count + ')';
  } catch (error) {
    console.error(error);
  }
}

loadShareCount();
loadComments();
card.append(actions, commentPanel);
      fragment.append(card);
    });

    container.replaceChildren(fragment);
    container.dataset.snapshot = snapshot;
const requestedPost = new URLSearchParams(
  window.location.search
).get('post');

if (requestedPost && !container.dataset.postOpened) {
  const targetPost = document.getElementById(
    'post-' + requestedPost
  );

  if (targetPost) {
    container.dataset.postOpened = 'true';

    targetPost.style.scrollMarginTop = '100px';

    requestAnimationFrame(() => {
      targetPost.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }
}
  } catch (error) {
    if (!container.dataset.snapshot) {
      container.textContent =
        'Community updates temporarily unavailable.';
    }

    console.error(error);
  }
}

function startCommunityPosts() {
  const form = document.getElementById('post-search-form');
  const input = document.getElementById('post-search-input');
  const home = document.getElementById('home');
  const page = document.getElementById('search-results-page');
  const content = document.getElementById('search-results-content');
  const close = document.getElementById('close-search');
  const published = document.getElementById('published');

  let searching = false;
  let loading = Promise.resolve();

  function reloadPosts() {
    loading = loading.then(() => loadCommunityPosts())
      .catch(error => console.error(error));
  }

  if (form && input && home && page && content && close && published) {
    const marker = document.createComment('Original posts position');
    published.before(marker);

    const heading = published.querySelector('.sectionhead');
    const originalDisplay = home.style.display;
    const headingDisplay = heading ? heading.style.display : '';

    function closeSearch(scroll = true) {
      searching = false;
      input.value = '';
      marker.after(published);
      page.hidden = true;
      home.style.display = originalDisplay;

      if (heading) heading.style.display = headingDisplay;

      reloadPosts();

      if (scroll) window.scrollTo(0, 0);
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      event.stopImmediatePropagation();

      if (!input.value.trim()) {
        closeSearch();
        return;
      }

      input.blur();

      const pageURL = new URL(window.location.href);
      pageURL.searchParams.delete('post');
      pageURL.hash = '';
      history.replaceState(null, '', pageURL.href);

      searching = true;
      content.append(published);
      home.style.display = 'none';
      page.hidden = false;

      if (heading) heading.style.display = 'none';

      published.querySelectorAll('video').forEach(video => video.pause());

      reloadPosts();
      window.scrollTo(0, 0);
    }, true);

    close.addEventListener('click', () => closeSearch());

    input.addEventListener('input', () => {
      if (searching && !input.value.trim()) {
        closeSearch();
      }
    });

    document.querySelectorAll('header a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        if (searching) closeSearch(false);
      });
    });
  }

  reloadPosts();

  setInterval(() => {
    if (!searching && (!input || !input.value.trim())) {
      reloadPosts();
    }
  }, 60000);
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    startCommunityPosts
  );
} else {
  startCommunityPosts();
}
