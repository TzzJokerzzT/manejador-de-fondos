# Manejo de Fondos - BTG Pactual

## Descripción del Proyecto

Aplicación web desarrollada como prueba técnica para **BTG Pactual** que permite a los usuarios gestionar suscripciones a fondos de inversión colombianos (FPV/FIC). La aplicación simula un sistema completo de manejo de fondos donde los usuarios pueden:

- Visualizar fondos de inversión disponibles con sus montos mínimos
- Suscribirse a fondos con validación de saldo y monto mínimo
- Cancelar suscripciones activas con devolución automática del saldo
- Consultar el historial completo de transacciones
- Seleccionar método de notificación preferido (Email o SMS)
- **Persistencia de datos en localStorage** para mantener el estado entre sesiones

El usuario inicia con un saldo de **COP $500.000** y puede gestionar sus inversiones en 5 fondos predefinidos.

---

## Tecnologías Utilizadas

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| **Angular** | ^18.2.0 | Framework principal con componentes standalone |
| **TypeScript** | ~5.5.2 | Lenguaje de programación tipado |
| **RxJS** | ~7.8.0 | Programación reactiva con Observables |
| **Zone.js** | ~0.14.10 | Detección de cambios de Angular |
| **Karma** | ~6.4.0 | Test runner |
| **Jasmine** | ~5.2.0 | Framework de testing |
| **CSS Puro** | - | Estilos y animaciones sin frameworks |

---

## Cómo Instalar y Usar el Proyecto

### Prerrequisitos

- Node.js 18+
- npm 9+
- Firefox (para ejecutar tests)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/usuario/manejo-de-fondos.git

# Entrar al directorio
cd manejo-de-fondos

# Instalar dependencias
npm install
```

### Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm start` | Inicia el servidor de desarrollo en `http://localhost:4200` |
| `npm run build` | Compila la aplicación para producción |
| `npm test` | Ejecuta las pruebas unitarias (210 tests) |
| `npm run watch` | Compila en modo watch para desarrollo |

### Rutas de la Aplicación

| Ruta | Descripción |
|------|-------------|
| `/fondos` | Lista de fondos disponibles para suscripción |
| `/suscripciones` | Fondos a los que el usuario está suscrito |
| `/historial` | Historial de transacciones realizadas |

---

## Arquitectura Implementada

El proyecto implementa **Vertical Slice Architecture**, organizando el código por dominio funcional (features) en lugar de capas técnicas horizontales. Cada feature contiene todo lo necesario para funcionar de forma independiente.

### Diagrama de Carpetas

```
src/
├── app/
│   ├── core/                              # Núcleo de la aplicación
│   │   ├── interceptors/                  # Interceptores HTTP
│   │   │   ├── error.interceptor.ts       # Manejo global de errores HTTP
│   │   │   ├── loading.interceptor.ts     # Estado de carga global
│   │   │   └── index.ts                   # Barrel export
│   │   │
│   │   ├── models/                        # Interfaces y tipos
│   │   │   ├── fund.model.ts              # Fund interface
│   │   │   ├── user.model.ts              # User, Subscription interfaces
│   │   │   ├── transaction.model.ts       # Transaction interface
│   │   │   └── index.ts                   # Barrel export
│   │   │
│   │   └── services/                      # Servicios de dominio
│   │       ├── fund.service.ts            # Gestión de fondos
│   │       ├── user.service.ts            # Estado del usuario y suscripciones
│   │       ├── transaction.service.ts     # Historial de transacciones
│   │       ├── notification.service.ts    # Notificaciones toast y email/SMS
│   │       ├── *.spec.ts                  # Tests unitarios
│   │       └── index.ts                   # Barrel export
│   │
│   ├── features/                          # Módulos funcionales (Vertical Slices)
│   │   │
│   │   ├── funds/                         # Feature: Fondos de inversión
│   │   │   ├── components/
│   │   │   │   ├── fund-card/             # Tarjeta individual de fondo
│   │   │   │   │   ├── fund-card.component.ts
│   │   │   │   │   ├── fund-card.component.html
│   │   │   │   │   ├── fund-card.component.css
│   │   │   │   │   └── fund-card.component.spec.ts
│   │   │   │   │
│   │   │   │   └── fund-list/             # Lista de fondos disponibles
│   │   │   │       ├── fund-list.component.ts
│   │   │   │       ├── fund-list.component.html
│   │   │   │       ├── fund-list.component.css
│   │   │   │       └── fund-list.component.spec.ts
│   │   │   │
│   │   │   ├── funds.routes.ts            # Rutas del feature
│   │   │   └── index.ts                   # Barrel export
│   │   │
│   │   ├── subscriptions/                 # Feature: Suscripciones
│   │   │   ├── components/
│   │   │   │   ├── subscription-list/     # Lista de suscripciones activas
│   │   │   │   ├── subscription-modal/    # Modal para nueva suscripción
│   │   │   │   └── cancel-confirm-modal/  # Modal de confirmación de cancelación
│   │   │   │
│   │   │   ├── subscriptions.routes.ts
│   │   │   └── index.ts
│   │   │
│   │   └── transactions/                  # Feature: Historial
│   │       ├── components/
│   │       │   └── transaction-list/      # Lista de transacciones
│   │       │
│   │       ├── transactions.routes.ts
│   │       └── index.ts
│   │
│   ├── shared/                            # Componentes compartidos
│   │   ├── components/
│   │   │   ├── header/                    # Navegación y saldo del usuario
│   │   │   ├── layout/                    # Layout principal de la app
│   │   │   └── notification-toast/        # Notificaciones toast
│   │   │
│   │   └── index.ts
│   │
│   ├── app.component.ts                   # Componente raíz
│   ├── app.config.ts                      # Configuración de providers
│   └── app.routes.ts                      # Rutas principales con lazy loading
│
├── styles.css                             # Estilos globales y variables CSS
├── main.ts                                # Bootstrap de la aplicación
└── index.html                             # HTML principal
```

---

## Funciones y Servicios Importantes por Feature

### Core Services

#### **UserService** - Gestión del Usuario
Maneja el estado del usuario, saldo y suscripciones con **persistencia en localStorage**.

| Método | Descripción |
|--------|-------------|
| `user$` | Observable del estado actual del usuario |
| `getUser()` | Retorna el usuario actual de forma síncrona |
| `getSaldo()` | Retorna el saldo disponible (COP) |
| `getSuscripciones()` | Retorna array de suscripciones activas |
| `isSubscribedToFund(fondoId)` | Verifica si ya está suscrito a un fondo |
| `canSubscribe(fund, monto)` | Valida si puede suscribirse (saldo, monto mínimo, duplicados) |
| `subscribe(fund, monto, notificacion)` | Crea suscripción y descuenta saldo |
| `cancelSubscription(fondoId)` | Cancela suscripción y devuelve saldo |

**localStorage key:** `mdf_user`

---

#### **FundService** - Catálogo de Fondos
Proporciona los fondos de inversión disponibles (datos estáticos).

| Método | Descripción |
|--------|-------------|
| `funds$` | Observable de todos los fondos disponibles |
| `loading$` | Observable del estado de carga |
| `getFunds()` | Retorna todos los fondos (simula delay de red) |
| `getFundById(id)` | Retorna un fondo específico por ID |

**Fondos disponibles:**
| ID | Nombre | Monto Mínimo | Categoría |
|----|--------|--------------|-----------|
| 1 | FPV_BTG_PACTUAL_RECAUDADORA | $75.000 | FPV |
| 2 | FPV_BTG_PACTUAL_ECOPETROL | $125.000 | FPV |
| 3 | DEUDAPRIVADA | $50.000 | FIC |
| 4 | FDO-ACCIONES | $250.000 | FIC |
| 5 | FPV_BTG_PACTUAL_DINAMICA | $100.000 | FPV |

---

#### **TransactionService** - Historial de Transacciones
Registra y persiste todas las transacciones de apertura/cancelación.

| Método | Descripción |
|--------|-------------|
| `transactions$` | Observable de todas las transacciones |
| `getTransactions()` | Retorna transacciones de forma síncrona |
| `addTransaction(tipo, fondoId, fondoNombre, monto, notificacion)` | Registra nueva transacción |

**localStorage key:** `mdf_transactions`

---

#### **NotificationService** - Notificaciones
Gestiona notificaciones toast y simula envío de email/SMS.

| Método | Descripción |
|--------|-------------|
| `notifications$` | Observable de notificaciones activas |
| `sendNotification(metodo, fondoNombre, accion)` | Simula envío de email/SMS |
| `addNotification(tipo, mensaje)` | Muestra toast (auto-remove 5s) |
| `removeNotification(id)` | Elimina notificación manualmente |
| `clearAll()` | Limpia todas las notificaciones |

---

### Feature: Funds (Fondos)

| Componente | Descripción |
|------------|-------------|
| **FundListComponent** | Contenedor que carga los fondos, verifica estado de suscripción y abre el modal de suscripción |
| **FundCardComponent** | Tarjeta presentacional con info del fondo (nombre, categoría, monto mínimo) y botón de suscribir. Muestra badge si ya está suscrito |

---

### Feature: Subscriptions (Suscripciones)

| Componente | Descripción |
|------------|-------------|
| **SubscriptionListComponent** | Muestra suscripciones activas del usuario con saldo invertido y permite iniciar cancelación |
| **SubscriptionModalComponent** | Formulario reactivo para crear suscripción. Valida monto mínimo, saldo disponible y preferencia de notificación |
| **CancelConfirmModalComponent** | Diálogo de confirmación para cancelar suscripción con estado de procesamiento |

---

### Feature: Transactions (Historial)

| Componente | Descripción |
|------------|-------------|
| **TransactionListComponent** | Tabla con historial de transacciones: tipo (apertura/cancelación), fondo, monto, fecha y método de notificación |

---

### Shared Components

| Componente | Descripción |
|------------|-------------|
| **HeaderComponent** | Navegación principal con nombre de usuario, saldo actual y menú responsive |
| **LayoutComponent** | Layout wrapper con header, router-outlet y contenedor de notificaciones |
| **NotificationToastComponent** | Componente de toast con estilos success/error/info y botón de cerrar |

---

## Modelos de Datos

```typescript
// Fondo de inversión
interface Fund {
  id: number;
  nombre: string;
  montoMinimo: number;
  categoria: 'FPV' | 'FIC';
}

// Usuario
interface User {
  id: string;
  nombre: string;
  saldo: number;
  suscripciones: Subscription[];
}

// Suscripción activa
interface Subscription {
  fondoId: number;
  fondoNombre: string;
  monto: number;
  fechaSuscripcion: Date;
  notificacion: 'email' | 'sms';
}

// Transacción histórica
interface Transaction {
  id: string;
  tipo: 'apertura' | 'cancelacion';
  fondoId: number;
  fondoNombre: string;
  fecha: Date;
  monto: number;
  notificacion: 'email' | 'sms';
}
```

---

## Testing

El proyecto incluye **210 tests unitarios** que cubren todos los servicios y componentes.

```bash
# Ejecutar tests
npm test

# Ejecutar tests con cobertura
ng test --no-watch --code-coverage
```

Los tests se ejecutan en **FirefoxHeadless** usando Karma y Jasmine.

---

## Licencia

Este proyecto fue desarrollado como prueba técnica para **BTG Pactual**.
