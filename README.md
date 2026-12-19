# CGPA Converter

A lightweight, responsive CGPA-to-percentage calculator built with plain HTML, CSS and JavaScript. No build tools or paid services are required.

## Features
- 4.0, 5.0 and 10.0 CGPA scales
- General proportional estimate: `(CGPA / scale) × 100`
- User-created university profiles
- Custom formula: `percentage = CGPA × multiplier + offset`
- Instant results, validation, and copy result
- Responsive layout and local browser storage for profiles

## Important accuracy note
The general method is only a mathematical estimate. Universities and credential evaluators may use different conversion rules. This project does not include a directory of verified university policies. Add a university profile only after confirming its exact formula from an official university source. Profiles are stored in the visitor's browser and are not shared between devices.

## Run locally
1. Download or unzip the project.
2. Open `index.html` in a modern browser.
3. No installation is required.

## Publish free with GitHub Pages
1. Sign in at https://github.com/ and create a new **public** repository, for example `cgpa-converter`.
2. Upload `index.html`, `style.css`, `script.js`, and this `README.md` to the repository's root.
3. Open the repository's **Settings** → **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish the site. The Pages screen will show the live website address.
7. Open that address and test the converter on both desktop and mobile.

## Change the website
Edit the files directly on GitHub (open a file, choose the pencil icon, make changes, and commit), or edit them on your computer and upload the updated files.

## Formula examples
- General estimate on a 4.0 scale: multiplier 25, offset 0.
- General estimate on a 5.0 scale: multiplier 20, offset 0.
- General estimate on a 10.0 scale: multiplier 10, offset 0.

These are proportional estimates, not universal academic conversion policies.
