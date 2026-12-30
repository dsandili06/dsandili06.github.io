## 🧩 Escenario del Laboratorio

**Contexto**: Un empleado de una gran compañía recibe “ayuda” de un tercero para completar una tarea con deadline de dos días. Al día siguiente, el tercero le envía una notificación indicando que terminó el trabajo y le manda un archivo de prueba, pero acto seguido le exige 160 USD para entregarle el resultado final. El comportamiento extorsivo dispara la intervención del equipo de DFIR.

**Objetivo**: Analizar el endpoint del empleado para identificar el canal de comunicación con el atacante, el vector de infección, los mecanismos de persistencia y el canal de exfiltración de datos.

**Herramientas**: DB Browser for SQLite, LECmd, Timeline Explorer, SRUM tools.

**Tácticas**: Initial Access | Execution | Persistence | Privilege Escalation | Defense Evasion | Command and Control | Exfiltration.

## 📋 Preguntas del Laboratorio & Respuestas

### 1. Aplicación de mensajería

**Q1.** What is the the web messaging app the employee used to talk to the attacker?

Navegamos a:  
`C:\Users\OMEN\AppData\Local\Microsoft\Windows\Notifications\`  
para localizar el archivo **`wpndatabase.db`**.

Este archivo es una **base de datos SQLite** donde Windows almacena las notificaciones generadas por el sistema y por aplicaciones de terceros, incluyendo aplicaciones web que corren en el navegador.

Exportamos `wpndatabase.db` y lo abrimos con **DB Browser for SQLite**. En la tabla `Notification` identificamos un registro cuyo payload referencia **`web.telegram.org`**, lo que indica que el empleado estaba utilizando **Telegram Web**. 

<img width="1919" height="765" alt="Tabla Notification de wpndatabase.db en DB Browser for SQLite con un registro de web.telegram.org" src="https://github.com/user-attachments/assets/b86b6d76-9ce8-4ba3-b624-e6c09a599aca" />

> **R:** `Telegram`

### 2. Contraseña del ZIP

**Q2.** What is the password for the protected ZIP file sent by the attacker to the employee?

Las notificaciones toast están almacenadas como XML, incluyendo el **texto completo del mensaje**.

Al expandir el payload en DB Browser for SQLite, encontramos el mensaje enviado por el atacante, donde se especifican tanto el nombre del archivo como la contraseña del ZIP:

`our project templet test.zip, pass:@1122d`

<img width="1919" height="705" alt="Payload de la notificación con el mensaje del atacante que incluye el nombre del ZIP y su contraseña" src="https://github.com/user-attachments/assets/374460b3-cc00-4370-92b8-f57314f73f7f" />

> **R:** `@1122d`

### 3. Dominio de la segunda etapa

**Q3.** What domain did the attacker use to download the second stage of the malware?

**Fase 1 – LECmd sobre `templet.lnk`**  
Exportamos el archivo `templet.lnk` de la imagen forense y lo procesamos con **LECmd**:

```bash
LECmd.exe -f "templet.lnk"
```

LECmd expone el campo Command Line Arguments. Al inspeccionarlo, confirmamos que el archivo no apuntaba a ningún documento legítimo, sino a powershell.exe con un argumento ofuscado.

<img width="1919" height="941" alt="Salida de LECmd sobre templet.lnk con powershell.exe y un argumento ofuscado" src="https://github.com/user-attachments/assets/d90bd828-61c8-496a-898b-51b3258a38ca" />

**Fase 2 – filescan.io**  
Subimos `templet.lnk` a **filescan.io**. Se observa que el LNK descarga un HTA de segunda etapa desde:

`https://masherofmasters.cyou/chin/se1.hta`

El archivo `se1.hta` es un HTML Application ejecutado por `mshta.exe`, un binario legítimo de Windows frecuentemente abusado en ataques Living off the Land (LotL).  

<img width="1919" height="952" alt="Emulation Data de filescan.io con la URL de descarga de se1.hta" src="https://github.com/user-attachments/assets/58432dd5-3392-4c56-86c2-a0f29f878073" />

> **R:** `masherofmasters.cyou`

### 4. Comando de persistencia en Greenshot

**Q4.** What is the name of the command that the attacker injected using one of the installed LOLAPPS on the machine to achieve persistence?

Las **LOLAPPs** (*Living off the Land Applications*) son aplicaciones legítimas cuya funcionalidad puede ser abusada para ejecución o persistencia. El proyecto `lolapps-project.github.io` las cataloga.

El primer paso fue revisar las aplicaciones instaladas a través de Autopsy, en la sección Data Artifacts → Installed Programs. Allí identificamos **Greenshot 1.2.10.6**. Consultando el catálogo de LOLAPPs, confirmamos que **Greenshot** está documentada como vector de persistencia mediante su **External Command Plugin**.

Navegamos a:  
`C:\Users\OMEN\AppData\Roaming\Greenshot\Greenshot.ini`

El contenido relevante es:

```ini
[ExternalCommand]
Commands=MS Paint,jlhgfjhdfIghjhuhuh

Commandline.MS Paint=C:\Windows\System32\mspaint.exe
Commandline.jlhgfjhdfIghjhuhuh=C:\Windows\system32\cmd.exe

Argument.MS Paint="{0}"
Argument.jlhgfjhdfIghjhuhuh=/c "C:\Users\OMEN\AppData\Local\Temp\templet.lnk"
```

El comando **`MS Paint`** funciona como señuelo legítimo, mientras que el comando **`jlhgfjhdfIghjhuhuh`** ejecuta `cmd.exe` apuntando a `templet.lnk`, re-lanzando toda la cadena maliciosa **cada vez que el usuario toma una captura de pantalla**.  

<img width="1918" height="966" alt="Installed Programs de Autopsy con Greenshot 1.2.10.6" src="https://github.com/user-attachments/assets/2626371b-fffe-46c0-a29c-a2b65c9d08fc" />

<img width="1784" height="681" alt="Evidencia complementaria de la configuración de Greenshot con el comando que apunta a templet.lnk" src="https://github.com/user-attachments/assets/87c6afc5-03a3-4a5f-afb4-cb9c7f1be313" />

> **R:** `jlhgfjhdfIghjhuhuh`

### 5. Archivo usado para persistir

**Q5.** What is the complete path of the malicious file that the attacker used to achieve persistence?

En la misma configuración de `Greenshot.ini` podemos ver el argumento asociado al comando malicioso:

```ini
Argument.jlhgfjhdfIghjhuhuh=/c "C:\Users\OMEN\AppData\Local\Temp\templet.lnk"
```

El atacante eligió `%LocalAppData%\Temp` porque es una ubicación de escritura permitida para usuarios no privilegiados.  

> **R:** `C:\Users\OMEN\AppData\Local\Temp\templet.lnk`

### 6. Aplicación de exfiltración

**Q6.** What is the name of the application the attacker utilized for data exfiltration?

Nos centramos en el artefacto **`SRUDB.dat`** ubicado en:  
`C:\Windows\System32\sru\SRUDB.dat`

Este archivo corresponde al **System Resource Usage Monitor (SRUM)**, que registra el uso de recursos (CPU, red, energía, etc.) por aplicación.

Usamos **SrumECmd** para parsear `SRUDB.dat` y lo exportamos en formato `csv` para inyectarlo en nuestro amigo **Timeline Explorer**:

```bash
SrumECmd.exe -f "SRUDB.dat" --csv .
```

El comando genera, entre otros, el archivo:

`20260418044534_SrumECmd_NetworkUsages_Output.csv`

Al abrir este CSV y filtrar por **`AnyDesk.exe`**, observamos una sesión con ~**2.9 GB de datos enviados**, desproporcionado para un uso de soporte remoto legítimo. Esto apunta a **exfiltración de datos masiva** a través de AnyDesk.  

<img width="1697" height="729" alt="Archivos CSV generados por SrumECmd, con NetworkUsages seleccionado" src="https://github.com/user-attachments/assets/2726d701-d2c6-48e4-8d7d-ae9d29ed42dc" />

<img width="1919" height="938" alt="Detalle de la sesión de AnyDesk.exe con aproximadamente 2.9 GB de bytes enviados" src="https://github.com/user-attachments/assets/8e3a1d54-2f96-40ab-892b-9b31c71b228a" />

> **R:** `AnyDesk`

### 7. IP del atacante

**Q7.** What is the IP address of the attacker?

Utilizamos los logs propios de AnyDesk, en particular el archivo:

`C:\Users\OMEN\AppData\Roaming\AnyDesk\ad.trace`

Es el log principal de AnyDesk.

Importamos `ad.trace` en **Timeline Explorer** y filtramos por la palabra clave **`External address`** (o `anynet.relay_conn`).

El filtro devuelve la IP pública.  

<img width="1919" height="350" alt="ad.trace en Timeline Explorer filtrado por External address con la IP 77.232.122.31" src="https://github.com/user-attachments/assets/16bdef9d-85ff-4e8e-a16b-cbd65291dd15" />

> **R:** `77.232.122.31`

## 🎯 MITRE ATT&CK Mapping

| Táctica | Técnica | ID | Descripción Observada |
|---------|---------|----|-----------------------|
| Execution | User Execution: Malicious File | T1204.002 | Usuario abre ZIP y ejecuta LNK malicioso (`templet.lnk`) |
| Execution | Command and Scripting Interpreter: PowerShell | T1059.001 | LNK lanza PowerShell con payload ofuscado |
| Defense Evasion | System Binary Proxy Execution: Mshta | T1218.005 | `se1.hta` ejecutado vía `mshta.exe` (LOLBin) |
| Persistence | Event-Triggered Execution (User Activity) | T1546 | Greenshot ejecuta `templet.lnk` al tomar capturas |
| Defense Evasion | Obfuscated Files or Information | T1027 | PowerShell ofuscado (URL invertida por pares de caracteres) |
| Command and Control | Remote Access Tools | T1219 | AnyDesk utilizado como RAT/exfil canal |
| Exfiltration | Exfiltration Over C2 Channel | T1041 | ~2.9 GB enviados vía AnyDesk |

## 🔬 Herramientas Utilizadas

**Artefactos de Usuario**

- **DB Browser for SQLite**: wpndatabase.db (notificaciones Telegram Web)
- **LECmd**: Parsing avanzado de templet.lnk
- **Greenshot.ini**: Persistencia via ExternalCommand

**Network & Usage**

- **SrumECmd**: SRUDB.dat (NetworkUsages por proceso)
- **Timeline Explorer**: Análisis de ad.trace (AnyDesk, external IP)

**Threat Intel**

- **filescan.io**: Emulación y extracción automática de IOCs del LNK
