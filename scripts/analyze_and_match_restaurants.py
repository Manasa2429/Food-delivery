#!/usr/bin/env python3
"""
FoodieGo - Bangalore Restaurant & Menu Dataset Matching Pipeline
Processes and matches two Kaggle datasets:
1. himanshupoddar/zomato-bangalore-restaurants
2. soumyadipghorai/all-restaurants-in-bangalore
"""

import os
import sys
import json
import re
import ast
from pathlib import Path
import pandas as pd

WORKSPACE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = WORKSPACE_DIR / "datasets"
DATASET1_DIR = DATASETS_DIR / "dataset1"
DATASET2_DIR = DATASETS_DIR / "dataset2"

def normalize_text(text):
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r'&', ' and ', text)
    text = re.sub(r'[\'\"’`\.\,\(\)\[\]\{\}\-\/\\]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def normalize_location(loc_text):
    if not isinstance(loc_text, str):
        return ""
    loc = normalize_text(loc_text)
    # Common Bangalore area aliases
    aliases = {
        'koramangala': 'koramangala',
        'indiranagar': 'indiranagar',
        'jayanagar': 'jayanagar',
        'jp nagar': 'jp nagar',
        'j p nagar': 'jp nagar',
        'whitefield': 'whitefield',
        'btm': 'btm',
        'hsr': 'hsr',
        'hsr layout': 'hsr',
        'malleshwaram': 'malleshwaram',
        'malleswaram': 'malleshwaram',
        'marathahalli': 'marathahalli',
        'electronic city': 'electronic city',
        'bellandur': 'bellandur',
        'sarjapur': 'sarjapur',
        'banashankari': 'banashankari',
        'basavanagudi': 'basavanagudi',
        'frazer town': 'frazer town',
        'brigade road': 'central',
        'mg road': 'central',
        'church street': 'central',
        'residency road': 'central',
        'lavelle road': 'central',
        'ulsoor': 'ulsoor'
    }
    for key, val in aliases.items():
        if key in loc:
            return val
    return loc

def inspect_and_match():
    print("=" * 70)
    print("PHASE 1: INSPECTING DATASETS")
    print("=" * 70)

    # 1. Locate files in Dataset 1
    d1_files = list(DATASET1_DIR.glob("*.csv"))
    d2_files = list(DATASET2_DIR.glob("*.csv"))

    if not d1_files or not d2_files:
        print(f"Error: Datasets not found in {DATASETS_DIR}")
        return

    d1_file = d1_files[0]
    d2_file = d2_files[0]

    print(f"Dataset 1 file: {d1_file.name} ({d1_file.stat().st_size / (1024*1024):.2f} MB)")
    print(f"Dataset 2 file: {d2_file.name} ({d2_file.stat().st_size / (1024*1024):.2f} MB)")

    df1 = pd.read_csv(d1_file)
    df2 = pd.read_csv(d2_file)

    print(f"\nDataset 1 Raw Records: {len(df1)}")
    print(f"Dataset 1 Columns: {list(df1.columns)}")

    print(f"\nDataset 2 Raw Records: {len(df2)}")
    print(f"Dataset 2 Columns: {list(df2.columns)}")

    print("\n" + "=" * 70)
    print("PHASE 2: ANALYZING & MATCHING RESTAURANTS")
    print("=" * 70)

    # Identify relevant columns in Dataset 1 (Himanshu Poddar - Zomato Bangalore)
    # Typical columns: name, address, location, cuisines, approx_cost(for two people), menu_item, dish_liked, rate
    name_col1 = next((c for c in df1.columns if c.lower() == 'name'), df1.columns[1])
    loc_col1 = next((c for c in df1.columns if 'location' in c.lower()), 'location')
    addr_col1 = next((c for c in df1.columns if 'address' in c.lower()), 'address')
    menu_col1 = next((c for c in df1.columns if 'menu' in c.lower()), 'menu_item')
    rate_col1 = next((c for c in df1.columns if 'rate' in c.lower()), 'rate')
    cost_col1 = next((c for c in df1.columns if 'cost' in c.lower() or 'price' in c.lower()), 'approx_cost(for two people)')

    # Identify relevant columns in Dataset 2 (Soumyadip Ghorai - All Restaurants Bangalore)
    name_col2 = next((c for c in df2.columns if 'name' in c.lower() or 'restaurant' in c.lower()), df2.columns[0])
    loc_col2 = next((c for c in df2.columns if 'location' in c.lower() or 'area' in c.lower() or 'address' in c.lower()), df2.columns[1])
    menu_col2 = next((c for c in df2.columns if 'menu' in c.lower() or 'dish' in c.lower() or 'item' in c.lower()), None)

    print(f"Dataset 1 columns mapped: name='{name_col1}', location='{loc_col1}', menu='{menu_col1}'")
    print(f"Dataset 2 columns mapped: name='{name_col2}', location='{loc_col2}', menu='{menu_col2}'")

    # Clean and normalize Dataset 1
    df1['clean_name'] = df1[name_col1].astype(str).apply(normalize_text)
    df1['clean_loc'] = df1[loc_col1].astype(str).apply(normalize_location)

    # Clean and normalize Dataset 2
    df2['clean_name'] = df2[name_col2].astype(str).apply(normalize_text)
    df2['clean_loc'] = df2[loc_col2].astype(str).apply(normalize_location)

    unique_r1 = df1.drop_duplicates(subset=['clean_name', 'clean_loc'])
    unique_r2 = df2.drop_duplicates(subset=['clean_name', 'clean_loc'])

    print(f"Unique (Name + Loc) Restaurants in Dataset 1: {len(unique_r1)}")
    print(f"Unique (Name + Loc) Restaurants in Dataset 2: {len(unique_r2)}")

    # Match restaurants where normalized name and normalized location match
    merged = pd.merge(
        unique_r1,
        unique_r2,
        on=['clean_name', 'clean_loc'],
        how='inner',
        suffixes=('_d1', '_d2')
    )

    print(f"Direct High-Confidence Matches (Name + Location): {len(merged)}")

    # Phase 3: Validate Menu Items
    print("\n" + "=" * 70)
    print("PHASE 3: MENU ITEM VALIDATION & PARSING")
    print("=" * 70)

    matched_valid_restaurants = []
    total_valid_menu_items = 0
    excluded_no_menu = 0

    for idx, row in merged.iterrows():
        # Check menu in Dataset 1 (usually stringified list in Zomato)
        menu_items = []
        raw_menu = row.get(menu_col1, "")

        if isinstance(raw_menu, str) and raw_menu.strip() not in ("", "[]"):
            try:
                parsed = ast.literal_eval(raw_menu)
                if isinstance(parsed, list):
                    menu_items = [normalize_text(m).title() for m in parsed if isinstance(m, str) and len(m.strip()) > 1]
            except Exception:
                # Fallback regex split
                items = re.findall(r"['\"]([^'\"]+)['\"]", raw_menu)
                menu_items = [normalize_text(m).title() for m in items if len(m.strip()) > 1]

        # Also check Dataset 2 for menu information if available
        if menu_col2 and menu_col2 in row:
            raw_menu2 = row.get(menu_col2, "")
            if isinstance(raw_menu2, str) and len(raw_menu2.strip()) > 2:
                items2 = [normalize_text(m).title() for m in raw_menu2.split(",") if len(m.strip()) > 1]
                menu_items.extend(items2)

        # Deduplicate menu items while preserving order
        seen = set()
        clean_menu = []
        for item in menu_items:
            norm = item.lower()
            if norm not in seen and len(norm) > 2:
                seen.add(norm)
                clean_menu.append(item)

        if len(clean_menu) == 0:
            excluded_no_menu += 1
            continue

        total_valid_menu_items += len(clean_menu)
        matched_valid_restaurants.append({
            'name': row[name_col1],
            'clean_name': row['clean_name'],
            'location': row[loc_col1],
            'clean_loc': row['clean_loc'],
            'address': row.get(addr_col1, row[loc_col1]),
            'menu_count': len(clean_menu),
            'sample_menu': clean_menu[:6],
            'all_menu': clean_menu
        })

    print(f"Matched Restaurants WITH Valid Menu Items: {len(matched_valid_restaurants)}")
    print(f"Matched Restaurants EXCLUDED (No valid menu items): {excluded_no_menu}")
    print(f"Total Valid Unique Menu Items Extracted: {total_valid_menu_items}")

    # Save summary report to JSON
    report = {
        'total_records_d1': len(df1),
        'total_records_d2': len(df2),
        'unique_restaurants_d1': len(unique_r1),
        'unique_restaurants_d2': len(unique_r2),
        'total_matched_restaurants': len(merged),
        'matched_with_valid_menu': len(matched_valid_restaurants),
        'excluded_no_match_d1': len(unique_r1) - len(merged),
        'excluded_no_match_d2': len(unique_r2) - len(merged),
        'excluded_no_menu': excluded_no_menu,
        'total_valid_menu_items': total_valid_menu_items,
        'sample_matches': matched_valid_restaurants[:10]
    }

    report_path = WORKSPACE_DIR / "scripts" / "matching_report_data.json"
    with open(report_path, "w") as f:
        json.dump(report, f, indent=2)

    print(f"\nMatching report data written to {report_path}")

if __name__ == "__main__":
    inspect_and_match()
