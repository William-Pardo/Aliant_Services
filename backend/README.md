# Aliant - Backend (API)

Este directorio contiene el código para la API de tu aplicación (el "backend").

Sigue estos pasos **dentro de VS Code** para desplegar tu API:

### 1. Abre una Terminal

En VS Code, abre una nueva terminal (`Terminal > New Terminal`).

### 2. Navega al Directorio de Funciones

En la terminal, escribe el siguiente comando y presiona Enter. Es muy importante que estés en la carpeta `functions`.

```sh
cd backend/functions
```

### 3. Instala las Dependencias

Ahora, instala los paquetes necesarios para que la API funcione. Escribe este comando y presiona Enter. Espera a que termine.

```sh
npm install
```

### 4. Configura tu Proyecto de Firebase

Vuelve al directorio `backend` y configura tu proyecto de Firebase.

*   **Vuelve un directorio atrás:**
    ```sh
    cd ..
    ```
*   **Inicia Sesión (si no lo has hecho):**
    ```sh
    firebase login
    ```
*   **Selecciona tu Proyecto:** Reemplaza `TU-ID-DE-PROYECTO-FIREBASE` con el ID real de tu proyecto.
    ```sh
    firebase use TU-ID-DE-PROYECTO-FIREBASE
    ```
    (Puedes encontrar el ID en la configuración de tu proyecto en la consola de Firebase).

### 5. ¡Despliega la API!

Desde el directorio `backend`, ejecuta el comando final. Este compilará tu código y lo subirá a la nube.

```sh
firebase deploy --only functions
```

Una vez que el despliegue termine, ¡tu API estará funcionando! El siguiente paso será volver a los archivos de tu aplicación frontend (en AI Studio) para que llamen a estas funciones en lugar de usar los datos de prueba.