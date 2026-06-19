# ⚡ SEO Audit Tool

> A complete, production-ready **Technical SEO Audit Dashboard** built with Python, Flask, BeautifulSoup4, and lxml — crawls any public URL and delivers a full on-page SEO analysis with a scored report.

![SEO Audit Tool Preview](Images/Preview.png)
![SEO Audit Tool Preview](Images/Preview2.png)
![SEO Audit Tool Preview](Images/Preview3.png)
![SEO Audit Tool Preview](Images/Preview4.png)
![SEO Audit Tool Preview](Images/Preview5.png)

---

## 📌 Repository Info

| Field | Details |
|---|---|
| **Name** | `seo-audit-tool` |
| **Description** | A full-stack Technical SEO Audit Tool built with Python & Flask — crawls URLs, analyzes meta tags, headings, keywords, links, structured data, and page speed signals. |
| **Topics / Tags** | `seo` `python` `flask` `beautifulsoup4` `lxml` `web-crawler` `technical-seo` `keyword-density` `sitemap-generator` `seo-audit` |
| **Visibility** | Public |

---

## 🖥️ Preview

### Full SEO Audit Dashboard
![Full Audit Dashboard](Preview.png)

### SEO Score & Issues Panel
![Score Ring and Issues](Preview2.png)

### Meta Tags & Heading Analysis
![Meta Tags Analysis](Preview3.png)

### Keyword Density Analyzer
![Keyword Density Tab](Preview4.png)

### XML Sitemap Generator
![Sitemap Generator Tab](Preview5.png)

---

## ✨ Features

- 🔍 **Full SEO Audit** — Crawl any public URL and get an overall SEO score (0–100) with categorized issues
- 🏷️ **Meta Tag Analyzer** — Title, description, canonical, viewport, Open Graph, Twitter Cards, hreflang
- 📋 **Heading Structure** — H1–H6 hierarchy check with duplicate/missing H1 warnings
- 🔑 **Keyword Density Analyzer** — TF analysis, density %, top word frequency bar chart
- 🔗 **Link Audit** — Internal vs external links, nofollow detection, anchor text quality check
- 🖼️ **Image SEO** — Alt text, lazy loading, and dimension attribute validation
- ⚙️ **Technical SEO** — HTTPS, HTTP status, robots.txt, XML sitemap, security headers check
- 📊 **Structured Data** — Schema.org / JSON-LD detection for rich snippet eligibility
- ⚡ **Page Speed Signals** — Real load time measurement, render-blocking script detection
- 🗺️ **XML Sitemap Generator** — Generate Google Search Console-ready sitemaps instantly

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.9+, Flask 3.0 |
| **HTML Parsing** | BeautifulSoup4 + lxml |
| **HTTP Crawling** | requests (custom User-Agent: YashSEOBot/1.0) |
| **URL Handling** | urllib (stdlib) — URL parsing, normalization, robots.txt |
| **Pattern Matching** | re (stdlib) — keyword density, meta tag extraction |
| **Frontend** | Vanilla JavaScript, CSS Custom Properties |
| **Templating** | Jinja2 (via Flask) |

---

## 📁 Project Structure

```
seo_audit_tool/
├── app.py                  ← Flask app & REST API routes
├── images/
│   ├── Preview.png
│   ├── Preview2.png
│   ├── Preview3.png
│   ├── Preview4.png
│   └── Preview5.png
├── requirements.txt        ← Python dependencies
├── modules/
│   ├── __init__.py
│   └── seo_analyzer.py     ← Core SEO analysis engine (500+ lines)
├── templates/
│   └── index.html          ← Dashboard UI (Jinja2)
└── static/
    ├── css/
    │   └── style.css       ← Dark theme, CSS variables
    └── js/
        └── main.js         ← Frontend logic & API calls
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.9 or higher
- pip

### Installation & Run

```bash
# 1. Clone the repository
git clone https://github.com/your-username/seo-audit-tool.git
cd seo-audit-tool/seo_audit_tool

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the Flask server
python app.py
```

### Open in Browser

```
http://127.0.0.1:5000
```

> ✅ That's it — no database, no environment variables, no extra config needed.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/audit` | Run full SEO audit on a URL |
| `POST` | `/api/keyword-check` | Standalone keyword density check |
| `POST` | `/api/generate-sitemap` | Generate XML sitemap from URL list |

### Example Request

```bash
curl -X POST http://127.0.0.1:5000/api/audit \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "keyword": "seo audit"}'
```

### Example Response (truncated)

```json
{
  "url": "https://example.com",
  "overall_score": 74,
  "http_status": 200,
  "load_time_ms": 312.5,
  "scores": {
    "meta_tags": 85,
    "headings": 75,
    "images": 100,
    "links": 90,
    "page_speed": 100
  },
  "all_issues": [
    { "type": "warning", "msg": "No Open Graph tags found." },
    { "type": "warning", "msg": "No Schema.org structured data found." }
  ]
}
```

---

## 📊 How the SEO Score Works

Each audit module independently scores a dimension of the page (0–100):

```
Overall Score = Average of [ Meta Tags Score + Headings Score + Images Score + Links Score + Page Speed Score ]
```

| Score Range | Grade | Meaning |
|---|---|---|
| 80 – 100 | 🟢 Good | Well-optimized page |
| 50 – 79 | 🟡 Needs Work | Several issues to fix |
| 0 – 49 | 🔴 Poor | Critical SEO problems |

---

## 📝 Keyword Density Guidelines

The tool evaluates keyword density against industry-standard thresholds:

| Density | Status |
|---|---|
| < 0.5% | 🟡 Low — increase keyword usage |
| 0.5% – 2.5% | 🟢 Optimal — good balance |
| > 2.5% | 🔴 Keyword Stuffing Risk — Google may penalize |

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Developed with ❤️ by Yash Jain**

*MCA Graduate · Python Developer · SEO Enthusiast*

*June 2026*

</div>
