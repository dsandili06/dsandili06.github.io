## 🧩 Escenario del Laboratorio

**Contexto**: Karen, empleada de TAAUSAI, es sospechosa de realizar actividades ilegales dentro de la organización. Se dispone de una imagen forense de disco de su workstation Linux para análisis.

**Objetivo**: Analizar la imagen de disco para reconstruir las acciones del usuario, identificar herramientas maliciosas descargadas, archivos creados y actividad de escalación de privilegios.

**Herramientas**: FTK Imager.

**Tácticas**: Execution | Credential Access.

En este laboratorio inyectaremos el archivo `.ad1` proporcionado para su análisis.

## 📋 Preguntas del Laboratorio & Respuestas

### 1. Distribución de Linux

**Q1.** Which Linux distribution is being used on this machine?

La primera opción es revisar la carpeta `/boot/`, donde los archivos del kernel frecuentemente incluyen información sobre la versión y distribución. El archivo `grub.cfg` también expone información sobre la distro. Una tercera fuente es el archivo `syslog` ubicado en `/var/log/installer/`.  

<img width="1919" height="1031" alt="Árbol de archivos en FTK Imager con la información de la distribución" src="https://github.com/user-attachments/assets/6ce6484d-266e-4f70-a405-540a34dc166d" />

> **R:** `Kali Linux`

### 2. MD5 del access.log de Apache

**Q2.** What is the MD5 hash of the Apache access.log file?

Para calcular el hash MD5 del archivo `access.log` de Apache:
- Utilizar la funcionalidad nativa de FTK Imager de exportar hashes en formato `.csv`.
- Seleccionar el archivo en FTK Imager y visualizar el hash en el panel inferior izquierdo de propiedades del archivo.

El valor hash resultante corresponde al hash MD5 de un archivo vacío, lo que es consistente con la ausencia de registros en el archivo `access.log`. 

<img width="1712" height="38" alt="Hash MD5 del access.log mostrado en FTK Imager" src="https://github.com/user-attachments/assets/ca14b408-c609-4804-a8d1-9e1e0be75e93" />

<img width="1919" height="1031" alt="Propiedades del archivo access.log en FTK Imager" src="https://github.com/user-attachments/assets/1985fc5c-5035-4788-b1dc-136937aa8def" />

> **R:** `d41d8cd98f00b204e9800998ecf8427e`

### 3. Herramienta de robo de credenciales

**Q3.** It is suspected that a credential dumping tool was downloaded. What is the name of the downloaded file?

Navegando a la carpeta `Downloads` del usuario `root` (`/root/Downloads/`), encontramos un archivo `.zip` que corresponde a **Mimikatz**, una herramienta para extraer credenciales desde la memoria de sistemas Windows. 

<img width="1919" height="1033" alt="Contenido de /root/Downloads con el archivo ZIP de Mimikatz" src="https://github.com/user-attachments/assets/0665a7fa-0120-40bd-9c78-1dabc4c50392" />

> **R:** `mimikatz_trunk.zip`

### 4. Ruta del archivo secreto

**Q4.** A super-secret file was created. What is the absolute path to this file?

El archivo `/root/.bash_history` registra el historial de comandos. En su contenido, podemos observar que Karen utiliza el comando `touch` combinado con redirección de output (`>`) para crear un archivo en la ruta `/root/Desktop/SuperSecretFile.txt`.  

<img width="1919" height="1032" alt="Contenido de .bash_history con la creación del archivo secreto" src="https://github.com/user-attachments/assets/029196a9-f756-412c-b22c-30a99d29991f" />

> **R:** `/root/Desktop/SuperSecretFile.txt`

### 5. Programa usado sobre el JPG

**Q5.** What program used the file didyouthinkwedmakeiteasy.jpg during its execution?

Continuando el análisis del archivo `.bash_history`, encontramos una entrada que referencia el archivo `didyouthinkwedmakeiteasy.jpg` siendo procesado por **binwalk**. Su uso sobre un archivo `.jpg` es indicativo de esteganografía o análisis de archivos con datos ocultos. 

<img width="1918" height="1030" alt="Entrada de .bash_history con binwalk sobre la imagen JPG" src="https://github.com/user-attachments/assets/08588095-df75-4481-8b7f-2d7b2d414c41" />

> **R:** `binwalk`

### 6. Tercer objetivo de la lista de Karen

**Q6.** What is the third goal from the checklist Karen created?

En el directorio `/root/Desktop/` localizamos un archivo denominado `Checklist`. Al examinar su contenido, podemos ver que Karen documentó tres objetivos.  

<img width="1919" height="1030" alt="Contenido del archivo Checklist de Karen" src="https://github.com/user-attachments/assets/2323a598-cdaa-446a-8833-a406f774f4ef" />

> **R:** `profit`

### 7. Ejecuciones de Apache

**Q7.** How many times was Apache run?

Para determinar la cantidad de ejecuciones del servidor Apache, navegamos a `/var/log/apache2/`. Los tres archivos `.log` presentes (`access.log`, `error.log`, `other_vhosts_access.log`) se encuentran vacíos. Esto es consistente con el hash MD5 obtenido en Q2 (`d41d8cd98f00b204e9800998ecf8427e`), que corresponde al hash de un archivo vacío, confirmando que Apache nunca fue iniciado en esta máquina.  

<img width="1919" height="1031" alt="Archivos de log de Apache vacíos en /var/log/apache2" src="https://github.com/user-attachments/assets/03df5e8e-b6b9-4fc5-946d-783ee1ef99b8" />

> **R:** `0`

### 8. Prueba del ataque a otra máquina

**Q8.** This machine was used to launch an attack on another. Which file contains the evidence for this?

En el directorio del usuario `root` localizamos un archivo de imagen `.jpeg`. Al visualizarlo, podemos observar que la imagen captura un escritorio con una interfaz de línea de comandos ejecutando **Flightsim**, una utilidad diseñada para generar tráfico de red malicioso con fines de auditoría. Esta imagen constituye evidencia de que la máquina de Karen fue utilizada para lanzar ataques simulados.  

<img width="1318" height="300" alt="Archivo irZLAohL.jpeg en /root, en FTK Imager" src="https://github.com/user-attachments/assets/79f5e163-2c52-4a60-8cbd-04fe53ee2548" />

![Escritorio Windows del usuario Bob con Flightsim en la consola](https://github.com/user-attachments/assets/e4144317-79f8-421b-9308-63bdf4067f06)

> **R:** `irZLAohL.jpeg`

### 9. Destinatario de las burlas

**Q9.** It is believed that Karen was taunting a fellow computer expert through a bash script within the Documents directory. Who was the expert that Karen was taunting?

Analizando el script Bash presente en la carpeta `/root/Documents/myfirsthack/`, al final Karen incluye un mensaje dirigido a un compañero: `"Heck yeah! I can write bash too Young"`.  

<img width="1919" height="1030" alt="Contenido del script bash en /root/Documents con el mensaje final" src="https://github.com/user-attachments/assets/83037076-3a1c-4980-8c13-181b51d91be0" />

> **R:** `Young`

### 10. Usuario que pasó a root

**Q10.** A user executed the su command to gain root access multiple times at 11:26. Who was the user?

Navegamos hasta `/var/log/` y examinamos el archivo `auth.log`, el cual registra los eventos de autenticación. Analizando las entradas correspondientes a las **11:26**, encontramos el usuario **postgres**.  

<img width="1919" height="1030" alt="Entradas de auth.log a las 11:26 con ejecuciones de su" src="https://github.com/user-attachments/assets/84734ccb-16c0-414b-a218-791d79072737" />

> **R:** `postgres`

### 11. Directorio de trabajo

**Q11.** Based on the bash history, what is the current working directory?

Realizando un análisis del archivo `/root/.bash_history`, podemos observar que el atacante realiza un `cd` hacia el directorio `/root/Documents/myfirsthack/`, y es desde esa ubicación desde donde ejecuta los comandos posteriores.

<img width="1919" height="1032" alt="Historial de comandos con el cambio a /root/Documents/myfirsthack" src="https://github.com/user-attachments/assets/79cb80a3-1314-4a27-ad8f-02ab720b2778" />

> **R:** `/root/Documents/myfirsthack/`

## 🎯 MITRE ATT&CK Mapping

| Táctica | Técnica | ID | Descripción Observada |
|---------|---------|----|-----------------------|
| Resource Development | Obtain Capabilities: Tool | T1588.002 | Descarga de `mimikatz_trunk.zip` en `/root/Downloads/` |
| Execution | Command and Scripting Interpreter: Unix Shell | T1059.004 | Script Bash en `/root/Documents/myfirsthack/` |
| Discovery | System Network Configuration Discovery | T1016 | Script ejecuta `ip route` para mostrar la ruta por defecto |

## 🔬 Herramientas Utilizadas

**Forense de Disco**

- **FTK Imager**: Análisis de imagen .ad1, exportación de archivos y hashes

**Artefactos Analizados**

- **/root/.bash_history**: Reconstrucción cronológica de actividad
- **/var/log/auth.log**: Eventos de autenticación y escalación
- **/var/log/apache2/*.log**: Estado de ejecución de Apache
- **/root/Desktop/Checklist**: Objetivos planificados del atacante
