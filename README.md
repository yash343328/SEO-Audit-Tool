# SEO Audit Tool
### Developed by Yash Jain | June 2026

A complete, production-ready Technical SEO Audit Tool built using real SEO technologies:
**Python · Flask · BeautifulSoup4 · lxml · requests**

---

## 🚀 Features

| Feature | Description |
|---|---|
| **Full SEO Audit** | Crawl any URL and get a complete audit with an overall SEO score |
| **Meta Tag Analyzer** | Title, description, canonical, viewport, OG tags, Twitter cards, hreflang |
| **Heading Structure** | H1–H6 analysis with warnings for missing or duplicate H1 |
| **Keyword Density** | TF analysis, density percentage, top word frequency |
| **Link Audit** | Internal vs external links, nofollow detection, anchor text quality |
| **Image SEO** | Alt text, lazy loading, dimensions check |
| **Technical SEO** | HTTPS, HTTP status, robots.txt, XML sitemap, security headers |
| **Structured Data** | Schema.org / JSON-LD detection |
| **Page Speed Signals** | Load time, render-blocking scripts, Core Web Vitals hints |
| **Keyword Analyzer Tab** | Standalone keyword density checker with bar chart |
| **Sitemap Generator** | Generate valid XML sitemaps ready for Google Search Console |

---

## 🛠️ Technologies Used

- **Python 3.9+** — Core backend language
- **Flask 3.0** — Web framework / REST API server
- **BeautifulSoup4** — HTML parsing and DOM traversal
- **lxml** — Fast HTML/XML parser (used as BS4 parser)
- **requests** — HTTP client for crawling pages
- **urllib (stdlib)** — URL parsing, robots.txt reading
- **re (stdlib)** — Regex for keyword matching
- **JavaScript (Vanilla)** — Frontend interactivity
- **CSS Custom Properties** — Theming system

---

## ⚙️ How to Run Locally

### Step 1: Make sure Python is installed
```
python --version   # Should be 3.9 or higher
```

### Step 2: (Recommended) Create a virtual environment
```bash
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate
```

### Step 3: Install dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Run the Flask app
```bash
python app.py
```

### Step 5: Open in browser
```
http://127.0.0.1:5000
```

---

## 📁 Project Structure

```
seo_audit_tool/
├── app.py                  ← Flask app (main entry point)
├── requirements.txt        ← Python dependencies
├── modules/
│   ├── __init__.py
│   └── seo_analyzer.py     ← Core SEO analysis engine
├── templates/
│   └── index.html          ← Main dashboard (Jinja2)
└── static/
    ├── css/
    │   └── style.css       ← Dashboard styles
    └── js/
        └── main.js         ← Frontend logic
```

---

## 🔍 How the Audit Works

1. **Fetch** — The tool sends an HTTP GET request using a custom User-Agent (YashSEOBot/1.0)
2. **Parse** — BeautifulSoup + lxml parses the HTML DOM
3. **Analyze** — Each module extracts and scores a different SEO dimension
4. **Score** — An overall SEO score (0–100) is calculated as the average of all module scores
5. **Report** — Results are returned as JSON and rendered in the browser

---

## 📝 Notes

- This tool audits pages that are **publicly accessible**
- For pages behind login or on localhost, the crawler cannot reach them
- The load time shown is a **real network measurement** (not estimated)
- Keyword density analysis strips stop words automatically

---

*Developed by Yash Jain — MCA Graduate · SEO & Backend Developer*
*Built for interview demonstration: June 2026*
