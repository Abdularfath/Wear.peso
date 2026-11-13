# Project Guidelines & Agent Directives

## 1. Standing Directive: Automatic GitHub Dev1 Branch Synchronization

After completing any task (large or small, code edit, bug fix, asset update, or documentation):
1. **Stage all changes:** Automatically run `git add -A`.
2. **Commit with a descriptive message:** Create a meaningful commit using conventional commit format (e.g., `feat:`, `fix:`, `refactor:`, `style:`, `chore:`).
3. **Push to Dev1 Branch:** Automatically push the commit to the `dev1` branch on GitHub:
   ```bash
   git push origin dev1
   ```
4. **Report to User:** Always report the GitHub repository URL (`https://github.com/Abdularfath/zsw_watches.dev.git`), branch (`dev1`), and the latest commit hash to the user in the response.
5. **Branch Isolation:** All development work must remain strictly on the `dev1` branch. Never merge or push directly to `dev`, `live`, or `main` without explicit user permission.
6. **Concurrent Developer Synchronization:** When syncing upstream updates from the teammate working on `dev`:
   ```bash
   git fetch origin
   git merge origin/dev
   ```
   Resolve any conflicts locally, re-verify tests, and push the resolved state to `origin/dev1`.

---

## 2. Active Firebase Backend Target

- **Current Project ID:** `zsw-watches-dev1`
- **Aliases:** `default` (`zsw-watches-dev1`), `dev1` (`zsw-watches-dev1`)
- **Authentication & Firestore:** Linked directly to `zsw-watches-dev1` with parity-verified dataset and admin credentials (`devadmin@example.com`, `storeadmin@example.com`).

---

## 3. UI/UX Replication Standards

- **Reference Website:** [https://www.the1916company.com/](https://www.the1916company.com/)
- **Visual Accuracy:** One-to-one precision matching layout, dimensions, spacing, typography (Caslon + Blanka), and color palette.
- **No AI-Generated Imagery:** Only use authentic assets from `public/1916_files/` or official CDN images (`the1916company.imgix.net`, `watchbox-product-cdn.imgix.net`, `the1916company-net.imgix.net`).
- **Core Functionality:** Preserve full master template features, admin dashboard, checkout flows, multi-currency conversion, and inventory management.

---

## 4. Verification & Quality Assurance

Before committing and pushing changes:
- Run the automated test suite:
  ```bash
  node scripts/test_mathematics_and_ui.js
  ```
- Verify the production build compiles cleanly:
  ```bash
  npm run build
  ```
