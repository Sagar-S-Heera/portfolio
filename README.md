# portfolio

Personal site of Sagar S Heera, Senior DevOps Engineer. The page behaves like a Kubernetes cluster: skills run as pods you can delete, the career is a rollout history, and there is a failover drill and a small `kubectl` shell.

Live: https://sagar-s-heera.github.io/portfolio/

Plain HTML, CSS and JavaScript with no build step. Content lives in the data block at the top of `app.js`. Every push to `main` deploys through GitHub Actions.

Run locally:

```bash
python3 -m http.server 4173
```
