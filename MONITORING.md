# Plan de Monitoreo Periódico de la Aplicación

Este documento describe el proceso recomendado para monitorear la salud, el rendimiento y los costos de la aplicación de chatbot.

**Frecuencia Recomendada:** Semanal (o quincenal, según el volumen de uso).

---

## ✅ Lista de Verificación Semanal

### 1. Control de Costos y Facturación (Prioridad Alta)

El objetivo es evitar sorpresas en la factura y asegurarse de que el uso se corresponda con la actividad esperada.

-   **[ ] Revisar el Panel de Facturación de Firebase:**
    1.  Ve a la [Consola de Firebase](https://console.firebase.google.com/).
    2.  Haz clic en el icono de engranaje (⚙️) junto a "Project Overview" y selecciona **"Usage and billing"**.
    3.  Comprueba el costo actual en comparación con el presupuesto establecido.
    4.  Observa el gráfico "Cost by service" para identificar qué servicio está consumiendo más recursos (ej. App Hosting, Firestore).

-   **[ ] Verificar Alertas de Presupuesto (Configurar si no existe):**
    1.  Dentro de "Usage and billing", ve a la pestaña **"Budgets & alerts"**.
    2.  Asegúrate de que haya al menos una alerta de presupuesto configurada para notificar por correo cuando te acerques a tu límite mensual (ej. al 50%, 90% y 100%).

-   **[ ] Revisar el Consumo de la API de IA (Google AI):**
    1.  Ve a [Google AI Studio](https://aistudio.google.com/app/apikey) o a la Google Cloud Console.
    2.  Busca la sección de "Cuotas" o "Uso de API".
    3.  Monitorea el número de llamadas y tokens procesados. Este es un costo separado de Firebase y es crucial para el funcionamiento del chatbot.

### 2. Monitoreo de Uso y Rendimiento (Firebase)

El objetivo es entender cómo los usuarios interactúan con la aplicación y detectar posibles cuellos de botella.

-   **[ ] Analizar el Rendimiento de App Hosting:**
    1.  En la Consola de Firebase, ve a **Build -> App Hosting**.
    2.  Revisa los gráficos de **solicitudes (requests)** y **transferencia de datos (data transfer)**. Picos inesperados pueden indicar un aumento en el tráfico.

-   **[ ] Analizar el Uso de Cloud Firestore:**
    1.  En la Consola de Firebase, ve a **Build -> Firestore Database**.
    2.  Selecciona la pestaña **"Usage"**.
    3.  Observa las **operaciones de lectura y escritura (reads/writes)**. Un aumento desproporcionado podría indicar una consulta ineficiente.
    4.  Revisa el **almacenamiento total (total storage)** para ver cómo crece la base de datos con las conversaciones.

-   **[ ] Monitorear la Autenticación de Usuarios:**
    1.  En la Consola de Firebase, ve a **Build -> Authentication**.
    2.  En la pestaña **"Users"**, observa el número total de usuarios para medir el crecimiento.

### 3. Verificación Rápida de Funcionalidad

El objetivo es asegurar que la experiencia del usuario final sigue siendo la esperada.

-   **[ ] Realizar una prueba de humo:**
    1.  Accede a la aplicación como un nuevo usuario.
    2.  Regístrate, inicia sesión y cierra sesión.
    3.  Inicia una conversación con el bot y haz al menos dos preguntas: una sobre la empresa y otra sobre propiedades.
    4.  Verifica que las respuestas sean coherentes y que la sesión persista después de recargar la página.

---

### Resumen de Herramientas

| Tarea                             | Herramienta Principal                                     | Métricas Clave                                        |
| --------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| **Control de Costos**             | Firebase Console -> "Usage and billing"                   | Costo total, costo por servicio, alertas de presupuesto |
| **Uso del Servidor Web**          | Firebase Console -> "App Hosting"                         | Solicitudes, transferencia de datos                   |
| **Uso de la Base de Datos**       | Firebase Console -> "Firestore Database" -> "Usage"       | Lecturas/escrituras, almacenamiento total             |
| **Crecimiento de Usuarios**       | Firebase Console -> "Authentication"                      | Número de usuarios registrados                        |
| **Uso de la Inteligencia Artificial** | Google AI Studio / Google Cloud Console                 | Llamadas a la API, tokens procesados                  |
