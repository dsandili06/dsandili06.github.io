## 🧩 Escenario del Laboratorio

**Contexto**: El IDS alertó actividad sospechosa de lateral movement mediante PsExec. El objetivo es rastrear las actividades del atacante, identificar el punto de entrada, las máquinas comprometidas y los indicadores clave de sus tácticas.

**Objetivo**: Analizar archivo PCAP con Wireshark para identificar movimiento lateral via PsExec, sistemas comprometidos, credenciales y shares administrativos utilizados.

**Herramientas**: Wireshark.

**Tácticas**: Execution | Defense Evasion | Discovery | Lateral Movement.

El escenario nos presenta un archivo `.PCAP` el cual analizaremos para dar con las respuestas del laboratorio.

### 📖 Conceptos Previos

Antes de iniciar cualquier tipo de análisis, es importante comprender qué es **PsExec** y cómo funciona el protocolo **SMB**, ya que son los pilares de este escenario.

**PsExec** es una utilidad de línea de comandos de Microsoft Sysinternals que permite a los administradores ejecutar procesos de forma remota en máquinas de una red sin instalar software adicional, utilizando credenciales de administrador.

**Complemento con SMB**: La herramienta se integra nativamente con el protocolo **Server Message Block (SMB)**, específicamente en los puertos TCP **445** (y tradicionalmente **139**), para establecer canales de comunicación. Este protocolo permite copiar el archivo ejecutable `PSEXESVC.exe` (un servicio de Windows) al recurso compartido administrativo oculto **ADMIN$** del sistema remoto, donde se instala y ejecuta para procesar los comandos. Además, utiliza **Named Pipes** y llamadas **MSRPC** (como SVCCTL) para gestionar el inicio del servicio, redirigir la entrada/salida de consola, y eliminar el ejecutable al finalizar la tarea.

## 📋 Preguntas del Laboratorio & Respuestas

### 1. IP de origen del ataque

**Q1.** To effectively trace the attacker's activities within our network, can you identify the IP address of the machine from which the attacker initially gained access?

Como primeras instancias de análisis siempre recomiendo revisar **Statistics → Conversations**, ya que aquí podemos encontrar información relevante acerca del escenario general que estamos observando. En este caso podemos ver un gran volumen de intercambio de datos entre 2 IPs.  

<img width="1359" height="720" alt="Statistics Conversations en Wireshark con alto volumen entre dos IPs" src="https://github.com/user-attachments/assets/84cb6e3b-8629-406a-8898-b64e8a6ed125" />

Aplicando el filtro:  

`ip.src == (ip sospechosa) && smb2`  

Podemos ver claramente el inicio de la conversación: **Create Request**, **File PSEXECSVC.EXE**, la creación del archivo `.key`, y demás información que confirma el origen del ataque. 

<img width="1359" height="143" alt="Paquetes SMB2 con Create Request de PSEXECSVC.EXE y creación del archivo .key" src="https://github.com/user-attachments/assets/c733cb89-926b-4e22-adfe-61598ec96572" />

> **R:** `10.0.0.130`

### 2. Primer equipo comprometido

**Q2.** To fully understand the extent of the breach, can you determine the machine's hostname to which the attacker first pivoted?

Siguiendo la conversación identificada previamente, podemos visualizar directamente el nombre del host objetivo. También podemos aplicar un **Follow → TCP Stream** sobre los paquetes SMB relevantes y ver en texto claro el nombre del host al que el atacante realizó el pivoting.  

<img width="1359" height="720" alt="TCP Stream SMB con el nombre del host objetivo en texto claro" src="https://github.com/user-attachments/assets/2b70021f-082b-4906-a677-bc9b3cb0ed43" />

> **R:** `Sales-PC`

### 3. Cuenta utilizada

**Q3.** What is the username utilized by the attacker for authentication?

En el mismo TCP Stream de la respuesta anterior, podemos ver claramente el usuario ingresado por el atacante para autenticarse contra el host objetivo, expuesto en texto claro dentro de los paquetes de negociación NTLM.  

<img width="1358" height="719" alt="TCP Stream con el usuario de la autenticación NTLM en texto claro" src="https://github.com/user-attachments/assets/aa286e4d-6720-4a8c-980e-80b9266fd280" />

> **R:** `ssales`

### 4. Servicio instalado

**Q4.** What's the name of the service executable the attacker set up on the target?

Como mencionamos al inicio del laboratorio en el análisis del funcionamiento de PsExec, esta herramienta instala en el host objetivo el servicio `PSEXESVC.exe` para poder ejecutar comandos de forma remota. Esto se confirma en la conversación SMB capturada, donde vemos un **Create Request, File: PSEXESVC.exe** dirigido al sistema comprometido.  

<img width="1359" height="720" alt="Create Request de PSEXESVC.exe hacia el sistema comprometido" src="https://github.com/user-attachments/assets/a015f3e3-a366-4677-a110-361bee8f24eb" />

> **R:** `PSEXESVC`

### 5. Recurso usado para instalarlo

**Q5.** Which network share was used by PsExec to install the service on the target machine?

En la misma conversación inicial entre atacante y objetivo, dentro del **Create Request**, podemos ver claramente que el archivo `PSEXESVC.exe` es creado en el share **ADMIN$**, lo cual se alinea perfectamente con el comportamiento documentado y esperado de PsExec para instalar su servicio de forma remota.  

<img width="1359" height="719" alt="Create Request con PSEXESVC.exe creado en el share ADMIN$" src="https://github.com/user-attachments/assets/388afcec-5bfa-40bc-b327-b737bfc6028e" />

> **R:** `ADMIN$`

### 6. Recurso usado para comunicarse

**Q6.** Which network share did PsExec use for communication?

Previo a la conexión con el share **ADMIN$**, podemos observar claramente en el flujo de paquetes cómo el atacante establece primero una conexión al share **IPC$** antes de iniciar el intercambio principal. Este share es utilizado por PsExec para establecer el canal de comunicación via Named Pipes y llamadas MSRPC.  

<img width="1359" height="100" alt="Conexión al share IPC$ previa a la conexión con ADMIN$" src="https://github.com/user-attachments/assets/9240fc73-151f-4c66-b4d9-0005f7cacb9b" />

> **R:** `IPC$`

### 7. Segundo equipo objetivo

**Q7.** What is the hostname of the second machine the attacker targeted to pivot within our network?

Para identificar el segundo objetivo del atacante, podemos filtrar directamente los **NTLM Challenges** en Wireshark y analizar las requests realizadas mediante **Follow → TCP Stream**, donde veremos que el atacante replicó exactamente el mismo método de acceso. Alternativamente, filtrando por paquetes SMB podemos identificar otro intento de comunicación con un host distinto de la red, al cual también podemos aplicar **Follow → TCP Stream** para extraer el hostname solicitado.  

<img width="1359" height="719" alt="TCP Stream de la segunda autenticación con el hostname del segundo objetivo" src="https://github.com/user-attachments/assets/222a4dd6-19c0-4944-bfd3-86f01eefa080" />

> **R:** `Marketing-PC`

## 🔬 Herramientas Utilizadas

**Análisis de Red**

- **Wireshark**: PCAP analysis, SMB2 filtering
- **Statistics**: Conversations (traffic overview)
- **Follow TCP Stream**: Cleartext credential extraction

## 🎯 MITRE ATT&CK Mapping

| Táctica | Técnica | ID | Descripción Observada |
|---------|---------|----|-----------------------|
| Lateral Movement | Remote Services: SMB/Windows Admin Shares | T1021.002 | Pivoting de 10.0.0.130 a Sales-PC y Marketing-PC |
| Discovery | Network Share Discovery | T1135 | Enumeración de shares IPC$ y ADMIN$ |
| Execution | System Services: Service Execution | T1569.002 | PSEXESVC.exe instalado como servicio remoto |
| Defense Evasion | Valid Accounts | T1078 | Autenticación NTLM con credenciales comprometidas |

