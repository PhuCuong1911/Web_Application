# React + Vite

## Mapbox location picker

The post form uses Mapbox GL JS and the Mapbox Search Box API to search for places and select a point on the map. The selected coordinates stay in the form only; the existing `onThemBai` payload is unchanged.

1. Create a public access token in your Mapbox account.
2. Create a `.env.local` file in this project folder.
3. Add `VITE_MAPBOX_ACCESS_TOKEN=pk.your_public_token`.
4. Restart the Vite development server.

Do not commit `.env.local`. Vite exposes `VITE_` variables to the browser, so use a public Mapbox token with URL restrictions for your site. Current-location access requires the user to allow browser geolocation and the site to run on HTTPS or localhost.

For GitHub Pages, add the same token as a repository Actions secret named `VITE_MAPBOX_ACCESS_TOKEN` under **Settings → Secrets and variables → Actions**. The deploy workflow passes it to the Vite build without committing the token.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
