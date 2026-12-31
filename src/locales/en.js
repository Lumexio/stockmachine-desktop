export default {
  "app": {
    "title": "STOCKMACHINE",
    "theme": {
      "dark": "Dark Mode",
      "light": "Light Mode"
    }
  },
  "navigation": {
    "products": "Products",
    "categories": "Categories",
    "racks": "Racks",
    "shelves": "Shelves",
    "suppliers": "Suppliers",
    "settings": "Settings",
    "dashboard": "Dashboard",
    "history": "History"
  },
  "actions": {
    "create": "Create",
    "edit": "Edit",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "close": "Close",
    "confirm": "Confirm",
    "import": "Import",
    "export": "Export stock",
    "entry": "Stock Entry",
    "withdrawal": "Stock Withdrawal",
    "data": "Data",
    "discard": "Discard"
  },
  "modals": {
    "deleteConfirm": "Do you want to delete this record?",
    "import": {
      "title": "Import Data",
      "selectFile": "Select File"
    }
  },
  "messages": {
    "success": {
      "created": "Record created successfully",
      "updated": "Record updated successfully",
      "deleted": "Record deleted successfully",
      "imported": "Data imported and refreshed successfully",
      "exported": "Data exported and refreshed successfully"
    },
    "error": {
      "create": "Error creating record",
      "update": "Error updating record",
      "delete": "Error deleting record",
      "import": "Error during import",
      "export": "Error during export",
      "noLocation": "No location",
      "permissionRequired": "Permission required",
      "cameraPermission": "Camera permission is needed to scan barcodes."
    },
    "confirm": {
      "discard": "Discard changes?"
    },
    "info": {
      "pointCamera": "Point camera at barcode"
    }
  },
  "common": {
    "search": "Search",
    "actions": "Actions",
    "notes": "Notes",
    "noData": "No data",
    "quantity": "Quantity",
    "optional": "Optional"
  },
  "tables": {
    "products": {
      "title": "Products Management",
      "create": "Create Product",
      "edit": "Edit Product",
      "delete": "Delete Product",
      "columns": {
        "name": "Name",
        "category_name": "Category",
        "shelve_name": "Shelve",
        "rack_name": "Rack",
        "quantity": "Quantity",
        "description": "Description",
        "supplier_name": "Supplier",
        "cost_price": "Cost",
        "selling_price": "Price",
        "min_stock": "Min Stock",
        "barcode": "Barcode"
      }
    },
    "suppliers": {
      "title": "Suppliers Management",
      "create": "Create Supplier",
      "edit": "Edit Supplier",
      "delete": "Delete Supplier",
      "columns": {
        "id": "ID",
        "name": "Name",
        "contact_name": "Contact Name",
        "email": "Email",
        "phone": "Phone",
        "address": "Address"
      }
    },
    "categories": {
      "title": "Categories Management",
      "create": "Create Category",
      "edit": "Edit Category",
      "delete": "Delete Category",
      "columns": {
        "id": "ID",
        "name": "Name",
        "description": "Description"
      }
    },
    "shelves": {
      "title": "Shelves Management",
      "create": "Create Shelve",
      "edit": "Edit Shelve",
      "delete": "Delete Shelve",
      "columns": {
        "id": "ID",
        "name": "Name"
      }
    },
    "racks": {
      "title": "Racks Management",
      "create": "Create Rack",
      "edit": "Edit Rack",
      "delete": "Delete Rack",
      "columns": {
        "id": "ID",
        "name": "Name",
        "shelve_name": "Shelve"
      }
    },
    "history": {
      "title": "Operation History",
      "columns": {
        "entity_type": "Entity Type",
        "operation": "Operation",
        "quantity_before": "Qty Before",
        "quantity_after": "Qty After",
        "notes": "Notes",
        "created_at": "Date/Time",
        "user": "User",
        "entity": "Entity",
        "qty_change": "Qty Change"
      }
    }
  },
  "forms": {
    "label": {
      "import": {
        "title": "Drag and drop a file here or click",
        "selectFile": "Select File"
      },
      "products": {
        "name": "Name",
        "quantity": "Quantity",
        "description": "Description",
        "category_name": "Category",
        "shelve_name": "Shelve",
        "rack_name": "Rack",
        "supplier_name": "Supplier",
        "cost_price": "Cost Price",
        "selling_price": "Selling Price",
        "min_stock": "Min Stock Threshold",
        "lead_time_days": "Lead time (days)",
        "status": "Status",
        "barcode": "Barcode"
      },
      "suppliers": {
        "name": "Name",
        "contact_name": "Contact Name",
        "email": "Email",
        "phone": "Phone",
        "address": "Address"
      },
      "categories": {
        "name": "Name",
        "description": "Description"
      },
      "shelves": {
        "name": "Name",
        "description": "Description"
      },
      "racks": {
        "name": "Name",
        "description": "Description",
        "shelve_name": "Shelf"
      }
    },
    "placeholders": {
      "name": "Enter name",
      "description": "Enter description",
      "quantity": "Enter quantity",
      "price": "Enter price",
      "category": "Select category",
      "shelve": "Select shelve",
      "rack": "Select rack",
      "notes": "Notes",
      "barcode": "Scan or enter barcode"
    },
    "validation": {
      "required": "This field is required"
    }
  },
  "auth": {
    "login": "Log In",
    "register": "Register",
    "logout": "Log Out",
    "email": "Email",
    "password": "Password",
    "name": "Full Name",
    "role": "Role",
    "orgName": "Organization Name",
    "orgNameHint": "Leave blank to sign up as an individual",
    "noAccount": "Don't have an account? Register",
    "hasAccount": "Already have an account? Log In",
    "invalidCredentials": "Invalid email or password",
    "continueOffline": "Continue Offline",
    "createAccount": "Create Account",
    "agreeStart": "By creating an account you accept the ",
    "terms": "Terms of Service",
    "agreeAnd": " and the ",
    "privacy": "Privacy Policy",
    "agreeEnd": ".",
    "accountType": "Account Type",
    "individual": "Individual",
    "individualDesc": "Personal use — one inventory",
    "organization": "Organization",
    "orgDesc": "Multi-location inventory for teams",
    "forgotPassword": "Forgot password?",
    "error": "Error",
    "resetRequired": "For security, please set a new password. We'll email you a code.",
    "reset": {
      "title": "Reset password",
      "intro": "Enter your account email and we'll send you a reset code.",
      "sendCode": "Send code",
      "codeSent": "If that email has an account, we sent it a code. It expires in 30 minutes.",
      "code": "Reset code",
      "newPassword": "New password",
      "confirmPassword": "Confirm new password",
      "submit": "Set new password",
      "success": "Password updated. You can log in now.",
      "mismatch": "Passwords do not match",
      "tooShort": "Use at least 8 characters",
      "invalidCode": "Invalid or expired code",
      "resend": "Send a new code",
      "failed": "Something went wrong. Try again."
    },
    "verify": {
      "title": "Confirm your email",
      "body": "We sent a confirmation code to",
      "code": "Confirmation code",
      "submit": "Confirm",
      "resend": "Send a new code",
      "sent": "A new code is on its way. Check your inbox.",
      "invalidCode": "Invalid or expired code",
      "resendFailed": "Couldn't send a new code. Wait a minute and try again.",
      "required": "Confirm your email first, using the code we sent you."
    },
    "changePassword": {
      "title": "Security & Password",
      "currentPassword": "Current password",
      "submit": "Update password",
      "success": "Password updated successfully",
      "wrongCurrent": "Current password is incorrect"
    }
  },
  "settings": {
    "title": "Settings",
    "userProfile": "User Profile",
    "language": "Language",
    "appearance": "Appearance",
    "account": "Account",
    "connectAccount": "Connect Account",
    "loginToSync": "Log in to sync your inventory across devices.",
    "registerOnWeb": "Register on Web",
    "colorSchemes": "Color Schemes",
    "catalogSnapshot": "Catalog Snapshot",
    "snapshotDescription": "Backup your data",
    "snapshotWarning": "Warning",
    "exportSnapshot": "Export Snapshot",
    "importSnapshot": "Import Snapshot",
    "snapshotAdminOnly": "Admin only",
    "googleConnected": "Google Connected",
    "googleNotConnected": "Google Not Connected",
    "connectGoogleDrive": "Connect Google Drive",
    "syncThisDevice": "Sync this device",
    "restoreGoogleDrive": "Restore from Drive",
    "snapshotInvalid": "Invalid snapshot",
    "googleSynced": "Synced",
    "snapshotConfirm": "Confirm?",
    "googleRestored": "Restored",
    "snapshotExported": "Snapshot Exported",
    "snapshotTooLarge": "Snapshot too large",
    "snapshotImported": "Snapshot Imported"
  },
  "welcome": {
    "title": "Welcome to STOCKMACHINE",
    "subtitle": "Connect your account to sync inventory across devices, or continue working offline.",
    "loginBtn": "Log In",
    "registerBtn": "Register Online",
    "offlineBtn": "Continue Offline"
  },
  "sync": {
    "pending": "{n} pending",
    "syncing": "Syncing…",
    "complete": "Sync: {synced} synced, {failed} failed",
    "failed": "Sync Errors",
    "online": "Online",
    "offline": "Offline"
  },
  "dashboard": {
    "title": "Dashboard",
    "totalProducts": "Total Products",
    "lowStock": "Low Stock",
    "movementsToday": "Movements Today",
    "totalEntries": "Total Entries (Qty)",
    "totalWithdrawals": "Total Withdrawals (Qty)",
    "topProducts": "Top Products",
    "stockMovements": "Stock Movements (30 days)",
    "recentOperations": "Recent Operations History",
    "noData": "No data available",
    "lowStockAlert": "Low Stock Alert",
    "categoryStock": "Category Stock Levels",
    "totalValue": "Total Stock Value",
    "totalStock": "Total Stock",
    "movements": "Movements"
  },
  "entityTypes": {
    "product": "Product",
    "category": "Category",
    "rack": "Rack",
    "shelf": "Shelf",
    "supplier": "Supplier"
  },
  "history": {
    "filters": {
      "all": "All",
      "entry": "Entry",
      "withdrawal": "Withdrawal",
      "product": "Product",
      "category": "Category",
      "rack": "Rack",
      "shelf": "Shelf"
    },
    "entity": "Entity",
    "quantityBefore": "Quantity Before",
    "quantityAfter": "Quantity After"
  },
  "importExport": {
    "importTitle": "Import wizard",
    "exportTitle": "Export wizard",
    "export": "Export",
    "stepEntity": "Choose data",
    "stepFile": "Upload file",
    "stepMap": "Map columns",
    "chooseEntity": "Choose what kind of data you want to import.",
    "targetEntity": "Import into",
    "snapshotHint": "A full backup is a JSON file exported from StockMachine. No column mapping is needed.",
    "snapshotEntity": "Full backup (JSON)",
    "selectFile": "Select file",
    "freePlanImport": "The Free plan imports Excel files (.xlsx, .xls). Upgrade to Pro or Max to import CSV and JSON.",
    "snapshotUploaded": "Backup file uploaded. Click Next to check it.",
    "mapHint": "Match each column in your file to a StockMachine field.",
    "fileColumn": "File column",
    "dbField": "StockMachine field",
    "ignoreColumn": "Ignore this column",
    "snapshotValid": "This backup is valid. Importing it updates catalog details without changing stock quantities, costs, suppliers or history.",
    "ready": "Ready to import {count} rows into {entity}.",
    "back": "Back",
    "next": "Next",
    "importBtn": "Import data",
    "invalidJson": "This is not a valid JSON file.",
    "unreadableFile": "This file could not be read. Use an Excel, CSV or JSON file.",
    "emptyFile": "This file has no rows to import.",
    "previewFailed": "The backup could not be checked.",
    "snapshotDone": "Backup imported.",
    "importDone": "Imported {total} rows into {entity}.",
    "importFailed": "Import failed.",
    "exportIntro": "Excel exports the products (with stock, prices and barcodes), categories, shelves, racks and suppliers of the selected location, in the same columns the import uses, so you can edit the file and import it again.",
    "freePlanExport": "The Free plan exports to Excel only. Upgrade to unlock CSV and JSON.",
    "excelFormat": "Excel (.xlsx), one sheet per type",
    "jsonFormat": "JSON backup (best for backups)",
    "exportBtn": "Export all data",
    "exportFailed": "Export failed.",
    "location": "Rows will be added to: {location}",
    "chooseLocation": "Choose one location (not \"All locations\") before importing.",
    "planLimit": "This file has {count} rows, more than your plan has room for. Nothing was imported. Upgrade your plan or import fewer rows.",
    "mapName": "Match one column to Name to continue.",
    "preview": "First rows as they will be saved:",
    "willSkip": "{count} rows will be skipped:",
    "moreSkipped": "…and {count} more.",
    "nothingToImport": "No rows can be imported. Check the skipped rows below, fix the file and upload it again.",
    "skippedRow": "Row {row}: {reason}",
    "templateHint": "Not sure which columns to use? Download a template, fill it in and upload it here.",
    "downloadTemplate": "Download template",
    "downloadSkipped": "Download skipped rows",
    "problemColumn": "Problem",
    "wasSkipped": "{count} rows were skipped. Download them, fix them and import the file again:",
    "sheet": "Sheet",
    "csvFormat": "CSV (.csv), products only",
    "problems": {
      "missingName": "the name is empty",
      "notNumber": "{field} is not a number ({value})",
      "negative": "{field} cannot be negative",
      "badEmail": "the email is not valid ({value})",
      "tooLong": "{field} is too long (max {max} characters)",
      "exists": "\"{name}\" already exists here",
      "duplicateInFile": "same name as row {first}"
    },
    "fields": {
      "name": "Name",
      "quantity": "Quantity",
      "description": "Description",
      "category_name": "Category name",
      "shelve_name": "Shelf name",
      "contact_name": "Contact name",
      "email": "Email",
      "phone": "Phone",
      "rack_name": "Rack name",
      "supplier_name": "Supplier name",
      "barcode": "Barcode",
      "cost_price": "Cost price",
      "selling_price": "Selling price",
      "min_stock": "Minimum stock",
      "address": "Address"
    }
  },
  "billing": {
    "manage": "Manage subscription",
    "portalFailed": "Could not open the subscription page. Try again in a moment."
  },
  "team": {
    "actions": "Actions",
    "makeAdmin": "Make admin",
    "makeMember": "Make member",
    "remove": "Remove",
    "removeConfirm": "Remove {name} from this organization? They keep their account but lose access to its data.",
    "changeFailed": "The change could not be saved. Refresh the page and try again."
  },
  "support": {
    "badge": "Supporter",
    "buyCoffee": "Buy the dev a coffee"
  },
  "scanner": {
    "notFound": "No product has barcode {code}",
    "inStock": "{count} in stock · barcode {code}",
    "createHint": "Create a product with this barcode?",
    "create": "Create product"
  },
  "reorder": {
    "title": "Reorder suggestions",
    "body": "Suggested minimums from the last 30 days of use: enough to cover the lead time, plus a safety margin for about a 95% chance of not running out while you wait for stock.",
    "dailyUse": "Daily use",
    "leadTime": "Lead time (days)",
    "current": "Current minimum",
    "suggested": "Suggested",
    "apply": "Apply",
    "empty": "No suggestions: products need recent withdrawals, or already match.",
    "loadFailed": "Could not load the suggestions."
  },
  "trial": {
    "daysLeft": "Pro trial: {days} days left",
    "lastDay": "Last day of your Pro trial",
    "body": "When it ends you keep all your data on the Free plan (100 products, 1 location). Choose a plan to keep Pro.",
    "choose": "Choose a plan"
  },
  "setupChecklist": {
    "title": "Get set up",
    "progress": "{done} of {total} done",
    "pro": "Pro",
    "open": "Go",
    "product": "Add your first product",
    "productHint": "Everything else starts here.",
    "stockEntry": "Record a stock entry",
    "stockEntryHint": "Receive stock so quantities and low-stock alerts are right.",
    "labels": "Label your products",
    "labelsHint": "Print QR labels from the mobile app, or add a barcode to a product.",
    "teammate": "Invite a teammate",
    "teammateHint": "Share the work. Invitations are on your profile.",
    "mercadolibre": "Connect Mercado Libre",
    "mercadolibreHint": "Keep your listings' stock in sync automatically."
  },
  "digest": {
    "label": "Weekly summary email",
    "hint": "Every Monday: what is running low, best sellers and how much stock moved."
  },
  "usage": {
    "title": "{plan} usage",
    "products": "Products",
    "locations": "Locations",
    "accounts": "Accounts",
    "nearLimit": "You are close to your plan's limit. Upgrade before it stops new additions.",
    "atLimit": "You reached your plan's limit: new additions are paused until you upgrade. Nothing is deleted.",
    "nearLimitMax": "You are close to the Max plan's limit. Remove items you no longer need, or contact us for more room.",
    "atLimitMax": "You reached the Max plan's limit: new additions are paused. Remove items you no longer need, or contact us. Nothing is deleted.",
    "seePlans": "See plans",
    "proBadge": "Pro"
  }
};
