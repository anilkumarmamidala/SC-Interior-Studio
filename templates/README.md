# Shared site markup

- Edit the common announcement bar and navigation in `partials/header.html`.
- Edit the common footer in `partials/footer.html`.
- Edit page content in `templates/pages/`.
- Run `npm run build` to generate the local HTML previews in the project root and the deployable site in `dist/`.

The generated root HTML keeps the header and footer in the page source at deploy time, so the browser does not need extra requests or JavaScript to render them.
