# Cómo editar el contenido de la web

Todos los textos visibles están en **`web/src/app/content/site-content.ts`**:

| Constante   | Dónde se ve                                        |
| ----------- | -------------------------------------------------- |
| `SITE`      | Nombre de la marca, lema, correo de contacto, pie   |
| `NAV_LINKS` | Menú principal                                      |
| `HOME`      | Página de inicio: titular, beneficios y pasos       |
| `SERVICES`  | Página Servicios                                    |
| `DEMOS`     | Página Demos (por ahora "Próximamente")             |
| `PRICING`   | Página Precios: planes, precios y nota              |
| `CONTACT`   | Formulario: títulos y mensajes de éxito y error     |

Además:

- Título y descripción para buscadores: `web/src/index.html` y los `title` de `web/src/app/app.routes.ts`.
- Colores y tipografía: variables CSS al inicio de `web/src/styles.scss`.
- Ícono del sitio: `web/public/favicon.ico`.

## Pendientes de contenido

- [ ] Elegir el nicho del primer paquete (clínicas, comercios o inmobiliarias) y adaptar los textos.
- [ ] Definir el nombre de la marca (`SITE.brand`) y el correo real (`SITE.contactEmail`).
- [ ] Reemplazar los precios de ejemplo (`Desde USD 000`).
- [ ] Agregar logo e imágenes.

## Verificar los cambios

```bash
cd web
npm start        # http://localhost:4200
npm test -- --watch=false
```
