"""Count qualified, received inquiries by source without reading an inbox.

Supply one original subject per qualified inquiry on stdin. Emit aggregate totals
only. No addresses, subjects or message bodies are saved. See README for scope.
"""
from collections import Counter
import csv
import sys

# Include the earlier subject lines used by each interactive project.
SOURCES = {
    "The Callback": ("The Callback /", "Training production inquiry"),
    "The Red Folder": ("The Red Folder /",),
    "Isla House": ("Isla House /",),
    "HABI PAIR 64": ("HABI PAIR 64 /", "Product launch inquiry", "Product film inquiry"),
    "Last Boat Home": ("Last Boat Home /", "Media Lab · "),
    "NVIDIA": ("NVIDIA case study /",),
    "RECON": ("RECON case study /",),
    "Training": ("Training pilot /", "Field training pilot"),
    "Production": ("Film services /", "Animation and video production", "Independent short /"),
    "Operations": ("Workflow services /", "Content and workflow design"),
    "Campaigns": ("Campaign services /", "Agency services /", "Campaign management or a fractional role"),
    "Workflow tools": ("Systems Lab · ",)
}


def count(subjects):
    totals = Counter()
    for line in subjects:
        subject = line.strip()
        if subject:
            key = next((name for name, starts in SOURCES.items() if subject.startswith(starts)), "Other")
            totals[key] += 1
    return totals


if __name__ == "__main__":
    out = csv.writer(sys.stdout)
    out.writerow(("Source", "Qualified inquiries"))
    out.writerows(count(sys.stdin).most_common())
