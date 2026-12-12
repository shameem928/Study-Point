# Study Point Play School

Play School website and integrated Admin Dashboard (`/admin`) built with React, Vite, Tailwind CSS, Firebase Authentication & Firestore, and Google Maps.

## Deploying to GitHub & Netlify

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial Study Point Play School website"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```

2. **Deploy on Netlify**:
   - In Netlify, choose **Add new site → Import an existing project** and connect your GitHub repository.
   - Netlify automatically reads `netlify.toml` (`npm run build`, publish directory `dist`, SPA redirect `/* -> /index.html`).
   - Under **Site configuration → Environment variables**, add:
     - `VITE_GOOGLE_MAPS_API_KEY` (your restricted Google Maps API key).

3. **Firebase Post-Deploy Checklist**:
   - In **Firebase Console → Authentication → Settings → Authorized domains**, add your Netlify domain (e.g. `your-site.netlify.app`).
   - In **Authentication → Sign-in method**, enable **Email/Password** (and **Google** if used) and add admin users under **Users**.
   - Ensure `firestore.rules` is deployed (`firebase deploy --only firestore:rules` or via AI Studio).
