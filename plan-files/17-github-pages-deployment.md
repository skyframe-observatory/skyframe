# Story 17 — Decide how to deploy SkyFrame Observatory on GitHub Pages

As the project owner, I want a repeatable, low-cost way to publish SkyFrame Observatory from the existing repository and verify that the hosted 3D viewer works.

## Proposed decision

- Use **GitHub Actions** as the Pages source. It is already selected in the supplied screenshot. SkyFrame Observatory needs a Vite production build, so use a custom workflow that builds the site and publishes `dist/`. The Static HTML starter would need a build step added. [Vite 6 deployment guide](https://v6.vite.dev/guide/static-deploy) · [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Deploy from a branch** is viable when a branch already contains the compiled site. It adds a separate publishing branch or generated files to maintain. The Actions artifact keeps the app, plans, and curated assets together on `main`.
- Use the expected project URL, `https://skyframe-observatory.github.io/skyframe/`, with HTTPS. Decide whether the first preview can be public. GitHub Free supports Pages for public organization repositories. A private source repository needs an eligible plan, and restricting who can visit an organization Pages site requires Enterprise Cloud. [Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Site visibility](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site)

## Implementation steps

1. Confirm the desired visibility and approval to publish a preview of the current build.
2. Verify a clean checkout includes the lockfile, current observation data, trajectory samples, and required images and models. Check public redistribution permissions and attribution for the bundled assets.
3. Create a Pages workflow with a manual trigger for the first deployment. Use a supported Node version within the repo's stated range, run `npm ci` and `npm run build`, upload only `dist/`, and deploy through the `github-pages` environment with the standard Pages token permissions. [Custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
4. Verify the production build under `/skyframe/`. The current Vite config uses a relative base (`./`). Check that the JS, CSS, and runtime assets resolve under the project path. Use an explicit `/skyframe/` production base if needed. Verify a direct visit and refresh. Track shareable observation links separately if the current build does not support them. [Vite public base path](https://v6.vite.dev/guide/static-deploy#github-pages)
5. Run the manual deployment and confirm the published HTTPS URL. In desktop Chrome, open Earth, start a Roman replay, and open a planetary close-up. Check the Milky Way texture, Roman model, trajectory status, and photo assets. Inspect the console and Network panel for errors.
6. Record the deployed commit SHA and how to roll back by restoring a known-good build on `main` and rerunning the workflow. Once routine publication is approved, enable deployment on pushes to `main` after a successful build. Continue curating the catalog manually.
7. Measure the hosted artifact and transfer for a representative session. The local build inspected for this story was about 62 MB uncompressed. Compare growth against Pages' 1 GB published-site limit and 100 GB/month soft bandwidth limit. Use [Story 15](15-hosting-and-image-performance.md) to evaluate separate media hosting if image traffic grows. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Acceptance criteria

- The owner records the publishing source, approved visibility, and expected URL.
- A clean checkout builds and publishes the `dist/` artifact with GitHub Actions. A failed build prevents deployment.
- The HTTPS project URL loads directly and after refresh. Earth, a Roman replay, and a planetary gallery work in desktop Chrome with their assets loaded.
- The deployment run, commit SHA, site size, and rollback procedure are documented.
