# Cómo Subir tu Código a GitHub

Esta guía te mostrará los pasos básicos para subir el código de este proyecto a tu propio repositorio en GitHub desde tu terminal o línea de comandos.

## Prerrequisitos

1.  **Tener Git instalado:** Si no lo tienes, puedes descargarlo desde [git-scm.com](https://git-scm.com/).
2.  **Una cuenta de GitHub:** Si no tienes una, créala en [github.com](https://github.com).
3.  **Crear un nuevo repositorio en GitHub:**
    *   Ve a tu perfil de GitHub y haz clic en "New repository".
    *   Dale un nombre a tu repositorio (por ejemplo, `bot-c21-venezuela`).
    *   Asegúrate de **NO** inicializarlo con un archivo `README`, `.gitignore` o `license`, ya que este proyecto ya los tiene.
    *   Crea el repositorio. GitHub te mostrará una URL que necesitarás más adelante, algo como `https://github.com/tu-usuario/tu-repositorio.git`.

## Pasos para Subir el Código

Abre una terminal o línea de comandos en la carpeta raíz de tu proyecto (la misma donde está `package.json`) y ejecuta los siguientes comandos en orden.

### Paso 1: Inicializar el Repositorio de Git

Este comando crea un repositorio de Git local en tu proyecto.

```bash
git init
```

### Paso 2: Añadir todos los archivos al "Staging Area"

Esto prepara todos los archivos de tu proyecto para ser guardados en el historial de versiones.

```bash
git add .
```

### Paso 3: Crear el Primer "Commit"

Un "commit" es como una instantánea guardada de tu código en un momento específico.

```bash
git commit -m "Commit inicial del proyecto"
```

### Paso 4: Establecer la Rama Principal

Por convención, la rama principal se llama `main`.

```bash
git branch -M main
```

### Paso 5: Conectar tu Repositorio Local con GitHub

Aquí es donde usas la URL de tu repositorio de GitHub. **Reemplaza la URL de ejemplo** con la tuya.

```bash
git remote add origin https://github.com/tu-usuario/tu-repositorio.git
```

### Paso 6: Subir el Código a GitHub

Este comando envía tu "commit" a la rama `main` de tu repositorio en GitHub.

```bash
git push -u origin main
```

---

¡Y eso es todo! Si ahora visitas la página de tu repositorio en GitHub, verás todos los archivos de tu proyecto. A partir de ahora, cada vez que hagas cambios, solo necesitarás repetir los pasos 2, 3 y usar `git push` para actualizar tu repositorio remoto.
