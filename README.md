# Bot C21 Venezuela

Este es un proyecto de chatbot con IA creado con Firebase Studio. El bot está diseñado para responder preguntas sobre Century 21 Venezuela, utilizando una base de conocimientos interna que incluye información institucional y un listado de propiedades. Cuenta con un sistema de autenticación de usuarios y persistencia de datos de chat en Cloud Firestore.

## Tecnologías Utilizadas

-   **Framework:** [Next.js](https://nextjs.org/) (con App Router y Turbopack).
-   **IA y Backend:** [Genkit (Firebase)](https://firebase.google.com/docs/genkit) para la funcionalidad de IA, utilizando el modelo Gemini de Google. El backend se sirve a través de una API Route de Next.js para un diseño desacoplado.
-   **Autenticación y Base de Datos:**
    -   [Firebase Authentication](https://firebase.google.com/docs/auth) para el registro e inicio de sesión con correo y contraseña.
    -   [Cloud Firestore](https://firebase.google.com/docs/firestore) para almacenar los datos de los usuarios registrados y el historial de conversaciones de cada uno.
-   **Hosting:** Preparado para [Firebase App Hosting](https://firebase.google.com/docs/app-hosting).
-   **UI y Estilos:**
    -   [React](https://react.dev/)
    -   [ShadCN UI](https://ui.shadcn.com/) para los componentes de la interfaz.
    -   [Tailwind CSS](https://tailwindcss.com/) para los estilos.
    -   [Lucide React](https://lucide.dev/guide/packages/lucide-react) para los iconos.
-   **Validación de Datos:** [Zod](https://zod.dev/) para validar los esquemas de la base de conocimientos.

## Funcionalidades

1.  **Autenticación de Usuarios Segura:**
    -   Páginas de registro e inicio de sesión.
    -   Los datos de los nuevos usuarios (email, fecha de creación) se guardan en una colección `users` en Firestore.
2.  **Historial de Chat Persistente y Privado:**
    -   Cada usuario tiene su propio historial de conversación, que se almacena de forma segura en una subcolección `messages` dentro de su documento en Firestore (`users/{userId}/messages/{messageId}`).
    -   Las conversaciones se sincronizan en tiempo real y persisten entre sesiones y dispositivos.
3.  **Rutas Protegidas:** La página de chat solo es accesible para usuarios autenticados.
4.  **Página de Bienvenida Dinámica:** Una página de inicio que da la bienvenida y muestra diferentes opciones si el usuario está autenticado o no.
5.  **Chat Interactivo con IA:**
    -   Una interfaz de chat donde los usuarios pueden hacer preguntas en lenguaje natural.
    -   El bot utiliza un modelo de lenguaje de Google (Gemini) a través de Genkit para comprender las preguntas y generar respuestas coherentes.
6.  **Base de Conocimientos Dual:**
    -   **Información Institucional:** Las respuestas del bot se basan en la información proporcionada en `src/lib/knowledge-base.json`.
    -   **Listado de Propiedades:** El bot también puede consultar y responder preguntas sobre inmuebles específicos listados en `src/lib/propc21v.json`.
    -   La información es validada con Zod para garantizar su integridad.

## Estructura del Proyecto

-   `src/app/`: Contiene las páginas principales (bienvenida, login, signup, chat) y la API del backend (`api/chat`).
-   `src/components/`: Componentes de React reutilizables, incluyendo la interfaz del chat.
-   `src/ai/`: Lógica relacionada con la inteligencia artificial (flujo de Genkit).
-   `src/lib/`: Utilidades, configuración y datos clave.
    -   `src/lib/firebase.ts`: Contiene la configuración de conexión con tu proyecto de Firebase.
    -   `src/lib/knowledge-base.json`: **Archivo clave.** Contiene la información general de la empresa.
    -   `src/lib/propc21v.json`: **Archivo clave.** Contiene el listado de propiedades disponibles.
    -   `src/lib/knowledge-schema.ts`: Define el esquema de Zod para validar `knowledge-base.json`.
-   `package.json`: Define los scripts y las dependencias del proyecto.
-   `README.md`: Esta documentación.

## Cómo Empezar

### Requisitos

-   Node.js
-   Una cuenta de Firebase y un proyecto web creado.
-   Una clave de API de Gemini (Google AI).

### Pasos de Configuración

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Configurar las claves de API (Secrets):**
    -   Crea un archivo llamado `.env` en la raíz del proyecto.
    -   Añade tu clave de API de Gemini a este archivo:
        ```
        GEMINI_API_KEY=TU_API_KEY_DE_GEMINI
        ```
    > Puedes obtener una clave de API desde [Google AI Studio](https://aistudio.google.com/app/apikey).

3.  **Configurar el proyecto de Firebase:**
    -   Abre el archivo `src/lib/firebase.ts`.
    -   Reemplaza el objeto `firebaseConfig` con la configuración real de tu proyecto de Firebase. La puedes encontrar en la configuración de tu proyecto en la consola de Firebase.

4.  **Configurar las Reglas de Seguridad de Firestore:**
    -   Ve a tu proyecto en la Consola de Firebase -> Firestore Database -> Pestaña "Rules".
    -   Reemplaza las reglas existentes con las siguientes y publícalas:
        ```
        rules_version = '2';
        service cloud.firestore {
          match /databases/{database}/documents {
            match /users/{userId} {
              allow create: if request.auth != null && request.auth.uid == userId;
              allow read, update: if request.auth != null && request.auth.uid == userId;

              // Permite a los usuarios leer y escribir en su propia subcolección de mensajes
              match /messages/{messageId} {
                allow read, create: if request.auth != null && request.auth.uid == userId;
              }
            }
          }
        }
        ```

5.  **Ejecutar la aplicación en modo de desarrollo:**
    ```bash
    npm run dev
    ```

6.  Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.

## Despliegue

Este proyecto está preconfigurado para ser desplegado fácilmente con **Firebase App Hosting**.

La forma más sencilla es usar el botón **"Publish"** en tu entorno de desarrollo de Firebase Studio, que automatiza todo el proceso.

Alternativamente, desde tu terminal local, puedes usar Firebase CLI:
1.  Instala Firebase CLI: `npm install -g firebase-tools`
2.  Inicia sesión: `firebase login`
3.  Inicializa App Hosting: `firebase init apphosting` (sigue los pasos y conéctalo a tu proyecto)
4.  Despliega: `firebase deploy --only apphosting`
