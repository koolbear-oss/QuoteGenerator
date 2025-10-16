#!/usr/bin/env python3
"""
CSV File Checker - Diagnose CSV file format issues
Run this to check your CSV files before starting the server
"""

import pandas as pd
import os

CSV_FOLDER = 'csv_data'

def check_csv_files():
    """Check all CSV files and report their structure"""
    
    if not os.path.exists(CSV_FOLDER):
        print(f"❌ Error: '{CSV_FOLDER}' folder not found!")
        print(f"Please create the folder and add your CSV files.")
        return False
    
    required_files = ['das_solutions.csv', 'products.csv', 'customers.csv', 'discounts.csv']
    
    print("🔍 Checking CSV files...")
    print("=" * 50)
    
    all_good = True
    
    for filename in required_files:
        filepath = os.path.join(CSV_FOLDER, filename)
        print(f"\n📄 {filename}")
        print("-" * 30)
        
        if not os.path.exists(filepath):
            print(f"❌ File not found: {filepath}")
            all_good = False
            continue
        
        try:
            df = pd.read_csv(filepath)
            print(f"✅ File loaded successfully")
            print(f"📊 Rows: {len(df)}")
            print(f"📋 Columns: {list(df.columns)}")
            
            if len(df) > 0:
                print(f"👀 First row sample:")
                for col in df.columns:
                    value = df[col].iloc[0]
                    print(f"   {col}: {value}")
            
            # Special checks for each file
            if filename == 'discounts.csv':
                print(f"\n💰 Discount Matrix Analysis:")
                first_col = df.columns[0]
                print(f"   Product Groups Column: '{first_col}'")
                print(f"   Customer Groups: {list(df.columns[1:])}")
                print(f"   Sample discount values:")
                for i, row in df.head(3).iterrows():
                    product_group = row[first_col]
                    print(f"   {product_group}: {dict(row[1:3])}")  # Show first 2 customer groups
                    
        except Exception as e:
            print(f"❌ Error reading file: {e}")
            all_good = False
    
    print("\n" + "=" * 50)
    
    if all_good:
        print("✅ All CSV files look good!")
        print("🚀 You can now run: python server.py")
    else:
        print("❌ Please fix the issues above before running the server.")
        print("📋 Check the sample format files for reference.")
    
    return all_good

if __name__ == '__main__':
    check_csv_files()