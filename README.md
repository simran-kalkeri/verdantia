# Verdantia: Smart City Railway Network Project

**Verdantia** is a static website for a *Design and Analysis of Algorithms (DAA)* course project at KLE Technological University. The team planned a fictional city, Verdantia, near the Malaprabha river. They designed its railway network, then used classic algorithms and data structures to solve its problems: supply-chain routing, fare calculation, security, route planning, train scheduling and a lost-and-found system. The site presents the city blueprint, the business cases, a budget, links to the UN Sustainable Development Goals, a complexity analysis and reflections.

**Team site:** [geeky-rish.github.io/proj-verdantia.github.io](https://geeky-rish.github.io/proj-verdantia.github.io/). This was a four-person team project, and that is the team's shared site. This repository is my copy of the course portfolio.

[![Deploy static content to Pages](https://github.com/simran-kalkeri/verdantia/actions/workflows/static.yml/badge.svg)](https://github.com/simran-kalkeri/verdantia/actions/workflows/static.yml)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/Hosted_on-GitHub_Pages-222222?logo=github&logoColor=white)

## Table of Contents

- [Features](#features)
- [Demo / Screenshots](#demo--screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Roadmap / Future Improvements](#roadmap--future-improvements)
- [License](#license)
- [Contact / Author](#contact--author)

## Features

The home page is a playable model of the city. It opens on the team's hand-drawn plan, and a 3D city grows out of it. Tap any of the 27 stations and the train finds the shortest way there with Dijkstra's algorithm. Further down you can lay the metro with Prim's algorithm (it gives back the network the team drew: 26 links, 69 km), sort a departure board, store names in hashed lockers, search the lost and found, and see the budget as a skyline.

The original course pages are linked from its footer and share a navigation bar.

| Page | What it covers |
|------|----------------|
| **Home** (`index.html`) | The city model, the railway cases as things to try, and the budget |
| **Course Project** (`course.html`) | Problem statement, causes of the railway problems, the evaluation method (Analytic Hierarchy Process), the selected cases, brainstormed ideas and reference links |
| **Business Case Studies** (`Business.html`) | Six business cases with owners and the algorithm planned for each |
| **SDG** (`sdg.html`) | Links to SDG 9 (Industry, Innovation & Infrastructure), SDG 11 (Sustainable Cities) and SDG 13 (Climate Action) |
| **Budget** (`budget.html`) | City overview, jobs, population, revenue model, sustainability measures and the sector budget |
| **Technical Aspects** (`technical.html`) | Time and space complexity of each algorithm, plus scalability and performance notes |
| **Blueprint** (`blueprint.html`, linked from Home) | City plan and railway network maps, and a **27 × 27 station distance matrix** (km) |
| **Reflections** (`reflections.html`) | Theory and course-project reflections (linked documents) and future improvements |

### Project content highlights

**Business cases and algorithms**

| # | Business case | Planned tools / algorithms |
|---|---------------|----------------------------|
| 1 | Improved supply chain network | Dijkstra's |
| 2 | Fare calculation for passengers | Dijkstra's |
| 3 | Enhancement of security | Hash tables |
| 4 | Route planning | Prim's (Kruskal's also analysed) |
| 5 | Scheduling of trains | Sorting |
| 6 | Lost and Found department | Brute-force string search, file management system |

The cases were chosen with the **Analytic Hierarchy Process (AHP)**, scoring each idea on impact, feasibility, cost-effectiveness and innovation.

**Complexity analysis (from `technical.html`)**

| Algorithm | Time | Space |
|-----------|------|-------|
| Dijkstra's | O(V²) with adjacency matrix, O((V+E) log V) with min-heap | O(V+E) |
| Hash tables | O(1) average, O(n) worst | O(n) |
| Kruskal's | O(E log V) | O(E+V) |
| Prim's | O((V+E) log V) | O(V+E) |
| Sorting | O(n log n) | O(n) merge sort, O(log n) quick sort |
| Brute-force string search | O(nm) | O(1) |

**City budget (from `budget.html`)**: the proposed budget is ₹78,300 crore a year, rising 2% each year, for an initial population of about 20 lakh. The largest items are residential (₹25,000 cr), education, sports, arts and culture (₹21,000 cr), health (₹10,000 cr) and public transport (₹7,000 cr).

## Demo / Screenshots

**Team site:** https://geeky-rish.github.io/proj-verdantia.github.io/

**This repository's copy:** https://simran-kalkeri.github.io/verdantia/ (deployed by the GitHub Pages workflow)

Hand-drawn city plan of Verdantia:

![Verdantia city plan](city.jpg)

Railway network with numbered stations and distances between them (the source of the blueprint's distance matrix):

![Verdantia railway network](metro%20%281%29.jpg)

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | HTML5, CSS3, vanilla JavaScript, Three.js (the city on the home page), Typed.js, Font Awesome, Feather Icons, Google Fonts (Poppins) |
| **Backend** | Not applicable (static site) |
| **Database** | Not applicable |
| **Tools & DevOps** | GitHub Actions → GitHub Pages (`.github/workflows/static.yml`) |

## Project Structure

```
verdantia/
├── .github/workflows/static.yml   # Deploys the repo root to GitHub Pages on push to main
├── index.html                       # Home: the city model
├── assets/plan.js                   # Station positions and distances, Dijkstra and Prim
├── assets/city.js                   # The 3D city that grows out of the plan
├── assets/app.js, style.css         # Everything else on the home page
├── assets/plan.webp                 # The hand-drawn plan, cleaned up from city.jpg
├── course.html     + course.css     # Course project, AHP, references
├── Business.html   + business.css   # Business case table
├── sdg.html        + sdg.css        # Sustainable Development Goals
├── budget.html     + budget.css     # City overview and budget
├── technical.html  + technical.css  # Complexity, scalability, performance
├── blueprint.html  + blueprint.css  # City / railway maps and distance matrix
├── reflections.html                 # Reflections (styled with technical.css)
├── reflection.css                   # Holds an older copy of the reflections page markup, not CSS
├── city.jpg, metro (1).jpg          # City plan and railway network photos
└── Simran.jpg                       # Author photo
```

## Installation & Setup

No build step or dependencies are needed.

```bash
git clone https://github.com/simran-kalkeri/verdantia.git
cd verdantia
```

Then serve the folder locally (the home page uses JavaScript modules, so opening the file directly won't work):

```bash
python -m http.server 8000
# open http://localhost:8000
```

There are no environment variables. Icons, fonts, Typed.js and the blueprint images load from CDNs or external image hosts, so you need an internet connection to see the pages fully.

## Usage

Use the navigation bar to move between sections. The **Blueprint** page is linked from the **Home** page footer. The **Reflections** page links to the team's theory and course-project documents.

## Testing

There are no automated tests (this is a static content site). To check by hand:

- Open every page and click each navigation link.
- Resize the window to mobile width and check that the menu toggle works.
- After a push to `main`, check that the **Deploy static content to Pages** workflow passed in the Actions tab.

## Deployment

Deployment is automatic: `.github/workflows/static.yml` uploads the whole repository as a Pages artifact and deploys it to GitHub Pages on every push to `main`. You can also run it by hand with `workflow_dispatch`. To use it in a fork, enable **Settings → Pages → Source: GitHub Actions**.

## Contributing

1. Fork the repo and create a branch: `git checkout -b fix/your-change`.
2. Keep to the existing pattern of one HTML file and one CSS file per page.
3. Preview locally, then open a pull request describing the change. Screenshots help for visual changes.

## Roadmap / Future Improvements

Small fixes found in the current files:

- Make nav links match file names. `course.html`, `budget.html` and `sdg.html` link to `business.html`, but the file is `Business.html`, and GitHub Pages URLs are case-sensitive.
- Remove the reference to the missing `script.js` in `blueprint.html`, and set a real profile image in `index.html` (it currently uses `src="#"`; `Simran.jpg` is in the repo).
- Turn `reflection.css` into real CSS (or remove it), and fix the "Techincal" typo in some nav bars.
- Host the blueprint images in the repo instead of on an external image host. Also replace the `source.unsplash.com` background in `budget.css`, a service that may no longer return images.
- From the site's own future-work notes: further algorithm optimisation, machine learning for predictive modelling, and advanced data structures for faster data processing.

## License

No license has been chosen for this project yet, so all rights are reserved by the author. Open an issue if you'd like to use it.

## Contact / Author

**Simran Kalkeri**: GitHub [@simran-kalkeri](https://github.com/simran-kalkeri) · [LinkedIn](https://www.linkedin.com/in/simran-kalkeri/)

Course project team (as listed on the site): Simran Kalkeri, Rishi P Kulkarni, Amaanali Doddamani and Sparsh S Naik. Course: Design and Analysis of Algorithms, KLE Technological University.
