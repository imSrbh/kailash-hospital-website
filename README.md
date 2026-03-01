# Kailash Multi Speciality Hospital & E.N.T. Center — Website

Official website for **Kailash Multi Speciality Hospital & E.N.T. Center** (formerly Mobuda Nursing Home), a leading healthcare facility in Banda, Uttar Pradesh.

**Live:** [kailashhospitalbanda.com](https://kailashhospitalbanda.com)

---

## Overview

A fully responsive, multi-page static website built with vanilla HTML, CSS, and JavaScript. Designed to serve patients with quick access to hospital information, services, doctor profiles, and appointment booking via WhatsApp.

### Pages

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Hero, services overview, doctors preview, testimonials, CTA |
| About Us | `about.html` | Hospital heritage, mission & vision, why choose us |
| Services | `services.html` | All departments — surgery, medicine, women & child, emergency, diagnostics |
| E.N.T. Department | `ent-department.html` | Dedicated ENT page with ear/nose/throat/head & neck services |
| Doctors | `doctors.html` | Medical team profiles |
| Contact | `contact.html` | Phone, email, address, inquiry form, Google Maps embed |

### Features

- **Responsive design** — mobile, tablet, and desktop
- **Sticky navigation** with dropdown and emergency call button
- **Scrolling facilities marquee** across all pages
- **Scroll-triggered fade-in animations** (Intersection Observer)
- **Animated stat counters** on the homepage
- **WhatsApp floating button** for instant appointment booking
- **Contact form** with client-side validation and WhatsApp redirect
- **Embedded Google Maps** on the contact page
- **Hindi/English toggle** placeholder (ready for i18n)
- **Accessibility** — ARIA labels, semantic HTML, wheelchair info
- **Social links** — Facebook, Google Maps, JustDial

---

## Quick Start

### Option 1 — Open directly

Open `index.html` in any browser. No build step required.

### Option 2 — Local dev server (Python)

```bash
python3 -m http.server 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

### Option 3 — Docker (recommended for deployment)

```bash
# Build the image
docker build -t kailash-hospital .

# Run the container
docker run -d -p 80:80 --name kailash-hospital kailash-hospital
```

Then visit [http://localhost](http://localhost).

To stop:

```bash
docker stop kailash-hospital
docker rm kailash-hospital
```

### Option 4 — Docker Compose

```bash
docker compose up -d
```

To stop:

```bash
docker compose down
```

---

## Project Structure

```
kailash-hospital-website/
├── index.html              # Homepage
├── about.html              # About Us
├── services.html           # All Services
├── ent-department.html     # E.N.T. Department
├── doctors.html            # Our Doctors
├── contact.html            # Contact Us
├── style.css               # All styles (responsive)
├── script.js               # Interactivity & animations
├── images/
│   ├── logo.png            # Hospital logo
│   ├── hospital-building.png
│   └── hospital-banner.png
├── Dockerfile              # Nginx-based production container
├── docker-compose.yml      # Compose config
├── nginx.conf              # Nginx server configuration
└── README.md
```

---

## Deployment

### Docker / VPS

1. Install Docker on your server.
2. Clone or copy the project files.
3. Run:

```bash
docker compose up -d
```

The site will be served on port **80** via Nginx with gzip compression, caching headers, and security headers pre-configured.

### Static Hosting

Since this is a static site, it can also be deployed to:

- **Netlify** — drag-and-drop the project folder
- **Vercel** — `vercel --prod`
- **GitHub Pages** — push to a `gh-pages` branch
- **AWS S3 + CloudFront**
- **Any web host** — upload all files via FTP/SFTP

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 (semantic) |
| Styling | CSS3 (custom properties, grid, flexbox, animations) |
| Interactivity | Vanilla JavaScript (ES5-compatible) |
| Fonts | [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts |
| Icons | [Font Awesome 6.5](https://fontawesome.com/) |
| Server | Nginx (Alpine) via Docker |

---

## Contact

- **Phone:** +91 86014 75620 / +91 85439 80975
- **Email:** kailshemphig10@gmail.com
- **Address:** HIG-10, 01, Indra Nagar Gate No 1, Chilla Road, Banda, UP 210001
- **Facebook:** [Kailash Hospital Banda](https://www.facebook.com/p/kailash-multi-speciality-hospital-and-ENT-centre-banda-100087263637911/)
- **Google Maps:** [Get Directions](https://maps.app.goo.gl/jXzjiLtLHQtF7kyy6)
- **JustDial:** [Listing](https://www.justdial.com/Banda/Kailash-Multi-Speciality-Hospital-Indra-Nagar-Gate-No-1-Indira-Nagar/9999PX519-X519-180310150033-A9S9_BZDET)

---

&copy; 2026 Kailash Multi Speciality Hospital & E.N.T. Center, Banda. All rights reserved.
