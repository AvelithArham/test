# 📷 PhotoGrid

A beautiful, responsive photo-sharing gallery website. Users can upload photos, browse a masonry feed, filter by category, like posts, and view full-screen lightbox previews.

## ✨ Features

- **Upload photos** with drag & drop or file browse
- **Masonry photo grid** — responsive 4/3/2/1 column layout
- **Category filters** — Nature, Urban, Portrait, Travel, General
- **Lightbox viewer** with keyboard navigation (← → Esc)
- **Like system** per session
- **User profiles** with post count and total likes
- **Fully client-side** — no backend needed, photos stored in localStorage
- **Mobile responsive**

## 🚀 Deploy to GitHub Pages (Free Hosting)

### Option 1 — GitHub.com UI (easiest)

1. Create a new repository at https://github.com/new
2. Upload all the project files (drag & drop in the GitHub UI)
3. Go to **Settings → Pages**
4. Under **Source**, select `main` branch, `/ (root)` folder
5. Click **Save** — your site will be live at `https://YOUR_USERNAME.github.io/REPO_NAME/`

### Option 2 — Git CLI

```bash
# 1. Initialize repo
git init
git add .
git commit -m "Initial commit: PhotoGrid"

# 2. Create repo on GitHub, then push
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main

# 3. Enable GitHub Pages in Settings → Pages → Source: main / root
```

Your site will be live in ~60 seconds at:
`https://YOUR_USERNAME.github.io/REPO_NAME/`

## 📁 File Structure

```
photogrid/
├── index.html        ← Main feed page
├── profile.html      ← User profile page
├── css/
│   └── style.css     ← All styles
├── js/
│   ├── app.js        ← Core logic (upload, grid, lightbox, likes)
│   └── profile.js    ← Profile page logic
└── README.md
```

## 🔧 Customization

- **Colors**: Edit CSS variables at the top of `css/style.css`
- **Seed photos**: Edit the `SEED_POSTS` array in `js/app.js`
- **Categories**: Add/remove `<option>` elements in both HTML files and matching `<button data-filter>` buttons

## 📝 Notes

- Photos are stored as base64 in the browser's `localStorage` (~5MB limit per browser)
- For a production app with persistent shared storage, connect to a backend (Supabase, Firebase, Cloudinary, etc.)
- Seed posts use placeholder images from [picsum.photos](https://picsum.photos)
