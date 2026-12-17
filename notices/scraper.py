from datetime import date,datetime
from bs4 import BeautifulSoup
import requests

# Scraper for notices
def parse_notices(html_text: str) -> list[dict[str,str | date]]:
    soup = BeautifulSoup(html_text, "html5lib")

    table = soup.find("table", id="announcement")
    if table is None:
        raise ValueError("announcement table not found, IGNOU page layout may have changed")
    tbody = table.find("tbody")
    if tbody is None:
        raise ValueError("tbody not found, IGNOU page layout may have changed")

    notices = []
    for position, tr in enumerate(tbody.find_all("tr", recursive=False), start=1):
        cells = tr.find_all("td", recursive=False)
        if len(cells) != 4:
            print(f"skipped row {position}: expected 4 cells, got {len(cells)}")
            continue

        anchor = cells[2].find("a")
        label = cells[2].find("label", class_="fw-bold")
        heading = cells[2].find("h1", class_="modal-title")
        if anchor is None or label is None or heading is None or not anchor.get("data-bs-target"):
            print(f"skipped row {position}: missing notice parts")
            continue

        try:
            posted_on = datetime.strptime(cells[3].get_text(strip=True), "%d-%m-%Y").date()
        except ValueError:
            print(f"skipped row {position}: bad date")
            continue

        notices.append({
            "notice_id": anchor["data-bs-target"].lstrip("#"),
            "issuer": cells[1].get_text(strip=True),
            "category": label.get_text(strip=True).rstrip(":"),
            "title": heading.get_text(strip=True),
            "posted_on": posted_on,
        })

    return notices: list[dict[str,str | date]]

# Live Fetch
def live_fetch() -> str:
    headers = {
        "User-Agent": "deadlineDesk (student project)",}
    URL = "https://www.ignou.ac.in/announcements/0?nav=6"
    try:
        res = requests.get(URL, headers=headers, timeout=(5,60))
    except requests.ConnectTimeout:
        raise requests.ConnectTimeout
    except  requests.exceptions.ConnectionError:
        raise requests.exceptions.ConnectionError
    except requests.ReadTimeout:
        raise requests.ReadTimeout
    html_text = res.text
    return html_text
