# Guía de campo del Mapocho y el Maipo

La guía reúne registros históricos y antecedentes bibliográficos. Las fichas pueden corresponder a especies, subespecies, familias, grupos o morfotipos. Los conteos se refieren a fichas y no permiten inferir la cantidad actual de especies, el tamaño de sus poblaciones ni el efecto del derrame. Las nueve ilustraciones que identifican los grupos se generaron para esta guía. Las imágenes individuales proceden de las fuentes acreditadas en cada ficha. Solo los documentos enlazados permiten establecer qué se observó en cada sitio.

## Datos y criterios

El inventario original se mantiene en `inventario.csv` y `referencias.csv`. El archivo `guia.json` añade información de las fuentes locales. Cada fila de `rows` contiene nombre científico o taxón, nombre común, grupo, índices de fuentes, rango si está indicado y términos alternativos. Cada entrada de `sources` identifica la zona, el lugar, el año o período, el título abreviado, el índice de la URL y el tipo de antecedente. Las referencias, las páginas de los informes y los enlaces se consultan en las fichas y se pueden descargar en CSV.

| Código | Sector |
| --- | --- |
| R | Río Mapocho |
| T | Precordillera y cabeceras |
| M | Maipo y afluentes |
| E | Humedal y estuario |
| C | Costa y mar |

La aplicación combina las fuentes por nombre científico y los alias del inventario. Se conserva la localidad al deduplicar una página citada por ambas bases. La búsqueda por sector trabaja sobre la referencia individual y respeta el corte geográfico al exportar. Un registro regional o una cita bibliográfica tienen un alcance distinto de la captura de un ejemplar en una estación. La guía incluye referencias de la costa cercana al estuario y de sectores que quedan aguas arriba del recorrido simulado.

## Imágenes de las fichas

Las 672 fichas disponen de imágenes distintas. En 504 coincide el nombre científico y en 11 se enlaza la referencia de nomenclatura. Otras 157 llevan la marca «Ejemplo del grupo» con el nombre del organismo ilustrado. Algunos inventarios identificaron solo la familia, el género o un morfotipo. En otros casos se muestra un organismo emparentado por falta de una imagen específica con permiso de reutilización. No se debe atribuir esa especie a la estación de la ficha.

En `creditos.json`, cada `nombre` corresponde a la ficha, `taxon` identifica la imagen y `fuente`, `autor`, `licencia`, `condiciones` y `origen` documentan la procedencia. Los archivos WebP están en `imagenes/lote-*.zip`. Se ajustaron la orientación, el tamaño y la compresión. Cada archivo conserva la licencia de la fuente, incluidas las condiciones de atribución y de compartir igual cuando corresponde. El generador valida que los archivos sean únicos e incorpora los recursos al HTML para usarlos sin conexión. Las 72 micrografías de diatomeas proceden de [DIATLAS](https://doi.org/10.5281/zenodo.16260887).

La búsqueda conserva las referencias al combinar dos duplicados por grafía en Rhyephenes humeralis y Sarconesiopsis magellanica.

## Truchas

- La referencia histórica de pesca en el Mapocho se puede consultar en la página 14 del [documento alojado por la Cámara de Diputadas y Diputados](https://www.camara.cl/datosexternos/views/verdoc.aspx?prmDestino=0&prmID=65340&prmNumero=0277&prmTIPO=OFICIOFISCALIZACIONRESPUESTA#page=14). No se asignó a una especie ni a una estación.
- La [campaña de seguimiento de la cuenca del Maipo](https://bibliotecadigital.ciren.cl/server/api/core/bitstreams/5304026f-06b2-4374-af77-93a11ab125e7/content#page=93) documenta la trucha café en Las Melosas. La guía diferencia esta captura de la referencia de pesca recreativa en el Molina.
- El [informe de Alto Maipo, tabla 8.3-1](https://ewsdata.rightsindevelopment.org/files/documents/67/IADB-CH-L1067_rRGPIfh.pdf#page=57) entrega los antecedentes de trucha arcoíris en el Maipo alto. La referencia de El Arrayán corresponde a bibliografía y se rotula como tal.
- La perca trucha pertenece a otro grupo. La búsqueda por «trucha» incluye los tres nombres.

## Comprobación

Para revisar el panel compilado se puede usar Playwright en un entorno separado con Chromium. Ejecutar `python panel/verificar_interfaz.py panel/index.html` desde la raíz. La variable opcional `CHROMIUM` admite la ruta del ejecutable. Con `CAPTURAS=1` la prueba guarda capturas de pantalla en el directorio de trabajo.
