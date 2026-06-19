"""
SEO Analyzer Module
Handles URL crawling, meta tag extraction, keyword analysis, and technical SEO checks.
"""

import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse, urljoin, urlunparse
from urllib.robotparser import RobotFileParser
import re
import time
import json
from datetime import datetime


HEADERS = {
    "User-Agent": "YashSEOBot/1.0 (SEO Audit Tool by Yash Jain; +https://github.com/yashjain)",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Accept-Encoding": "gzip, deflate",
    "Connection": "keep-alive",
}


def fetch_page(url, timeout=10):
    """Fetch a web page and return response object with timing."""
    try:
        start = time.time()
        response = requests.get(url, headers=HEADERS, timeout=timeout, allow_redirects=True)
        load_time = round((time.time() - start) * 1000, 2)  # ms
        return response, load_time, None
    except requests.exceptions.ConnectionError:
        return None, 0, "Connection refused or DNS resolution failed"
    except requests.exceptions.Timeout:
        return None, 0, "Request timed out after 10 seconds"
    except requests.exceptions.TooManyRedirects:
        return None, 0, "Too many redirects"
    except Exception as e:
        return None, 0, str(e)


def analyze_meta_tags(soup, url):
    """Extract and score all meta tags for SEO."""
    results = {}
    issues = []
    score = 100

    # --- TITLE ---
    title_tag = soup.find("title")
    if title_tag and title_tag.text.strip():
        title = title_tag.text.strip()
        title_len = len(title)
        results["title"] = title
        results["title_length"] = title_len
        if title_len < 30:
            issues.append({"type": "warning", "msg": f"Title too short ({title_len} chars). Recommended: 50–60 chars."})
            score -= 10
        elif title_len > 60:
            issues.append({"type": "warning", "msg": f"Title too long ({title_len} chars). Google truncates after ~60 chars."})
            score -= 5
        else:
            results["title_status"] = "optimal"
    else:
        results["title"] = None
        issues.append({"type": "error", "msg": "Missing <title> tag. Critical SEO issue."})
        score -= 25

    # --- META DESCRIPTION ---
    desc_tag = soup.find("meta", attrs={"name": "description"})
    if desc_tag and desc_tag.get("content"):
        desc = desc_tag["content"].strip()
        desc_len = len(desc)
        results["meta_description"] = desc
        results["meta_description_length"] = desc_len
        if desc_len < 50:
            issues.append({"type": "warning", "msg": f"Meta description too short ({desc_len} chars). Aim for 150–160."})
            score -= 8
        elif desc_len > 160:
            issues.append({"type": "warning", "msg": f"Meta description too long ({desc_len} chars). Google may truncate."})
            score -= 5
    else:
        results["meta_description"] = None
        issues.append({"type": "error", "msg": "Missing meta description. Affects CTR in search results."})
        score -= 15

    # --- CANONICAL ---
    canonical = soup.find("link", attrs={"rel": "canonical"})
    results["canonical"] = canonical["href"] if canonical else None
    if not canonical:
        issues.append({"type": "warning", "msg": "No canonical URL defined. Risk of duplicate content issues."})
        score -= 5

    # --- ROBOTS META ---
    robots_meta = soup.find("meta", attrs={"name": "robots"})
    results["robots_meta"] = robots_meta["content"] if robots_meta else "index, follow (default)"
    if robots_meta and "noindex" in robots_meta.get("content", "").lower():
        issues.append({"type": "error", "msg": "Page is set to NOINDEX. Search engines will not index this page."})
        score -= 30

    # --- VIEWPORT ---
    viewport = soup.find("meta", attrs={"name": "viewport"})
    results["viewport"] = viewport["content"] if viewport else None
    if not viewport:
        issues.append({"type": "error", "msg": "Missing viewport meta tag. Page is not mobile-friendly."})
        score -= 10

    # --- OPEN GRAPH ---
    og_tags = {}
    for og in soup.find_all("meta", attrs={"property": re.compile(r"^og:")}):
        og_tags[og.get("property")] = og.get("content")
    results["open_graph"] = og_tags
    if not og_tags:
        issues.append({"type": "warning", "msg": "No Open Graph tags found. Social sharing previews will be generic."})
        score -= 5

    # --- TWITTER CARDS ---
    twitter_tags = {}
    for tw in soup.find_all("meta", attrs={"name": re.compile(r"^twitter:")}):
        twitter_tags[tw.get("name")] = tw.get("content")
    results["twitter_card"] = twitter_tags

    # --- HREFLANG ---
    hreflang = soup.find_all("link", attrs={"hreflang": True})
    results["hreflang"] = [{"lang": t.get("hreflang"), "href": t.get("href")} for t in hreflang]

    return results, issues, max(score, 0)


def analyze_headings(soup):
    """Analyze heading structure (H1–H6) for SEO."""
    headings = {}
    issues = []
    score = 100

    for i in range(1, 7):
        tags = soup.find_all(f"h{i}")
        headings[f"h{i}"] = [t.get_text(strip=True) for t in tags]

    h1_count = len(headings.get("h1", []))
    if h1_count == 0:
        issues.append({"type": "error", "msg": "No H1 tag found. Every page should have exactly one H1."})
        score -= 20
    elif h1_count > 1:
        issues.append({"type": "warning", "msg": f"Multiple H1 tags ({h1_count}). Use only one H1 per page."})
        score -= 10

    if not headings.get("h2"):
        issues.append({"type": "warning", "msg": "No H2 tags found. Use H2s to structure your content."})
        score -= 5

    return headings, issues, max(score, 0)


def analyze_images(soup, base_url):
    """Check image SEO: alt tags, size hints, lazy loading."""
    images = []
    issues = []
    score = 100
    missing_alt = 0

    for img in soup.find_all("img"):
        src = img.get("src", "")
        alt = img.get("alt")
        lazy = img.get("loading") == "lazy"
        width = img.get("width")
        height = img.get("height")

        if src and not src.startswith("data:"):
            full_src = urljoin(base_url, src)
        else:
            full_src = src

        image_info = {
            "src": full_src[:80] + "..." if len(full_src) > 80 else full_src,
            "alt": alt if alt is not None else "MISSING",
            "lazy_loading": lazy,
            "has_dimensions": bool(width and height),
        }
        images.append(image_info)

        if alt is None:
            missing_alt += 1
        elif alt == "":
            pass  # decorative image, acceptable

    if missing_alt > 0:
        issues.append({"type": "warning", "msg": f"{missing_alt} image(s) missing alt text. Hurts accessibility and image SEO."})
        score -= min(missing_alt * 3, 20)

    return images[:20], issues, max(score, 0)  # cap at 20 images in report


def analyze_links(soup, base_url):
    """Analyze internal and external links."""
    parsed_base = urlparse(base_url)
    internal_links = []
    external_links = []
    issues = []
    score = 100

    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        text = a.get_text(strip=True)
        rel = a.get("rel", [])

        if not href or href.startswith("#") or href.startswith("javascript:") or href.startswith("mailto:"):
            continue

        full_url = urljoin(base_url, href)
        parsed = urlparse(full_url)

        link_data = {
            "url": full_url[:100],
            "text": text[:60] if text else "[no anchor text]",
            "rel": " ".join(rel) if rel else "follow",
            "nofollow": "nofollow" in rel,
        }

        if parsed.netloc == parsed_base.netloc:
            internal_links.append(link_data)
        else:
            external_links.append(link_data)

    if len(internal_links) == 0:
        issues.append({"type": "warning", "msg": "No internal links found. Internal linking helps distribute PageRank."})
        score -= 10

    notext_links = [l for l in internal_links + external_links if l["text"] == "[no anchor text]"]
    if notext_links:
        issues.append({"type": "warning", "msg": f"{len(notext_links)} link(s) have no anchor text. Add descriptive anchors."})
        score -= min(len(notext_links) * 2, 10)

    return {
        "internal": internal_links[:15],
        "external": external_links[:15],
        "internal_count": len(internal_links),
        "external_count": len(external_links),
    }, issues, max(score, 0)


def analyze_keyword_density(soup, keyword):
    """Calculate keyword density and TF analysis."""
    # Remove script and style content
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()

    text = soup.get_text(separator=" ").lower()
    words = re.findall(r'\b[a-z]{2,}\b', text)
    total_words = len(words)

    if not keyword or total_words == 0:
        return {"total_words": total_words, "keyword": keyword, "count": 0, "density": 0, "top_words": []}

    kw = keyword.lower().strip()
    kw_words = kw.split()
    kw_count = 0

    if len(kw_words) == 1:
        kw_count = words.count(kw)
    else:
        # phrase matching
        text_str = " ".join(words)
        kw_count = text_str.count(kw)

    density = round((kw_count / total_words) * 100, 2) if total_words > 0 else 0

    # Word frequency (stop words removed)
    stop_words = {"the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
                  "of", "with", "by", "from", "is", "was", "are", "were", "be", "been",
                  "has", "have", "had", "do", "does", "did", "will", "would", "could",
                  "should", "may", "might", "it", "its", "this", "that", "these", "those",
                  "as", "not", "no", "so", "if", "we", "you", "he", "she", "they", "i"}
    freq = {}
    for w in words:
        if w not in stop_words and len(w) > 3:
            freq[w] = freq.get(w, 0) + 1
    top_words = sorted(freq.items(), key=lambda x: x[1], reverse=True)[:15]

    kw_status = "optimal" if 0.5 <= density <= 2.5 else ("low" if density < 0.5 else "stuffing risk")

    return {
        "total_words": total_words,
        "keyword": kw,
        "count": kw_count,
        "density": density,
        "density_status": kw_status,
        "top_words": [{"word": w, "count": c} for w, c in top_words],
    }


def check_robots_txt(base_url):
    """Fetch and analyze robots.txt."""
    parsed = urlparse(base_url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    result = {"url": robots_url, "exists": False, "content": None, "sitemap_declared": False, "issues": []}

    try:
        resp = requests.get(robots_url, headers=HEADERS, timeout=8)
        if resp.status_code == 200:
            result["exists"] = True
            result["content"] = resp.text[:2000]
            result["sitemap_declared"] = "sitemap:" in resp.text.lower()
            if not result["sitemap_declared"]:
                result["issues"].append("Sitemap not declared in robots.txt")
        else:
            result["issues"].append(f"robots.txt returned HTTP {resp.status_code}")
    except Exception as e:
        result["issues"].append(f"Could not fetch robots.txt: {str(e)}")

    return result


def check_sitemap(base_url):
    """Check for XML sitemap."""
    parsed = urlparse(base_url)
    candidates = [
        f"{parsed.scheme}://{parsed.netloc}/sitemap.xml",
        f"{parsed.scheme}://{parsed.netloc}/sitemap_index.xml",
        f"{parsed.scheme}://{parsed.netloc}/sitemap/sitemap.xml",
    ]
    result = {"exists": False, "url": None, "url_count": 0, "issues": []}

    for candidate in candidates:
        try:
            resp = requests.get(candidate, headers=HEADERS, timeout=8)
            if resp.status_code == 200 and ("xml" in resp.headers.get("content-type", "") or "<url>" in resp.text):
                result["exists"] = True
                result["url"] = candidate
                result["url_count"] = resp.text.count("<url>")
                break
        except Exception:
            continue

    if not result["exists"]:
        result["issues"].append("No XML sitemap found at standard locations.")

    return result


def check_ssl(url):
    """Check if HTTPS is used."""
    parsed = urlparse(url)
    return {
        "uses_https": parsed.scheme == "https",
        "issue": None if parsed.scheme == "https" else "Site is not using HTTPS. Google uses HTTPS as a ranking signal."
    }


def check_page_speed_estimate(load_time_ms, soup):
    """Estimate page speed signals based on DOM analysis."""
    issues = []
    score = 100

    # Render-blocking resources
    render_blocking_scripts = soup.find_all("script", src=True)
    blocking = [s for s in render_blocking_scripts if not s.get("defer") and not s.get("async")]
    if blocking:
        issues.append({"type": "warning", "msg": f"{len(blocking)} render-blocking script(s) without defer/async."})
        score -= min(len(blocking) * 5, 20)

    # CSS in head
    css_links = soup.find_all("link", rel="stylesheet")
    if len(css_links) > 5:
        issues.append({"type": "warning", "msg": f"{len(css_links)} CSS stylesheets found. Consider combining."})
        score -= 5

    # Load time scoring
    if load_time_ms > 3000:
        issues.append({"type": "error", "msg": f"Page load time {load_time_ms}ms exceeds 3s. Core Web Vitals impact."})
        score -= 25
    elif load_time_ms > 1500:
        issues.append({"type": "warning", "msg": f"Page load time {load_time_ms}ms. Target under 1500ms for good LCP."})
        score -= 10
    else:
        issues.append({"type": "good", "msg": f"Page load time {load_time_ms}ms — within acceptable range."})

    # Inline styles (performance anti-pattern)
    inline_styles = soup.find_all(style=True)
    if len(inline_styles) > 10:
        issues.append({"type": "warning", "msg": f"{len(inline_styles)} elements with inline styles. Move to external CSS."})

    return issues, max(score, 0)


def generate_sitemap_xml(urls, base_url):
    """Generate an XML sitemap for given URLs."""
    today = datetime.utcnow().strftime("%Y-%m-%d")
    xml_lines = ['<?xml version="1.0" encoding="UTF-8"?>',
                 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url in urls:
        xml_lines.append(f"""  <url>
    <loc>{url}</loc>
    <lastmod>{today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>""")
    xml_lines.append("</urlset>")
    return "\n".join(xml_lines)


def full_audit(url, keyword=""):
    """Run a complete SEO audit on a given URL."""
    report = {
        "url": url,
        "audited_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "keyword": keyword,
        "overall_score": 0,
        "scores": {},
        "sections": {},
        "all_issues": [],
    }

    # 1. Fetch page
    response, load_time, error = fetch_page(url)
    if error or response is None:
        report["error"] = error or "Failed to fetch page"
        return report

    report["http_status"] = response.status_code
    report["load_time_ms"] = load_time
    report["final_url"] = response.url
    report["content_type"] = response.headers.get("content-type", "unknown")
    report["content_size_kb"] = round(len(response.content) / 1024, 2)

    # Security headers
    sec_headers = {}
    for h in ["X-Frame-Options", "X-Content-Type-Options", "Strict-Transport-Security",
              "Content-Security-Policy", "Referrer-Policy"]:
        sec_headers[h] = response.headers.get(h, "MISSING")
    report["sections"]["security_headers"] = sec_headers

    # 2. Parse HTML
    soup = BeautifulSoup(response.content, "lxml")

    # 3. SSL
    ssl_info = check_ssl(url)
    report["sections"]["ssl"] = ssl_info
    if not ssl_info["uses_https"]:
        report["all_issues"].append({"type": "error", "msg": ssl_info["issue"]})

    # 4. Meta Tags
    meta, meta_issues, meta_score = analyze_meta_tags(soup, url)
    report["sections"]["meta_tags"] = meta
    report["all_issues"].extend(meta_issues)
    report["scores"]["meta_tags"] = meta_score

    # 5. Headings
    headings, heading_issues, heading_score = analyze_headings(soup)
    report["sections"]["headings"] = headings
    report["all_issues"].extend(heading_issues)
    report["scores"]["headings"] = heading_score

    # 6. Images
    images, img_issues, img_score = analyze_images(soup, url)
    report["sections"]["images"] = images
    report["sections"]["image_count"] = len(images)
    report["all_issues"].extend(img_issues)
    report["scores"]["images"] = img_score

    # 7. Links
    links, link_issues, link_score = analyze_links(soup, url)
    report["sections"]["links"] = links
    report["all_issues"].extend(link_issues)
    report["scores"]["links"] = link_score

    # 8. Keyword Density
    kw_data = analyze_keyword_density(BeautifulSoup(response.content, "lxml"), keyword)
    report["sections"]["keyword_density"] = kw_data

    # 9. Robots.txt
    report["sections"]["robots_txt"] = check_robots_txt(url)

    # 10. Sitemap
    report["sections"]["sitemap"] = check_sitemap(url)

    # 11. Page Speed Estimate
    speed_issues, speed_score = check_page_speed_estimate(load_time, soup)
    report["sections"]["page_speed"] = {"load_time_ms": load_time, "issues": speed_issues}
    report["scores"]["page_speed"] = speed_score

    # Structured Data
    schema_tags = soup.find_all("script", attrs={"type": "application/ld+json"})
    report["sections"]["structured_data"] = {
        "found": len(schema_tags),
        "schemas": [s.get_text(strip=True)[:200] for s in schema_tags],
    }
    if not schema_tags:
        report["all_issues"].append({"type": "warning", "msg": "No Schema.org structured data found. Rich snippets not possible."})

    # Overall Score
    scores = list(report["scores"].values())
    report["overall_score"] = round(sum(scores) / len(scores)) if scores else 0

    return report
