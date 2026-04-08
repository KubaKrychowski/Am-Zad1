# Lista Zakupów — React Native / Expo

Aplikacja mobilna do zarządzania listą zakupów.
Zadanie 1 z przedmiotu *Wprowadzenie do systemów mobilnych*.

---

## Funkcjonalności

- Wyświetlanie produktów w `SectionList` (sekcje: **Do kupienia** / **Kupione**)
- Każdy produkt ma: **nazwę**, **cenę**, **sklep**
- Dodawanie produktów (modal) — nowy produkt trafia na górę listy
- Usuwanie produktów (z potwierdzeniem)
- Zaznaczanie produktów jako kupione (przeniesienie do sekcji "Kupione")
- Filtrowanie po **sklepie** oraz po **maksymalnej cenie**
- Custom dropdown w czystym JS (bez natywnych zależności)
- Obsługa notcha przez `react-native-safe-area-context`

---

## Wymagania wstępne

| Wymaganie | Wersja | Pobierz |
|-----------|--------|---------|
| Node.js | ≥ 18 | https://nodejs.org |
| JDK | **17** (nie 11!) | https://adoptium.net/temurin/releases/?version=17 |
| Android Studio | dowolna | https://developer.android.com/studio |
| Android SDK | API 33+ | (instalowany razem z Android Studio) |

---

## Instalacja od zera (Windows)

### 1. Zainstaluj Node.js, JDK 17, Android Studio

Podczas instalacji Android Studio zaznacz:
- ✅ Android SDK
- ✅ Android SDK Platform
- ✅ Android Virtual Device (AVD)

### 2. Utwórz emulator (AVD)

1. Otwórz **Android Studio**
2. **More Actions** → **Virtual Device Manager**
3. **Create Device** → wybierz np. **Pixel 5**
4. Wybierz system: **API 33** (lub nowszy) → pobierz jeśli trzeba
5. **Finish**

### 3. Ustaw zmienne środowiskowe

Otwórz **PowerShell** i wklej (dostosuj ścieżki jeśli inne):

```powershell
[System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\$env:USERNAME\AppData\Local\Android\Sdk", "User")
[System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot", "User")
[System.Environment]::SetEnvironmentVariable("Path", [System.Environment]::GetEnvironmentVariable("Path","User") + ";%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator", "User")
```

> **Po wklejeniu zamknij i otwórz PowerShell ponownie.**

Sprawdź czy działa:

```powershell
java -version    # powinno pokazać 17.x
adb --version    # powinno pokazać wersję ADB
```

### 4. Sklonuj / pobierz projekt i zainstaluj zależności

```bash
cd "C:\sciezka\do\projektu\zad1"
npm install
```

### 5. Uruchom emulator

W Android Studio → **Virtual Device Manager** → kliknij ▶ przy emulatorze.
Poczekaj aż system Android się w pełni załaduje.

Możesz też uruchomić z terminala:

```bash
emulator -list-avds
emulator -avd <nazwa_emulatora>
```

### 6. Uruchom aplikację

```bash
npx expo run:android
```

> **Pierwsze uruchomienie trwa ~5 minut** (kompilacja Gradle).
> Kolejne są dużo szybsze.

Aplikacja zostanie automatycznie zbudowana, zainstalowana i otwarta na emulatorze.

---

## Uruchomienie kolejnym razem

```bash
cd "C:\sciezka\do\projektu\zad1"
npx expo start
```

W terminalu naciśnij **`a`** żeby otworzyć na emulatorze (musi być uruchomiony).

---

## Struktura projektu

```
zad1/
├── App.js              # cała logika aplikacji
├── app.json            # konfiguracja Expo
├── package.json        # zależności
├── babel.config.js     # konfiguracja Babel
├── metro.config.js     # konfiguracja Metro bundlera
├── eas.json            # konfiguracja EAS Build
├── assets/             # ikony aplikacji
└── android/            # natywny kod Androida (generowany)
```

---

## Najczęstsze problemy

### „Android Gradle plugin requires Java 17 to run"
Masz zainstalowaną Javę 11 zamiast 17. Ustaw `JAVA_HOME` na JDK 17:
```powershell
[System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot", "User")
```

### „No Android connected device found"
Emulator nie jest uruchomiony. Uruchom go z Android Studio.

### „PlatformConstants could not be found"
Wersja Expo Go nie zgadza się z SDK projektu. Rozwiązanie: użyj `npx expo run:android` zamiast Expo Go.

### „Port 8081 is being used by another process"
Inny serwer Metro już działa. Użyj innego portu:
```bash
npx expo run:android --port 8082
```

### Build failed: KSP version
Wersje Kotlin/RN się nie zgadzają. Napraw zależności i zbuduj od nowa:
```bash
npx expo install --fix
rm -rf android
npx expo run:android
```
