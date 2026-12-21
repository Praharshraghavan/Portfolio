# Praharsh's portfolio admin — deployment instructions

This is an additive patch for the existing Praharshraghavan/Portfolio GitHub repository (the uploaded ZIP matches the deployed commit 349dae02469e9fa47a4300b6e05341bfb8abafbd). **Do not replace your repository with this patch.** Keep all original files, folders and assets. No original public HTML, CSS, JS, image or video was edited.

## 1. Add the patch to a separate branch (preview first)

1. Extract `Praharsh_Portfolio_Admin_Patch.zip`.
2. Copy the extracted files and folders into the **root** of your original Portfolio repository, next to index.html and portfolio.html, keeping existing files. Do not place everything in a nested patch folder. The original GitHub ZIP has a top-level Portfolio-main folder; that is the repository root.
3. In GitHub Desktop or Git, create a branch such as `portfolio-admin` rather than modifying main. Commit the new files and push the branch. Open a pull request to main. Netlify should build a Deploy Preview when deploy previews are enabled. Check the Netlify project's Deploys tab; if needed, enable Deploy Previews in project build settings.
4. Netlify should install @netlify/blobs and run `npm run build` based on netlify.toml. It copies the original public website into dist and generates the server-side original HTML templates. Do not publish the unbuilt ZIP as a static drag-and-drop deploy: the server functions and storage must be deployed by the Git build or Netlify CLI.

## 2. Configure private access (no password is included)

Install current Node.js on your computer if needed and open a terminal in the merged repository folder.

Run:
```
npm run admin:setup
```

This generates a long random admin password plus CMS_PASSWORD_HASH and CMS_SESSION_SECRET. Save the password in your password manager. Do not share or commit these values. In Netlify, go to Project configuration → Environment variables → Add a variable, and add both generated names and values as secret values scoped to Functions (or All scopes if Functions scope isn't offered on your plan). Make the variables available to Deploy Previews as well as production for testing. Redeploy the preview after setting them. To change the password later, regenerate both values and redeploy; old sessions will be invalidated.

The login fails closed until configured. The existing public website is not password-protected. The admin url on a preview is the preview's address followed by /admin. The final production address will be https://praharshportfolio.netlify.app/admin after the tested branch is merged.

## 3. Test the preview before production

- Confirm the original homepage, about page, portfolio scroll animation, seven existing projects and three existing reels all look and work as before. Desktop and mobile.
- Open /admin and confirm unauthenticated users are asked to sign in. Try an incorrect password; it should fail.
- Sign in, create a draft project, save it, and reload the admin to verify persistence. It should not appear publicly. Publish it on the preview and verify it appears in the existing portfolio style. Test reorder and deletion using a new sample item.
- Create a draft reel, use a small MP4 or a direct HTTPS video URL, save and verify that draft remains hidden. Publish and verify playback. Remove the test item.
- Upload a small JPEG/PNG/WebP and a small MP4 to test durable media and access. A draft-only upload must not be publicly viewable.
- Preview data is intentionally isolated per deployment; it does not migrate automatically to production. Production uses the site-wide production content and media stores and survives subsequent production deploys.
- After reviewing, merge only when ready to publish. Netlify's automatic production build should publish at the same existing domain. Open the admin route and confirm all originals are present again before making real edits. You can restore the old published deployment in Netlify if routing/build fails.

## Using the admin

- Projects: add, edit, delete, reorder, assign a category, choose title, date, description, cover, hero, gallery, video and publication status. Existing design is maintained for untouched existing project detail pages; modified project details/new projects use a matching dark layout. The original source files are never deleted by the admin.
- Homepage reels: add, edit, delete, reorder, publish/draft. Direct MP4 link required for homepage playback; project detail pages support YouTube and Vimeo embeds too. You may add an Instagram link separately.
- Upload JPEG, PNG, WebP or MP4 up to 4 MiB per file. For longer videos, use a direct HTTPS hosted MP4 URL. Netlify Functions payload limits do not support unrestricted large video uploads; external video hosting may have its own costs.
- Apply item changes, then Save portfolio. Published changes become visible on this deploy; drafts remain hidden. A refresh loads content from Netlify Blobs, not browser local storage. Deleting an item removes its listing/detail route; uploaded files are retained privately, and static original asset URLs remain available. No media deletion or backup/export UI is included.
- If concurrent tabs modify content, the backend uses conditional writes and asks you to reload rather than overwrite. If storage is temporarily unavailable, the public site falls back to its original static content so it remains accessible.
- Netlify Functions and Blobs usage is governed by your Netlify plan; this patch does not purchase subscriptions or consume Agent Runner credits.

## Verification scope

Local build succeeded. Eight automated Node tests passed, including original HTML byte equality for all nine CMS-managed pages, data validation, original style card markup, published/draft handling, ordering/deletion, URL safety and signed session authentication. All seed asset paths were checked. A real Netlify Functions/Blobs preview build and integration test is still required. The local network could not install Netlify dependencies, and the available Chromium launcher was unable to start, so deployment and browser tests are not claimed as passed. The supplied tests/admin_ui.py is an optional mock browser smoke test for an environment with Python Playwright and Chromium installed.
