# Project Guidelines & Agent Directives

## 1. Standing Directive: Automatic GitHub Dev Repository Synchronization

After completing any task (large or small, code edit, bug fix, asset update, or documentation):
1. **Stage all changes:** Automatically run `git add -A`.
2. **Commit with a descriptive message:** Create a meaningful commit using conventional commit format (e.g., `feat:`, `fix:`, `refactor:`, `style:`, `chore:`).
3. **Push to Dev Branch:** Automatically push the commit to the `dev` branch on GitHub:
   ```bash
   git push origin dev
   ```
4. **Report to User:** Always report the GitHub repository URL (`https://github.com/Abdularfath/zsw_watches.dev.git`), branch (`dev`), and the latest commit hash to the user in the response.
5. **Branch Isolation:** All development work must remain strictly on the `dev` branch. Never merge or push directly to `live` or `main` without explicit user permission.

---

## 2. UI/UX Replication Standards

- **Reference Website:** [https://www.the1916company.com/](https://www.the1916company.com/)
- **Visual Accuracy:** One-to-one precision matching layout, dimensions, spacing, typography (Caslon + Blanka), and color palette.
- **No AI-Generated Imagery:** Only use authentic assets from `public/1916_files/` or official CDN images (`the1916company.imgix.net`, `watchbox-product-cdn.imgix.net`, `the1916company-net.imgix.net`).
- **Core Functionality:** Preserve full master template features, admin dashboard, checkout flows, multi-currency conversion, and inventory management.

---

## 3. Verification & Quality Assurance

Before committing and pushing changes:
- Run the automated test suite:
  ```bash
  node scripts/test_mathematics_and_ui.js
  ```
- Verify the production build compiles cleanly:
  ```bash
  npm run build
  ```

