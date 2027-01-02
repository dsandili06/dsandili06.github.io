<a href="https://dsandili06.github.io"><img src="./.github/assets/banner.svg" width="100%" alt="Santiago Sandili, analista de ciberseguridad, Blue Team. Diagrama de ti-pot: los ataques por SSH, Telnet, Redis, Docker API y HTTP se convierten en STIX 2.1, MISP y blocklists."></a>

Investigo incidentes, documento lo que aprendo y automatizo tareas habituales de análisis. Mi foco está en **SOC, respuesta a incidentes, DFIR, análisis de malware y threat hunting**.

**[Portfolio](https://dsandili06.github.io)** &nbsp;·&nbsp; **[LinkedIn](https://linkedin.com/in/santiagodsandili)** &nbsp;·&nbsp; **[CV](https://dsandili06.github.io/CV_Santiago_Sandili.pdf)** &nbsp;·&nbsp; **[Email](mailto:sdsandili06@gmail.com)**

## ti-pot

Honeypot propio expuesto a internet. Emula cinco servicios, clasifica los ataques con MITRE ATT&CK y los convierte en indicadores para bloquear o compartir. Recibe tráfico real desde noviembre de 2026.

<a href="https://dsandili06.github.io/proyectos/ti-pot/"><img src="./public/projects/ti-pot/live-map-globe-dark.webp" width="100%" alt="Dashboard de ti-pot: globo 3D con el origen de los ataques y feed de eventos en vivo"></a>

<sub>La captura usa tráfico sintético con IPs de documentación (RFC 5737).</sub>

| 10.000 a 20.000 | 44 | ~30 |
| :---: | :---: | :---: |
| eventos por día | técnicas de MITRE ATT&CK | CVEs reconocidos |

**Lo que ya capturó**

- Variantes de Mirai que esconden la IP de su servidor de control para esquivar extractores.
- Escapes al host vía Docker y una campaña que instala un proxy SOCKS por Redis y Docker.
- Bots que prueban credenciales de AWS plantadas como cebo, minutos después de leerlas.

El código es privado. **[Leer el caso de estudio →](https://dsandili06.github.io/proyectos/ti-pot/)**

## Otros proyectos

<table>
<tr>
<td width="50%" valign="top">

### [Artifakt Labs](https://github.com/dsandili06/Artifakt-Labs)

**18 writeups** de laboratorios de CyberDefenders y Blue Team Labs Online: forense de disco, memoria y red, análisis de malware y threat intel.

Para empezar: [FakeGPT](https://dsandili06.github.io/writeups/fakegpt/), [Brave](https://dsandili06.github.io/writeups/brave/) e [Insider](https://dsandili06.github.io/writeups/insider/).

</td>
<td width="50%" valign="top">

### [BlueTeam-Scripts](https://github.com/dsandili06/blueteam-scripts)

**12 herramientas** en Python y PowerShell para triage y análisis: revisión de eventos, búsqueda de indicadores y comprobaciones de persistencia.

</td>
</tr>
</table>

## Certificaciones

<table>
<tr>
<td align="center" width="25%"><img src="./public/badges/comptiabadge.png" width="96" alt="Insignia CompTIA Security+"><br><b>CompTIA Security+</b><br>791 / 900</td>
<td align="center" width="25%"><img src="./public/badges/sal1badge.png" width="96" alt="Insignia TryHackMe SAL1"><br><b>TryHackMe SAL1</b><br>948 / 1000</td>
<td align="center" width="25%"><img src="./public/badges/badgegoogle.png" width="96" alt="Insignia Google Cybersecurity"><br><b>Google Cybersecurity</b><br>Completado</td>
<td align="center" width="25%"><img src="./public/badges/cysabadge.png" width="96" alt="Insignia CompTIA CySA+"><br><b>CompTIA CySA+</b><br>En preparación</td>
</tr>
</table>

## Herramientas

<table>
<tr><td><b>Logs y SIEM</b></td><td>Splunk, ELK Stack, Kibana</td></tr>
<tr><td><b>Forense</b></td><td>Volatility, Autopsy, FTK Imager, ALEAPP, Timeline Explorer</td></tr>
<tr><td><b>Red</b></td><td>Wireshark</td></tr>
<tr><td><b>Malware y threat intel</b></td><td>ANY.RUN, Hybrid Analysis, VirusTotal, MITRE ATT&amp;CK, STIX 2.1, MISP</td></tr>
<tr><td><b>Automatización</b></td><td>Python, PowerShell</td></tr>
</table>

Mi método es practicar, dejar un registro reproducible de lo aprendido y volver sobre los temas que todavía puedo mejorar.
