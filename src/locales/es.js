export default {
  "app": {
    "title": "STOCKMACHINE",
    "theme": {
      "dark": "Modo Oscuro",
      "light": "Modo Claro"
    }
  },
  "navigation": {
    "products": "Productos",
    "categories": "Categorías",
    "racks": "Estantes",
    "shelves": "Repisas",
    "suppliers": "Proveedores",
    "settings": "Ajustes",
    "dashboard": "Panel",
    "history": "Historial"
  },
  "actions": {
    "create": "Crear",
    "edit": "Editar",
    "delete": "Eliminar",
    "save": "Guardar",
    "cancel": "Cancelar",
    "close": "Cerrar",
    "confirm": "Confirmar",
    "import": "Importar",
    "export": "Exportar stock",
    "entry": "Entrada de stock",
    "withdrawal": "Salida de stock",
    "data": "Datos",
    "discard": "Descartar"
  },
  "modals": {
    "deleteConfirm": "¿Quieres eliminar este registro?",
    "import": {
      "title": "Importar Datos",
      "selectFile": "Seleccionar Archivo"
    }
  },
  "messages": {
    "success": {
      "created": "Registro creado correctamente",
      "updated": "Registro actualizado correctamente",
      "deleted": "Registro eliminado correctamente",
      "imported": "Datos importados y actualizados correctamente",
      "exported": "Datos exportados y actualizados correctamente"
    },
    "error": {
      "create": "Error al crear el registro",
      "update": "Error al actualizar el registro",
      "delete": "Error al eliminar el registro",
      "import": "Error durante la importación",
      "export": "Error durante la exportación",
      "noLocation": "Sin ubicación",
      "permissionRequired": "Permiso requerido",
      "cameraPermission": "Se necesita permiso de la cámara para escanear."
    },
    "confirm": {
      "discard": "¿Descartar cambios?"
    },
    "info": {
      "pointCamera": "Apunte la cámara al código"
    }
  },
  "common": {
    "search": "Buscar",
    "actions": "Acciones",
    "notes": "Notas",
    "noData": "Sin datos",
    "quantity": "Cantidad",
    "optional": "Opcional"
  },
  "tables": {
    "products": {
      "title": "Gestión de Productos",
      "create": "Crear Producto",
      "edit": "Editar Producto",
      "delete": "Eliminar Producto",
      "columns": {
        "name": "Nombre",
        "category_name": "Categoría",
        "shelve_name": "Estante",
        "rack_name": "Rack",
        "quantity": "Cantidad",
        "description": "Descripción",
        "supplier_name": "Proveedor",
        "cost_price": "Costo",
        "selling_price": "Precio",
        "min_stock": "Stock Mín",
        "barcode": "Código de Barras"
      }
    },
    "suppliers": {
      "title": "Gestión de Proveedores",
      "create": "Crear Proveedor",
      "edit": "Editar Proveedor",
      "delete": "Eliminar Proveedor",
      "columns": {
        "id": "ID",
        "name": "Nombre",
        "contact_name": "Nombre de Contacto",
        "email": "Correo Electrónico",
        "phone": "Teléfono",
        "address": "Dirección"
      }
    },
    "categories": {
      "title": "Gestión de Categorías",
      "create": "Crear Categoría",
      "edit": "Editar Categoría",
      "delete": "Eliminar Categoría",
      "columns": {
        "id": "ID",
        "name": "Nombre",
        "description": "Descripción"
      }
    },
    "shelves": {
      "title": "Gestión de Estantes",
      "create": "Crear Estante",
      "edit": "Editar Estante",
      "delete": "Eliminar Estante",
      "columns": {
        "id": "ID",
        "name": "Nombre"
      }
    },
    "racks": {
      "title": "Gestión de Racks",
      "create": "Crear Rack",
      "edit": "Editar Rack",
      "delete": "Eliminar Rack",
      "columns": {
        "id": "ID",
        "name": "Nombre",
        "shelve_name": "Estante"
      }
    },
    "history": {
      "title": "Historial de Operaciones",
      "columns": {
        "entity_type": "Tipo de entidad",
        "operation": "Operación",
        "quantity_before": "Cant. antes",
        "quantity_after": "Cant. después",
        "notes": "Notas",
        "created_at": "Fecha/Hora",
        "user": "Usuario",
        "entity": "Entidad",
        "qty_change": "Cambio de cant."
      }
    }
  },
  "forms": {
    "label": {
      "import": {
        "title": "Arrastra y suelta un archivo o haz clic para seleccionar",
        "selectFile": "Seleccionar Archivo"
      },
      "products": {
        "name": "Nombre",
        "quantity": "Cantidad",
        "description": "Descripción",
        "category_name": "Categoría",
        "shelve_name": "Estante",
        "rack_name": "Rack",
        "supplier_name": "Proveedor",
        "cost_price": "Precio de Costo",
        "selling_price": "Precio de Venta",
        "min_stock": "Límite de Stock Mínimo",
        "lead_time_days": "Tiempo de reposición (días)",
        "status": "Estado",
        "barcode": "Código de Barras"
      },
      "suppliers": {
        "name": "Nombre",
        "contact_name": "Nombre de Contacto",
        "email": "Correo Electrónico",
        "phone": "Teléfono",
        "address": "Dirección"
      },
      "categories": {
        "name": "Nombre",
        "description": "Descripción"
      },
      "shelves": {
        "name": "Nombre",
        "description": "Descripción"
      },
      "racks": {
        "name": "Nombre",
        "description": "Descripción",
        "shelve_name": "Estante"
      }
    },
    "placeholders": {
      "name": "Ingrese nombre",
      "description": "Ingrese descripción",
      "quantity": "Ingrese cantidad",
      "price": "Ingrese precio",
      "category": "Seleccione categoría",
      "shelve": "Seleccione estante",
      "rack": "Seleccione rack",
      "notes": "Notas",
      "barcode": "Escanear o ingresar código de barras"
    },
    "validation": {
      "required": "Este campo es requerido"
    }
  },
  "auth": {
    "login": "Iniciar sesión",
    "register": "Registrarse",
    "logout": "Cerrar sesión",
    "email": "Correo electrónico",
    "password": "Contraseña",
    "name": "Nombre completo",
    "role": "Rol",
    "orgName": "Nombre de la organización",
    "orgNameHint": "Déjelo en blanco para registrarse como individuo",
    "noAccount": "¿No tienes cuenta? Regístrate",
    "hasAccount": "¿Ya tienes cuenta? Inicia sesión",
    "invalidCredentials": "Correo o contraseña incorrectos",
    "continueOffline": "Continuar sin conexión",
    "createAccount": "Crear cuenta",
    "agreeStart": "Al crear una cuenta aceptas los ",
    "terms": "Términos del servicio",
    "agreeAnd": " y el ",
    "privacy": "Aviso de privacidad",
    "agreeEnd": ".",
    "accountType": "Tipo de cuenta",
    "individual": "Individual",
    "individualDesc": "Uso personal — un inventario",
    "organization": "Organización",
    "orgDesc": "Inventario multi-ubicación para equipos",
    "forgotPassword": "¿Olvidaste tu contraseña?",
    "error": "Error",
    "resetRequired": "Por seguridad, establece una nueva contraseña. Te enviaremos un código por correo.",
    "reset": {
      "title": "Restablecer contraseña",
      "intro": "Ingresa el correo de tu cuenta y te enviaremos un código de restablecimiento.",
      "sendCode": "Enviar código",
      "codeSent": "Si ese correo tiene una cuenta, le enviamos un código. Caduca en 30 minutos.",
      "code": "Código de restablecimiento",
      "newPassword": "Nueva contraseña",
      "confirmPassword": "Confirmar nueva contraseña",
      "submit": "Guardar nueva contraseña",
      "success": "Contraseña actualizada. Ya puedes iniciar sesión.",
      "mismatch": "Las contraseñas no coinciden",
      "tooShort": "Usa al menos 8 caracteres",
      "invalidCode": "Código inválido o caducado",
      "resend": "Enviar otro código",
      "failed": "Algo salió mal. Inténtalo de nuevo."
    },
    "verify": {
      "title": "Confirma tu correo",
      "body": "Enviamos un código de confirmación a",
      "code": "Código de confirmación",
      "submit": "Confirmar",
      "resend": "Enviar un código nuevo",
      "sent": "Un código nuevo va en camino. Revisa tu bandeja de entrada.",
      "invalidCode": "Código inválido o vencido",
      "resendFailed": "No se pudo enviar un código nuevo. Espera un minuto e inténtalo de nuevo.",
      "required": "Primero confirma tu correo con el código que te enviamos."
    },
    "changePassword": {
      "title": "Seguridad y contraseña",
      "currentPassword": "Contraseña actual",
      "submit": "Actualizar contraseña",
      "success": "Contraseña actualizada correctamente",
      "wrongCurrent": "La contraseña actual es incorrecta"
    }
  },
  "settings": {
    "title": "Ajustes",
    "userProfile": "Perfil de usuario",
    "language": "Idioma",
    "appearance": "Apariencia",
    "account": "Cuenta",
    "connectAccount": "Conectar cuenta",
    "loginToSync": "Inicia sesión para sincronizar tu inventario entre dispositivos.",
    "registerOnWeb": "Registrarse en la web",
    "colorSchemes": "Esquemas de Color",
    "catalogSnapshot": "Respaldo de Catálogo",
    "snapshotDescription": "Respalda tus datos",
    "snapshotWarning": "Advertencia",
    "exportSnapshot": "Exportar",
    "importSnapshot": "Importar",
    "snapshotAdminOnly": "Solo admin",
    "googleConnected": "Google Conectado",
    "googleNotConnected": "Google No Conectado",
    "connectGoogleDrive": "Conectar Google Drive",
    "syncThisDevice": "Sincronizar este disp.",
    "restoreGoogleDrive": "Restaurar de Drive",
    "snapshotInvalid": "Respaldo inválido",
    "googleSynced": "Sincronizado",
    "snapshotConfirm": "¿Confirmar?",
    "googleRestored": "Restaurado",
    "snapshotExported": "Exportado",
    "snapshotTooLarge": "Respaldo muy grande",
    "snapshotImported": "Importado"
  },
  "welcome": {
    "title": "Bienvenido a STOCKMACHINE",
    "subtitle": "Conecta tu cuenta para sincronizar el inventario entre dispositivos, o continúa trabajando sin conexión.",
    "loginBtn": "Iniciar sesión",
    "registerBtn": "Registrarse en línea",
    "offlineBtn": "Continuar sin conexión"
  },
  "sync": {
    "pending": "{n} pendientes",
    "syncing": "Sincronizando…",
    "complete": "Sync: {synced} sincronizados, {failed} fallidos",
    "failed": "Errores de sincronización",
    "online": "En línea",
    "offline": "Sin conexión"
  },
  "dashboard": {
    "title": "Panel",
    "totalProducts": "Total de productos",
    "lowStock": "Stock bajo",
    "movementsToday": "Movimientos hoy",
    "totalEntries": "Total Entradas (Cant.)",
    "totalWithdrawals": "Total Salidas (Cant.)",
    "topProducts": "Productos más activos",
    "stockMovements": "Movimientos de stock (30 días)",
    "recentOperations": "Historial de operaciones recientes",
    "noData": "Sin datos disponibles",
    "lowStockAlert": "Alerta de stock bajo",
    "categoryStock": "Niveles de stock por categoría",
    "totalValue": "Valor Total de Stock",
    "totalStock": "Stock Total",
    "movements": "Movimientos"
  },
  "entityTypes": {
    "product": "Producto",
    "category": "Categoría",
    "rack": "Estante",
    "shelf": "Repisa",
    "supplier": "Proveedor"
  },
  "history": {
    "filters": {
      "all": "Todos",
      "entry": "Entrada",
      "withdrawal": "Salida",
      "product": "Producto",
      "category": "Categoría",
      "rack": "Estante",
      "shelf": "Estante"
    },
    "entity": "Entidad",
    "quantityBefore": "Cant Antes",
    "quantityAfter": "Cant Después"
  },
  "importExport": {
    "importTitle": "Asistente de importación",
    "exportTitle": "Asistente de exportación",
    "export": "Exportar",
    "stepEntity": "Elegir datos",
    "stepFile": "Subir archivo",
    "stepMap": "Asignar columnas",
    "chooseEntity": "Elige qué tipo de datos quieres importar.",
    "targetEntity": "Importar en",
    "snapshotHint": "Una copia completa es un archivo JSON exportado desde StockMachine. No hace falta asignar columnas.",
    "snapshotEntity": "Copia completa (JSON)",
    "selectFile": "Seleccionar archivo",
    "freePlanImport": "El plan Free importa archivos de Excel (.xlsx, .xls). Mejora a Pro o Max para importar CSV y JSON.",
    "snapshotUploaded": "Copia subida. Pulsa Siguiente para revisarla.",
    "mapHint": "Relaciona cada columna de tu archivo con un campo de StockMachine.",
    "fileColumn": "Columna del archivo",
    "dbField": "Campo de StockMachine",
    "ignoreColumn": "Ignorar esta columna",
    "snapshotValid": "La copia es válida. Al importarla se actualizan los datos del catálogo sin cambiar existencias, costos, proveedores ni historial.",
    "ready": "Listo para importar {count} filas en {entity}.",
    "back": "Atrás",
    "next": "Siguiente",
    "importBtn": "Importar datos",
    "invalidJson": "Este no es un archivo JSON válido.",
    "unreadableFile": "No se pudo leer el archivo. Usa un archivo de Excel, CSV o JSON.",
    "emptyFile": "El archivo no tiene filas para importar.",
    "previewFailed": "No se pudo revisar la copia.",
    "snapshotDone": "Copia importada.",
    "importDone": "Se importaron {total} filas en {entity}.",
    "importFailed": "La importación falló.",
    "exportIntro": "Excel exporta los productos (con existencias, precios y códigos de barras), categorías, repisas, estantes y proveedores de la ubicación seleccionada, con las mismas columnas que usa la importación, para que puedas editar el archivo e importarlo de nuevo.",
    "freePlanExport": "El plan Free solo exporta a Excel. Mejora tu plan para obtener CSV y JSON.",
    "excelFormat": "Excel (.xlsx), una hoja por tipo",
    "jsonFormat": "Copia JSON (ideal para respaldos)",
    "exportBtn": "Exportar todo",
    "exportFailed": "La exportación falló.",
    "location": "Las filas se agregarán a: {location}",
    "chooseLocation": "Elige una ubicación (no \"Todas las ubicaciones\") antes de importar.",
    "planLimit": "Este archivo tiene {count} filas, más de las que permite tu plan. No se importó nada. Mejora tu plan o importa menos filas.",
    "mapName": "Relaciona una columna con Nombre para continuar.",
    "preview": "Primeras filas tal como se guardarán:",
    "willSkip": "Se omitirán {count} filas:",
    "moreSkipped": "…y {count} más.",
    "nothingToImport": "No hay filas que se puedan importar. Revisa las filas omitidas abajo, corrige el archivo y súbelo de nuevo.",
    "skippedRow": "Fila {row}: {reason}",
    "templateHint": "¿No sabes qué columnas usar? Descarga una plantilla, llénala y súbela aquí.",
    "downloadTemplate": "Descargar plantilla",
    "downloadSkipped": "Descargar filas omitidas",
    "problemColumn": "Problema",
    "wasSkipped": "Se omitieron {count} filas. Descárgalas, corrígelas e impórtalas de nuevo:",
    "sheet": "Hoja",
    "csvFormat": "CSV (.csv), solo productos",
    "problems": {
      "missingName": "el nombre está vacío",
      "notNumber": "{field} no es un número ({value})",
      "negative": "{field} no puede ser negativo",
      "badEmail": "el correo no es válido ({value})",
      "tooLong": "{field} es demasiado largo (máximo {max} caracteres)",
      "exists": "\"{name}\" ya existe aquí",
      "duplicateInFile": "mismo nombre que la fila {first}"
    },
    "fields": {
      "name": "Nombre",
      "quantity": "Cantidad",
      "description": "Descripción",
      "category_name": "Nombre de categoría",
      "shelve_name": "Nombre de repisa",
      "contact_name": "Nombre de contacto",
      "email": "Correo electrónico",
      "phone": "Teléfono",
      "rack_name": "Nombre de estante",
      "supplier_name": "Nombre del proveedor",
      "barcode": "Código de barras",
      "cost_price": "Precio de costo",
      "selling_price": "Precio de venta",
      "min_stock": "Stock mínimo",
      "address": "Dirección"
    }
  },
  "billing": {
    "manage": "Administrar suscripción",
    "portalFailed": "No se pudo abrir la página de la suscripción. Inténtalo de nuevo en un momento."
  },
  "team": {
    "actions": "Acciones",
    "makeAdmin": "Hacer administrador",
    "makeMember": "Hacer miembro",
    "remove": "Quitar",
    "removeConfirm": "¿Quitar a {name} de esta organización? Conserva su cuenta, pero pierde el acceso a sus datos.",
    "changeFailed": "No se pudo guardar el cambio. Recarga la página e inténtalo de nuevo."
  },
  "support": {
    "badge": "Supporter",
    "buyCoffee": "Invítale un café al desarrollador"
  },
  "scanner": {
    "notFound": "Ningún producto tiene el código {code}",
    "inStock": "{count} en stock · código {code}",
    "createHint": "¿Crear un producto con este código?",
    "create": "Crear producto"
  },
  "reorder": {
    "title": "Sugerencias de reorden",
    "body": "Mínimos sugeridos según el uso de los últimos 30 días: lo necesario para cubrir el tiempo de reposición, más un margen de seguridad para tener alrededor de un 95 % de probabilidad de no quedarte sin stock mientras llega.",
    "dailyUse": "Uso diario",
    "leadTime": "Reposición (días)",
    "current": "Mínimo actual",
    "suggested": "Sugerido",
    "apply": "Aplicar",
    "empty": "Sin sugerencias: los productos necesitan salidas recientes, o ya coinciden.",
    "loadFailed": "No se pudieron cargar las sugerencias."
  },
  "trial": {
    "daysLeft": "Prueba de Pro: quedan {days} días",
    "lastDay": "Último día de tu prueba de Pro",
    "body": "Al terminar conservas todos tus datos en el plan Gratis (100 productos, 1 ubicación). Elige un plan para seguir con Pro.",
    "choose": "Elegir un plan"
  },
  "setupChecklist": {
    "title": "Empieza aquí",
    "progress": "{done} de {total} listos",
    "pro": "Pro",
    "open": "Ir",
    "product": "Agrega tu primer producto",
    "productHint": "Todo lo demás empieza aquí.",
    "stockEntry": "Registra una entrada de stock",
    "stockEntryHint": "Recibe stock para que las cantidades y alertas de stock bajo sean correctas.",
    "labels": "Etiqueta tus productos",
    "labelsHint": "Imprime etiquetas QR desde la app móvil o agrega un código de barras a un producto.",
    "teammate": "Invita a alguien de tu equipo",
    "teammateHint": "Reparte el trabajo. Las invitaciones están en tu perfil.",
    "mercadolibre": "Conecta Mercado Libre",
    "mercadolibreHint": "Mantén el stock de tus publicaciones sincronizado automáticamente."
  },
  "digest": {
    "label": "Resumen semanal por correo",
    "hint": "Cada lunes: lo que se está agotando, los más vendidos y cuánto stock se movió."
  },
  "usage": {
    "title": "Uso de {plan}",
    "products": "Productos",
    "locations": "Ubicaciones",
    "accounts": "Cuentas",
    "nearLimit": "Estás cerca del límite de tu plan. Mejora antes de que se detengan las altas nuevas.",
    "atLimit": "Llegaste al límite de tu plan: las altas nuevas se pausan hasta que mejores. No se borra nada.",
    "nearLimitMax": "Estás cerca del límite del plan Max. Quita artículos que ya no uses o contáctanos para tener más espacio.",
    "atLimitMax": "Llegaste al límite del plan Max: las altas nuevas se pausan. Quita artículos que ya no uses o contáctanos. No se borra nada.",
    "seePlans": "Ver planes",
    "proBadge": "Pro"
  }
};
