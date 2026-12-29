# Course website

A static site built from the manifests, tutorials and slides in this repository. There is no separate content to maintain.

```bash
pnpm site:dev     # http://localhost:3000, includes lessons still in draft
pnpm site:build   # writes website/out, published lessons only
```

## What appears

- **Courses:** everything in `courses/*/course.yaml`. Lessons that are not published are listed without a link.
- **Lessons:** a page appears when the lesson is `published` in both `course.yaml` and its own `lesson.yaml`.
- **Videos:** add `youtube_id` to `lesson.yaml` and the page embeds the video.
- **Sample deck:** the home page shows `templates/lesson/slides/`.

Lessons shared between courses get a page in each, and search engines are pointed to the first.

## Publishing

`SITE_URL` is the public address and also sets the base path. It defaults to `https://iserter.github.io/indie-maker-course`.

**GitHub Pages**
1. In the repository settings, under Pages, set the source to **GitHub Actions**.
2. Under Secrets and variables → Actions → Variables, add `DEPLOY_PAGES` = `true`. For a custom domain, also add `SITE_URL`.
3. Push to `main`, or run the **Website** workflow by hand.

Until `DEPLOY_PAGES` is set, the workflow only checks that the site builds.

**Coolify**

Create a static site from this repository with:

| Setting | Value |
| :--- | :--- |
| Install command | `pnpm install --frozen-lockfile` |
| Build command | `pnpm site:build` |
| Publish directory | `website/out` |
| Build variable | `SITE_URL` = the site's address |

The Coolify settings are not tested yet.
