# Política de seguridad

## Reportar una vulnerabilidad

Si encuentras una vulnerabilidad en este proyecto, **no abras un issue público**.

Repórtala de forma privada desde la pestaña **Security → Report a vulnerability**
del repositorio (GitHub Private Vulnerability Reporting). Incluye:

- Descripción del problema y su impacto.
- Pasos para reproducirlo o una prueba de concepto.
- Versión, commit o URL afectada.

Responderemos dentro de los 5 días hábiles y te mantendremos al tanto de la corrección.

## Versiones con soporte

Solo la versión desplegada desde la rama `main` recibe correcciones de seguridad.

## Prácticas del proyecto

- `main` protegida: pull request obligatorio, una revisión aprobada y checks en verde.
- Dependabot para npm, NuGet y GitHub Actions; CodeQL para C#, TypeScript y Actions.
- Escaneo de secretos con push protection activado.
- Sin secretos en el código: solo en GitHub Environments o Azure Key Vault.
- Despliegue a Azure con OIDC (credenciales federadas), sin claves guardadas.
- La API usa identidad administrada para acceder a Azure Storage y Key Vault.
- Cabeceras de seguridad (CSP, HSTS, X-Content-Type-Options, X-Frame-Options) en la web y la API.
- Formulario de contacto con validación, honeypot, tiempo mínimo de llenado y límite de envíos por IP.
