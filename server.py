#!/usr/bin/env python3
"""
DAS Quote Configurator - CSV Data Server
Serves CSV data as JSON endpoints for the quote generator
"""

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import os
import sys

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
CSV_FOLDER = 'csv_data'  # Folder where your CSV files are stored
PORT = 5000

def load_csv_data():
    """Load all CSV files and return as dictionaries"""
    try:
        # Check if CSV files exist
        required_files = ['das_solutions.csv', 'products.csv', 'customers.csv', 'discounts.csv']
        missing_files = []
        
        for file in required_files:
            if not os.path.exists(f'{CSV_FOLDER}/{file}'):
                missing_files.append(file)
        
        if missing_files:
            raise FileNotFoundError(f"Missing CSV files: {', '.join(missing_files)}")
        
        print(f"📁 Loading CSV files from {CSV_FOLDER}/")
        
        # Load DAS Solutions
        print("  📋 Loading das_solutions.csv...")
        das_solutions_df = pd.read_csv(f'{CSV_FOLDER}/das_solutions.csv', sep=';')
        print(f"      Columns: {list(das_solutions_df.columns)}")
        print(f"      Rows: {len(das_solutions_df)}")
        das_solutions = das_solutions_df.to_dict('records')
        
        # Load Products
        print("  📦 Loading products.csv...")
        products_df = pd.read_csv(f'{CSV_FOLDER}/products.csv', sep=';')
        # ADD THESE TWO LINES:
        # Convert European decimal format (comma) to standard format (dot)
        products_df['grossPrice'] = products_df['grossPrice'].astype(str).str.replace(',', '.')
        # Now convert to numeric
        products_df['grossPrice'] = pd.to_numeric(products_df['grossPrice'], errors='coerce').fillna(0.0)
        print(f"      Columns: {list(products_df.columns)}")
        print(f"      Rows: {len(products_df)}")
        products = products_df.to_dict('records')
        
        # Load Customers
        print("  👥 Loading customers.csv...")
        customers_df = pd.read_csv(f'{CSV_FOLDER}/customers.csv', sep=';')
        print(f"      Columns: {list(customers_df.columns)}")
        print(f"      Rows: {len(customers_df)}")
        customers = customers_df.to_dict('records')
        
        # Load Discount Matrix
        print("  💰 Loading discounts.csv...")
        discounts_df = pd.read_csv(f'{CSV_FOLDER}/discounts.csv', sep=';')
        print(f"      Columns: {list(discounts_df.columns)}")
        print(f"      Rows: {len(discounts_df)}")
        
        # Check for the first column (should be product groups)
        first_col = discounts_df.columns[0]
        print(f"      First column (Product Groups): '{first_col}'")
        print(f"      Customer Groups: {list(discounts_df.columns[1:])}")
        
        # Convert discount matrix to nested dictionary format
        discount_matrix = {}
        for _, row in discounts_df.iterrows():
            product_group = row[first_col]  # Use first column as product group
            discount_matrix[product_group] = {}
            for col in discounts_df.columns[1:]:  # Skip first column
                value = row[col]
                # Convert '-' to None, keep numbers as numbers
                if pd.isna(value) or value == '-':
                    discount_matrix[product_group][col] = None
                else:
                    try:
                        discount_matrix[product_group][col] = float(value)
                    except (ValueError, TypeError):
                        print(f"⚠️  Warning: Could not convert '{value}' to number for {product_group}[{col}]")
                        discount_matrix[product_group][col] = None
        
        return {
            'das_solutions': das_solutions,
            'products': products,
            'customers': customers,
            'discount_matrix': discount_matrix
        }
    
    except FileNotFoundError as e:
        print(f"Error: CSV file not found - {e}")
        print(f"Make sure your CSV files are in the '{CSV_FOLDER}' folder:")
        print("- das_solutions.csv")
        print("- products.csv") 
        print("- customers.csv")
        print("- discounts.csv")
        sys.exit(1)
    except Exception as e:
        print(f"Error loading CSV data: {e}")
        sys.exit(1)

# Load data on startup
print("Loading CSV data...")
csv_data = load_csv_data()
print(f"✅ Loaded {len(csv_data['das_solutions'])} DAS solutions")
print(f"✅ Loaded {len(csv_data['products'])} products")
print(f"✅ Loaded {len(csv_data['customers'])} customers")
print(f"✅ Loaded discount matrix with {len(csv_data['discount_matrix'])} product groups")

# API Endpoints
@app.route('/')
def index():
    """Serve the main HTML file"""
    return send_from_directory('.', 'index.html')

@app.route('/quote-pdf-generator.js')
def serve_pdf_generator():
    """Serve the PDF generator JavaScript file"""
    return send_from_directory('.', 'quote-pdf-generator.js')

@app.route('/api/das-solutions')
def get_das_solutions():
    """Get all DAS solutions"""
    return jsonify(csv_data['das_solutions'])

@app.route('/api/products')
def get_products():
    """Get all products"""
    return jsonify(csv_data['products'])

@app.route('/api/customers')
def get_customers():
    """Get all customers"""
    return jsonify(csv_data['customers'])

@app.route('/api/discounts')
def get_discounts():
    """Get discount matrix"""
    return jsonify(csv_data['discount_matrix'])

@app.route('/api/data')
def get_all_data():
    """Get all data in one request (faster initial load)"""
    return jsonify(csv_data)

@app.route('/api/reload')
def reload_data():
    """Reload data from CSV files (useful for development)"""
    global csv_data
    try:
        csv_data = load_csv_data()
        return jsonify({
            'status': 'success',
            'message': 'Data reloaded successfully',
            'counts': {
                'das_solutions': len(csv_data['das_solutions']),
                'products': len(csv_data['products']),
                'customers': len(csv_data['customers']),
                'discount_groups': len(csv_data['discount_matrix'])
            }
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'DAS Quote Configurator API is running',
        'data_loaded': bool(csv_data)
    })

if __name__ == '__main__':
    # Check if CSV folder exists
    if not os.path.exists(CSV_FOLDER):
        print(f"Error: '{CSV_FOLDER}' folder not found!")
        print(f"Please create a '{CSV_FOLDER}' folder and add your CSV files:")
        print("- das_solutions.csv")
        print("- products.csv")
        print("- customers.csv") 
        print("- discounts.csv")
        sys.exit(1)
    
    print(f"\n🚀 Starting DAS Quote Configurator Server...")
    print(f"📂 CSV data folder: {CSV_FOLDER}")
    print(f"🌐 Server will be available at: http://localhost:{PORT}")
    print(f"📄 Quote configurator: http://localhost:{PORT}")
    print(f"🔄 Reload data: http://localhost:{PORT}/api/reload")
    print("\nPress Ctrl+C to stop the server")
    
    app.run(debug=True, port=PORT, host='0.0.0.0')