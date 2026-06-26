# StudyReminder

Aplicación móvil de recordatorios académicos para estudiantes, construida con React Native y Expo. Funciona **100% offline**: sin backend, sin cuentas, sin red. Todos los datos persisten localmente en el dispositivo.

> Trabajo Integrador Final — Curso de React Native UTN.

---

## Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| React Native | 0.76.9 | Framework mobile |
| Expo SDK | 52 | Toolchain y build |
| TypeScript | 5.3 | Tipado estático |
| React Navigation | 7 | Navegación (Stack + Tabs + Drawer) |
| AsyncStorage | 1.23 | Persistencia local |
| expo-notifications | 0.29 | Recordatorios locales (100% offline) |
| @react-native-community/datetimepicker | 8.2 | Selector nativo de fecha y hora |
| expo-image-picker | 16.0 | Foto de perfil desde cámara o galería |
| expo-file-system | 18.0 | Persistencia local de la imagen de perfil |
| lucide-react-native + react-native-svg | 1.21 / 15.8 | Iconografía vectorial |
| react-native-calendars | 1.1314.0 | Pantalla Calendario |
| Context API | — | Estado global del usuario |
| Jest + Testing Library | 29 / 13 | Suite de tests |

---

## Funcionalidades

- **Onboarding**: captura del nombre del usuario en el primer inicio, sin login ni contraseñas.
- **Tour de bienvenida**: recorrido interactivo de las funciones principales al primer inicio. Reaccesible desde el perfil.
- **CRUD de eventos**: creación, visualización, edición y eliminación con campos de título, materia, categoría, fecha, hora y notas.
- **Selector nativo de fecha y hora**: integración con el selector del sistema operativo al crear o editar eventos.
- **Categorías académicas** con color e ícono propio:
  - `Examen` — rojo
  - `Entrega / TP` — amarillo
  - `Clase` — azul
  - `Recordatorio` — violeta
- **Notificaciones locales**: recordatorio configurable antes de cada evento. Presets de 10 minutos, 1 hora o 1 día; opción personalizada en minutos, horas o días. 100% offline vía `expo-notifications`, sin permisos de red.
- **Eventos agrupados por día**, con sección destacada de eventos atrasados.
- **Filtros** por estado (pendientes / completados) y por categoría.
- **Marcar como completado** directamente desde la lista.
- **Temporizador Pomodoro** configurable en la pestaña Métodos:
  - Duraciones ajustables para Trabajo (1–120 min), Descanso corto (1–60 min) y Descanso largo (1–60 min).
  - Entrada directa del valor numérico o botones +/−.
  - Vibración y notificación local al terminar cada fase.
  - Contador de pomodoros completados por sesión.
- **Foto de perfil**: el usuario puede tomar una foto con la cámara o elegir una imagen de la galería. La imagen se persiste localmente en el dispositivo.
- **Perfil editable** con estadísticas de eventos por categoría.
- Navegación lateral con **Drawer** y navegación inferior con **Tabs**.

---

## Navegación

```
AppNavigator (RootStack)
├── OnboardingScreen          ← solo en el primer inicio
├── TourScreen                ← solo si el tour no fue visto aún
└── DrawerNavigator
    └── MainTabs
        ├── Tab Eventos    → HomeStack     → HomeScreen · AddEventScreen · EventDetailScreen
        ├── Tab Calendario → CalendarStack → CalendarScreen · EventDetailScreen · AddEventScreen
        ├── Tab Métodos    → MethodsScreen
        └── Tab Perfil     → ProfileScreen
```

Desde **ProfileScreen** también se puede relanzar el tour (navega a `TourScreen` con `isGate: false`).

---

## Estructura del proyecto

```
src/
├── components/       EventCard · Fab · ScreenHeader · SectionLabel · Icon
├── navigation/       AppNavigator · DrawerNavigator · MainTabs · HomeStack · CalendarStack · types
├── screens/          OnboardingScreen · TourScreen · HomeScreen · AddEventScreen
│                     EventDetailScreen · CalendarScreen · MethodsScreen · ProfileScreen
├── store/            UserContext
├── theme/            index  (Colors · Typography · Spacing · Radius · Shadow · helpers)
├── types/            event.ts
└── utils/            storage · date · id · calendarLocale · avatar · notifications
                      __tests__/storage.test.ts
```

---

## Persistencia local

Toda la información se almacena en el dispositivo mediante `AsyncStorage`:

| Clave | Contenido |
|---|---|
| `sr_local_user` | ID interno, nombre y estado del tour del usuario |
| `sr_events_<id>` | Lista de eventos del usuario |

La imagen de perfil se persiste en el sistema de archivos del dispositivo vía `expo-file-system`. No se transmite ningún dato a servidores externos.

---

## Instalación y ejecución

### Requisitos previos

- [Node.js](https://nodejs.org/) >= 18
- [Expo CLI](https://docs.expo.dev/get-started/installation/) — `npm install -g expo-cli`
- Para Android: Android Studio con emulador configurado, o dispositivo físico con Expo Go.
- Para iOS (solo macOS): Xcode y Simulator.

### Pasos

```bash
# 1. Clonar el repositorio
git clone <https://github.com/DanielFernandez14/React-Native-UTN---Study-Reminder-App.git>
cd StudyReminder

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npx expo start
```

Luego escanear el QR con **Expo Go** (Android/iOS) o presionar:
- `a` — abrir en emulador Android
- `i` — abrir en simulador iOS
- `w` — abrir en navegador web

---

## Tests

```bash
# Ejecutar todos los tests
npm test

# Modo watch
npm run test:watch
```

Los tests se ubican en `src/utils/__tests__/` y utilizan Jest con el preset `jest-expo`.

---

## Build para distribución (EAS Build)

Requiere cuenta en [expo.dev](https://expo.dev) y el CLI de EAS:

```bash
npm install -g eas-cli
eas login
```

| Perfil | Comando | Resultado |
|---|---|---|
| Preview (APK Android) | `eas build --platform android --profile preview` | APK descargable |
| Development build | `eas build --platform android --profile development` | Build con dev client |
| Production | `eas build --platform android --profile production` | AAB para Play Store |

---

## Versión

**v1.4.7**
