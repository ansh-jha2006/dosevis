#!/usr/bin/env python3
"""
Sample Excel/CSV data generator for DoseVis inventory ingestion
"""

import csv
from datetime import datetime, timedelta

# Sample medicine inventory data
medicines = [
    {
        'medicine_name': 'Aspirin 500mg',
        'category': 'Analgesics',
        'current_stock': 450,
        'min_threshold': 100,
        'unit_price': 5.50,
        'expiry_date': (datetime.now() + timedelta(days=365)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Amoxicillin 250mg',
        'category': 'Antibiotics',
        'current_stock': 320,
        'min_threshold': 150,
        'unit_price': 12.75,
        'expiry_date': (datetime.now() + timedelta(days=180)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Ibuprofen 400mg',
        'category': 'Analgesics',
        'current_stock': 580,
        'min_threshold': 200,
        'unit_price': 4.25,
        'expiry_date': (datetime.now() + timedelta(days=300)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Azithromycin 500mg',
        'category': 'Antibiotics',
        'current_stock': 210,
        'min_threshold': 100,
        'unit_price': 15.00,
        'expiry_date': (datetime.now() + timedelta(days=240)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Vitamin D3 1000IU',
        'category': 'Vitamins',
        'current_stock': 920,
        'min_threshold': 300,
        'unit_price': 8.50,
        'expiry_date': (datetime.now() + timedelta(days=450)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Metformin 500mg',
        'category': 'General',
        'current_stock': 180,
        'min_threshold': 150,
        'unit_price': 6.75,
        'expiry_date': (datetime.now() + timedelta(days=350)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Paracetamol 650mg',
        'category': 'Analgesics',
        'current_stock': 640,
        'min_threshold': 200,
        'unit_price': 3.50,
        'expiry_date': (datetime.now() + timedelta(days=310)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Telmisartan 40mg',
        'category': 'General',
        'current_stock': 125,
        'min_threshold': 100,
        'unit_price': 22.00,
        'expiry_date': (datetime.now() + timedelta(days=200)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Ciprofloxacin 500mg',
        'category': 'Antibiotics',
        'current_stock': 95,
        'min_threshold': 50,
        'unit_price': 11.25,
        'expiry_date': (datetime.now() + timedelta(days=150)).strftime('%Y-%m-%d')
    },
    {
        'medicine_name': 'Omeprazole 20mg',
        'category': 'General',
        'current_stock': 260,
        'min_threshold': 120,
        'unit_price': 7.50,
        'expiry_date': (datetime.now() + timedelta(days=280)).strftime('%Y-%m-%d')
    },
]

# Write to CSV file
csv_filename = '/home/vishwakarma/Desktop/dosevis/sample_inventory.csv'
with open(csv_filename, 'w', newline='') as csvfile:
    fieldnames = ['medicine_name', 'category', 'current_stock', 'min_threshold', 'unit_price', 'expiry_date']
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
    
    writer.writeheader()
    for medicine in medicines:
        writer.writerow(medicine)

print(f"✅ CSV file created: {csv_filename}")

# Also try to create XLSX if openpyxl is available
try:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    
    wb = Workbook()
    ws = wb.active
    ws.title = "Inventory"
    
    # Headers
    headers = ['medicine_name', 'category', 'current_stock', 'min_threshold', 'unit_price', 'expiry_date']
    ws.append(headers)
    
    # Style header row
    header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
    
    # Add data rows
    for medicine in medicines:
        ws.append([
            medicine['medicine_name'],
            medicine['category'],
            medicine['current_stock'],
            medicine['min_threshold'],
            medicine['unit_price'],
            medicine['expiry_date']
        ])
    
    # Auto-adjust column widths
    ws.column_dimensions['A'].width = 25
    ws.column_dimensions['B'].width = 15
    ws.column_dimensions['C'].width = 15
    ws.column_dimensions['D'].width = 15
    ws.column_dimensions['E'].width = 12
    ws.column_dimensions['F'].width = 15
    
    # Save file
    xlsx_filename = '/home/vishwakarma/Desktop/dosevis/sample_inventory.xlsx'
    wb.save(xlsx_filename)
    print(f"✅ XLSX file created: {xlsx_filename}")
    
except ImportError:
    print("⚠️  openpyxl not installed - CSV file created instead")

print("\n📊 Sample Data Summary:")
print(f"Total medicines: {len(medicines)}")
print(f"Categories: {len(set(m['category'] for m in medicines))}")
print(f"Total stock: {sum(m['current_stock'] for m in medicines)} units")
print("\n✨ Files are ready for upload in DoseVis!")
