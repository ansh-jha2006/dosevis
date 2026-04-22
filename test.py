import pandas as pd
df = pd.DataFrame(columns=['medicine_name', 'category', 'current_stock', 'min_threshold', 'unit_price', 'expiry_date'])

column_mapping = {
    'medicine_name': ['name', 'medicine', 'item', 'product', 'medicine_name'],
    'category': ['type', 'cat', 'group', 'category'],
    'current_stock': ['stock', 'qty', 'quantity', 'available', 'current_stock'],
    'min_threshold': ['min', 'threshold', 'reorder', 'min_threshold'],
    'unit_price': ['price', 'cost', 'rate', 'unit_price'],
    'expiry_date': ['expiry', 'exp', 'date', 'expiry_date']
}

new_columns = {}
for target, aliases in column_mapping.items():
    for col in df.columns:
        col_lower = col.lower().replace('_', '').replace(' ', '')
        for alias in aliases:
            alias_clean = alias.lower().replace('_', '').replace(' ', '')
            if col_lower == alias_clean or alias_clean in col_lower:
                new_columns[col] = target
                print(f"Mapped '{col}' -> '{target}'")
                break
        if col in new_columns:
            break

print("Result:", new_columns)
