/**
 * Elegance CRM - Configuration
 * Edit GOOGLE_SCRIPT_URL after you deploy the Apps Script (see GoogleAppScript.js).
 */
window.AppConfig = {
    // Replace with your Apps Script Web App URL (ending in /exec)
    GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzYqiU27E-jofbzZqU5TrELjcClwS6UzkJi1G7IKlfkE3kT8TCh5mBSdaKj8i-FyBlb/exec',

    // Local storage key for autosave
    STORAGE_KEY: 'elegance_crm_draft_v1',

    // Upload limits
    MAX_FILE_SIZE_MB: 2,
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],

    // Wizard
    TOTAL_STEPS: 10,

    STEP_TITLES: [
        'Visit Information',
        'Boutique Details',
        'Business Information',
        'Product Categories',
        'Technology & Digital Presence',
        'Business Challenges',
        'Elegance Presentation',
        'Boutique Feedback',
        'Document Upload',
        'Review & Submit'
    ],

    PRODUCT_CATEGORIES: [
        "Women's Wear", "Men's Wear", "Kids Wear", "Bridal Wear",
        "Ethnic Wear", "Western Wear", "Designer Wear",
        "Custom Stitching", "Alterations", "Accessories", "Ready-made"
    ],

    TECH_PRESENCE: [
        "Website", "Instagram", "Facebook", "WhatsApp Business",
        "Google Business", "Meta Ads", "Google Ads",
        "POS Software", "Inventory Software"
    ],

    CHALLENGES: [
        "Low Sales", "Customer Acquisition", "Competition", "Inventory Issues",
        "Delivery Problems", "Tailor Shortage", "Marketing", "Pricing", "Customer Retention"
    ],

    PRESENTATION: [
        "Marketplace Explained", "Digital Catalogue", "AI Try-On", "Analytics",
        "WhatsApp Integration", "Custom Orders", "Live Shopping", "Mobile App", "Future Features"
    ]
};
