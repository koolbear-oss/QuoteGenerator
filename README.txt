# DAS Quote Configurator - Setup Instructions

This setup separates your CSV data from the application code, making it easy to update your data without touching the application logic.

## 📁 File Structure
```
your-project-folder/
├── server.py                 # Python Flask server
├── index.html               # Quote configurator interface  
├── requirements.txt         # Python dependencies
├── csv_data/               # Your CSV files folder
│   ├── das_solutions.csv
│   ├── products.csv
│   ├── customers.csv
│   └── discounts.csv
└── README.md               # This file
```

## 🚀 Quick Start

### 1. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 2. Create CSV Data Folder
```bash
mkdir csv_data
```

### 3. Add Your CSV Files
Move your CSV files to the `csv_data` folder:
- `das_solutions.csv` - Your DAS solutions
- `products.csv` - Your product catalog  
- `customers.csv` - Your customer database
- `discounts.csv` - Your discount matrix

### 4. Start the Server
```bash
python server.py
```

### 5. Open the Application
Open your browser and go to: **http://localhost:5000**

## 📋 CSV File Format Requirements

**Important:** All CSV files should use **semicolon (;) as delimiter** to match European CSV standards.

### das_solutions.csv
```csv
id;name;description
1;SMARTair;Wireless access control platform
2;Aperio;Battery-powered wireless locks
3;Access;Comprehensive wired access control
4;eCLIQ;Electronic key and cylinder management
```

### products.csv  
```csv
productId;brand;subBrand;subGroup;subGroupName;shortDescription;grossPrice;longDescription;discountGroup
SA-SW-001;ASSA ABLOY;SMARTair;10.1;Management Kit;SMARTair Standalone;299.99;Basic standalone software;SMART SOFT
SA-CR-001;ASSA ABLOY;SMARTair;10.2;Credentials;RFID Badge Standard;3.99;Standard RFID access badge;SMART CRED
```

### customers.csv
```csv
customerId;account;contact;discountGroup;accountType
1001;SecureTech Installation;John Smith;P34 - INSTALL;Install Partner
2001;University of Brussels;Dr. Sarah Wilson;P28 - PEU;End User
```

### discounts.csv
```csv
Product Discount Group;P25 - FAC MAN;P28 - PEU;P34 - INSTALL;P40 - INSTALL;P43 - SYS INT;P38 - FRAME
SMART SOFT;-;25;30;35;-;-
SMART CRED;-;25;30;30;-;-
SMART HW;-;-;-;40;-;-
APERIO;-;-;-;-;40;45;40
```
*Note: Use `;` as delimiter and `-` for no access, numbers for discount percentages*

## 🔄 Updating Data

### To add new products, customers, or change discounts:
1. Edit your CSV files in the `csv_data` folder
2. Restart the server (`Ctrl+C` then `python server.py`)
3. Or visit: **http://localhost:5000/api/reload** to reload without restart

### To add new DAS solutions:
1. Add to `das_solutions.csv`
2. Add products with matching `subBrand` to `products.csv`
3. Update discount matrix in `discounts.csv` if needed

## 🌐 API Endpoints

The server provides these endpoints for the frontend:
- `GET /` - Main application
- `GET /api/data` - All data in one request
- `GET /api/das-solutions` - DAS solutions only
- `GET /api/products` - Products only
- `GET /api/customers` - Customers only  
- `GET /api/discounts` - Discount matrix only
- `GET /api/reload` - Reload data from CSV files
- `GET /api/health` - Server health check

## ⚠️ Important Notes

1. **Server must be running** for the application to work
2. **CSV format must match exactly** - column names are case-sensitive  
3. **Discount matrix** uses `-` for "no access" and numbers for discount percentages
4. **Business rules** are preserved - customers with `-` cannot access those product groups
5. **Port 5000** must be available (or change in `server.py`)

## 🐛 Troubleshooting

### Application won't load?
- Check if server is running: `python server.py`
- Verify CSV files are in `csv_data/` folder
- Check browser console for errors

### Can't install Python packages?
```bash
# Try with pip3
pip3 install -r requirements.txt

# Or create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Server won't start?
- Check if port 5000 is already in use
- Verify all CSV files exist and have correct column names
- Check Python error messages in terminal

## 🎯 Benefits of This Setup

✅ **Easy data updates** - Just edit CSV files and reload  
✅ **No code changes** - Application logic stays separate  
✅ **Real-time reload** - Use `/api/reload` during development  
✅ **Scalable** - Can easily switch to database later  
✅ **Maintainable** - Clear separation of data and code  

Your quote configurator now uses live data from your CSV files while maintaining all the advanced functionality and business rules!