from backend.database.collections import assets_col, fix_id, fix_ids

def get_all():             return fix_ids(list(assets_col.find()))
def get_by_id(aid):
    doc = assets_col.find_one({"asset_id": aid})
    return fix_id(doc) if doc else None
def get_compromised_count(): return assets_col.count_documents({"status": "compromised"})