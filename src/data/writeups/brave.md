## 🧩 Escenario del Laboratorio

**Contexto**: Se nos entrega un dump de memoria de una workstation Windows sospechada de haber sido utilizada para actividades potencialmente maliciosas, incluyendo accesos no autorizados y patrones de navegación inusuales. El equipo de seguridad detectó actividad de red hacia IPs externas asociadas a servicios de comunicación cifrada.

**Objetivo**: Analizar la memoria para identificar procesos relevantes, conexiones activas al momento de la adquisición y reconstruir patrones de uso de aplicaciones por parte del usuario.

**Herramientas**: Volatility 3, CertUtil, HxD.

**Tácticas**: Execution | Discovery | Command and Control.  
Este laboratorio de CyberDefenders corresponde a la categoría **Endpoint Forensics** y está orientado específicamente al análisis de memoria con Volatility 3, CertUtil y HxD.

## 📋 Preguntas del Laboratorio & Respuestas

### 1. Hora de adquisición de la RAM

**Q1.** What time was the RAM image acquired according to the suspect system?

Lo más factible es realizar un análisis inicial del dump con `windows.info`, ya que nos permite extraer metadatos: procesadores, versión del sistema operativo, hora y fecha del sistema.  
Comando utilizado:  
`vol -f (path al dump) windows.info`  

<img width="1229" height="352" alt="Salida de windows.info con la hora del sistema al momento de la adquisición" src="https://github.com/user-attachments/assets/753deb98-1102-45d0-a104-5773abe1b780" />

> **R:** `2021-04-30 17:52`

### 2. SHA256 de la imagen

**Q2.** What is the SHA256 hash value of the RAM image?

Como mi entorno de análisis está basado en Windows, realizo este paso con PowerShell.  
Comando utilizado:  
`Get-FileHash -Algorithm SHA256 (path al dump)`  

> **R:** `9DB01B1E7B19A3B2113BFB65E860FFFD7A1630BDF2B18613D206EBF2AA0EA172`

### 3. PID de Brave

**Q3.** What is the process ID of brave.exe?

Para evitar ruido al aplicar el plugin `pslist`, conviene filtrar la salida usando `Select-String`.  
Comando utilizado:  
`vol -f (path al dump) windows.pslist | sls "brave"`  
En la salida del plugin, el **primer identificador corresponde al PID** y el **segundo al PPID**. 

<img width="1287" height="55" alt="Salida filtrada de pslist con las entradas de brave.exe" src="https://github.com/user-attachments/assets/f98849ad-d2c2-458f-aff7-0994c36cf1f1" />

> **R:** `4856`

### 4. Conexiones establecidas

**Q4.** How many established network connections were there at the time of acquisition?

Igual que en la pregunta anterior, de las conexiones obtenidas por `netscan` filtramos únicamente las que se encuentran en estado `ESTABLISHED`.  
Comando utilizado:  
`vol -f (path al dump) windows.netscan | sls "ESTABLISHED"`  

<img width="1139" height="181" alt="Conexiones en estado ESTABLISHED listadas por netscan" src="https://github.com/user-attachments/assets/24b174f2-0095-41fc-b51f-c6f574ef5cfb" />

> **R:** `10`

### 5. Dominio conectado a Chrome

**Q5.** Which domain name does Chrome have an established network connection with?

Tomando como base la pregunta anterior, podemos identificar la IP remota asociada a la conexión establecida de `chrome.exe` y realizar un **Reverse DNS Lookup**. 

<img width="1028" height="244" alt="Conexión establecida de chrome.exe con su IP remota" src="https://github.com/user-attachments/assets/222228dc-e227-4953-a2c6-b490a1b03151" />

Para esto utilicé la página `dnschecker.org`.  

<img width="1499" height="626" alt="Resultado del Reverse DNS Lookup en dnschecker.org" src="https://github.com/user-attachments/assets/4b6143f1-51bf-4aec-9ed0-21699dd3acf4" />

> **R:** `protonmail.ch`

### 6. MD5 del proceso 6988

**Q6.** What is the MD5 hash value of the process executable for PID 6988?

Necesitamos extraer el proceso asociado al PID `6988`.  
Comando utilizado para el dump del proceso:  
`vol -f (path al dump) windows.pslist --pid 6988 --dump`  
Una vez extraído el proceso, calculamos el hash MD5 con PowerShell:  
`Get-FileHash -Algorithm MD5 (path al dump del proceso)`  

<img width="1208" height="218" alt="Hash MD5 del ejecutable del PID 6988 calculado con Get-FileHash" src="https://github.com/user-attachments/assets/c0d5b97b-4e6d-45ef-90b1-5d63173d43cd" />

> **R:** `0B493D8E26F03CCD2060E0BE85F430AF`

### 7. Palabra en el offset 0x45BE876

**Q7.** Can you identify the word that begins at offset 0x45BE876 and is 6 bytes long?

Recurrimos a **HxD**, un editor hexadecimal. Navegamos al offset `0x45BE876` y leemos los 6 bytes.  

<img width="1919" height="679" alt="Vista hexadecimal en HxD en el offset 0x45BE876" src="https://github.com/user-attachments/assets/81883e68-d1f0-4e28-83dd-541e61875879" />

> **R:** `hacker`

### 8. Inicio del proceso padre de PowerShell

**Q8.** What is the creation date and time of the parent process of powershell.exe?

Utilizamos el plugin `windows.pstree`. Al ubicar `powershell.exe`, podemos identificar qué proceso lo originó: `explorer.exe`. De esa misma salida obtenemos la fecha y hora de creación.  
Comando utilizado:  
`vol -f (path al dump) windows.pstree`  

<img width="1902" height="357" alt="Árbol de procesos con powershell.exe y su proceso padre explorer.exe" src="https://github.com/user-attachments/assets/b22a8267-012e-46e7-83d9-8d852f226f14" />

> **R:** `2021-04-30 17:39`

### 9. Último archivo abierto en Notepad

**Q9.** What is the full path and name of the last file opened in notepad?

Aplicamos el plugin `windows.cmdline`, que nos entrega los parámetros con los que fue ejecutado cada proceso. Identificamos que desde la carpeta temporal (`\Temp\`) se abrió un archivo a través de Notepad.  
Comando utilizado:  
`vol -f (path al dump) windows.cmdline | sls "notepad"`  

<img width="1053" height="86" alt="Línea de comandos de notepad.exe con la ruta del archivo abierto" src="https://github.com/user-attachments/assets/ea188541-f0ab-403f-9668-77c624ffced7" />

> **R:** `C:\Users\JOHNDO~1\AppData\Local\Temp\7zO4FB31F24\accountNum`

### 10. Tiempo de uso de Brave

**Q10.** How long did the suspect use Brave browser? (In Hours)

Recurrimos a **UserAssist**, una clave del registro que almacena información sobre la ejecución de procesos con interfaz gráfica: ruta de ejecución, tiempo activo, cantidad de veces que fue ejecutado un programa y último momento de uso.  
Utilizamos el plugin de Volatility:  
`vol -f (path al dump) windows.registry.userassist | sls "brave"`  

<img width="1919" height="244" alt="Entradas de UserAssist asociadas a Brave con el tiempo de uso" src="https://github.com/user-attachments/assets/447472f8-644f-49e1-b290-a8a2011073ee" />

> **R:** `4`

## 🔬 Herramientas Utilizadas

**Memoria**

- **Volatility 3**: windows.info, windows.pslist, windows.netscan, windows.pstree, windows.cmdline, windows.registry.userassist
- **PowerShell**: Get-FileHash para SHA256 y MD5
- **HxD**: análisis manual de offset hexadecimal

**Enriquecimiento**

- **DNSChecker**: Reverse DNS Lookup para resolución de FQDN
