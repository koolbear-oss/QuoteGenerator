import pandas as pd
from bs4 import BeautifulSoup
import os
import json
import re

# --- 1. Specify the HTML file path ---
html_file_path = 'index.html'

try:
    with open(html_file_path, 'r', encoding='utf-8') as file:
        html_content = file.read()
except FileNotFoundError:
    print(f"Error: The file '{html_file_path}' was not found.")
    exit()

# --- 2. Parse the HTML content ---
soup = BeautifulSoup(html_content, 'lxml')
script_tag = soup.find('script')

if not script_tag or not script_tag.string:
    print("Error: Could not find the <script> tag or its content.")
    exit()

js_content = script_tag.string

# --- 3. Helper function to extract and clean JSON-like data ---
def extract_and_clean_json(js_content, variable_name):
    match = re.search(rf"const {variable_name} = (\[.*?\]|\{{.*?\}});", js_content, re.DOTALL)
    if match:
        json_like_str = match.group(1).strip()
        # Replace single quotes with double quotes (simple cases)
        json_like_str = json_like_str.replace("'", '"')
        # Add double quotes to keys (more robust regex)
        json_like_str = re.sub(r'(\s*?{\s*?|\s*?,\s*?)([\w]+)\s*?:', r'\1"\2":', json_like_str)
        # Remove trailing commas
        json_like_str = re.sub(r',\s*([\]}])', r'\1', json_like_str)
        try:
            return json.loads(json_like_str)
        except json.JSONDecodeError as e:
            print(f"JSON Decode Error for {variable_name}: {e}")
            print(f"Problematic string: {json_like_str[:200]}...")
            return None
    else:
        print(f"Variable {variable_name} not found in script.")
        return None

# --- 4. Extract data ---
dasSolutions_js = extract_and_clean_json(js_content, "dasSolutions") or []
productSubgroupsByDAS_js = extract_and_clean_json(js_content, "productSubgroupsByDAS") or {}
productsByDAS_js = extract_and_clean_json(js_content, "productsByDAS") or {}
customers_js = extract_and_clean_json(js_content, "customers") or {}
discounts_js = extract_and_clean_json(js_content, "discounts") or {}

# --- 5. Process data for das_solutions.csv ---
das_solutions_data = []
current_id = 1
id_map = {}

if dasSolutions_js:
    for solution in dasSolutions_js:
        original_id = solution['id']
        id_map[original_id] = current_id
        das_solutions_data.append({
            'ID': current_id,
            'ParentID': 0,
            'Name': solution['name'],
            'Description': solution['description'],
            'Type': 'Solution',
            'Link': f'/solutions/{original_id}'
        })
        current_id += 1

if productSubgroupsByDAS_js:
    for das_id, subgroups in productSubgroupsByDAS_js.items():
        parent_numerical_id = id_map.get(das_id)
        if parent_numerical_id is not None:
            for subgroup in subgroups:
                das_solutions_data.append({
                    'ID': current_id,
                    'ParentID': das_id,
                    'Name': subgroup['name'],
                    'Description': subgroup['description'],
                    'Type': 'Subgroup',
                    'Link': f'/solutions/{das_id}/{subgroup["id"]}'
                })
                current_id += 1

das_solutions_df = pd.DataFrame(das_solutions_data)

# --- 6. Process data for products.csv ---
products_data = []
if productsByDAS_js:
    for das_id, subgroups in productsByDAS_js.items():
        for subgroup_id, products in subgroups.items():
            for product in products:
                products_data.append({
                    'ArticleID': product['article'],
                    'Name': product['name'],
                    'Brand': product['brand'],
                    'Group': product['group'],
                    'Price': product['price'],
                    'Description': product['description']
                })
products_df = pd.DataFrame(products_data)

# --- 7. Process data for customers.csv ---
customers_data = []
if customers_js:
    print("Debugging: customers_js is of type:", type(customers_js))
    print("Debugging: Structure of customers_js:")
    for key, value in customers_js.items():
        print(f"  Key: {key}, Type: {type(value)}")
        if isinstance(value, list) and value:  # Check if it's a list and not empty
            print(f"    First element type: {type(value[0])}")

    for customer_group, customer_list in customers_js.items():  # Outer loop: customer groups
        print(f"  - Processing customer group: {customer_group}")
        if isinstance(customer_list, list):
            for customer in customer_list:  # Inner loop: customers in the group
                print(f"    - Processing customer: {customer}")
                if isinstance(customer, dict):
                    if 'id' in customer:
                        customers_data.append({
                            'CustomerID': customer['id'],
                            'Name': customer.get('name', ''),
                            'Contact': customer.get('contact', ''),
                            'Email': customer.get('email', ''),
                            'Phone': customer.get('phone', ''),
                            'Location': customer.get('location', ''),
                            'Group': customer.get('group', '')
                        })
                    else:
                        print("      - Warning: 'id' key not found in customer:", customer)
                else:
                    print("      - Warning: customer is not a dictionary:", customer)
        else:
            print("    - Warning: customer_list is not a list:", customer_list)
else:
    print("Warning: customers_js is empty.")
customers_df = pd.DataFrame(customers_data)

# --- 8. Process data for discounts.csv ---
discounts_data = []
if discounts_js:
    print("Debugging: discounts_js is of type:", type(discounts_js))
    print("Debugging: Structure of discounts_js:")
    for key, value in discounts_js.items():
        print(f"  Key: {key}, Type: {type(value)}")
        if isinstance(value, (list, dict)) and value:
            print(f"    First element type: {type(value[next(iter(value))]) if isinstance(value, dict) else type(value[0])}")

    # Process discounts based on the dictionary structure
    for customer_group, product_group_discounts in discounts_js.items():  # Outer loop: customer groups
        print(f"  - Processing customer group: {customer_group}")
        if isinstance(product_group_discounts, dict):
            for product_group, discount_value in product_group_discounts.items():  # Inner loop: product groups
                print(f"    - Processing product group: {product_group}, Discount: {discount_value}")
                discounts_data.append({
                    'DiscountID': f"{customer_group}-{product_group}",  # Create a unique ID
                    'Type': customer_group,
                    'Value': discount_value,
                    'ApplicableTo': product_group,
                    'Description': f"Discount for {customer_group} on {product_group}"
                })
        else:
            print(f"    - Warning: discounts is not a dictionary:", product_group_discounts)
else:
    print("Warning: discounts_js is empty.")
discounts_df = pd.DataFrame(discounts_data)

# --- 9. Save DataFrames to CSV files ---
output_dir = 'data'
os.makedirs(output_dir, exist_ok=True)

das_solutions_df.to_csv(os.path.join(output_dir, 'das_solutions.csv'), index=False, encoding='utf-8')
products_df.to_csv(os.path.join(output_dir, 'products.csv'), index=False, encoding='utf-8')
customers_df.to_csv(os.path.join(output_dir, 'customers.csv'), index=False, encoding='utf-8')
discounts_df.to_csv(os.path.join(output_dir, 'discounts.csv'), index=False, encoding='utf-8')

print("Data extraction complete. CSV files created in the 'data/' folder.")