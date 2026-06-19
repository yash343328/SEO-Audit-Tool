"""
SEO Audit Tool - Flask Backend
Developed by Yash Jain
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, render_template, request, jsonify
from modules.seo_analyzer import full_audit, generate_sitemap_xml
import json

app = Flask(__name__)
app.secret_key = "seo_audit_yash_jain_2026"


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/audit", methods=["POST"])
def audit():
    """Run full SEO audit on a URL."""
    data = request.get_json()
    url = data.get("url", "").strip()
    keyword = data.get("keyword", "").strip()

    if not url:
        return jsonify({"error": "URL is required"}), 400

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        report = full_audit(url, keyword)
        return jsonify(report)
    except Exception as e:
        return jsonify({"error": f"Audit failed: {str(e)}"}), 500


@app.route("/api/generate-sitemap", methods=["POST"])
def generate_sitemap():
    """Generate XML sitemap from provided URLs."""
    data = request.get_json()
    urls = data.get("urls", [])
    base_url = data.get("base_url", "")

    if not urls:
        return jsonify({"error": "At least one URL is required"}), 400

    xml = generate_sitemap_xml(urls, base_url)
    return jsonify({"sitemap_xml": xml, "url_count": len(urls)})


@app.route("/api/keyword-check", methods=["POST"])
def keyword_check():
    """Quick keyword density check."""
    from modules.seo_analyzer import fetch_page, analyze_keyword_density
    from bs4 import BeautifulSoup

    data = request.get_json()
    url = data.get("url", "").strip()
    keyword = data.get("keyword", "").strip()

    if not url or not keyword:
        return jsonify({"error": "URL and keyword required"}), 400

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    response, load_time, error = fetch_page(url)
    if error or response is None:
        return jsonify({"error": error or "Failed to fetch page"}), 500

    soup = BeautifulSoup(response.content, "lxml")
    result = analyze_keyword_density(soup, keyword)
    return jsonify(result)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print("\n" + "="*55)
    print("  SEO Audit Tool — Developed by Yash Jain")
    print(f"  Running at: http://127.0.0.1:{port}")
    print("="*55 + "\n")
    app.run(debug=False, host="0.0.0.0", port=port)
