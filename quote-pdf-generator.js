const QuotePDFGenerator = {
    async generate(quoteData, customerData, productLines) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4'); // Portrait for cover and intro
        
        // Ensure we have valid data with fallbacks
        const quote = quoteData || {};
        const customer = customerData || {};
        const products = productLines || [];
        
        // Company colors and styling
        const primaryColor = [0, 174, 219]; // Cyan blue
        const darkGray = [64, 64, 64];
        const lightGray = [240, 240, 240];
        const mediumGray = [128, 128, 128];
        
        let currentPage = 1;
        
        // Page 1: Cover Page (Portrait)
        this.generateCoverPage(pdf, primaryColor);
        
        // Page 2: Introduction Page (Portrait)
        pdf.addPage();
        currentPage++;
        this.generateIntroductionPage(pdf, quote, customer, primaryColor, darkGray);
        
        // Page 3+: Product Pages (Landscape) - ALL subgroups on same pages
        // Group products by actual subgroup
        const groupedProducts = this.groupProductsBySubgroup(products);
        console.log('🔍 Grouped products:', groupedProducts);
        
        if (Object.keys(groupedProducts).length > 0) {
            // Add first landscape page for products
            pdf.addPage('a4', 'l'); // Landscape orientation
            currentPage++;
            
            this.generateAllProductSectionsLandscape(pdf, groupedProducts, primaryColor, darkGray, lightGray);
        }
        
        // Final Page: Summary and Signature (Portrait)
        pdf.addPage('a4', 'p'); // Back to portrait
        currentPage++;
        this.generateSummaryPage(pdf, quote, products, primaryColor, darkGray);
        
        // Add page numbers to all pages
        this.addPageNumbers(pdf, currentPage);
        
        return pdf;
    },
    
    generateCoverPage(pdf, primaryColor) {
        // Header background
        pdf.setFillColor(...primaryColor);
        pdf.rect(0, 0, 210, 50, 'F');
        
        // Company logo area (better positioned)
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Opening Solutions', 20, 25); // Moved to left
        pdf.setFontSize(12);
        pdf.text('Opening Solutions', 20, 35); // Moved to left
        
        // Main title
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(48);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Quote', 20, 100);
        
        // Subtitle (properly positioned within page bounds)
        pdf.setTextColor(...primaryColor);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'normal');
        pdf.text('Experience a safer and more open world', 20, 150); // Moved to left
        
        // Background image placeholder
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(1);
        pdf.rect(20, 170, 170, 100);
        pdf.setTextColor(150, 150, 150);
        pdf.setFontSize(10);
        pdf.text('[Professional Background Image]', 105, 220, { align: 'center' });
    },
    
    generateIntroductionPage(pdf, quoteData, customerData, primaryColor, darkGray) {
        // Ensure we have valid data objects with fallbacks
        const quote = quoteData || {};
        const customer = customerData || {};
        
        // Header
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(10);
        pdf.text('Opening Solutions', 20, 20);
        pdf.text('Culliganlaan 2A, Diegem  |  Email: projects@assaabloy.be', 20, 25);
        pdf.text('www.assaabloy.be', 20, 30);
        
        // Company logo (placeholder)
        pdf.setTextColor(200, 200, 200);
        pdf.setFontSize(16);
        pdf.text('Opening Solutions', 150, 25);
        
        // Title
        pdf.setTextColor(...primaryColor);
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Quote', 20, 50);
        
        // Project title
        pdf.setTextColor(...primaryColor);
        pdf.setFontSize(18);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Quote - ${quote.projectName || quote.quoteName || 'Project Name'}`, 20, 70);
        
        // Quote details
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        
        const today = new Date();
        const validUntil = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        pdf.text('Quote Reference: [Q-XXXX-XXXX-XXX]', 20, 85);
        pdf.text('Revision: 0', 20, 95);
        pdf.text(`Valid from: ${today.toLocaleDateString('en-GB')}`, 20, 105);
        pdf.text(`Valid until: ${validUntil.toLocaleDateString('en-GB')}`, 20, 115);
        pdf.text(`Discussed on: ${today.toLocaleDateString('en-GB')}`, 20, 125);
        
        // Customer details
        pdf.setFont('helvetica', 'bold');
        pdf.text('Customer:', 20, 145);
        pdf.text('Contact:', 120, 145);
        
        pdf.setFont('helvetica', 'normal');
        pdf.text(customer.name || '[Customer Name]', 20, 155);
        pdf.text(customer.contact || '[Contact Person Name]', 120, 155);
        pdf.text(customer.address || '[Customer Address]', 20, 165);
        pdf.text('[Contact Person Role]', 120, 165);
        pdf.text(`${customer.city || '[City]'}, ${customer.country || '[Country]'}`, 20, 175);
        
        // Contact person
        pdf.setFont('helvetica', 'bold');
        pdf.text('Contact person: [Sales Representative Name]', 20, 195);
        
        // Introduction text
        pdf.setFont('helvetica', 'normal');
        pdf.text('Dear Sir/Madam,', 20, 215);
        pdf.text('Thank you for your interest in our digital access solutions.', 20, 230);
        
    },
    
    generateAllProductSectionsLandscape(pdf, groupedProducts, primaryColor, darkGray, lightGray) {
        let yPosition = 20;
        const minSpaceForProduct = 25; // Minimum space needed for subgroup header + 1 product
        const pageHeight = 190; // Usable height for landscape
        
        // First, add main table header
        this.addProductTableHeader(pdf, yPosition, primaryColor, darkGray);
        yPosition += 15;
        
        // Process each subgroup
        for (const [subgroupName, products] of Object.entries(groupedProducts)) {
            // Check if we have space for subgroup header + at least 1 product
            if (yPosition + minSpaceForProduct > pageHeight) {
                // Add new page
                pdf.addPage('a4', 'l');
                yPosition = 20;
                // Add table header on new page
                this.addProductTableHeader(pdf, yPosition, primaryColor, darkGray);
                yPosition += 15;
            }
            
            // Add smaller subgroup header
            yPosition = this.addSubgroupHeader(pdf, subgroupName, yPosition, primaryColor);
            
            // Add products for this subgroup
            products.forEach((product, index) => {
                // Check if we need a new page
                if (yPosition + 20 > pageHeight) {
                    pdf.addPage('a4', 'l');
                    yPosition = 20;
                    // Add table header on new page
                    this.addProductTableHeader(pdf, yPosition, primaryColor, darkGray);
                    yPosition += 15;
                    // Add subgroup header again if continuing
                    yPosition = this.addSubgroupHeader(pdf, subgroupName + ' (continued)', yPosition, primaryColor);
                }
                
                yPosition = this.addProductRow(pdf, product, yPosition, index, darkGray, lightGray);
            });
            
            // Add some space after each subgroup
            yPosition += 5;
        }
    },
    
    addProductTableHeader(pdf, yPosition, primaryColor, darkGray) {
        // Main table header
        pdf.setFillColor(220, 220, 220);
        pdf.rect(20, yPosition, 257, 10, 'F');
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        
        // Fixed column headers with better spacing to prevent overlap
        pdf.text('Image', 25, yPosition + 6);
        pdf.text('Brand', 50, yPosition + 6);
        pdf.text('Article No.', 85, yPosition + 6);
        pdf.text('Description', 125, yPosition + 6);
        pdf.text('Qty', 190, yPosition + 6);
        pdf.text('Unit Price', 205, yPosition + 6);
        pdf.text('Disc %', 230, yPosition + 6);
        pdf.text('Disc €', 245, yPosition + 6);
        pdf.text('Total', 265, yPosition + 6);
    },
    
    addSubgroupHeader(pdf, subgroupName, yPosition, primaryColor) {
        // Smaller blue subgroup header
        pdf.setFillColor(...primaryColor);
        pdf.rect(20, yPosition, 257, 8, 'F'); // Smaller height (8 instead of 12)
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(11); // Smaller font
        pdf.setFont('helvetica', 'bold');
        pdf.text(subgroupName, 25, yPosition + 6);
        
        return yPosition + 12; // Return new Y position
    },
    
    addProductRow(pdf, product, yPosition, index, darkGray, lightGray) {
        const rowHeight = 18;
        
        // Alternating row colors
        const isEven = index % 2 === 0;
        if (isEven) {
            pdf.setFillColor(248, 249, 250);
            pdf.rect(20, yPosition - 1, 257, rowHeight, 'F');
        } else {
            pdf.setFillColor(255, 255, 255);
            pdf.rect(20, yPosition - 1, 257, rowHeight, 'F');
        }
        
        // Subtle row border
        pdf.setDrawColor(230, 230, 230);
        pdf.setLineWidth(0.1);
        pdf.line(20, yPosition + rowHeight - 1, 277, yPosition + rowHeight - 1);
        
        // Product image placeholder
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.5);
        pdf.rect(22, yPosition + 2, 15, 12);
        pdf.setTextColor(150, 150, 150);
        pdf.setFontSize(7);
        pdf.text('IMG', 29.5, yPosition + 9, { align: 'center' });
        
        // Product details with fixed spacing
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        
        // Brand
        const brand = product.brand || 'Brand';
        pdf.text(brand.length > 15 ? brand.substring(0, 15) + '...' : brand, 50, yPosition + 6);
        
        // Article number
        const articleNo = product.productId || product.id || 'ART-000';
        pdf.text(articleNo.length > 18 ? articleNo.substring(0, 18) + '...' : articleNo, 85, yPosition + 6);
        
        // Description
        const description = product.longDescription || product.description || product.name || 'Product description';
        const maxDescWidth = 55;
        const wrappedDescription = pdf.splitTextToSize(description, maxDescWidth);
        pdf.text(wrappedDescription[0], 125, yPosition + 6);
        if (wrappedDescription.length > 1) {
            pdf.setFontSize(8);
            pdf.text(wrappedDescription[1], 125, yPosition + 11);
            pdf.setFontSize(9);
        }
        
        // Right-aligned numeric fields with better spacing
        pdf.setFont('helvetica', 'normal');
        
        // Quantity
        pdf.text((product.quantity || 1).toString(), 195, yPosition + 6, { align: 'right' });
        
        // Unit Price
        const unitPrice = parseFloat(product.grossPrice || 0);
        pdf.text(`€${unitPrice.toFixed(2)}`, 220, yPosition + 6, { align: 'right' });
        
        // Discount percentage
        const discountPercent = product.discount || 0;
        if (discountPercent > 0) {
            pdf.setTextColor(220, 53, 69);
            pdf.text(`${discountPercent}%`, 235, yPosition + 6, { align: 'right' });
        } else {
            pdf.setTextColor(...darkGray);
            pdf.text('-', 235, yPosition + 6, { align: 'right' });
        }
        
        // Discount amount in euros
        const discountAmount = product.discountAmount || ((unitPrice * (product.quantity || 1)) * (discountPercent / 100));
        if (discountAmount > 0) {
            pdf.setTextColor(220, 53, 69);
            pdf.text(`€${discountAmount.toFixed(2)}`, 255, yPosition + 6, { align: 'right' });
        } else {
            pdf.setTextColor(...darkGray);
            pdf.text('-', 255, yPosition + 6, { align: 'right' });
        }
        
        // Total price
        const totalPrice = product.total || ((unitPrice * (product.quantity || 1)) - discountAmount);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...darkGray);
        pdf.text(`€${totalPrice.toFixed(2)}`, 275, yPosition + 6, { align: 'right' });
        
        return yPosition + rowHeight; // Return new Y position
    },
    
    generateSummaryPage(pdf, quoteData, productLines, primaryColor, darkGray) {
        // Ensure we have valid data
        const products = productLines || [];
        const quote = quoteData || {};
        
        // Calculate totals with discounts
        let grossTotal = 0;
        let totalDiscount = 0;
        let netTotal = 0;
        
        products.forEach(product => {
            const unitPrice = parseFloat(product.grossPrice || 0);
            const quantity = product.quantity || 1;
            const discountPercent = product.discount || 0;
            
            const itemGross = unitPrice * quantity;
            const itemDiscount = itemGross * (discountPercent / 100);
            const itemNet = itemGross - itemDiscount;
            
            grossTotal += itemGross;
            totalDiscount += itemDiscount;
            netTotal += itemNet;
        });
        
        // Header
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Quote Summary', 20, 30);
        
        // Detailed pricing breakdown
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        
        let yPos = 50;
        pdf.text(`Gross Total:`, 20, yPos);
        pdf.text(`€${grossTotal.toFixed(2)}`, 170, yPos, { align: 'right' });
        
        yPos += 10;
        pdf.text(`Customer Discounts:`, 20, yPos);
        pdf.text(`-€${totalDiscount.toFixed(2)}`, 170, yPos, { align: 'right' });
        
        yPos += 10;
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Net Total:`, 20, yPos);
        pdf.text(`€${netTotal.toFixed(2)}`, 170, yPos, { align: 'right' });
        
        // Add project discount if applicable
        if (quote.projectDiscount && quote.projectDiscount.percentage > 0) {
            yPos += 10;
            pdf.setFont('helvetica', 'normal');
            const projectDiscountAmount = netTotal * (quote.projectDiscount.percentage / 100);
            pdf.text(`Project Discount (${quote.projectDiscount.percentage}%):`, 20, yPos);
            pdf.text(`-€${projectDiscountAmount.toFixed(2)}`, 170, yPos, { align: 'right' });
            
            const finalTotal = netTotal - projectDiscountAmount;
            yPos += 10;
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(14);
            pdf.text(`Final Total:`, 20, yPos);
            pdf.text(`€${finalTotal.toFixed(2)}`, 170, yPos, { align: 'right' });
        }
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.text('All prices are excl. of VAT. and without installation', 20, yPos + 20);
        
        // Comments section
        yPos += 40;
        pdf.setFont('helvetica', 'bold');
        pdf.text('Comments:', 20, yPos);
        if (quote.notes) {
            pdf.setFont('helvetica', 'normal');
            const wrappedNotes = pdf.splitTextToSize(quote.notes, 170);
            pdf.text(wrappedNotes, 20, yPos + 10);
            yPos += 10 + (wrappedNotes.length * 5);
        } else {
            pdf.setDrawColor(200, 200, 200);
            pdf.line(20, yPos + 10, 190, yPos + 10);
            pdf.line(20, yPos + 20, 190, yPos + 20);
            pdf.line(20, yPos + 30, 190, yPos + 30);
            yPos += 40;
        }
        
        // Signature section
        yPos += 20;
        pdf.setFont('helvetica', 'bold');
        pdf.text('Customer Agreement for Acceptance', 20, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.text('To proceed with this proposal, please sign below:', 20, yPos + 15);
        
        // Signature fields
        pdf.text('Name: ________________________', 20, yPos + 40);
        pdf.text('Date: ________________________', 120, yPos + 40);
        pdf.text('Signature: ________________________', 20, yPos + 60);
        
        // Terms and conditions
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        const termsY = 230;
        pdf.text('All goods and/or services mentioned in this quote are subject to the GENERAL CONDITIONS', 20, termsY);
        pdf.text('TERMS OF SALE, DELIVERY AND MAINTENANCE CONDITIONS OF ASSA ABLOY OPENING SOLUTIONS –', 20, termsY + 8);
        pdf.text('VERSION 2025 applicable. The complete version of these conditions can be found at:', 20, termsY + 16);
        pdf.setTextColor(...primaryColor);
        pdf.text('https://www.assaabloy.be/terms-and-conditions', 20, termsY + 24);
        
        // Footer with company details
        pdf.setTextColor(...darkGray);
        pdf.setFontSize(8);
        pdf.text('ASSA ABLOY NV', 20, 275);
        pdf.text('VAT: BE 0005 289 760', 80, 275);
        pdf.text('IBAN: BE75 3630 1659 8751', 140, 275);
        pdf.text('Canadalaan 78', 20, 282);
        pdf.text('BPR Bank, Brussels', 80, 282);
        pdf.text('SWIFT: BBRUBEBB', 140, 282);
        pdf.text('B-1000 BRUSSELS', 20, 289);
        pdf.text('ENT./Reg:0005289760-053001', 80, 289);
        pdf.text('BELGIUM', 20, 296);
    },
    
    groupProductsBySubgroup(productLines) {
        const groups = {};
        const products = productLines || [];
        
        console.log('🔍 Grouping products by actual subGroupName:', products);
        
        products.forEach(product => {
            // ✅ Use subGroupName instead of subGroup (contains readable names like "Management Kit")
            let subgroupName = product.subGroupName;
            
            // Fallback to subGroup if subGroupName is missing
            if (!subgroupName || typeof subgroupName !== 'string') {
                subgroupName = product.subGroup ? product.subGroup.toString() : 'Other Products';
            } else {
                subgroupName = subgroupName.trim();
            }
            
            if (!groups[subgroupName]) {
                groups[subgroupName] = [];
            }
            groups[subgroupName].push(product);
        });
        
        console.log('📦 Product groups created:', Object.keys(groups));
        return groups;
    },
    
    formatSubgroupName(subgroupCode) {
        // Convert subgroup codes to readable names
        const subgroupNames = {
            'ACCESS HW': 'Access Control Hardware',
            'ACCESS SW': 'Access Control Software', 
            'SMARTAIR HW': 'SMARTair Hardware',
            'SMARTAIR SW': 'SMARTair Software',
            'APERIO HW': 'Aperio Hardware',
            'APERIO SW': 'Aperio Software',
            'ECLIQ HW': 'eCLIQ Hardware',
            'ECLIQ SW': 'eCLIQ Software',
            'CABLES': 'Cables & Accessories',
            'READERS': 'Card Readers & Devices',
            'LOCKS': 'Electronic Locks & Cylinders',
            'CONTROLLERS': 'Access Controllers',
            'SOFTWARE': 'Software & Licenses'
        };
        
        // Return formatted name or use original if not found
        return subgroupNames[subgroupCode] || subgroupCode || 'Miscellaneous Products';
    },
    
    determineSubgroup(product) {
        // Improved logic using discount group or product characteristics
        if (!product) return 'Miscellaneous Products';
        
        if (product.discountGroup) {
            return product.discountGroup;
        }
        
        const name = (product.name || product.description || '').toLowerCase();
        
        if (name.includes('lock') || name.includes('cylinder')) {
            return 'Electronic Locks & Cylinders';
        } else if (name.includes('strike') || name.includes('plate')) {
            return 'Strike Plates & Hardware';
        } else if (name.includes('cable') || name.includes('wire')) {
            return 'Cables & Wiring';
        } else if (name.includes('motor') || name.includes('actuator')) {
            return 'Motors & Actuators';
        } else {
            return 'Access Control Components';
        }
    },
    
    addPageNumbers(pdf, totalPages) {
        for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);
            pdf.setTextColor(128, 128, 128);
            pdf.setFontSize(8);
            
            // Check if page is landscape or portrait
            const pageInfo = pdf.internal.pages[i];
            const isLandscape = pdf.internal.pageSize.getWidth() > pdf.internal.pageSize.getHeight();
            
            if (isLandscape) {
                // Position for landscape pages
                pdf.text(`Page ${i} of ${totalPages}`, 290, 200, { align: 'right' });
            } else {
                // Position for portrait pages  
                pdf.text(`Page ${i} of ${totalPages}`, 190, 290, { align: 'right' });
            }
        }
    }
};