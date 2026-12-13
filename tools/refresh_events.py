"""Collect public event titles and canonical links for the static build."""
from datetime import datetime, timedelta
from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

OUTPUT = Path(__file__).resolve().parents[1] / "src/_content/events.json"
CALENDAR = "https://www.jewishfederationcny.org/community-calendar"
TODAY = datetime.now(ZoneInfo("America/New_York")).date()


class Calendar(HTMLParser):
    def __init__(self, month):
        super().__init__()
        self.month = month
        self.day = None
        self.events = []
        self.reading_day = False
        self.in_month = False
        self.confirmed = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'input' and a.get('name') == 'month_year':
            self.confirmed = a.get('value') == self.month.strftime('%b %Y')
        if tag == 'p' and a.get('class') == 'day':
            self.reading_day = True
        if tag != 'a' or not self.in_month or 'event' not in a.get('class','').split():
            return
        title, url = a.get('title',''), a.get('href','')
        if not title or not url.startswith(CALENDAR+'/') or any(word in title.lower() for word in ('board of','meeting','board meeting','committee meeting','in session','campaign','callbacks','closed','staff meeting')):
            return
        if self.day >= TODAY:
            self.events.append(dict(date=str(self.day), title=title, url=url))

    def handle_data(self, data):
        if not self.reading_day or not data.strip().isdigit():
            return
        self.reading_day = False
        day = int(data)
        if day == 1:
            self.in_month = self.day is None
        if self.in_month:
            self.day = self.month.replace(day=day)


def refresh():
    current = TODAY.replace(day=1)
    events = []
    for month in (current, (current+timedelta(days=32)).replace(day=1)):
        parser = Calendar(month)
        try:
            url = CALENDAR if month == current else CALENDAR + month.strftime('/month/grid/%Y/%m/01')
            parser.feed(subprocess.check_output(["curl", "-fsSL", "--max-time", "12", url], text=True))
            if parser.confirmed:
                events.extend(parser.events)
        except (OSError, ValueError, subprocess.CalledProcessError) as error:
            print('Could not load calendar', month, error)
    if events:
        OUTPUT.write_text(json.dumps(events, ensure_ascii=False, indent=2)+'\n')
    print(len(events),'upcoming events. Existing calendar kept if unavailable.')


if __name__ == '__main__':
    refresh()
