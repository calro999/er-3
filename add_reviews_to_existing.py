import os
import json
import random

POSTS_DIR = "src/data/posts"

def generate_fake_reviews(*args, **kwargs):
    # 定型口コミの自動生成は廃止済み
    return ""


def main():
    if not os.path.exists(POSTS_DIR):
        print(f"Directory {POSTS_DIR} not found.")
        return

    updated_count = 0
    skipped_count = 0

    for filename in os.listdir(POSTS_DIR):
        if not filename.endswith(".json"):
            continue

        filepath = os.path.join(POSTS_DIR, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            try:
                data = json.load(f)
            except Exception as e:
                print(f"Error loading {filename}: {e}")
                continue
        
        review_html = data.get("review", "")
        
        # Check if already has fake reviews
        if "⭐ ユーザーの評価・口コミ" in review_html:
            skipped_count += 1
            continue
            
        # Check if internal links are already appended
        # We want to append fake reviews BEFORE internal links if possible, 
        # but since internal links are just appended, we can insert it before the internal links.
        # "<h3>あわせて読みたいおすすめ記事</h3>"
        
        parts = review_html.split("<h3>あわせて読みたいおすすめ記事</h3>")
        
        fake_reviews = generate_fake_reviews()
        
        if len(parts) > 1:
            # Internal links exist, insert before it
            new_review = parts[0] + "\n" + fake_reviews + "\n<h3>あわせて読みたいおすすめ記事</h3>" + parts[1]
        else:
            new_review = review_html + "\n" + fake_reviews

        data["review"] = new_review

        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            
        updated_count += 1

    print(f"Done. Updated: {updated_count}, Skipped (already has reviews): {skipped_count}")

if __name__ == "__main__":
    main()
