# portfolio

Personal site of Sagar S Heera, Senior DevOps Engineer. The page is laid out as a delivery pipeline (plan, build, deploy, operate, secure) and each stage is interactive: a Terraform apply, a pipeline run, deletable pods, a failover drill, plus a small shell.

Live: https://sagar-s-heera.github.io/portfolio/

Plain HTML, CSS and JavaScript with no build step. Content lives in the data block at the top of `app.js`. Every push to `main` deploys through GitHub Actions.

Run locally:

```bash
python3 -m http.server 4173
```
